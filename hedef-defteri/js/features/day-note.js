/* ================= gün sonu notu ================= */
async function saveNotes(){ await window.storage.set('day-notes', JSON.stringify(state.dayNotes), false); }
function closeDayHTML(iso, st){
  const n = state.dayNotes[iso], today = todayISO();
  if(n) return `<div class="close-card"><div class="card-head"><h2 class="h-sm" style="margin:0;">Gün sonu notu</h2><button class="link-btn" data-close-day="${iso}">Düzenle</button></div><dl>${n.good?`<dt>İyi giden</dt><dd>${escapeHTML(n.good)}</dd>`:''}${n.first?`<dt>Ertesi günün ilk işi</dt><dd>${escapeHTML(n.first)}</dd>`:''}</dl></div>`;
  if(iso!==today || !st.tasks.length || !(new Date().getHours()>=18 || st.pct===100)) return '';
  return `<div class="close-card card-head"><span style="font-size:14px;">Günü kapatmaya ne dersin? İki kısa soru.</span><button class="btn btn-sm" data-close-day="${iso}">Günü kapat</button></div>`;
}
function closeModalHTML(m){
  const n = state.dayNotes[m.iso]||{};
  return `<div class="modal-overlay"><div class="modal" id="close-modal-overlay"><h3>Günü kapat</h3><div class="sub">${escapeHTML(fmtLong(m.iso))}</div>
    <label>Bugün ne iyi gitti?</label><input id="cl-good" data-autofocus value="${escapeHTML(n.good||'')}" placeholder="örn. Türev sorularını anladım"/>
    <label>Yarın ilk iş ne olsun?</label><input id="cl-first" value="${escapeHTML(n.first||'')}" placeholder="örn. 10 paragraf sorusu"/>
    <div class="note" style="margin-top:8px;">Yazdığın ilk iş yarın sabah en üstte görünür.</div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-close">Vazgeç</button><button class="btn btn-primary" id="btn-save-close">Kaydet</button></div></div></div>`;
}
