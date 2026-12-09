/* ================= arama ================= */
function foldTR(s){ return String(s||'').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, c=>({'ç':'c','ğ':'g','ı':'i','ö':'o','ş':'s','ü':'u','â':'a','î':'i','û':'u'}[c])); }
function markHit(text, q){
  const s = String(text||''), f = foldTR(s), i = f.indexOf(q);
  if(i<0 || f.length!==s.length) return escapeHTML(s);
  return escapeHTML(s.slice(0,i))+'<mark>'+escapeHTML(s.slice(i,i+q.length))+'</mark>'+escapeHTML(s.slice(i+q.length));
}
function searchResultsHTML(raw){
  const q = foldTR(raw.trim()); if(q.length<2) return `<div class="note" style="margin-top:14px;">Başlık, açıklama, kaynak, not ve adımlarda arar. En az iki harf yaz.</div>`;
  const days = Object.keys(state.tasksByDate).sort().reverse(); let n = 0, html = '';
  for(const iso of days){
    const hits = state.tasksByDate[iso].map(t=>{
      const extra = [t.subtitle, t.resource, t.note].concat(stepsOf(t).map(s=>s.text)).find(x=>x && foldTR(x).includes(q));
      return foldTR(t.title).includes(q) || extra ? {t, extra} : null;
    }).filter(Boolean);
    if(!hits.length) continue;
    html += `<div class="sr-day">${escapeHTML(fmtLong(iso))} ${iso.slice(0,4)}</div>`+hits.map(h=>`<button class="sr-item" data-hit="${iso}::${h.t.id}">${markHit(h.t.title,q)}<small>${h.extra? markHit(h.extra,q) : escapeHTML(catInfo(h.t.catKey).label)}</small></button>`).join('');
    n += hits.length; if(n>=80){ html += `<div class="note" style="margin-top:12px;">İlk ${n} sonuç gösteriliyor. Daha belirgin bir kelime dene.</div>`; break; }
  }
  return n? html : `<div class="note" style="margin-top:14px;">“${escapeHTML(raw.trim())}” için sonuç yok.</div>`;
}
function searchModalHTML(){
  return `<div class="modal-overlay"><div class="modal search" id="search-modal-overlay"><h3 style="margin-bottom:10px;">Görev ara</h3>
    <input id="sr-q" type="search" autocomplete="off" aria-label="Görev ara" data-autofocus placeholder="örn. limit"/><div id="sr-out" aria-live="polite"></div>
    <div class="modal-actions"><button class="btn" id="btn-close-search">Kapat</button></div></div></div>`;
}
async function openHit(iso, id){
  state.searchModal = false; state.planModal = null; state.tab = 'today'; state.flash = iso+'::'+id; await selectDay(iso);
  const el = document.querySelector(`[data-row="${iso}::${id}"]`); if(el) el.scrollIntoView({block:'center'});
  state.flash = null;
}
