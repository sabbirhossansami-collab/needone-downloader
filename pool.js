// Cookie + proxy pool with health tracking. Secrets come ONLY from environment variables / Secret Files.
// Nothing in this file ever logs or returns a cookie value or a proxy credential.
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');

const list = s => (s || '').split(',').map(x => x.trim()).filter(Boolean);
const RES = list(process.env.RESIDENTIAL_PROXY), DC = list(process.env.DATACENTER_PROXY);
const HARD = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com|instagram\.com|facebook\.com|fb\.watch|fb\.com|tiktok\.com|x\.com|twitter\.com)$/;
const YT_HOST = /(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/;
// proxy-ish failures (rotate the connection) / login-ish failures (rotate the cookie)
const BLOCK = /player response|sign in|not a bot|bot|403|429|forbidden|blocked|unable to download|timed out|timeout|proxy|connection (reset|refused)|captcha|login required|rate.?limit|too many request/i;
const COOKIE_ERR = /\b(sign in|log ?in|cookies?|not a bot|confirm|account|consent|age[- ]restricted|age verification|verify your age)\b/i;

const shuffle = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
const mask = p => { try { return new URL(p).host; } catch { return 'invalid-proxy'; } };   // host:port only
// Remove credentials / tokens from anything that is about to be logged.
const scrub = s => String(s || '').replace(/(\w+:\/\/)[^@\s/]*@/g, '$1***@').replace(/(--proxy\s+)\S+/g, '$1***')
  .replace(/\b(SAPISID|APISID|SID|HSID|SSID|LOGIN_INFO|__Secure-[\w-]+)[=\s:]+\S+/g, '$1=***').replace(/\s+/g, ' ');

// ---------- proxies ----------
const pst = new Map();                                    // proxy -> { fails, until }
const pHealthy = p => !((pst.get(p) || {}).until > Date.now());
const healthy = a => shuffle(a.filter(pHealthy));
function proxyFail(p) {
  const s = pst.get(p) || { fails: 0, until: 0 }; s.fails++;
  if (s.fails >= 3) { s.until = Date.now() + 15 * 60e3; s.fails = 0; console.log(`[proxy] ${mask(p)} cooling down 15 min after 3 failures`); }
  pst.set(p, s);
}
const proxyOk = p => { const s = pst.get(p); if (s) s.fails = 0; };
const proxyStatus = () => ({ residential: { total: RES.length, healthy: RES.filter(pHealthy).length }, datacenter: { total: DC.length, healthy: DC.filter(pHealthy).length } });

// ---------- cookies ----------
const ck = list(process.env.YTDLP_COOKIES).map((f, i) => ({ i, file: path.resolve(f), state: 'MISSING', until: 0 }));
const SESSION = new Set(['SAPISID', '__Secure-1PSID', 'LOGIN_INFO']);
function validateCookies() {
  for (const c of ck) {
    if (c.file.startsWith(path.resolve(__dirname) + path.sep)) c.state = 'REJECTED';     // never read cookies from the repo folder
    else if (!fs.existsSync(c.file)) c.state = 'MISSING';
    else {
      try {
        const lines = fs.readFileSync(c.file, 'utf8').slice(0, 5e6).split(/\r?\n/);
        let cookies = 0, found = false, live = false; const now = Date.now() / 1000;
        for (let l of lines) {
          if (l.startsWith('#HttpOnly_')) l = l.slice(10); else if (l.startsWith('#') || !l.trim()) continue;
          const f = l.split('\t'); if (f.length < 7) continue; cookies++;
          if (SESSION.has(f[5]) && /(youtube|google)\.com$/.test(f[0].replace(/^\./, ''))) { found = true; const exp = +f[4]; if (!exp || exp > now) live = true; }
        }
        c.state = !cookies || !found ? 'INVALID' : live ? 'OK' : 'EXPIRED';
      } catch { c.state = 'INVALID'; }
    }
    console.log(`[cookies] cookie file ${c.i + 1}: ${c.state}`);                           // state only, never values
  }
  if (ck.length && !ck.some(c => c.state === 'OK')) console.log('[cookies] all cookies unhealthy');
}
const cHealthy = () => shuffle(ck.filter(c => c.state === 'OK' && c.until <= Date.now()).map(c => c.i));
function cookieBad(i) {
  ck[i].until = Date.now() + 30 * 60e3; console.log(`[cookies] cookie file ${i + 1} cooling down 30 min`);
  if (!cHealthy().length) console.log('[cookies] all cookies unhealthy');
}
const cookieStatus = () => { const n = Date.now(), ok = ck.filter(c => c.state === 'OK'); return { total: ck.length, healthy: ok.filter(c => c.until <= n).length, cooling: ok.filter(c => c.until > n).length }; };
// yt-dlp may rewrite its cookie file, and Secret Files are read-only: give every call a private temp copy (outside the repo, mode 600).
function cookieCopy(i) {
  try {
    const t = path.join(os.tmpdir(), 'nd-ck-' + crypto.randomBytes(6).toString('hex') + '.txt');
    fs.copyFileSync(ck[i].file, t); fs.chmodSync(t, 0o600);
    return { file: t, done: () => fs.rm(t, { force: true }, () => {}) };
  } catch { return null; }
}

// ---------- plan: which (cookie, proxy) pairs to try, in order (max 4) ----------
let lastWarn = 0;
function plan(url) {
  const host = new URL(url).hostname.toLowerCase(), hard = HARD.test(host);
  const uniq = a => { const seen = new Set(); return a.filter(x => { const k = x.ck + '|' + x.px; if (seen.has(k)) return false; seen.add(k); return true; }).slice(0, 4); };
  if (!hard) return uniq([{ ck: null, px: null }, ...healthy(DC).map(p => ({ ck: null, px: p })), ...healthy(RES).map(p => ({ ck: null, px: p }))]);   // easy sites: direct first
  const px = [...healthy(RES), ...healthy(DC)], cks = YT_HOST.test(host) ? cHealthy() : [];
  if (YT_HOST.test(host) && ck.length && !cks.length && Date.now() - lastWarn > 600e3) { lastWarn = Date.now(); console.log('[cookies] all cookies unhealthy'); }
  const A = [];
  if (YT_HOST.test(host)) A.push({ ck: null, px: null });                                  // 1. YouTube: no-cookie + PO token first (stale cookies poison extraction)
  if (px.length && cks.length) A.push({ ck: cks[0], px: px[0] });                         // 2. cookie + residential
  const rest = px.length ? cks.slice(1) : cks;                                            // cookies not tried yet
  if (cks.length) A.push({ ck: rest.length ? rest[0] : cks[0], px: null });               // 2. cookie + direct (a different cookie when there is one)
  if (!px.length) rest.slice(1, 3).forEach(c => A.push({ ck: c, px: null }));             //    no proxy: keep rotating cookies (max 3 cookie tries)
  if (px.length) A.push({ ck: null, px: px.length > 1 ? px[1] : px[0] });                 // 3. no cookie + residential
  A.push({ ck: null, px: null });                                                         // 4. direct, last
  return uniq(A);
}
function fail(a, se) { const t = String(se || ''); if (a.px && BLOCK.test(t)) proxyFail(a.px); if (a.ck != null && COOKIE_ERR.test(t)) cookieBad(a.ck); }
const ok = a => { if (a.px) proxyOk(a.px); };
function logExtract(url, a, ms, n) {      // one line per request, no secrets
  const type = a.px ? (RES.includes(a.px) ? 'residential' : 'datacenter') : 'direct';
  console.log(`[extract] site=${new URL(url).hostname.replace(/^www\./, '')} cookie=${a.ck == null ? 'none' : a.ck + 1} proxy=${type} try=${n} took=${(ms / 1000).toFixed(1)}s`);
}

module.exports = { plan, ok, fail, cookieCopy, validateCookies, cookieStatus, proxyStatus, logExtract, scrub, mask, BLOCK, RES, DC };
