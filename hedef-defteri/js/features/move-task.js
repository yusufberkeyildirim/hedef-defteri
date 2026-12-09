/* ================= taşıma ================= */
async function moveTask(iso, id, target, note, quiet){
  const t = findTask(iso,id); if(!t || target===iso) return null;
  await ensureDayLoaded(target); await dropTimerIfTask(iso,id);
  if(iso>todayISO()){
    /* Henüz gelmemiş bir günün planı değişiyor: geçmiş kaydı gerekmez, görev olduğu gibi taşınır */
    const idx = state.tasksByDate[iso].indexOf(t); state.tasksByDate[iso].splice(idx,1); state.tasksByDate[target].push(t);
    await saveTasksForDate(target); await saveTasksForDate(iso);
    const undo = async ()=>{
      const cur = findTask(target,id); if(!cur) return;
      state.tasksByDate[target] = state.tasksByDate[target].filter(x=>x.id!==id); state.tasksByDate[iso].splice(Math.min(idx,state.tasksByDate[iso].length),0,cur);
      await saveTasksForDate(iso); await saveTasksForDate(target);
    };
    if(!quiet){ showToast('Görev '+fmtShort(target)+' gününe taşındı', {label:'Geri al', fn:async ()=>{ await undo(); render(); }}); render(); }
    return undo;
  }
  const before = JSON.stringify(t);
  const p = (t.status==='partial' || t.status==='inprogress') && t.donePct>0 ? Math.min(99,t.donePct)/100 : 0;
  const copy = freshCopy(t); copy.movedFrom = iso; if(t.planId) copy.planId = t.planId;
  if(p>0){
    /* Yapılan kısım eski günde kalır, yeni güne yalnızca kalan taşınır */
    const left = stepsOf(t).filter(s=>!s.done);
    if(left.length) copy.subtasks = left.map(s=>({id:uid(), text:s.text, done:false})); else delete copy.subtasks;
    if(t.durationMin) copy.durationMin = Math.max(5, Math.round(t.durationMin*(1-p)/5)*5);
    copy.weight = Math.max(0.05, Math.round(t.weight*(1-p)*100)/100);
    t.status = 'partial';
  } else { t.status = 'missed'; t.donePct = 0; }
  t.startedAt = null; if(note || t.status==='missed') t.note = note||'';
  t.movedTo = target; t.movedId = copy.id;
  state.tasksByDate[target].push(copy);
  await saveTasksForDate(target); await saveTasksForDate(iso); touchInteraction();
  const undo = async ()=>{
    await removeTasks([{iso:target, id:copy.id}]);
    const list = state.tasksByDate[iso]; const i = list.findIndex(x=>x.id===id); if(i>=0) list[i] = JSON.parse(before);
    await saveTasksForDate(iso);
  };
  if(!quiet){ showToast((p>0?'Kalanı ':'Görev ')+fmtShort(target)+' gününe taşındı', {label:'Geri al', fn:async ()=>{ await undo(); render(); }}); render(); }
  return undo;
}
