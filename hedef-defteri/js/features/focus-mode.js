/* ================= odak modu ================= */
let wakeLock = null, focusFs = false;
async function keepAwake(){ try{ if(navigator.wakeLock && state.focus && document.visibilityState==='visible') wakeLock = await navigator.wakeLock.request('screen'); }catch(e){} }
function enterFocus(){
  if(!state.timer) return; state.focus = true; render(); keepAwake();
  const el = document.documentElement; if(el.requestFullscreen) el.requestFullscreen().then(()=>{ focusFs=true; }).catch(()=>{});
}
function leaveFocus(){
  if(!state.focus) return; state.focus = false;
  if(wakeLock){ try{ wakeLock.release(); }catch(e){} wakeLock = null; }
  focusFs = false; if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(()=>{});
}
function focusFrac(tm, t){
  const len = timerPhaseLen(tm) || (t.durationMin? t.durationMin*60000 : 0);
  return len? Math.max(0, Math.min(1, timerElapsed(tm)/len)) : 0;
}
function focusHTML(){
  const tm = state.timer; const t = tm && findTask(tm.iso, tm.taskId); if(!t) return '';
  const C = 2*Math.PI*96;
  return `<div class="focus" role="dialog" aria-label="Odak modu" style="--cat:${catInfo(t.catKey).color};"><div class="focus-in">
    <h2>${escapeHTML(t.title)}</h2>${t.subtitle? `<div class="focus-sub">${escapeHTML(t.subtitle)}</div>`:''}
    <div class="focus-ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle class="trk" cx="100" cy="100" r="96"/><circle class="val" id="focus-val" cx="100" cy="100" r="96" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-focusFrac(tm,t))}"/></svg>
      <div class="mid"><span class="clk" id="focus-clock">${timerDisplay(tm)}</span><span class="phs">${timerLabel(tm)}${tm.runStart?'':' · duraklatıldı'}</span></div></div>
    ${stepsOf(t).length? stepListHTML(tm.iso,t) : ''}
    <div class="focus-btns">${tm.runStart? '<button class="btn" data-tm="pause">Duraklat</button>' : '<button class="btn" data-tm="resume">Devam</button>'}<button class="btn btn-primary" data-tm="stop">Bitir</button><button class="btn" id="focus-exit">Çık</button></div>
  </div></div>`;
}
document.addEventListener('fullscreenchange', ()=>{ if(!document.fullscreenElement && state.focus && focusFs){ leaveFocus(); render(); } });
document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible' && state.focus) keepAwake(); });
