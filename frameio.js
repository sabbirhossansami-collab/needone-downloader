// Frame.io public share support: next.frame.io/share/<uuid> and f.io short links.
// Uses the same public GraphQL the share page uses. Only shares the visitor can open;
// password/expired/download-disabled shares are refused with a clear message.
// Downloads redirect straight to Frame.io's signed CDN URL (fast, resume-capable,
// nothing stored on this server) — ideal for 1-4 hour client videos.
const crypto = require('crypto');
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
const MSG = {
  INVALID_LINK: "This doesn't look like a Frame.io share link. Paste a next.frame.io/share/... or f.io link.",
  NOT_FOUND: 'This Frame.io share was not found. It may have expired or the link is wrong.',
  PASSWORD: 'This Frame.io share is password protected. Open it on Frame.io with the password, or ask the sender for an open link.',
  DOWNLOAD_DISABLED: 'The sender has turned off downloading for this Frame.io share.',
  EMPTY: 'No downloadable file was found in this Frame.io share.',
  NETWORK: "Couldn't reach Frame.io. Please try again."
};
const STATUS = { INVALID_LINK: 400, NOT_FOUND: 404, PASSWORD: 403, DOWNLOAD_DISABLED: 403, EMPTY: 404, NETWORK: 502 };
const E = code => Object.assign(new Error(MSG[code]), { code, http: STATUS[code] || 500 });
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isFrameio(raw) {
  try { const h = new URL(raw).hostname.toLowerCase(); return h === 'f.io' || h === 'frame.io' || h.endsWith('.frame.io'); } catch { return false; }
}
async function shareIdOf(raw, signal) {
  const u = new URL(raw);
  const m = /\/share\/([0-9a-f-]{36})/i.exec(u.pathname);
  if (m && UUID.test(m[1])) return m[1];
  // f.io short link (or any frame.io link): follow redirects to the share URL
  let r; try { r = await fetch(raw, { headers: { 'User-Agent': UA }, redirect: 'follow', signal }); }
  catch (e) { if (e.name === 'AbortError') throw e; throw E('NETWORK'); }
  r.body && r.body.cancel();
  const m2 = /\/share\/([0-9a-f-]{36})/i.exec(new URL(r.url).pathname);
  if (m2 && UUID.test(m2[1])) return m2[1];
  throw E('INVALID_LINK');
}

async function gql(query, variables, signal, shareId) {
  let r;
  try {
    const hdr = {
      'Content-Type': 'application/json', 'User-Agent': UA, Origin: 'https://next.frame.io',
      Referer: 'https://next.frame.io/', 'apollographql-client-name': 'web-app', 'apollographql-client-version': '@frameio/next-web-app@860.0',
      'x-frameio-session-id': crypto.randomUUID(), 'x-frameio-secure-media': 'true'
    };
    if (shareId) hdr['x-frameio-share-authentication'] = Buffer.from(shareId).toString('base64');
    r = await fetch('https://api.frame.io/graphql', {
      method: 'POST', signal,
      headers: hdr,
      body: JSON.stringify({ query, variables })
    });
  } catch (e) { if (e.name === 'AbortError') throw e; throw E('NETWORK'); }
  let j = {}; try { j = await r.json(); } catch {}
  if (j.errors && j.errors.length && !j.data) {
    const msg = j.errors.map(x => x.message || '').join(' ');
    if (/password|passphrase/i.test(msg)) throw E('PASSWORD');
    if (/not found|unauthenticated|permission/i.test(msg)) throw E('NOT_FOUND');
    throw E('NETWORK');
  }
  return j.data;
}

const ASSET_FIELDS = `id name assetType status
  ... on VideoAsset { media { filesize mimeType original { downloadUrl filesizeInBytes } } }
  ... on AudioAsset { media { mimeType original { downloadUrl filesizeInBytes } } }
  ... on ImageAsset { media { mimeType original { downloadUrl filesizeInBytes } } }
  ... on DocumentAsset { media { mimeType original { downloadUrl filesizeInBytes } } }
  ... on UnsupportedAsset { media { mimeType original { downloadUrl filesizeInBytes } } }`;

async function resolve(raw, signal) {
  const shareId = await shareIdOf(raw, signal);
  const viewAsset = (/\/view\/([0-9a-f-]{36})/i.exec(raw) || [])[1] || '';
  const head = await gql(`query($id:ID!){share(by:{shareId:$id}){id name enabled downloadingEnabled expiration}}`, { id: shareId }, signal, shareId);
  const share = head && head.share;
  if (!share || share.enabled === false) throw E('NOT_FOUND');
  if (share.downloadingEnabled === false) throw E('DOWNLOAD_DISABLED');
  const list = await gql(`query($id:ID!){share(by:{shareId:$id}){id ... on Share{collectionAssets(page:{first:100},assetType:FILE){nodes{id}}}}}`, { id: shareId }, signal, shareId);
  let ids = (((list.share || {}).collectionAssets || {}).nodes || []).map(n => n.id).filter(Boolean);
  if (!ids.length) { // ad-hoc share: assets may hang directly off the share
    const alt = await gql(`query($id:ID!){share(by:{shareId:$id}){id assets(page:{first:100}){nodes{id}}}}`, { id: shareId }, signal, shareId).catch(() => null);
    ids = ((((alt || {}).share || {}).assets || {}).nodes || []).map(n => n.id).filter(Boolean);
  }
  if (!ids.length) throw E('EMPTY');
  const det = await gql(`query($id:ID!,$a:[ID!]!){share(by:{shareId:$id}){id assets(filter:{assetIds:$a},page:{first:100}){nodes{${ASSET_FIELDS}}}}}`, { id: shareId, a: ids }, signal, shareId);
  let nodes = (((det.share || {}).assets || {}).nodes || [])
    .map(n => ({ id: n.id, name: n.name || 'frameio-video', mime: (n.media || {}).mimeType || '',
      size: +(((n.media || {}).original || {}).filesizeInBytes) || +(n.media || {}).filesize || 0,
      url: ((n.media || {}).original || {}).downloadUrl || '' }))
    .filter(n => n.url);
  if (!nodes.length) throw E('EMPTY');
  if (viewAsset) {
    const picked = nodes.find(n => n.id.toLowerCase() === viewAsset.toLowerCase());
    if (picked) nodes = [picked, ...nodes.filter(n => n !== picked)];
  }
  return { shareId, shareName: share.name || '', assets: nodes };
}

module.exports = function mount(app) {
  const fail = (res, e) => { e = e.code ? e : E('NETWORK'); res.status(e.http || 500).json({ error: e.message, code: e.code }); };
  async function info(req, res, url) {
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000);
    try {
      const r = await resolve(url, ac.signal), a = r.assets[0];
      res.json({ kind: 'file', site: 'Frame.io', id: a.id, shareId: r.shareId, title: a.name, size: a.size, mime: a.mime,
        duration: 0, thumbnail: '', assets: r.assets.map(x => ({ id: x.id, name: x.name, size: x.size })) });
    } catch (e) { fail(res, e.name === 'AbortError' ? E('NETWORK') : e); } finally { clearTimeout(to); }
  }
  // Fresh signed URL each time, then redirect: the file flows Frame.io CDN -> visitor directly.
  app.get('/api/frameio/:shareId/:assetId/file', async (req, res) => {
    const { shareId, assetId } = req.params;
    if (!UUID.test(shareId) || !UUID.test(assetId)) return fail(res, E('INVALID_LINK'));
    const ac = new AbortController(), to = setTimeout(() => ac.abort(), 25000);
    try {
      const det = await gql(`query($id:ID!,$a:ID!){share(by:{shareId:$id}){id downloadingEnabled asset(assetId:$a){${ASSET_FIELDS}}}}`,
        { id: shareId, a: assetId }, ac.signal, shareId);
      const share = det && det.share;
      if (!share || !share.asset) throw E('NOT_FOUND');
      if (share.downloadingEnabled === false) throw E('DOWNLOAD_DISABLED');
      const url = ((share.asset.media || {}).original || {}).downloadUrl;
      if (!url) throw E('EMPTY');
      res.redirect(302, url);
    } catch (e) { fail(res, e.name === 'AbortError' ? E('NETWORK') : e); } finally { clearTimeout(to); }
  });
  return { isFrameio, info };
};
