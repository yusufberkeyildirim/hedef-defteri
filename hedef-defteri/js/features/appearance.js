/* ================= görünüm ayarları ================= */
const THEMES = [
  {key:'system', label:'Sistem', bg:'linear-gradient(110deg,#EEF0EA 50%,#141714 50%)'},
  {key:'paper', label:'Kâğıt', bg:'#EEF0EA'},
  {key:'ink', label:'Gece', bg:'#141714'},
  {key:'sepia', label:'Sepya', bg:'#F1E7D3'},
];
const ACCENTS = [
  ['#35508C','Lacivert'],['#3E7CB1','Gökyüzü'],['#1F6F78','Petrol'],['#2F6B45','Orman'],['#6B7030','Zeytin'],
  ['#A8771C','Hardal'],['#B8492B','Kiremit'],['#8A2F45','Bordo'],['#B4527A','Gül'],['#6B5B95','Mor'],
];
async function saveUI(){ window.HDTheme.apply(state.ui); await window.storage.set('ui-prefs', JSON.stringify(state.ui), false); }
function lookHTML(){
  const u = state.ui; const acc = (u.accent||'').toUpperCase(); const known = ACCENTS.some(a=>a[0]===acc);
  return `<label>Zemin</label><div class="theme-grid">${THEMES.map(t=>`<button type="button" class="theme-opt" data-theme-opt="${t.key}" aria-pressed="${(u.theme||'system')===t.key}"><i style="background:${t.bg};"></i>${t.label}</button>`).join('')}</div>
    <label>Renk</label><div class="swatches">
      <button type="button" class="swatch" data-accent="" style="background:var(--ink);" aria-label="Mürekkep (varsayılan)" title="Mürekkep (varsayılan)" aria-pressed="${!acc}"></button>
      ${ACCENTS.map(a=>`<button type="button" class="swatch" data-accent="${a[0]}" style="background:${a[0]};" aria-label="${a[1]}" title="${a[1]}" aria-pressed="${acc===a[0]}"></button>`).join('')}
      <span class="swatch custom" id="swatch-custom" title="Kendi rengini seç" aria-pressed="${!!acc && !known}"><input type="color" id="accent-custom" aria-label="Kendi rengini seç" value="${acc && /^#[0-9A-F]{6}$/.test(acc)? acc : '#35508C'}"></span></div>
    <div class="note" style="margin:9px 0 0;">Sondaki renkli daireden istediğin tonu seçebilirsin. Yazılar okunur kalsın diye ton gerekirse otomatik koyulaşır ya da açılır. Kategori renkleri değişmez.</div>
    <label>Satır aralığı</label><div class="seg-ctl"><button type="button" data-density-opt="comfy" aria-pressed="${u.density!=='compact'}">Rahat</button><button type="button" data-density-opt="compact" aria-pressed="${u.density==='compact'}">Kompakt</button></div>`;
}
function lookModalHTML(){
  return `<div class="modal-overlay"><div class="modal" id="look-modal-overlay"><h3>Görünüm</h3>
    <div class="sub">Seçimin hemen uygulanır ve bu cihazda saklanır.</div>${lookHTML()}
    <div class="modal-actions"><button class="btn btn-primary" id="btn-close-look">Tamam</button></div></div></div>`;
}
function bindLook(){
  const press = (sel,on)=>document.querySelectorAll(sel).forEach(b=>b.setAttribute('aria-pressed', String(on(b))));
  const accent = v=>{ state.ui.accent = v||null; saveUI(); press('[data-accent]', b=>b.getAttribute('data-accent').toUpperCase()===(v||'').toUpperCase());
    const c=document.getElementById('swatch-custom'); if(c) c.setAttribute('aria-pressed', String(!!v && !ACCENTS.some(a=>a[0]===v.toUpperCase()))); };
  document.querySelectorAll('[data-theme-opt]').forEach(b=>{ b.onclick=()=>{ state.ui.theme=b.getAttribute('data-theme-opt'); saveUI(); press('[data-theme-opt]', x=>x===b); }; });
  document.querySelectorAll('[data-density-opt]').forEach(b=>{ b.onclick=()=>{ state.ui.density=b.getAttribute('data-density-opt'); saveUI(); press('[data-density-opt]', x=>x===b); }; });
  document.querySelectorAll('[data-accent]').forEach(b=>{ b.onclick=()=>accent(b.getAttribute('data-accent')); });
  const ci = document.getElementById('accent-custom'); if(ci) ci.oninput = ()=>accent(ci.value);
}
