/* ================= ana render ================= */
function ensureTicker(){
  const has = Object.values(state.tasksByDate).some(list=>list.some(t=>t.status==='inprogress'));
  if(has && !progressTicker){ progressTicker = setInterval(()=>{ if(!busyUI() && !state.menuOpen) render(); }, 60000); }
  if(!has && progressTicker){ clearInterval(progressTicker); progressTicker=null; }
}
function render(){
  const root = document.getElementById('app'); hideTip();
  if(!state.loaded){ root.innerHTML = `<p class="muted" style="padding-top:60px;text-align:center;">Yükleniyor…</p>`; return; }
  if(!state.profile){ root.innerHTML = onboardingHTML(); bindOnboarding(); return; }
  const streak = computeStreak();
  const stToday = dayStats(todayISO());
  const needsNudge = state.profile.lastInteraction && (Date.now()-state.profile.lastInteraction > 6*60*60*1000) && stToday.tasks.some(t=>t.status==='pending');
  const tabs = [['today','Bugün'],['summary','Özet'],['badges','Rozetler'],['social','Sosyal']];
  const body = state.tab==='summary'? renderSummaryTab() : state.tab==='badges'? renderBadgesTab() : state.tab==='social'? renderSocialTab() : renderTodayTab();
  const toast = state.toast? `<div class="toast"><span>${escapeHTML(state.toast.text)}</span>${state.toast.action? `<button class="toast-btn" id="toast-action">${escapeHTML(state.toast.action.label)}</button>`:''}</div>` : '';
  root.innerHTML = `
    <div class="top">
      <div><h1>Hedef Defteri</h1><div class="date muted">${escapeHTML(fmtLong(todayISO()))} · ${escapeHTML(state.profile.name||'')}</div></div>
      <div class="top-right"><button class="icon-btn" id="btn-search" aria-label="Görev ara" title="Görev ara">${ICONS.search}</button><button class="icon-btn" id="btn-look" aria-label="Görünüm ve renk" title="Görünüm ve renk">${ICONS.look}</button>
      <div class="streak-pill" title="Art arda %100 tamamlanan gün sayısı">🔥 <b>${streak}</b> <span class="streak-word">gün seri</span></div></div>
    </div>
    <div class="tabbar">${tabs.map(([k,l])=>`<button class="tab-btn ${state.tab===k?'active':''}" data-tab="${k}">${l}</button>`).join('')}</div>
    ${timerBarHTML()}
    ${state.calculating? `<div class="calc-pill"><span class="spin"></span> Ağırlık hesaplanıyor…</div>` : ''}
    ${needsNudge? `<div class="banner"><span>Bir süredir bugünkü planını güncellemedin. Nasıl gidiyor?</span><button class="btn btn-sm" id="dismiss-banner">Tamam</button></div>` : ''}
    ${body}
    <div class="footer-note">Bildirimler bu sekme açıkken kontrol edilir; tarayıcı gerçek bir anlık bildirim (push) göndermez. Boy/kilo gibi bilgiler yalnızca bu tarayıcıda saklanır ve hiçbir zaman skor tahtasına/takip listesine yansımaz.</div>
    ${bottomNavHTML()}
    ${state.focus? focusHTML() : ''}
    ${toast}
    ${state.searchModal? searchModalHTML() : ''}
    ${state.lookModal? lookModalHTML() : ''}
    ${state.exportModal? exportModalHTML() : ''}
    ${state.tplModal? templateModalHTML(state.tplModal) : ''}
    ${state.studyModal? studyModalHTML(state.studyModal) : ''}
    ${state.planModal? planModalHTML(state.planModal) : ''}
    ${state.closeModal? closeModalHTML(state.closeModal) : ''}
    ${state.pickModal? pickModalHTML(state.pickModal) : ''}
    ${state.addModal? addTaskModalHTML(state.addModal) : ''}
    ${state.editModal? editTaskModalHTML(state.editModal) : ''}
    ${state.copyModal? copyModalHTML(state.copyModal) : ''}
    ${state.progressModal? progressModalHTML(state.progressModal) : ''}
    ${state.timerModal? timerModalHTML(state.timerModal) : ''}
    ${state.postponeModal? postponeModalHTML(state.postponeModal) : ''}
    ${state.profileModal? profileModalHTML() : ''}
    ${state.newCatModal? newCatModalHTML() : ''}
    ${state.sporProfileModal? sporProfileModalHTML() : ''}
    ${state.confirmModal? confirmModalHTML(state.confirmModal) : ''}`;
  bindEvents(); state.justDone = null;
  if(state.focus && !state.timer){ leaveFocus(); document.querySelectorAll('.focus').forEach(x=>x.remove()); }
  if(state.tab==='social'){ refreshBoard(); refreshFollows(); }
  ensureTicker(); ensureTimerInterval();
}
