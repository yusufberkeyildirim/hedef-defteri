/* ================= pano / takip ================= */
async function refreshBoard(){
  const el = document.getElementById('board-list'); if(!el) return;
  try{
    if(state.profile.joinBoard && state.profile.displayName) await window.storage.set('board:'+state.profile.displayName, JSON.stringify({displayName:state.profile.displayName, streak:computeStreak(), weeklyPct:weeklyAverage(weekDates(0))||0}), true);
    const list = await window.storage.list('board:', true);
    const keys = (list && list.keys) || []; const rows = [];
    for(const k of keys){ try{ const r = await window.storage.get(k, true); if(r) rows.push(JSON.parse(r.value)); }catch(e){} }
    rows.sort((a,b)=> (b.streak-a.streak) || (b.weeklyPct-a.weeklyPct));
    const myName = state.profile.displayName;
    el.innerHTML = rows.length===0 ? `<div class="faint" style="font-size:13.5px;">Henüz kimse katılmamış.</div>` :
      rows.map(r=>{
        const isSelf = r.displayName===myName; const following = state.follows.includes(r.displayName);
        return `<div class="board-row"><span class="name">${escapeHTML(r.displayName)}${isSelf?' (sen)':''}</span>
        <span style="display:flex; align-items:center; gap:10px;"><span class="mono">🔥 ${r.streak} · %${r.weeklyPct}</span>
        ${isSelf?'':`<button class="btn btn-sm" data-follow="${escapeHTML(r.displayName)}">${following?'Takibi bırak':'Takip et'}</button>`}</span></div>`;
      }).join('');
    el.querySelectorAll('[data-follow]').forEach(b=>{ b.onclick=()=>toggleFollow(b.getAttribute('data-follow')); });
  }catch(e){ el.innerHTML = `<div class="faint" style="font-size:13.5px;">Pano şu anda yüklenemedi.</div>`; }
}
async function refreshFollows(){
  const el = document.getElementById('follow-list'); if(!el) return;
  if(state.follows.length===0){ el.innerHTML = `<div class="faint" style="font-size:13.5px;">Henüz kimseyi takip etmiyorsun. Skor tahtasından birini takip edebilirsin.</div>`; return; }
  const rows = [];
  for(const name of state.follows){
    try{ const r = await window.storage.get('board:'+name, true); rows.push(r? JSON.parse(r.value): {displayName:name, notFound:true}); }
    catch(e){ rows.push({displayName:name, notFound:true}); }
  }
  el.innerHTML = rows.map(r=>`<div class="board-row"><span class="name">${escapeHTML(r.displayName)}</span>
    <span style="display:flex; align-items:center; gap:10px;">
    ${r.notFound? `<span class="faint" style="font-size:12.5px;">panoda değil</span>` : `<span class="mono">🔥 ${r.streak} · %${r.weeklyPct}</span>`}
    <button class="btn btn-sm" data-unfollow="${escapeHTML(r.displayName)}">Takibi bırak</button></span></div>`).join('');
  el.querySelectorAll('[data-unfollow]').forEach(b=>{ b.onclick=()=>toggleFollow(b.getAttribute('data-unfollow')); });
}
