const L={en:['us','English'],bn:['bd','বাংলা'],hi:['in','हिन्दी'],ur:['pk','اردو'],ar:['sa','العربية'],es:['es','Español'],fr:['fr','Français'],de:['de','Deutsch'],pt:['br','Português'],ru:['ru','Русский'],tr:['tr','Türkçe'],id:['id','Bahasa Indonesia'],it:['it','Italiano'],ja:['jp','日本語'],ko:['kr','한국어'],zh:['cn','中文']};
const K='home|blog|h1|sub|ph|go|back|quick|qv|qa|all|thumb|save|fast|safe|fmts|free|sites|disc|share|dlr|subp'.split('|');
const D={
en:'Home|Blog|Paste a link. Get the file.|Download videos in 1080p - 2K - 4K resolution. Free. All devices.|Paste a link here|Download|Download another video|Quick download|Download video|Download audio|All formats|Download thumbnail|Download|Lightning fast|Safe & secure|Multiple formats|Free for everyone|Supported sites|For personal use only. Respect copyright and the terms of the original platforms.|Share|Downloader|Download {n} videos in 1080p - 2K - 4K resolution. Free. All devices.',
bn:'হোম|ব্লগ|লিংক পেস্ট করুন, ফাইল নামান|1080p - 2K - 4K কোয়ালিটিতে ভিডিও ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।|এখানে লিংক পেস্ট করুন|ডাউনলোড|আরেকটি ভিডিও ডাউনলোড করুন|দ্রুত ডাউনলোড|ভিডিও ডাউনলোড|অডিও ডাউনলোড|সব ফরম্যাট|থাম্বনেইল ডাউনলোড|ডাউনলোড|অতি দ্রুত|নিরাপদ|একাধিক ফরম্যাট|সবার জন্য ফ্রি|সাপোর্টেড সাইট|শুধু ব্যক্তিগত ব্যবহারের জন্য। কপিরাইট ও মূল প্ল্যাটফর্মের নীতি মেনে চলুন।|শেয়ার|ডাউনলোডার|{n} ভিডিও 1080p - 2K - 4K কোয়ালিটিতে ডাউনলোড করুন। ফ্রি। সব ডিভাইসে।',
hi:'होम|ब्लॉग|लिंक पेस्ट करें, फ़ाइल पाएं|1080p - 2K - 4K रेज़ोल्यूशन में वीडियो डाउनलोड करें। फ्री। सभी डिवाइस पर।|यहाँ लिंक पेस्ट करें|डाउनलोड|एक और वीडियो डाउनलोड करें|क्विक डाउनलोड|वीडियो डाउनलोड|ऑडियो डाउनलोड|सभी फ़ॉर्मेट|थंबनेल डाउनलोड|डाउनलोड|बिजली जैसी तेज़|सुरक्षित|कई फ़ॉर्मेट|सबके लिए फ्री|सपोर्टेड साइटें|केवल निजी उपयोग के लिए। कॉपीराइट और मूल प्लेटफ़ॉर्म की शर्तों का सम्मान करें।|शेयर|डाउनलोडर|{n} वीडियो 1080p - 2K - 4K रेज़ोल्यूशन में डाउनलोड करें। फ्री। सभी डिवाइस पर।',
ur:'ہوم|بلاگ|لنک پیسٹ کریں، فائل حاصل کریں|1080p - 2K - 4K ریزولوشن میں ویڈیو ڈاؤن لوڈ کریں۔ مفت۔ تمام ڈیوائسز پر۔|یہاں لنک پیسٹ کریں|ڈاؤن لوڈ|ایک اور ویڈیو ڈاؤن لوڈ کریں|فوری ڈاؤن لوڈ|ویڈیو ڈاؤن لوڈ|آڈیو ڈاؤن لوڈ|تمام فارمیٹس|تھمب نیل ڈاؤن لوڈ|ڈاؤن لوڈ|بجلی کی طرح تیز|محفوظ|متعدد فارمیٹس|سب کے لیے مفت|سپورٹڈ سائٹس|صرف ذاتی استعمال کے لیے۔ کاپی رائٹ اور اصل پلیٹ فارمز کی شرائط کا احترام کریں۔|شیئر|ڈاؤن لوڈر|{n} ویڈیو 1080p - 2K - 4K ریزولوشن میں ڈاؤن لوڈ کریں۔ مفت۔ تمام ڈیوائسز پر۔',
ar:'الرئيسية|المدونة|الصق الرابط واحصل على الملف|نزّل الفيديو بدقة 1080p - 2K - 4K. مجانًا. على جميع الأجهزة.|الصق الرابط هنا|تنزيل|تنزيل فيديو آخر|تنزيل سريع|تنزيل الفيديو|تنزيل الصوت|كل الصيغ|تنزيل الصورة المصغرة|تنزيل|سريع جدًا|آمن|صيغ متعددة|مجاني للجميع|المواقع المدعومة|للاستخدام الشخصي فقط. احترم حقوق النشر وشروط المنصات الأصلية.|مشاركة|أداة التنزيل|نزّل فيديو {n} بدقة 1080p - 2K - 4K. مجانًا. على جميع الأجهزة.',
es:'Inicio|Blog|Pega un enlace. Obtén el archivo.|Descarga videos en resolución 1080p - 2K - 4K. Gratis. Todos los dispositivos.|Pega el enlace aquí|Descargar|Descargar otro video|Descarga rápida|Descargar video|Descargar audio|Todos los formatos|Descargar miniatura|Descargar|Rapidísimo|Seguro|Varios formatos|Gratis para todos|Sitios compatibles|Solo para uso personal. Respeta los derechos de autor y los términos de cada plataforma.|Compartir|Descargador|Descarga videos de {n} en resolución 1080p - 2K - 4K. Gratis. Todos los dispositivos.',
fr:'Accueil|Blog|Collez un lien. Récupérez le fichier.|Téléchargez des vidéos en 1080p - 2K - 4K. Gratuit. Tous appareils.|Collez le lien ici|Télécharger|Télécharger une autre vidéo|Téléchargement rapide|Télécharger la vidéo|Télécharger l’audio|Tous les formats|Télécharger la miniature|Télécharger|Ultra rapide|Sécurisé|Formats multiples|Gratuit pour tous|Sites compatibles|Usage personnel uniquement. Respectez le droit d’auteur et les conditions des plateformes d’origine.|Partager|Téléchargeur|Téléchargez des vidéos {n} en 1080p - 2K - 4K. Gratuit. Tous appareils.',
de:'Start|Blog|Link einfügen. Datei holen.|Videos in 1080p - 2K - 4K herunterladen. Kostenlos. Auf allen Geräten.|Link hier einfügen|Herunterladen|Weiteres Video herunterladen|Schnell-Download|Video herunterladen|Audio herunterladen|Alle Formate|Vorschaubild herunterladen|Herunterladen|Blitzschnell|Sicher|Mehrere Formate|Kostenlos für alle|Unterstützte Seiten|Nur für den persönlichen Gebrauch. Beachte das Urheberrecht und die Bedingungen der Plattformen.|Teilen|Downloader|{n}-Videos in 1080p - 2K - 4K herunterladen. Kostenlos. Auf allen Geräten.',
pt:'Início|Blog|Cole um link. Receba o arquivo.|Baixe vídeos em 1080p - 2K - 4K. Grátis. Todos os dispositivos.|Cole o link aqui|Baixar|Baixar outro vídeo|Download rápido|Baixar vídeo|Baixar áudio|Todos os formatos|Baixar miniatura|Baixar|Super rápido|Seguro|Vários formatos|Grátis para todos|Sites compatíveis|Somente para uso pessoal. Respeite os direitos autorais e os termos das plataformas.|Compartilhar|Baixador|Baixe vídeos de {n} em 1080p - 2K - 4K. Grátis. Todos os dispositivos.',
ru:'Главная|Блог|Вставьте ссылку. Получите файл.|Скачивайте видео в 1080p - 2K - 4K. Бесплатно. На всех устройствах.|Вставьте ссылку сюда|Скачать|Скачать другое видео|Быстрая загрузка|Скачать видео|Скачать аудио|Все форматы|Скачать миниатюру|Скачать|Молниеносно|Безопасно|Разные форматы|Бесплатно для всех|Поддерживаемые сайты|Только для личного использования. Соблюдайте авторские права и правила платформ.|Поделиться|Загрузчик|Скачивайте видео с {n} в 1080p - 2K - 4K. Бесплатно. На всех устройствах.',
tr:'Ana Sayfa|Blog|Bağlantıyı yapıştır. Dosyayı al.|Videoları 1080p - 2K - 4K çözünürlükte indirin. Ücretsiz. Tüm cihazlar.|Bağlantıyı buraya yapıştırın|İndir|Başka bir video indir|Hızlı indirme|Videoyu indir|Sesi indir|Tüm formatlar|Küçük resmi indir|İndir|Çok hızlı|Güvenli|Birden çok format|Herkes için ücretsiz|Desteklenen siteler|Yalnızca kişisel kullanım içindir. Telif haklarına ve platform şartlarına uyun.|Paylaş|İndirici|{n} videolarını 1080p - 2K - 4K çözünürlükte indirin. Ücretsiz. Tüm cihazlar.',
id:'Beranda|Blog|Tempel tautan. Dapatkan filenya.|Unduh video dalam resolusi 1080p - 2K - 4K. Gratis. Semua perangkat.|Tempel tautan di sini|Unduh|Unduh video lain|Unduh cepat|Unduh video|Unduh audio|Semua format|Unduh thumbnail|Unduh|Super cepat|Aman|Banyak format|Gratis untuk semua|Situs yang didukung|Hanya untuk penggunaan pribadi. Hormati hak cipta dan ketentuan platform asli.|Bagikan|Pengunduh|Unduh video {n} dalam resolusi 1080p - 2K - 4K. Gratis. Semua perangkat.',
it:'Home|Blog|Incolla un link. Ottieni il file.|Scarica video in 1080p - 2K - 4K. Gratis. Tutti i dispositivi.|Incolla il link qui|Scarica|Scarica un altro video|Download rapido|Scarica video|Scarica audio|Tutti i formati|Scarica miniatura|Scarica|Velocissimo|Sicuro|Più formati|Gratis per tutti|Siti supportati|Solo per uso personale. Rispetta il copyright e i termini delle piattaforme.|Condividi|Downloader|Scarica video da {n} in 1080p - 2K - 4K. Gratis. Tutti i dispositivi.',
ja:'ホーム|ブログ|リンクを貼り付けて、ファイルを入手|1080p・2K・4K画質で動画をダウンロード。無料。すべてのデバイス対応。|ここにリンクを貼り付け|ダウンロード|別の動画をダウンロード|クイックダウンロード|動画をダウンロード|音声をダウンロード|すべての形式|サムネイルをダウンロード|ダウンロード|超高速|安全|多彩な形式|誰でも無料|対応サイト|個人利用に限ります。著作権と各プラットフォームの規約を守ってください。|共有|ダウンローダー|{n}の動画を1080p・2K・4K画質でダウンロード。無料。すべてのデバイス対応。',
ko:'홈|블로그|링크를 붙여넣고 파일을 받으세요|1080p - 2K - 4K 해상도로 영상 다운로드. 무료. 모든 기기.|여기에 링크 붙여넣기|다운로드|다른 영상 다운로드|빠른 다운로드|영상 다운로드|오디오 다운로드|모든 형식|썸네일 다운로드|다운로드|초고속|안전|다양한 형식|누구나 무료|지원 사이트|개인 용도로만 사용하세요. 저작권과 각 플랫폼의 약관을 지켜 주세요.|공유|다운로더|{n} 영상을 1080p - 2K - 4K 해상도로 다운로드. 무료. 모든 기기.',
zh:'首页|博客|粘贴链接，获取文件|下载 1080p - 2K - 4K 高清视频。免费。支持所有设备。|在此粘贴链接|下载|下载其他视频|快速下载|下载视频|下载音频|所有格式|下载缩略图|下载|极速|安全|多种格式|人人免费|支持的网站|仅供个人使用。请尊重版权及原平台条款。|分享|下载器|下载 {n} 视频，支持 1080p - 2K - 4K。免费。支持所有设备。'};
const T={};for(const l in D)T[l]=Object.fromEntries(D[l].split('|').map((v,i)=>[K[i],v]));

const FAQ={
en:{h:'Frequently Asked Questions',q:[
['Why use NEEDONE Downloader?','It is built to be fast and simple: paste a link, choose a quality, and the file is fetched using many connections at once. There is nothing to install and no account to create.'],
['How do I download on a computer?','Open the site, paste the video link, press Download, then pick Quick download or a specific quality from the list. The file saves to your Downloads folder.'],
['How do I download on Android?','Open the site in Chrome, paste the link and choose a quality. The file goes to your Downloads folder, and you can open it from the Files app or your gallery.'],
['How do I download on iPhone (iOS)?','Use Safari. Paste the link, choose a quality, and tap Download. The file is saved in the Files app under Downloads.'],
['How do I download 1080p, 2K or 4K videos?','The result page lists every available quality with its file size. Pick 1080p, 1440p (2K) or 2160p (4K) if the video offers it. Higher qualities are bigger files, so they take longer on slow internet.'],
['Can I download only the audio?','Yes. Use Download audio for M4A, or choose MP3 in the formats list.'],
['Can I save the thumbnail?','Yes. Press Download thumbnail on the result page to save the cover image.'],
['Can I download from Google Drive?','Yes. Paste the file link. Files shared with “Anyone with the link” download directly. For a private file, sign in with a Google account that has access when asked. Folders are not supported.'],
['Does NEEDONE store my downloads?','Files stay on the server for 20 minutes so your download can finish, then they are deleted automatically.'],
['Which sites are supported?','TikTok, Facebook, Instagram, X, Pinterest, Reddit, Vimeo and many resource sites, plus YouTube thumbnails (YouTube video download is temporarily unavailable). See the Supported sites list on this page.']]},
bn:{h:'সাধারণ প্রশ্নোত্তর',q:[
['কেন NEEDONE Downloader ব্যবহার করবেন?','এটা দ্রুত আর সহজ: লিংক পেস্ট করুন, কোয়ালিটি বেছে নিন, আর ফাইল একসাথে অনেকগুলো কানেকশনে নামানো হয়। কিছু ইনস্টল করতে হয় না, অ্যাকাউন্টও লাগে না।'],
['কম্পিউটারে কীভাবে ডাউনলোড করব?','সাইটে গিয়ে ভিডিওর লিংক পেস্ট করুন, Download চাপুন, তারপর Quick download অথবা লিস্ট থেকে পছন্দের কোয়ালিটি বেছে নিন। ফাইলটা আপনার Downloads ফোল্ডারে সেভ হবে।'],
['অ্যান্ড্রয়েডে কীভাবে ডাউনলোড করব?','Chrome-এ সাইটটা খুলে লিংক পেস্ট করুন আর কোয়ালিটি বেছে নিন। ফাইল Downloads ফোল্ডারে যাবে, সেখান থেকে ফাইলস অ্যাপ বা গ্যালারিতে খুলতে পারবেন।'],
['আইফোনে (iOS) কীভাবে ডাউনলোড করব?','Safari ব্যবহার করুন। লিংক পেস্ট করে কোয়ালিটি বেছে Download চাপুন। ফাইল Files অ্যাপের Downloads-এ সেভ হবে।'],
['1080p, 2K বা 4K ভিডিও কীভাবে নামাব?','রেজাল্ট পেজে ভিডিওর সব কোয়ালিটি ফাইলের সাইজসহ দেখানো থাকে। ভিডিওতে থাকলে 1080p, 1440p (2K) বা 2160p (4K) বেছে নিন। বেশি কোয়ালিটির ফাইল বড় হয়, তাই ধীর ইন্টারনেটে বেশি সময় লাগে।'],
['শুধু অডিও নামানো যাবে?','হ্যাঁ। Download audio চাপলে M4A পাবেন, আর ফরম্যাট লিস্ট থেকে MP3-ও নিতে পারেন।'],
['থাম্বনেইল সেভ করা যাবে?','হ্যাঁ। রেজাল্ট পেজে Download thumbnail চাপলে কভার ছবিটা সেভ হবে।'],
['Google Drive থেকে ডাউনলোড করা যায়?','হ্যাঁ। ফাইলের লিংক পেস্ট করুন। “Anyone with the link” শেয়ার করা ফাইল সরাসরি নামে। প্রাইভেট ফাইলের জন্য, চাইলে, অ্যাক্সেস আছে এমন Google অ্যাকাউন্ট দিয়ে সাইন ইন করুন। ফোল্ডার সাপোর্ট করে না।'],
['আমার ডাউনলোড কি সার্ভারে জমা থাকে?','ডাউনলোড শেষ করার জন্য ফাইল সার্ভারে ২০ মিনিট থাকে, তারপর নিজে থেকেই মুছে যায়।'],
['কোন কোন সাইট সাপোর্ট করে?','TikTok, Facebook, Instagram, X, Pinterest, Reddit, Vimeo আর অনেক রিসোর্স সাইট, সাথে YouTube থাম্বনেইল (YouTube ভিডিও ডাউনলোড আপাতত বন্ধ)। এই পেজের Supported sites লিস্ট দেখুন।']]}};

const SV={link:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',clip:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg>',cloud:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="8 17 12 21 16 17"/><line x1="12" y1="12" x2="12" y2="21"/><path d="M20.88 18.09A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.29"/></svg>'};
const HT={en:{h:'How to Download',s:'Download any video in just three simple steps',st:[['Copy the URL','Copy the video link from the website you want to download from.'],['Paste & Download','Paste the link into the box at the top and press the Download button.'],['Choose Quality','Pick the format and quality you want, then save the file to your device.']]},
bn:{h:'কীভাবে ডাউনলোড করবেন',s:'মাত্র তিনটা সহজ ধাপে যেকোনো ভিডিও ডাউনলোড করুন',st:[['লিংক কপি করুন','যে সাইট থেকে নামাতে চান সেখান থেকে ভিডিওর লিংক কপি করুন।'],['পেস্ট করে ডাউনলোড চাপুন','উপরের বক্সে লিংক পেস্ট করে Download বাটনে চাপুন।'],['কোয়ালিটি বেছে নিন','পছন্দের ফরম্যাট আর কোয়ালিটি বেছে ফাইলটা ডিভাইসে সেভ করুন।']]}};
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.2}):null;
const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
let lang=window.__LANG||ls.get('lang')||(navigator.language||'en').slice(0,2);if(!L[lang])lang='en';
const t=k=>(T[lang]||T.en)[k];
const api=(p,b)=>fetch(p,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||'Something went wrong');e.code=j.code;e.signin=j.canSignIn;throw e}return j});
const flag=c=>`<img class="flag" src="https://flagcdn.com/w40/${c}.png" alt="" width="22" height="16">`;
const mb=b=>!b?'':b>1e9?(b/1e9).toFixed(2)+' GB':Math.max(1,b/1e6).toFixed(1)+' MB';
const dur=s=>s?(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s%3600/60)).padStart(s>=3600?2:1,'0')+':'+String(Math.floor(s%60)).padStart(2,'0'):'';
const BN={INVALID_LINK:'এটা সঠিক Google Drive ফাইলের লিংক মনে হচ্ছে না।',FOLDER:'ফোল্ডার ডাউনলোড করা যায় না। ভেতরের একটা ফাইল খুলে তার লিংক দিন।',NATIVE_DOC:'এটা Google Docs/Sheets/Slides ফাইল, মিডিয়া ফাইল না।',PRIVATE:'ফাইলটা প্রাইভেট বা সীমাবদ্ধ। যে Google অ্যাকাউন্টের অ্যাক্সেস আছে সেটা দিয়ে সাইন ইন করুন।',NO_ACCESS:'এই Google অ্যাকাউন্টে ফাইলটা খোলার অনুমতি নেই। ফাইলের মালিকের কাছে অ্যাক্সেস চান।',DOWNLOAD_DISABLED:'ফাইলের মালিক এই ফাইলের ডাউনলোড বন্ধ করে রেখেছেন।',NOT_FOUND:'ফাইল পাওয়া যায়নি। ফাইলটা মুছে ফেলা হয়েছে বা লিংক ভুল।',RATE_LIMIT:'Google এখন এই ফাইলের ডাউনলোড সীমিত করে রেখেছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',AUTH_EXPIRED:'Google সাইন-ইনের মেয়াদ শেষ। আবার সাইন ইন করুন।',NETWORK:'Google Drive-এ পৌঁছানো যাচ্ছে না। আবার চেষ্টা করুন।'};
const errText=e=>(lang==='bn'&&BN[e.code])||e.message;
const showErr=(el,e,v)=>{el.innerHTML=esc(errText(e))+(e.signin?' <a class="signin" href="/auth/google" id="sgn">Sign in with Google</a>':'');const a=el.querySelector('#sgn');if(a)a.onclick=()=>{try{sessionStorage.setItem('pend',v||'')}catch{}}};
window.ficon=i=>{i.outerHTML='<div class="fileico">📄</div>'};
const validUrl=v=>/^https?:\/\/\S+\.\S+/.test(v);
let SITES=[],curSite=window.__SITE||null,interim=false,lastResult=null,pre=null;

// ---- browser extension fallback ----
// When the server IP is blocked (Instagram/YouTube), the NEEDONE Downloader
// extension extracts through the visitor's own browser; downloads still
// happen on this website. After Chrome Web Store publishing, update these
// two constants with the store-assigned ID and listing URL.
const EXTENSION_ID='oclfgnkcbmoelejefbnmnmfkobinlfib';
const EXTENSION_STORE_URL='https://chromewebstore.google.com/detail/needone-downloader/oclfgnkcbmoelejefbnmnmfkobinlfib';
let extReady=false;
const extMsg=(m,ms=15000)=>new Promise(res=>{
  try{
    if(!window.chrome||!chrome.runtime||!chrome.runtime.sendMessage)return res(null);
    let done=false;const to=setTimeout(()=>{if(!done){done=true;res(null)}},ms);
    chrome.runtime.sendMessage(EXTENSION_ID,m,r=>{if(done)return;done=true;clearTimeout(to);void chrome.runtime.lastError;res(r||null)});
  }catch{res(null)}
});
const pingExt=async()=>{const r=await extMsg({type:'ping'},2500);extReady=!!(r&&r.ok);return extReady};
const isBlocked=e=>/blocked|private or needs a login|couldn't read this link/i.test((e&&e.message)||'');
function extPanel(v){
  const bn=lang==='bn';let p=$('#extpanel');
  if(!p){p=document.createElement('div');p.id='extpanel';$('#msg').after(p)}
  p.innerHTML=`<div class="extbox"><b>🧩 ${bn?'একবার extension যোগ করলেই ডাউনলোড চলবে':'Add the free extension once, then download here'}</b>
  <p>${bn?'এই প্ল্যাটফর্ম আমাদের সার্ভারকে ব্লক করেছে। ছোট্ট NEEDONE Downloader extension-টা একবার যোগ করলে ডাউনলোড এই ওয়েবসাইট থেকেই হবে — আপনার নিজের ব্রাউজার দিয়ে।':'This platform blocked our server. Add the small NEEDONE Downloader extension once and downloads will work right here on this website, through your own browser.'}</p>
  <div class="extbtns"><a class="extadd" href="${EXTENSION_STORE_URL}" target="_blank" rel="noopener">${bn?'Extension যোগ করুন (2 click)':'Add extension (2 clicks)'}</a>
  <button class="extretry" id="extRetry">${bn?'যোগ করেছি — আবার চেষ্টা করুন':'I added it — try again'}</button></div></div>`;
  $('#extRetry').onclick=async()=>{
    const b=$('#extRetry');b.disabled=true;b.textContent=bn?'খুঁজছি…':'Checking…';
    if(await pingExt()){p.innerHTML='';extExtract(v)}
    else{b.disabled=false;b.textContent=bn?'এখনো পাওয়া যাচ্ছে না — যোগ করে আবার চাপুন':'Not found yet — add it, then press again'}
  };
}
const ytIdOf=v=>(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/.exec(v||'')||[])[1]||'';
async function extExtract(v,pv){
  $('#home').hidden=true;$('#result').hidden=false;skeleton();scrollTo(0,0);
  const r=await extMsg({type:'extract',url:v},30000);
  if(r&&r.ok&&r.formats&&r.formats.length){renderExtResult(r,v);return}
  const err=(r&&r.error)||(lang==='bn'?'Extension দিয়ে এই ভিডিওটা আনা গেল না। আবার চেষ্টা করুন।':'The extension could not fetch this video. Please try again.');
  const yid=ytIdOf(v);
  if(yid){
    const img=n=>`https://i.ytimg.com/vi/${yid}/${n}.jpg`;
    renderYtThumb({kind:'youtube-thumb',site:'YouTube',title:(pv&&pv.title)||'',thumbUrl:img('hqdefault'),
      thumbs:[['Max quality (1280×720)','maxresdefault'],['HD (640×480)','sddefault'],['High (480×360)','hqdefault'],['Medium (320×180)','mqdefault']].map(([label,n])=>({label,url:img(n)}))},v,err);
    return;
  }
  $('#result').hidden=true;$('#home').hidden=false;
  $('#msg').textContent=err;
}
function renderExtResult(r,v){
  const bn=lang==='bn';
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a>
  <div class="card vid"><div class="th"><img referrerpolicy="no-referrer" src="${esc(r.thumbnail||'')}" alt=""></div>
  <div><span class="badge">EXTENSION</span><h2 class="ttl">${esc(r.title||'')}</h2><div class="share">${shareHtml()}</div></div></div>
  <div class="card"><b>⚡ ${t('quick')}</b><div id="fmts">${r.formats.map((f,i)=>`<div class="frow"><div><b>${esc(f.label)}</b><small>${esc((f.ext||'mp4').toUpperCase())}</small></div><button class="dlb" data-ext="${i}"><span class="bt">${t('save')}</span></button></div>`).join('')}</div>
  <p class="msg" style="color:var(--mute)">${bn?'ডাউনলোড আপনার ব্রাউজার দিয়ে হচ্ছে, এই ওয়েবসাইট থেকেই।':'Downloading through your browser, right here on this website.'}</p></div>
  <div data-ad="result_mid"></div><div id="rmsg" class="msg" role="alert"></div>`;
  bindBack();fillAds($('#result'));
  $('#result').onclick=async e=>{
    const b=e.target.closest('[data-ext]');
    if(b){const f=r.formats[Number(b.dataset.ext)];
      if(f.hls)return dlJob(b,'/api/hls',{url:f.url,quality:String(f.h||'1080'),title:r.title||'needone-download',referer:f.referer||r.referer||''},v);
      const bt=b.querySelector('.bt'),orig=bt.innerHTML;bt.textContent='…';
      const d=await extMsg({type:'download',url:f.url,filename:r.title||'needone-download',ext:f.ext||'mp4'},15000);
      if(d&&d.ok)bt.textContent='✓';else{window.open(f.url,'_blank','noopener');bt.innerHTML=orig}
      setTimeout(()=>{bt.innerHTML=orig},3000);return}
    const s=e.target.closest('[data-u]');if(s)return window.open(s.dataset.u,'_blank','noopener');
    if(e.target.closest('[data-copy]'))navigator.clipboard.writeText(location.origin).catch(()=>{});
  };
}
function ytExtBox(v){
  const el=$('#ytext');if(!el)return;const bn=lang==='bn';
  if(extReady){
    el.innerHTML=`<div class="card"><b>🧩 ${bn?'Extension দিয়ে ভিডিও ডাউনলোড':'Download the video with the extension'}</b>
    <p class="msg" style="color:var(--mute)">${bn?'আপনার নিজের ব্রাউজার দিয়ে সরাসরি ভিডিও নামানোর চেষ্টা হবে।':'Tries to fetch the video through your own browser.'}</p>
    <button class="extadd" id="ytExtGo">${t('qv')}</button></div>`;
    $('#ytExtGo').onclick=()=>extExtract(v);
  }else{
    el.innerHTML=`<div class="card"><b>🧩 ${bn?'ভিডিও ডাউনলোড করতে extension যোগ করুন':'Add the extension to download the video'}</b>
    <p class="msg" style="color:var(--mute)">${bn?'একবার যোগ করলেই এই ওয়েবসাইট থেকে ভিডিও ডাউনলোডের চেষ্টা করা যাবে।':'Add it once and video download will be tried right here on this website.'}</p>
    <div class="extbtns"><a class="extadd" href="${EXTENSION_STORE_URL}" target="_blank" rel="noopener">${bn?'Extension যোগ করুন (2 click)':'Add extension (2 clicks)'}</a>
    <button class="extretry" id="ytExtRetry">${bn?'যোগ করেছি — আবার চেষ্টা করুন':'I added it — try again'}</button></div></div>`;
    $('#ytExtRetry').onclick=async()=>{if(await pingExt())extExtract(v);else ytExtBox(v)};
  }
}

// ---- ads (configure in ads-config.js) ----
const A=window.ADS||{};let adLoaded=false;
function adHtml(n){
  if(A.custom&&A.custom[n])return `<div class="ad"><small>Advertisement</small><iframe sandbox="allow-scripts allow-popups allow-same-origin" srcdoc="${esc(A.custom[n])}" loading="lazy" title="ad"></iframe></div>`;
  if(A.adsenseClient&&A.slots&&A.slots[n]){
    if(!adLoaded){adLoaded=true;const s=document.createElement('script');s.async=true;s.crossOrigin='anonymous';s.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+A.adsenseClient;document.head.appendChild(s)}
    return `<div class="ad"><small>Advertisement</small><ins class="adsbygoogle" style="display:block" data-ad-client="${A.adsenseClient}" data-ad-slot="${A.slots[n]}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>`}
  return '';
}
function fillAds(root=document){root.querySelectorAll('[data-ad]').forEach(e=>{if(e.dataset.f)return;e.dataset.f=1;e.innerHTML=adHtml(e.dataset.ad);e.querySelectorAll('.adsbygoogle').forEach(()=>{try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch{}})})}

function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir=(lang==='ar'||lang==='ur')?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
  const lb=$('#lb');if(lb)lb.innerHTML=flag(L[lang][0])+'<span>'+lang.toUpperCase()+'</span>▾';
  document.querySelectorAll('#lm button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));
  const f=$('#feats');if(f)f.innerHTML=[['⚡','fast'],['🔒','safe'],['🎬','fmts'],['♾️','free']].map(([i,k])=>`<div class="feat"><i>${i}</i>${t(k)}</div>`).join('');
  const hw=$('#how');if(hw){const H=HT[lang]||HT.en,ic=['link','clip','cloud'];hw.innerHTML=`<h2 class="c">${H.h}</h2><p class="how-s">${H.s}</p><div class="how">${H.st.map(([a,b],i)=>`<div class="step" style="--d:${i*130}ms"><div class="num">${i+1}</div><h3>${SV[ic[i]]}${a}</h3><p>${b}</p></div>`).join('')}</div>`;hw.querySelectorAll('.step').forEach(e=>io?io.observe(e):e.classList.add('in'))}
  const q=$('#faq');if(q){const F=FAQ[lang]||FAQ.en;q.innerHTML=`<h2>${F.h}</h2>`+F.q.map(([a,b])=>`<details class="faq"><summary>${a}</summary><p>${b}</p></details>`).join('')}
  setSite(curSite);if(lastResult)renderResult(lastResult.j,lastResult.v);
}
function shell(){
  $('#hdr').innerHTML=`<header class="top"><div class="wrap bar"><a class="brand" href="/"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style="border-radius:11px;flex:0 0 auto"><rect width="40" height="40" rx="11" fill="#9dff14"/><path d="M20 9v14m0 0-6-6m6 6 6-6M11 29h18" stroke="#06210a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>NEEDONE Downloader</a><nav><a href="/" data-i="home"></a><a href="/blog" data-i="blog"></a><a href="https://needonetools.com" target="_blank" rel="noopener" class="store-link">🛍️ NeedOne Store ↗</a>
  <div class="lang"><button id="lb" class="chip" aria-haspopup="true"></button><div id="lm" class="menu" hidden>${Object.entries(L).map(([c,[f,n]])=>`<button data-l="${c}">${flag(f)}<span>${n}</span><em>${c.toUpperCase()}</em></button>`).join('')}</div></div>
  <button id="gb" class="chip" hidden></button><button id="th" class="chip" aria-label="Theme"></button></nav></div></header>`;
  if(!$('#ftr').children.length)$('#ftr').innerHTML=`<footer><div class="wrap"><div class="brand"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style="border-radius:11px;flex:0 0 auto"><rect width="40" height="40" rx="11" fill="#9dff14"/><path d="M20 9v14m0 0-6-6m6 6 6-6M11 29h18" stroke="#06210a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>NEEDONE Downloader</div><p>© NEEDONE</p></div></footer>`;
  const setT=x=>{document.documentElement.dataset.theme=x;$('#th').textContent=x==='dark'?'☾':'☀';ls.set('theme',x)};
  setT(ls.get('theme')||'light');$('#th').onclick=()=>{setT(document.documentElement.dataset.theme==='dark'?'light':'dark');themeChanged()};
  fetch('/api/auth/status').then(r=>r.json()).then(a=>{if(a.signedIn){const g=$('#gb');g.hidden=false;g.textContent='G ✓';g.title=(a.email||'Google')+' (sign out)';g.onclick=()=>fetch('/auth/logout',{method:'POST'}).then(()=>location.reload())}}).catch(()=>{});
  document.addEventListener('click',e=>{if(e.target.closest('[data-support]'))openSupport()});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')document.querySelector('.modal')?.remove()});
  $('#lb').onclick=e=>{e.stopPropagation();$('#lm').hidden=!$('#lm').hidden};
  document.addEventListener('click',()=>{$('#lm').hidden=true});
  $('#lm').onclick=e=>{const b=e.target.closest('button');if(b){lang=b.dataset.l;ls.set('lang',lang);applyLang()}};
}

function presence(){
  const send=u=>fetch(u,{method:'POST',keepalive:true}).catch(()=>{});
  send('/api/hit');setInterval(()=>{if(document.visibilityState==='visible')send('/api/ping')},30000);
}
function openSupport(){
  const S=window.__SUPPORT||{},bn=lang==='bn';
  const rows=[[bn?'ওয়েবসাইট':'Website',bn?'স্টোর দেখুন':'Visit Store',S.website||'https://needonetools.com'],[bn?'মালিক':'Owner',S.owner,''],[bn?'ফেসবুক প্রোফাইল':'Facebook Profile',bn?'প্রোফাইল দেখুন':'Visit Profile',S.facebook],[`WhatsApp (${S.whatsappNumber})`,bn?'মেসেজ করুন':'Message on WhatsApp',S.whatsapp],[bn?'WhatsApp কমিউনিটি':'WhatsApp Community',bn?'জয়েন করুন':'Join Community',S.community],[bn?'টেলিগ্রাম · ফ্রি রিসোর্স':'Telegram · Free Resources',bn?'টেলিগ্রাম খুলুন':'Open Telegram',S.telegram],['Email',bn?'ইমেইল পাঠান':'Send Email','mailto:'+S.email]];
  const m=document.createElement('div');m.className='modal';
  m.innerHTML=`<div class="mbox" role="dialog" aria-modal="true"><button class="mx" aria-label="Close">×</button><svg width="64" height="64" viewBox="0 0 40 40" aria-hidden="true" class="mlogo" style="border-radius:11px;flex:0 0 auto"><rect width="40" height="40" rx="11" fill="#9dff14"/><path d="M20 9v14m0 0-6-6m6 6 6-6M11 29h18" stroke="#06210a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><h3>NEEDONE <span>Downloader</span></h3><div class="mstats"><div><b id="stLive">…</b><span><i class="dot"></i>${bn?'এখন লাইভ':'Live now'}</span></div><div><b id="stVis">…</b><span id="stLbl">${bn?'ভিজিটর':'Visitors'}</span></div></div>${rows.map(([a,b,h])=>`<div class="mrow"><span>${esc(a)}</span>${h?`<a href="${esc(h)}" target="_blank" rel="noopener">${esc(b)}</a>`:`<b>${esc(b)}</b>`}</div>`).join('')}</div>`;
  const nf=new Intl.NumberFormat(bn?'bn-BD':'en-US');
  const load=()=>fetch('/api/stats').then(r=>r.json()).then(s=>{if(!m.isConnected)return;m.querySelector('#stLive').textContent=nf.format(s.live);m.querySelector('#stVis').textContent=nf.format(s.visitors);m.querySelector('#stLbl').textContent=bn?`ভিজিটর · শেষ ${nf.format(s.hours)} ঘণ্টা`:`Visitors · last ${s.hours} h`}).catch(()=>{});
  load();const iv=setInterval(()=>{if(m.isConnected)load();else clearInterval(iv)},15000);
  m.onclick=e=>{if(e.target===m||e.target.closest('.mx'))m.remove()};document.body.appendChild(m);
}
// ---- platform logos ----
const isLight=()=>document.documentElement.dataset.theme==='light',XC=()=>isLight()?'111111':'ffffff';
const LIGHTC={'25F4EE':'111111','9AA0A6':'4B5563','FFFFFF':'111111'};   // dark-friendly logo colors on the light theme
const ico=(s,n=20)=>`<img src="https://cdn.simpleicons.org/${s.icon}/${isLight()&&LIGHTC[s.color]||s.color}" width="${n}" height="${n}" alt="" onerror="this.onerror=null;this.src='https://www.google.com/s2/favicons?domain=${s.hosts[0]}&sz=64'">`;
function setSite(id){
  if(id&&!SITES.length)return;   // keep the server-rendered heading until the site list arrives
  curSite=id;const s=SITES.find(x=>x.id===id),p=$('#plat'),h=$('#h1'),sb=$('#sub');if(!p)return;
  if(!s){p.hidden=true;h.textContent=t('h1');sb.textContent=t('sub');return}
  p.hidden=false;p.innerHTML=ico(s,34)+'<span>'+s.hosts.join('  ·  ')+'</span>';
  h.textContent=s.name+' '+t('dlr');sb.textContent=t('subp').replace('{n}',s.name);
}
const route=()=>{const id=window.__SITE||location.hash.slice(1);setSite(SITES.some(s=>s.id===id)?id:null)};

// ---- home ----
const renderSites=()=>{const el=$('#sites');if(el)el.innerHTML=SITES.map(s=>`<a class="site" href="${location.pathname.startsWith('/bn')?'/bn':''}/${s.slug}">${ico(s)}${esc(s.name)}</a>`).join('')};
function themeChanged(){renderSites();setSite(curSite);if(lastResult&&!interim)renderResult(lastResult.j,lastResult.v)}
function home(){
  const url=$('#url'),msg=$('#msg'),go=$('#go');let timer;
  pingExt();
  fetch('/api/sites').then(r=>r.json()).then(j=>{SITES=j.sites;
    renderSites();route()}).catch(()=>{});
  window.addEventListener('hashchange',()=>{route();scrollTo({top:0,behavior:'smooth'});url.focus()});
  // start reading the link while the person is still on the home page, so the next page opens instantly
  const prefetch=()=>{const v=url.value.trim();if(!validUrl(v)||(pre&&pre.v===v))return;pre={v,p:api('/api/info',{url:v}),pv:api('/api/preview?url='+encodeURIComponent(v)).catch(()=>null)};pre.p.catch(()=>{})};
  url.addEventListener('input',()=>{const p=$('#extpanel');if(p)p.innerHTML='';clearTimeout(timer);timer=setTimeout(prefetch,300)});
  $('#pasteBtn').onclick=async()=>{try{url.value=(await navigator.clipboard.readText()).trim();url.focus();prefetch()}catch{msg.textContent='Allow clipboard access, or press Ctrl+V.'}};
  url.addEventListener('keydown',e=>{if(e.key==='Enter')start()});
  go.onclick=start;
  if(location.search.includes('auth_error'))msg.textContent='Google sign-in failed. Please try again.';
  try{const pend=sessionStorage.getItem('pend');if(pend&&location.search.includes('signed')){sessionStorage.removeItem('pend');url.value=pend;setTimeout(start,60)}}catch{}
  async function start(){
    const v=url.value.trim();msg.textContent='';
    if(!validUrl(v)){msg.textContent=v?'Paste a valid link':'';url.focus();return}
    go.classList.add('busy');$('#home').hidden=true;$('#result').hidden=false;skeleton();scrollTo(0,0);lastResult=null;
    const P=(pre&&pre.v===v)?pre:{v,p:api('/api/info',{url:v}),pv:api('/api/preview?url='+encodeURIComponent(v)).catch(()=>null)};
    let done=false,pvData=null;P.p.then(()=>{done=true},()=>{done=true});
    P.pv.then(pv=>{if(pv){pvData=pv;if(pv.title&&!done&&!/youtube/i.test(pv.site||''))renderInterim(pv,v)}});   // YouTube is thumbnail-only for now: no interim download buttons
    try{const j=await P.p;lastResult={j,v};finishResult(j,v)}
    catch(e){pre=null;interim=false;$('#result').hidden=true;$('#home').hidden=false;
      if(isBlocked(e)){
        if(extReady||await pingExt()){msg.textContent='';extExtract(v,pvData)}
        else{showErr(msg,e,v);extPanel(v)}
      }else showErr(msg,e,v)}
    go.classList.remove('busy');
  }
}
function renderInterim(pv,v){
  interim=true;
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a>
  <div class="card vid"><div class="th"><img referrerpolicy="no-referrer" src="${esc(pv.thumbnail||'')}" alt=""></div><div><span class="badge">${esc((pv.site||'').toUpperCase())}</span><h2 class="ttl">${esc(pv.title)}</h2><div class="share">${shareHtml()}</div></div></div>
  <div class="card"><b>⚡ ${t('quick')}</b><div class="q"><button class="dlb qb" data-q="1080"><span class="bt">${t('qv')}<small>MP4</small></span></button><button class="dlb qb a" data-q="m4a"><span class="bt">${t('qa')}<small>M4A</small></span></button></div></div>
  <div data-ad="result_mid"></div><h2 style="margin-top:26px">${t('all')}</h2><div class="card" id="fmts"><div class="sk" style="height:46px;margin:8px 0"></div><div class="sk" style="height:46px;margin:8px 0"></div><div class="sk" style="height:46px;margin:8px 0"></div></div><div id="rmsg" class="msg" role="alert"></div>`;
  bindBack();fillAds($('#result'));wire({},v);const t0=Date.now(),iv=setInterval(()=>{const f=$('#fmts');if(!f||!f.querySelector('.sk'))return clearInterval(iv);const s=Math.round((Date.now()-t0)/1000);if(s>=8)f.insertAdjacentHTML('beforeend','<p class="msg">'+s+'s…</p>')},4000);
}
function finishResult(j,v){
  if(interim&&$('#fmts')&&document.querySelector('#result .dlb[data-busy]')){updateResult(j)}   // a download is already running: don't redraw the page under it
  else renderResult(j,v);
  interim=false;
}
function updateResult(j){
  const q=(j.videos||[]).find(x=>x.h<=1080)||(j.videos||[]).slice(-1)[0];
  const qv=document.querySelector('#result .qb[data-q="1080"] small');if(qv&&q)qv.textContent=q.h+'P · MP4'+(q.size?' · '+mb(q.size):'');
  const qa=document.querySelector('#result .qb[data-q="m4a"] small');if(qa)qa.textContent='M4A'+(j.audio.size?' · '+mb(j.audio.size):'');
  $('#fmts').innerHTML=fmtRows(j);
  if(j.thumbnail&&!$('#thb')){const b=document.createElement('button');b.className='ghost';b.id='thb';b.textContent=t('thumb');document.querySelector('#result .share').after(b)}
}
const fmtRows=j=>j.videos.map(x=>row(x.h+'p','MP4'+(x.size?' · '+mb(x.size):''),x.h)).join('')+row('MP3','Audio','mp3')+row('M4A','Audio'+(j.audio.size?' · '+mb(j.audio.size):''),'m4a');
const bindBack=()=>{$('#back').onclick=e=>{e.preventDefault();lastResult=null;$('#result').hidden=true;$('#home').hidden=false;$('#url').value='';scrollTo(0,0)}};
function skeleton(){
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a><div class="card vid"><div class="th sk" style="aspect-ratio:16/9"></div><div style="flex:1"><div class="sk" style="height:20px;width:80px"></div><div class="sk" style="height:26px;margin:14px 0"></div><div class="sk" style="height:26px;width:60%"></div></div></div><div class="card"><div class="sk" style="height:64px"></div></div>`;bindBack();
}

// ---- result page ----
function renderResult(j,v){
  if(j.kind==='file')return renderFile(j,v);
  if(j.kind==='youtube-thumb')return renderYtThumb(j,v);
  const q=j.videos.find(x=>x.h<=1080)||j.videos[j.videos.length-1],site=(j.site||'').toUpperCase(),su=encodeURIComponent(location.origin);
  const sh=[['facebook','1877F2','https://www.facebook.com/sharer/sharer.php?u='+su],['x',XC(),'https://twitter.com/intent/tweet?url='+su],['whatsapp','25D366','https://wa.me/?text='+su],['telegram','26A5E4','https://t.me/share/url?url='+su]];
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a>
  <div class="card vid"><div class="th"><img referrerpolicy="no-referrer" src="${j.thumbnail?'/api/thumb?url='+encodeURIComponent(v):''}" alt=""><span>${dur(j.duration)}</span></div>
  <div><span class="badge">${esc(site)}</span><h2 class="ttl">${esc(j.title||'')}</h2>
  <div class="share">${t('share')} ${sh.map(([n,c,u])=>`<button data-u="${u}" aria-label="${n}"><img src="https://cdn.simpleicons.org/${n}/${c}" alt=""></button>`).join('')}<button data-copy aria-label="Copy link">🔗</button></div>
  ${j.thumbnail?`<button class="ghost" id="thb">${t('thumb')}</button>`:''}</div></div>
  <div class="card"><b>⚡ ${t('quick')}</b><div class="q">
   ${q?`<button class="dlb qb" data-q="1080"><span class="bt">${t('qv')}<small>${q.h}P · MP4${q.size?' · '+mb(q.size):''}</small></span></button>`:''}
   <button class="dlb qb a" data-q="m4a"><span class="bt">${t('qa')}<small>M4A${j.audio.size?' · '+mb(j.audio.size):''}</small></span></button></div></div>
  <div data-ad="result_mid"></div>
  <h2 style="margin-top:26px">${t('all')}</h2><div class="card" id="fmts">${fmtRows(j)}</div><div id="rmsg" class="msg" role="alert"></div>`;
  bindBack();fillAds($('#result'));
  wire(j,v);
}
const shareHtml=()=>{const su=encodeURIComponent(location.origin);return t('share')+' '+[['facebook','1877F2','https://www.facebook.com/sharer/sharer.php?u='+su],['x',XC(),'https://twitter.com/intent/tweet?url='+su],['whatsapp','25D366','https://wa.me/?text='+su],['telegram','26A5E4','https://t.me/share/url?url='+su]].map(([n,c,u])=>`<button data-u="${u}" aria-label="${n}"><img src="https://cdn.simpleicons.org/${n}/${c}" alt=""></button>`).join('')+'<button data-copy aria-label="Copy link">🔗</button>'};
function wire(j,v){
  $('#result').onclick=e=>{
    const d=e.target.closest('.dlb');if(d)return d.dataset.file?dlFile(d,j,v,d.dataset.file==='1'?j.id:d.dataset.file):dl(d,d.dataset.q,v);
    const s=e.target.closest('[data-u]');if(s)return window.open(s.dataset.u,'_blank','noopener');
    if(e.target.closest('[data-copy]'))navigator.clipboard.writeText(location.origin).catch(()=>{});
    if(e.target.closest('#thb'))thumb(v);
  };
}
function renderFile(j,v){
  const list=j.assets&&j.assets.length>1?`<h2 style="margin-top:26px">${t('all')}</h2><div class="card" id="fmts">${j.assets.map(x=>`<div class="frow"><div><b>${esc(x.name)}</b><small>${x.size?mb(x.size):'Original file'}</small></div><button class="dlb" data-file="${esc(x.id)}"><span class="bt">${t('save')}</span></button></div>`).join('')}</div>`:'';
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a>
  <div class="card vid"><div class="th"><img src="${esc(j.thumbnail)}" alt="" onerror="ficon(this)"></div>
  <div><span class="badge">${esc((j.site||'GOOGLE DRIVE').toUpperCase())}</span><h2 class="ttl">${esc(j.title||'')}</h2><div class="meta">${[j.mime,mb(j.size)].filter(Boolean).map(esc).join(' · ')}</div><div class="share">${shareHtml()}</div></div></div>
  <div class="card"><b>⚡ ${t('quick')}</b><div class="q one"><button class="dlb qb" data-file="1"><span class="bt">${t('save')}<small>${j.size?mb(j.size):'Original file'}</small></span></button></div></div>
  <div data-ad="result_mid"></div>${list}<div id="rmsg" class="msg" role="alert"></div>`;
  bindBack();fillAds($('#result'));wire(j,v);
}
async function dlFile(btn,j,v,assetId){
  if(btn.dataset.busy)return;btn.dataset.busy=1;btn.classList.add('busy');
  const bt=btn.querySelector('.bt'),orig=bt.innerHTML,m=$('#rmsg');m.textContent='';
  try{if(j.shareId)await api('/api/info',{url:v});   // Drive: no re-check (it failed on large files); browser goes straight to Google
    const a=document.createElement('a');a.href=j.shareId?'/api/frameio/'+j.shareId+'/'+(assetId||j.id)+'/file':'/api/drive/'+j.id+'/file'+(j.rk?'?rk='+encodeURIComponent(j.rk):'');a.download='';document.body.appendChild(a);a.click();a.remove();bt.textContent='✓'}
  catch(e){showErr(m,e,v)}
  btn.classList.remove('busy');setTimeout(()=>{bt.innerHTML=orig;delete btn.dataset.busy},3000);
}
function renderYtThumb(j,v,errMsg){
  const bn=lang==='bn';
  const note=errMsg?esc(errMsg):(bn?'YouTube ভিডিও ডাউনলোড আপাতত বন্ধ আছে, শীঘ্রই ফিরবে ইনশাআল্লাহ। থাম্বনেইল এখনই নামাতে পারবেন।':'YouTube video download is temporarily unavailable and will return soon. Thumbnails still work.');
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a>
  <div class="card vid"><div class="th"><img referrerpolicy="no-referrer" src="${esc(j.thumbUrl)}" alt=""></div>
  <div><span class="badge">YOUTUBE</span><h2 class="ttl">${esc(j.title||'')}</h2><div class="share">${shareHtml()}</div></div></div>
  <div class="card"><b>🖼 ${bn?'থাম্বনেইল ডাউনলোড':'Thumbnail download'}</b>
  <p class="msg">${note}</p>
  <div id="fmts">${j.thumbs.map(x=>`<div class="frow"><div><b>${esc(x.label)}</b><small>JPG</small></div><button class="dlb" data-thumb="${esc(x.url.split('/').pop().replace('.jpg',''))}"><span class="bt">${t('save')}</span></button></div>`).join('')}</div></div>
  ${errMsg?'':'<div id="ytext"></div>'}
  <div data-ad="result_mid"></div><div id="rmsg" class="msg" role="alert"></div>`;
  bindBack();fillAds($('#result'));if(!errMsg){ytExtBox(v);pingExt().then(()=>ytExtBox(v));}
  $('#result').onclick=e=>{const b=e.target.closest('[data-thumb]');if(b)return thumbQ(v,b.dataset.thumb);
    const s=e.target.closest('[data-u]');if(s)return window.open(s.dataset.u,'_blank','noopener');
    if(e.target.closest('[data-copy]'))navigator.clipboard.writeText(location.origin).catch(()=>{})};
}
async function thumbQ(v,q){
  const m=$('#rmsg');try{const r=await fetch('/api/thumb?url='+encodeURIComponent(v)+'&q='+q);if(!r.ok)throw new Error(await r.text());
  const b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='youtube-thumbnail.jpg';a.click()}catch(e){m.textContent=e.message}
}
const row=(a,b,q)=>`<div class="frow"><div><b>${a}</b><small>${b}</small></div><button class="dlb" data-q="${q}"><span class="bt">${t('save')}</span></button></div>`;
async function thumb(v){
  const m=$('#rmsg');try{const r=await fetch('/api/thumb?url='+encodeURIComponent(v));if(!r.ok)throw new Error(await r.text());
  const b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='thumbnail.'+(b.type.split('/')[1]||'jpg').replace('jpeg','jpg');a.click()}catch(e){m.textContent=e.message}
}
async function dlJob(btn,endpoint,body,v){
  if(btn.dataset.busy)return;btn.dataset.busy=1;btn.classList.add('busy');
  const bt=btn.querySelector('.bt'),orig=bt.innerHTML,m=$('#rmsg');m.textContent='';
  const show=x=>{const sm=bt.querySelector('small');if(sm)sm.textContent=x;else bt.textContent=x};
  try{
    const {id}=await api(endpoint,body);
    for(;;){await sleep(700);const j=await api('/api/jobs/'+id);
      if(j.status==='running'){btn.classList.remove('busy');show(j.stage==='Finishing'?'…':(j.pct>0?Math.round(j.pct)+'%':mb(j.bytes)||'…')+(j.speed?' · '+j.speed:''));btn.style.setProperty('--p',j.pct+'%')}
      else if(j.status==='done'){btn.classList.remove('busy');btn.style.setProperty('--p','100%');show('✓');const a=document.createElement('a');a.href='/api/jobs/'+id+'/file';a.download='';document.body.appendChild(a);a.click();a.remove();break}
      else throw new Error(j.error)}
  }catch(e){showErr(m,e,v)}
  btn.classList.remove('busy');
  setTimeout(()=>{bt.innerHTML=orig;btn.style.setProperty('--p','0%');delete btn.dataset.busy},3000);
}
const dl=(btn,q,v)=>dlJob(btn,'/api/download',{url:v,quality:q},v);

shell();presence();if($('#home'))home();applyLang();fillAds();
