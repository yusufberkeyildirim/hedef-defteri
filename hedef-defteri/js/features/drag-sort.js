/* ================= sıralama ve sürükle-bırak ================= */
function orderedTasks(tasks){
  const cats = allCats().map(c=>c.key); const known = cats.reduce((a,k)=>a.concat(sortTasks(tasks.filter(t=>t.catKey===k))),[]);
  return known.concat(tasks.filter(t=>!cats.includes(t.catKey)));
}
async function reorderTasks(iso, ids){
  const list = state.tasksByDate[iso]; const slots = []; list.forEach((t,i)=>{ if(ids.includes(t.id)) slots.push(i); });
  const picked = ids.map(id=>list.find(t=>t.id===id)); slots.forEach((s,i)=>{ list[s]=picked[i]; });
  await saveTasksForDate(iso);
}
function bindDrag(h){
  const [iso,id] = splitKey(h,'data-drag'); const row = h.closest('.task-row'); const block = row.parentElement;
  const free = ()=>Array.from(block.querySelectorAll('.task-row[data-free]'));
  const idsOf = rows=>rows.map(r=>r.getAttribute('data-row').split('::')[1]);
  h.onkeydown = async e=>{
    if(e.key!=='ArrowUp' && e.key!=='ArrowDown') return; e.preventDefault();
    const ids = idsOf(free()); const i = ids.indexOf(id), j = i+(e.key==='ArrowUp'?-1:1); if(j<0||j>=ids.length) return;
    ids.splice(i,1); ids.splice(j,0,id); await reorderTasks(iso,ids); render();
    const again = document.querySelector(`[data-drag="${iso}::${id}"]`); if(again) again.focus();
  };
  h.onpointerdown = e=>{
    if(e.button) return; e.preventDefault();
    const rows = free(), from = rows.indexOf(row); const y0 = e.clientY+window.scrollY; const tops = rows.map(r=>r.offsetTop), hs = rows.map(r=>r.offsetHeight); let to = from;
    state.dragging = true; row.classList.add('dragging'); block.classList.add('drag-active'); h.setPointerCapture(e.pointerId);
    const move = ev=>{
      if(ev.clientY<70) window.scrollBy(0,-10); else if(ev.clientY>window.innerHeight-90) window.scrollBy(0,10);
      const dy = ev.clientY+window.scrollY-y0; row.style.transform = `translateY(${dy}px)`; const top = tops[from]+dy, bottom = top+hs[from]; to = from;
      rows.forEach((r,i)=>{ if(i===from) return; const mid = tops[i]+hs[i]/2; let shift = 0;
        if(i>from && bottom>mid){ shift=-hs[from]; to=Math.max(to,i); } if(i<from && top<mid){ shift=hs[from]; to=Math.min(to,i); }
        r.style.transform = shift? `translateY(${shift}px)` : ''; });
    };
    const finish = async ok=>{
      h.onpointermove = h.onpointerup = h.onpointercancel = null; state.dragging = false;
      if(ok && to!==from){ const ids = idsOf(rows); ids.splice(from,1); ids.splice(to,0,id); await reorderTasks(iso,ids); }
      render();
    };
    h.onpointermove = move; h.onpointerup = ()=>finish(true); h.onpointercancel = ()=>finish(false);
  };
}
