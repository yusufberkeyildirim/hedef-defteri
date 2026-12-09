/* ================= görev işlemleri ================= */
function findTask(iso,id){ return (state.tasksByDate[iso]||[]).find(x=>x.id===id); }
async function addTask(opts){
  const dateIso = opts.dateIso || todayISO();
  await ensureDayLoaded(dateIso);
  const weight = opts.weightOverride!=null ? opts.weightOverride : await weightWithIndicator(opts.catKey, opts.title, opts.durationMin, opts.difficulty);
  state.tasksByDate[dateIso].push({
    id:uid(), catKey:opts.catKey, title:opts.title, subtitle:opts.subtitle||'', resource:opts.resource||'',
    durationMin: opts.durationMin!=null? opts.durationMin: null, weight, status:'pending', donePct:0, note:'', startedAt:null,
    subtype:opts.subtype||null, ogunTuru:opts.ogunTuru||null, difficulty:opts.difficulty||'auto', time:opts.time||'', trackedSec:0,
  });
  const created = state.tasksByDate[dateIso][state.tasksByDate[dateIso].length-1];
  if(opts.subtasks && opts.subtasks.length) created.subtasks = opts.subtasks;
  await saveTasksForDate(dateIso);
  const targets = repeatTargets(dateIso, opts.repeat);
  if(targets.length){
    const added = await bulkAdd(targets.map(d=>({iso:d, task:freshCopy(created)})));
    showToast(targets.length+' güne tekrarlandı ✓', undoAdd(added));
  }
  touchInteraction(); await checkAndAwardBadges(); render();
}
async function editTask(iso, taskId, opts){
  const t = findTask(iso,taskId); if(!t) return;
  t.title = opts.title; t.subtitle = opts.subtitle||''; t.resource = opts.resource||''; t.time = opts.time||'';
  if(opts.subtasks!==undefined){
    const sig = l=>l.map(x=>x.id+(x.done?1:0)).join(); const changed = sig(stepsOf(t))!==sig(opts.subtasks);
    if(opts.subtasks.length) t.subtasks = opts.subtasks; else delete t.subtasks;
    if(changed && t.status!=='done' && t.status!=='missed') applyStepProgress(t);
  }
  if(t.subtype==='ogun'){ t.ogunTuru = opts.ogunTuru; t.weight = mealWeight(opts.ogunTuru); }
  else{
    t.durationMin = opts.durationMin!=null? opts.durationMin : t.durationMin;
    t.difficulty = opts.difficulty || 'auto';
    t.weight = await weightWithIndicator(t.catKey, t.title, t.durationMin, t.difficulty);
  }
  await saveTasksForDate(iso); touchInteraction(); await checkAndAwardBadges(); render();
}
async function completeTask(iso, id){
  const t = findTask(iso,id); if(!t || t.status==='missed') return;
  await dropTimerIfTask(iso,id);
  t.status='done'; t.donePct=100; t.startedAt=null;
  state.justDone = iso+'::'+id;
  const msg = COMPLETION_MESSAGES[Math.floor(Math.random()*COMPLETION_MESSAGES.length)];
  if(t.catKey==='ders' && !t.review && !t.reviewPlanned) showToast(msg, {label:'1-7-30 gün tekrar ekle', fn:()=>planReviews(iso,id)}, 8000); else showToast(msg);
  await saveTasksForDate(iso); touchInteraction(); await checkAndAwardBadges(); render();
}
async function reopenTask(iso, id){
  const t = findTask(iso,id); if(!t) return;
  t.status='pending'; t.donePct=0; t.startedAt=null; applyStepProgress(t);
  await saveTasksForDate(iso); touchInteraction(); await checkAndAwardBadges(); render();
}
async function toggleDone(iso, id){
  const t = findTask(iso,id); if(!t || t.status==='missed') return;
  return t.status==='done' ? reopenTask(iso,id) : completeTask(iso,id);
}
async function toggleInProgress(iso, id){
  const t = findTask(iso,id); if(!t) return;
  if(t.status==='pending' || t.status==='partial'){ t.status='inprogress'; t.startedAt=Date.now(); }
  else if(t.status==='inprogress'){ t.status = (t.donePct>0)? 'partial' : 'pending'; t.startedAt=null; }
  else return;
  await saveTasksForDate(iso); touchInteraction(); render();
}
async function saveProgress(iso, id, pct, note){
  const t = findTask(iso,id); if(!t) return;
  if(pct>=100) return completeTask(iso,id);
  t.startedAt=null; t.donePct=pct;
  if(pct<=0){ t.status='pending'; t.note=''; } else { t.status='partial'; t.note=note||''; }
  showToast(pct>0? 'İlerleme kaydedildi: %'+pct : 'İlerleme sıfırlandı');
  await saveTasksForDate(iso); touchInteraction(); render();
}
async function postponeTask(iso, id, note){
  const t = findTask(iso,id); if(!t) return;
  await dropTimerIfTask(iso,id);
  t.status='missed'; t.note=note||''; t.startedAt=null; t.donePct=0;
  await saveTasksForDate(iso); render();
}
async function restoreTask(iso, id){
  const t = findTask(iso,id); if(!t) return;
  if(t.movedTo){
    /* Taşınan kopyaya hiç başlanmadıysa kaldırılır, böylece görev iki kez görünmez */
    await ensureDayLoaded(t.movedTo); const copy = findTask(t.movedTo, t.movedId);
    if(copy && copy.status==='pending' && !copy.trackedSec) await removeTasks([{iso:t.movedTo, id:copy.id}]);
    delete t.movedTo; delete t.movedId;
  }
  delete t.dropped; t.status='pending'; t.note=''; applyStepProgress(t); await saveTasksForDate(iso); render();
}
async function deleteTask(iso, id){
  const list = state.tasksByDate[iso]||[]; const idx = list.findIndex(t=>t.id===id); if(idx<0) return;
  const task = list.splice(idx,1)[0];
  await dropTimerIfTask(iso,id);
  await saveTasksForDate(iso);
  showToast('Görev silindi', {label:'Geri al', fn: async ()=>{
    await ensureDayLoaded(iso);
    state.tasksByDate[iso].splice(Math.min(idx, state.tasksByDate[iso].length), 0, task);
    await saveTasksForDate(iso); render();
  }});
  render();
}
async function copyDay(srcIso, targets){
  const src = state.tasksByDate[srcIso]||[];
  const uniq = Array.from(new Set(targets)).filter(d=>d!==srcIso);
  await loadDays(uniq);
  for(const d of uniq){
    state.tasksByDate[d] = (state.tasksByDate[d]||[]).concat(src.map(freshCopy));
    await saveTasksForDate(d);
  }
  showToast(uniq.length+' güne kopyalandı ✓'); render();
}
async function toggleFollow(name){
  const idx = state.follows.indexOf(name);
  if(idx>=0) state.follows.splice(idx,1); else state.follows.push(name);
  await saveFollows(); await checkAndAwardBadges(); render();
}
async function toggleJoker(iso){
  if(state.jokers[iso]){ delete state.jokers[iso]; }
  else{ if(jokersUsedThisMonth()>=JOKER_LIMIT) return; state.jokers[iso]=true; }
  await saveJokers(); await checkAndAwardBadges(); render();
}
