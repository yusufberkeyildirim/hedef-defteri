/* ---- takvime aktar (.ics) ---- */
function icsEsc(v){ return String(v||'').replace(/\\/g,'\\\\').replace(/;/g,'\\;').replace(/,/g,'\\,').replace(/\r?\n/g,'\\n'); }
function localStamp(d){ return d.getFullYear()+pad2(d.getMonth()+1)+pad2(d.getDate())+'T'+pad2(d.getHours())+pad2(d.getMinutes())+'00'; }
function utcStamp(d){ return d.getUTCFullYear()+pad2(d.getUTCMonth()+1)+pad2(d.getUTCDate())+'T'+pad2(d.getUTCHours())+pad2(d.getUTCMinutes())+pad2(d.getUTCSeconds())+'Z'; }
function exportICS(){
  const today = todayISO(); let n = 0;
  const L = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hedef Defteri//TR','CALSCALE:GREGORIAN','METHOD:PUBLISH'];
  Object.keys(state.tasksByDate).sort().forEach(iso=>{
    if(iso<today) return;
    (state.tasksByDate[iso]||[]).forEach(t=>{
      if(t.status==='done' || t.status==='missed') return;
      L.push('BEGIN:VEVENT','UID:'+t.id+'@hedef-defteri','DTSTAMP:'+utcStamp(new Date()));
      if(t.time){
        const p = t.time.split(':').map(Number); const sd = parseISO(iso); sd.setHours(p[0], p[1], 0, 0);
        const ed = new Date(sd.getTime()+(t.durationMin||30)*60000);
        L.push('DTSTART:'+localStamp(sd), 'DTEND:'+localStamp(ed));
      } else {
        L.push('DTSTART;VALUE=DATE:'+iso.replace(/-/g,''), 'DTEND;VALUE=DATE:'+addDays(iso,1).replace(/-/g,''));
      }
      L.push('SUMMARY:'+icsEsc(t.title), 'DESCRIPTION:'+icsEsc([catInfo(t.catKey).label, t.subtitle].filter(Boolean).join(' · ')), 'END:VEVENT');
      n++;
    });
  });
  L.push('END:VCALENDAR');
  if(n===0){ showToast('Aktarılacak planlı görev yok.'); render(); return; }
  try{
    const blob = new Blob([L.join('\r\n')], {type:'text/calendar'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href=url; a.download='hedef-defteri-plan.ics';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    showToast(n+' görev takvim dosyasına aktarıldı ✓'); render();
  }catch(e){ showToast('İndirme şu an gerçekleştirilemedi.'); render(); }
}
