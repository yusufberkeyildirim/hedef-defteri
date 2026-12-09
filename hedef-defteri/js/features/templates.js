/* ================= gün şablonları ================= */
async function saveTemplates(){ await window.storage.set('day-templates', JSON.stringify(state.templates), false); }
async function createTemplate(iso, name){
  const tasks = (state.tasksByDate[iso]||[]).map(t=>{ const c=freshCopy(t); delete c.trackedSec; return c; });
  state.templates.push({id:uid(), name, createdAt:Date.now(), tasks}); await saveTemplates();
  showToast('“'+name+'” şablonu kaydedildi ✓'); render();
}
async function applyTemplate(tplId, iso){
  const tpl = state.templates.find(x=>x.id===tplId); if(!tpl) return;
  const items = tpl.tasks.map(t=>{ const c=freshCopy(t); if(!allCats().some(k=>k.key===c.catKey)) c.catKey='ozel'; return {iso, task:c}; });
  const added = await bulkAdd(items); touchInteraction();
  showToast('“'+tpl.name+'” uygulandı: '+items.length+' görev', undoAdd(added)); render();
}
function templateModalHTML(m){
  const n = (state.tasksByDate[m.iso]||[]).length;
  const list = state.templates.length===0 ? `<div class="note">Henüz şablonun yok. Sık tekrarladığın bir günü doldurup buradan kaydedebilirsin.</div>`
    : `<div class="pick-list">${state.templates.map(t=>`<button class="pick-item" data-apply-tpl="${t.id}"><span><b>${escapeHTML(t.name)}</b><small>${t.tasks.length} görev: ${escapeHTML(t.tasks.slice(0,3).map(x=>x.title).join(', '))}${t.tasks.length>3?'…':''}</small></span></button>`).join('')}</div>`;
  return `<div class="modal-overlay"><div class="modal" id="tpl-modal-overlay"><h3>Gün şablonları</h3>
    <div class="sub">${state.templates.length? escapeHTML(fmtLong(m.iso))+' gününe eklemek için bir şablona dokun. Düzenlemek ve silmek için Profil’e bak.' : escapeHTML(fmtLong(m.iso))}</div>${list}
    ${n>0? `<label>Bu günü şablon olarak kaydet (${n} görev)</label><div class="join-row" style="margin-top:0;"><input id="tpl-name" placeholder="örn. Yoğun ders günü"/><button class="btn btn-primary" id="btn-save-tpl">Kaydet</button></div>`:''}
    <div class="modal-actions"><button class="btn" id="btn-cancel-tpl">Kapat</button></div></div></div>`;
}
