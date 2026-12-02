// Server-rendered pages for search engines: one page per platform (EN + BN), blog, sitemap.xml, robots.txt.
const fs = require('fs'), path = require('path');

const SUPPORT = {
  owner: 'Sabbir Hossan Sami',
  facebook: 'https://www.facebook.com/sabbir.hossan.sami',
  whatsappNumber: '01766079487', whatsapp: 'https://wa.me/8801766079487',
  community: 'https://chat.whatsapp.com/CBTwQhhBm5bG5P59uUZlOG',
  telegram: 'https://t.me/fanforge_free_resource',
  email: 'sabbirhossansami@gmail.com'
};
const NAME = 'NEEDONE Downloader';

// id: [slug, kind, what (English), tip, Bengali name]
const PAGES = {};
[
  ['youtube', 'youtube-video-downloader', 'video', 'videos and Shorts', 'Pick 1080p, 2K or 4K when the video offers it, or save only the audio as MP3.', 'ইউটিউব'],
  ['facebook', 'facebook-video-downloader', 'video', 'videos, Reels and Watch videos', 'Copy the link from the Share menu of a public video and paste it here.', 'ফেসবুক'],
  ['instagram', 'instagram-video-downloader', 'video', 'Reels and videos', 'Copy the link from the Share button. Only public posts can be downloaded.', 'ইনস্টাগ্রাম'],
  ['tiktok', 'tiktok-video-downloader', 'video', 'videos', 'Copy the link from the Share button in the TikTok app or website.', 'টিকটক'],
  ['x', 'twitter-video-downloader', 'video', 'videos and GIFs from posts', 'Copy the post link and paste it here. The post must be public.', 'এক্স (টুইটার)'],
  ['pinterest', 'pinterest-video-downloader', 'video', 'videos from pins', 'Open the pin, copy its link and paste it here.', 'পিন্টারেস্ট'],
  ['reddit', 'reddit-video-downloader', 'video', 'videos from posts', 'Reddit stores video and sound separately, and we join them into one file for you.', 'রেডিট'],
  ['vimeo', 'vimeo-video-downloader', 'video', 'videos', 'Public videos work with just the link.', 'ভিমিও'],
  ['dailymotion', 'dailymotion-video-downloader', 'video', 'videos', 'Copy the video page link and paste it here.', 'ডেইলিমোশন'],
  ['twitch', 'twitch-clip-downloader', 'video', 'clips and videos', 'Paste the clip link to save it as an MP4 file.', 'টুইচ'],
  ['streamable', 'streamable-video-downloader', 'video', 'videos', 'Paste the Streamable link to get the video file.', 'স্ট্রিমেবল'],
  ['drive', 'google-drive-video-downloader', 'file', 'videos and files shared as “Anyone with the link”', 'Private files need a Google sign-in with access to the file.', 'গুগল ড্রাইভ'],
  ['dropbox', 'dropbox-video-downloader', 'file', 'shared videos and files', 'Paste the shared link of the file.', 'ড্রপবক্স'],
  ['pexels', 'pexels-video-downloader', 'stock', 'free stock videos', 'Paste the link of a Pexels video page.', 'পেক্সেলস'],
  ['pixabay', 'pixabay-video-downloader', 'stock', 'free stock videos', 'Paste the link of a Pixabay video page.', 'পিক্সাবে'],
  ['mixkit', 'mixkit-video-downloader', 'stock', 'free stock videos and music', 'Paste the link of a Mixkit page.', 'মিক্সকিট'],
  ['videvo', 'videvo-video-downloader', 'stock', 'free stock footage', 'Paste the link of a Videvo clip page.', 'ভিডেভো'],
  ['coverr', 'coverr-video-downloader', 'stock', 'free stock videos', 'Paste the link of a Coverr video page.', 'কভার'],
  ['soundcloud', 'soundcloud-downloader', 'audio', 'tracks', 'Paste the track link to save it as MP3 or M4A.', 'সাউন্ডক্লাউড'],
  ['bandcamp', 'bandcamp-downloader', 'audio', 'tracks that are free to download', 'Paste the track link and choose MP3 or M4A.', 'ব্যান্ডক্যাম্প'],
  ['freesound', 'freesound-downloader', 'audio', 'sound effects', 'Paste the sound page link to save the audio.', 'ফ্রিসাউন্ড'],
  ['uppbeat', 'uppbeat-downloader', 'audio', 'music tracks', 'Paste the track link and choose MP3 or M4A.', 'আপবিট'],
  ['zapsplat', 'zapsplat-downloader', 'audio', 'sound effects', 'Paste the sound page link to save the audio.', 'জ্যাপস্প্ল্যাট'],
  ['sonniss', 'sonniss-downloader', 'audio', 'sound effects', 'Paste the sound page link to save the audio.', 'সনিস'],
  ['archive', 'internet-archive-downloader', 'file', 'videos, audio and files', 'Paste the item page link to download its media.', 'ইন্টারনেট আর্কাইভ']
].forEach(([id, slug, kind, what, tip, bn]) => { PAGES[id] = { id, slug, kind, what, tip, bn }; });
const BY_SLUG = Object.fromEntries(Object.values(PAGES).map(p => [p.slug, p]));

const POSTS = [
  { slug: 'how-needone-downloader-works', title: 'How NEEDONE Downloader works', desc: 'A short look at what happens between pasting a link and saving the file.',
    body: `<p>NEEDONE Downloader turns a link into a file on your device in a few steps, with nothing to install and no account.</p>
<ol><li><b>Paste the link.</b> As soon as you paste, the site starts reading the video: title, cover image, length and every quality it is available in.</li>
<li><b>Choose what you want.</b> Use Quick download for the best everyday option, or open All formats to pick 1080p, 2K, 4K, MP3 or M4A. Every option shows its file size before you start.</li>
<li><b>The server fetches the file.</b> It opens many connections to the source at the same time and joins video and audio into one file.</li>
<li><b>The file saves to your device.</b> The moment it is ready your browser starts saving it, and the server deletes its copy after 20 minutes.</li></ol>
<p>The thumbnail has its own button on the result page, so you can keep the cover image too.</p>` },
  { slug: 'how-to-get-help-from-this-site', title: 'How you can get help from this site', desc: 'Ways editors, teams and communities save time with NEEDONE Downloader.',
    body: `<p>NEEDONE Downloader is made for people who work with video and share resources. These are the common ways it saves time.</p>
<ul><li><b>Editors:</b> keep your own uploads in original quality, pull a clean audio track as MP3 or M4A, and save thumbnails as design references.</li>
<li><b>Teams and communities:</b> when someone shares a link to a clip, template preview or sound pack, anyone can paste it here and get a file their editor opens.</li>
<li><b>Slow or limited internet:</b> pick 480p or 720p for a much smaller file, or download audio only.</li>
<li><b>Phone users:</b> everything works in the mobile browser, so you can start a download without a computer.</li>
<li><b>Premiere Pro users:</b> the NEEDONE Premiere panel has a downloader that adds the file to your timeline when it finishes.</li></ul>` },
  { slug: 'download-facebook-videos-hd-2k-4k', title: 'How to download Facebook videos in HD, 2K and 4K', desc: 'Step by step: save a public Facebook video or Reel in the best quality available.',
    body: `<p>Facebook shows videos in a low quality inside the feed, but the original upload is often available in HD. Here is how to save it.</p>
<ol><li>Open the video on Facebook and tap <b>Share</b>, then <b>Copy link</b>.</li><li>Open the <a href="/facebook-video-downloader">Facebook video downloader</a> and paste the link.</li><li>Press <b>Download</b> and wait a moment while the qualities load.</li><li>Pick 1080p (or 2K/4K if listed) and save the file.</li></ol>
<p>Only public videos can be downloaded. If a video is private or limited to friends, the downloader cannot reach it. Need only the sound? Choose M4A or MP3 in the format list.</p>` },
  { slug: 'download-youtube-videos-4k', title: 'How to download YouTube videos in 4K', desc: 'Pick the right quality, understand file sizes, and save YouTube video or audio.',
    body: `<p>Many YouTube videos are uploaded in 4K, but not all of them. The result page lists exactly which qualities exist, with the file size next to each one.</p>
<ol><li>Copy the YouTube link (the browser address or the Share button).</li><li>Paste it in the <a href="/youtube-video-downloader">YouTube video downloader</a>.</li><li>Choose 2160p for 4K, 1440p for 2K or 1080p for Full HD.</li></ol>
<p>A 4K file can be several times bigger than 1080p, so on slow internet 1080p is usually the better balance. For music or a voice-over, the audio-only options save time and space.</p>` },
  { slug: 'download-instagram-reels', title: 'How to download Instagram Reels', desc: 'Save public Instagram Reels and videos to your phone or computer.',
    body: `<p>Reels are short, but they are easy to lose in the app. To keep one for reference:</p>
<ol><li>Open the Reel, tap the <b>Share</b> arrow and choose <b>Copy link</b>.</li><li>Paste the link in the <a href="/instagram-video-downloader">Instagram video downloader</a>.</li><li>Pick a quality and save the file.</li></ol>
<p>Only public accounts can be downloaded. The file saves as MP4, which opens in every editor including Premiere Pro and After Effects.</p>` },
  { slug: 'download-google-drive-videos', title: 'How to download videos from Google Drive links', desc: 'Save a video shared with “Anyone with the link”, and what to do with private files.',
    body: `<p>Google Drive links come in a few shapes, and all of them work: <i>/file/d/…</i>, <i>open?id=…</i> and <i>uc?id=…</i>.</p>
<ol><li>Open the file in Drive, choose <b>Share</b> and copy the link.</li><li>Paste it in the <a href="/google-drive-video-downloader">Google Drive downloader</a>.</li><li>Press Download. Large files stream straight to your device.</li></ol>
<p>If the owner limited the file, you will see a clear message: private, no access, download turned off, or Google is limiting downloads for that file for a while. For private files, sign in with a Google account that has access.</p>` }
];
const BY_POST = Object.fromEntries(POSTS.map(p => [p.slug, p]));

// ---------- helpers ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const jsonLd = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const tpl = f => fs.readFileSync(path.join(__dirname, 'public', f), 'utf8');

function pageData(p, name, lang) {
  const bn = lang === 'bn', audio = p.kind === 'audio', n = bn ? p.bn : name;
  const t = bn
    ? { h1: audio ? `${n} ডাউনলোডার` : `${n} ভিডিও ডাউনলোডার`, title: `${n} ${audio ? '' : 'ভিডিও '}ডাউনলোডার – ${audio ? 'MP3 ও M4A ফ্রি' : 'HD, 2K, 4K ফ্রি'} | NEEDONE`,
        desc: `ফ্রি ${n} ডাউনলোডার। লিংক পেস্ট করে ${audio ? 'MP3 বা M4A' : '1080p, 2K বা 4K কোয়ালিটিতে'} নামান। সাইন-আপ লাগে না। ফোন ও পিসি দুটোতেই চলে।`,
        sub: audio ? `${n} থেকে MP3 ও M4A ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।` : `${n} ভিডিও 1080p - 2K - 4K কোয়ালিটিতে ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।`,
        about: `${n} ডাউনলোডার`, steps: `${n} থেকে কীভাবে ডাউনলোড করবেন`, faq: `${n} ডাউনলোডার নিয়ে প্রশ্নোত্তর`,
        p1: `NEEDONE Downloader দিয়ে ${n}-এর ফাইল সরাসরি ফোন বা কম্পিউটারে সেভ করা যায়। লিংক পেস্ট করে Download চাপুন, তারপর পছন্দের কোয়ালিটি বেছে নিন${audio ? '' : '। ভিডিওতে থাকলে 1080p, 2K বা 4K পাবেন'}। চাইলে অডিও MP3 বা M4A আকারেও নিতে পারেন।`,
        p2: 'কিছু ইনস্টল করতে হয় না, অ্যাকাউন্টও লাগে না। Android, iPhone, Windows আর Mac-এর যেকোনো ব্রাউজারে চলে।',
        s: [`${n}-এর লিংক কপি করুন।`, 'উপরের বক্সে পেস্ট করে Download চাপুন।', 'কোয়ালিটি বেছে ফাইলটা সেভ করুন।'],
        q: [[`${n} ডাউনলোডার কি ফ্রি?`, 'হ্যাঁ। NEEDONE Downloader ফ্রি, সাইন-আপ লাগে না।'], [`কত কোয়ালিটিতে ডাউনলোড করা যায়?`, 'মূল ফাইলে 4K থাকলে রেজাল্ট পেজে 2160p দেখাবে। না থাকলে সবচেয়ে ভালো কোয়ালিটিটা পাবেন।'], ['ফোনে চলে?', 'হ্যাঁ। iPhone-এ Safari আর Android-এ Chrome-এ সাইট খুলে লিংক পেস্ট করুন।']] }
    : { h1: audio ? `${n} Downloader` : `${n} Video Downloader`,
        title: audio ? `${n} Downloader – Save Audio as MP3 & M4A | NEEDONE` : p.kind === 'file' ? `${n} Downloader – Download Files & Videos | NEEDONE` : `${n} Video Downloader – Download in HD, 2K & 4K | NEEDONE`,
        desc: audio ? `Free ${n} downloader. Paste a link and save ${p.what} as MP3 or M4A. No sign-up. Works on phone and PC.` : p.kind === 'file' ? `Free ${n} downloader. Paste the link and download ${p.what} fast. No sign-up. Works on phone and PC.` : `Free ${n} video downloader. Paste a link and save ${p.what} in 1080p, 2K or 4K, or as MP3. No sign-up. Works on phone and PC.`,
        sub: audio ? `Download ${n} ${p.what} as MP3 and M4A. Free. All devices.` : `Download ${n} videos in 1080p - 2K - 4K resolution. Free. All devices.`,
        about: `About the ${n} downloader`, steps: `How to download from ${n}`, faq: `${n} downloader FAQ`,
        p1: `NEEDONE Downloader lets you save ${p.what} from ${n} to your phone or computer. Paste the link, press Download and choose the quality you want${audio ? '' : ', from 360p up to 1080p, 2K or 4K when the original offers it'}. You can also save the audio as MP3 or M4A${p.kind === 'video' ? ' and download the thumbnail' : ''}.`,
        p2: `${p.tip} There is nothing to install and no account to create, and it works in any browser on Android, iPhone, Windows and Mac.`,
        s: [`Copy the ${n} link.`, 'Paste it into the box at the top and press Download.', 'Choose a quality and save the file.'],
        q: [[`Is the ${n} downloader free?`, 'Yes. NEEDONE Downloader is free to use and needs no sign-up.'],
            [audio ? 'Which audio formats can I get?' : `Can I download ${n} videos in 4K?`, audio ? 'You can save MP3 or M4A.' : 'Yes, when the original is available in 4K the result page lists 2160p. Otherwise you get the best quality available.'],
            ['Does it work on iPhone and Android?', 'Yes. Open the site in Safari (iPhone) or Chrome (Android), paste the link and download.']] };
  return t;
}
function seoBlock(t) {
  return `<section id="seo" class="seo"><h2>${esc(t.about)}</h2><p>${esc(t.p1)}</p><p>${esc(t.p2)}</p><h2>${esc(t.steps)}</h2><ol>${t.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h2>${esc(t.faq)}</h2>${t.q.map(([a, b]) => `<details class="faq"><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('')}</section>`;
}
function footer(lang, SITES) {
  const bn = lang === 'bn', pre = bn ? '/bn' : '', S = SUPPORT, year = new Date().getFullYear();
  const links = SITES.map(s => `<a href="${pre}/${PAGES[s.id].slug}">${esc(bn ? PAGES[s.id].bn : s.name)}</a>`).join('');
  return `<footer><div class="wrap">
<div class="fgrid">
<div><div class="brand"><svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true" style="border-radius:11px;flex:0 0 auto"><rect width="40" height="40" rx="11" fill="#9dff14"/><path d="M20 9v14m0 0-6-6m6 6 6-6M11 29h18" stroke="#06210a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>${NAME}</div>
<p>${bn ? 'ভিডিও এডিটর আর ক্রিয়েটরদের জন্য বানানো ফ্রি অনলাইন ডাউনলোডার। ২৫+ সাইট থেকে ভিডিও, অডিও আর রিসোর্স নামান।' : 'A free online downloader built by video editors, for creators. Save videos, audio and resources from 25+ sites.'}</p>
<button class="supbtn" data-support type="button">💬 ${bn ? 'সাপোর্ট' : 'Support'}</button></div>
<div><h4>${bn ? 'ডাউনলোডার' : 'Downloaders'}</h4><nav class="flinks">${links}</nav></div>
<div><h4>${bn ? 'যোগাযোগ ও প্রমোশন' : 'Contact &amp; promotion'}</h4>
<p>${bn ? 'স্পনসরশিপ, টুল প্রমোশন বা কোলাবোরেশনের জন্য আমাদের সাথে যোগাযোগ করুন। ভিডিও এডিটর আর ক্রিয়েটরদের একটি সক্রিয় কমিউনিটির সামনে আপনার প্রোডাক্ট তুলে ধরুন।' : 'For sponsorships, tool promotions and collaborations, get in touch. Put your product in front of an active community of video editors and creators.'}</p>
<ul class="clist"><li><a href="mailto:${S.email}">${S.email}</a></li><li><a href="${S.whatsapp}" rel="noopener" target="_blank">WhatsApp</a></li><li><a href="${S.facebook}" rel="noopener" target="_blank">Facebook</a></li><li><a href="${S.telegram}" rel="noopener" target="_blank">Telegram</a></li></ul></div>
</div><p class="copy">© ${year} ${NAME}. ${bn ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}</p></div></footer>`;
}

module.exports = function mount(app, { SITES }) {
  const render = (req, file, o) => {
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const lang = o.lang || 'en', canon = base + o.path;
    const alt = o.alt ? `<link rel="alternate" hreflang="en" href="${base}${o.alt.en}"><link rel="alternate" hreflang="bn" href="${base}${o.alt.bn}"><link rel="alternate" hreflang="x-default" href="${base}${o.alt.en}">` : '';
    const head = `<title>${esc(o.title)}</title><meta name="description" content="${esc(o.desc)}"><link rel="canonical" href="${canon}">${alt}
<meta property="og:type" content="${o.og || 'website'}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.desc)}"><meta property="og:url" content="${canon}"><meta property="og:site_name" content="${NAME}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${esc(o.title)}"><meta name="twitter:description" content="${esc(o.desc)}"><meta name="theme-color" content="#031006">
${(o.ld || []).map(l => jsonLd(Object.assign({ '@context': 'https://schema.org' }, l))).join('')}`;
    const vars = `<script>window.__SITE=${JSON.stringify(o.site || null)};window.__LANG=${JSON.stringify(lang === 'bn' ? 'bn' : null)};window.__SUPPORT=${JSON.stringify(SUPPORT)};</script>`;
    return tpl(file).replace('<html lang="en">', `<html lang="${lang}">`).replace('<!--HEAD-->', head).replace('<!--VARS-->', vars).replace('<!--FOOTER-->', footer(lang, SITES))
      .replace('<!--SEO-->', o.seo || '').replace('<!--BODY-->', o.body || '').replace('{{H1}}', esc(o.h1 || '')).replace('{{SUB}}', esc(o.sub || ''));
  };
  const webapp = (base, lang) => ({ '@type': 'WebApplication', name: NAME, url: base, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, inLanguage: lang });
  const homeP = (req, lang) => {
    const bn = lang === 'bn', pre = bn ? '/bn' : '', base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    const grid = `<nav class="plinks">${SITES.map(s => `<a href="${pre}/${PAGES[s.id].slug}">${esc(bn ? PAGES[s.id].bn : s.name)}</a>`).join('')}</nav>`;
    const seo = bn
      ? `<section id="seo" class="seo"><h2>ফ্রি অনলাইন ভিডিও ডাউনলোডার</h2><p>NEEDONE Downloader দিয়ে ফেসবুক, ইউটিউব, ইনস্টাগ্রাম, টিকটক, এক্স, গুগল ড্রাইভসহ ২৫+ সাইট থেকে ভিডিও, অডিও আর ফ্রি রিসোর্স নামানো যায়। লিংক পেস্ট করুন, কোয়ালিটি বেছে নিন, ফাইল সেভ করুন।</p>${grid}</section>`
      : `<section id="seo" class="seo"><h2>Free online video downloader for 25+ sites</h2><p>NEEDONE Downloader saves videos, audio and free resources from Facebook, YouTube, Instagram, TikTok, X, Google Drive and more. Paste a link, choose a quality up to 4K, and save the file. No sign-up and nothing to install.</p>${grid}</section>`;
    return render(req, 'index.html', { lang, path: bn ? '/bn' : '/', alt: { en: '/', bn: '/bn' }, site: null, seo, h1: bn ? 'লিংক পেস্ট করুন, ফাইল নামান' : 'Paste a link. Get the file.',
      sub: bn ? '1080p - 2K - 4K কোয়ালিটিতে ভিডিও ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।' : 'Download videos in 1080p - 2K - 4K resolution. Free. All devices.',
      title: bn ? 'ভিডিও ডাউনলোডার – ফেসবুক, ইউটিউব, ইনস্টাগ্রাম ভিডিও ফ্রি ডাউনলোড | NEEDONE' : 'Video Downloader – Download Facebook, YouTube, Instagram & More | NEEDONE',
      desc: bn ? 'ফ্রি ভিডিও ডাউনলোডার। ফেসবুক, ইউটিউব, ইনস্টাগ্রাম, টিকটক, গুগল ড্রাইভসহ ২৫+ সাইট থেকে HD, 2K, 4K কোয়ালিটিতে ডাউনলোড করুন।' : 'Free video downloader for Facebook, YouTube, Instagram, TikTok, Google Drive and 20+ more sites. Save in HD, 2K or 4K, or as MP3. No sign-up.',
      ld: [Object.assign(webapp(base, lang), { '@type': 'WebApplication' }), { '@type': 'WebSite', name: NAME, url: base }] });
  };
  const platP = (req, p, lang) => {
    const site = SITES.find(s => s.id === p.id), t = pageData(p, site.name, lang), pre = lang === 'bn' ? '/bn' : '';
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    return render(req, 'index.html', { lang, path: `${pre}/${p.slug}`, alt: { en: `/${p.slug}`, bn: `/bn/${p.slug}` }, site: p.id, seo: seoBlock(t), h1: t.h1, sub: t.sub, title: t.title, desc: t.desc,
      ld: [Object.assign(webapp(`${base}${pre}/${p.slug}`, lang), { name: t.h1 }),
        { '@type': 'FAQPage', mainEntity: t.q.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: NAME, item: base + (pre || '/') }, { '@type': 'ListItem', position: 2, name: t.h1, item: `${base}${pre}/${p.slug}` }] }] });
  };

  app.get('/blog.html', (_, res) => res.redirect(301, '/blog'));
  app.get(['/', '/bn', '/bn/'], (req, res) => res.type('html').send(homeP(req, req.path.startsWith('/bn') ? 'bn' : 'en')));
  app.get('/blog', (req, res) => res.type('html').send(render(req, 'page.html', { path: '/blog', title: 'Blog – Video Downloading Guides | NEEDONE Downloader', desc: 'Guides for downloading videos from Facebook, YouTube, Instagram and Google Drive, and how NEEDONE Downloader works.',
    body: `<h1 style="margin:48px 0 24px">Blog</h1>${POSTS.map(p => `<a class="card post" href="/blog/${p.slug}"><b>${esc(p.title)}</b>${esc(p.desc)}</a>`).join('')}` })));
  app.get('/blog/:slug', (req, res, next) => {
    const p = BY_POST[req.params.slug]; if (!p) return next();
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    res.type('html').send(render(req, 'page.html', { path: '/blog/' + p.slug, og: 'article', title: `${p.title} | NEEDONE Downloader`, desc: p.desc,
      ld: [{ '@type': 'Article', headline: p.title, description: p.desc, datePublished: '2026-12-02', author: { '@type': 'Person', name: SUPPORT.owner }, publisher: { '@type': 'Organization', name: NAME } }],
      body: `<article class="card art"><p><a href="/blog">← Blog</a></p><h1 style="margin:10px 0 16px">${esc(p.title)}</h1>${p.body}</article>` }));
  });
  app.get('/bn/:slug', (req, res, next) => { const p = BY_SLUG[req.params.slug]; if (!p) return next(); res.type('html').send(platP(req, p, 'bn')); });
  app.get('/robots.txt', (req, res) => { const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, ''); res.type('text').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /auth/\n\nSitemap: ${base}/sitemap.xml\n`); });
  app.get('/sitemap.xml', (req, res) => {
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, ''), d = new Date().toISOString().slice(0, 10);
    const urls = ['/', '/bn', '/blog', ...POSTS.map(p => '/blog/' + p.slug), ...Object.values(PAGES).flatMap(p => [`/${p.slug}`, `/bn/${p.slug}`])];
    res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${base}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>`);
  });
  // platform pages (after the fixed routes)
  app.get('/:slug', (req, res, next) => { const p = BY_SLUG[req.params.slug]; if (!p) return next(); res.type('html').send(platP(req, p, 'en')); });
};
module.exports.PAGES = PAGES;
