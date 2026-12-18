// Google Drive support: public direct fetch + optional OAuth (drive.readonly) API fetch.
// Files are streamed straight from Google to the visitor (no temp file, no memory buffering).
const { Readable } = require('stream'), { pipeline } = require('stream/promises'), crypto = require('crypto');

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const MSG = {
  INVALID_LINK: "This doesn't look like a valid Google Drive file link.",
  FOLDER: "Folders can't be downloaded. Open one file inside it and copy that file's link.",
  NATIVE_DOC: 'This is a Google Docs, Sheets or Slides file, not a media file.',
  PRIVATE: 'This file is private or restricted. Sign in with a Google account that has access.',
  NO_ACCESS: "This Google account can't open the file. Ask the owner to give you access.",
  DOWNLOAD_DISABLED: 'The owner has turned off downloading for this file.',
  NOT_FOUND: 'File not found. It may have been deleted, or the link is wrong.',
  RATE_LIMIT: 'Google is limiting downloads for this file right now. Try again later.',
  AUTH_EXPIRED: 'Your Google sign-in expired. Sign in again.',
  NETWORK: "Couldn't reach Google Drive. Please try again."
};
const STATUS = { INVALID_LINK: 400, FOLDER: 400, NATIVE_DOC: 400, PRIVATE: 403, NO_ACCESS: 403, DOWNLOAD_DISABLED: 403, NOT_FOUND: 404, RATE_LIMIT: 429, AUTH_EXPIRED: 401, NETWORK: 502 };
const E = code => Object.assign(new Error(MSG[code]), { code, http: STATUS[code] || 500 });

const cfg = { id: process.env.GOOGLE_CLIENT_ID, secret: process.env.GOOGLE_CLIENT_SECRET, base: (process.env.BASE_URL || '').replace(/\/$/, '') };
const oauthOn = () => !!(cfg.id && cfg.secret && cfg.base);
const SCOPE = 'https://www.googleapis.com/auth/drive.readonly';

// ---------- link parsing ----------
function isDrive(raw) {
  const u = new URL(raw);
  return u.hostname === 'drive.google.com' || u.hostname === 'drive.usercontent.google.com' || (u.hostname === 'docs.google.com' && u.pathname.startsWith('/uc'));
}
function parse(raw) {
  const u = new URL(raw), p = u.pathname;
  if (/\/folders\//.test(p)) throw E('FOLDER');
  const id = (/\/file\/d\/([\w-]{10,})/.exec(p) || /\/d\/([\w-]{10,})/.exec(p) || [])[1] || u.searchParams.get('id');
  if (!id || !/^[\w-]{10,}$/.test(id)) throw E('INVALID_LINK');
  const rk = u.searchParams.get('resourcekey') || '';
  return { id, rk: /^[\w-]+$/.test(rk) ? rk : '' };
}

// ---------- helpers ----------
const dec = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
function fname(h) {
  const cd = h.get('content-disposition') || '';
  let m = /filename\*=UTF-8''([^;]+)/i.exec(cd);
  if (m) { try { return decodeURIComponent(m[1]); } catch {} }
  m = /filename="?([^";]+)"?/i.exec(cd); return m ? m[1] : 'download';
}
const disp = n => `attachment; filename="${n.replace(/[^\x20-\x7e]|["\\]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(n)}`;
function classify(html) {
  if (/Too many users|can.t view or download this file at this time/i.test(html)) return 'RATE_LIMIT';
  if (/download is disabled|disabled (the )?download|not allowed to download|owner has (disabled|restricted)/i.test(html)) return 'DOWNLOAD_DISABLED';
  if (/Sign in|You need access|Request access|need permission|ServiceLogin/i.test(html)) return 'PRIVATE';
  return 'NOT_FOUND';
}
const cookiesOf = h => Object.fromEntries((h || '').split(';').map(s => s.trim().split('=')).filter(a => a[0]).map(([k, ...v]) => [k, decodeURIComponent(v.join('='))]));

// ---------- public ("Anyone with the link") ----------
async function publicOpen(id, range, signal) {
  let url = `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t`, cookie = '';
  for (let i = 0; i < 3; i++) {
    let r;
    try { r = await fetch(url, { headers: Object.assign({ 'User-Agent': UA }, cookie && { Cookie: cookie }, range && { Range: range }), redirect: 'follow', signal }); }
    catch (e) { if (e.name === 'AbortError') throw e; throw E('NETWORK'); }
    if (/(^|\.)accounts\.google\.com$/.test(new URL(r.url).hostname)) { r.body && r.body.cancel(); throw E('PRIVATE'); }
    if (r.status === 404) { r.body && r.body.cancel(); throw E('NOT_FOUND'); }
    if (r.status === 429) { r.body && r.body.cancel(); throw E('RATE_LIMIT'); }
    if (r.status >= 500) { r.body && r.body.cancel(); throw E('NETWORK'); }
    if (!(r.headers.get('content-type') || '').startsWith('text/html')) return r;      // the actual file
    const html = await r.text();
    const form = /<form[^>]*id="download-form"[^>]*action="([^"]+)"/.exec(html);       // large-file "can't scan for viruses" page
    if (form) {
      const qs = new URLSearchParams([...html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)].map(m => [m[1], dec(m[2])]));
      url = dec(form[1]).split('?')[0] + '?' + qs;
      cookie = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(c => c.split(';')[0]).join('; ');
      continue;
    }
    throw E(classify(html));
  }
  throw E('NETWORK');
}

// ---------- Drive API (signed-in user) ----------
const authH = (t, id, rk) => Object.assign({ Authorization: 'Bearer ' + t }, rk && { 'X-Goog-Drive-Resource-Keys': `${id}/${rk}` });
async function apiErr(r) {
  let j = {}; try { j = await r.json(); } catch {}
  const reason = (((j.error || {}).errors || [])[0] || {}).reason || '';
  if (r.status === 401) return E('AUTH_EXPIRED');
  if (r.status === 404) return E('NO_ACCESS');
  if (r.status === 403) return /download|cannotDownload/i.test(reason) ? E('DOWNLOAD_DISABLED') : /rate|quota/i.test(reason) ? E('RATE_LIMIT') : E('NO_ACCESS');
  if (r.status === 429) return E('RATE_LIMIT');
  return E('NETWORK');
}
async function apiMeta(id, rk, token, signal) {
  const f = 'id,name,mimeType,size,capabilities/canDownload,videoMediaMetadata/durationMillis';
  let r; try { r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?fields=${encodeURIComponent(f)}&supportsAllDrives=true`, { headers: authH(token, id, rk), signal }); } catch (e) { if (e.name === 'AbortError') throw e; throw E('NETWORK'); }
  if (!r.ok) throw await apiErr(r);
  const m = await r.json();
  if (/^application\/vnd\.google-apps\./.test(m.mimeType)) throw E('NATIVE_DOC');
  if (m.capabilities && m.capabilities.canDownload === false) throw E('DOWNLOAD_DISABLED');
  return m;
}

// ---------- resolve ----------
const FALLBACK = ['PRIVATE', 'NO_ACCESS', 'NOT_FOUND'];
async function getMeta(id, rk, sess, signal) {
  let sessErr;
  if (sess) {
    try { const m = await apiMeta(id, rk, sess.token, signal); return { via: 'api', name: m.name, size: +m.size || 0, mime: m.mimeType, duration: m.videoMediaMetadata ? m.videoMediaMetadata.durationMillis / 1000 : 0 }; }
    catch (e) { if (!FALLBACK.includes(e.code)) throw e; sessErr = e; }
  }
  try {
    const r = await publicOpen(id, '', signal);
    const o = { via: 'public', name: fname(r.headers), size: +r.headers.get('content-length') || 0, mime: r.headers.get('content-type') || '', duration: 0 };
    r.body && r.body.cancel(); return o;
  } catch (e) { throw sessErr || e; }
}
async function openStream(id, rk, sess, range, signal) {
  let sessErr;
  if (sess) {
    try {
      const m = await apiMeta(id, rk, sess.token, signal);
      const r = await fetch(`https://www.googleapis.com/drive/v3/files/${id}?alt=media&supportsAllDrives=true`, { headers: Object.assign(authH(sess.token, id, rk), range && { Range: range }), signal });
      if (!r.ok) throw await apiErr(r);
      return { status: r.status, body: r.body, name: m.name, mime: m.mimeType, len: r.headers.get('content-length'), cr: r.headers.get('content-range') };
    } catch (e) { if (!FALLBACK.includes(e.code)) throw e.code ? e : E('NETWORK'); sessErr = e; }
  }
  try {
    const r = await publicOpen(id, range, signal);
    return { status: r.status, body: r.body, name: fname(r.headers), mime: r.headers.get('content-type') || 'application/octet-stream', len: r.headers.get('content-length'), cr: r.headers.get('content-range') };
  } catch (e) { throw sessErr || e; }
}

// ---------- routes ----------
module.exports = function mount(app) {
  const sessions = new Map(), states = new Map();
  const sessionOf = req => {
    const s = sessions.get(cookiesOf(req.headers.cookie).nd_sid);
    if (!s) return null; if (s.exp < Date.now()) { sessions.delete(s.sid); return null; } return s;
  };
  const fail = (res, e, req) => {
    e = e.code ? e : E('NETWORK');
    res.status(e.http || 500).json({ error: e.message, code: e.code, canSignIn: oauthOn() && !(req && sessionOf(req)) && ['PRIVATE', 'NO_ACCESS', 'AUTH_EXPIRED'].includes(e.code) });
  };
  setInterval(() => { const n = Date.now(); for (const [k, s] of sessions) if (s.exp < n) sessions.delete(k); for (const [k, t] of states) if (n - t > 600000) states.delete(k); }, 60000);

  app.get('/auth/google', (req, res) => {
    if (!oauthOn()) return res.status(503).send('Google sign-in is not configured on this server.');
    const state = crypto.randomBytes(16).toString('hex'); states.set(state, Date.now());
    res.redirect('https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: cfg.id, redirect_uri: cfg.base + '/auth/google/callback', response_type: 'code', scope: SCOPE, access_type: 'online', prompt: 'select_account', state }));
  });
  app.get('/auth/google/callback', async (req, res) => {
    const { code, state } = req.query;
    if (!oauthOn() || !code || !states.has(state)) return res.redirect('/?auth_error=1');
    states.delete(state);
    try {
      const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({ code, client_id: cfg.id, client_secret: cfg.secret, redirect_uri: cfg.base + '/auth/google/callback', grant_type: 'authorization_code' }) });
      const t = await r.json(); if (!r.ok || !t.access_token) throw 0;
      const sid = crypto.randomBytes(24).toString('hex');
      sessions.set(sid, { sid, token: t.access_token, exp: Date.now() + Math.max(60, (t.expires_in || 3600) - 60) * 1000 });   // memory only, never written to disk
      res.setHeader('Set-Cookie', `nd_sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=3500${cfg.base.startsWith('https') ? '; Secure' : ''}`);
      res.redirect('/?signed=1');
    } catch { res.redirect('/?auth_error=1'); }
  });
  app.post('/auth/logout', async (req, res) => {
    const s = sessionOf(req);
    if (s) { sessions.delete(s.sid); fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(s.token), { method: 'POST' }).catch(() => {}); }
    res.setHeader('Set-Cookie', 'nd_sid=; HttpOnly; Path=/; Max-Age=0'); res.json({ ok: true });
  });
  app.get('/api/auth/status', async (req, res) => {
    const s = sessionOf(req); let email = '';
    if (s) { try { const r = await fetch('https://www.googleapis.com/drive/v3/about?fields=user(emailAddress)', { headers: { Authorization: 'Bearer ' + s.token } }); email = ((await r.json()).user || {}).emailAddress || ''; } catch {} }
    res.json({ enabled: oauthOn(), signedIn: !!s, email });
  });

  async function info(req, res, url) {
    let p; try { p = parse(url); } catch (e) { return fail(res, e, req); }
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000), sess = sessionOf(req);
    try {
      const m = await getMeta(p.id, p.rk, sess, ac.signal);
      res.json({ kind: 'file', site: 'Google Drive', id: p.id, rk: p.rk, title: m.name, size: m.size, mime: m.mime, duration: m.duration, via: m.via,
        thumbnail: `https://drive.google.com/thumbnail?id=${p.id}&sz=w640`, signedIn: !!sess });
    } catch (e) { fail(res, e.name === 'AbortError' ? E('NETWORK') : e, req); } finally { clearTimeout(to); }
  }

  // Public files: resolve Google's large-file virus-scan interstitial HERE on the
  // server (confirm=t alone still shows "Download anyway" in the browser), then
  // redirect the browser straight to the final googleusercontent URL so the file
  // starts immediately at full Google speed, Range/resume intact (IDM can grab it).
  // Proxying bytes through this small server broke large files (timeouts/bandwidth).
  // Signed-in (private) files still stream via the API below, honoring Range.
  const resolved = new Map();   // id -> {url, t}; uuid tokens are short-lived
  async function resolveFinal(id, rk) {
    const c = resolved.get(id); if (c && Date.now() - c.t < 600000) return c.url;
    // Start WITHOUT confirm: confirm=t alone still shows the interstitial in a
    // signed-in browser, but the form's uuid token URL downloads immediately.
    let url = `https://drive.usercontent.google.com/download?id=${id}&export=download${rk ? '&resourcekey=' + encodeURIComponent(rk) : ''}`, cookie = '';
    for (let i = 0; i < 5; i++) {
      const r = await fetch(url, { headers: Object.assign({ 'User-Agent': UA, Range: 'bytes=0-0' }, cookie && { Cookie: cookie }), redirect: 'manual', signal: AbortSignal.timeout(20000) });
      const sc = (r.headers.getSetCookie ? r.headers.getSetCookie() : []).map(x => x.split(';')[0]).join('; ');
      if (sc) cookie = sc;
      const loc = r.headers.get('location');
      if (r.status >= 300 && r.status < 400 && loc) { r.body && r.body.cancel(); url = new URL(loc, url).href; continue; }
      if (r.ok && !(r.headers.get('content-type') || '').startsWith('text/html')) { r.body && r.body.cancel(); resolved.set(id, { url, t: Date.now() }); return url; }   // final file URL
      if (r.ok) {
        const html = await r.text();
        const form = /<form[^>]*id="download-form"[^>]*action="([^"]+)"/.exec(html);
        if (form) {
          const qs = new URLSearchParams([...html.matchAll(/<input type="hidden" name="([^"]+)" value="([^"]*)"/g)].map(m => [m[1], dec(m[2])]));
          url = dec(form[1]).split('?')[0] + '?' + qs; continue;   // carries confirm + uuid token
        }
      } else r.body && r.body.cancel();
      return null;   // private / not found / rate-limited from this server: caller falls back
    }
    return null;
  }
  app.get('/api/drive/:id/file', async (req, res) => {
    const id = req.params.id; if (!/^[\w-]{10,}$/.test(id)) return fail(res, E('INVALID_LINK'), req);
    const rk = /^[\w-]+$/.test(req.query.rk || '') ? req.query.rk : '';
    if (!sessionOf(req)) {
      // Retry: a transient resolve failure used to fall back to confirm=t,
      // which shows the virus-scan interstitial in a signed-in browser
      // (Sabbir's public 1.5GB file, 2026-12-18 — file WAS anyone-with-link).
      let fin = null;
      for (let i = 0; i < 3 && !fin; i++) fin = await resolveFinal(id, rk).catch(() => null);
      return res.redirect(302, fin || `https://drive.usercontent.google.com/download?id=${id}&export=download&confirm=t${rk ? '&resourcekey=' + encodeURIComponent(rk) : ''}`);
    }
    const ac = new AbortController(); res.on('close', () => ac.abort());
    try {
      const o = await openStream(id, rk, sessionOf(req), req.headers.range, ac.signal);
      res.status(o.status);
      res.set({ 'Content-Type': o.mime, 'Content-Disposition': disp(o.name), 'Cache-Control': 'no-store', 'Accept-Ranges': 'bytes', 'X-Accel-Buffering': 'no' });
      if (o.len) res.set('Content-Length', o.len); if (o.cr) res.set('Content-Range', o.cr);
      await pipeline(Readable.fromWeb(o.body), res);
    } catch (e) { if (!res.headersSent) fail(res, e.name === 'AbortError' ? E('NETWORK') : e, req); else res.destroy(); }
  });

  return { isDrive, info };
};
module.exports.parse = parse;
