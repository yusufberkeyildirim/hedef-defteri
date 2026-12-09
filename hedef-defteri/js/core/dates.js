/* ================= tarih yardımcıları (yerel saat) ================= */
function fmtISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
function parseISO(iso){ const p=iso.split('-').map(Number); return new Date(p[0],p[1]-1,p[2]); }
function todayISO(){ return fmtISO(new Date()); }
function addDays(iso,n){ const d=parseISO(iso); d.setDate(d.getDate()+n); return fmtISO(d); }
function isoOfDaysAgo(n){ return addDays(todayISO(), -n); }
function weekDatesOf(iso){ const day=(parseISO(iso).getDay()+6)%7; const mon=addDays(iso,-day); return Array.from({length:7},(_,i)=>addDays(mon,i)); }
function weekDates(offset){ return weekDatesOf(addDays(todayISO(), (offset||0)*7)); }
function fmtLong(iso){ return parseISO(iso).toLocaleDateString('tr-TR',{weekday:'long', day:'numeric', month:'long'}); }
function fmtShort(iso){ return parseISO(iso).toLocaleDateString('tr-TR',{day:'numeric', month:'short'}); }
function weekdayName(iso){ return parseISO(iso).toLocaleDateString('tr-TR',{weekday:'long'}); }
function weekRangeLabel(dates){ return fmtShort(dates[0])+' – '+fmtShort(dates[6]); }
function uid(){ return Math.random().toString(36).slice(2,9); }
function escapeHTML(s){ return String(s==null?'':s).replace(/[&<>"']/g, m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function mealWeight(turu){ return turu==='ana' ? 1.2 : 0.6; }
function weightCacheKey(catKey, title){ return catKey+'|'+(title||'genel').trim().toLowerCase(); }
