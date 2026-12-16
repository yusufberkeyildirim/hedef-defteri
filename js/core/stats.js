/* ================= hesaplamalar ================= */
function taskFrac(t){
  if(t.status==='done') return 1;
  if(t.status==='missed') return 0;
  return Math.max(0, Math.min(100, t.donePct||0))/100;
}
function dayStats(iso){
  const tasks = state.tasksByDate[iso] || [];
  const total = tasks.reduce((s,t)=>s+t.weight,0);
  const done = tasks.reduce((s,t)=>s+t.weight*taskFrac(t),0);
  let pct = null;
  if(tasks.length>0) pct = tasks.every(t=>t.status==='done') ? 100 : Math.min(99, Math.round(done/(total||1)*100));
  return {tasks, total, done, pct};
}
function streakGoal(){ return (state.profile && state.profile.streakGoal) || 100; }
function dayCounts(iso){const p = dayStats(iso).pct; return p!==null && p>=streakGoal(); }
  function activeDaysThisMonth(){
    const month = todayISO().slice(0,7);
    return Object.keys(state.tasksByDate).filter(iso => iso.startsWith(month) && iso<=todayISO() && dayStats(iso).pct>0).length;
  }

function computeStreak(){
  
  let n=0, gap=0;
  for(let i=1;i<3650;i++){
    const iso = isoOfDaysAgo(i); const st = dayStats(iso);
    if(dayCounts(iso) || state.jokers[iso]){ n++; gap=0; } else if(st.pct===null){ if(++gap>=LOAD_PAST) break; } else break;
  }
  return n;
}
function hasEverPerfectDay(){ return Object.keys(state.tasksByDate).some(iso=> iso<=todayISO() && dayStats(iso).pct===100); }
function hasAnyPerfectWeek(){
  for(let w=0; w<=4; w++){
    const stats = weekDates(-w).filter(d=>d<=todayISO()).map(d=> (state.jokers[d]? 100 : dayStats(d).pct)).filter(p=>p!==null);
    if(stats.length>0 && stats.every(p=>p===100)) return true;
  }
  return false;
}
function weeklyAverage(dates){
  const vals = dates.filter(d=>d<=todayISO()).map(d=>dayStats(d).pct).filter(p=>p!==null);
  return vals.length? Math.round(vals.reduce((a,b)=>a+b,0)/vals.length) : null;
}
function totalCompletedTasks(){
  return Object.values(state.tasksByDate).reduce((s,list)=> s + list.filter(t=>t.status==='done').length, 0);
}
function jokersUsedThisMonth(){
  const mk = todayISO().slice(0,7);
  return Object.keys(state.jokers).filter(iso=>iso.startsWith(mk)).length;
}
function categoryStats(days){
  const map = {};
  for(let i=0;i<days;i++){
    (state.tasksByDate[isoOfDaysAgo(i)]||[]).forEach(t=>{
      const m = map[t.catKey] || (map[t.catKey]={total:0, done:0});
      m.total += t.weight; m.done += t.weight*taskFrac(t);
    });
  }
  return Object.keys(map).map(k=>({key:k, pct:Math.round(map[k].done/map[k].total*100)}));
}
async function checkAndAwardBadges(){
  const conditions = {
    welcome:true, first_streak:hasEverPerfectDay(), streak_7:computeStreak()>=7, streak_30:computeStreak()>=30,
    weekly_100:hasAnyPerfectWeek(), custom_category:customCats.length>0,
    board_join:!!(state.profile && state.profile.joinBoard), first_follow:state.follows.length>0,
  };
  let changed=false;
  for(const id in conditions){ if(conditions[id] && !state.earnedBadges[id]){ state.earnedBadges[id]=Date.now(); changed=true; } }
  if(changed) await window.storage.set('earned-badges', JSON.stringify(state.earnedBadges), false);
}
