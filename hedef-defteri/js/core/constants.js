/* ================= sabitler ================= */
const CATS = [
  {key:'ders', label:'Ders', color:'var(--ders)', hint:'Konu, kaynak ve çalışma süresi'},
  {key:'spor', label:'Spor', color:'var(--spor)', hint:'Antrenman veya öğün planı'},
  {key:'gelisim', label:'Kişisel Gelişim', color:'var(--gelisim)', hint:'Okuma, dil, tekrar eden alışkanlıklar'},
  {key:'ozel', label:'Özel Hedef', color:'var(--ozel)', hint:'Tek seferlik veya nadir hedefler'},
];
let customCats = [];
function allCats(){ return CATS.concat(customCats); }
function catInfo(key){ return allCats().find(c=>c.key===key) || CATS[0]; }
const JOKER_LIMIT = 2;
const LOAD_PAST = 35, LOAD_FUTURE = 28;
const DIFF = {low:0.7, mid:1.0, high:1.4};

const BADGES = [
  {id:'welcome', icon:'🎉', title:'Hoş geldin', desc:'Hedef Defteri\'ne katıldın.'},
  {id:'first_streak', icon:'🔥', title:'İlk seri', desc:'İlk %100 tamamlanan günün.'},
  {id:'streak_7', icon:'🗓️', title:'7 gün seri', desc:'Art arda 7 gün %100 tamamladın.'},
  {id:'streak_30', icon:'🏆', title:'30 gün seri', desc:'Art arda 30 gün %100 tamamladın.'},
  {id:'weekly_100', icon:'💯', title:'Haftayı domine et', desc:'Bir haftayı uçtan uca %100 tamamladın.'},
  {id:'custom_category', icon:'🎨', title:'Kendi yolun', desc:'Kendi kategorini oluşturdun.'},
  {id:'board_join', icon:'🌐', title:'Panodasın', desc:'Skor tahtasına katıldın.'},
  {id:'first_follow', icon:'👀', title:'Takipteyim', desc:'İlk kez birini takip ettin.'},
];
const COMPLETION_MESSAGES = [
  'Harika, görev tamamlandı! 🎉','Bir adım daha attın 💪','Gidişat güzel, devam et 🔥',
  'Aferin, kaydedildi ✓','Süpersin, ilerliyorsun 🌱','Tamamlandı — emeğine sağlık 👏'
];
const TITLE_HINTS = {ders:'örn. Matematik', gelisim:'örn. Kitap okuma', ozel:'örn. Odayı topla'};
const FIVE_LEN = 5*60*1000;
const POMO_WORK = 25*60*1000, POMO_BREAK = 5*60*1000;
const MOTIVATION = [
  'Küçük adımlar büyük farkı yaratır.','Bugün yaptığın, yarını kolaylaştırır.','Başlamak işin yarısıdır.',
  'Mükemmel olmak zorunda değil, devam etmek yeterli.','Bir görev daha, bir adım daha.',
  'Serin seni bekliyor, bugünü kaçırma.','Şimdi sadece 10 dakika bile fark eder.'
];
/* Yapay zekâ erişilemezse kullanılan basit yerel zorluk kuralları */
const LOCAL_DIFF = [
  [/matematik|geometri|fizik|türev|integral|limit/, 1.3],
  [/kimya|biyoloji|problem|deneme|soru çöz|test çöz/, 1.2],
  [/edebiyat|tarih|coğrafya|türkçe|paragraf|felsefe/, 0.9],
  [/kelime|ezber|tekrar/, 0.8],
  [/kitap|okuma|makale|podcast|dinle|izle/, 0.7],
  [/squat|deadlift|bacak|sırt|göğüs|omuz/, 1.3],
  [/koşu|kardiyo|hiit|yüzme|bisiklet/, 1.2],
  [/yürüyüş|esneme|stretch|yoga|mobilite|meditasyon|nefes/, 0.6],
  [/temizlik|toparla|düzenle|alışveriş|fatura/, 0.8],
];
function localCoef(title){
  const t = String(title||'').toLocaleLowerCase('tr');
  for(const [re,c] of LOCAL_DIFF){ if(re.test(t)) return c; }
  return 1;
}
