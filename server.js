const express = require('express'), { spawn, execFile } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path'), crypto = require('crypto');

const PORT = process.env.PORT || 3000, YT = process.env.YTDLP_PATH || 'yt-dlp';
const COOKIES = process.env.YTDLP_COOKIES || '';
const MAX_JOBS = +process.env.MAX_JOBS || 4, PER_IP = +process.env.PER_IP || 2, TTL = 20 * 60e3;
const TMP = path.join(os.tmpdir(), 'needone-dl'); fs.mkdirSync(TMP, { recursive: true });

const HOSTS = ['youtube.com','youtu.be','youtube-nocookie.com','vimeo.com','facebook.com','fb.watch','fb.com','instagram.com','tiktok.com','x.com','twitter.com','pinterest.com','pin.it','reddit.com','redd.it','dailymotion.com','twitch.tv','streamable.com','drive.google.com','dropbox.com','pexels.com','pixabay.com','mixkit.co','videvo.net','coverr.co','soundcloud.com','bandcamp.com','freesound.org','uppbeat.io','zapsplat.com','sonniss.com','archive.org'];
const QUALITIES = ['2160','1440','1080','720','480','best','mp3','m4a'];

function validate(raw) {
  let u; try { u = new URL(String(raw || '').trim()); } catch { throw new Error('Paste a valid link'); }
  if (!/^https?:$/.test(u.protocol)) throw new Error('Only http and https links work');
  if (u.username || u.password) throw new Error('Links with a password are not allowed');
  const h = u.hostname.toLowerCase();
  if (!HOSTS.some(x => h === x || h.endsWith('.' + x))) throw new Error('This website is not supported yet');
  return u.toString();
}
function buildArgs(url, q, outTpl) {
  const a = ['--newline', '--no-warnings', '--no-playlist', '--no-mtime', '--restrict-filenames', '-o', outTpl,
    '--progress-template', 'download:NEEDONE_P:%(progress._percent_str)s|%(progress._speed_str)s|%(progress._eta_str)s'];
  if (COOKIES && fs.existsSync(COOKIES)) a.push('--cookies', COOKIES);
  if (q === 'mp3' || q === 'm4a') a.push('-x', '--audio-format', q, '--audio-quality', '0');
  else {
    const h = q === 'best' ? '' : `[height<=${q}]`;
    a.push('-f', `bv*[vcodec^=avc1]${h}+ba[ext=m4a]/b[ext=mp4]${h}/bv*${h}+ba/b${h}/best`, '--merge-output-format', 'mp4');
  }
  a.push('--print', 'after_move:NEEDONE_FILE:%(filepath)s', url);
  return a;
}

const app = express(); app.set('trust proxy', 1); app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));
const jobs = new Map();

app.get('/api/sites', (_, res) => res.json({ hosts: HOSTS }));

app.post('/api/info', (req, res) => {
  let url; try { url = validate(req.body.url); } catch (e) { return res.status(400).json({ error: e.message }); }
  const args = ['-J', '--no-playlist', '--no-warnings', url];
  if (COOKIES && fs.existsSync(COOKIES)) args.unshift('--cookies', COOKIES);
  execFile(YT, args, { timeout: 30000, maxBuffer: 50e6 }, (err, out) => {
    if (err) return res.status(422).json({ error: "Couldn't read this link. Check that the video is public." });
    try {
      const j = JSON.parse(out);
      res.json({ title: j.title, thumbnail: j.thumbnail, duration: j.duration, uploader: j.uploader || j.channel || '', site: j.extractor_key });
    } catch { res.status(422).json({ error: "Couldn't read this link." }); }
  });
});

app.post('/api/download', (req, res) => {
  let url; try { url = validate(req.body.url); } catch (e) { return res.status(400).json({ error: e.message }); }
  const q = QUALITIES.includes(req.body.quality) ? req.body.quality : '1080';
  const running = [...jobs.values()].filter(j => j.status === 'running');
  if (running.length >= MAX_JOBS) return res.status(503).json({ error: 'Server is busy. Try again in a minute.' });
  if (running.filter(j => j.ip === req.ip).length >= PER_IP) return res.status(429).json({ error: `Max ${PER_IP} downloads at once. Wait for one to finish.` });

  const id = crypto.randomBytes(8).toString('hex'), dir = path.join(TMP, id); fs.mkdirSync(dir);
  const job = { id, ip: req.ip, dir, status: 'running', stage: 'Starting', pct: 0, speed: '', eta: '', file: null, created: Date.now(), error: '' };
  jobs.set(id, job);
  const p = spawn(YT, buildArgs(url, q, path.join(dir, '%(title).100B [%(id)s].%(ext)s')), { windowsHide: true });
  let errTail = '';
  const onLine = l => {
    if (l.startsWith('NEEDONE_P:')) {
      const [pc, sp, eta] = l.slice(10).split('|'); const n = parseFloat(pc);
      if (!isNaN(n)) job.pct = Math.max(job.pct, Math.min(99, n));
      job.speed = (sp || '').trim().replace('NA', ''); job.eta = (eta || '').trim().replace('NA', ''); job.stage = 'Downloading';
    } else if (l.startsWith('NEEDONE_FILE:')) job.file = l.slice(13).trim();
    else if (/^\[(Merger|ExtractAudio|VideoConvertor)\]/.test(l)) { job.stage = 'Finishing'; job.pct = 99; job.speed = ''; job.eta = ''; }
  };
  let buf = ''; p.stdout.on('data', d => { buf += d; const L = buf.split(/\r?\n/); buf = L.pop(); L.forEach(onLine); });
  p.stderr.on('data', d => { errTail = (errTail + d).slice(-600); });
  p.on('close', code => {
    if (code === 0 && job.file && fs.existsSync(job.file)) { job.status = 'done'; job.pct = 100; job.stage = 'Ready'; job.name = path.basename(job.file); job.size = fs.statSync(job.file).size; }
    else { job.status = 'error'; job.error = (/ERROR:\s*(.+)/.exec(errTail) || [])[1] || 'Download failed'; if (/login|sign in|private|cookies/i.test(job.error)) job.error = 'This video needs a login or is private.'; }
  });
  res.json({ id });
});

app.get('/api/jobs/:id', (req, res) => {
  const j = jobs.get(req.params.id); if (!j) return res.status(404).json({ error: 'Expired. Start the download again.' });
  const { status, stage, pct, speed, eta, error, name, size } = j; res.json({ status, stage, pct, speed, eta, error, name, size });
});
app.get('/api/jobs/:id/file', (req, res) => {
  const j = jobs.get(req.params.id);
  if (!j || j.status !== 'done') return res.status(404).send('File expired. Start the download again.');
  res.download(j.file, j.name);
});

setInterval(() => {
  for (const [id, j] of jobs) if (Date.now() - j.created > TTL && j.status !== 'running') { fs.rm(j.dir, { recursive: true, force: true }, () => {}); jobs.delete(id); }
}, 60000);

app.listen(PORT, () => console.log('NEEDONE Downloader running on http://localhost:' + PORT));
