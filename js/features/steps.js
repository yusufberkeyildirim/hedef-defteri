/* ================= adımlar (alt görevler) ================= */
function stepsOf(t){ return Array.isArray(t.subtasks)? t.subtasks : []; }
function applyStepProgress(t){
  const list = stepsOf(t); if(!list.length) return;
  const d = list.filter(s=>s.done).length;
  t.donePct = d===list.length ? 99 : Math.round(d/list.length*100);
  if(t.status!=='inprogress') t.status = t.donePct>0 ? 'partial' : 'pending';
}
async function toggleStep(iso, id, stepId){
  const t = findTask(iso,id); if(!t) return; const s = stepsOf(t).find(x=>x.id===stepId); if(!s) return;
  s.done = !s.done;
  if(t.status!=='done' && t.status!=='missed'){
    applyStepProgress(t);
    if(s.done && stepsOf(t).every(x=>x.done)){
      state.confirmModal = {title:'Tüm adımlar bitti', text:`“${t.title}” görevi tamamlandı olarak işaretlensin mi?`, okLabel:'Tamamla', cancelLabel:'Henüz değil', onOk:()=>completeTask(iso,id)};
    }
  }
  await saveTasksForDate(iso); touchInteraction(); render();
}
function stepListHTML(iso, t){
  const off = t.status==='missed'? 'disabled':'';
  return `<div class="sub-list">${stepsOf(t).map(s=>`<label class="sub-item ${s.done?'done':''}"><input type="checkbox" data-step="${iso}::${t.id}::${s.id}" ${s.done?'checked':''} ${off}/><span>${escapeHTML(s.text)}</span></label>`).join('')}</div>`;
}
function stepsHTML(iso, t){
  const list = stepsOf(t); if(!list.length) return '';
  const key = iso+'::'+t.id; const open = !!state.openSteps[key];
  return `<button class="sub-toggle" data-steps="${key}" aria-expanded="${open}">${list.filter(s=>s.done).length}/${list.length} adım ${open?'▴':'▾'}</button>${open? stepListHTML(iso,t) : ''}`;
}
function stepRowHTML(s){
  return `<div class="sub-ed-row" data-sid="${s.id}" data-done="${s.done?1:0}"><input value="${escapeHTML(s.text)}" aria-label="Adım"/><button type="button" class="mini-btn" data-act="up" aria-label="Yukarı taşı">↑</button><button type="button" class="mini-btn" data-act="down" aria-label="Aşağı taşı">↓</button><button type="button" class="mini-btn" data-act="del" aria-label="Adımı sil">×</button></div>`;
}
function stepEditorHTML(list, srcId, hint){
  return `<label>Adımlar (opsiyonel)</label><div id="sub-ed"><div id="sub-ed-list">${(list||[]).map(stepRowHTML).join('')}</div>
    <div class="sub-ed-add"><input id="sub-new" placeholder="${escapeHTML(hint||'örn. Konu anlatımını izle')}"/><button type="button" class="btn" id="sub-add">Ekle</button></div>
    <button type="button" class="link-btn" id="sub-convert" data-src="${srcId}">Yukarıdaki satırları adıma çevir</button></div>`;
}
function bindStepEditor(){
  const box = document.getElementById('sub-ed'); if(!box) return;
  const list = document.getElementById('sub-ed-list'), inp = document.getElementById('sub-new');
  const push = text=>{ const v=text.trim(); if(v) list.insertAdjacentHTML('beforeend', stepRowHTML({id:uid(), text:v, done:false})); };
  const sync = ()=>{ const rows=Array.from(list.children); rows.forEach((r,i)=>{ r.querySelector('[data-act=up]').disabled=i===0; r.querySelector('[data-act=down]').disabled=i===rows.length-1; }); };
  document.getElementById('sub-add').onclick = ()=>{ push(inp.value); inp.value=''; inp.focus(); sync(); };
  inp.onkeydown = e=>{ if(e.key==='Enter'){ e.preventDefault(); push(inp.value); inp.value=''; sync(); } };
  list.onclick = e=>{
    const b = e.target.closest('[data-act]'); if(!b) return; const row = b.closest('.sub-ed-row'); const a = b.getAttribute('data-act');
    if(a==='del') row.remove();
    if(a==='up' && row.previousElementSibling) list.insertBefore(row, row.previousElementSibling);
    if(a==='down' && row.nextElementSibling) list.insertBefore(row.nextElementSibling, row);
    sync();
  };
  document.getElementById('sub-convert').onclick = e=>{
    const src = document.getElementById(e.target.getAttribute('data-src')); if(!src) return;
    let parts = src.value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(parts.length===1) parts = parts[0].split(/[,;]\s+/).map(x=>x.trim()).filter(Boolean);
    const have = new Set(Array.from(list.querySelectorAll('input')).map(i=>i.value.trim()));
    parts.filter(p=>!have.has(p)).forEach(push); sync();
  };
  sync();
}
function readStepEditor(){
  const box = document.getElementById('sub-ed'); if(!box) return undefined;
  const out = Array.from(box.querySelectorAll('.sub-ed-row')).map(r=>({id:r.dataset.sid, text:r.querySelector('input').value.trim(), done:r.dataset.done==='1'})).filter(s=>s.text);
  const extra = document.getElementById('sub-new').value.trim(); if(extra) out.push({id:uid(), text:extra, done:false});
  return out;
}
