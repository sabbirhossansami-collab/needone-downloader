# NEEDONE Downloader (web app)

Community web app: paste a link, pick quality, download. Same yt-dlp engine as the NEEDONE panel.

## Run on your PC
1. Install Node.js 18+, ffmpeg, and yt-dlp (both must be in PATH)
2. `npm install` then `npm start`
3. Open http://localhost:3000

## Deploy for the community
Needs a server that can run yt-dlp (NOT Netlify). Use a VPS, Render, Railway or Fly.io with the included Dockerfile.

Optional env vars: PORT, MAX_JOBS (default 4 at once), PER_IP (default 2 per person), YTDLP_COOKIES (path to cookies.txt for login-only videos), YTDLP_PATH.

Tip: keep yt-dlp updated (rebuild the image monthly) because sites change often.
Only download content you have the right to use.
