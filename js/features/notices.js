/* ================= bildirim kartı =================
   Telefonda üstte, bilgisayarda sağ üstte çıkan küçük kart.
   Üç durumda görünür:
   1) Zamanlayıcı çalışırken görevin planlanan süresi dolunca
   2) Zamanlayıcı açılmamış bir görevin süresi geçince
   3) Bir süredir görevlerle ilgilenilmediyse ("Görevler ne âlemde?") */

/* ---- kart yazıları ----
   Buradaki cümleleri dilediğin gibi değiştirebilir, yeni satır ekleyebilirsin.
   Her satır: ['başlık', 'açıklama']
   Yerine yazılanlar: {dk} süre, {kalan} kalan görev, {biten} biten görev, {ad} kullanıcının adı */
const NOTICE_TEXTS = {
  /* zamanlayıcı çalışırken planlanan süre doldu */
  sureDoldu:[
    ['Ayırdığın {dk} dakikayı tamamladın', 'Bittiyse işaretle, akıştaysan biraz daha devam et.'],
    ['Kendine verdiğin sözü tuttun', '{dk} dakika doldu. Burada bırakabilir ya da 10 dakika daha ekleyebilirsin.'],
    ['Eline sağlık, {dk} dakika oldu', 'Şimdi ne dersin: bitti mi, biraz daha mı?']
  ],
  /* göreve başlanmıştı, süresi geçti */
  basladi:[
    ['Nasıl gidiyor?', 'Planladığın {dk} dakika doldu. Bitirdin mi, bir kısmı mı kaldı?'],
    ['Süre doldu, sıra sende', 'Ne kadarını yaptıysan yaz, emeğin boşa gitmesin.']
  ],
  /* saati geldi geçti, hiç başlanmadı */
  baslamadi:[
    ['Araya bir şey mi girdi?', 'Olur öyle. Yaptıysan işaretle, kaldıysa uygun bir zamana alalım.'],
    ['Bu görevin vakti geçti', 'Sorun değil. Bugün başka bir saatte yapabilir ya da erteleyebilirsin.']
  ],
  /* bugün henüz hiçbir görev bitmedi */
  ilkAdim:[
    ['Küçük bir adımla başlayalım mı?', 'Hepsini düşünme, yalnızca sıradakine 5 dakika ver.'],
    ['{ad}, ilk görev seni bekliyor', 'Başlamak en zor kısmı. 5 dakika dene, istersen bırakırsın.'],
    ['Bugünün planı hazır', '{kalan} görev var. Biriyle başla, gerisi daha kolay gelir.']
  ],
  /* birkaç görev bitti, ara verildi */
  devam:[
    ['Güzel gidiyordun, devam edelim mi?', '{biten} görev tamam, {kalan} görev kaldı.'],
    ['Kaldığın yer hazır', 'Bugün {biten} görevi bitirdin. Sıradakine 5 dakika ayırabilir misin?'],
    ['Mola iyi geldi mi?', 'Hazırsan {kalan} görev daha var. Acele yok, birer birer.']
  ],
  /* tek görev kaldı */
  sonGorev:[
    ['Geriye tek bir görev kaldı', 'Bunu da bitirirsen bugünlük tamamsın.'],
    ['Bitişe bir adım var', 'Son görev için 5 dakikayla başlamaya ne dersin?']
  ],
  /* akşam 19.00'dan sonra */
  aksam:[
    ['Gün bitmeden bir bakalım mı?', '{kalan} görev kaldı. Yetişmeyeni yarına almak da bir plandır.'],
    ['Bugünü nasıl kapatalım?', 'Bir görev daha bitirebilir ya da kalanları yarına taşıyabilirsin.']
  ]
};

const CHECK_FROM = 9, CHECK_TO = 22;      // yoklama yalnızca bu saatler arasında sorulur
let noticeLog = null;                     // {day, seen:[...], lastCheck} — aynı şeyi iki kez sormamak için
let noticeBusy = false, openNotice = null;

/* Görev hâlâ bekliyor mu? Bittiyse açık kalan kart kendiliğinden kapanır */
function stillOpen(iso, id){ const t = findTask(iso,id); return !!t && ['pending','partial','inprogress'].includes(t.status) && !t.movedTo; }

async function loadNoticeLog(){
  if(!noticeLog){
    try{ noticeLog = JSON.parse((await window.storage.get('notice-log', false)).value); }catch(e){}
    if(!noticeLog || typeof noticeLog!=='object') noticeLog = {};
    if(!Array.isArray(noticeLog.seen)) noticeLog.seen = [];
  }
  if(noticeLog.day!==todayISO()){ noticeLog.day = todayISO(); noticeLog.seen = []; }
}
function saveNoticeLog(){ window.storage.set('notice-log', JSON.stringify(noticeLog), false).catch(()=>{}); }

/* Uygun yazılardan birini sırayla seçer, {dk} gibi yerleri doldurur */
function pickNotice(kind, values){
  noticeLog.turn = (noticeLog.turn||0) + 1;
  const list = NOTICE_TEXTS[kind]; const pair = list[noticeLog.turn % list.length];
  const fill = text=>text.replace(/\{(\w+)\}/g, (all, key)=> values[key]!==undefined ? values[key] : all);
  return {title:fill(pair[0]), text:fill(pair[1])};
}

/* ---- kartı göster / kapat ---- */
function hideNotice(){ const el = document.getElementById('notice'); if(el) el.remove(); openNotice = null; }
function showNotice(n){
  hideNotice(); openNotice = n;
  const el = document.createElement('div'); el.id = 'notice'; el.className = 'notice'; el.setAttribute('role','status');
  el.innerHTML = `<button class="notice-x" aria-label="Bildirimi kapat">×</button>
    <b>${escapeHTML(n.title)}</b><p>${escapeHTML(n.text)}</p>
    ${n.task? `<div class="cat-chip" style="max-width:100%; margin-bottom:12px;"><span class="cat-dot" style="background:${catInfo(n.task.catKey).color};"></span><span style="min-width:0; overflow-wrap:anywhere;">${escapeHTML(n.task.title)}</span></div>` : ''}
    <div class="notice-btns">${n.actions.map((a,i)=>`<button class="chip ${i===0?'primary':''}" data-notice="${i}">${escapeHTML(a.label)}</button>`).join('')}</div>`;
  el.querySelector('.notice-x').onclick = hideNotice;
  el.querySelectorAll('[data-notice]').forEach(b=>{ b.onclick = ()=>{ hideNotice(); const a = n.actions[Number(b.getAttribute('data-notice'))]; if(a.fn) a.fn(); }; });
  document.body.appendChild(el);
  if(document.visibilityState!=='visible') sendSystemNotice(n.title, (n.task? n.task.title+': ' : '')+n.text);
}

/* ---- sistem bildirimi: yalnızca Profil'den izin verildiyse ---- */
async function sendSystemNotice(title, body){
  if(!notifCfg().enabled || !('Notification' in window) || Notification.permission!=='granted') return false;
  const opts = {body:body||'', tag:'hedef-defteri', icon:'icon-192.png'};
  try{
    const reg = navigator.serviceWorker && await navigator.serviceWorker.getRegistration();
    if(reg && reg.active){ await reg.showNotification(title, opts); return true; }
  }catch(e){}
  try{ new Notification(title, opts); return true; }catch(e){ return false; }
}

/* ---- 1) zamanlayıcı çalışırken süre doldu ---- */
function timerOverNotice(){
  const tm = state.timer; if(!tm || !tm.runStart || tm.phase!=='work' || tm.mode==='five') return null;
  const t = findTask(tm.iso, tm.taskId); if(!t || !t.durationMin) return null;
  const spentMin = ((t.trackedSec||0) + (Date.now()-tm.runStart)/1000)/60; const limit = tm.limitMin || t.durationMin;
  if(spentMin<limit || tm.overShown===limit) return null;
  return {
    valid:()=>state.timer===tm && stillOpen(tm.iso, tm.taskId),
    mark:()=>{ tm.overShown = limit; persistTimer(); },
    ...pickNotice('sureDoldu', {dk:Math.floor(limit)}), task:t,
    actions:[{label:'Tamamla', fn:()=>completeTask(tm.iso, tm.taskId)}, {label:'10 dk daha', fn:()=>{ tm.limitMin = spentMin+10; persistTimer(); }}]
  };
}

/* ---- 2) zamanlayıcısız görevin süresi geçti ---- */
function taskOverNotice(){
  const iso = todayISO(), now = Date.now(), WAIT = 2*60*60000;
  for(const t of state.tasksByDate[iso]||[]){
    if(!t.durationMin || t.movedTo || t.dropped || !['pending','partial','inprogress'].includes(t.status)) continue;
    if(state.timer && state.timer.iso===iso && state.timer.taskId===t.id) continue;
    let start = null;
    if(t.status==='inprogress' && t.startedAt) start = t.startedAt;
    else if(t.time){ const d = parseISO(iso); d.setHours(0, toMin(t.time), 0, 0); start = d.getTime(); }
    if(start===null) continue;
    const end = start + t.durationMin*60000, key = t.id+'@'+start;
    if(now<end || now>end+WAIT || noticeLog.seen.includes(key)) continue;
    return {
      valid:()=>stillOpen(iso, t.id),
      mark:()=>{ noticeLog.seen.push(key); saveNoticeLog(); },
      ...pickNotice(t.status==='pending'? 'baslamadi' : 'basladi', {dk:t.durationMin}), task:t,
      actions:[{label:'Tamamladım', fn:()=>completeTask(iso,t.id)}, {label:'Bir kısmını yaptım', fn:()=>{ state.progressModal={iso, taskId:t.id}; render(); }}, {label:'Ertele', fn:()=>{ state.postponeModal={iso, taskId:t.id}; render(); }}]
    };
  }
  return null;
}

/* ---- 3) görevler ne âlemde? ---- */
function checkInNotice(){
  const hours = notifCfg().checkHours, h = new Date().getHours(), iso = todayISO();
  if(!hours || h<CHECK_FROM || h>=CHECK_TO || (state.timer && state.timer.runStart)) return null;
  const last = Math.max(state.profile.lastInteraction||0, noticeLog.lastCheck||0); if(Date.now()-last < hours*3600000) return null;
  const left = orderedTasks(state.tasksByDate[iso]||[]).filter(t=>['pending','partial','inprogress'].includes(t.status) && !t.movedTo && !t.dropped); if(!left.length || state.timer) return null;
  const next = left.find(t=>t.subtype!=='ogun'); const actions = [{label:'Tamam'}];
  if(next) actions.unshift({label:'5 dakika başla', fn:()=>startTimer(iso, next.id, 'five')});
  const done = state.tasksByDate[iso].filter(t=>t.status==='done').length;
  const kind = h>=19 ? 'aksam' : left.length===1 && done>0 ? 'sonGorev' : done>0 ? 'devam' : 'ilkAdim';
  const text = next ? pickNotice(kind, {kalan:left.length, biten:done, ad:state.profile.name}) : {title:'Görevler ne âlemde?', text:`Bugün ${left.length} görev kaldı.`};
  return {
    valid:()=>iso===todayISO() && left.some(t=>stillOpen(iso, t.id)) && (!next || stillOpen(iso, next.id)) && !state.timer,
    mark:()=>{ noticeLog.lastCheck = Date.now(); saveNoticeLog(); },
    ...text, task:next, actions
  };
}

/* ---- düzenli kontrol ---- */
async function tickNotices(){
  if(openNotice && !openNotice.valid()) hideNotice();
  if(noticeBusy || !state.loaded || !state.profile || busyUI() || openNotice) return;
  noticeBusy = true;
  try{
    await loadNoticeLog();
    const n = (notifCfg().overTime && (timerOverNotice() || taskOverNotice())) || (!state.focus && checkInNotice());
    if(n && !busyUI()){ n.mark(); showNotice(n); }
  } finally { noticeBusy = false; }
}
setInterval(tickNotices, 10000);
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible') setTimeout(tickNotices, 600); });
