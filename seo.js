// Server-rendered pages for search engines: one page per platform (EN + BN), blog, sitemap.xml, robots.txt.
const fs = require('fs'), path = require('path');

const SUPPORT = {
  owner: 'Sabbir Hossan Sami',
  website: 'https://needonetools.com',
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
  ['youtube', 'youtube-video-downloader', 'video', 'video thumbnails in max quality', 'YouTube video download is temporarily unavailable; thumbnail download in max quality (1280×720) still works.', 'ইউটিউব'],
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
  ['archive', 'internet-archive-downloader', 'file', 'videos, audio and files', 'Paste the item page link to download its media.', 'ইন্টারনেট আর্কাইভ'],
  ['frameio', 'frame-io-video-downloader', 'file', 'videos from public share links, original quality', 'Paste a next.frame.io/share or f.io link. The original file downloads straight from Frame.io, so long client videos stay fast.', 'ফ্রেম.আইও']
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
  { slug: 'download-youtube-videos-4k', title: 'How to download YouTube videos in 4K', desc: 'YouTube video download is temporarily unavailable on NEEDONE Downloader — thumbnail download in max quality still works. Quality and file-size guide for when it returns.',
    body: `<p><b>Note:</b> YouTube video download is temporarily unavailable on NEEDONE Downloader. You can still download the video thumbnail in max quality (1280×720) from the <a href="/youtube-video-downloader">YouTube thumbnail downloader</a>. The guide below explains qualities and file sizes for when video download returns.</p>
<p>Many YouTube videos are uploaded in 4K, but not all of them. The result page lists exactly which qualities exist, with the file size next to each one.</p>
<ol><li>Copy the YouTube link (the browser address or the Share button).</li><li>Paste it in the <a href="/youtube-video-downloader">YouTube downloader page</a>.</li><li>Choose 2160p for 4K, 1440p for 2K or 1080p for Full HD.</li></ol>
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


const UPDATED = 'December 3, 2026';
const LEGAL = {
  terms: { title: 'Terms of Service', desc: 'The rules for using NEEDONE Downloader.', body: (S) => `<p><i>Last updated: ${UPDATED}</i></p>
<h2>1. The service</h2><p>NEEDONE Downloader is a free tool that lets you save media from links that you provide. By using it you agree to these terms. If you do not agree, please do not use the service.</p>
<h2>2. Your responsibility</h2><p>You are responsible for what you download and how you use it. Only download content that you own, that is in the public domain, that is licensed for downloading, or that you have permission to save. Respect the copyright, the license and the terms of the original platform.</p>
<p>You must not use the service to infringe someone else's rights, to download private content without permission, to get around paid or protected content, or to overload the service with automated or bulk requests.</p>
<h2>3. We do not host content</h2><p>We do not own, upload or host the media you download. Files are fetched on request and deleted automatically from our server after a short time (about 20 minutes). All content belongs to its respective owners.</p>
<h2>4. Availability</h2><p>The service is provided “as is” and “as available”. It may change, be limited, or stop at any time, and we may apply usage limits or block abusive traffic or specific links.</p>
<h2>5. Third parties</h2><p>The tool works with links to third-party websites, which have their own terms. We may show ads from third parties. If you choose to sign in with Google to download a private Drive file, access is limited to read-only use for your own request.</p>
<h2>6. Disclaimer and liability</h2><p>To the fullest extent allowed by law, we give no warranty of any kind and are not liable for any loss or damage that results from using the service or from content you download.</p>
<h2>7. Copyright complaints</h2><p>If you believe content is being accessed through this service in a way that infringes your rights, see our <a href="/dmca">DMCA / Copyright</a> page.</p>
<h2>8. Changes</h2><p>We may update these terms from time to time. Continuing to use the service means you accept the updated terms.</p>
<h2>9. Contact</h2><p>Questions? Email <a href="mailto:${S.email}">${S.email}</a>.</p>` },
  dmca: { title: 'DMCA / Copyright Policy', desc: 'How to report copyrighted content and what we do about it.', body: (S) => `<p><i>Last updated: ${UPDATED}</i></p>
<p>NEEDONE Downloader respects intellectual property. We do not host or store media for people to find: files are fetched on request from the link a visitor enters and are deleted automatically from our server after a short time. When we receive a valid complaint we block the link and remove any copy we hold.</p>
<h2>How to send a notice</h2><p>Email <a href="mailto:${S.email}">${S.email}</a> with the subject “Copyright notice” and include:</p>
<ol><li>Your physical or electronic signature (the copyright owner or a person authorized to act for them).</li>
<li>A description of the copyrighted work you say is being infringed.</li>
<li>The exact link (URL) of the content, as it would be pasted into our tool.</li>
<li>Your name, address, phone number and email address.</li>
<li>A statement that you have a good-faith belief that the use is not authorized by the copyright owner, its agent or the law.</li>
<li>A statement, under penalty of perjury, that the information in your notice is accurate and that you are the owner or authorized to act for the owner.</li></ol>
<h2>What we do</h2><p>We review notices promptly. If a notice is complete and valid, we block the link so that it can no longer be processed, and delete any cached copy. Because the original file stays on the source platform, please also report it to that platform (for example YouTube or Facebook), since removal there is the permanent fix.</p>
<h2>Counter-notice</h2><p>If you believe a link was blocked by mistake, email us a counter-notice with: the blocked link, a statement under penalty of perjury that you believe in good faith it was blocked by mistake or misidentification, your name, address, phone and email, and your signature. We may restore access unless the complainant tells us they have started legal action.</p>
<h2>False claims</h2><p>Knowingly sending a false notice can have legal consequences. Please send notices only for content you own or are authorized to protect.</p>` },
  privacy: { title: 'Privacy Policy', desc: 'What NEEDONE Downloader counts, what it stores, and what it does not.', body: (S) => `<p><i>Last updated: ${UPDATED}</i></p>
<h2>What we count</h2><p>To understand how many people use the site we keep simple counts: visitors per day, how many are online now, and which sites links come from. A visit is a short one-way code made from your connection details and today's date. It is kept only in server memory, it changes every day, and it cannot be turned back into an IP address. We do not store IP addresses, we do not set tracking cookies, and we do not count visitors who send a Do Not Track or Global Privacy Control signal.</p>
<h2>Links you paste</h2><p>The link is used to read the video and fetch the file for you. It is not connected to a profile of you. Downloaded files are deleted from our server automatically after about 20 minutes. Our hosting provider may keep short technical logs (such as IP addresses) for security and operation.</p>
<h2>Cookies and browser storage</h2><p>We save your theme and language choice in your browser. If you choose “Sign in with Google” to download a private Drive file, we set one session cookie; the Google access token stays in server memory for up to about an hour, is never saved to disk, and is revoked when you sign out.</p>
<h2>Third parties</h2><p>Fonts, icons and flags are loaded from external services, and ad networks (when ads are enabled) may use their own cookies. These services can see your IP address when your browser loads their files, under their own privacy policies.</p>
<h2>Your choices</h2><p>You can block cookies in your browser, send a Do Not Track signal, or sign out at any time. For questions or requests, email <a href="mailto:${S.email}">${S.email}</a>.</p>` }
};

// ---------- helpers ----------
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const jsonLd = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const tpl = f => fs.readFileSync(path.join(__dirname, 'public', f), 'utf8');


// Rich content for priority pages (competitor-matched depth, honest claims)
const RICH = {
tiktok: {
 title:'TikTok Video Downloader — No Watermark, Free HD MP4 & MP3 | NeedOne Tools',
 desc:'Free TikTok video downloader. Paste a TikTok link and save the video in HD without watermark, or extract the sound as MP3. No sign-up, no app. Works on iPhone, Android and PC.',
 h1:'TikTok Video Downloader', sub:'Download TikTok videos without watermark in HD. Free. All devices.',
 extra:`<h2>Download TikTok videos without watermark</h2><p>When you save a video inside the TikTok app, TikTok stamps a moving logo and the creator's username on it. This downloader fetches the clean original version instead, so the file looks exactly as it was posted. You can also save only the sound as MP3 or M4A, which is handy for a trending audio or voice-over.</p>
<h2>How to copy a TikTok link</h2><ol><li>Open the video in the TikTok app and tap <b>Share</b>.</li><li>Tap <b>Copy link</b>. Short links like vm.tiktok.com and vt.tiktok.com work too.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose the HD video or the MP3 and save the file.</li></ol>
<h2>On iPhone, Android and computer</h2><p><b>iPhone:</b> copy the link, open this page in Safari, paste and download. The file goes to Files &gt; Downloads; use Share &gt; Save Video to put it in Photos. <b>Android:</b> paste in Chrome and the MP4 saves to your Downloads folder and gallery. <b>Computer:</b> copy the address from your browser bar and paste it here.</p>
<h2>What you can and cannot download</h2><p>Public TikTok videos download in the best quality TikTok serves for that video. Videos from private accounts, friends-only videos and deleted videos cannot be downloaded, because they are not public. Only download content you own or have permission to use.</p>`,
 q:[['Can I download TikTok videos without the watermark?','Yes. The downloader fetches the clean original version of the video, without the moving TikTok logo and username overlay.'],
 ['Is the TikTok downloader free?','Yes, completely free with no sign-up and no app to install.'],
 ['Can I save only the sound as MP3?','Yes. Choose the MP3 or M4A option to save just the audio of the video.'],
 ['Does it work on iPhone?','Yes. Open this page in Safari, paste the link and download. No app or shortcut is needed.'],
 ['Why did my TikTok download fail?','The video may be private, deleted, or the link may be incomplete. Copy the link again from the Share menu and make sure the account is public.'],
 ['Is it legal to download TikTok videos?','Download only videos you own or have permission to use, and respect the creator\u2019s rights when you reuse them.']]
},
instagram: {
 title:'Instagram Video Downloader — Download Reels in HD Free | NeedOne Tools',
 desc:'Free Instagram video downloader. Paste a Reel or video link and save it in HD as MP4 with sound. No login, no app. Works on iPhone, Android and PC.',
 h1:'Instagram Video Downloader', sub:'Download Instagram Reels and videos in HD. Free. All devices.',
 extra:`<h2>Download Instagram Reels and videos in HD</h2><p>Instagram's Save button keeps a Reel inside the app. This downloader gives you the actual MP4 file with its original sound, in the best quality Instagram serves for that post, ready to watch offline, back up, or edit in CapCut, Premiere Pro or After Effects.</p>
<h2>How to copy an Instagram link</h2><ol><li>Open the Reel or video and tap the <b>Share</b> (paper plane) icon.</li><li>Tap <b>Copy link</b>. On a computer, copy the address from your browser bar.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose HD and save the MP4 file.</li></ol>
<h2>On iPhone, Android and computer</h2><p><b>iPhone:</b> paste the link in Safari; the file saves to Files, then Share &gt; Save Video puts it in Photos. <b>Android:</b> paste in Chrome; the MP4 saves to Downloads and your gallery. <b>Computer:</b> paste the post address and the file lands in your Downloads folder.</p>
<h2>Public posts only</h2><p>Only public Reels and videos can be downloaded. Private account posts need a login, and this tool never asks for your Instagram password — no real downloader should. If a download fails, check that the account is public and copy the link again.</p>`,
 q:[['Is the Instagram downloader free?','Yes. Free to use, no login and no app to install.'],
 ['Can I download Instagram Reels in HD?','Yes. You get the best quality Instagram serves for that Reel, as an MP4 with sound.'],
 ['Can I download private Instagram videos?','No. Only public posts can be downloaded. We never ask for your Instagram password.'],
 ['Does it work on iPhone and Android?','Yes. Safari on iPhone and Chrome on Android both work, with nothing to install.'],
 ['Can I save only the audio?','Yes. Choose MP3 or M4A to save just the sound of the Reel.'],
 ['Why did my Instagram download fail?','The post may be private or deleted, or the link incomplete. Copy the link again from the Share menu.']]
},
facebook: {
 title:'Facebook Video Downloader — Free HD MP4 Download | NeedOne Tools',
 desc:'Free Facebook video downloader. Paste a public Facebook video or Reel link and save it as MP4 in HD with sound, or as MP3. No sign-up, no app.',
 h1:'Facebook Video Downloader', sub:'Download Facebook videos and Reels in HD. Free. All devices.',
 extra:`<h2>Download Facebook videos in HD with sound</h2><p>Facebook lets you save a video to watch later inside the app, but not as a file. This downloader turns a public Facebook video or Reel link into an MP4 file in the best quality Facebook keeps for that upload, up to 1080p HD, with sound included. You can also save only the audio as MP3.</p>
<h2>How to copy a Facebook link</h2><ol><li>Open the video or Reel and tap <b>Share</b>.</li><li>Tap <b>Copy link</b>. Short fb.watch links work too.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose HD, SD or MP3 and save the file.</li></ol>
<h2>On iPhone, Android and computer</h2><p><b>iPhone:</b> paste in Safari; the file saves to Files &gt; Downloads. <b>Android:</b> paste in Chrome; the MP4 saves to Downloads and your gallery. <b>Computer:</b> open the video on its own page (the address contains /watch, /videos/ or /reel/) and copy that address.</p>
<h2>What cannot be downloaded</h2><p>Private videos, friends-only posts, closed-group videos and Stories cannot be downloaded, because this tool never logs in to Facebook and only sees what is public. It never asks for your Facebook password. Only download content you own or have permission to use.</p>`,
 q:[['Is the Facebook video downloader free?','Yes. Free, no sign-up and no app to install.'],
 ['Can I download Facebook videos in HD?','Yes, when the video was posted in HD you can save up to 1080p with sound.'],
 ['Can I download private Facebook videos?','No. Only public videos and Reels can be downloaded. We never ask for your password.'],
 ['Do fb.watch short links work?','Yes. Paste the fb.watch link and the downloader follows it to the video.'],
 ['Can I save Facebook video audio as MP3?','Yes. Choose MP3 or M4A to save only the sound.'],
 ['Why is there no HD option?','The video was probably posted below 720p, so Facebook has no HD file for it. You still get the best quality available.']]
},
x: {
 title:'Twitter Video Downloader — Download X Videos & GIFs Free | NeedOne Tools',
 desc:'Free Twitter (X) video downloader. Paste a post link and save the video or GIF as MP4 in HD, or extract MP3 audio. No sign-up, no app. Works on iPhone, Android and PC.',
 h1:'Twitter Video Downloader', sub:'Download X (Twitter) videos and GIFs in HD. Free. All devices.',
 extra:`<h2>Download videos and GIFs from X (Twitter)</h2><p>X lets you bookmark a post, but not save its video as a file. Paste the post link here and get the MP4 in the best quality X serves, with sound. GIFs on X are really short videos, so they save as MP4 too, which plays everywhere and edits cleanly.</p>
<h2>How to copy an X post link</h2><ol><li>Open the post and tap <b>Share</b>.</li><li>Tap <b>Copy link</b>. On a computer, copy the address from your browser bar.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose HD or MP3 and save the file.</li></ol>
<h2>Public posts only</h2><p>Only public posts can be downloaded. Protected accounts and deleted posts cannot, and this tool never asks for your X password. Only download content you own or have permission to use.</p>`,
 q:[['Is the Twitter video downloader free?','Yes. Free, no sign-up and no app to install.'],
 ['Can I download X GIFs?','Yes. X GIFs save as MP4 files, which play on every device.'],
 ['Can I download from protected accounts?','No. Only public posts can be downloaded.'],
 ['Does it work on iPhone and Android?','Yes. Safari on iPhone and Chrome on Android both work.'],
 ['Can I save only the audio?','Yes. Choose MP3 or M4A to save just the sound.']]
},
reddit: {
 title:'Reddit Video Downloader — Download Reddit Videos With Sound | NeedOne Tools',
 desc:'Free Reddit video downloader. Paste a Reddit post link and save the video with sound as one MP4 file in HD. No sign-up, no app.',
 h1:'Reddit Video Downloader', sub:'Download Reddit videos with sound in HD. Free. All devices.',
 extra:`<h2>Download Reddit videos with sound</h2><p>Reddit stores a video and its sound as two separate files, which is why saved Reddit videos often come out silent. This downloader fetches both and joins them into one MP4 with sound, in the best quality the post offers.</p>
<h2>How to copy a Reddit link</h2><ol><li>Open the post and tap <b>Share</b>.</li><li>Tap <b>Copy link</b>. Short redd.it links work too.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose the quality and save the file.</li></ol>
<h2>Good to know</h2><p>Videos hosted on Reddit (v.redd.it) download with sound. Posts that link out to another site download from that site when supported. Private and quarantined communities cannot be downloaded.</p>`,
 q:[['Is the Reddit downloader free?','Yes. Free, no sign-up and no app.'],
 ['Will the downloaded video have sound?','Yes. Video and audio are joined into one MP4 file.'],
 ['Do redd.it short links work?','Yes. Paste the short link and the downloader follows it.'],
 ['Does it work on phone?','Yes, in any mobile browser on Android and iPhone.']]
},
pinterest: {
 title:'Pinterest Video Downloader — Download Pin Videos Free | NeedOne Tools',
 desc:'Free Pinterest video downloader. Paste a pin link and save the video as MP4 in HD, or extract MP3 audio. No sign-up, no app.',
 h1:'Pinterest Video Downloader', sub:'Download Pinterest pin videos in HD. Free. All devices.',
 extra:`<h2>Download videos from Pinterest pins</h2><p>Pinterest is full of recipe clips, DIY ideas and design references, but saving a pin keeps it inside Pinterest. Paste the pin link here and get the actual MP4 file in the best quality available, ready to watch offline or use as an editing reference.</p>
<h2>How to copy a Pinterest link</h2><ol><li>Open the pin and tap <b>Share</b>.</li><li>Tap <b>Copy link</b>. Short pin.it links work too.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose the quality and save the file.</li></ol>
<h2>Good to know</h2><p>Video pins and Idea Pins with video download as MP4. Image-only pins have no video to save. Only download content you own or have permission to use, and credit creators when you reuse their work.</p>`,
 q:[['Is the Pinterest downloader free?','Yes. Free, no sign-up and no app.'],
 ['Do pin.it short links work?','Yes. Paste the short link and the downloader follows it.'],
 ['Can I download Idea Pins?','Yes, when the Idea Pin contains video it saves as MP4.'],
 ['Does it work on phone?','Yes, in any mobile browser on Android and iPhone.']]
},
vimeo: {
 title:'Vimeo Video Downloader — Download Vimeo Videos in HD Free | NeedOne Tools',
 desc:'Free Vimeo video downloader. Paste a public Vimeo link and save the video as MP4 in HD, or extract MP3 audio. No sign-up, no app.',
 h1:'Vimeo Video Downloader', sub:'Download public Vimeo videos in HD. Free. All devices.',
 extra:`<h2>Download public Vimeo videos</h2><p>Many creators disable the download button on Vimeo even for public videos. Paste the video link here and save the MP4 in the best quality Vimeo serves for it, or take only the audio as MP3.</p>
<h2>How to copy a Vimeo link</h2><ol><li>Open the video page on Vimeo.</li><li>Copy the address from your browser bar, or use <b>Share</b> then <b>Copy link</b>.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose the quality and save the file.</li></ol>
<h2>Good to know</h2><p>Public videos work with just the link. Password-protected and private videos cannot be downloaded. Only download content you own or have permission to use.</p>`,
 q:[['Is the Vimeo downloader free?','Yes. Free, no sign-up and no app.'],
 ['Can I download password-protected Vimeo videos?','No. Only public videos can be downloaded.'],
 ['Can I save only the audio?','Yes. Choose MP3 or M4A.'],
 ['Does it work on phone?','Yes, in any mobile browser on Android and iPhone.']]
},
soundcloud: {
 title:'SoundCloud Downloader — Download Tracks as MP3 Free | NeedOne Tools',
 desc:'Free SoundCloud downloader. Paste a track link and save it as MP3 or M4A. No sign-up, no app. Works on iPhone, Android and PC.',
 h1:'SoundCloud Downloader', sub:'Download SoundCloud tracks as MP3 and M4A. Free. All devices.',
 extra:`<h2>Download SoundCloud tracks as MP3</h2><p>SoundCloud only offers a download button when the artist enables it. Paste a public track link here and save the audio as MP3 or M4A for offline listening, DJ sets, or editing references.</p>
<h2>How to copy a SoundCloud link</h2><ol><li>Open the track and tap <b>Share</b>.</li><li>Tap <b>Copy link</b>.</li><li>Paste the link in the box above and press <b>Download</b>.</li><li>Choose MP3 or M4A and save the file.</li></ol>
<h2>Good to know</h2><p>Public tracks download at the quality SoundCloud streams them. Private tracks and Go+ subscription-only tracks cannot be downloaded. Support artists by following and buying their music when you can.</p>`,
 q:[['Is the SoundCloud downloader free?','Yes. Free, no sign-up and no app.'],
 ['MP3 or M4A, which should I choose?','MP3 plays everywhere. M4A can sound slightly better at the same size.'],
 ['Can I download private tracks?','No. Only public tracks can be downloaded.'],
 ['Does it work on phone?','Yes, in any mobile browser on Android and iPhone.']]
},
archive: {
 title:'Internet Archive Downloader — Download Videos, Audio & Files | NeedOne Tools',
 desc:'Free Internet Archive downloader. Paste an archive.org item link and download its videos, audio and files fast. No sign-up. Works on phone and PC.',
 h1:'Internet Archive Downloader', sub:'Download videos, audio and files from archive.org. Free. All devices.',
 extra:`<h2>Download from the Internet Archive</h2><p>The Internet Archive (archive.org) holds millions of public-domain and freely licensed videos, audio recordings, books and files. Paste an item page link here and this downloader lists the media inside it so you can save the file you need without digging through the item's file list.</p>
<h2>How to download an archive.org item</h2><ol><li>Open the item page on archive.org.</li><li>Copy the address from your browser bar.</li><li>Paste it in the box above and press <b>Download</b>.</li><li>Choose the video, audio or file quality and save it.</li></ol>
<h2>Good to know</h2><p>Large items can take a while on slow connections, so pick a smaller quality when one is offered. Respect each item's licence: much of the Archive is public domain, but some items carry Creative Commons conditions such as attribution.</p>`,
 q:[['Is the Internet Archive downloader free?','Yes. Free to use with no sign-up.'],
 ['What can I download from archive.org?','Videos, audio and files from public item pages, in the qualities the item offers.'],
 ['Does it work on phone?','Yes. It works in any mobile browser on Android and iPhone.'],
 ['Can I download audio only?','Yes, when the item has audio you can save it as MP3 or M4A.']]
}
};

function pageData(p, name, lang) {
  const bn = lang === 'bn', audio = p.kind === 'audio', n = bn ? p.bn : name;
  const t = bn
    ? { h1: audio ? `${n} ডাউনলোডার` : `${n} ভিডিও ডাউনলোডার`, title: `${n} ${audio ? '' : 'ভিডিও '}ডাউনলোডার – ${audio ? 'MP3 ও M4A ফ্রি' : 'HD, 2K, 4K ফ্রি'} | NeedOne Tools`,
        desc: `ফ্রি ${n} ডাউনলোডার। লিংক পেস্ট করে ${audio ? 'MP3 বা M4A' : '1080p, 2K বা 4K কোয়ালিটিতে'} নামান। সাইন-আপ লাগে না। ফোন ও পিসি দুটোতেই চলে।`,
        sub: audio ? `${n} থেকে MP3 ও M4A ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।` : `${n} ভিডিও 1080p - 2K - 4K কোয়ালিটিতে ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।`,
        about: `${n} ডাউনলোডার`, steps: `${n} থেকে কীভাবে ডাউনলোড করবেন`, faq: `${n} ডাউনলোডার নিয়ে প্রশ্নোত্তর`,
        p1: `NEEDONE Downloader দিয়ে ${n}-এর ফাইল সরাসরি ফোন বা কম্পিউটারে সেভ করা যায়। লিংক পেস্ট করে Download চাপুন, তারপর পছন্দের কোয়ালিটি বেছে নিন${audio ? '' : '। ভিডিওতে থাকলে 1080p, 2K বা 4K পাবেন'}। চাইলে অডিও MP3 বা M4A আকারেও নিতে পারেন।`,
        p2: 'কিছু ইনস্টল করতে হয় না, অ্যাকাউন্টও লাগে না। Android, iPhone, Windows আর Mac-এর যেকোনো ব্রাউজারে চলে।',
        s: [`${n}-এর লিংক কপি করুন।`, 'উপরের বক্সে পেস্ট করে Download চাপুন।', 'কোয়ালিটি বেছে ফাইলটা সেভ করুন।'],
        q: [[`${n} ডাউনলোডার কি ফ্রি?`, 'হ্যাঁ। NEEDONE Downloader ফ্রি, সাইন-আপ লাগে না।'], [`কত কোয়ালিটিতে ডাউনলোড করা যায়?`, 'মূল ফাইলে 4K থাকলে রেজাল্ট পেজে 2160p দেখাবে। না থাকলে সবচেয়ে ভালো কোয়ালিটিটা পাবেন।'], ['ফোনে চলে?', 'হ্যাঁ। iPhone-এ Safari আর Android-এ Chrome-এ সাইট খুলে লিংক পেস্ট করুন।']] }
    : { h1: audio ? `${n} Downloader` : `${n} Video Downloader`,
        title: audio ? `${n} Downloader – Save Audio as MP3 & M4A | NeedOne Tools` : p.kind === 'file' ? `${n} Downloader – Download Files & Videos | NeedOne Tools` : `${n} Video Downloader – Download in HD, 2K & 4K | NeedOne Tools`,
        desc: audio ? `Free ${n} downloader. Paste a link and save ${p.what} as MP3 or M4A. No sign-up. Works on phone and PC.` : p.kind === 'file' ? `Free ${n} downloader. Paste the link and download ${p.what} fast. No sign-up. Works on phone and PC.` : `Free ${n} video downloader. Paste a link and save ${p.what} in 1080p, 2K or 4K, or as MP3. No sign-up. Works on phone and PC.`,
        sub: audio ? `Download ${n} ${p.what} as MP3 and M4A. Free. All devices.` : `Download ${n} videos in 1080p - 2K - 4K resolution. Free. All devices.`,
        about: `About the ${n} downloader`, steps: `How to download from ${n}`, faq: `${n} downloader FAQ`,
        p1: `NEEDONE Downloader lets you save ${p.what} from ${n} to your phone or computer. Paste the link, press Download and choose the quality you want${audio ? '' : ', from 360p up to 1080p, 2K or 4K when the original offers it'}. You can also save the audio as MP3 or M4A${p.kind === 'video' ? ' and download the thumbnail' : ''}.`,
        p2: `${p.tip} There is nothing to install and no account to create, and it works in any browser on Android, iPhone, Windows and Mac.`,
        s: [`Copy the ${n} link.`, 'Paste it into the box at the top and press Download.', 'Choose a quality and save the file.'],
        q: [[`Is the ${n} downloader free?`, 'Yes. NEEDONE Downloader is free to use and needs no sign-up.'],
            [audio ? 'Which audio formats can I get?' : `Can I download ${n} videos in 4K?`, audio ? 'You can save MP3 or M4A.' : 'Yes, when the original is available in 4K the result page lists 2160p. Otherwise you get the best quality available.'],
            ['Does it work on iPhone and Android?', 'Yes. Open the site in Safari (iPhone) or Chrome (Android), paste the link and download.']] };
  if (p.id === 'youtube') {   // video download temporarily off (2026-12-18): thumbnail only, no false promise
    if (bn) Object.assign(t, { title: 'ইউটিউব থাম্বনেইল ডাউনলোডার – Max Quality ফ্রি | NeedOne Tools', desc: 'ফ্রি ইউটিউব থাম্বনেইল ডাউনলোডার। লিংক পেস্ট করে max quality (1280×720) থাম্বনেইল নামান। ভিডিও ডাউনলোড আপাতত বন্ধ।', sub: 'ইউটিউব থাম্বনেইল max quality-তে ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।', p1: 'NEEDONE Downloader দিয়ে ইউটিউব ভিডিওর থাম্বনেইল max quality (1280×720) পর্যন্ত সেভ করা যায়। ভিডিও ডাউনলোড আপাতত বন্ধ আছে, শীঘ্রই ফিরবে।' });
    else Object.assign(t, { title: 'YouTube Thumbnail Downloader – Max Quality Free | NeedOne Tools', desc: 'Free YouTube thumbnail downloader. Paste a link and save the thumbnail in max quality (1280×720). Video download is temporarily unavailable.', sub: 'Download YouTube thumbnails in max quality. Free. All devices.', p1: 'NEEDONE Downloader saves YouTube thumbnails in up to max quality (1280×720). Video download is temporarily unavailable and will return soon.' });
  }
  return t;
}
function seoBlock(t) {
  return `<section id="seo" class="seo"><h2>${esc(t.about)}</h2><p>${esc(t.p1)}</p><p>${esc(t.p2)}</p>${t.extra || ''}<h2>${esc(t.steps)}</h2><ol>${t.s.map(x => `<li>${esc(x)}</li>`).join('')}</ol><h2>${esc(t.faq)}</h2>${t.q.map(([a, b]) => `<details class="faq"><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join('')}<p>Need premium tools for editing? Visit <a href="https://needonetools.com">NeedOne Store</a> for Adobe, CapCut Pro, ChatGPT Plus and NEEDONE panels.</p></section>`;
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
</div><nav class="legal"><a href="/terms">${bn ? 'ব্যবহারের শর্ত' : 'Terms of Service'}</a><a href="/dmca">${bn ? 'DMCA / কপিরাইট' : 'DMCA / Copyright'}</a><a href="/privacy">${bn ? 'গোপনীয়তা নীতি' : 'Privacy Policy'}</a></nav><p class="copy">© ${year} ${NAME}. ${bn ? 'সর্বস্বত্ব সংরক্ষিত।' : 'All rights reserved.'}</p></div></footer>`;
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
      ? `<section id="seo" class="seo"><h2>ফ্রি অনলাইন ভিডিও ডাউনলোডার</h2><p>NEEDONE Downloader দিয়ে টিকটক (ওয়াটারমার্ক ছাড়া), ফেসবুক, ইনস্টাগ্রাম, এক্স, গুগল ড্রাইভ, Frame.ioসহ ২৫+ সাইট থেকে ভিডিও, অডিও আর ফ্রি রিসোর্স নামানো যায়। ইউটিউবের থাম্বনেইলও max quality-তে নামানো যায় (ইউটিউব ভিডিও ডাউনলোড আপাতত বন্ধ)। লিংক পেস্ট করুন, কোয়ালিটি বেছে নিন, ফাইল সেভ করুন।</p>${grid}</section>`
      : `<section id="seo" class="seo"><h2>Free online video downloader for 25+ sites</h2><p>NEEDONE Downloader saves videos, audio and free resources from TikTok (no watermark), Instagram, Facebook, X, Google Drive, Frame.io and more. YouTube thumbnails download in max quality too (YouTube video download is temporarily unavailable). Paste a link, choose a quality up to 4K where available, and save the file. No sign-up and nothing to install.</p>${grid}</section>`;
    return render(req, 'index.html', { lang, path: bn ? '/bn' : '/', alt: { en: '/', bn: '/bn' }, site: null, seo, h1: bn ? 'লিংক পেস্ট করুন, ফাইল নামান' : 'Paste a link. Get the file.',
      sub: bn ? '1080p - 2K - 4K কোয়ালিটিতে ভিডিও ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।' : 'Download videos in 1080p - 2K - 4K resolution. Free. All devices.',
      title: bn ? 'ভিডিও ডাউনলোডার – টিকটক, ফেসবুক, ইনস্টাগ্রাম ভিডিও ফ্রি ডাউনলোড | NeedOne Tools' : 'Video Downloader – TikTok No Watermark, Facebook, Instagram & More | NeedOne Tools',
      desc: bn ? 'ফ্রি ভিডিও ডাউনলোডার। টিকটক (ওয়াটারমার্ক ছাড়া), ফেসবুক, ইনস্টাগ্রাম, গুগল ড্রাইভ, Frame.ioসহ ২৫+ সাইট থেকে HD কোয়ালিটিতে ডাউনলোড করুন। ইউটিউব থাম্বনেইলও নামানো যায়।' : 'Free video downloader for TikTok (no watermark), Facebook, Instagram, Google Drive, Frame.io and 20+ more sites, plus YouTube thumbnail download. Save in HD or as MP3. No sign-up.',
      ld: [Object.assign(webapp(base, lang), { '@type': 'WebApplication' }), { '@type': 'WebSite', name: 'NeedOne Tools', alternateName: ['NeedOne', 'NEEDONE Downloader', 'needonetools.com'], url: base }] });
  };
  const platP = (req, p, lang) => {
    const site = SITES.find(s => s.id === p.id), t = pageData(p, site.name, lang), pre = lang === 'bn' ? '/bn' : '';
    const rich = lang === 'en' ? RICH[p.id] : null; if (rich) { t.title = rich.title; t.desc = rich.desc; t.h1 = rich.h1; t.sub = rich.sub; t.q = rich.q; t.extra = rich.extra; }
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    return render(req, 'index.html', { lang, path: `${pre}/${p.slug}`, alt: { en: `/${p.slug}`, bn: `/bn/${p.slug}` }, site: p.id, seo: seoBlock(t), h1: t.h1, sub: t.sub, title: t.title, desc: t.desc,
      ld: [Object.assign(webapp(`${base}${pre}/${p.slug}`, lang), { name: t.h1 }),
        { '@type': 'FAQPage', mainEntity: t.q.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: NAME, item: base + (pre || '/') }, { '@type': 'ListItem', position: 2, name: t.h1, item: `${base}${pre}/${p.slug}` }] }] });
  };

  app.get('/blog.html', (_, res) => res.redirect(301, '/blog'));
  app.get(['/', '/bn', '/bn/'], (req, res) => res.type('html').send(homeP(req, req.path.startsWith('/bn') ? 'bn' : 'en')));
  app.get('/blog', (req, res) => res.type('html').send(render(req, 'page.html', { path: '/blog', title: 'Blog – Video Downloading Guides | NEEDONE Downloader', desc: 'Guides for downloading videos from Facebook, Instagram and Google Drive, YouTube thumbnails, and how NEEDONE Downloader works.',
    body: `<h1 style="margin:48px 0 24px">Blog</h1>${POSTS.map(p => `<a class="card post" href="/blog/${p.slug}"><b>${esc(p.title)}</b>${esc(p.desc)}</a>`).join('')}` })));
  app.get('/blog/:slug', (req, res, next) => {
    const p = BY_POST[req.params.slug]; if (!p) return next();
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
    res.type('html').send(render(req, 'page.html', { path: '/blog/' + p.slug, og: 'article', title: `${p.title} | NEEDONE Downloader`, desc: p.desc,
      ld: [{ '@type': 'Article', headline: p.title, description: p.desc, datePublished: '2026-12-02', author: { '@type': 'Person', name: SUPPORT.owner }, publisher: { '@type': 'Organization', name: 'NeedOne Tools', alternateName: ['NeedOne', 'needonetools.com'] } }],
      body: `<article class="card art"><p><a href="/blog">← Blog</a></p><h1 style="margin:10px 0 16px">${esc(p.title)}</h1>${p.body}</article>` }));
  });
  app.get('/bn/:slug', (req, res, next) => { const p = BY_SLUG[req.params.slug]; if (!p) return next(); res.type('html').send(platP(req, p, 'bn')); });
  ['terms', 'dmca', 'privacy'].forEach(k => app.get('/' + k, (req, res) => {
    const L = LEGAL[k];
    res.type('html').send(render(req, 'page.html', { path: '/' + k, title: `${L.title} | ${NAME}`, desc: L.desc, body: `<article class="card art"><h1 style="margin:6px 0 14px">${esc(L.title)}</h1>${L.body(SUPPORT)}</article>` }));
  }));
  app.get('/robots.txt', (req, res) => { const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, ''); res.type('text').send(`User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /auth/\nDisallow: /stats\n\nSitemap: ${base}/sitemap.xml\n`); });
  app.get('/sitemap.xml', (req, res) => {
    const base = (process.env.BASE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, ''), d = new Date().toISOString().slice(0, 10);
    const urls = ['/', '/bn', '/blog', '/terms', '/dmca', '/privacy', ...POSTS.map(p => '/blog/' + p.slug), ...Object.values(PAGES).flatMap(p => [`/${p.slug}`, `/bn/${p.slug}`])];
    res.type('xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${base}${u}</loc><lastmod>${d}</lastmod></url>`).join('\n')}\n</urlset>`);
  });
  // platform pages (after the fixed routes)
  app.get('/:slug', (req, res, next) => { const p = BY_SLUG[req.params.slug]; if (!p) return next(); res.type('html').send(platP(req, p, 'en')); });
};
module.exports.PAGES = PAGES;
