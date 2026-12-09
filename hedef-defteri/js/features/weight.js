/* ================= kilo takibi ================= */
function weightLog(){ const l=state.profile.weightLog; return Array.isArray(l)? l.filter(x=>x && /^\d{4}-\d{2}-\d{2}$/.test(x.d) && isFinite(x.kg)).sort((a,b)=>a.d<b.d?-1:1) : []; }
function hasBodyInfo(){ const p=state.profile; return !!(p.heightCm||p.weightKg||p.targetWeightKg||weightLog().length); }
function num1(v){ return v.toLocaleString('tr-TR',{minimumFractionDigits:1, maximumFractionDigits:1}); }
function signed(v){ return (v>0?'+':v<0?'−':'')+num1(Math.abs(v)); }
async function logWeight(kg){
  const wk = weekDatesOf(todayISO()); state.profile.weightLog = weightLog().filter(x=>!wk.includes(x.d)).concat([{d:todayISO(), kg}]); state.profile.weightKg = kg;
  await saveProfile(); showToast('Bu haftanın kaydı eklendi ✓'); render();
}
function weightChart(log, target){
  const weeks = []; for(let o=-11;o<=0;o++){ const w=weekDates(o); const e=log.filter(x=>w.includes(x.d)).pop(); weeks.push({o, mon:w[0], kg:e?e.kg:null}); }
  const pts = weeks.filter(w=>w.kg!==null); if(pts.length<2) return `<div class="note" style="margin:12px 0 0;">Grafik ikinci haftalık kayıttan sonra oluşur.</div>`;
  const vals = pts.map(p=>p.kg).concat(target?[target]:[]); let lo=Math.min.apply(null,vals), hi=Math.max.apply(null,vals); if(hi-lo<2){ lo-=1; hi+=1; }
  const X=o=>44+(o+11)*(304/11), Y=v=>14+(hi-v)/(hi-lo)*96;
  return `<svg class="kg-chart" viewBox="0 0 360 136" role="img" aria-label="Son 12 haftanın kilo grafiği">
    ${[hi,lo].map(v=>`<line x1="44" x2="348" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="38" y="${Y(v)+3}" text-anchor="end">${num1(v)}</text>`).join('')}
    ${target? `<line x1="44" x2="348" y1="${Y(target)}" y2="${Y(target)}" stroke="var(--gelisim)" stroke-dasharray="4 4"/><text x="348" y="${Y(target)-4}" text-anchor="end">hedef</text>`:''}
    <polyline fill="none" stroke="var(--spor)" stroke-width="2" stroke-linejoin="round" points="${pts.map(p=>X(p.o)+','+Y(p.kg)).join(' ')}"/>
    ${pts.map(p=>`<circle cx="${X(p.o)}" cy="${Y(p.kg)}" r="3.5" fill="var(--spor)"><title>${escapeHTML(fmtShort(p.mon))} haftası: ${num1(p.kg)} kg</title></circle>`).join('')}
    <text x="44" y="131">${escapeHTML(fmtShort(weeks[0].mon))}</text><text x="348" y="131" text-anchor="end">bu hafta</text></svg>`;
}
function sporRate(dates){ let a=0,b=0; dates.filter(d=>d<=todayISO()).forEach(d=>(state.tasksByDate[d]||[]).forEach(t=>{ if(t.catKey==='spor'){ a+=t.weight*taskFrac(t); b+=t.weight; } })); return b? Math.round(a/b*100) : null; }
function weightCardHTML(){
  if(!hasBodyInfo()) return ''; const p=state.profile, log=weightLog(), last=log[log.length-1]||null, thisWeek=weekDates(0), lastWeek=weekDates(-1), show=!!state.weightShown;
  const prev = last? log.filter(x=>x.d<weekDatesOf(last.d)[0]).pop() : null; const cur = last? last.kg : p.weightKg; const box=(n,l)=>`<div class="stat-box"><div class="n">${n}</div><div class="l">${l}</div></div>`; const s=[];
  if(cur) s.push(box(num1(cur)+' kg', last? escapeHTML(fmtShort(last.d))+' kaydı' : 'profildeki kilo'));
  if(prev){ const d=last.kg-prev.kg; const cmp = thisWeek.includes(last.d) && lastWeek.includes(prev.d)? 'geçen haftaya göre' : escapeHTML(fmtShort(prev.d))+' kaydına göre'; s.push(box(signed(d)+' kg', cmp+' (%'+signed(d/prev.kg*100)+')')); }
  if(cur && p.targetWeightKg) s.push(box(num1(Math.abs(cur-p.targetWeightKg))+' kg','hedefe kalan'));
  if(cur && p.heightCm) s.push(box(num1(cur/Math.pow(p.heightCm/100,2)),'vücut kitle indeksi'));
  const a=sporRate(thisWeek), b=sporRate(lastWeek); const diff = a!==null&&b!==null? ` (${a-b>0?'+':a-b<0?'−':''}${Math.abs(a-b)} puan)` : '';
  return `<div class="card"><div class="card-head"><h2 class="h-sm" style="margin:0;">Spor ve kilo</h2><button class="btn btn-sm" id="kg-toggle" aria-pressed="${show}">${show?'Gizle':'Göster'}</button></div>
    <div class="note" style="margin-top:6px;">Yalnızca bu cihazda saklanır, panoya hiç gönderilmez.</div>
    <div class="${show?'':'blurred'}" ${show?'':'aria-hidden="true"'}><div class="profile-stats" style="margin-top:4px;">${s.join('')}</div>${weightChart(log, p.targetWeightKg)}</div>
    <div style="margin-top:14px; font-size:13.5px;">Spor görevleri bu hafta <b class="mono">${a===null?'–':'%'+a}</b>, geçen hafta <b class="mono">${b===null?'–':'%'+b}</b>${diff}</div>
    <div class="join-row"><input id="kg-new" type="number" inputmode="decimal" min="20" max="400" step="0.1" aria-label="Bu haftanın kilosu (kg)" placeholder="Bu haftanın kilosu (kg)"/><button class="btn" id="kg-save">${log.some(x=>thisWeek.includes(x.d))?'Güncelle':'Kaydet'}</button></div></div>`;
}
