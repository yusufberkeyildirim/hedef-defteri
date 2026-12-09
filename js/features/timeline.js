/* ================= zaman çizelgesi ================= */
function toMin(hm){ const p=String(hm).split(':').map(Number); return (p[0]||0)*60+(p[1]||0); }
function fromMin(m){ m=Math.min(m,1439); return pad2(Math.floor(m/60))+':'+pad2(m%60); }
function timelineHTML(iso, tasks){
  const timed = sortTasks(tasks.filter(t=>t.time)), loose = tasks.filter(t=>!t.time);
  const cats = allCats().filter(c=>loose.some(t=>t.catKey===c.key));
  const looseHTML = loose.length? `<div class="section-title"><h2>Saatsiz görevler</h2></div>${cats.map(c=>categoryBlockHTML(c, iso, sortTasks(loose.filter(t=>t.catKey===c.key)))).join('')}` : '';
  if(!timed.length) return `<div class="empty-card"><p>Bu günde saatli görev yok. Bir görevi düzenleyip saat eklersen burada görünür.</p></div>${looseHTML}`;
  const HOUR = 64, MINH = 42; const now = new Date(), nowMin = now.getHours()*60+now.getMinutes(), isToday = iso===todayISO();
  const ev = timed.map(t=>{ const s=toMin(t.time), d=t.durationMin||30; return {t, s, e:s+d, v:Math.max(s+d, s+Math.ceil(MINH/HOUR*60))}; });
  let lo = Math.min.apply(null, ev.map(x=>x.s)), hi = Math.max.apply(null, ev.map(x=>x.v));
  if(isToday){ lo = Math.min(lo,nowMin); hi = Math.max(hi,nowMin); }
  const h0 = Math.floor(lo/60), h1 = Math.max(h0+3, Math.ceil(hi/60)); const px = m=>(m-h0*60)*HOUR/60;
  let group = [], end = -1; const flush = ()=>{ const cols=[]; group.forEach(x=>{ let c=cols.findIndex(z=>z<=x.s); if(c<0){ c=cols.length; cols.push(0); } cols[c]=x.v; x.col=c; }); group.forEach(x=>{ x.cols=cols.length; }); group=[]; };
  ev.forEach(x=>{ if(group.length && x.s>=end){ flush(); end=-1; } group.push(x); end=Math.max(end,x.v); }); flush();
  let hours = ''; for(let h=h0; h<=h1; h++) hours += `<div class="tl-hour" style="top:${(h-h0)*HOUR}px;"><span>${h<24? pad2(h)+':00' : ''}</span></div>`;
  const blocks = ev.map(x=>{
    const t=x.t, key=iso+'::'+t.id, w=100/x.cols; const cls = t.status==='done'?'done':t.status==='missed'?'missed':'';
    return `<div class="tl-block ${cls}" data-row="${key}" style="--cat:${catInfo(t.catKey).color}; top:${px(x.s)}px; height:${(x.v-x.s)*HOUR/60-2}px; left:${w*x.col}%; width:calc(${w}% - 4px);">
      ${checkBtnHTML(iso,t)}<button class="tl-open" data-edit="${key}" aria-label="${escapeHTML(t.title)} görevini düzenle"><b>${escapeHTML(t.title)}</b><small>${t.time}–${fromMin(x.e)}${t.status==='partial'||(t.status==='inprogress'&&t.donePct>0)? ' · %'+t.donePct:''}${t.status==='inprogress'?' · sürüyor':''}</small></button></div>`;
  }).join('');
  return `<div class="tl-card"><div class="tl" id="tl" data-h0="${h0}" data-hour="${HOUR}" style="height:${(h1-h0)*HOUR+8}px;">${hours}<div class="tl-lane">${blocks}</div>${isToday? `<div class="tl-now" id="tl-now" style="top:${px(nowMin)}px;"></div>`:''}</div></div>${looseHTML}`;
}
function tickNowLine(){
  const n = document.getElementById('tl-now'), tl = document.getElementById('tl'); if(!n||!tl) return;
  const d = new Date(); n.style.top = ((d.getHours()-Number(tl.dataset.h0))*60+d.getMinutes())*Number(tl.dataset.hour)/60+'px';
}
