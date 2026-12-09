/* ---- küçük yardımcılar ---- */
function sortTasks(list){
  return list.map((t,i)=>({t,i})).sort((a,b)=>{ const x=a.t.time||'99:99', y=b.t.time||'99:99'; return x<y?-1 : x>y?1 : a.i-b.i; }).map(o=>o.t);
}
function timeField(id, val){ return `<label>Saat (opsiyonel)</label><input type="time" id="${id}" value="${escapeHTML(val||'')}"/>`; }
function repeatField(id){
  return `<label>Tekrarla</label><select id="${id}"><option value="none">Tekrarlama</option><option value="daily">Her gün — sonraki 7 gün</option><option value="weekdays">Hafta içi her gün</option><option value="weekly">Her hafta — sonraki 4 hafta</option><option value="custom">Seçtiğim günler…</option></select>
    <div id="rp-days" hidden><label>Hangi günler?</label>${weekdayPicker('rp-day', [])}</div>
    <div id="rp-weeks" hidden><label>Ne kadar süreyle?</label><select id="f-weeks"><option value="2">2 hafta</option><option value="4">4 hafta</option><option value="8">8 hafta</option></select></div>`;
}
function weekdayInsight(){
  const sums=Array(7).fill(0), cnt=Array(7).fill(0); const today=todayISO();
  Object.keys(state.tasksByDate).forEach(iso=>{
    if(iso>today || iso<isoOfDaysAgo(34)) return; const p = state.jokers[iso]? 100 : dayStats(iso).pct; if(p===null) return;
    const wd=(parseISO(iso).getDay()+6)%7; sums[wd]+=p; cnt[wd]++;
  });
  const arr = sums.map((v,i)=> cnt[i]>0 ? {i, avg:Math.round(v/cnt[i]), n:cnt[i]} : null).filter(Boolean);
  if(arr.length<3 || arr.reduce((a,b)=>a+b.n,0)<7) return null;
  arr.sort((a,b)=>b.avg-a.avg);
  const best = arr[0], worst = arr[arr.length-1];
  return best.i===worst.i || best.avg===worst.avg ? null : {best, worst};
}
const WD_NAMES = ['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];

/* ================= ortak görev yardımcıları ================= */
function freshCopy(t){
  const c = Object.assign({}, t, {id:uid(), status:'pending', donePct:0, startedAt:null, note:'', trackedSec:0});
  ['movedTo','movedId','movedFrom','planId','reviewPlanned','dropped'].forEach(k=>{ delete c[k]; });
  if(Array.isArray(t.subtasks) && t.subtasks.length) c.subtasks = t.subtasks.map(s=>({id:uid(), text:s.text, done:false}));
  else delete c.subtasks;
  return c;
}
function newTask(o){
  return Object.assign({id:uid(), catKey:'ders', title:'', subtitle:'', resource:'', durationMin:null, weight:0.5, status:'pending', donePct:0, note:'',
    startedAt:null, subtype:null, ogunTuru:null, difficulty:'auto', time:'', trackedSec:0}, o);
}
async function removeTasks(entries){
  for(const e of entries){
    await ensureDayLoaded(e.iso); await dropTimerIfTask(e.iso, e.id);
    state.tasksByDate[e.iso] = state.tasksByDate[e.iso].filter(t=>t.id!==e.id);
  }
  for(const iso of new Set(entries.map(e=>e.iso))) await saveTasksForDate(iso);
}
/* Görevleri günlere toplu ekler, geri almak için kullanılacak listeyi döndürür */
async function bulkAdd(items){
  const isos = Array.from(new Set(items.map(x=>x.iso))); await loadDays(isos);
  items.forEach(x=>{ state.tasksByDate[x.iso] = (state.tasksByDate[x.iso]||[]).concat([x.task]); });
  for(const iso of isos) await saveTasksForDate(iso);
  return items.map(x=>({iso:x.iso, id:x.task.id}));
}
function undoAdd(entries, after){ return {label:'Geri al', fn: async ()=>{ await removeTasks(entries); if(after) await after(); render(); }}; }
async function loadAllDays(){
  if(state.allLoaded) return;
  try{
    const r = await window.storage.list('tasks:', false);
    const isos = ((r && r.keys)||[]).map(k=>String(k).replace(/^tasks:/,'')).filter(d=>/^\d{4}-\d{2}-\d{2}$/.test(d));
    await loadDays(isos); state.allLoaded = true;
  }catch(e){}
}
function busyUI(){ return anyModalOpen() || state.dragging; }
