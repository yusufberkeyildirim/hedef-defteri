/* ================= şerit ipucu ================= */
function hideTip(){ const el = document.getElementById('ribbon-tip'); if(el) el.remove(); }
function showTip(seg){
  hideTip(); const [iso,id] = splitKey(seg,'data-seg'); const t = findTask(iso,id); if(!t) return;
  const total = dayStats(iso).total||1; const el = document.createElement('div'); el.id='ribbon-tip'; el.className='ribbon-tip'; el.setAttribute('role','tooltip');
  const st = t.status==='done'? 'tamamlandı' : t.status==='missed'? 'ertelendi' : '%'+Math.round(taskFrac(t)*100)+' yapıldı';
  el.innerHTML = `<b>${escapeHTML(t.title)}</b><small>${escapeHTML(catInfo(t.catKey).label)} · ${st} · gün payı %${Math.round(t.weight/total*100)}</small>`;
  document.body.appendChild(el);
  const r = seg.getBoundingClientRect(), w = el.offsetWidth, h = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(window.innerWidth-w-8, r.left+r.width/2-w/2))+'px';
  el.style.top = (r.top-h-8>4 ? r.top-h-8 : r.bottom+8)+'px';
}
function bindRibbon(){
  document.querySelectorAll('[data-seg]').forEach(s=>{
    s.onpointerenter = e=>{ if(e.pointerType==='mouse') showTip(s); };
    s.onpointerleave = e=>{ if(e.pointerType==='mouse') hideTip(); };
    s.onclick = e=>{ e.stopPropagation(); showTip(s); };
    s.onfocus = ()=>showTip(s); s.onblur = hideTip;
  });
}
