const express = require('express'), { spawn, execFile } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');

const PORT = process.env.PORT || 3000, YT = process.env.YTDLP_PATH || 'yt-dlp';
const MAX_JOBS = +process.env.MAX_JOBS || 4, PER_IP = +process.env.PER_IP || 3, TTL = (+process.env.TTL_MIN || 20) * 60e3;
const MAX_JOB_BYTES = (+process.env.MAX_JOB_MB || 2000) * 1e6, MAX_DISK_BYTES = (+process.env.MAX_DISK_MB || 4000) * 1e6, MAX_RUN_MS = (+process.env.MAX_RUN_MIN || 30) * 60e3;
const TMP = path.join(os.tmpdir(), 'needone-dl'); fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });   // wipe leftovers of a previous run

// ---- Cookies + proxies: health tracking, rotation and fallback live in pool.js ----
const pool = require('./pool'); pool.validateCookies();
const BLOCKLIST = (process.env.BLOCKLIST || '').split(',').map(x => x.trim().toLowerCase()).filter(Boolean);   // takedowns: substrings of links to refuse

// ---- Supported sites (grouped, one logo per platform) ----
const SITES = [
  { id: 'youtube', name: 'YouTube', icon: 'youtube', color: 'FF0000', hosts: ['youtube.com', 'youtu.be', 'youtube-nocookie.com'] },
  { id: 'facebook', name: 'Facebook', icon: 'facebook', color: '1877F2', hosts: ['facebook.com', 'fb.watch', 'fb.com'] },
  { id: 'instagram', name: 'Instagram', icon: 'instagram', color: 'E4405F', hosts: ['instagram.com'] },
  { id: 'tiktok', name: 'TikTok', icon: 'tiktok', color: '25F4EE', hosts: ['tiktok.com'] },
  { id: 'x', name: 'X (Twitter)', icon: 'x', color: '9AA0A6', hosts: ['x.com', 'twitter.com'] },
  { id: 'pinterest', name: 'Pinterest', icon: 'pinterest', color: 'E60023', hosts: ['pinterest.com', 'pin.it'] },
  { id: 'reddit', name: 'Reddit', icon: 'reddit', color: 'FF4500', hosts: ['reddit.com', 'redd.it'] },
  { id: 'vimeo', name: 'Vimeo', icon: 'vimeo', color: '1AB7EA', hosts: ['vimeo.com'] },
  { id: 'dailymotion', name: 'Dailymotion', icon: 'dailymotion', color: '0066DC', hosts: ['dailymotion.com'] },
  { id: 'twitch', name: 'Twitch', icon: 'twitch', color: '9146FF', hosts: ['twitch.tv'] },
  { id: 'streamable', name: 'Streamable', icon: 'streamable', color: '9AA0A6', hosts: ['streamable.com'] },
  { id: 'drive', name: 'Google Drive', icon: 'googledrive', color: '4285F4', hosts: ['drive.google.com', 'drive.usercontent.google.com', 'docs.google.com'] },
  { id: 'dropbox', name: 'Dropbox', icon: 'dropbox', color: '0061FF', hosts: ['dropbox.com'] },
  { id: 'pexels', name: 'Pexels', icon: 'pexels', color: '05A081', hosts: ['pexels.com'] },
  { id: 'pixabay', name: 'Pixabay', icon: 'pixabay', color: '2EC66D', hosts: ['pixabay.com'] },
  { id: 'mixkit', name: 'Mixkit', icon: 'mixkit', color: '9AA0A6', hosts: ['mixkit.co'] },
  { id: 'videvo', name: 'Videvo', icon: 'videvo', color: '9AA0A6', hosts: ['videvo.net'] },
  { id: 'coverr', name: 'Coverr', icon: 'coverr', color: '9AA0A6', hosts: ['coverr.co'] },
  { id: 'soundcloud', name: 'SoundCloud', icon: 'soundcloud', color: 'FF3300', hosts: ['soundcloud.com'] },
  { id: 'bandcamp', name: 'Bandcamp', icon: 'bandcamp', color: '629AA9', hosts: ['bandcamp.com'] },
  { id: 'freesound', name: 'Freesound', icon: 'freesound', color: '9AA0A6', hosts: ['freesound.org'] },
  { id: 'uppbeat', name: 'Uppbeat', icon: 'uppbeat', color: '9AA0A6', hosts: ['uppbeat.io'] },
  { id: 'zapsplat', name: 'Zapsplat', icon: 'zapsplat', color: '9AA0A6', hosts: ['zapsplat.com'] },
  { id: 'sonniss', name: 'Sonniss', icon: 'sonniss', color: '9AA0A6', hosts: ['sonniss.com'] },
  { id: 'archive', name: 'Internet Archive', icon: 'internetarchive', color: '9AA0A6', hosts: ['archive.org'] },
  { id: 'frameio', name: 'Frame.io', icon: 'frameio', color: '9AA0A6', hosts: ['frame.io', 'f.io'] }
];
const HOSTS = SITES.flatMap(s => s.hosts);

function validate(raw) {
  let u; try { u = new URL(String(raw || '').trim()); } catch { throw new Error('Paste a valid link'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only http and https links work');
  if (u.username || u.password) throw new Error('Links with a password are not allowed');
  const h = u.hostname.toLowerCase();
  if (!HOSTS.some(x => h === x || h.endsWith('.' + x))) throw new Error('This website is not supported yet');
  if (BLOCKLIST.some(x => u.href.toLowerCase().includes(x))) throw new Error('This content is not available.');
  return u.toString();
}
const siteOf = url => { const h = new URL(url).hostname.toLowerCase(); const x = SITES.find(s => s.hosts.some(d => h === d || h.endsWith('.' + d))); return x ? x.id : 'other'; };
function friendly(se) {
  const m = (/ERROR:\s*(.+)/.exec(se || '') || [])[1] || '';
  if (/larger than max-filesize/i.test(m)) return 'This file is too large for this server.';
  if (/player response|sign in|bot|403|429|blocked|unable to download/i.test(m)) return 'The platform blocked this request. Please try again in a moment.';
  if (/private|login|cookies/i.test(m)) return 'This video is private or needs a login.';
  if (/unsupported url/i.test(m)) return 'This link does not point to a video.';
  return "Couldn't read this link. Check that it is public.";
}
const baseArgs = url => {
  const a = ['--no-warnings'];
  if (process.env.YTDLP_JS !== 'off') a.push('--js-runtimes', process.env.YTDLP_JS || 'node');
  if (url && siteOf(url) === 'youtube') a.push('--extractor-args', 'youtube:player_client=default,android_vr,tv');
  // Reddit/Vimeo/Dailymotion fingerprint non-browser TLS clients and refuse
  // them (login wall / 403 on the manifest). yt-dlp[default] ships curl_cffi,
  // so present a Chrome fingerprint for these three.
  if (url && ['reddit', 'vimeo', 'dailymotion'].includes(siteOf(url))) a.push('--impersonate', 'chrome');
  return a;
};
// Vimeo's web client now demands a logged-in session even for public videos
// (yt-dlp upstream issue, no fix yet). The embed player URL is still served
// anonymously for embeddable videos, so hand yt-dlp that form instead.
// Unlisted hash: vimeo.com/<id>/<hash> -> player.vimeo.com/video/<id>?h=<hash>
const ytUrl = url => {
  try {
    const u = new URL(url);
    if (/(^|\.)vimeo\.com$/.test(u.hostname) && u.hostname !== 'player.vimeo.com') {
      const m = /^\/(\d+)(?:\/([A-Za-z0-9]+))?\/?$/.exec(u.pathname);
      if (m) {
        const h = m[2] || u.searchParams.get('h');
        return `https://player.vimeo.com/video/${m[1]}${h ? '?h=' + encodeURIComponent(h) : ''}`;
      }
    }
  } catch {}
  return url;
};

// ---- YouTube fast path: public Innertube endpoint (ANDROID_VR client, no account) ----
// Browser-direct fetch is impossible (YouTube sends no CORS headers), so this runs server-side;
// Info-only fast path: googlevideo streams 403 past ~1MB without a PO token, so downloads stay on yt-dlp+POT.
const ytId = url => { const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(url); return m && m[1]; };
// YouTube video download ON (2026-12-26, Sabbir's decision). YouTube may still block Render's
// datacenter IP intermittently; the website extension fallback covers failures. Kill-switch: env YOUTUBE_VIDEO=off.
const YT_VIDEO = process.env.YOUTUBE_VIDEO !== 'off';
async function ytThumbInfo(url) {
  const id = ytId(url); if (!id) return null;
  let title = '';
  try { const r = await fetch('https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(url), { signal: AbortSignal.timeout(4000), headers: { 'User-Agent': 'Mozilla/5.0' } }); if (r.ok) title = (await r.json()).title || ''; } catch {}
  const v = n => `https://i.ytimg.com/vi/${id}/${n}.jpg`;
  return { kind: 'youtube-thumb', site: 'YouTube', title, thumbnail: true, thumbUrl: v('hqdefault'),
    thumbs: [['Max quality (1280×720)', 'maxresdefault'], ['HD (640×480)', 'sddefault'], ['High (480×360)', 'hqdefault'], ['Medium (320×180)', 'mqdefault']].map(([label, n]) => ({ label, url: v(n) })) };
}
const ytCache = new Map();
async function ytPlayer(url) {
  const id = ytId(url); if (!id) return null;
  const c = ytCache.get(id); if (c && Date.now() - c.t < 1800000) return c.v;
  try {
    const r = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
      method: 'POST', signal: AbortSignal.timeout(7000),
      headers: { 'Content-Type': 'application/json', 'User-Agent': 'com.google.android.apps.youtube.vr.oculus/1.65.10 (Linux; U; Android 12L; Quest 3) gzip', 'X-Youtube-Client-Name': '28', 'X-Youtube-Client-Version': '1.65.10' },
      body: JSON.stringify({ context: { client: { clientName: 'ANDROID_VR', clientVersion: '1.65.10', deviceModel: 'Quest 3', androidSdkVersion: 32, hl: 'en', gl: 'US', osName: 'Android', osVersion: '12L' } }, videoId: id })
    });
    if (!r.ok) return null;
    const j = await r.json();
    if (!j.streamingData || j.playabilityStatus?.status !== 'OK') { console.log('[yt-fast] ' + (j.playabilityStatus?.status || 'no-streaming')); return null; }
    const v = { id, title: j.videoDetails?.title || '', duration: +j.videoDetails?.lengthSeconds || 0,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      formats: [...(j.streamingData.formats || []), ...(j.streamingData.adaptiveFormats || [])].filter(f => f.url) };
    ytCache.set(id, { t: Date.now(), v }); return v;
  } catch { return null; }
}
function ytShape(v) {
  const aud = v.formats.filter(f => f.mimeType.startsWith('audio/mp4')).sort((a, b) => (b.bitrate || 0) - (a.bitrate || 0))[0];
  const aSize = aud ? +aud.contentLength || 0 : 0, byH = {};
  v.formats.filter(f => f.height && f.mimeType.includes('avc1')).forEach(f => {
    const s = (+f.contentLength || 0) + (f.mimeType.includes('mp4a') ? 0 : aSize);
    if (!byH[f.height] || s >= byH[f.height].size) byH[f.height] = { h: f.height, size: s };
  });
  return { title: v.title, duration: v.duration, uploader: '', site: 'Youtube',
    videos: Object.values(byH).sort((a, b) => b.h - a.h).slice(0, 8), audio: { size: aSize } };
}

// ---- Info (cached 5 min) ----
const infoCache = new Map();
function runInfo(url, cb, i = 0, pl = pool.plan(url), t0 = Date.now()) {
  const a = pl[i]; let cc = null; if (a.ck != null) cc = pool.cookieCopy(a.ck);
  const args = baseArgs(url).concat(a.px ? ['--proxy', a.px] : [], cc ? ['--cookies', cc.file] : [], ['-J', '--no-playlist', '--skip-download', '--socket-timeout', '10', '--extractor-retries', '1', ytUrl(url)]);
  execFile(YT, args, { timeout: 30000, maxBuffer: 80e6 }, (err, out, se) => {
    if (cc) cc.done();
    if (err) {
      pool.fail(a, se);
      if (i + 1 < pl.length && pool.BLOCK.test(se || '')) return runInfo(url, cb, i + 1, pl, t0);
      console.log('[info] failed:', pool.scrub(String(se).slice(-200)));
      return cb(new Error(friendly(se)));
    }
    pool.ok(a); pool.logExtract(url, a, Date.now() - t0, i + 1);
    try { cb(null, JSON.parse(out)); } catch { cb(new Error("Couldn't read this link.")); }
  });
}
function shape(j) {
  const f = j.formats || [], sz = x => x.filesize || x.filesize_approx || 0;
  const bestA = f.filter(x => x.vcodec === 'none' && x.acodec && x.acodec !== 'none').sort((a, b) => (b.abr || 0) - (a.abr || 0))[0];
  const aSize = bestA ? sz(bestA) : 0, byH = {};
  // Some extractors (Facebook, Internet Archive) omit height/vcodec: fall back to width,
  // the resolution string, or a plain video-file extension so qualities still list.
  const heightOf = x => x.height || (x.width ? Math.round(x.width * 9 / 16) : 0) ||
    (+((/(\d{3,4})p/.exec(x.format_note || x.format || '') || [])[1]) || 0) ||
    (+((/x(\d{3,4})/.exec(x.resolution || '') || [])[1]) || 0);
  f.filter(x => (x.vcodec && x.vcodec !== 'none') || /^(mp4|webm|mov|mkv|m4v)$/i.test(x.ext || '')).forEach(x => {
    const h = heightOf(x) || 720, s = sz(x) + (x.acodec === 'none' ? aSize : 0);
    if (!byH[h] || s >= byH[h].size) byH[h] = { h, size: s };
  });
  return { title: j.title, duration: j.duration, uploader: j.uploader || j.channel || '', site: j.extractor_key,
    videos: Object.values(byH).sort((a, b) => b.h - a.h).slice(0, 8), audio: { size: aSize } };
}
const pending = new Map();
function getInfo(url, cb) {
  const c = infoCache.get(url); if (c && Date.now() - c.t < 300000) return cb(null, c);
  if (pending.has(url)) return pending.get(url).push(cb);
  pending.set(url, [cb]);
  runInfo(url, (err, j) => {
    const cbs = pending.get(url); pending.delete(url); let v;
    if (!err) { v = { t: Date.now(), shape: shape(j), thumbnail: j.thumbnail || ((j.thumbnails || []).slice(-1)[0] || {}).url }; infoCache.set(url, v); }
    cbs.forEach(f => err ? f(err) : f(null, v));
  });
}

// ---- Download jobs ----
// One yt-dlp process does BOTH jobs: it reads the video info AND starts downloading (speculatively, at the
// moment the link is pasted). Jobs are shared by (link, quality), so the same link is instant the 2nd time.
const SPEC = process.env.SPECULATIVE !== 'off';
let hasAria = false;
execFile('aria2c', ['--version'], err => { hasAria = !err && process.env.USE_ARIA2 !== 'off'; });
function buildArgs(url, q, outTpl, a, cookieFile, opts) {
  const args = baseArgs(url).concat(['--newline', '--progress', '--print-json', '--no-simulate', '--no-playlist', '--retries', '3', '--fragment-retries', '3', '-N', '16', '--no-mtime', '--restrict-filenames', '-o', outTpl,
    '--progress-template', 'download:NEEDONE_P:%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s']);
  if (opts && opts.referer) args.push('--referer', opts.referer);
  if (a.px) args.push('--proxy', a.px);
  if (cookieFile) args.push('--cookies', cookieFile);
  args.push('--max-filesize', Math.round(MAX_JOB_BYTES / 1e6) + 'M');
  if (q === 'mp3' || q === 'm4a') args.push('-x', '--audio-format', q, '--audio-quality', '0');
  else {
    const h = q === 'best' ? '' : `[height<=${q}]`;
    args.push('-f', `bv*[vcodec^=avc1]${h}+ba[ext=m4a]/b[ext=mp4]${h}/bv*${h}+ba/b${h}/best`, '--merge-output-format', 'mp4');
  }
  if (hasAria && !(opts && opts.isHls)) args.push('--downloader', 'aria2c', '--downloader-args', 'aria2c:-x16 -s16 -k1M --max-connection-per-server=16 --min-split-size=1M --file-allocation=none --console-log-level=warn --summary-interval=1');
  args.push('--print', 'after_move:NEEDONE_FILE:%(filepath)s', ytUrl(url));
  return args;
}
const okQuality = q => q === 'best' || q === 'mp3' || q === 'm4a' || (/^\d{3,4}$/.test(q) && +q >= 100 && +q <= 4400);

const jobs = new Map(), byKey = new Map();
const running = () => [...jobs.values()].filter(j => j.status === 'running');
function diskBytes(dir) { // real bytes written so far (blocks, not sparse length), works with yt-dlp and aria2c
  let n = 0; try { for (const f of fs.readdirSync(dir)) { const st = fs.statSync(path.join(dir, f)); n += st.blocks ? st.blocks * 512 : st.size; } } catch {}
  return n;
}
function startJob(url, q, ip, opts) {
  const key = url + '|' + q, id = crypto.randomBytes(8).toString('hex'), dir = path.join(TMP, id); fs.mkdirSync(dir);
  const job = { id, key, ip, dir, status: 'running', stage: 'Starting', pct: 0, speed: '', eta: '', file: null, created: Date.now(), t0: Date.now(), error: '', total: 0 };
  job.infoP = new Promise((ok, no) => { job.okInfo = ok; job.noInfo = no; }); job.infoP.catch(() => {});
  jobs.set(id, job); byKey.set(key, id);
  job.plan = pool.plan(url); job.site = (opts && opts.site) || siteOf(url);
  const safeT = opts && opts.title ? String(opts.title).replace(/[^\w\s.-]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) : '';
  const outTpl = path.join(dir, safeT ? `${safeT} [${q}p].%(ext)s` : '%(title).100B [%(id)s].%(ext)s');
  const run = i => {
    const a = job.plan[i]; let cc = null; if (a.ck != null) cc = pool.cookieCopy(a.ck);
    const tTry = Date.now(), p = spawn(YT, buildArgs(url, q, outTpl, a, cc && cc.file, opts), { windowsHide: true }); job.p = p;
    let errTail = '', buf = '', extracted = false;
    const onLine = l => {
      let m;
      if (l[0] === '{') {
        try {
          const j = JSON.parse(l);
          const v = { t: Date.now(), shape: shape(j), thumbnail: j.thumbnail || ((j.thumbnails || []).slice(-1)[0] || {}).url };
          infoCache.set(url, v); job.tInfo = Date.now();
          if (!extracted) { extracted = true; pool.ok(a); pool.logExtract(url, a, Date.now() - tTry, i + 1); }
          job.total = (j.requested_formats || [j]).reduce((n, x) => n + (x.filesize || x.filesize_approx || 0), 0);
          job.okInfo(v);
        } catch {}
      } else if (l.startsWith('NEEDONE_P:')) {
        const [pc, sp, eta] = l.slice(10).split('|'), n = parseFloat(pc);
        if (!isNaN(n)) job.pct = Math.min(99, n);
        job.speed = (sp || '').trim().replace('NA', ''); job.eta = (eta || '').trim().replace('NA', ''); job.stage = 'Downloading';
      } else if ((m = /\((\d+)%\).*?DL:(\S+).*?ETA:([^\]\s]+)/.exec(l))) { job.pct = Math.min(99, +m[1]); job.speed = m[2] + '/s'; job.eta = m[3]; job.stage = 'Downloading'; }
      else if (l.startsWith('NEEDONE_FILE:')) job.file = l.slice(13).trim();
      else if (/^\[(Merger|ExtractAudio|VideoConvertor)\]/.test(l)) { job.stage = 'Finishing'; job.pct = 99; job.speed = ''; job.eta = ''; }
    };
    p.stdout.on('data', d => { buf += d; const L = buf.split(/\r?\n/); buf = L.pop(); L.forEach(onLine); });
    p.stderr.on('data', d => { errTail = (errTail + d).slice(-800); });
    p.on('close', code => {
      if (cc) cc.done();
      const now = Date.now();
      if (code === 0 && job.file && fs.existsSync(job.file)) {
        job.status = 'done'; job.pct = 100; job.stage = 'Ready'; job.name = path.basename(job.file); job.size = fs.statSync(job.file).size;
        console.log(`[job] ${job.site} try=${i + 1} extract=${(((job.tInfo || now) - job.t0) / 1000).toFixed(1)}s total=${((now - job.t0) / 1000).toFixed(1)}s size=${(job.size / 1e6).toFixed(1)}MB`);
        if (job.clicked) stats.ev('dl_ok', job.site);
        return;
      }
      if (job.tooBig || job.timedOut) {
        job.status = 'error'; job.error = job.tooBig ? 'This file is too large for this server.' : 'The download took too long and was stopped.'; byKey.delete(key); job.noInfo(new Error(job.error));
        try { fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir); } catch {}
        if (job.clicked) stats.ev('dl_fail', job.site); return;
      }
      pool.fail(a, errTail);
      const blocked = pool.BLOCK.test(errTail);
      if (blocked && i + 1 < job.plan.length) {               // blocked: switch to the next connection and try again
        console.log(`[job] ${job.site} blocked on try ${i + 1}, retrying`);
        job.stage = 'Retrying'; job.pct = 0; job.file = null;
        try { for (const f of fs.readdirSync(dir)) fs.rmSync(path.join(dir, f), { force: true, recursive: true }); } catch {}
        return run(i + 1);
      }
      job.status = 'error'; job.error = friendly(errTail); byKey.delete(key); job.noInfo(new Error(job.error));
      console.log(`[job] ${job.site} FAILED: ${pool.scrub(errTail.slice(-300))}`);
      if (job.clicked) stats.ev('dl_fail', job.site);
    });
  };
  run(0);  // download via yt-dlp + PO-token provider; direct googlevideo streams 403 past ~1MB without a PO token
  return job;
}

const app = express(); app.set('trust proxy', 1); app.use(express.json({ limit: '10kb' }));
app.use(require('compression')());
const seo = require('./seo');
seo(app, { SITES });          // server-rendered pages, sitemap, robots (must come before static)
app.use(express.static(path.join(__dirname, 'public'), { index: false, maxAge: '1h' }));
const drive = require('./drive')(app);
const frameio = require('./frameio')(app);
const hits = new Map(); setInterval(() => hits.clear(), 60000);
const limited = (req, res) => { const n = (hits.get(req.ip) || 0) + 1; hits.set(req.ip, n); if (n > 40) { res.status(429).json({ error: 'Too many requests. Wait a minute.' }); return true; } };
const stats = require('./stats')(app, { limited });
const claim = job => { if (job.clicked) return; job.clicked = true; stats.ev('dl', job.site); if (job.status === 'done') stats.ev('dl_ok', job.site); else if (job.status === 'error') stats.ev('dl_fail', job.site); };
let diskTotal = 0; const diskFull = () => diskTotal > MAX_DISK_BYTES * 0.9;
const sendInfo = (res, v) => res.json(Object.assign({ thumbnail: !!v.thumbnail }, v.shape));

app.get('/api/cookies-status', (req, res) => { if (!limited(req, res)) res.json(pool.cookieStatus()); });   // counts only
app.get('/api/proxy-status', (req, res) => { if (!limited(req, res)) res.json(pool.proxyStatus()); });    // counts only
app.get('/api/sites', (_, res) => res.json({ youtubeVideo: YT_VIDEO, sites: SITES.map(x => Object.assign({ slug: seo.PAGES[x.id].slug }, x)) }));

app.get('/api/pot-status', async (req, res) => {   // is the PO-token server alive? (no secrets)
  try { const r = await fetch('http://127.0.0.1:4416/ping', { signal: AbortSignal.timeout(3000) }); res.json({ pot: r.ok }); }
  catch { res.json({ pot: false }); }
});
app.post('/api/info', async (req, res) => {
  if (limited(req, res)) return;
  let url; try { url = validate(req.body.url); } catch (e) { return res.status(400).json({ error: e.message }); }
  const site = siteOf(url); res.on('finish', () => stats.ev(res.statusCode < 400 ? 'info_ok' : 'info_fail', site));
  if (drive.isDrive(url)) return drive.info(req, res, url);
  if (frameio.isFrameio(url)) return frameio.info(req, res, url);
  if (site === 'youtube' && !YT_VIDEO) { const t = await ytThumbInfo(url); if (t) return res.json(t); return res.status(422).json({ error: "Couldn't read this YouTube link." }); }
  if (site === 'youtube') {   // fast path first (~1s); speculative job still starts for Quick download
    const v = await ytPlayer(url);
    if (v) {
      const c = { t: Date.now(), shape: ytShape(v), thumbnail: v.thumbnail }; infoCache.set(url, c);
      if (SPEC && !diskFull() && running().length < MAX_JOBS && !jobs.get(byKey.get(url + '|1080'))) startJob(url, '1080', req.ip);
      return sendInfo(res, c);
    }
  }
  const c = infoCache.get(url); if (c && Date.now() - c.t < 300000) return sendInfo(res, c);
  const ex = jobs.get(byKey.get(url + '|1080')); let p;
  if (ex && ex.status !== 'error') p = ex.infoP;
  else if (SPEC && !diskFull() && running().length < MAX_JOBS && running().filter(j => j.ip === req.ip).length < PER_IP) p = startJob(url, '1080', req.ip).infoP;
  if (p) { const race = Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('The platform blocked this request. Please try again in a moment.')), 25000))]);
    return race.then(v => sendInfo(res, v)).catch(e => res.status(422).json({ error: e.message })); }
  getInfo(url, (err, v) => err ? res.status(422).json({ error: err.message }) : sendInfo(res, v));
});

const prevCache = new Map(), enc = encodeURIComponent;
app.get('/api/preview', async (req, res) => {   // title + thumbnail in ~0.3s for sites that publish oEmbed, while the full info loads
  if (limited(req, res)) return;
  let url; try { url = validate(req.query.url); } catch (e) { return res.status(400).json({ error: e.message }); }
  const c = prevCache.get(url); if (c && Date.now() - c.t < 600000) return c.v ? res.json(c.v) : res.status(404).json({});
  const h = new URL(url).hostname.replace(/^(www|m)\./, ''); let ep = null, thumb = '';
  if (/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(h)) {
    ep = 'https://www.youtube.com/oembed?format=json&url=' + enc(url);
    const m = /(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(url); if (m) thumb = `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`;
  } else if (h === 'vimeo.com') ep = 'https://vimeo.com/api/oembed.json?url=' + enc(url);
  else if (h === 'tiktok.com') ep = 'https://www.tiktok.com/oembed?url=' + enc(url);
  else if (h === 'dailymotion.com') ep = 'https://www.dailymotion.com/services/oembed?format=json&url=' + enc(url);
  else if (h === 'soundcloud.com') ep = 'https://soundcloud.com/oembed?format=json&url=' + enc(url);
  if (!ep) { prevCache.set(url, { t: Date.now(), v: null }); return res.status(404).json({}); }
  try {
    const r = await fetch(ep, { signal: AbortSignal.timeout(4000), headers: { 'User-Agent': 'Mozilla/5.0' } }); if (!r.ok) throw 0;
    const j = await r.json(), v = { title: j.title || '', thumbnail: thumb || j.thumbnail_url || '', site: j.provider_name || '' };
    prevCache.set(url, { t: Date.now(), v }); res.json(v);
  } catch { prevCache.set(url, { t: Date.now() - 540000, v: null }); res.status(404).json({}); }
});

app.get('/api/thumb', async (req, res) => {
  if (limited(req, res)) return;
  let url; try { url = validate(req.query.url); } catch (e) { return res.status(400).send(e.message); }
  if (siteOf(url) === 'youtube') {   // direct from ytimg, no extraction/block risk; maxres -> hq fallback
    const id = ytId(url); if (!id) return res.status(404).send('No thumbnail found');
    const want = ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault'].includes(req.query.q) ? req.query.q : 'maxresdefault';
    for (const n of [want, 'hqdefault']) {
      try { const r = await fetch(`https://i.ytimg.com/vi/${id}/${n}.jpg`, { signal: AbortSignal.timeout(15000) });
        if (r.ok && +r.headers.get('content-length') > 2000) { res.set({ 'Content-Type': 'image/jpeg', 'Content-Disposition': `attachment; filename="youtube-thumbnail-${n}.jpg"` }); return res.send(Buffer.from(await r.arrayBuffer())); } } catch {}
    }
    return res.status(502).send('Could not fetch the thumbnail');
  }
  getInfo(url, async (err, v) => {
    if (err || !v.thumbnail) return res.status(404).send('No thumbnail found');
    try {
      const u = new URL(v.thumbnail);
      if (u.protocol !== 'https:' || /^(localhost|127\.|10\.|192\.168\.|169\.254\.|0\.)/.test(u.hostname)) throw 0;
      const r = await fetch(u, { signal: AbortSignal.timeout(15000) }); if (!r.ok) throw 0;
      const ct = r.headers.get('content-type') || 'image/jpeg', ext = ct.includes('png') ? 'png' : ct.includes('webp') ? 'webp' : 'jpg';
      res.set({ 'Content-Type': ct, 'Content-Disposition': `attachment; filename="thumbnail.${ext}"` });
      res.send(Buffer.from(await r.arrayBuffer()));
    } catch { res.status(502).send('Could not fetch the thumbnail'); }
  });
});

app.post('/api/download', (req, res) => {
  let url; try { url = validate(req.body.url); } catch (e) { return res.status(400).json({ error: e.message }); }
  if (siteOf(url) === 'youtube' && !YT_VIDEO) return res.status(403).json({ error: 'YouTube video download is temporarily unavailable. Thumbnail download still works.' });
  if (drive.isDrive(url)) return res.status(400).json({ error: 'Use the Drive download button.' });
  if (frameio.isFrameio(url)) return res.status(400).json({ error: 'Use the Frame.io download button.' });
  const q = String(req.body.quality || '1080'); if (!okQuality(q)) return res.status(400).json({ error: 'Bad quality' });
  const ex = jobs.get(byKey.get(url + '|' + q)); if (ex && ex.status !== 'error') { claim(ex); return res.json({ id: ex.id }); }   // already running or ready: reuse
  const r = running();
  if (diskFull()) return res.status(503).json({ error: 'Server is busy. Try again in a few minutes.' });
  if (r.length >= MAX_JOBS) return res.status(503).json({ error: 'Server is busy. Try again in a minute.' });
  if (r.filter(j => j.ip === req.ip).length >= PER_IP) return res.status(429).json({ error: `Max ${PER_IP} downloads at once. Wait for one to finish.` });
  const nj = startJob(url, q, req.ip); claim(nj); res.json({ id: nj.id });
});

const HLS_ALLOW = /(^|\.)(vimeocdn\.com|dmcdn\.net|v\.redd\.it)$/i;
app.post('/api/hls', (req, res) => {
  if (limited(req, res)) return;
  let u; try { u = new URL(String(req.body.url || '').trim()); } catch { return res.status(400).json({ error: 'Invalid HLS URL' }); }
  if (u.protocol !== 'https:' || !HLS_ALLOW.test(u.hostname)) return res.status(400).json({ error: 'Unsupported HLS host' });
  const q = String(req.body.quality || '1080'); if (!okQuality(q)) return res.status(400).json({ error: 'Bad quality' });
  const title = String(req.body.title || '').slice(0, 120);
  const referer = /^https:\/\/([a-z0-9-]+\.)?(vimeo|dailymotion|reddit)\.com\//i.test(req.body.referer || '') ? req.body.referer : '';
  const ex = jobs.get(byKey.get(u.href + '|' + q)); if (ex && ex.status !== 'error') { claim(ex); return res.json({ id: ex.id }); }
  const r = running();
  if (diskFull()) return res.status(503).json({ error: 'Server is busy. Try again in a few minutes.' });
  if (r.length >= MAX_JOBS) return res.status(503).json({ error: 'Server is busy. Try again in a minute.' });
  if (r.filter(j => j.ip === req.ip).length >= PER_IP) return res.status(429).json({ error: `Max ${PER_IP} downloads at once. Wait for one to finish.` });
  const nj = startJob(u.href, q, req.ip, { title, referer, isHls: true, site: 'extension-hls' }); claim(nj); res.json({ id: nj.id });
});

app.get('/api/jobs/:id', (req, res) => {
  const j = jobs.get(req.params.id); if (!j) return res.status(404).json({ error: 'Expired. Start the download again.' });
  let { pct, speed } = j;
  if (j.status === 'running' && j.stage !== 'Finishing') {       // progress from the disk: always works, with or without aria2c
    const b = diskBytes(j.dir), now = Date.now();
    if (j.lb !== undefined && now > j.lt && b >= j.lb) j.sp = (b - j.lb) / ((now - j.lt) / 1000);
    j.lb = b; j.lt = now; j.bytes = b;
    if (j.total > 0) pct = Math.min(99, b / j.total * 100);
    if (j.sp) speed = (j.sp / 1e6).toFixed(1) + ' MB/s';
  }
  res.json({ status: j.status, stage: j.stage, pct, speed, eta: j.eta, error: j.error, name: j.name, size: j.size, bytes: j.bytes || 0 });
});
app.get('/api/jobs/:id/file', (req, res) => {
  const j = jobs.get(req.params.id);
  if (!j || j.status !== 'done') return res.status(404).send('File expired. Start the download again.');
  res.download(j.file, j.name);
});

const removeJob = (id, j) => { fs.rm(j.dir, { recursive: true, force: true }, () => {}); jobs.delete(id); if (byKey.get(j.key) === id) byKey.delete(j.key); };
setInterval(() => {                                   // old finished/failed downloads are deleted automatically
  for (const [id, j] of jobs) if (Date.now() - j.created > TTL && j.status !== 'running') removeJob(id, j);
}, 60000);
// Disk guard: stops oversized or stuck downloads and deletes the oldest finished files first when the disk limit is reached.
setInterval(() => {
  let total = 0;
  for (const j of jobs.values()) {
    j.diskb = diskBytes(j.dir); total += j.diskb;
    if (j.status !== 'running' || !j.p) continue;
    if (j.diskb > MAX_JOB_BYTES) { j.tooBig = true; j.p.kill('SIGKILL'); }
    else if (Date.now() - j.created > MAX_RUN_MS) { j.timedOut = true; j.p.kill('SIGKILL'); }
    else if (!j.tInfo && Date.now() - j.created > 100000) { j.timedOut = true; j.p.kill('SIGKILL'); }
  }
  if (total > MAX_DISK_BYTES) {
    const old = [...jobs.entries()].filter(([, j]) => j.status !== 'running').sort((x, y) => x[1].created - y[1].created);
    for (const [id, j] of old) { removeJob(id, j); total -= j.diskb || 0; if (total <= MAX_DISK_BYTES * 0.7) break; }
  }
  diskTotal = total;
}, 10000);
// keep yt-dlp fresh (pip install): sites change often
const upd = () => { if (!process.env.YTDLP_PATH) execFile('pip3', ['install', '-U', '--break-system-packages', 'yt-dlp[default,curl-cffi]'], { timeout: 180000 }, () => {}); };
upd(); setInterval(upd, 12 * 3600e3);
execFile(YT, ['--version'], () => {});   // warm up

app.listen(PORT, () => console.log('NEEDONE Downloader on http://localhost:' + PORT));
