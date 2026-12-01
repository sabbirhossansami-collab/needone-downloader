const L={en:['us','English'],bn:['bd','বাংলা'],hi:['in','हिन्दी'],ur:['pk','اردو'],ar:['sa','العربية'],es:['es','Español'],fr:['fr','Français'],de:['de','Deutsch'],pt:['br','Português'],ru:['ru','Русский'],tr:['tr','Türkçe'],id:['id','Bahasa Indonesia'],it:['it','Italiano'],ja:['jp','日本語'],ko:['kr','한국어'],zh:['cn','中文']};
const K='home|blog|h1|sub|ph|go|back|quick|qv|qa|all|thumb|save|fast|safe|fmts|free|sites|disc|share|dlr'.split('|');
const D={
en:'Home|Blog|Paste a link. Get the file.|Video, audio and free resources from your favorite sites. No sign-up.|Paste a link here|Download|Download another video|Quick download|Download video|Download audio|All formats|Download thumbnail|Download|Lightning fast|Safe & secure|Multiple formats|Free for everyone|Supported sites|For personal use only. Respect copyright and the terms of the original platforms.|Share|Downloader',
bn:'হোম|ব্লগ|লিংক পেস্ট করুন, ফাইল নামান|প্রিয় সাইট থেকে ভিডিও, অডিও আর ফ্রি রিসোর্স। সাইন-আপ লাগবে না।|এখানে লিংক পেস্ট করুন|ডাউনলোড|আরেকটি ভিডিও ডাউনলোড করুন|দ্রুত ডাউনলোড|ভিডিও ডাউনলোড|অডিও ডাউনলোড|সব ফরম্যাট|থাম্বনেইল ডাউনলোড|ডাউনলোড|অতি দ্রুত|নিরাপদ|একাধিক ফরম্যাট|সবার জন্য ফ্রি|সাপোর্টেড সাইট|শুধু ব্যক্তিগত ব্যবহারের জন্য। কপিরাইট ও মূল প্ল্যাটফর্মের নীতি মেনে চলুন।|শেয়ার|ডাউনলোডার',
hi:'होम|ब्लॉग|लिंक पेस्ट करें, फ़ाइल पाएं|अपनी पसंदीदा साइटों से वीडियो, ऑडियो और फ्री रिसोर्स। साइन-अप की ज़रूरत नहीं।|यहाँ लिंक पेस्ट करें|डाउनलोड|एक और वीडियो डाउनलोड करें|क्विक डाउनलोड|वीडियो डाउनलोड|ऑडियो डाउनलोड|सभी फ़ॉर्मेट|थंबनेल डाउनलोड|डाउनलोड|बिजली जैसी तेज़|सुरक्षित|कई फ़ॉर्मेट|सबके लिए फ्री|सपोर्टेड साइटें|केवल निजी उपयोग के लिए। कॉपीराइट और मूल प्लेटफ़ॉर्म की शर्तों का सम्मान करें।|शेयर|डाउनलोडर',
ur:'ہوم|بلاگ|لنک پیسٹ کریں، فائل حاصل کریں|اپنی پسندیدہ سائٹس سے ویڈیو، آڈیو اور مفت وسائل۔ سائن اپ کی ضرورت نہیں۔|یہاں لنک پیسٹ کریں|ڈاؤن لوڈ|ایک اور ویڈیو ڈاؤن لوڈ کریں|فوری ڈاؤن لوڈ|ویڈیو ڈاؤن لوڈ|آڈیو ڈاؤن لوڈ|تمام فارمیٹس|تھمب نیل ڈاؤن لوڈ|ڈاؤن لوڈ|بجلی کی طرح تیز|محفوظ|متعدد فارمیٹس|سب کے لیے مفت|سپورٹڈ سائٹس|صرف ذاتی استعمال کے لیے۔ کاپی رائٹ اور اصل پلیٹ فارمز کی شرائط کا احترام کریں۔|شیئر|ڈاؤن لوڈر',
ar:'الرئيسية|المدونة|الصق الرابط واحصل على الملف|فيديو وصوت وموارد مجانية من مواقعك المفضلة. بدون تسجيل.|الصق الرابط هنا|تنزيل|تنزيل فيديو آخر|تنزيل سريع|تنزيل الفيديو|تنزيل الصوت|كل الصيغ|تنزيل الصورة المصغرة|تنزيل|سريع جدًا|آمن|صيغ متعددة|مجاني للجميع|المواقع المدعومة|للاستخدام الشخصي فقط. احترم حقوق النشر وشروط المنصات الأصلية.|مشاركة|أداة التنزيل',
es:'Inicio|Blog|Pega un enlace. Obtén el archivo.|Video, audio y recursos gratis de tus sitios favoritos. Sin registro.|Pega el enlace aquí|Descargar|Descargar otro video|Descarga rápida|Descargar video|Descargar audio|Todos los formatos|Descargar miniatura|Descargar|Rapidísimo|Seguro|Varios formatos|Gratis para todos|Sitios compatibles|Solo para uso personal. Respeta los derechos de autor y los términos de cada plataforma.|Compartir|Descargador',
fr:'Accueil|Blog|Collez un lien. Récupérez le fichier.|Vidéo, audio et ressources gratuites de vos sites préférés. Sans inscription.|Collez le lien ici|Télécharger|Télécharger une autre vidéo|Téléchargement rapide|Télécharger la vidéo|Télécharger l’audio|Tous les formats|Télécharger la miniature|Télécharger|Ultra rapide|Sécurisé|Formats multiples|Gratuit pour tous|Sites compatibles|Usage personnel uniquement. Respectez le droit d’auteur et les conditions des plateformes d’origine.|Partager|Téléchargeur',
de:'Start|Blog|Link einfügen. Datei holen.|Videos, Audio und kostenlose Ressourcen von deinen Lieblingsseiten. Ohne Anmeldung.|Link hier einfügen|Herunterladen|Weiteres Video herunterladen|Schnell-Download|Video herunterladen|Audio herunterladen|Alle Formate|Vorschaubild herunterladen|Herunterladen|Blitzschnell|Sicher|Mehrere Formate|Kostenlos für alle|Unterstützte Seiten|Nur für den persönlichen Gebrauch. Beachte das Urheberrecht und die Bedingungen der Plattformen.|Teilen|Downloader',
pt:'Início|Blog|Cole um link. Receba o arquivo.|Vídeo, áudio e recursos gratuitos dos seus sites favoritos. Sem cadastro.|Cole o link aqui|Baixar|Baixar outro vídeo|Download rápido|Baixar vídeo|Baixar áudio|Todos os formatos|Baixar miniatura|Baixar|Super rápido|Seguro|Vários formatos|Grátis para todos|Sites compatíveis|Somente para uso pessoal. Respeite os direitos autorais e os termos das plataformas.|Compartilhar|Baixador',
ru:'Главная|Блог|Вставьте ссылку. Получите файл.|Видео, аудио и бесплатные ресурсы с ваших любимых сайтов. Без регистрации.|Вставьте ссылку сюда|Скачать|Скачать другое видео|Быстрая загрузка|Скачать видео|Скачать аудио|Все форматы|Скачать миниатюру|Скачать|Молниеносно|Безопасно|Разные форматы|Бесплатно для всех|Поддерживаемые сайты|Только для личного использования. Соблюдайте авторские права и правила платформ.|Поделиться|Загрузчик',
tr:'Ana Sayfa|Blog|Bağlantıyı yapıştır. Dosyayı al.|Favori sitelerinizden video, ses ve ücretsiz kaynaklar. Üyelik yok.|Bağlantıyı buraya yapıştırın|İndir|Başka bir video indir|Hızlı indirme|Videoyu indir|Sesi indir|Tüm formatlar|Küçük resmi indir|İndir|Çok hızlı|Güvenli|Birden çok format|Herkes için ücretsiz|Desteklenen siteler|Yalnızca kişisel kullanım içindir. Telif haklarına ve platform şartlarına uyun.|Paylaş|İndirici',
id:'Beranda|Blog|Tempel tautan. Dapatkan filenya.|Video, audio, dan sumber daya gratis dari situs favoritmu. Tanpa daftar.|Tempel tautan di sini|Unduh|Unduh video lain|Unduh cepat|Unduh video|Unduh audio|Semua format|Unduh thumbnail|Unduh|Super cepat|Aman|Banyak format|Gratis untuk semua|Situs yang didukung|Hanya untuk penggunaan pribadi. Hormati hak cipta dan ketentuan platform asli.|Bagikan|Pengunduh',
it:'Home|Blog|Incolla un link. Ottieni il file.|Video, audio e risorse gratuite dai tuoi siti preferiti. Senza registrazione.|Incolla il link qui|Scarica|Scarica un altro video|Download rapido|Scarica video|Scarica audio|Tutti i formati|Scarica miniatura|Scarica|Velocissimo|Sicuro|Più formati|Gratis per tutti|Siti supportati|Solo per uso personale. Rispetta il copyright e i termini delle piattaforme.|Condividi|Downloader',
ja:'ホーム|ブログ|リンクを貼り付けて、ファイルを入手|お気に入りのサイトから動画・音声・無料素材を。登録不要。|ここにリンクを貼り付け|ダウンロード|別の動画をダウンロード|クイックダウンロード|動画をダウンロード|音声をダウンロード|すべての形式|サムネイルをダウンロード|ダウンロード|超高速|安全|多彩な形式|誰でも無料|対応サイト|個人利用に限ります。著作権と各プラットフォームの規約を守ってください。|共有|ダウンローダー',
ko:'홈|블로그|링크를 붙여넣고 파일을 받으세요|좋아하는 사이트의 동영상, 오디오, 무료 자료를 가입 없이 받으세요.|여기에 링크 붙여넣기|다운로드|다른 영상 다운로드|빠른 다운로드|영상 다운로드|오디오 다운로드|모든 형식|썸네일 다운로드|다운로드|초고속|안전|다양한 형식|누구나 무료|지원 사이트|개인 용도로만 사용하세요. 저작권과 각 플랫폼의 약관을 지켜 주세요.|공유|다운로더',
zh:'首页|博客|粘贴链接，获取文件|从你喜爱的网站下载视频、音频和免费资源，无需注册。|在此粘贴链接|下载|下载其他视频|快速下载|下载视频|下载音频|所有格式|下载缩略图|下载|极速|安全|多种格式|人人免费|支持的网站|仅供个人使用。请尊重版权及原平台条款。|分享|下载器'};
const T={};for(const l in D)T[l]=Object.fromEntries(D[l].split('|').map((v,i)=>[K[i],v]));

const $=s=>document.querySelector(s),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ls={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
let lang=ls.get('lang')||(navigator.language||'en').slice(0,2);if(!L[lang])lang='en';
const t=k=>(T[lang]||T.en)[k];
const api=(p,b)=>fetch(p,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{}).then(async r=>{const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||'Something went wrong');return j});
const flag=c=>`<img class="flag" src="https://flagcdn.com/w40/${c}.png" alt="" width="22" height="16">`;
const mb=b=>!b?'':b>1e9?(b/1e9).toFixed(2)+' GB':Math.max(1,b/1e6).toFixed(1)+' MB';
const dur=s=>s?(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s%3600/60)).padStart(s>=3600?2:1,'0')+':'+String(Math.floor(s%60)).padStart(2,'0'):'';
let SITES=[],curSite=null,lastResult=null;

function applyLang(){
  document.documentElement.lang=lang;document.documentElement.dir=(lang==='ar'||lang==='ur')?'rtl':'ltr';
  document.querySelectorAll('[data-i]').forEach(e=>e.textContent=t(e.dataset.i));
  document.querySelectorAll('[data-ph]').forEach(e=>e.placeholder=t(e.dataset.ph));
  const lb=$('#lb');if(lb)lb.innerHTML=flag(L[lang][0])+'<span>'+lang.toUpperCase()+'</span>▾';
  document.querySelectorAll('#lm button').forEach(b=>b.classList.toggle('on',b.dataset.l===lang));
  const f=$('#feats');if(f)f.innerHTML=[['⚡','fast'],['🔒','safe'],['🎬','fmts'],['♾️','free']].map(([i,k])=>`<div class="feat"><i>${i}</i>${t(k)}</div>`).join('');
  setSite(curSite);if(lastResult)renderResult(lastResult.j,lastResult.v);
}
function shell(){
  $('#hdr').innerHTML=`<header class="top"><div class="wrap bar"><a class="brand" href="/"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style="border-radius:11px;flex:0 0 auto"><rect width="40" height="40" rx="11" fill="#9dff14"/><path d="M20 9v14m0 0-6-6m6 6 6-6M11 29h18" stroke="#06210a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>NEEDONE</a><nav><a href="/" data-i="home"></a><a href="/blog.html" data-i="blog"></a>
  <div class="lang"><button id="lb" class="chip" aria-haspopup="true"></button><div id="lm" class="menu" hidden>${Object.entries(L).map(([c,[f,n]])=>`<button data-l="${c}">${flag(f)}<span>${n}</span><em>${c.toUpperCase()}</em></button>`).join('')}</div></div>
  <button id="th" class="chip" aria-label="Theme"></button></nav></div></header>`;
  $('#ftr').innerHTML=`<footer><div class="wrap"><div class="brand"><svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" style="border-radius:11px;flex:0 0 auto"><rect width="40" height="40" rx="11" fill="#9dff14"/><path d="M20 9v14m0 0-6-6m6 6 6-6M11 29h18" stroke="#06210a" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>NEEDONE</div><p data-i="disc"></p></div></footer>`;
  const theme=ls.get('theme')||'dark',setT=x=>{document.documentElement.dataset.theme=x;$('#th').textContent=x==='dark'?'☾':'☀';ls.set('theme',x)};
  setT(theme);$('#th').onclick=()=>setT(document.documentElement.dataset.theme==='dark'?'light':'dark');
  $('#lb').onclick=e=>{e.stopPropagation();$('#lm').hidden=!$('#lm').hidden};
  document.addEventListener('click',()=>{$('#lm').hidden=true});
  $('#lm').onclick=e=>{const b=e.target.closest('button');if(b){lang=b.dataset.l;ls.set('lang',lang);applyLang()}};
}

// ---- platform logos ----
const ico=(s,n=20)=>`<img src="https://cdn.simpleicons.org/${s.icon}/${s.color}" width="${n}" height="${n}" alt="" onerror="this.onerror=null;this.src='https://www.google.com/s2/favicons?domain=${s.hosts[0]}&sz=64'">`;
function setSite(id){
  curSite=id;const s=SITES.find(x=>x.id===id),p=$('#plat'),h=$('#h1');if(!p)return;
  if(!s){p.hidden=true;h.dataset.i='h1';h.textContent=t('h1');return}
  p.hidden=false;p.innerHTML=ico(s,34)+'<span>'+s.hosts.join('  ·  ')+'</span>';
  h.dataset.i='';h.textContent=s.name+' '+t('dlr');
}
function route(){const id=location.hash.slice(1);setSite(SITES.some(s=>s.id===id)?id:null)}

// ---- home ----
function home(){
  const url=$('#url'),msg=$('#msg'),go=$('#go');
  fetch('/api/sites').then(r=>r.json()).then(j=>{SITES=j.sites;
    $('#sites').innerHTML=SITES.map(s=>`<a class="site" href="#${s.id}">${ico(s)}${esc(s.name)}</a>`).join('');route()}).catch(()=>{});
  window.addEventListener('hashchange',()=>{route();scrollTo({top:0,behavior:'smooth'});url.focus()});
  $('#pasteBtn').onclick=async()=>{try{url.value=(await navigator.clipboard.readText()).trim();url.focus()}catch{msg.textContent='Allow clipboard access, or press Ctrl+V.'}};
  url.addEventListener('keydown',e=>{if(e.key==='Enter')start()});
  go.onclick=start;
  async function start(){
    const v=url.value.trim();msg.textContent='';if(!v){url.focus();return}
    go.classList.add('busy');go.textContent='…';
    try{const j=await api('/api/info',{url:v});lastResult={j,v};$('#home').hidden=true;$('#result').hidden=false;renderResult(j,v);scrollTo(0,0)}
    catch(e){msg.textContent=e.message}
    go.classList.remove('busy');go.textContent=t('go');
  }
}

// ---- result page ----
function renderResult(j,v){
  const q=j.videos.find(x=>x.h<=1080)||j.videos[j.videos.length-1],site=(j.site||'').toUpperCase();
  const su=encodeURIComponent(location.origin);
  const sh=[['facebook','1877F2','https://www.facebook.com/sharer/sharer.php?u='+su],['x','ffffff','https://twitter.com/intent/tweet?url='+su],['whatsapp','25D366','https://wa.me/?text='+su],['telegram','26A5E4','https://t.me/share/url?url='+su]];
  $('#result').innerHTML=`<a class="back" href="#" id="back">← ${t('back')}</a>
  <div class="card vid"><div class="th"><img referrerpolicy="no-referrer" src="${j.thumbnail?'/api/thumb?url='+encodeURIComponent(v):''}" alt=""><span>${dur(j.duration)}</span></div>
  <div><span class="badge">${esc(site)}</span><h2 class="ttl">${esc(j.title||'')}</h2>
  <div class="share">${t('share')} ${sh.map(([n,c,u])=>`<button data-u="${u}" aria-label="${n}"><img src="https://cdn.simpleicons.org/${n}/${c}" alt=""></button>`).join('')}<button data-copy aria-label="Copy link">🔗</button></div>
  ${j.thumbnail?`<button class="ghost" id="thb">${t('thumb')}</button>`:''}</div></div>
  <div class="card"><b>⚡ ${t('quick')}</b><div class="q">
   ${q?`<button class="dlb qb" data-q="${q.h}"><span class="bt">${t('qv')}<small>${q.h}P · MP4${q.size?' · '+mb(q.size):''}</small></span></button>`:''}
   <button class="dlb qb a" data-q="m4a"><span class="bt">${t('qa')}<small>M4A${j.audio.size?' · '+mb(j.audio.size):''}</small></span></button></div></div>
  <h2 style="margin-top:26px">${t('all')}</h2><div class="card">
   ${j.videos.map(x=>row(x.h+'p','MP4'+(x.size?' · '+mb(x.size):''),x.h)).join('')}
   ${row('MP3','Audio',"mp3")}${row('M4A','Audio'+(j.audio.size?' · '+mb(j.audio.size):''),'m4a')}</div><div id="rmsg" class="msg" role="alert"></div>`;
  $('#back').onclick=e=>{e.preventDefault();lastResult=null;$('#result').hidden=true;$('#home').hidden=false;$('#url').value='';scrollTo(0,0)};
  $('#result').onclick=e=>{
    const d=e.target.closest('.dlb');if(d)return dl(d,d.dataset.q,v);
    const s=e.target.closest('[data-u]');if(s)return window.open(s.dataset.u,'_blank','noopener');
    if(e.target.closest('[data-copy]'))navigator.clipboard.writeText(location.origin).catch(()=>{});
    if(e.target.closest('#thb'))thumb(v);
  };
}
const row=(a,b,q)=>`<div class="frow"><div><b>${a}</b><small>${b}</small></div><button class="dlb" data-q="${q}"><span class="bt">${t('save')}</span></button></div>`;
async function thumb(v){
  const m=$('#rmsg');try{const r=await fetch('/api/thumb?url='+encodeURIComponent(v));if(!r.ok)throw new Error(await r.text());
  const b=await r.blob(),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='thumbnail.'+(b.type.split('/')[1]||'jpg').replace('jpeg','jpg');a.click()}catch(e){m.textContent=e.message}
}
async function dl(btn,q,v){
  if(btn.dataset.busy)return;btn.dataset.busy=1;const bt=btn.querySelector('.bt'),orig=bt.innerHTML,m=$('#rmsg');m.textContent='';
  bt.textContent='…';
  try{
    const {id}=await api('/api/download',{url:v,quality:q});
    for(;;){await sleep(900);const j=await api('/api/jobs/'+id);
      if(j.status==='running'){bt.textContent=j.stage==='Finishing'?'…':Math.round(j.pct)+'%'+(j.speed?' · '+j.speed:'');btn.style.setProperty('--p',j.pct+'%')}
      else if(j.status==='done'){btn.style.setProperty('--p','100%');bt.textContent='✓';const a=document.createElement('a');a.href='/api/jobs/'+id+'/file';a.download='';document.body.appendChild(a);a.click();a.remove();break}
      else throw new Error(j.error)}
  }catch(e){m.textContent=e.message}
  setTimeout(()=>{bt.innerHTML=orig;btn.style.setProperty('--p','0%');delete btn.dataset.busy},3000);
}

shell();if($('#home'))home();applyLang();
