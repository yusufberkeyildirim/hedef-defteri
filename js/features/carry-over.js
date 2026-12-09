/* ================= dünden kalanlar ================= */
function carryItems(){
  const out = []; for(let n=1;n<=3;n++){ const iso=isoOfDaysAgo(n);
    (state.tasksByDate[iso]||[]).forEach(t=>{ if(!['pending','partial','inprogress'].includes(t.status) || t.movedTo || t.dropped || t.subtype==='ogun') return;
      if(state.timer && state.timer.iso===iso && state.timer.taskId===t.id) return; out.push({iso,t}); }); }
  return out;
}
function carryHTML(){
  const today = todayISO(); if(state.ui.carryHidden===today) return ''; const items = carryItems(); if(!items.length) return '';
  const only = items.every(x=>x.iso===isoOfDaysAgo(1));
  return `<div class="carry-card"><div class="card-head"><h2 class="h-sm" style="margin:0;">${only?'Dünden kalanlar':'Önceki günlerden kalanlar'}</h2><button class="link-btn" id="carry-hide">Bugün gösterme</button></div>
    ${items.slice(0,6).map(x=>{ const k=x.iso+'::'+x.t.id; return `<div class="carry-row"><span>${escapeHTML(x.t.title)}<small>${escapeHTML(weekdayName(x.iso))}${x.t.donePct>0? ' · %'+x.t.donePct+' yapıldı':''}</small></span><span class="btn-row" style="flex:none;"><button class="chip primary" data-carry-today="${k}">Bugüne al</button><button class="chip" data-postpone="${k}">Başka güne</button><button class="chip" data-carry-drop="${k}">Bırak</button></span></div>`; }).join('')}
    ${items.length>1? `<button class="link-btn" id="carry-all" style="margin-top:8px;">Hepsini bugüne al (${items.length})</button>`:''}</div>`;
}
async function carryAll(){
  const undos = []; for(const x of carryItems()) undos.push(await moveTask(x.iso, x.t.id, todayISO(), '', true));
  showToast(undos.length+' görev bugüne alındı', {label:'Geri al', fn:async ()=>{ for(const u of undos.reverse()) if(u) await u(); render(); }}); render();
}
async function dropCarry(iso, id){
  const t = findTask(iso,id); if(!t) return; const before = JSON.stringify(t);
  if(!(t.donePct>0)){ t.status='missed'; t.donePct=0; } else t.status='partial';
  t.startedAt=null; t.dropped=true; await saveTasksForDate(iso);
  showToast('Görev bırakıldı', {label:'Geri al', fn:async ()=>{ const l=state.tasksByDate[iso]; const i=l.findIndex(x=>x.id===id); if(i>=0){ l[i]=JSON.parse(before); await saveTasksForDate(iso); } render(); }}); render();
}

/* ================= gerçekçi gün uyarısı ================= */
function loadWarningHTML(iso, tasks){
  if(iso<todayISO() || state.ui.loadHidden===iso) return '';
  const plan = tasks.filter(t=>t.status!=='missed').reduce((a,t)=>a+(t.durationMin||0),0); let sum=0, days=0;
  for(let n=1;n<=21;n++){ const l=(state.tasksByDate[isoOfDaysAgo(n)]||[]).filter(t=>t.durationMin); if(!l.length) continue; days++; sum+=l.reduce((a,t)=>a+t.durationMin*taskFrac(t),0); }
  if(days<5) return ''; const avg = sum/days; if(avg<15 || plan<avg*1.4 || plan-avg<45) return '';
  return `<div class="load-note"><span>Bu güne <b>${fmtDur(plan*60)}</b> iş koymuşsun. Son üç haftada günde ortalama <b>${fmtDur(Math.round(avg)*60)}</b> tamamladın. Bir kısmını başka güne almak işini kolaylaştırabilir.</span><button class="link-btn" data-load-hide="${iso}">Tamam</button></div>`;
}
