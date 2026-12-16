/* ================= ortak parçalar ================= */
function renderRibbon(tasks, iso){
  if(tasks.length===0){
    return `<div class="ribbon"><div class="seg" data-state="pending" style="flex:1;"><div class="fill" style="background:var(--paper-2);"></div></div></div>`;
  }
  const total = tasks.reduce((s,t)=>s+t.weight,0) || 1;
  return `<div class="ribbon">${tasks.map(t=>{
    const c = catInfo(t.catKey); const flexBasis = (t.weight/total*100).toFixed(2);
    const st = ['done','missed','inprogress','partial'].includes(t.status)? t.status : 'pending';
    const part = ((t.status==='partial'||t.status==='inprogress') && t.donePct>0) ? `<div class="fill part" style="background:${c.color}; width:${t.donePct}%;"></div>` : '';
    const key = iso+'::'+t.id; const st2 = t.status==='done'? 'tamamlandı' : t.status==='missed'? 'ertelendi' : '%'+Math.round(taskFrac(t)*100);
    return `<div class="seg ${state.justDone===key?'just-done':''}" data-seg="${key}" tabindex="0" role="img" aria-label="${escapeHTML(t.title)}, ${st2}" data-state="${st}" style="flex:${flexBasis} 0 0; --cat:${c.color};"><div class="fill" style="background:${c.color};"></div>${part}</div>`;
  }).join('')}</div>`;
}
function taskMetaLine(iso, t){
  const total = dayStats(iso).total || 1; const share = Math.round(t.weight/total*100);
  const parts = [];
  if(t.time) parts.push(t.time);
  if(t.subtype==='antrenman') parts.push('Antrenman');
  if(t.subtype==='ogun') parts.push(t.ogunTuru==='ana'?'Ana öğün':'Ara öğün');
  if(t.subtype!=='ogun' && t.durationMin!=null) parts.push(t.durationMin+' dk');
  parts.push('gün payı %'+share);
  if((t.trackedSec||0)>=60) parts.push(Math.floor(t.trackedSec/60)+' dk çalışıldı');
  if(t.status==='partial') parts.push('yarım kaldı %'+t.donePct+(t.movedTo? ', kalanı → '+fmtShort(t.movedTo):'')+(t.note? ' — '+t.note:''));
  if(t.status==='inprogress'){
    const mins = t.startedAt? Math.floor((Date.now()-t.startedAt)/60000) : 0;
    parts.push((t.donePct>0? '%'+t.donePct+' yapıldı · ':'')+'devam ediyor'+(mins>=0 && mins<600? ' ('+mins+' dk)':''));
  }
  if(t.status==='missed') parts.push('ertelendi'+(t.movedTo? ' → '+fmtShort(t.movedTo):'')+(t.note? ': '+t.note:''));
  if(t.movedFrom && t.status!=='missed') parts.push(fmtShort(t.movedFrom)+' gününden');
  return escapeHTML(parts.join(' · '));
}
function checkBtnHTML(iso, t){
  const isMissed = t.status==='missed', isDone = t.status==='done'; const c = catInfo(t.catKey);
  const live = !!(state.timer && state.timer.runStart && state.timer.iso===iso && state.timer.taskId===t.id);
  let btnStyle = '';
  if(t.status==='inprogress') btnStyle = ` style="background:color-mix(in srgb, ${c.color} 32%, var(--card)); border-color:${c.color};"`;
  if(t.status==='partial') btnStyle = ` style="border-color:${c.color}; background:conic-gradient(${c.color} ${t.donePct}%, var(--card) 0);"`;
  return `<button class="check-btn ${isDone?'done':''} ${isMissed?'missed':''} ${live?'live':''}" data-task-btn="${iso}::${t.id}" ${isMissed?'disabled':''}${btnStyle} title="Kısa dokun: başlat · Basılı tut: tamamla" aria-label="${escapeHTML(t.title)}. Kısa dokun veya Enter: başlat. Basılı tut veya Boşluk: tamamla"><span class="ring" style="--p:0%"></span></button>`;
}
function taskRowHTML(iso, t, canDrag){
  const isMissed = t.status==='missed', isDone = t.status==='done', isProgress = t.status==='inprogress', isPartial = t.status==='partial';
  const c = catInfo(t.catKey); const key = iso+'::'+t.id; const open = state.menuOpen===key;
  const timerOn = !!(state.timer && state.timer.iso===iso && state.timer.taskId===t.id);
  let chips = '';
  if(isProgress) chips = `<div class="row-actions">${timerOn?'':`<button class="chip" data-timer="${key}">Zamanlayıcı</button>`}<button class="chip" data-progress="${key}">Yarıda bırak</button><button class="chip primary" data-finish="${key}">Tamamla</button></div>`;
  if(isPartial && !t.movedTo && !t.dropped) chips = `<div class="row-actions"><button class="chip" data-resume="${key}">Devam et</button><button class="chip primary" data-finish="${key}">Tamamla</button></div>`;
  return `<div class="task-row ${isMissed?'missed':''} ${state.flash===key?'flash':''}" data-row="${key}" ${t.time?'':'data-free="1"'} style="--cat:${c.color};">
    ${checkBtnHTML(iso,t)}
    <div class="task-info">
      <span class="task-title ${isDone?'done':''}">${escapeHTML(t.title)}</span>
      ${t.subtitle? `<div class="task-sub">${escapeHTML(t.subtitle)}</div>`:''}
      <div class="task-weight">${taskMetaLine(iso,t)}</div>
      ${timerOn? `<span class="live-badge ${state.timer.runStart?'on':''}"><i></i><span data-live>${timerDisplay(state.timer)}</span></span>`:''}
      ${stepsHTML(iso,t)}
      ${chips}
    </div>
    ${canDrag && !t.time? `<button class="drag-h" data-drag="${key}" aria-label="${escapeHTML(t.title)} sırasını değiştir. Sürükle ya da yukarı ve aşağı ok tuşlarını kullan" title="Sürükleyerek sırala">⠿</button>`:''}
    <div class="menu-root" data-menu-root>
      <button class="menu-btn" data-menu="${key}" aria-label="Seçenekler" aria-haspopup="true" aria-expanded="${open}">⋯</button>
      ${open? `<div class="row-menu">
        <button data-edit="${key}">Düzenle</button>
        ${(!isDone && !isMissed && !isProgress && !isPartial)? `<button data-done="${key}">Tamamla</button>`:''}
        ${isDone? `<button data-reopen="${key}">Tamamlandıyı geri al</button>`:''}
        ${(!isDone && !isMissed && !timerOn)? `<button data-five="${key}">5 dakika başla</button><button data-timer="${key}">Zamanlayıcı…</button>`:''}
        ${(!isDone && !isMissed)? `<button data-progress="${key}">${isProgress?'Yarıda bırak…':'İlerlemeyi güncelle…'}</button>`:''}
        ${isMissed? `<button data-restore="${key}">Beklemeye al</button>` : ((!isDone && !t.movedTo)? `<button data-postpone="${key}">Ertele veya taşı…</button>`:'')}
        <button class="danger" data-delete="${key}">Sil</button></div>`:''}
    </div>
  </div>`;
}
function categoryBlockHTML(c, iso, tasks){
  const doneN = tasks.filter(t=>t.status==='done').length;
  return `<div class="category-block"><div class="category-head">
      <div class="category-name"><span class="cat-dot" style="background:${c.color};"></span>${escapeHTML(c.label)}</div>
      <span class="cat-count">${doneN}/${tasks.length}</span></div>
    ${tasks.map(t=>taskRowHTML(iso, t, tasks.filter(x=>!x.time).length>1)).join('')}</div>`;
}
function jokerControlHTML(iso, st){
  if(!(iso<todayISO() && st.pct!==null && st.pct<streakGoal())) return '';
  if(state.jokers[iso]) return `<div class="joker-row"><span class="joker-tag">🛡️ Joker kullanıldı — serin korunuyor</span><button class="link-btn" data-joker="${iso}">geri al</button></div>`;
  const remaining = JOKER_LIMIT - jokersUsedThisMonth();
  if(remaining<=0) return `<div class="joker-row faint" style="font-size:12.5px;">Bu ay joker hakkın kalmadı.</div>`;
  return `<div class="joker-row"><button class="btn btn-sm" data-joker="${iso}">🛡️ Jokerimi kullan (kalan ${remaining})</button><span class="faint" style="font-size:12px;">Bu günü serini bozmadan korur.</span></div>`;
}
