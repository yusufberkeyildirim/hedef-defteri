/* ================= tekrarlama ================= */
const WD_SHORT = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
function wdIndex(iso){ return (parseISO(iso).getDay()+6)%7; }
function weekdayPicker(cls, checked){
  return `<div class="wd-row">${WD_SHORT.map((l,i)=>`<label><input type="checkbox" class="${cls}" value="${i}" aria-label="${WD_NAMES[i]}" ${checked.includes(i)?'checked':''}/><span>${l}</span></label>`).join('')}</div>`;
}
function repeatTargets(iso, r){
  const kind = typeof r==='string'? r : (r && r.kind);
  if(kind==='daily') return [1,2,3,4,5,6,7].map(k=>addDays(iso,k));
  if(kind==='weekly') return [1,2,3,4].map(k=>addDays(iso,7*k));
  if(kind==='weekdays' || kind==='custom'){
    const days = kind==='weekdays' ? [0,1,2,3,4] : (r.days||[]); const weeks = [2,4,8].includes(r.weeks)? r.weeks : 2; const out=[];
    for(let k=1;k<=weeks*7;k++){ const d=addDays(iso,k); if(days.includes(wdIndex(d))) out.push(d); }
    return out;
  }
  return [];
}
function readRepeat(){
  const kind = document.getElementById('f-repeat').value;
  if(kind!=='weekdays' && kind!=='custom') return kind;
  return {kind, weeks:Number(document.getElementById('f-weeks').value), days:Array.from(document.querySelectorAll('.rp-day:checked')).map(x=>Number(x.value))};
}
function bindRepeat(){
  const s = document.getElementById('f-repeat'); if(!s) return;
  s.onchange = ()=>{ document.getElementById('rp-days').hidden = s.value!=='custom'; document.getElementById('rp-weeks').hidden = !(s.value==='custom'||s.value==='weekdays'); };
}
