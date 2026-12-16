document.addEventListener('click', e=>{
  hideTip();
  if(state.menuOpen && !e.target.closest('[data-menu-root]')){ state.menuOpen=null; render(); }
});
document.addEventListener('keydown', e=>{
  if(e.key==='Escape' && (anyModalOpen() || state.menuOpen)){ closeAllModals(); state.menuOpen=null; render(); }
  else if(e.key==='Escape' && state.focus){ leaveFocus(); render(); }
});
window.addEventListener('scroll', hideTip, {passive:true});
setInterval(tickNowLine, 30000);

if('serviceWorker' in navigator && /^https?:$/.test(location.protocol)){
  window.addEventListener('load', ()=>{ navigator.serviceWorker.register('sw.js').catch(()=>{}); });
}
loadAll();
/* ================= klavye kısayolları ================= */
document.addEventListener('keydown', e => {
  const yaziYaziyor = e.target.matches('input, textarea , select');
  if(yaziYaziyor || anyModalOpen() || state.focus || !state.profile) return;
  if(e.ctrlKey || e.altKey || e.metaKey) return;

  if(e.key === 't'){
    state.tab = 'today';
    selectDay(todayISO());
  }
  if(e.key === 'a'){
    e.preventDefault();
    state.searchModal = true;
    render();
  }
  if(e.key === 'n'){
    e.preventDefault();
    state.pickModal = {dateIso: state.selDate};
    render();
  }
});
