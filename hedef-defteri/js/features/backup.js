async function exportData(includeBody){
  await loadAllDays();
  const profile = Object.assign({}, state.profile);
  if(includeBody===false) BODY_KEYS.forEach(k=>{ delete profile[k]; });
  const payload = { exportedAt:new Date().toISOString(), profile, tasksByDate:state.tasksByDate,
    customCategories:customCats, topicWeights:state.weightsCache, follows:state.follows, earnedBadges:state.earnedBadges, jokers:state.jokers,
    dayTemplates:state.templates, uiPrefs:state.ui, studyPlans:state.plans, dayNotes:state.dayNotes };
  try{
    const blob = new Blob([JSON.stringify(payload,null,2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='hedef-defteri-yedek-'+todayISO()+'.json';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  }catch(e){ showToast('İndirme şu an gerçekleştirilemedi.'); render(); }
}
const BODY_KEYS = ['heightCm','weightKg','targetWeightKg','weightLog'];
const SAFE_KEY = /^[\w-]{1,64}$/;
/* Yedekten gelen görevleri denetler; eski alanların hepsi olduğu gibi korunur */
function cleanTask(t){
  if(!t || typeof t!=='object' || !t.id || typeof t.weight!=='number' || !isFinite(t.weight) || !SAFE_KEY.test(t.catKey||'')) return null;
  const c = Object.assign({}, t); c.id = String(t.id); if(!SAFE_KEY.test(c.id)) c.id = uid();
  c.donePct = Math.max(0, Math.min(100, Number(t.donePct)||0)); c.durationMin = t.durationMin==null? null : (Number(t.durationMin)||null);
  if(c.time && !/^\d{2}:\d{2}$/.test(c.time)) c.time = '';
  if(c.movedTo && !/^\d{4}-\d{2}-\d{2}$/.test(c.movedTo)) delete c.movedTo;
  if(c.subtasks!==undefined){
    c.subtasks = (Array.isArray(t.subtasks)? t.subtasks : []).filter(x=>x && x.text).map(x=>({id:SAFE_KEY.test(x.id||'')? x.id : uid(), text:String(x.text), done:!!x.done}));
    if(!c.subtasks.length) delete c.subtasks;
  }
  return c;
}
async function importData(p){
  const S = window.storage; const plain = v=>!!v && typeof v==='object' && !Array.isArray(v);
  if(p.profile){
    const prof = Object.assign({}, p.profile);
    BODY_KEYS.forEach(k=>{ if(prof[k]===undefined && state.profile && state.profile[k]!==undefined) prof[k] = state.profile[k]; });
    await S.set('profile', JSON.stringify(prof), false);
  }
  if(Array.isArray(p.customCategories)) await S.set('custom-categories', JSON.stringify(p.customCategories.filter(c=>c && SAFE_KEY.test(c.key||'')).map(c=>Object.assign({}, c, {color:/^#[0-9a-f]{6}$/i.test(c.color||'')? c.color : '#6B5B95'}))), false);
  if(Array.isArray(p.dayTemplates)) await S.set('day-templates', JSON.stringify(p.dayTemplates.filter(x=>x && SAFE_KEY.test(x.id||'') && Array.isArray(x.tasks)).map(x=>Object.assign({}, x, {name:String(x.name||'Şablon'), tasks:x.tasks.map(cleanTask).filter(Boolean)}))), false);
  if(plain(p.uiPrefs)) await S.set('ui-prefs', JSON.stringify(p.uiPrefs), false);
  if(Array.isArray(p.studyPlans)) await S.set('study-plans', JSON.stringify(p.studyPlans.filter(x=>x && SAFE_KEY.test(x.id||'') && /^\d{4}-\d{2}-\d{2}$/.test(x.examDate||''))), false);
  if(plain(p.dayNotes)) await S.set('day-notes', JSON.stringify(p.dayNotes), false);
  if(p.topicWeights) await S.set('topic-weights', JSON.stringify(p.topicWeights), false);
  if(Array.isArray(p.follows)) await S.set('follows', JSON.stringify(p.follows), false);
  if(p.earnedBadges) await S.set('earned-badges', JSON.stringify(p.earnedBadges), false);
  if(p.jokers) await S.set('streak-jokers', JSON.stringify(p.jokers), false);
  const days = p.tasksByDate || {};
  for(const iso of Object.keys(days)){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso) || !Array.isArray(days[iso])) continue;
    const clean = days[iso].map(cleanTask).filter(Boolean);
    await S.set('tasks:'+iso, JSON.stringify(clean), false);
  }
  state.tasksByDate = {}; state.allLoaded = false; state.loaded = false; state.tab='today';
  await loadAll(); showToast('Yedek yüklendi ✓'); render();
}

/* ================= yedek alma penceresi ================= */
function exportModalHTML(){
  return `<div class="modal-overlay"><div class="modal" id="export-modal-overlay"><h3>Verilerini indir</h3><div class="sub">Tüm günlerin, şablonların, sınav planların ve ayarların tek bir JSON dosyasına yazılır.</div>
    <div class="check-list"><label class="chk"><input type="checkbox" id="ex-body" checked/> Boy, kilo ve kilo geçmişini dahil et</label></div>
    <div class="note" style="margin-top:8px;">Dosyayı başka biriyle paylaşacaksan işareti kaldır.</div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-export">Vazgeç</button><button class="btn btn-primary" id="btn-do-export">İndir</button></div></div></div>`;
}
