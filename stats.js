// Privacy-friendly stats: only counts. No IP is stored, no cookie is set, nothing personal is kept.
// A visitor is a short one-way hash of (IP + browser + today's date + a secret) that is kept in memory only, so it
// cannot be reversed and changes every day. Do-Not-Track / Global Privacy Control visitors are not counted.
const crypto = require('crypto'), fs = require('fs'), os = require('os'), path = require('path');

const FILE = process.env.STATS_FILE || path.join(os.tmpdir(), 'needone-stats.json');   // set STATS_FILE to a persistent disk path to keep history across deploys
const HOURS = +process.env.STATS_HOURS || 42, KEY = process.env.STATS_KEY || '';
const SECRET = process.env.STATS_SALT || crypto.randomBytes(16).toString('hex');
const BOT = /bot|crawl|spider|slurp|preview|facebookexternalhit|headless|monitor|uptime|curl|wget|python-requests/i;

let data = { hours: {}, days: {} };                 // hours: 'YYYY-MM-DDTHH' -> [hash]; days: 'YYYY-MM-DD' -> { v: visitors, e: { event: { site: n } } }
try { data = Object.assign(data, JSON.parse(fs.readFileSync(FILE, 'utf8'))); } catch {}
const hourSets = new Map(Object.entries(data.hours).map(([k, a]) => [k, new Set(a)]));
const daySets = new Map();                          // today's unique hashes (to count unique visitors per day)
const live = new Map();                             // hash -> last seen (ms), memory only

const day = (d = new Date()) => d.toISOString().slice(0, 10), hour = (d = new Date()) => d.toISOString().slice(0, 13);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const token = req => crypto.createHash('sha256').update(SECRET + day() + req.ip + (req.headers['user-agent'] || '')).digest('hex').slice(0, 12);
const counted = req => !(req.headers.dnt === '1' || req.headers['sec-gpc'] === '1' || BOT.test(req.headers['user-agent'] || ''));
const dayRec = d => data.days[d] || (data.days[d] = { v: 0, e: {} });

function ev(kind, site) {
  const r = dayRec(day()); const e = r.e[kind] || (r.e[kind] = {}); e[site || 'other'] = (e[site || 'other'] || 0) + 1;
}
function liveNow() { const cut = Date.now() - 90e3; let n = 0; for (const [k, t] of live) { if (t < cut) live.delete(k); else n++; } return n; }
function visitors() {                                // unique visitors in the last HOURS hours
  const all = new Set(), now = Date.now();
  for (let i = 0; i < HOURS; i++) { const s = hourSets.get(hour(new Date(now - i * 3600e3))); if (s) s.forEach(x => all.add(x)); }
  return all.size;
}
function flush() {
  try {
    const cutH = hour(new Date(Date.now() - 50 * 3600e3)), cutD = day(new Date(Date.now() - 60 * 86400e3));
    for (const k of [...hourSets.keys()]) if (k < cutH) hourSets.delete(k);
    for (const k of Object.keys(data.days)) if (k < cutD) delete data.days[k];
    data.hours = Object.fromEntries([...hourSets].map(([k, s]) => [k, [...s]]));
    fs.writeFileSync(FILE, JSON.stringify(data));
  } catch {}
}
setInterval(flush, 60000); process.on('SIGTERM', () => { flush(); process.exit(0); });

module.exports = function mount(app, { limited }) {
  const seen = (req, count) => {
    if (!counted(req)) return;
    const t = token(req); live.set(t, Date.now());
    if (!count) return;
    const h = hour(), d = day();
    if (!hourSets.has(h)) hourSets.set(h, new Set()); hourSets.get(h).add(t);
    if (!daySets.has(d)) { daySets.clear(); daySets.set(d, new Set()); }
    const ds = daySets.get(d); if (!ds.has(t)) { ds.add(t); dayRec(d).v++; }
  };
  app.post('/api/hit', (req, res) => { if (!limited(req, res)) { seen(req, true); res.json({ ok: 1 }); } });
  app.post('/api/ping', (req, res) => { if (!limited(req, res)) { seen(req, false); res.json({ ok: 1 }); } });
  app.get('/api/stats', (req, res) => { if (limited(req, res)) return; res.set('Cache-Control', 'no-store'); res.json({ live: liveNow(), visitors: visitors(), hours: HOURS }); });

  // Owner-only report: /stats?key=YOUR_STATS_KEY  (disabled until STATS_KEY is set)
  app.get('/stats', (req, res) => {
    res.set('X-Robots-Tag', 'noindex');
    const k = String(req.query.key || '');
    if (!KEY || k.length !== KEY.length || !crypto.timingSafeEqual(Buffer.from(k), Buffer.from(KEY))) return res.status(404).send('Not found');
    const days = []; for (let i = 13; i >= 0; i--) { const d = day(new Date(Date.now() - i * 86400e3)); days.push([d, data.days[d] || { v: 0, e: {} }]); }
    const max = Math.max(1, ...days.map(([, r]) => r.v)), sum = (n, f) => days.slice(-n).reduce((a, [, r]) => a + f(r), 0);
    const tot = (r, kind) => Object.values(r.e[kind] || {}).reduce((a, b) => a + b, 0);
    const by = {}; days.slice(-7).forEach(([, r]) => Object.entries(r.e).forEach(([kind, m]) => Object.entries(m).forEach(([s, n]) => { (by[s] = by[s] || {})[kind] = (by[s][kind] || 0) + n; })));
    const rows = Object.entries(by).map(([s, o]) => ({ s, look: (o.info_ok || 0) + (o.info_fail || 0), fail: o.info_fail || 0, dl: o.dl || 0, ok: o.dl_ok || 0, bad: o.dl_fail || 0 })).sort((a, b) => b.look - a.look);
    res.type('html').send(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Stats</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:820px;margin:30px auto;padding:0 16px;color:#10200f}h1{font-size:24px}h2{margin-top:30px}table{border-collapse:collapse;width:100%}td,th{padding:7px 10px;border-bottom:1px solid #d6e5c8;text-align:left}th{font-size:13px;color:#587050}.bar{background:#9dff14;height:12px;border-radius:6px}.k{display:flex;gap:14px;flex-wrap:wrap}.k div{background:#f0f8e6;border-radius:12px;padding:12px 18px}.k b{font-size:26px;display:block}</style>
<h1>NEEDONE Downloader stats</h1><p>Counts only. No IP addresses or personal data are stored.</p>
<div class="k"><div><b>${liveNow()}</b>live now</div><div><b>${visitors()}</b>visitors, last ${HOURS} h</div><div><b>${days[13][1].v}</b>today</div><div><b>${days[12][1].v}</b>yesterday</div><div><b>${sum(7, r => r.v)}</b>last 7 days</div><div><b>${sum(14, r => r.v)}</b>last 14 days</div></div>
<h2>Visitors per day</h2><table>${days.slice().reverse().map(([d, r]) => `<tr><td>${d}</td><td style="width:60%"><div class="bar" style="width:${Math.round(r.v / max * 100)}%"></div></td><td>${r.v}</td><td>${tot(r, 'dl')} downloads</td></tr>`).join('')}</table>
<h2>Which sites people use (last 7 days)</h2><table><tr><th>Site</th><th>Links pasted</th><th>Lookup failed</th><th>Downloads started</th><th>Completed</th><th>Failed</th></tr>${rows.map(r => `<tr><td>${esc(r.s)}</td><td>${r.look}</td><td>${r.fail}${r.look ? ' (' + Math.round(r.fail / r.look * 100) + '%)' : ''}</td><td>${r.dl}</td><td>${r.ok}</td><td>${r.bad}</td></tr>`).join('') || '<tr><td colspan="6">No data yet</td></tr>'}</table>`);
  });
  return { ev };
};
