// NEEDONE Downloader — extension service worker.
// The NEEDONE Downloader website (downloader.needonetools.com) asks this
// extension to extract direct media links using the user's own browser/IP,
// because the website's server IP is blocked by Instagram/YouTube.
// No tracking, no data collection, no remote code. Nothing is stored.
'use strict';

const VERSION = '1.0.3';
const ALLOWED_ORIGINS = [
  'https://downloader.needonetools.com',
  'https://needone-downloader.onrender.com'
];
// Public web app id Instagram's own website sends; required by its API.
const IG_APP_ID = '936619743392459';

// ---------- helpers ----------

async function fetchText(url, opts) {
  const o = Object.assign({ credentials: 'include', redirect: 'follow' }, opts || {});
  const ms = o.timeout || 8000;
  delete o.timeout;
  if (!o.signal && typeof AbortSignal !== 'undefined' && AbortSignal.timeout) {
    o.signal = AbortSignal.timeout(ms);
  }
  const r = await fetch(url, o);
  const text = await r.text();
  return { status: r.status, url: r.url, text };
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'")
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>');
}

// URLs pulled out of embedded JSON by regex are still JSON-escaped.
function unescapeJsonString(s) {
  try { return JSON.parse('"' + String(s).replace(/"/g, '\\"') + '"'); }
  catch (e) { return String(s).replace(/\\\//g, '/').replace(/\\u0026/g, '&'); }
}

function ogMeta(html, prop) {
  const esc = prop.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let m = html.match(new RegExp('<meta[^>]+property=["\']' + esc + '["\'][^>]+content=["\']([^"\']*)["\']', 'i'));
  if (!m) m = html.match(new RegExp('<meta[^>]+content=["\']([^"\']*)["\'][^>]+property=["\']' + esc + '["\']', 'i'));
  return m ? decodeEntities(m[1]) : '';
}

// Find `"key":` in embedded JSON and parse the balanced {...} or [...] after it.
function extractJsonAfter(html, key, fromIndex) {
  const needle = '"' + key + '":';
  let i = html.indexOf(needle, fromIndex || 0);
  while (i !== -1) {
    let j = i + needle.length;
    while (j < html.length && /\s/.test(html[j])) j++;
    if (html[j] === '{' || html[j] === '[') {
      const open = html[j], close = open === '{' ? '}' : ']';
      let depth = 0, inStr = false, esc = false;
      for (let k = j; k < html.length; k++) {
        const c = html[k];
        if (inStr) {
          if (esc) esc = false;
          else if (c === '\\') esc = true;
          else if (c === '"') inStr = false;
        } else if (c === '"') inStr = true;
        else if (c === open) depth++;
        else if (c === close) {
          depth--;
          if (depth === 0) {
            try { return { value: JSON.parse(html.slice(j, k + 1)), end: k + 1 }; }
            catch (e) { break; }
          }
        }
      }
    }
    i = html.indexOf(needle, i + needle.length);
  }
  return null;
}

function dedupeFormats(formats) {
  const seen = new Set(), out = [];
  for (const f of formats) {
    if (!f || !f.url) continue;
    const key = f.url + '|' + (f.hls ? f.h || f.label : '');
    if (seen.has(key)) continue;
    seen.add(key);
    const entry = { label: f.label || 'Video', url: f.url, ext: f.ext || 'mp4' };
    if (f.hls) { entry.hls = true; entry.h = f.h || 1080; if (f.referer) entry.referer = f.referer; }
    out.push(entry);
  }
  return out;
}

function cleanTitle(s, fallback) {
  const t = decodeEntities(String(s || '')).replace(/\s+/g, ' ').trim();
  return (t || fallback || 'Video').slice(0, 120);
}

// ---------- Instagram ----------
// The reel/post page HTML no longer embeds video_versions for service-worker
// fetches, so extraction goes through Instagram's own web API first (the same
// calls instagram.com makes in the browser, with the user's cookies), then
// the ?__a=1 JSON endpoint, then an HTML scrape as last resort.

// Instagram shortcodes are the numeric media id in base64 (A-Za-z0-9-_).
function igShortcodeToMediaId(shortcode) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let id = 0n;
  for (const ch of shortcode) {
    const idx = alphabet.indexOf(ch);
    if (idx === -1) return null;
    id = id * 64n + BigInt(idx);
  }
  return id.toString();
}

function igVideoFormats(videoVersions) {
  if (!Array.isArray(videoVersions)) return [];
  return videoVersions
    .filter(v => v && v.url)
    .sort((a, b) => (b.height || 0) - (a.height || 0) || (b.width || 0) - (a.width || 0))
    .map(v => ({ label: v.height ? v.height + 'p' : 'Video', url: v.url, ext: 'mp4' }));
}

function igBestImage(item) {
  const candidates = item && item.image_versions2 && Array.isArray(item.image_versions2.candidates)
    ? item.image_versions2.candidates : [];
  return candidates.slice().sort((a, b) => (b.width || 0) - (a.width || 0))[0] || null;
}

// Build a result from a media "item" object (media-info API / ?__a=1 shape).
function igResultFromItem(item) {
  if (!item || typeof item !== 'object') return null;
  let formats = igVideoFormats(item.video_versions);
  const bestImg = igBestImage(item);
  const thumbnail = bestImg && bestImg.url ? bestImg.url : '';

  // Carousel post: best video/photo from each child.
  if (!formats.length && Array.isArray(item.carousel_media) && item.carousel_media.length) {
    item.carousel_media.forEach((child, i) => {
      const cv = igVideoFormats(child && child.video_versions);
      if (cv.length) {
        formats.push({ label: 'Video ' + (i + 1) + ' ' + cv[0].label, url: cv[0].url, ext: 'mp4' });
      } else {
        const ci = igBestImage(child);
        if (ci && ci.url) formats.push({ label: 'Photo ' + (i + 1), url: ci.url, ext: 'jpg' });
      }
    });
  }

  // Photo post (no video): offer the largest image.
  if (!formats.length && bestImg && bestImg.url) {
    formats = [{
      label: 'Photo' + (bestImg.width ? ' ' + bestImg.width + 'x' + bestImg.height : ''),
      url: bestImg.url,
      ext: 'jpg'
    }];
  }
  if (!formats.length) return null;

  let title = '';
  if (item.caption && item.caption.text) title = String(item.caption.text).split('\n')[0];
  return { ok: true, title: cleanTitle(title, 'Instagram video'), thumbnail, formats: dedupeFormats(formats) };
}

// Older ?__a=1 shape: {graphql:{shortcode_media:{...}}}
function igResultFromShortcodeMedia(sm) {
  if (!sm || typeof sm !== 'object') return null;
  const formats = [];
  if (sm.is_video && sm.video_url) {
    const h = sm.dimensions && sm.dimensions.height;
    formats.push({ label: h ? h + 'p' : 'Video', url: sm.video_url, ext: 'mp4' });
  }
  const edges = sm.edge_sidecar_to_children && Array.isArray(sm.edge_sidecar_to_children.edges)
    ? sm.edge_sidecar_to_children.edges : [];
  edges.forEach((e, i) => {
    const n = e && e.node;
    if (!n) return;
    if (n.is_video && n.video_url) formats.push({ label: 'Video ' + (i + 1), url: n.video_url, ext: 'mp4' });
    else if (n.display_url) formats.push({ label: 'Photo ' + (i + 1), url: n.display_url, ext: 'jpg' });
  });
  if (!formats.length && sm.display_url) {
    formats.push({ label: 'Photo', url: sm.display_url, ext: 'jpg' });
  }
  if (!formats.length) return null;

  let title = '';
  const capEdges = sm.edge_media_to_caption && Array.isArray(sm.edge_media_to_caption.edges)
    ? sm.edge_media_to_caption.edges : [];
  if (capEdges[0] && capEdges[0].node && capEdges[0].node.text) {
    title = String(capEdges[0].node.text).split('\n')[0];
  }
  return {
    ok: true,
    title: cleanTitle(title, 'Instagram video'),
    thumbnail: sm.display_url || '',
    formats: dedupeFormats(formats)
  };
}

const IG_HEADERS = { 'x-ig-app-id': IG_APP_ID, 'x-requested-with': 'XMLHttpRequest' };

// Strategy A: media info API (what the Instagram web player itself calls).
async function igViaMediaInfo(shortcode) {
  const mediaId = igShortcodeToMediaId(shortcode);
  if (!mediaId) return null;
  for (const host of ['www.instagram.com', 'i.instagram.com']) {
    try {
      const r = await fetchText(
        'https://' + host + '/api/v1/media/' + mediaId + '/info/',
        { headers: IG_HEADERS }
      );
      if (r.status !== 200) continue;
      const data = JSON.parse(r.text);
      const item = data && Array.isArray(data.items) ? data.items[0] : null;
      const res = igResultFromItem(item);
      if (res) return res;
    } catch (e) { /* try next host / strategy */ }
  }
  return null;
}

// Strategy B: ?__a=1&__d=dis JSON endpoint.
async function igViaA1(kind, shortcode) {
  const kinds = kind === 'p' ? ['p', 'reel'] : ['reel', 'p'];
  for (const k of kinds) {
    try {
      const r = await fetchText(
        'https://www.instagram.com/' + k + '/' + shortcode + '/?__a=1&__d=dis',
        { headers: IG_HEADERS }
      );
      if (r.status !== 200) continue;
      const data = JSON.parse(r.text);
      if (data && Array.isArray(data.items) && data.items[0]) {
        const res = igResultFromItem(data.items[0]);
        if (res) return res;
      }
      const res = igResultFromShortcodeMedia(data && data.graphql && data.graphql.shortcode_media);
      if (res) return res;
    } catch (e) { /* try next kind / strategy */ }
  }
  return null;
}

// Strategy C: page HTML scrape (last resort).
async function igViaHtml(kind, shortcode) {
  const page = 'https://www.instagram.com/' + kind + '/' + shortcode + '/';
  const { text: html } = await fetchText(page);

  let formats = [];
  const vv = extractJsonAfter(html, 'video_versions');
  if (vv && Array.isArray(vv.value)) formats = igVideoFormats(vv.value);
  if (!formats.length) {
    const vu = html.match(/"video_url":"([^"]+)"/);
    if (vu) formats = [{ label: 'Video', url: unescapeJsonString(vu[1]), ext: 'mp4' }];
  }
  if (!formats.length) {
    const ogv = ogMeta(html, 'og:video:secure_url') || ogMeta(html, 'og:video:url') || ogMeta(html, 'og:video');
    if (ogv) formats = [{ label: 'Video', url: ogv, ext: 'mp4' }];
  }

  let thumbnail = ogMeta(html, 'og:image');
  const iv = extractJsonAfter(html, 'image_versions2');
  const candidates = iv && iv.value && Array.isArray(iv.value.candidates) ? iv.value.candidates : [];
  if (!thumbnail && candidates.length) thumbnail = candidates[0].url || '';
  if (!formats.length && candidates.length) {
    const best = candidates.slice().sort((a, b) => (b.width || 0) - (a.width || 0))[0];
    if (best && best.url) {
      formats = [{ label: 'Photo' + (best.width ? ' ' + best.width + 'x' + best.height : ''), url: best.url, ext: 'jpg' }];
    }
  }
  if (!formats.length) return null;

  let title = '';
  const cap = html.match(/"caption":\{"text":"((?:[^"\\]|\\.)*)"/);
  if (cap) title = unescapeJsonString(cap[1]).split('\n')[0];
  if (!title) title = ogMeta(html, 'og:title').replace(/\s+on Instagram.*$/i, '');

  return { ok: true, title: cleanTitle(title, 'Instagram video'), thumbnail, formats: dedupeFormats(formats) };
}

async function extractInstagram(url) {
  const m = url.match(/instagram\.com\/(p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  if (!m) return { ok: false, error: 'That does not look like an Instagram post or reel link.' };
  const kind = m[1] === 'reels' ? 'reel' : m[1];
  const shortcode = m[2];
  const strategies = [
    () => igViaMediaInfo(shortcode),
    () => igViaA1(kind, shortcode),
    () => igViaHtml(kind, shortcode)
  ];
  for (const fn of strategies) {
    try {
      const res = await fn();
      if (res && res.ok && res.formats.length) return res;
    } catch (e) { /* next strategy */ }
  }
  return { ok: false, error: 'Could not find the video. If the post is private, log in to Instagram in this browser and try again.' };
}

// ---------- Pinterest ----------
// Pin page HTML served to a service-worker fetch often lacks the video data,
// so extraction uses Pinterest's own PinResource API first, then the page's
// __PWS_DATA__ JSON, then an og:/regex scrape.

function pinFormatsFromVideoList(videoList) {
  const mp4 = [], hls = [];
  if (!videoList || typeof videoList !== 'object') return { mp4, hls };
  for (const key of Object.keys(videoList)) {
    const v = videoList[key];
    if (!v || !v.url) continue;
    const h = v.height || Number((key.match(/(\d{3,4})P/i) || [])[1]) || 0;
    const entry = { label: h ? h + 'p' : 'Video', url: v.url, ext: 'mp4', _h: h };
    if (/\.m3u8(\?|$)/.test(v.url)) hls.push(entry);
    else mp4.push(entry);
  }
  mp4.sort((a, b) => b._h - a._h);
  mp4.forEach(f => delete f._h);
  hls.forEach(f => delete f._h);
  return { mp4, hls };
}

// Build a result from a pin data object (PinResource / __PWS_DATA__ shape).
function pinResultFromData(data) {
  if (!data || typeof data !== 'object') return null;
  const videos = data.videos && typeof data.videos === 'object' ? data.videos : {};
  const lists = pinFormatsFromVideoList(videos.video_list);
  let formats = lists.mp4;

  const images = data.images && typeof data.images === 'object' ? data.images : {};
  const orig = images.orig && images.orig.url ? images.orig : null;
  const thumbObj = images['736x'] || images['474x'] || orig;
  const thumbnail = thumbObj && thumbObj.url ? thumbObj.url : '';

  // Photo pin (no video): offer the original image.
  if (!formats.length && orig) {
    formats = [{
      label: 'Image' + (orig.width ? ' ' + orig.width + 'x' + orig.height : ''),
      url: orig.url,
      ext: 'jpg'
    }];
  }
  // HLS playlist only as a last resort (not a plain downloadable file).
  if (!formats.length && lists.hls.length) {
    formats = lists.hls.map(f => ({ label: 'Video (HLS)', url: f.url, ext: 'm3u8' }));
  }
  if (!formats.length) return null;

  const title = data.title || data.grid_title || data.description || '';
  return { ok: true, title: cleanTitle(title, 'Pinterest pin'), thumbnail, formats: dedupeFormats(formats) };
}

function pinLooksLikeData(node) {
  return !!(node && typeof node === 'object' &&
    ((node.videos && node.videos.video_list) || (node.images && node.images.orig)));
}

function deepFindByKey(node, key, depth) {
  if (!node || typeof node !== 'object' || depth > 14) return null;
  if (Object.prototype.hasOwnProperty.call(node, key) && pinLooksLikeData(node[key])) {
    return node[key];
  }
  for (const k of Object.keys(node)) {
    const found = deepFindByKey(node[k], key, depth + 1);
    if (found) return found;
  }
  return null;
}

function deepFindPinData(node, depth) {
  if (!node || typeof node !== 'object' || depth > 14) return null;
  if (pinLooksLikeData(node)) return node;
  for (const k of Object.keys(node)) {
    const found = deepFindPinData(node[k], depth + 1);
    if (found) return found;
  }
  return null;
}

// Strategy A: PinResource API (what pinterest.com itself calls).
async function pinViaResource(pinId) {
  const data = encodeURIComponent(JSON.stringify({
    options: { id: pinId, field_set_key: 'detailed' }
  }));
  const source = encodeURIComponent('/pin/' + pinId + '/');
  const url = 'https://www.pinterest.com/resource/PinResource/get/?source_url=' + source + '&data=' + data;
  const r = await fetchText(url, {
    headers: { 'x-requested-with': 'XMLHttpRequest', 'Accept': 'application/json' }
  });
  if (r.status !== 200) return null;
  const json = JSON.parse(r.text);
  const pin = json && json.resource_response && json.resource_response.data;
  return pinResultFromData(pin);
}

// Regex/og scrape of pin page HTML (last resort).
function pinScrapeHtml(html) {
  let formats = [];
  const vl = extractJsonAfter(html, 'video_list');
  if (vl && vl.value && typeof vl.value === 'object') {
    formats = pinFormatsFromVideoList(vl.value).mp4;
  }
  if (!formats.length) {
    const ogv = ogMeta(html, 'og:video:secure_url') || ogMeta(html, 'og:video:url') || ogMeta(html, 'og:video');
    if (ogv && !/\.m3u8(\?|$)/.test(ogv)) formats = [{ label: 'Video', url: ogv, ext: 'mp4' }];
  }
  if (!formats.length) {
    const cu = html.match(/"contentUrl":"([^"]+\.mp4[^"]*)"/);
    if (cu) formats = [{ label: 'Video', url: unescapeJsonString(cu[1]), ext: 'mp4' }];
  }
  const thumbnail = ogMeta(html, 'og:image');
  if (!formats.length && thumbnail) {
    formats = [{ label: 'Image', url: thumbnail, ext: 'jpg' }];
  }
  if (!formats.length) return null;
  return {
    ok: true,
    title: cleanTitle(ogMeta(html, 'og:title'), 'Pinterest pin'),
    thumbnail,
    formats: dedupeFormats(formats)
  };
}

// Strategy B: pin page HTML — __PWS_DATA__ JSON first, then scrape.
async function pinViaHtml(pageUrl, pinId) {
  const r = await fetchText(pageUrl, {
    headers: {
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
      'Accept-Language': 'en-US,en;q=0.9'
    }
  });
  const html = r.text;
  const pws = html.match(/<script[^>]+id="__PWS_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (pws) {
    try {
      const data = JSON.parse(pws[1]);
      let pin = pinId ? deepFindByKey(data, pinId, 0) : null;
      if (!pin) pin = deepFindPinData(data, 0);
      const res = pinResultFromData(pin);
      if (res) return res;
    } catch (e) { /* fall through to scrape */ }
  }
  return pinScrapeHtml(html);
}

async function extractPinterest(url) {
  let pinId = (url.match(/pinterest\.[a-z.]+\/pin\/(\d+)/) || [])[1] || '';
  let pageUrl = url;

  if (!pinId) {
    // pin.it short link or other shape: resolve the redirect first.
    try {
      const r = await fetchText(url);
      pageUrl = r.url || url;
      pinId = (pageUrl.match(/\/pin\/(\d+)/) || [])[1] || '';
      if (!pinId) {
        const res = pinScrapeHtml(r.text);
        if (res) return res;
      }
    } catch (e) { /* continue to honest error below */ }
  }

  if (pinId) {
    try {
      const res = await pinViaResource(pinId);
      if (res && res.ok && res.formats.length) return res;
    } catch (e) { /* fallback to HTML */ }
    pageUrl = 'https://www.pinterest.com/pin/' + pinId + '/';
  }

  try {
    const res = await pinViaHtml(pageUrl, pinId);
    if (res && res.ok && res.formats.length) return res;
  } catch (e) { /* honest error below */ }

  return { ok: false, error: 'Could not find a video or image on that pin. Open the pin in this browser, copy its link, and try again.' };
}

// ---------- Facebook ----------

async function extractFacebook(url) {
  const { text: html } = await fetchText(url);
  const pick = names => {
    for (const n of names) {
      const m = html.match(new RegExp('"' + n + '":"([^"]+)"'));
      if (m) return unescapeJsonString(m[1]);
    }
    return '';
  };
  const hd = pick(['browser_native_hd_url', 'playable_url_quality_hd', 'hd_src']);
  const sd = pick(['browser_native_sd_url', 'playable_url', 'sd_src']);
  const formats = [];
  if (hd) formats.push({ label: 'HD', url: hd, ext: 'mp4' });
  if (sd && sd !== hd) formats.push({ label: 'SD', url: sd, ext: 'mp4' });
  if (!formats.length) {
    return { ok: false, error: 'Could not find the video. Log in to Facebook in this browser, open the video once, then try again.' };
  }
  return {
    ok: true,
    title: cleanTitle(ogMeta(html, 'og:title'), 'Facebook video'),
    thumbnail: ogMeta(html, 'og:image'),
    formats: dedupeFormats(formats)
  };
}

// ---------- TikTok ----------

async function extractTikTok(url) {
  const { text: html } = await fetchText(url);
  let item = null;

  const uni = html.match(/<script[^>]+id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
  if (uni) {
    try {
      const data = JSON.parse(uni[1]);
      const scope = data && data.__DEFAULT_SCOPE__;
      const detail = scope && scope['webapp.video-detail'];
      item = detail && detail.itemInfo && detail.itemInfo.itemStruct;
    } catch (e) { /* fall through */ }
  }
  if (!item) {
    const sigi = html.match(/<script[^>]+id="SIGI_STATE"[^>]*>([\s\S]*?)<\/script>/);
    if (sigi) {
      try {
        const data = JSON.parse(sigi[1]);
        const mod = data && data.ItemModule;
        if (mod) item = mod[Object.keys(mod)[0]];
      } catch (e) { /* fall through */ }
    }
  }

  const video = item && item.video;
  if (!video || (!video.downloadAddr && !video.playAddr)) {
    return { ok: false, error: 'Could not find the TikTok video. Open the video in this browser, copy its link, and try again.' };
  }
  const formats = [];
  if (video.downloadAddr) formats.push({ label: video.height ? video.height + 'p' : 'Video', url: video.downloadAddr, ext: 'mp4' });
  if (video.playAddr && video.playAddr !== video.downloadAddr) {
    formats.push({ label: 'Video (alt)', url: video.playAddr, ext: 'mp4' });
  }
  return {
    ok: true,
    title: cleanTitle(item.desc, 'TikTok video'),
    thumbnail: video.cover || video.originCover || ogMeta(html, 'og:image'),
    formats: dedupeFormats(formats)
  };
}

// ---------- YouTube (best effort) ----------

const YT_CLIENTS = [
  {
    name: 'ANDROID_VR',
    creds: 'include',
    headers: { 'X-YouTube-Client-Name': '28', 'X-YouTube-Client-Version': '1.65.10' },
    client: {
      clientName: 'ANDROID_VR', clientVersion: '1.65.10',
      deviceMake: 'Oculus', deviceModel: 'Quest 3', androidSdkVersion: 32,
      osName: 'Android', osVersion: '12L', hl: 'en', gl: 'US'
    }
  },
  {
    name: 'ANDROID_VR_OMIT',
    creds: 'omit',
    headers: { 'X-YouTube-Client-Name': '28', 'X-YouTube-Client-Version': '1.65.10' },
    client: {
      clientName: 'ANDROID_VR', clientVersion: '1.65.10',
      deviceMake: 'Oculus', deviceModel: 'Quest 3', androidSdkVersion: 32,
      osName: 'Android', osVersion: '12L', hl: 'en', gl: 'US'
    }
  },
  {
    name: 'ANDROID_VR_160',
    creds: 'include',
    headers: { 'X-YouTube-Client-Name': '28', 'X-YouTube-Client-Version': '1.60.19' },
    client: {
      clientName: 'ANDROID_VR', clientVersion: '1.60.19',
      deviceMake: 'Oculus', deviceModel: 'Quest 3',
      osName: 'Android', osVersion: '12L', hl: 'en', gl: 'US'
    }
  },
  {
    name: 'IOS',
    creds: 'include',
    headers: { 'X-YouTube-Client-Name': '5', 'X-YouTube-Client-Version': '20.10.4' },
    client: {
      clientName: 'IOS', clientVersion: '20.10.4',
      deviceMake: 'Apple', deviceModel: 'iPhone16,2',
      osName: 'iPhone', osVersion: '18.3.2.22D82', hl: 'en', gl: 'US'
    }
  }
];

async function ytWatchContext(videoId) {
  try {
    const r = await fetchText('https://www.youtube.com/watch?v=' + videoId, { timeout: 8000 });
    const key = (r.text.match(/"INNERTUBE_API_KEY":"([^"]+)"/) || [])[1] || '';
    const vd = (r.text.match(/"visitorData":"([^"]+)"/) || [])[1] || '';
    return { key, vd };
  } catch (e) { return { key: '', vd: '' }; }
}

async function ytUrlReachable(url) {
  try {
    const r = await fetch(url, { headers: { Range: 'bytes=0-65535' }, credentials: 'include', signal: AbortSignal.timeout(5000) });
    return r.ok || r.status === 206;
  } catch (e) { return false; }
}

async function extractYouTube(url) {
  const m = url.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|live\/|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  if (!m) return { ok: false, error: 'That does not look like a YouTube video link.' };
  const videoId = m[1];
  const { key, vd } = await ytWatchContext(videoId);
  const endpoint = 'https://www.youtube.com/youtubei/v1/player?prettyPrint=false' + (key ? '&key=' + encodeURIComponent(key) : '');

  let lastReason = '', lastStatus = '', blocked403 = false;
  for (const cfg of YT_CLIENTS) {
    try {
      const clientObj = Object.assign({}, cfg.client, vd ? { visitorData: vd } : {});
      const hdrs = Object.assign({ 'Content-Type': 'application/json' }, cfg.headers, vd ? { 'X-Goog-Visitor-Id': vd } : {});
      const r = await fetch(endpoint, {
        method: 'POST',
        credentials: cfg.creds,
        signal: AbortSignal.timeout(8000),
        headers: hdrs,
        body: JSON.stringify({
          videoId,
          contentCheckOk: true,
          racyCheckOk: true,
          context: { client: clientObj },
          playbackContext: { contentPlaybackContext: { html5Preference: 'HTML5_PREF_WANTS' } }
        })
      });
      const data = await r.json().catch(() => null);
      if (!data) continue;
      const status = data.playabilityStatus && data.playabilityStatus.status;
      const reason = data.playabilityStatus && data.playabilityStatus.reason;
      if (status) lastStatus = status;
      if (reason) lastReason = reason;

      const muxed = data.streamingData && Array.isArray(data.streamingData.formats)
        ? data.streamingData.formats.filter(f => f && f.url && /video\/mp4/.test(f.mimeType || ''))
        : [];
      if (!muxed.length) continue;

      const sorted = muxed.slice().sort((a, b) => (b.height || 0) - (a.height || 0));
      const reachable = [];
      for (const f of sorted) {
        if (await ytUrlReachable(f.url)) reachable.push(f);
      }
      if (!reachable.length) { blocked403 = true; continue; }

      const details = data.videoDetails || {};
      const thumbs = details.thumbnail && Array.isArray(details.thumbnail.thumbnails)
        ? details.thumbnail.thumbnails : [];
      return {
        ok: true,
        title: cleanTitle(details.title, 'YouTube video'),
        thumbnail: thumbs.length ? thumbs[thumbs.length - 1].url : '',
        formats: dedupeFormats(reachable.map(f => ({
          label: (f.qualityLabel || (f.height ? f.height + 'p' : 'Video')) + ' (with sound)',
          url: f.url,
          ext: 'mp4'
        })))
      };
    } catch (e) { /* try next client */ }
  }

  return {
    ok: false,
    error: blocked403
      ? 'YouTube rejected the stream download (403 — PO token required by YouTube). Thumbnail download still works on the website.'
      : 'YouTube did not give the extension a downloadable MP4 with sound' +
        (lastStatus && lastStatus !== 'OK' && lastReason ? ' (' + lastReason + ')' : '') +
        '. Thumbnail download still works on the website.'
  };
}

// ---------- Vimeo ----------
// Vimeo's /config endpoint often 403s without a vimeo.com Referer, whereas
// player.vimeo.com/video/<id> HTML embeds `window.playerConfig = {...}`.
// Modern Vimeo videos serve HLS/DASH instead of progressive MP4s; we return
// progressive MP4s when available, or parse HLS master resolutions for server remux.

function extractBalancedJsonAt(str, startIdx) {
  let j = startIdx;
  while (j < str.length && /\s/.test(str[j])) j++;
  if (str[j] !== '{' && str[j] !== '[') return null;
  const open = str[j], close = open === '{' ? '}' : ']';
  let depth = 0, inStr = false, esc = false;
  for (let k = j; k < str.length; k++) {
    const c = str[k];
    if (inStr) {
      if (esc) esc = false;
      else if (c === '\\') esc = true;
      else if (c === '"') inStr = false;
    } else if (c === '"') inStr = true;
    else if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) {
        try { return JSON.parse(str.slice(j, k + 1)); }
        catch (e) { return null; }
      }
    }
  }
  return null;
}

async function parseHlsHeights(masterUrl) {
  try {
    const r = await fetchText(masterUrl, { timeout: 6000 });
    if (r.status !== 200) return [];
    const heights = new Set();
    for (const m of r.text.matchAll(/#EXT-X-STREAM-INF:[^\n]*RESOLUTION=\d+x(\d+)/g)) {
      const h = Number(m[1]);
      if (h >= 144 && h <= 4320) heights.add(h);
    }
    return [...heights].sort((a, b) => b - a);
  } catch (e) { return []; }
}

async function extractVimeo(url) {
  const m = url.match(/vimeo\.com\/(?:video\/)?(\d+)(?:\/([A-Za-z0-9]+))?/);
  if (!m) return { ok: false, error: 'That does not look like a Vimeo video link.' };
  const id = m[1];
  let hash = m[2] || '';
  try { hash = hash || new URL(url).searchParams.get('h') || ''; } catch (e) { /* keep hash */ }
  const q = hash ? '?h=' + encodeURIComponent(hash) : '';

  let data = null, pageHtml = '';
  try {
    const r = await fetchText('https://player.vimeo.com/video/' + id + q);
    if (r.status === 200) {
      pageHtml = r.text;
      const pm = pageHtml.match(/window\.playerConfig\s*=\s*/);
      if (pm) data = extractBalancedJsonAt(pageHtml, pm.index + pm[0].length);
    }
  } catch (e) { /* try /config */ }

  if (!data) {
    try {
      const r = await fetchText('https://player.vimeo.com/video/' + id + '/config' + q);
      if (r.status === 200) data = JSON.parse(r.text);
    } catch (e) { /* ignore */ }
  }
  if (!data) {
    return { ok: false, error: 'Vimeo would not give the extension this video. Open it in this browser once, then try again.' };
  }

  const files = data.request && data.request.files ? data.request.files : {};
  const progressive = Array.isArray(files.progressive) ? files.progressive : [];
  let formats = progressive
    .filter(f => f && f.url)
    .sort((a, b) => (b.height || 0) - (a.height || 0))
    .map(f => ({ label: f.height ? f.height + 'p' : 'Video', url: f.url, ext: 'mp4' }));

  if (!formats.length && files.hls && files.hls.cdns) {
    const cdns = files.hls.cdns;
    const def = files.hls.default_cdn && cdns[files.hls.default_cdn] ? cdns[files.hls.default_cdn] : cdns[Object.keys(cdns)[0]];
    const hlsUrl = def && (def.avc_url || def.url);
    if (hlsUrl) {
      const heights = await parseHlsHeights(hlsUrl);
      if (heights.length) {
        formats = heights.map(h => ({ label: h + 'p', url: hlsUrl, ext: 'mp4', hls: true, h, referer: 'https://player.vimeo.com/' }));
      } else {
        formats = [{ label: '1080p', url: hlsUrl, ext: 'mp4', hls: true, h: 1080, referer: 'https://player.vimeo.com/' }];
      }
    }
  }
  if (!formats.length) {
    return { ok: false, error: 'Could not find a downloadable file for this Vimeo video. It may be private or embed-restricted.' };
  }
  const video = data.video || {};
  const thumbs = video.thumbs || {};
  const title = video.title || ogMeta(pageHtml, 'og:title');
  return {
    ok: true,
    title: cleanTitle(title, 'Vimeo video'),
    thumbnail: thumbs['1280'] || thumbs['960'] || thumbs['640'] || thumbs.base || ogMeta(pageHtml, 'og:image') || '',
    formats: dedupeFormats(formats)
  };
}

// ---------- Reddit ----------
// Shreddit SSR HTML embeds the v.redd.it media ID / HLSPlaylist.m3u8 directly;
// .json endpoints often hang or redirect logged-out requests to /login.
// Native Reddit video uses CMAF_*.mp4 (and older DASH_*.mp4) with separate audio.

async function probeHead(url) {
  try {
    const r = await fetch(url, { method: 'HEAD', credentials: 'include', signal: AbortSignal.timeout(4500) });
    return r.ok;
  } catch (e) { return false; }
}

async function redditProbeBase(base, hlsUrl, hasAudioHint) {
  const formats = [];
  if (hlsUrl) {
    const heights = await parseHlsHeights(hlsUrl);
    if (heights.length) {
      const best = Math.min(1080, heights[0]);
      formats.push({ label: best + 'p (Video + Audio)', url: hlsUrl, ext: 'mp4', hls: true, h: best, referer: 'https://www.reddit.com/' });
    }
  }
  const vidCandidates = [
    ['1080p (video only)', base + '/CMAF_1080.mp4'],
    ['720p (video only)', base + '/CMAF_720.mp4'],
    ['480p (video only)', base + '/CMAF_480.mp4'],
    ['360p (video only)', base + '/CMAF_360.mp4'],
    ['1080p (video only)', base + '/DASH_1080.mp4'],
    ['720p (video only)', base + '/DASH_720.mp4'],
    ['480p (video only)', base + '/DASH_480.mp4'],
    ['360p (video only)', base + '/DASH_360.mp4']
  ];
  const audCandidates = [
    base + '/CMAF_AUDIO_128.mp4',
    base + '/DASH_AUDIO_128.mp4',
    base + '/CMAF_AUDIO_64.mp4',
    base + '/DASH_AUDIO_64.mp4',
    base + '/DASH_audio.mp4'
  ];
  const [vidOk, audOk] = await Promise.all([
    Promise.all(vidCandidates.map(([, u]) => probeHead(u))),
    hasAudioHint === false ? Promise.resolve([]) : Promise.all(audCandidates.map(u => probeHead(u)))
  ]);
  const seenLabels = new Set();
  vidCandidates.forEach(([lbl, u], idx) => {
    if (vidOk[idx] && !seenLabels.has(lbl)) {
      seenLabels.add(lbl);
      formats.push({ label: lbl, url: u, ext: 'mp4' });
    }
  });
  const audIdx = audOk.findIndex(Boolean);
  if (audIdx !== -1) formats.push({ label: 'Audio only', url: audCandidates[audIdx], ext: 'mp4' });
  return formats;
}

async function extractReddit(url) {
  let cleanUrl, postId = '';
  try {
    const u = new URL(url);
    u.search = '';
    u.hash = '';
    cleanUrl = u.toString();
    postId = (u.pathname.match(/\/comments\/([a-z0-9]+)/i) || u.pathname.match(/^\/([a-z0-9]+)\/?$/i) || [])[1] || '';
  } catch (e) {
    return { ok: false, error: 'That does not look like a Reddit post link.' };
  }

  let base = '', hlsUrl = '', title = '', thumbnail = '', fallbackUrl = '', hasAudio = true;

  // Strategy A: Shreddit HTML page (what the browser itself loads).
  try {
    const r = await fetchText(cleanUrl, {
      headers: { 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' },
      timeout: 8000
    });
    if (r.status === 200 && r.text) {
      const html = r.text;
      title = (html.match(/<shreddit-title[^>]+title="([^"]+)"/i) || [])[1] || ogMeta(html, 'og:title');
      thumbnail = ogMeta(html, 'og:image');
      const hlsM = html.match(/https?:\/\/(?:cf\.)?v\.redd\.it\/[A-Za-z0-9]+\/HLSPlaylist\.m3u8[^"'\s<\\]*/);
      if (hlsM) {
        hlsUrl = decodeEntities(hlsM[0]);
        base = hlsUrl.replace(/\/[^/?#]+(\?.*)?$/, '');
      }
      if (!base) {
        const vrM = html.match(/https?:\/\/(?:cf\.)?v\.redd\.it\/([A-Za-z0-9]+)\//);
        if (vrM) base = vrM[0].replace(/\/$/, '');
      }
    }
  } catch (e) { /* fall through to JSON */ }

  // Strategy B: Reddit JSON fallback.
  if (!base && postId) {
    const jsonTargets = [
      'https://www.reddit.com/comments/' + postId + '.json?raw_json=1',
      'https://old.reddit.com/comments/' + postId + '.json?raw_json=1'
    ];
    for (const target of jsonTargets) {
      try {
        const r = await fetchText(target, { headers: { 'Accept': 'application/json' }, timeout: 6000 });
        if (r.status !== 200 || r.text.trim()[0] !== '[') continue;
        const data = JSON.parse(r.text);
        const post = data?.[0]?.data?.children?.[0]?.data;
        if (!post) continue;
        const cross = Array.isArray(post.crosspost_parent_list) ? post.crosspost_parent_list[0] : null;
        const media = post.secure_media?.reddit_video || post.media?.reddit_video || cross?.secure_media?.reddit_video;
        if (media && media.fallback_url) {
          fallbackUrl = media.fallback_url;
          base = fallbackUrl.replace(/\/[^/?#]+(\?.*)?$/, '');
          hlsUrl = media.hls_url ? decodeEntities(media.hls_url) : '';
          hasAudio = media.has_audio !== false;
          title = title || post.title || '';
          const prev = post.preview?.images?.[0]?.source?.url;
          if (prev) thumbnail = decodeEntities(prev);
          else if (/^https?:\/\//.test(post.thumbnail || '')) thumbnail = post.thumbnail;
          break;
        }
      } catch (e) { /* try next */ }
    }
  }

  if (!base) {
    return { ok: false, error: 'Could not read this Reddit post. Open it in this browser once, then try again.' };
  }

  const formats = await redditProbeBase(base, hlsUrl, hasAudio);
  if (!formats.length && fallbackUrl) {
    formats.push({ label: 'Video', url: fallbackUrl, ext: 'mp4' });
  }
  if (!formats.length) {
    return { ok: false, error: 'This Reddit post has no native video file to download.' };
  }
  return {
    ok: true,
    title: cleanTitle(title.replace(/\s*:\s*r\/\w+\s*$/i, ''), 'Reddit video'),
    thumbnail,
    formats: dedupeFormats(formats)
  };
}

// ---------- Dailymotion ----------
// Player metadata endpoint the Dailymotion player itself calls. Renditions
// are HLS; progressive MP4 entries are used when present.

async function extractDailymotion(url) {
  const m = url.match(/dailymotion\.com\/(?:video|embed\/video)\/([A-Za-z0-9]+)/) ||
    url.match(/dai\.ly\/([A-Za-z0-9]+)/);
  if (!m) return { ok: false, error: 'That does not look like a Dailymotion video link.' };
  const id = m[1];
  const r = await fetchText('https://www.dailymotion.com/player/metadata/video/' + id, {
    referrer: 'https://www.dailymotion.com/'
  });
  if (r.status !== 200) {
    return { ok: false, error: 'Dailymotion would not give the extension this video. Open it in this browser once, then try again.' };
  }
  let data;
  try { data = JSON.parse(r.text); } catch (e) { data = null; }
  if (!data) return { ok: false, error: 'Could not read this Dailymotion video.' };

  const mp4 = [], hls = [];
  const qualities = data.qualities && typeof data.qualities === 'object' ? data.qualities : {};
  for (const key of Object.keys(qualities)) {
    const entries = Array.isArray(qualities[key]) ? qualities[key] : [];
    for (const entry of entries) {
      if (!entry || !entry.url) continue;
      const h = Number(key) || 0;
      if (/mp4/i.test(entry.type || '') || /\.mp4(\?|$)/.test(entry.url)) {
        mp4.push({ label: h ? h + 'p' : 'Video', url: entry.url, ext: 'mp4', _h: h });
      } else if (/mpegurl|m3u8/i.test(entry.type || '') || /\.m3u8(\?|$)/.test(entry.url)) {
        hls.push({ label: h ? h + 'p (HLS playlist)' : 'Video (HLS playlist)', url: entry.url, ext: 'm3u8', _h: h });
      }
    }
  }
  mp4.sort((a, b) => b._h - a._h);
  hls.sort((a, b) => b._h - a._h);
  const formats = (mp4.length ? mp4 : hls.slice(0, 1)).map(f => ({ label: f.label, url: f.url, ext: f.ext }));
  if (!formats.length) {
    return { ok: false, error: 'Could not find a downloadable file for this Dailymotion video.' };
  }
  const thumbs = data.thumbnails && typeof data.thumbnails === 'object' ? data.thumbnails : {};
  return {
    ok: true,
    title: cleanTitle(data.title, 'Dailymotion video'),
    thumbnail: thumbs['1080'] || thumbs['720'] || thumbs['480'] || data.thumbnail_url || '',
    formats: dedupeFormats(formats)
  };
}

// ---------- Pexels ----------

async function extractPexels(url) {
  const r = await fetchText(url, {
    headers: { 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' }
  });
  if (r.status !== 200) {
    return { ok: false, error: 'Pexels blocked the request. Open the Pexels video page once in this browser, then try again.' };
  }
  const html = r.text;
  let formats = [], title = '', thumbnail = '';

  const vf = extractJsonAfter(html, 'video_files');
  if (vf && Array.isArray(vf.value)) {
    formats = vf.value
      .filter(v => v && v.link && (!v.file_type || /mp4/i.test(v.file_type)))
      .sort((a, b) => (b.height || 0) - (a.height || 0))
      .map(v => ({ label: v.height ? v.height + 'p' : (v.quality || 'Video'), url: v.link, ext: 'mp4' }));
  }

  for (const m of html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const ld = JSON.parse(m[1]);
      const obj = Array.isArray(ld) ? ld.find(x => x && x['@type'] === 'VideoObject') : (ld && ld['@type'] === 'VideoObject' ? ld : null);
      if (!obj) continue;
      if (!title && obj.name) title = obj.name;
      if (!thumbnail && obj.thumbnailUrl) thumbnail = Array.isArray(obj.thumbnailUrl) ? obj.thumbnailUrl[0] : obj.thumbnailUrl;
      if (obj.contentUrl && !formats.some(f => f.url === obj.contentUrl)) {
        const h = obj.height && obj.height.value ? obj.height.value : 0;
        formats.unshift({ label: h ? h + 'p' : 'HD MP4', url: obj.contentUrl, ext: 'mp4' });
      }
    } catch (e) { /* ignore */ }
  }

  if (!formats.length) {
    for (const m of html.matchAll(/https:(?:\\\/\\\/|\\u002[fF]\\u002[fF]|\/\/)videos\.pexels\.com(?:\\\/|\\u002[fF]|\/)[^"'\s<>]+?\.mp4(?:\?[^"'\s<>]*)?/g)) {
      const u = unescapeJsonString(m[0]);
      if (/videos\.pexels\.com\/video-files\//.test(u)) formats.push({ label: 'Video', url: u, ext: 'mp4' });
    }
  }
  if (!formats.length) {
    return { ok: false, error: 'Could not find the Pexels video file. Open the video page once in this browser, then try again.' };
  }
  return {
    ok: true,
    title: cleanTitle(title || ogMeta(html, 'og:title'), 'Pexels video'),
    thumbnail: thumbnail || ogMeta(html, 'og:image'),
    formats: dedupeFormats(formats)
  };
}

// ---------- Pixabay ----------

async function extractPixabay(url) {
  const r = await fetchText(url, {
    headers: { 'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8' }
  });
  if (r.status !== 200) {
    return { ok: false, error: 'Pixabay blocked the request. Open the Pixabay video page once in this browser, then try again.' };
  }
  const html = r.text;
  const thumbnail = ogMeta(html, 'og:image');
  const title = ogMeta(html, 'og:title');
  const seen = new Set(), formats = [];
  const addUrl = (u, lbl) => {
    if (!u || seen.has(u)) return;
    seen.add(u);
    formats.push({ label: lbl, url: u, ext: /\.mov(\?|$)/i.test(u) ? 'mov' : 'mp4' });
  };

  for (const m of html.matchAll(/https:(?:\\\/\\\/|\\u002[fF]\\u002[fF]|\/\/)cdn\.pixabay\.com(?:\\\/|\\u002[fF]|\/)video(?:\\\/|\\u002[fF]|\/)[^"'\s<>]+?\.(?:mp4|mov)(?:\?[^"'\s<>]*)?/gi)) {
    const u = unescapeJsonString(m[0]);
    const tag = /_large/i.test(u) ? 'Large' : /_medium/i.test(u) ? 'Medium' : /_small/i.test(u) ? 'Small' : /_tiny/i.test(u) ? 'Tiny' : 'Video';
    addUrl(u, tag);
  }

  if (!formats.length && thumbnail && /cdn\.pixabay\.com\/video\//i.test(thumbnail)) {
    const base = thumbnail.replace(/_(?:large|medium|small|tiny)\.(?:jpg|jpeg|png|webp)(\?.*)?$/i, '');
    const variants = [['Large', base + '_large.mp4'], ['Medium', base + '_medium.mp4'], ['Small', base + '_small.mp4'], ['Tiny', base + '_tiny.mp4']];
    const oks = await Promise.all(variants.map(([, u]) => probeHead(u)));
    variants.forEach(([lbl, u], i) => { if (oks[i]) addUrl(u, lbl); });
  }

  if (!formats.length) {
    return { ok: false, error: 'Could not find the Pixabay video file. Open the video page once in this browser, then try again.' };
  }
  return {
    ok: true,
    title: cleanTitle(title, 'Pixabay video'),
    thumbnail,
    formats: dedupeFormats(formats)
  };
}

// ---------- router ----------

async function extract(url) {
  let host;
  try { host = new URL(url).hostname.toLowerCase(); }
  catch (e) { return { ok: false, error: 'That link is not valid.' }; }
  try {
    if (/(^|\.)instagram\.com$/.test(host)) return await extractInstagram(url);
    if (/(^|\.)pinterest\.[a-z.]+$/.test(host) || host === 'pin.it') return await extractPinterest(url);
    if (/(^|\.)facebook\.com$/.test(host) || host === 'fb.watch') return await extractFacebook(url);
    if (/(^|\.)tiktok\.com$/.test(host)) return await extractTikTok(url);
    if (/(^|\.)youtube\.com$/.test(host) || host === 'youtu.be') return await extractYouTube(url);
    if (/(^|\.)vimeo\.com$/.test(host)) return await extractVimeo(url);
    if (/(^|\.)reddit\.com$/.test(host) || host === 'redd.it') return await extractReddit(url);
    if (/(^|\.)dailymotion\.com$/.test(host) || host === 'dai.ly') return await extractDailymotion(url);
    if (/(^|\.)pexels\.com$/.test(host)) return await extractPexels(url);
    if (/(^|\.)pixabay\.com$/.test(host)) return await extractPixabay(url);
    return { ok: false, error: 'The extension does not support this site yet.' };
  } catch (e) {
    return { ok: false, error: 'Extraction failed: ' + (e && e.message ? e.message : 'network error') };
  }
}

function safeFilename(name, ext) {
  const base = String(name || 'needone-download')
    .replace(/[\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80) || 'needone-download';
  const e = /^[a-z0-9]{2,5}$/i.test(ext || '') ? ext.toLowerCase() : 'mp4';
  return base.toLowerCase().endsWith('.' + e) ? base : base + '.' + e;
}

chrome.runtime.onMessageExternal.addListener((msg, sender, sendResponse) => {
  const from = (sender && sender.url) || '';
  if (!ALLOWED_ORIGINS.some(o => from === o || from.startsWith(o + '/'))) {
    sendResponse({ ok: false, error: 'Not allowed.' });
    return false;
  }
  if (!msg || typeof msg.type !== 'string') {
    sendResponse({ ok: false, error: 'Unknown request.' });
    return false;
  }
  if (msg.type === 'ping') {
    sendResponse({ ok: true, version: VERSION });
    return false;
  }
  if (msg.type === 'extract') {
    extract(String(msg.url || '')).then(sendResponse);
    return true; // async response
  }
  if (msg.type === 'download') {
    const url = String(msg.url || '');
    if (!/^https:\/\//.test(url)) {
      sendResponse({ ok: false, error: 'Invalid download link.' });
      return false;
    }
    chrome.downloads.download(
      { url, filename: safeFilename(msg.filename, msg.ext), saveAs: false },
      id => {
        if (chrome.runtime.lastError || id === undefined) {
          sendResponse({ ok: false, error: (chrome.runtime.lastError && chrome.runtime.lastError.message) || 'Download failed.' });
        } else {
          sendResponse({ ok: true });
        }
      }
    );
    return true; // async response
  }
  sendResponse({ ok: false, error: 'Unknown request.' });
  return false;
});
