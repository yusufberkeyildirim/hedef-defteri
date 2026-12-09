/* ================= uzun basma / kısa dokunma ================= */
function bindLongPress(el, onConfirm, onShortClick){
  let timer=null, start=0, firedLong=false; const THRESHOLD=650;
  function reset(){ if(timer){ clearInterval(timer); timer=null; } const ring=el.querySelector('.ring'); if(ring) ring.style.setProperty('--p','0%'); }
  function begin(e){
    e.preventDefault(); start=Date.now(); firedLong=false;
    timer=setInterval(()=>{
      const p = Math.min(100, ((Date.now()-start)/THRESHOLD)*100);
      const ring = el.querySelector('.ring'); if(ring) ring.style.setProperty('--p', p+'%');
      if(p>=100){ clearInterval(timer); timer=null; firedLong=true; onConfirm(); }
    },16);
  }
  function end(){
    if(!timer) return;
    const elapsed = Date.now()-start; reset();
    if(!firedLong && elapsed<THRESHOLD && onShortClick) onShortClick();
  }
  el.addEventListener('pointerdown', begin);
  el.addEventListener('pointerup', end);
  el.addEventListener('pointerleave', reset);
  el.addEventListener('pointercancel', reset);
  el.addEventListener('contextmenu', e=>e.preventDefault());
  el.addEventListener('keydown', e=>{ if(e.repeat) return; if(e.key==='Enter'){ e.preventDefault(); if(onShortClick) onShortClick(); } if(e.key===' '){ e.preventDefault(); onConfirm(); } });
}
