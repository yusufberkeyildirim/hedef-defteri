/* ================= zamanlayıcı, hatırlatıcı, takvim ================= */
function pad2(n){ return String(n).padStart(2,'0'); }
function fmtClock(ms){ const sec=Math.max(0,Math.floor(ms/1000)); return pad2(Math.floor(sec/60))+':'+pad2(sec%60); }
function fmtDur(sec){ const h=Math.floor(sec/3600), m=Math.floor((sec%3600)/60); return h>0? h+' sa'+(m? ' '+m+' dk' : '') : m+' dk'; }
function persistTimer(){ try{ window.storage.set('active-timer', JSON.stringify(state.timer||{}), false); }catch(e){} }
function timerLabel(tm){ return tm.mode==='five'? '5 dakikalık başlangıç' : tm.mode==='pomo'? (tm.phase==='work'?'Pomodoro · odak':'Pomodoro · mola') : 'Serbest sayaç'; }
function timerPhaseLen(tm){ return tm.mode==='five' ? FIVE_LEN : tm.mode==='pomo' ? (tm.phase==='work'? POMO_WORK : POMO_BREAK) : null; }
function timerElapsed(tm){ return tm.phaseDoneMs + (tm.runStart? Date.now()-tm.runStart : 0); }
function timerDisplay(tm){ const len=timerPhaseLen(tm); return fmtClock(len? len-timerElapsed(tm) : timerElapsed(tm)); }
async function commitSeg(tm, ms){
  if(!tm || tm.phase!=='work' || ms<=0) return;
  await ensureDayLoaded(tm.iso);
  const t = findTask(tm.iso, tm.taskId); if(!t) return;
  t.trackedSec = (t.trackedSec||0) + Math.round(ms/1000);
  await saveTasksForDate(tm.iso);
}
async function dropTimerIfTask(iso, id){
  const tm = state.timer; if(!tm || tm.iso!==iso || tm.taskId!==id) return;
  if(tm.runStart) await commitSeg(tm, Date.now()-tm.runStart);
  state.timer = null; persistTimer(); document.title = 'Hedef Defteri';
}
async function startTimer(iso, id, mode){
  if(state.timer) await dropTimerIfTask(state.timer.iso, state.timer.taskId);
  const t = findTask(iso,id); if(!t) return;
  if(t.status==='pending' || t.status==='partial'){ t.status='inprogress'; t.startedAt=Date.now(); await saveTasksForDate(iso); }
  state.timer = {iso, taskId:id, mode, phase:'work', runStart:Date.now(), phaseDoneMs:0, lastBeat:Date.now()};
  persistTimer(); render();
}
async function pauseTimer(){
  const tm = state.timer; if(!tm || !tm.runStart) return;
  const seg = Date.now()-tm.runStart; await commitSeg(tm, seg);
  tm.phaseDoneMs += seg; tm.runStart = null; persistTimer(); render();
}
async function resumeTimer(){
  const tm = state.timer; if(!tm || tm.runStart) return;
  if(tm.mode==='five' && timerElapsed(tm)>=FIVE_LEN){ tm.mode='free'; tm.ask=false; }
  tm.runStart = Date.now(); tm.lastBeat = Date.now(); persistTimer(); render();
}
async function stopTimer(){
  const tm = state.timer; if(!tm) return;
  if(tm.runStart) await commitSeg(tm, Date.now()-tm.runStart);
  const iso = tm.iso, id = tm.taskId;
  state.timer = null; persistTimer(); document.title = 'Hedef Defteri';
  if(findTask(iso,id)) state.progressModal = {iso, taskId:id};
  render();
}
async function finishPhase(){
  const tm = state.timer; if(!tm) return; const len = timerPhaseLen(tm);
  if(tm.mode==='five'){
    await commitSeg(tm, len - tm.phaseDoneMs); tm.phaseDoneMs = len; tm.runStart = null; tm.ask = true; persistTimer();
    notify('5 dakika doldu', 'Devam mı, yeter mi?'); if(!busyUI()) render(); return;
  }
  if(tm.phase==='work'){
    await commitSeg(tm, len - tm.phaseDoneMs);
    tm.phase='break'; tm.phaseDoneMs=0; tm.runStart=Date.now(); tm.lastBeat=Date.now();
    notify('Odak turu bitti 🎉', '5 dakika mola ver.');
  } else {
    tm.phase='work'; tm.phaseDoneMs=0; tm.runStart=Date.now(); tm.lastBeat=Date.now();
    notify('Mola bitti', 'Yeni odak turuna başlayabilirsin.');
  }
  persistTimer(); if(!busyUI()) render();
}
async function timerTick(){
  const tm = state.timer; if(!tm) return;
  const el = document.getElementById('timer-display'); if(el) el.textContent = timerDisplay(tm);
  document.querySelectorAll('[data-live]').forEach(x=>{ x.textContent = timerDisplay(tm); });
  const fc = document.getElementById('focus-clock'); if(fc) fc.textContent = timerDisplay(tm);
  const fv = document.getElementById('focus-val'), ft = findTask(tm.iso, tm.taskId); if(fv && ft) fv.style.strokeDashoffset = 2*Math.PI*96*(1-focusFrac(tm,ft));
  if(tm.ask && !busyUI()){
    tm.ask = false; persistTimer();
    state.confirmModal = {title:'5 dakika doldu', text:'Başlamak en zoruydu. Devam mı, yeter mi?', okLabel:'Devam et', cancelLabel:'Bu kadar yeter', onOk:resumeTimer, onCancel:stopTimer}; render(); return;
  }
  document.title = (tm.runStart? '⏱ ':'⏸ ')+timerDisplay(tm)+' · Hedef Defteri';
  if(tm.runStart && Date.now()-(tm.lastBeat||0) > 15000){ tm.lastBeat = Date.now(); persistTimer(); }
  const len = timerPhaseLen(tm);
  if(tm.runStart && len && timerElapsed(tm)>=len && !phaseBusy){ phaseBusy=true; try{ await finishPhase(); } finally{ phaseBusy=false; } }
}
function ensureTimerInterval(){
  if(state.timer && !timerInterval){ timerInterval = setInterval(timerTick, 1000); }
  if(!state.timer && timerInterval){ clearInterval(timerInterval); timerInterval=null; }
}
function timerBarHTML(){
  const tm = state.timer; if(!tm) return '';
  const t = findTask(tm.iso, tm.taskId); if(!t) return '';
  return `<div class="timer-bar"><div class="tt">${escapeHTML(t.title)}<small>${timerLabel(tm)}${tm.runStart?'':' · duraklatıldı'}</small></div>
    <span class="tm" id="timer-display">${timerDisplay(tm)}</span>
    <div class="tm-btns"><button id="tm-focus">Odak modu</button>${tm.runStart? '<button id="tm-pause">Duraklat</button>' : '<button id="tm-resume">Devam</button>'}
    <button class="solid" id="tm-stop">Bitir</button></div></div>`;
}
function timerModalHTML(m){
  const t = findTask(m.iso, m.taskId); if(!t) return '';
  return `<div class="modal-overlay"><div class="modal" id="timer-modal-overlay"><h3>Zamanlayıcı</h3>
    <div class="sub">${escapeHTML(t.title)}</div>
    <div class="pick-list">
      <button class="pick-item" data-start-timer="five"><span><b>5 dakika başla</b><small>Sadece başlamak için. Süre dolunca devam edip etmeyeceğini sorar</small></span></button>
      <button class="pick-item" data-start-timer="free"><span><b>Serbest sayaç</b><small>Durdurana kadar çalışılan süreyi sayar</small></span></button>
      <button class="pick-item" data-start-timer="pomo"><span><b>Pomodoro</b><small>25 dk odak + 5 dk mola, otomatik geçiş</small></span></button>
    </div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-timer">Vazgeç</button></div></div></div>`;
}
