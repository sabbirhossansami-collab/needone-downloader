# NEEDONE Downloader — Chrome Extension

Companion extension for https://downloader.needonetools.com

The website's server IP is blocked by Instagram/YouTube, so when a download
fails on the website it offers this extension. After installing once, the
user keeps downloading **on the website** (traffic and ads stay there), but
the extension extracts the direct media link through the user's own
browser/IP and starts the file download.

## How it works

- `externally_connectable` allows only the two NEEDONE Downloader origins
  to message the extension.
- Message API (from the website):
  - `{type:'ping'}` → `{ok:true, version}`
  - `{type:'extract', url}` → `{ok:true, title, thumbnail, formats:[{label,url,ext}]}` or `{ok:false, error}`
  - `{type:'download', url, filename, ext}` → `{ok:true}` (chrome.downloads)
- Extraction runs in the service worker with the user's cookies
  (`credentials:'include'`): Instagram (media-info API → ?__a=1 → HTML
  scrape; video/photo/carousel), Pinterest (PinResource API → __PWS_DATA__
  → og scrape; video/photo), Facebook (browser_native_hd/sd_url),
  TikTok (universal data itemStruct), Vimeo (`player.vimeo.com`
  `window.playerConfig` + HLS remux via `/api/hls`), Reddit (Shreddit HTML +
  CMAF/DASH MP4s + HLS remux), Dailymotion (metadata API), Pexels (VideoObject
  / `video_files`), Pixabay (`cdn.pixabay.com/video` + `og:image` fallback),
  YouTube best-effort (Innertube `ANDROID_VR` 1.65.10 with `INNERTUBE_API_KEY`
  + `visitorData` + reachability probe, `IOS` fallback; honest PO-token error
  when blocked).
- No tracking, no analytics, no storage, no remote code.

## Test it (load unpacked)

1. Unzip `needone-extension.zip` (or use this folder directly).
2. Open `chrome://extensions` in Chrome.
3. Turn on **Developer mode** (top-right).
4. Click **Load unpacked** and select this folder.
5. The extension ID must read `oclfgnkcbmoelejefbnmnmfkobinlfib`
   (pinned by the `key` field in manifest.json so the website can find it).
6. Open https://downloader.needonetools.com/instagram-video-downloader,
   paste an Instagram reel link, press Download. If the server is blocked,
   the website automatically extracts through the extension and shows the
   download buttons on the website.

## Publish to the Chrome Web Store

1. Remove the `"key"` field from `manifest.json` (the store assigns its own
   ID and rejects a packaged key).
2. Zip the folder contents and upload in the Chrome Web Store developer
   dashboard. Note: Google often rejects downloader extensions, especially
   ones mentioning YouTube — the listing text should lead with
   Instagram/Pinterest/Facebook/TikTok.
3. After publishing, update two constants in the website's
   `public/app.js` (`~/workspace/needone-downloader`):
   - `EXTENSION_ID` → the store-assigned ID
   - `EXTENSION_STORE_URL` → the store listing URL
   Then push and let Render redeploy.
