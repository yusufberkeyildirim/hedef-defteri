/* ================= sınav planlayıcı ================= */
async function savePlans(){ await window.storage.set('study-plans', JSON.stringify(state.plans), false); }
function planTasks(id){ const out=[]; Object.keys(state.tasksByDate).sort().forEach(iso=>state.tasksByDate[iso].forEach(t=>{ if(t.planId===id && !t.movedTo) out.push({iso,t}); })); return out; }
function daysUntil(iso){ return dayNumber(iso)-dayNumber(todayISO()); }
function examsHTML(){
  const list = state.plans.filter(p=>p.examDate>=todayISO()).sort((a,b)=>a.examDate<b.examDate?-1:1); if(!list.length) return '';
  return `<div class="exam-card">${list.map(p=>{ const ts=planTasks(p.id), n=daysUntil(p.examDate);
    return `<button class="exam-row" data-plan="${p.id}"><span class="grow"><b>${escapeHTML(p.name)}</b><br><span class="faint" style="font-size:12.5px;">${ts.filter(x=>x.t.status==='done').length}/${ts.length} çalışma tamam</span></span><span class="exam-days">${n===0?'bugün':n===1?'yarın':n+' gün kaldı'}</span></button>`; }).join('')}</div>`;
}
function studyDates(d){
  const out=[]; const last = addDays(d.examDate, d.review? -2 : -1);
  for(let x=d.start; x<=last; x=addDays(x,1)) if(d.days.includes(wdIndex(x))) out.push(x);
  return out;
}
function studyModalHTML(m){
  const d = m.draft;
  if(m.step===2){
    const max = addDays(d.examDate,-1);
    return `<div class="modal-overlay"><div class="modal" id="study-modal-overlay"><h3>Dağılımı kontrol et</h3>
      <div class="sub">${escapeHTML(d.name)} · ${escapeHTML(fmtLong(d.examDate))}. Konu adını veya gününü değiştirebilirsin. Adını silersen o satır eklenmez.</div>
      ${m.rows.map(r=>`<div class="plan-row" data-review="${r.review?1:0}"><input class="pl-t" aria-label="Konu" value="${escapeHTML(r.title)}"/><input class="pl-d" type="date" aria-label="Gün" min="${todayISO()}" max="${max}" value="${r.iso}"/></div>`).join('')}
      <div class="modal-actions"><button class="btn" id="btn-study-back">Geri</button><button class="btn btn-primary" id="btn-study-save">Plana ekle</button></div></div></div>`;
  }
  return `<div class="modal-overlay"><div class="modal" id="study-modal-overlay"><h3>Sınav planla</h3>
    <div class="sub">Konuları yaz, sınava kadar olan günlere eşit dağıtalım. Eklemeden önce kontrol edebilirsin.</div>
    <label>Sınavın adı</label><input id="st-name" data-autofocus placeholder="örn. Matematik vizesi" value="${escapeHTML(d.name)}"/>
    <div class="row-2"><div><label>Başlangıç</label><input id="st-start" type="date" min="${todayISO()}" value="${d.start}"/></div><div><label>Sınav tarihi</label><input id="st-exam" type="date" min="${addDays(todayISO(),1)}" value="${d.examDate}"/></div></div>
    <label>Konular (her satıra bir konu)</label><textarea id="st-topics" rows="5" placeholder="Limit&#10;Türev&#10;İntegral">${escapeHTML(d.topics)}</textarea>
    <label>Hangi günler çalışacaksın?</label>${weekdayPicker('st-day', d.days)}
    <label>Konu başına süre (dakika)</label><input id="st-dur" type="number" min="5" step="5" value="${d.dur}"/>
    <div class="check-list" style="margin-top:12px;"><label class="chk"><input type="checkbox" id="st-review" ${d.review?'checked':''}/> Sınavdan önceki gün genel tekrar olsun</label></div>
    <div class="note" id="st-err" role="alert" style="color:var(--spor); margin:10px 0 0;">${escapeHTML(m.error||'')}</div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-study">Vazgeç</button><button class="btn btn-primary" id="btn-study-next">Günlere dağıt</button></div></div></div>`;
}
function openStudy(){ state.studyModal = {step:1, draft:{name:'', start:todayISO(), examDate:'', topics:'', days:[0,1,2,3,4,5,6], dur:45, review:true}}; render(); }
function buildStudyRows(d){
  const topics = d.topics.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  if(!d.name) return {error:'Sınavın adını yaz.'}; if(!d.examDate || d.examDate<=todayISO()) return {error:'Bugünden sonraki bir sınav tarihi seç.'};
  if(!d.start || d.start<todayISO()) return {error:'Başlangıç bugün veya sonrası olmalı.'}; if(!topics.length) return {error:'En az bir konu yaz.'};
  const dates = studyDates(d); if(!dates.length) return {error:'Seçtiğin günlerde sınava kadar boş gün kalmıyor. Daha fazla gün seç veya genel tekrarı kapat.'};
  const rows = topics.map((t,i)=>({title:t, iso:dates[Math.floor(i*dates.length/topics.length)]}));
  if(d.review) rows.push({title:'Genel tekrar', iso:addDays(d.examDate,-1), review:true});
  return {rows};
}
async function commitStudy(d, rows){
  state.studyModal = null; const weight = await weightWithIndicator('ders', d.name, d.dur, 'auto'); const planId = uid();
  const added = await bulkAdd(rows.map(r=>({iso:r.iso, task:newTask(Object.assign({title:r.title, subtitle:d.name, durationMin:d.dur, weight, planId}, r.review?{review:true}:{}))})));
  state.plans.push({id:planId, name:d.name, examDate:d.examDate, createdAt:Date.now()}); await savePlans(); touchInteraction();
  showToast(rows.length+' çalışma günlere dağıtıldı', undoAdd(added, async ()=>{ state.plans=state.plans.filter(p=>p.id!==planId); await savePlans(); })); render();
}
function planModalHTML(id){
  const p = state.plans.find(x=>x.id===id); if(!p) return ''; const ts = planTasks(id);
  return `<div class="modal-overlay"><div class="modal" id="plan-modal-overlay"><h3>${escapeHTML(p.name)}</h3><div class="sub">Sınav: ${escapeHTML(fmtLong(p.examDate))}</div>
    ${ts.map(x=>`<button class="sr-item" data-hit="${x.iso}::${x.t.id}">${x.t.status==='done'?'✓ ':''}${escapeHTML(x.t.title)}<small>${escapeHTML(fmtLong(x.iso))}${x.t.status==='missed'?' · ertelendi':x.t.donePct>0&&x.t.status!=='done'?' · %'+x.t.donePct:''}</small></button>`).join('') || '<div class="note">Bu plana bağlı görev kalmadı.</div>'}
    <div class="modal-actions"><button class="btn" id="btn-del-plan">Planı sil</button><button class="btn btn-primary" id="btn-close-plan">Kapat</button></div></div></div>`;
}
async function deletePlan(id){
  const rest = planTasks(id).filter(x=>x.t.status==='pending'); await removeTasks(rest.map(x=>({iso:x.iso, id:x.t.id})));
  state.plans = state.plans.filter(p=>p.id!==id); await savePlans(); showToast('Plan silindi'); render();
}

/* ================= konu tekrarı (1-7-30 gün) ================= */
async function planReviews(iso, id){
  const t = findTask(iso,id); if(!t) return; const w = Math.round(DIFF.low*0.25*100)/100; const base = iso>todayISO()? iso : todayISO();
  const days = [1,7,30].map(n=>addDays(base,n));
  const added = await bulkAdd(days.map(d=>({iso:d, task:newTask({title:'Tekrar: '+t.title, subtitle:t.subtitle, durationMin:15, weight:w, difficulty:'low', catKey:t.catKey, review:true})})));
  t.reviewPlanned = true; await saveTasksForDate(iso);
  showToast('Tekrarlar eklendi: '+days.map(fmtShort).join(', '), undoAdd(added, async ()=>{ const x=findTask(iso,id); if(x){ delete x.reviewPlanned; await saveTasksForDate(iso); } })); render();
}
