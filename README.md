# NEEDONE Downloader

Paste a link, get a result page (thumbnail, quick download, all formats), download. 16 languages incl. Bengali, dark/light theme.

## Deploy (Render / Railway / VPS)
Use the included Dockerfile (installs ffmpeg, aria2, yt-dlp). Netlify cannot run this.

## Environment variables
- RESIDENTIAL_PROXY : comma separated proxies for YouTube, Facebook, Instagram, TikTok, X (best success rate)
  e.g. http://user:pass@host:port,http://user:pass@host2:port
- DATACENTER_PROXY  : proxies for the other sites (cheaper)
- YTDLP_COOKIES     : path to a cookies.txt (helps with login/age-gated videos)
- MAX_JOBS (4), PER_IP (2), USE_ARIA2=off to disable multi-connection speed boost

YouTube blocks most datacenter IPs (Render included). Without a residential proxy or cookies, YouTube links will often fail.
yt-dlp self-updates on start and every 12 hours.

## Add a language
In public/app.js add a line to L (flag + name) and a pipe-separated line to D (21 parts, same order as K).
