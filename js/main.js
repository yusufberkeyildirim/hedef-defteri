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
