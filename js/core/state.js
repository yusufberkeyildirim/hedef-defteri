/* ================= durum ================= */
let state = {
  loaded:false, tab:'today', selDate:null, menuOpen:null,
  profile:null, tasksByDate:{}, weightsCache:{}, follows:[], earnedBadges:{}, jokers:{},
  pickModal:null, addModal:null, editModal:null, copyModal:null, progressModal:null, postponeModal:null, confirmModal:null,
  profileModal:false, newCatModal:null, sporProfileModal:false, pendingQuickAdd:null,
  calculating:false, aiDown:false, toast:null, timer:null, timerModal:null, notifiedKeys:{},
  ui:{}, templates:[], plans:[], dayNotes:{}, openSteps:{}, allLoaded:false, focus:false, dragging:false, flash:null, justDone:null, weightShown:false,
  searchModal:false, lookModal:false, exportModal:false, tplModal:null, studyModal:null, planModal:null, closeModal:null,
};
let progressTicker = null, toastTimer = null, timerInterval = null, reminderInterval = null, phaseBusy = false;
function anyModalOpen(){
  return !!(state.pickModal||state.addModal||state.editModal||state.copyModal||state.progressModal||state.postponeModal||state.confirmModal||state.profileModal||state.newCatModal||state.sporProfileModal||state.timerModal||state.searchModal||state.lookModal||state.exportModal||state.tplModal||state.studyModal||state.planModal||state.closeModal);
}
function closeAllModals(){
  state.pickModal=state.addModal=state.editModal=state.copyModal=state.progressModal=state.postponeModal=state.confirmModal=state.newCatModal=state.timerModal=state.tplModal=state.studyModal=state.planModal=state.closeModal=null;
  state.searchModal=state.lookModal=state.exportModal=false;
  state.profileModal=false; state.sporProfileModal=false; state.pendingQuickAdd=null;
}

async function ensureDayLoaded(iso){
  if(state.tasksByDate[iso]!==undefined) return;
  try{ const t = await window.storage.get('tasks:'+iso, false); state.tasksByDate[iso] = t? JSON.parse(t.value): []; }
  catch(e){ state.tasksByDate[iso] = []; }
}
async function loadDays(isos){
  for(let i=0;i<isos.length;i+=12){ await Promise.all(isos.slice(i,i+12).map(ensureDayLoaded)); }
}
async function loadAll(){
  try{ const p = await window.storage.get('profile', false); state.profile = p? JSON.parse(p.value): null; }catch(e){ state.profile=null; }
  try{ const cc = await window.storage.get('custom-categories', false); customCats = cc? JSON.parse(cc.value): []; }catch(e){ customCats=[]; }
  const isos=[]; for(let k=-LOAD_FUTURE;k<LOAD_PAST;k++) isos.push(isoOfDaysAgo(k));
  await loadDays(isos);
  try{ const w = await window.storage.get('topic-weights', false); state.weightsCache = w? JSON.parse(w.value): {}; }catch(e){ state.weightsCache={}; }
  try{ const f = await window.storage.get('follows', false); state.follows = f? JSON.parse(f.value): []; }catch(e){ state.follows=[]; }
  try{ const b = await window.storage.get('earned-badges', false); state.earnedBadges = b? JSON.parse(b.value): {}; }catch(e){ state.earnedBadges={}; }
  try{ const j = await window.storage.get('streak-jokers', false); state.jokers = j? JSON.parse(j.value): {}; }catch(e){ state.jokers={}; }
  try{ const tmv = await window.storage.get('active-timer', false); const sv = JSON.parse(tmv.value); if(sv && sv.taskId) state.timer = sv; }catch(e){}
  const readKey = async (k, fallback, ok)=>{ try{ const r = await window.storage.get(k, false); const v = JSON.parse(r.value); return ok(v)? v : fallback; }catch(e){ return fallback; } };
  const isObj = v=>!!v && typeof v==='object' && !Array.isArray(v);
  state.ui = await readKey('ui-prefs', {}, isObj); window.HDTheme.apply(state.ui);
  state.templates = await readKey('day-templates', [], Array.isArray);
  state.plans = await readKey('study-plans', [], Array.isArray);
  state.dayNotes = await readKey('day-notes', {}, isObj);
  state.selDate = todayISO();
  state.loaded = true;
  if(state.timer){
    await ensureDayLoaded(state.timer.iso);
    if(!findTask(state.timer.iso, state.timer.taskId)){ state.timer=null; persistTimer(); }
    else if(state.timer.runStart){
      const seg = Math.max(0, (state.timer.lastBeat||state.timer.runStart) - state.timer.runStart);
      await commitSeg(state.timer, seg); state.timer.phaseDoneMs += seg; state.timer.runStart = null; persistTimer();
      showToast('Zamanlayıcı duraklatıldı (sayfa kapanmıştı).', null, 4500);
    }
  }
  if(!reminderInterval){ reminderInterval = setInterval(tickReminders, 30000); }
  if(state.profile) await checkAndAwardBadges();
  render();
  /* Eski günler arka planda yüklenir: arama, uzun seriler ve tam yedek için */
  loadAllDays().then(async ()=>{ if(!state.profile) return; await checkAndAwardBadges(); if(!busyUI()) render(); });
}
async function saveProfile(){ await window.storage.set('profile', JSON.stringify(state.profile), false); }
async function saveTasksForDate(iso){ await window.storage.set('tasks:'+iso, JSON.stringify(state.tasksByDate[iso]||[]), false); }
async function saveWeightsCache(){ await window.storage.set('topic-weights', JSON.stringify(state.weightsCache), false); }
async function saveCustomCats(){ await window.storage.set('custom-categories', JSON.stringify(customCats), false); }
async function saveFollows(){ await window.storage.set('follows', JSON.stringify(state.follows), false); }
async function saveJokers(){ await window.storage.set('streak-jokers', JSON.stringify(state.jokers), false); }
function touchInteraction(){ if(state.profile){ state.profile.lastInteraction=Date.now(); saveProfile(); } }
function showToast(text, action, ms){
  state.toast = {text, action:action||null};
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>{ state.toast=null; const el=document.querySelector('.toast'); if(el) el.remove(); }, ms || (action? 6500 : 2400));
}
async function selectDay(iso){
  await loadDays(weekDatesOf(iso));
  state.selDate = iso; state.menuOpen = null; render();
}
