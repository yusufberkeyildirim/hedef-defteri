/* ================= yeni özelliklerin olayları ================= */
function bindFeatureEvents($){
  const on = (attr, fn)=>document.querySelectorAll('['+attr+']').forEach(b=>{ b.onclick=()=>fn(splitKey(b,attr), b); });
  bindRibbon(); document.querySelectorAll('[data-drag]').forEach(bindDrag);
  if($('btn-search')) $('btn-search').onclick = ()=>{ state.searchModal=true; render(); };
  if($('btn-look')) $('btn-look').onclick = ()=>{ state.lookModal=true; render(); };
  if($('btn-tpl')) $('btn-tpl').onclick = ()=>{ state.tplModal={iso:state.selDate}; render(); };
  if($('btn-tpl-empty')) $('btn-tpl-empty').onclick = ()=>{ state.tplModal={iso:state.selDate}; render(); };
  if($('btn-study-empty')) $('btn-study-empty').onclick = openStudy;
  on('data-view', async ([v])=>{ state.ui.view=v; await saveUI(); render(); });
  on('data-steps', ([iso,id])=>{ const k=iso+'::'+id; state.openSteps[k]=!state.openSteps[k]; render(); });
  document.querySelectorAll('[data-step]').forEach(c=>{ c.onchange=()=>{ const [iso,id,s]=splitKey(c,'data-step'); toggleStep(iso,id,s); }; });
  on('data-five', ([iso,id])=>{ state.menuOpen=null; startTimer(iso,id,'five'); });
  on('data-done', ([iso,id])=>{ state.menuOpen=null; completeTask(iso,id); });
  on('data-reopen', ([iso,id])=>{ state.menuOpen=null; reopenTask(iso,id); });
  on('data-tm', ([a])=>{ if(a==='pause') pauseTimer(); if(a==='resume') resumeTimer(); if(a==='stop') stopTimer(); });
  if($('tm-focus')) $('tm-focus').onclick = enterFocus;
  if($('focus-exit')) $('focus-exit').onclick = ()=>{ leaveFocus(); render(); };
  on('data-carry-today', ([iso,id])=>moveTask(iso,id,todayISO(),''));
  on('data-carry-drop', ([iso,id])=>dropCarry(iso,id));
  if($('carry-all')) $('carry-all').onclick = carryAll;
  if($('carry-hide')) $('carry-hide').onclick = async ()=>{ state.ui.carryHidden=todayISO(); await saveUI(); render(); };
  on('data-load-hide', async ([iso])=>{ state.ui.loadHidden=iso; await saveUI(); render(); });
  on('data-close-day', ([iso])=>{ state.closeModal={iso}; render(); });
  const noteY = ()=>state.dayNotes[addDays(todayISO(),-1)];
  if($('first-add')) $('first-add').onclick = ()=>{ state.pickModal={dateIso:todayISO(), title:noteY().first}; render(); };
  if($('first-skip')) $('first-skip').onclick = async ()=>{ noteY().firstUsed=true; await saveNotes(); render(); };
  on('data-plan', ([id])=>{ state.planModal=id; render(); });
  on('data-hit', ([iso,id])=>openHit(iso,id));
  if($('kg-toggle')) $('kg-toggle').onclick = ()=>{ state.weightShown=!state.weightShown; render(); };
  if($('kg-save')) $('kg-save').onclick = ()=>{ const v=Number($('kg-new').value); if(!(v>=20 && v<=400)){ $('kg-new').focus(); return; } logWeight(Math.round(v*10)/10); };

  if($('look-modal-overlay')) $('btn-close-look').onclick = ()=>{ state.lookModal=false; render(); };
  if($('look-modal-overlay') || $('profile-modal-overlay')) bindLook();
  if($('add-modal-overlay') || $('edit-modal-overlay')){ bindStepEditor(); bindRepeat(); }
  if($('tpl-modal-overlay')){
    const m = state.tplModal; $('btn-cancel-tpl').onclick = ()=>{ state.tplModal=null; render(); };
    on('data-apply-tpl', ([id])=>{ state.tplModal=null; applyTemplate(id, m.iso); });
    if($('btn-save-tpl')) $('btn-save-tpl').onclick = ()=>{ const v=$('tpl-name').value.trim(); if(!v){ $('tpl-name').focus(); return; } state.tplModal=null; createTemplate(m.iso, v); };
  }
  if($('search-modal-overlay')){
    const q=$('sr-q'), out=$('sr-out'); const run = ()=>{ out.innerHTML = searchResultsHTML(q.value); out.querySelectorAll('[data-hit]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-hit'); openHit(iso,id); }; }); };
    q.oninput = run; $('btn-close-search').onclick = ()=>{ state.searchModal=false; render(); };
    run(); loadAllDays().then(()=>{ if(document.body.contains(q)) run(); });
  }
  if($('study-modal-overlay')){
    const m = state.studyModal;
    if(m.step===1){
      $('btn-cancel-study').onclick = ()=>{ state.studyModal=null; render(); };
      $('btn-study-next').onclick = ()=>{
        m.draft = {name:$('st-name').value.trim(), start:$('st-start').value, examDate:$('st-exam').value, topics:$('st-topics').value, days:Array.from(document.querySelectorAll('.st-day:checked')).map(x=>Number(x.value)), dur:Math.max(5,Number($('st-dur').value)||45), review:$('st-review').checked};
        const r = buildStudyRows(m.draft); if(r.error){ $('st-err').textContent=r.error; $('st-err').scrollIntoView({block:'center'}); return; }
        m.rows=r.rows; m.step=2; render();
      };
    } else {
      $('btn-study-back').onclick = ()=>{ m.step=1; render(); };
      $('btn-study-save').onclick = ()=>{
        const rows = Array.from(document.querySelectorAll('.plan-row')).map(r=>({title:r.querySelector('.pl-t').value.trim(), iso:r.querySelector('.pl-d').value, review:r.dataset.review==='1'})).filter(r=>r.title && r.iso);
        if(rows.length) commitStudy(m.draft, rows);
      };
    }
  }
  if($('plan-modal-overlay')){
    const id = state.planModal; $('btn-close-plan').onclick = ()=>{ state.planModal=null; render(); };
    $('btn-del-plan').onclick = ()=>{ state.planModal=null; state.confirmModal={title:'Planı sil', text:'Henüz başlanmamış çalışmalar silinir. Tamamladıkların ve yarım kalanlar günlerinde kalır.', okLabel:'Sil', onOk:()=>deletePlan(id)}; render(); };
  }
  if($('close-modal-overlay')){
    const iso = state.closeModal.iso; $('btn-cancel-close').onclick = ()=>{ state.closeModal=null; render(); };
    $('btn-save-close').onclick = async ()=>{ const good=$('cl-good').value.trim(), first=$('cl-first').value.trim(); if(good||first) state.dayNotes[iso]={good,first}; else delete state.dayNotes[iso]; state.closeModal=null; await saveNotes(); render(); };
  }
  if($('export-modal-overlay')){
    $('btn-cancel-export').onclick = ()=>{ state.exportModal=false; render(); };
    $('btn-do-export').onclick = ()=>{ const b=$('ex-body').checked; state.exportModal=false; render(); exportData(b); };
  }
  document.querySelectorAll('[data-del-tpl]').forEach(b=>{ b.onclick=()=>{ const id=b.getAttribute('data-del-tpl'), t=state.templates.find(x=>x.id===id);
    state.confirmModal={title:'Şablonu sil', text:`“${t?t.name:''}” şablonu silinecek. Günlere eklenmiş görevler kalır.`, okLabel:'Sil', onOk:async ()=>{ state.templates=state.templates.filter(x=>x.id!==id); await saveTemplates(); render(); }}; render(); }; });
}

function dayNumber(iso){ const p=iso.split('-').map(Number); return Math.floor(Date.UTC(p[0],p[1]-1,p[2])/86400000); }
function dailyState(){
  const today = todayISO(); const st = dayStats(today);
  if(st.tasks.length===0){
    const recent = [1,2,3].some(n=>(state.tasksByDate[isoOfDaysAgo(n)]||[]).length>0);
    const older = Object.keys(state.tasksByDate).some(d=>d<isoOfDaysAgo(3) && state.tasksByDate[d].length>0);
    return (!recent && older) ? 'comeback' : 'empty';
  }
  if(st.pct===100) return 'done';
  if(st.pct>=50) return 'half';
  if(new Date().getHours()>=21) return 'late';
  if(st.pct>0) return 'progress';
  return 'general';
}
function dailyLine(){
  const n = dayNumber(todayISO()); const own = (state.ui.ownLines||[]).filter(Boolean); const kind = dailyState();
  if(own.length && kind==='general' && n%2===0) return own[Math.floor(n/2)%own.length];
  const pool = DAILY_LINES[kind]; return pool[n%pool.length];
}
function motivationHTML(){
  if(state.ui.lines===false) return '';
  const today = todayISO(); const yNote = state.dayNotes[addDays(today,-1)];
  let next = '';
  if(yNote && yNote.first && !yNote.firstUsed){
    next = `<div class="moti-next"><span>Dün kendine yazdığın ilk iş: <b>${escapeHTML(yNote.first)}</b></span><button class="chip primary" id="first-add">Göreve ekle</button><button class="link-btn" id="first-skip">Geç</button></div>`;
  } else if(!state.timer){
    const t = orderedTasks(state.tasksByDate[today]||[]).find(x=>x.status==='pending' || (x.status==='partial' && !x.movedTo));
    if(t && t.subtype!=='ogun') next = `<div class="moti-next"><span>Sıradaki: <b>${escapeHTML(t.title)}</b></span><button class="chip" data-five="${today}::${t.id}">5 dakika başla</button></div>`;
  }
  return `<div class="moti"><p class="moti-text">${escapeHTML(dailyLine())}</p>${next}</div>`;
}

/* ================= olaylar ================= */
function splitKey(b, attr){ return b.getAttribute(attr).split('::'); }
function openAdd(dateIso, catKey, subtype, title){
  if(catKey==='spor' && !state.profile.sporAsked){
    state.pendingQuickAdd = {dateIso, catKey, subtype, title}; state.sporProfileModal = true; render(); return;
  }
  state.addModal = {dateIso, catKey, subtype:subtype||null, title}; render();
}
function bindEvents(){
  const $ = id=>document.getElementById(id);
  document.querySelectorAll('[data-tab]').forEach(b=>{ b.onclick=()=>{ state.tab=b.getAttribute('data-tab'); state.menuOpen=null; render(); }; });
  if($('btn-profile')) $('btn-profile').onclick = ()=>{ state.profileModal=true; render(); };
  if($('btn-export')) $('btn-export').onclick = ()=>{ if(hasBodyInfo()){ state.exportModal=true; render(); } else exportData(true); };
  if($('btn-copy')) $('btn-copy').onclick = ()=>{ state.copyModal={iso:state.selDate}; render(); };
  if($('btn-hint')) $('btn-hint').onclick = async ()=>{ state.profile.hintSeen=true; await saveProfile(); render(); };
  if($('toast-action')) $('toast-action').onclick = ()=>{ const a=state.toast&&state.toast.action; state.toast=null; if(toastTimer) clearTimeout(toastTimer); if(a) a.fn(); else render(); };
  if($('file-import')) $('file-import').onchange = async e=>{
    const f = e.target.files[0]; if(!f) return;
    try{
      const p = JSON.parse(await f.text());
      if(!p || typeof p!=='object' || (!p.tasksByDate && !p.profile)) throw new Error('geçersiz');
      const n = Object.keys(p.tasksByDate||{}).length;
      state.confirmModal = {title:'Yedekten yükle', text:`Yedekte ${n} günlük görev verisi var. Aynı tarihlerdeki mevcut görevlerin üzerine yazılacak. Devam edilsin mi?`, okLabel:'Yükle', onOk:()=>importData(p)};
      render();
    }catch(err){ showToast('Bu dosya geçerli bir yedek değil.'); render(); }
  };

  document.querySelectorAll('[data-goto]').forEach(b=>{ b.onclick=()=>selectDay(b.getAttribute('data-goto')); });
  document.querySelectorAll('[data-shift]').forEach(b=>{ b.onclick=()=>selectDay(addDays(state.selDate, Number(b.getAttribute('data-shift')))); });
  document.querySelectorAll('[data-open-day]').forEach(b=>{ b.onclick=async ()=>{ state.tab='today'; await selectDay(b.getAttribute('data-open-day')); }; });
  document.querySelectorAll('[data-open-picker]').forEach(b=>{ b.onclick=()=>{ state.pickModal={dateIso:state.selDate}; render(); }; });
  bindFeatureEvents($);

  document.querySelectorAll('[data-menu]').forEach(b=>{
    b.onclick = e=>{ e.stopPropagation(); const k=b.getAttribute('data-menu'); state.menuOpen = state.menuOpen===k? null : k; render(); };
  });
  document.querySelectorAll('[data-edit]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-edit'); state.menuOpen=null; state.editModal={iso, taskId:id}; render(); }; });
  document.querySelectorAll('[data-progress]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-progress'); state.menuOpen=null; state.progressModal={iso, taskId:id}; render(); }; });
  document.querySelectorAll('[data-finish]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-finish'); completeTask(iso,id); }; });
  document.querySelectorAll('[data-resume]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-resume'); toggleInProgress(iso,id); }; });
  document.querySelectorAll('[data-postpone]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-postpone'); state.menuOpen=null; state.postponeModal={iso, taskId:id}; render(); }; });
  document.querySelectorAll('[data-restore]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-restore'); state.menuOpen=null; restoreTask(iso,id); }; });
  document.querySelectorAll('[data-delete]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-delete'); state.menuOpen=null; deleteTask(iso,id); }; });
  document.querySelectorAll('[data-joker]').forEach(b=>{ b.onclick=()=>toggleJoker(b.getAttribute('data-joker')); });
  document.querySelectorAll('[data-task-btn]').forEach(b=>{
    const [iso,id] = splitKey(b,'data-task-btn');
    bindLongPress(b, ()=>toggleDone(iso,id), ()=>toggleInProgress(iso,id));
  });

  document.querySelectorAll('[data-timer]').forEach(b=>{ b.onclick=()=>{ const [iso,id]=splitKey(b,'data-timer'); state.menuOpen=null; state.timerModal={iso, taskId:id}; render(); }; });
  if($('tm-pause')) $('tm-pause').onclick = pauseTimer;
  if($('tm-resume')) $('tm-resume').onclick = resumeTimer;
  if($('tm-stop')) $('tm-stop').onclick = stopTimer;
  if($('btn-ics')) $('btn-ics').onclick = exportICS;
  if($('timer-modal-overlay')){
    $('btn-cancel-timer').onclick = ()=>{ state.timerModal=null; render(); };
    document.querySelectorAll('[data-start-timer]').forEach(b=>{ b.onclick = async ()=>{ const m=state.timerModal; state.timerModal=null; await startTimer(m.iso, m.taskId, b.getAttribute('data-start-timer')); }; });
  }
  if($('pick-modal-overlay')){
    $('btn-cancel-pick').onclick = ()=>{ state.pickModal=null; render(); };
    document.querySelectorAll('[data-pick]').forEach(b=>{
      b.onclick = ()=>{
        const v = b.getAttribute('data-pick'); const dateIso = state.pickModal.dateIso, title = state.pickModal.title; state.pickModal = null;
        if(v==='__study'){ openStudy(); return; }
        if(v==='__new'){ state.newCatModal = {dateIso}; render(); return; }
        const [cat, sub] = v.split('::'); openAdd(dateIso, cat, sub||null, title);
      };
    });
  }
  if($('add-modal-overlay')){
    $('btn-cancel-add').onclick = ()=>{ state.addModal=null; render(); };
    $('btn-save-add').onclick = async ()=>{
      const m = state.addModal; const title = $('f-title').value.trim(); if(!title){ $('f-title').focus(); return; }
      const sub = $('f-sub').value.trim(); const dateIso = m.dateIso; const time = $('f-time').value || ''; const repeat = readRepeat(); const subtasks = readStepEditor(); state.tab = 'today';
      if(m.title){ const n = state.dayNotes[addDays(todayISO(),-1)]; if(n && n.first===m.title){ n.firstUsed = true; saveNotes(); } }
      if(m.subtype==='ogun'){
        const turu = $('f-ogun-turu').value; state.addModal=null; render();
        await addTask({catKey:'spor', title, subtitle:sub, dateIso, subtype:'ogun', ogunTuru:turu, weightOverride:mealWeight(turu), time, repeat}); return;
      }
      const dur = Number($('f-duration').value)||30; const difficulty = $('f-diff').value;
      if(m.subtype==='antrenman'){
        state.addModal=null; render();
        await addTask({catKey:'spor', title, subtitle:sub, durationMin:dur, dateIso, subtype:'antrenman', difficulty, time, repeat, subtasks}); return;
      }
      const res = $('f-resource').value.trim(); const catKey = m.catKey;
      state.addModal=null; render();
      await addTask({catKey, title, subtitle:[sub,res].filter(Boolean).join(' · '), resource:res, durationMin:dur, dateIso, difficulty, time, repeat, subtasks});
    };
  }
  if($('edit-modal-overlay')){
    $('btn-cancel-edit').onclick = ()=>{ state.editModal=null; render(); };
    $('btn-save-edit').onclick = async ()=>{
      const m = state.editModal; const t = findTask(m.iso, m.taskId);
      if(!t){ state.editModal=null; render(); return; }
      const title = $('e-title').value.trim(); if(!title){ $('e-title').focus(); return; }
      const sub = $('e-sub').value.trim(); const time = $('e-time').value || ''; const subtasks = readStepEditor();
      if(t.subtype==='ogun'){ const turu=$('e-ogun-turu').value; state.editModal=null; render(); await editTask(m.iso, m.taskId, {title, subtitle:sub, ogunTuru:turu, time}); return; }
      const dur = Number($('e-duration').value)||30; const difficulty = $('e-diff').value;
      if(t.subtype==='antrenman'){ state.editModal=null; render(); await editTask(m.iso, m.taskId, {title, subtitle:sub, durationMin:dur, difficulty, time, subtasks}); return; }
      const res = $('e-resource').value.trim();
      state.editModal=null; render(); await editTask(m.iso, m.taskId, {title, subtitle:sub, resource:res, durationMin:dur, difficulty, time, subtasks});
    };
  }
  if($('progress-modal-overlay')){
    $('pg-range').oninput = ()=>{ $('pg-val').textContent = '%'+$('pg-range').value; };
    $('btn-cancel-pg').onclick = ()=>{ state.progressModal=null; render(); };
    $('btn-save-pg').onclick = async ()=>{
      const m = state.progressModal; const pct = Number($('pg-range').value); const note = $('pg-note').value.trim();
      state.progressModal=null; render(); await saveProgress(m.iso, m.taskId, pct, note);
    };
  }
  if($('postpone-modal-overlay')){
    $('btn-cancel-pp').onclick = ()=>{ state.postponeModal=null; render(); };
    const kind = ()=>document.querySelector('[name=pp-kind]:checked').value;
    document.querySelectorAll('[name=pp-kind]').forEach(x=>{ x.onchange=()=>{ $('pp-date').hidden = kind()!=='date'; $('btn-save-pp').textContent = kind()==='stay'? 'Ertele' : 'Taşı'; }; });
    $('btn-save-pp').onclick = async ()=>{
      const m=state.postponeModal; const note=$('pp-note').value.trim(); const k=kind(), today=todayISO(); const base=m.iso>today? m.iso : today;
      const target = k==='next'? addDays(base,1) : k==='date'? $('pp-date').value : null;
      if(k==='date' && (!target || target<today || target===m.iso)){ $('pp-date').focus(); return; }
      state.postponeModal=null; render();
      if(target) await moveTask(m.iso, m.taskId, target, note); else await postponeTask(m.iso, m.taskId, note);
    };
  }
  if($('confirm-modal-overlay')){
    $('btn-confirm-cancel').onclick = async ()=>{ const m=state.confirmModal; state.confirmModal=null; render(); if(m.onCancel) await m.onCancel(); };
    $('btn-confirm-ok').onclick = async ()=>{ const m=state.confirmModal; state.confirmModal=null; render(); await m.onOk(); };
  }
  if($('copy-modal-overlay')){
    $('btn-cancel-copy').onclick = ()=>{ state.copyModal=null; render(); };
    $('btn-save-copy').onclick = async ()=>{
      const src = state.copyModal.iso; const targets = [];
      document.querySelectorAll('.cp-day:checked').forEach(c=>targets.push(c.value));
      if($('cp-repeat').checked){ for(let k=1;k<=4;k++) targets.push(addDays(src, 7*k)); }
      if(targets.length===0) return;
      state.copyModal=null; render(); await copyDay(src, targets);
    };
  }
  if($('profile-modal-overlay')){
    $('btn-close-profile').onclick = ()=>{ state.profileModal=false; render(); };
    $('btn-new-cat-profile').onclick = ()=>{ state.newCatModal={dateIso:null}; render(); };
    $('nf-enabled').onchange = ()=>{
      const st = $('nf-status');
      if($('nf-enabled').checked && 'Notification' in window && Notification.permission==='default'){
        Notification.requestPermission().then(()=>{ if(st) st.textContent = notifStatusText(); });
      } else if(st){ st.textContent = notifStatusText(); }
    };
    document.querySelectorAll('[data-del-cat]').forEach(b=>{
      b.onclick = async ()=>{
        await loadAllDays(); const key = b.getAttribute('data-del-cat');
        const used = Object.values(state.tasksByDate).some(list=>list.some(t=>t.catKey===key));
        if(used){ showToast('Bu kategoride görev var; önce görevleri sil veya başka güne taşı.'); render(); return; }
        const c = customCats.find(x=>x.key===key);
        state.confirmModal = {title:'Kategoriyi sil', text:`“${c? c.label:''}” kategorisi silinecek.`, okLabel:'Sil', onOk: async ()=>{ customCats = customCats.filter(x=>x.key!==key); await saveCustomCats(); render(); }};
        render();
      };
    });
    $('btn-save-profile').onclick = async ()=>{
      state.profile.name = $('p-name').value.trim() || state.profile.name;
      state.profile.heightCm = Number($('p-height').value)||null;
      state.profile.weightKg = Number($('p-weight').value)||null;
      state.profile.targetWeightKg = Number($('p-target').value)||null;
            state.profile.streakGoal = Number($('p-goal').value);
      state.profile.notif = {enabled:$('nf-enabled').checked, dailyTime:$('nf-daily').value||'', taskTimes:$('nf-tasks').checked, checkHours:Number($('nf-check').value), overTime:$('nf-over').checked};
      document.querySelectorAll('.cc-name').forEach(inp=>{ const c=customCats.find(x=>x.key===inp.dataset.key); if(c && inp.value.trim()) c.label=inp.value.trim(); });
      document.querySelectorAll('.cc-color').forEach(inp=>{ const c=customCats.find(x=>x.key===inp.dataset.key); if(c) c.color=inp.value; });
      state.ui.lines = $('ln-on').checked; state.ui.ownLines = $('ln-own').value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
      document.querySelectorAll('.tpl-n').forEach(inp=>{ const t=state.templates.find(x=>x.id===inp.dataset.key); if(t && inp.value.trim()) t.name=inp.value.trim(); });
      await saveUI(); await saveTemplates(); await saveCustomCats(); await saveProfile(); state.profileModal=false; render();
    };
  }
  if($('newcat-modal-overlay')){
    $('btn-cancel-cat').onclick = ()=>{ state.newCatModal=null; render(); };
    $('btn-save-cat').onclick = async ()=>{
      const name = $('nc-name').value.trim(); if(!name){ $('nc-name').focus(); return; }
      const key = 'c_'+uid(); customCats.push({key, label:name, color:$('nc-color').value});
      const ctx = state.newCatModal; state.newCatModal = null;
      await saveCustomCats(); await checkAndAwardBadges();
      if(ctx && ctx.dateIso){ state.addModal = {dateIso:ctx.dateIso, catKey:key, subtype:null}; }
      render();
    };
  }
  if($('spor-modal-overlay')){
    const finishSpor = async ()=>{
      state.profile.sporAsked = true; await saveProfile(); state.sporProfileModal=false;
      const pending = state.pendingQuickAdd; state.pendingQuickAdd=null; state.addModal=pending; render();
    };
    $('btn-skip-spor').onclick = ()=>finishSpor();
    $('btn-save-spor').onclick = async ()=>{
      state.profile.heightCm = Number($('sp-height').value)||null;
      state.profile.weightKg = Number($('sp-weight').value)||null;
      state.profile.targetWeightKg = Number($('sp-target').value)||null;
      await finishSpor();
    };
  }
  if($('btn-join-board')){
    $('btn-join-board').onclick = async ()=>{
      const dn = $('display-name-input').value.trim(); if(!dn) return;
      state.profile.displayName = dn; state.profile.joinBoard = true; await saveProfile();
      await window.storage.set('board:'+dn, JSON.stringify({displayName:dn, streak:computeStreak(), weeklyPct:weeklyAverage(weekDates(0))||0}), true);
      await checkAndAwardBadges(); render();
    };
  }
  if($('btn-leave-board')){
    $('btn-leave-board').onclick = async ()=>{
      try{ await window.storage.delete('board:'+state.profile.displayName, true); }catch(e){}
      state.profile.joinBoard = false; await saveProfile(); render();
    };
  }
  const af = document.querySelector('.modal [data-autofocus]'); if(af && !af.value) af.focus();
}
