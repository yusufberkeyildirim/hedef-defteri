/* ---- hatırlatıcılar ---- */
function notifCfg(){ return Object.assign({enabled:false, dailyTime:'20:00', taskTimes:true}, (state.profile && state.profile.notif) || {}); }
function notify(title, body){
  const cfg = notifCfg(); let sent = false;
  if(cfg.enabled && 'Notification' in window && Notification.permission==='granted'){
    try{ new Notification(title, {body:body||'', tag:'hedef-defteri'}); sent = true; }catch(e){}
  }
  if(!sent || document.visibilityState==='visible'){ showToast(title+(body?' — '+body:''), null, 5000); if(!busyUI()) render(); }
}
function tickReminders(){
  if(!state.profile || !state.loaded) return;
  const cfg = notifCfg(); if(!cfg.enabled) return;
  const now = new Date(); const nowMin = now.getHours()*60+now.getMinutes(); const today = todayISO();
  const st = dayStats(today);
  if(cfg.dailyTime){
    const p = cfg.dailyTime.split(':').map(Number); const dMin = p[0]*60+p[1];
    if(nowMin>=dMin && nowMin<dMin+60 && state.profile.lastDailyNotified!==today && st.tasks.length>0 && st.pct!==100){
      state.profile.lastDailyNotified = today; saveProfile();
      const left = st.tasks.filter(t=>t.status!=='done' && t.status!=='missed').length;
      notify('Bugünkü plan: %'+st.pct, left+' görev seni bekliyor. '+MOTIVATION[Math.floor(Math.random()*MOTIVATION.length)]);
    }
  }
  if(cfg.taskTimes){
    st.tasks.forEach(t=>{
      if(!t.time || ['done','missed','inprogress'].includes(t.status)) return;
      const p = t.time.split(':').map(Number); const tMin = p[0]*60+p[1]; const k = today+'::'+t.id;
      if(nowMin>=tMin && nowMin<tMin+10 && !state.notifiedKeys[k]){ state.notifiedKeys[k]=1; notify('Zamanı geldi: '+t.title, t.subtitle||'Başlamak için dokun.'); }
    });
  }
}
