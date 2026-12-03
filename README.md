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

## Blocks ("The platform blocked this request")
- Datacenter IPs (Render etc.) are often blocked by YouTube/Facebook/Instagram. Fix = better connections:
  RESIDENTIAL_PROXY (hard sites first) and DATACENTER_PROXY (cheap sites), comma separated, several entries each. A rotating residential gateway works too.
- When a connection is blocked the server automatically retries on the next one (up to 4 tries), marks the bad proxy as cooling down for 5 min, and falls back to a direct connection last (for easy sites direct goes first to save proxy traffic).
- The Dockerfile also builds the optional YouTube PO-token provider (start.sh runs it). If the build step fails it is skipped.
- Server logs show the real reason for each failure: look for "[job] ... FAILED" and "[info] failed".
- YTDLP_COOKIES (cookies.txt of a throwaway Google account) can help for age/login-gated videos.

## SEO (what is built in)
- A real page for each of the 25 sites, in English and Bengali: /facebook-video-downloader, /bn/facebook-video-downloader ...
  Each has its own title, description, canonical, hreflang, Open Graph, JSON-LD (WebApplication, FAQPage, BreadcrumbList) and visible text + FAQ.
- /sitemap.xml and /robots.txt are generated. Blog at /blog with article pages (edit POSTS in seo.js; write more of them).
- Set BASE_URL to your real domain so canonical links and the sitemap use it.
- To do (outside the code): use your own domain (not onrender.com), add the site to Google Search Console and Bing Webmaster Tools and submit /sitemap.xml, get backlinks (your Facebook page, Telegram, WhatsApp community, YouTube descriptions), keep adding useful blog posts, keep the site fast.
- Support/contact details live in SUPPORT at the top of seo.js.

## Cookies (YouTube) on Render
1. Use a throwaway Google account (not your main one). Log in to YouTube in a private window, export cookies.txt with a "cookies.txt" browser extension, then close the window.
2. Render > your service > Environment > Secret Files: add cookies1.txt (and cookies2.txt ...). They appear in /etc/secrets/.
3. Environment variable:  YTDLP_COOKIES=/etc/secrets/cookies1.txt,/etc/secrets/cookies2.txt   (one path also works)
- Checked at start: "[cookies] cookie file N: OK / MISSING / EXPIRED / INVALID / REJECTED" (values are never logged). Files inside the app folder are refused.
- A cookie that fails with a login/bot error rests for 30 minutes and the next one is used. Cookies are used for YouTube links only.
- Each call gets a private temp copy (mode 600) that is deleted afterwards, so read-only Secret Files work.
- GET /api/cookies-status -> {total, healthy, cooling}   GET /api/proxy-status -> counts only.
- Order of tries (max 4): cookie+residential -> cookie+direct -> no cookie+residential -> direct. A proxy that fails 3 times in a row rests for 15 minutes.
- Log line per request:  [extract] site=youtube.com cookie=1 proxy=residential try=1 took=3.2s
- Never commit cookie files (.gitignore and .dockerignore already ignore cookies*.txt and *.cookies).

## Disk safety
Finished downloads are deleted after TTL_MIN (20). Each download is limited to MAX_JOB_MB (2000) and MAX_RUN_MIN (30); when all downloads together pass MAX_DISK_MB (4000) the oldest finished files are deleted first and new downloads wait. The download folder is wiped at every start.

## Stats (privacy friendly)
Counts only: no IP stored, no cookie set, Do-Not-Track respected. The Support box shows "Live now" and "Visitors, last 42 h" (STATS_HOURS=24 to change).
Owner report: /stats?key=YOUR_STATS_KEY (set STATS_KEY first, otherwise the page stays off). On Render free the history is lost at each deploy; set STATS_FILE to a persistent disk path to keep it.

## Legal pages and takedowns
/terms, /dmca and /privacy are included (have a lawyer review them for your country). To block a link after a valid complaint, add part of it to BLOCKLIST (comma separated), for example BLOCKLIST=watch?v=abc123,fb.watch/xyz.
