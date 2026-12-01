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

## Ads
Edit public/ads-config.js. Slots: home_top, home_bottom, result_mid. Use adsenseClient + slot ids (Google AdSense) or paste another network's banner code under custom. Empty = no ads.

## Speed
- The site reads the link while you paste, so the result page opens instantly.
- Server downloads with 16 parallel connections (aria2c) and merges with ffmpeg.
- The last step (server to your device) is limited by the visitor's own internet. Deploy in a region close to your users (Render: Singapore for Bangladesh) and use a plan with real CPU and bandwidth.

public/logo.png is not included in this zip. Keep your own logo.png in the public folder.


## Google Drive
- Paste any Drive file link (/file/d/ID, open?id=, uc?id=, drive.usercontent...). Folders are not supported.
- Public ("Anyone with the link") files stream straight from Google to the visitor: no temp file, no memory buffer, Range/resume supported.
- Private files: optional "Sign in with Google" (scope drive.readonly). Set these env vars:
  GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, BASE_URL (your https site, no trailing slash)
  In Google Cloud Console: create OAuth client (Web), add redirect URI  BASE_URL/auth/google/callback
  Tokens stay in server memory only (about 1 hour), never written to disk. Use one instance, or move sessions to Redis for several.
- drive.readonly is a Google "restricted" scope: until the app is verified by Google, only the test users you list can sign in.
- Error codes: INVALID_LINK, FOLDER, NATIVE_DOC, PRIVATE, NO_ACCESS, DOWNLOAD_DISABLED, NOT_FOUND, RATE_LIMIT, AUTH_EXPIRED, NETWORK

## Why downloads are faster now
1. One yt-dlp process reads the info AND starts the download (no second extraction).
2. The download starts when the link is pasted (SPECULATIVE=off to disable).
3. Same link + quality is shared for 20 minutes, so the next person gets it instantly.
4. Progress comes from the disk, so it always moves (and works with aria2c).
5. yt-dlp is installed with pip (faster start, includes the YouTube JS solver) and auto-updates.
6. 16 parallel connections (aria2c) and ffmpeg only remuxes (no re-encoding).
Server logs print "[job] ... extract=Xs total=Ys size=ZMB" so you can see where the time goes.
