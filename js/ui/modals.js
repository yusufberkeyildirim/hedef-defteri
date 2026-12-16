/* ================= modallar ================= */
function catChipHTML(catKey, subtype){
  const c = catInfo(catKey);
  const lbl = c.label + (subtype==='antrenman'?' · Antrenman': subtype==='ogun'?' · Öğün':'');
  return `<div class="cat-chip"><span class="cat-dot" style="background:${c.color};"></span>${escapeHTML(lbl)}</div>`;
}
function diffSelect(id, val){
  val = val||'auto';
  return `<label>Zorluk</label><select id="${id}">
    <option value="auto" ${val==='auto'?'selected':''}>Otomatik (yapay zekâ)</option>
    <option value="low" ${val==='low'?'selected':''}>Hafif</option>
    <option value="mid" ${val==='mid'?'selected':''}>Orta</option>
    <option value="high" ${val==='high'?'selected':''}>Yoğun</option></select>`;
}
function pickModalHTML(m){
  const items = [];
  allCats().forEach(c=>{
    if(c.key==='spor'){
      items.push({v:'spor::antrenman', color:c.color, t:'Spor · Antrenman', s:'Hareketler, setler ve süre'});
      items.push({v:'spor::ogun', color:c.color, t:'Spor · Öğün', s:'Ana veya ara öğün planı'});
    } else {
      items.push({v:c.key, color:c.color, t:c.label, s:c.hint||'Kendi kategorin'});
    }
  });
  return `<div class="modal-overlay"><div class="modal" id="pick-modal-overlay"><h3>Görev ekle</h3>
    <div class="sub">${escapeHTML(fmtLong(m.dateIso))} için bir kategori seç.</div>
    <div class="pick-list">${items.map(i=>`<button class="pick-item" data-pick="${i.v}"><span class="sw" style="background:${i.color};"></span><span><b>${escapeHTML(i.t)}</b><small>${escapeHTML(i.s)}</small></span></button>`).join('')}
      <button class="pick-item new" data-pick="__study">Sınav planla</button>
      <button class="pick-item new" data-pick="__new">+ Yeni kategori oluştur</button></div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-pick">Vazgeç</button></div></div></div>`;
}
function addTaskModalHTML(m){
  const dateLabel = escapeHTML(fmtLong(m.dateIso));
  const actions = `<div class="modal-actions"><button class="btn" id="btn-cancel-add">Vazgeç</button><button class="btn btn-primary" id="btn-save-add">Ekle</button></div>`;
  const chip = catChipHTML(m.catKey, m.subtype);
  const extra = timeField('f-time','') + repeatField('f-repeat'); const preset = escapeHTML(m.title||'');
  if(m.subtype==='ogun'){
    return `<div class="modal-overlay"><div class="modal" id="add-modal-overlay"><h3>Öğün planla</h3>
      <div class="sub">${dateLabel} · Sayısal kalori hedefi yok, sadece bir plan.</div>${chip}
      <label>Öğün türü</label><select id="f-ogun-turu"><option value="ana">Ana öğün</option><option value="ara">Ara öğün</option></select>
      <label>Başlık</label><input id="f-title" data-autofocus value="${preset}" placeholder="örn. Öğle yemeği"/>
      <label>Ne yiyeceksin</label><textarea id="f-sub" rows="2" placeholder="örn. Tavuklu salata, tam buğday ekmek"></textarea>${extra}${actions}</div></div>`;
  }
  if(m.subtype==='antrenman'){
    return `<div class="modal-overlay"><div class="modal" id="add-modal-overlay"><h3>Antrenman ekle</h3>
      <div class="sub">${dateLabel}</div>${chip}
      <label>Ana başlık</label><input id="f-title" data-autofocus value="${preset}" placeholder="örn. Sırt ve ön kol günü"/>
      <label>Hareketler / setler</label><textarea id="f-sub" rows="2" placeholder="örn. Barfiks 4x8, barbell row 4x10"></textarea>${stepEditorHTML([], 'f-sub', 'örn. Barfiks 4x8')}
      <label>Süre (dakika)</label><input id="f-duration" type="number" min="5" step="5" value="45"/>${diffSelect('f-diff')}${extra}${actions}</div></div>`;
  }
  return `<div class="modal-overlay"><div class="modal" id="add-modal-overlay"><h3>Görev ekle</h3>
    <div class="sub">${dateLabel}</div>${chip}
    <label>Ana başlık</label><input id="f-title" data-autofocus value="${preset}" placeholder="${escapeHTML(TITLE_HINTS[m.catKey]||'örn. Görevin adı')}"/>
    <label>Alt başlık / nasıl yapılacağı</label><textarea id="f-sub" rows="2" placeholder="örn. Limit konusu"></textarea>${stepEditorHTML([], 'f-sub')}
    <label>Kaynak (opsiyonel)</label><input id="f-resource" placeholder="örn. Soru bankası, kitap adı"/>
    <label>Süre (dakika)</label><input id="f-duration" type="number" min="5" step="5" value="45"/>${diffSelect('f-diff')}${extra}${actions}</div></div>`;
}
function editTaskModalHTML(m){
  const t = findTask(m.iso, m.taskId); if(!t) return '';
  const actions = `<div class="modal-actions"><button class="btn" id="btn-cancel-edit">Vazgeç</button><button class="btn btn-primary" id="btn-save-edit">Kaydet</button></div>`;
  const chip = catChipHTML(t.catKey, t.subtype); const tf = timeField('e-time', t.time);
  if(t.subtype==='ogun'){
    return `<div class="modal-overlay"><div class="modal" id="edit-modal-overlay"><h3>Öğünü düzenle</h3>${chip}
      <label>Öğün türü</label><select id="e-ogun-turu"><option value="ana" ${t.ogunTuru==='ana'?'selected':''}>Ana öğün</option><option value="ara" ${t.ogunTuru==='ara'?'selected':''}>Ara öğün</option></select>
      <label>Başlık</label><input id="e-title" data-autofocus value="${escapeHTML(t.title)}"/>
      <label>Ne yiyeceksin</label><textarea id="e-sub" rows="2">${escapeHTML(t.subtitle)}</textarea>${tf}${actions}</div></div>`;
  }
  if(t.subtype==='antrenman'){
    return `<div class="modal-overlay"><div class="modal" id="edit-modal-overlay"><h3>Antrenmanı düzenle</h3>${chip}
      <label>Ana başlık</label><input id="e-title" data-autofocus value="${escapeHTML(t.title)}"/>
      <label>Hareketler / setler</label><textarea id="e-sub" rows="2">${escapeHTML(t.subtitle)}</textarea>${stepEditorHTML(stepsOf(t), 'e-sub')}
      <label>Süre (dakika)</label><input id="e-duration" type="number" min="5" step="5" value="${t.durationMin||45}"/>${diffSelect('e-diff', t.difficulty)}${tf}${actions}</div></div>`;
  }
  return `<div class="modal-overlay"><div class="modal" id="edit-modal-overlay"><h3>Görevi düzenle</h3>${chip}
    <label>Ana başlık</label><input id="e-title" data-autofocus value="${escapeHTML(t.title)}"/>
    <label>Alt başlık / nasıl yapılacağı</label><textarea id="e-sub" rows="2">${escapeHTML(t.subtitle)}</textarea>${stepEditorHTML(stepsOf(t), 'e-sub')}
    <label>Kaynak (opsiyonel)</label><input id="e-resource" value="${escapeHTML(t.resource||'')}"/>
    <label>Süre (dakika)</label><input id="e-duration" type="number" min="5" step="5" value="${t.durationMin||45}"/>${diffSelect('e-diff', t.difficulty)}${tf}${actions}</div></div>`;
}
function progressModalHTML(m){
  const t = findTask(m.iso, m.taskId); if(!t) return '';
  let v = t.donePct>0 ? t.donePct : 50;
  if(t.durationMin && (t.trackedSec||0)>=60){
    v = Math.max(5, Math.min(95, Math.round(((t.trackedSec/60)/t.durationMin*100)/5)*5));
  } else if(t.status==='inprogress' && t.startedAt && t.durationMin){
    const el = (Date.now()-t.startedAt)/60000;
    v = Math.max(5, Math.min(95, Math.round((el/t.durationMin*100)/5)*5));
  }
  return `<div class="modal-overlay"><div class="modal" id="progress-modal-overlay"><h3>${t.status==='inprogress'?'Yarıda bırak':'İlerlemeyi güncelle'}</h3>
    <div class="sub">${escapeHTML(t.title)}</div>
    <label>Ne kadarını yaptın? <span class="pg-val" id="pg-val">%${v}</span></label>
    <input type="range" id="pg-range" min="0" max="100" step="5" value="${v}"/>
    <label>Not (opsiyonel)</label><input id="pg-note" value="${escapeHTML(t.note||'')}" placeholder="örn. Konu zor geldi, yarın devam"/>
    <div class="note" style="margin-top:8px;">%100 görevi tamamlar, %0 ilerlemeyi sıfırlar. Aradaki değerler günün yüzdesine orantılı yansır.</div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-pg">Vazgeç</button><button class="btn btn-primary" id="btn-save-pg">Kaydet</button></div></div></div>`;
}
function postponeModalHTML(m){
  const t = findTask(m.iso, m.taskId); if(!t) return '';
  const today = todayISO(); const base = m.iso>today? m.iso : today; const next = addDays(base,1);
  return `<div class="modal-overlay"><div class="modal" id="postpone-modal-overlay"><h3>Görevi ertele</h3>
    <div class="sub">${escapeHTML(t.title)}</div>
    <div class="check-list">
      <label class="chk"><input type="radio" name="pp-kind" value="stay" checked/> Sadece ertele</label>
      <label class="chk"><input type="radio" name="pp-kind" value="next"/> ${base===today?'Yarına':'Ertesi güne'} taşı (${escapeHTML(fmtShort(next))})</label>
      <label class="chk"><input type="radio" name="pp-kind" value="date"/> Seçtiğim güne taşı</label></div>
    <input type="date" id="pp-date" aria-label="Taşınacak gün" min="${today}" value="${addDays(base,2)}" style="margin-top:8px;" hidden/>
    <label>Neden erteliyorsun? (opsiyonel)</label><input id="pp-note" placeholder="örn. Bugün vaktim olmadı"/>
    ${m.iso<=today? `<div class="note" style="margin-top:8px;">Taşırsan bu günde “ertelendi” kaydı kalır, yeni güne ${t.donePct>0 && t.status!=='missed'?'yalnızca kalan kısım':'bir kopyası'} eklenir.</div>`:''}
    <div class="modal-actions"><button class="btn" id="btn-cancel-pp">Vazgeç</button><button class="btn btn-primary" id="btn-save-pp">Ertele</button></div></div></div>`;
}
function confirmModalHTML(m){
  return `<div class="modal-overlay"><div class="modal" id="confirm-modal-overlay"><h3>${escapeHTML(m.title)}</h3>
    <div class="sub">${escapeHTML(m.text)}</div>
    <div class="modal-actions"><button class="btn" id="btn-confirm-cancel">${escapeHTML(m.cancelLabel||'Vazgeç')}</button><button class="btn btn-primary" id="btn-confirm-ok">${escapeHTML(m.okLabel||'Tamam')}</button></div></div></div>`;
}
function copyModalHTML(m){
  const others = weekDatesOf(m.iso).filter(d=>d!==m.iso);
  const n = (state.tasksByDate[m.iso]||[]).length;
  return `<div class="modal-overlay"><div class="modal" id="copy-modal-overlay"><h3>Günü kopyala</h3>
    <div class="sub">${escapeHTML(fmtLong(m.iso))} planındaki ${n} görev, seçtiğin günlere “bekliyor” olarak kopyalanır.</div>
    <label>Aynı haftadaki günler</label>
    <div class="check-list">${others.map(d=>`<label class="chk"><input type="checkbox" class="cp-day" value="${d}"/> ${escapeHTML(fmtLong(d))}</label>`).join('')}</div>
    <label>Tekrarlama</label>
    <div class="check-list"><label class="chk"><input type="checkbox" id="cp-repeat"/> Sonraki 4 hafta aynı gün (her ${escapeHTML(weekdayName(m.iso))})</label></div>
    <div class="modal-actions"><button class="btn" id="btn-cancel-copy">Vazgeç</button><button class="btn btn-primary" id="btn-save-copy">Kopyala</button></div></div></div>`;
}
function profileModalHTML(){
  const p = state.profile; const cfg = notifCfg();
  const cats = customCats.length===0 ? `<div class="note">Henüz kendi kategorin yok.</div>` :
    customCats.map(c=>`<div class="cat-row"><input type="color" class="cc-color" data-key="${c.key}" value="${escapeHTML(c.color)}"/><input class="cc-name" data-key="${c.key}" value="${escapeHTML(c.label)}"/><button class="btn btn-sm" data-del-cat="${c.key}">Sil</button></div>`).join('');
  return `<div class="modal-overlay"><div class="modal" id="profile-modal-overlay"><h3>Profil</h3>
    <div class="sub">Boy/kilo bilgisi sadece spor kategorisindeki kişisel öneriler için kullanılır, hiçbir zaman dışarı paylaşılmaz.</div>
    <label>Ad</label><input id="p-name" value="${escapeHTML(p.name||'')}"/>
    <div class="row-2"><div><label>Boy (cm)</label><input id="p-height" type="number" value="${p.heightCm||''}"/></div><div><label>Kilo (kg)</label><input id="p-weight" type="number" step="0.1" value="${p.weightKg||''}"/></div></div>
    <label>Hedef kilo (opsiyonel)</label><input id="p-target" type="number" step="0.1" value="${p.targetWeightKg||''}"/>
    <div class="privacy-note">Bu alan yalnızca bu tarayıcıda saklanır ve skor tahtasında/takip listesinde görünmez.</div>
    <h3 style="font-size:16px; margin-top:24px;">Görünüm</h3>${lookHTML()}
    <h3 style="font-size:16px; margin-top:24px;">Günün cümlesi</h3>
    <div class="check-list" style="margin-top:8px;"><label class="chk"><input type="checkbox" id="ln-on" ${state.ui.lines===false?'':'checked'}/> Bugün sekmesinde göster</label></div>
    <label>Kendi cümlelerin (her satıra bir tane)</label><textarea id="ln-own" rows="3" placeholder="örn. Bir sayfa daha.">${escapeHTML((state.ui.ownLines||[]).join('\n'))}</textarea>
    <h3 style="font-size:16px; margin-top:24px;">Gün şablonları</h3>
    <div style="margin-top:8px;">${state.templates.length===0? '<div class="note">Henüz şablon yok. Bugün sekmesindeki “Şablonlar” düğmesinden kaydedebilirsin.</div>' : state.templates.map(t=>`<div class="sub-ed-row"><input class="tpl-n" data-key="${t.id}" aria-label="Şablon adı" value="${escapeHTML(t.name)}"/><button class="btn" data-del-tpl="${t.id}">Sil</button></div>`).join('')}</div>
        <h3 style="font-size:16px; margin-top:24px;">Seri</h3>
    <label>Bir günün seriye sayılması için tamamlanması gereken</label><select id="p-goal">${[[100,'%100 (görevlerin hepsi)'],[90,'%90'],[80,'%80'],[70,'%70']].map(o=>`<option value="${o[0]}" ${streakGoal()===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
    <div class="note" style="margin-top:6px;">Her gün her şeyi bitirmek zorunda değilsin. Daha düşük bir hedef, yoğun bir günde serini korur.</div>
    <h3 style="font-size:16px; margin-top:24px;">Hatırlatıcılar</h3>
    <label>“Görevler ne âlemde?” diye sor</label><select id="nf-check">${[[0,'Sorma'],[1,'1 saat ilgilenmezsem'],[2,'2 saat ilgilenmezsem'],[3,'3 saat ilgilenmezsem']].map(o=>`<option value="${o[0]}" ${cfg.checkHours===o[0]?'selected':''}>${o[1]}</option>`).join('')}</select>
    <div class="check-list" style="margin:8px 0 14px;"><label class="chk"><input type="checkbox" id="nf-over" ${cfg.overTime?'checked':''}/> Görevin süresi dolunca haber ver</label></div>
    <div class="check-list"><label class="chk"><input type="checkbox" id="nf-enabled" ${cfg.enabled?'checked':''}/> Sistem bildirimlerini de aç</label></div>
    <div class="note" id="nf-status" style="margin-top:6px;">${notifStatusText()}</div>
    <label>Günlük hatırlatma saati</label><input type="time" id="nf-daily" value="${escapeHTML(cfg.dailyTime||'')}"/>
    <div class="check-list" style="margin-top:8px;"><label class="chk"><input type="checkbox" id="nf-tasks" ${cfg.taskTimes?'checked':''}/> Görevin saati gelince hatırlat</label></div>
    <div class="note" style="margin-top:6px;">Bildirimler yalnızca uygulama bir tarayıcı sekmesinde açıkken çalışır. Sekme kapalıyken bildirim için uygulamanın sunucu destekli bir sürümü gerekir.</div>
    <h3 style="font-size:16px; margin:24px 0 8px;">Kendi kategorilerim</h3>${cats}
    <button class="btn btn-sm" id="btn-new-cat-profile">+ Yeni kategori</button>
    <div class="modal-actions"><button class="btn" id="btn-close-profile">Kapat</button><button class="btn btn-primary" id="btn-save-profile">Kaydet</button></div></div></div>`;
}
function notifStatusText(){
  if(!('Notification' in window)) return 'Bu tarayıcı sistem bildirimlerini desteklemiyor; hatırlatmalar uygulama içinde gösterilir.';
  if(Notification.permission==='granted') return 'Bildirim izni verildi.';
  if(Notification.permission==='denied') return 'Bildirim izni engellenmiş; tarayıcı ayarlarından açabilirsin. Şimdilik hatırlatmalar uygulama içinde gösterilir.';
  return 'Açtığında tarayıcı izin isteyecek.';
}
function newCatModalHTML(){
  return `<div class="modal-overlay"><div class="modal" id="newcat-modal-overlay"><h3>Yeni kategori</h3>
    <div class="sub">Tekrar eden bir alanın varsa kendi kategorini ekleyebilirsin.</div>
    <label>Kategori adı</label><input id="nc-name" data-autofocus placeholder="örn. İş / Müzik / Meditasyon"/>
    <label>Renk</label><input id="nc-color" type="color" value="#6B5B95"/>
    <div class="modal-actions"><button class="btn" id="btn-cancel-cat">Vazgeç</button><button class="btn btn-primary" id="btn-save-cat">Oluştur</button></div></div></div>`;
}
function sporProfileModalHTML(){
  return `<div class="modal-overlay"><div class="modal" id="spor-modal-overlay"><h3>Spor profili <span class="faint" style="font-size:12px; font-weight:400;">(opsiyonel)</span></h3>
    <div class="sub">Boy/kilo bilgisi yalnızca kişisel spor önerileri için kullanılır, istersen atlayabilirsin. Bu bilgi hiçbir zaman skor tahtasında/takip listesinde görünmez.</div>
    <div class="row-2"><div><label>Boy (cm)</label><input id="sp-height" type="number"/></div><div><label>Kilo (kg)</label><input id="sp-weight" type="number" step="0.1"/></div></div>
    <label>Hedef kilo (opsiyonel)</label><input id="sp-target" type="number" step="0.1"/>
    <div class="privacy-note">Yalnızca bu tarayıcıda saklanır.</div>
    <div class="modal-actions"><button class="btn" id="btn-skip-spor">Atla</button><button class="btn btn-primary" id="btn-save-spor">Kaydet</button></div></div></div>`;
}
function onboardingHTML(){
  return `<div style="max-width:440px; margin:50px auto 0;">
    <h1 style="font-size:26px; margin-bottom:8px;">Hedef Defteri'ne hoş geldin</h1>
    <p class="muted" style="font-size:14px; line-height:1.6; margin-bottom:18px;">Başlamak için sadece adını almamız yeterli. Spor kategorisini kullanmak istediğinde, istersen boy/kilo gibi opsiyonel bilgileri o an sorarız.</p>
    <label>Ad</label><input id="ob-name" placeholder="Adın"/>
    <div class="modal-actions" style="justify-content:flex-start;"><button class="btn btn-primary" id="btn-start">Başla</button></div></div>`;
}
function bindOnboarding(){
  const start = async ()=>{
    const name = document.getElementById('ob-name').value.trim() || 'Kullanıcı';
    state.profile = { name, displayName:'', heightCm:null, weightKg:null, targetWeightKg:null, joinBoard:false, lastInteraction:Date.now(), sporAsked:false, hintSeen:false };
    await saveProfile(); await checkAndAwardBadges(); render();
  };
  document.getElementById('btn-start').onclick = start;
  document.getElementById('ob-name').addEventListener('keydown', e=>{ if(e.key==='Enter') start(); });
}
