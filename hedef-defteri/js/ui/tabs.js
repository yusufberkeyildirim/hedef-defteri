/* ================= sekmeler ================= */
function renderDayStrip(){
  const dates = weekDatesOf(state.selDate); const today = todayISO();
  const labels = ['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
  return `<div class="strip-card">
    <div class="week-nav">
      <button class="btn btn-sm" data-shift="-7" aria-label="Önceki hafta">‹ Önceki</button>
      <span class="week-label">${weekRangeLabel(dates)}${dates.includes(today)?'':` · <button class="link-btn" data-goto="${today}">bugüne dön</button>`}</span>
      <button class="btn btn-sm" data-shift="7" aria-label="Sonraki hafta">Sonraki ›</button>
    </div>
    <div class="day-strip">${dates.map((iso,i)=>{
      const st = dayStats(iso); const pct = (iso>today || st.pct===null)? 0 : st.pct;
      return `<button class="day-btn ${iso===state.selDate?'sel':''} ${iso===today?'today':''}" data-goto="${iso}" aria-label="${escapeHTML(fmtLong(iso))}">
        <span class="dn">${labels[i]}</span><span class="dd">${parseISO(iso).getDate()}</span>
        <span class="dbar"><i style="width:${state.jokers[iso]?100:pct}%"></i></span></button>`;
    }).join('')}</div>
  </div>`;
}
function renderTodayTab(){
  const iso = state.selDate; const st = dayStats(iso); const isToday = iso===todayISO();
  const hint = state.profile.hintSeen ? '' : `<div class="hint-card"><b>Nasıl çalışır?</b>
    <ol><li>Alttaki <b>＋</b> düğmesiyle kategori seç ve görevi oluştur.</li>
    <li>Görevin yuvarlağına <b>kısa dokun</b> → “devam ediyor”. <b>Basılı tut</b> → “tamamlandı”. Yarıda bırakırsan <b>Yarıda bırak</b> ile ne kadarını yaptığını gir.</li>
    <li>Üstteki şerit, görevlerin günün içindeki payına ve ilerlemene göre dolar.</li></ol>
    <button class="btn btn-sm btn-primary" id="btn-hint">Anladım</button></div>`;
  const cats = allCats().filter(c=>st.tasks.some(t=>t.catKey===c.key));
  const pop = state.justDone && state.justDone.startsWith(iso+'::') && st.pct===100;
  const timeline = state.ui.view==='timeline';
  const body = st.tasks.length===0
    ? `<div class="empty-card"><p>${isToday?'Bugün':'Bu gün'} için henüz görev yok.</p><button class="btn btn-primary" data-open-picker="1">+ Görev ekle</button>
      <div class="btn-row" style="justify-content:center; margin-top:10px;"><button class="btn btn-sm" id="btn-tpl-empty">Şablon uygula</button><button class="btn btn-sm" id="btn-study-empty">Sınav planla</button></div></div>`
    : timeline? timelineHTML(iso, st.tasks) : cats.map(c=>categoryBlockHTML(c, iso, sortTasks(st.tasks.filter(t=>t.catKey===c.key)))).join('');
  return `${isToday? motivationHTML() : ''}${hint}${renderDayStrip()}${examsHTML()}
  <div class="ribbon-card">
    <div class="ribbon-head"><h2>${isToday?'Bugünkü ilerleme':escapeHTML(fmtLong(iso))}</h2><span class="pct ${pop?'pop':''}">${st.pct===null?'—':st.pct+'%'}</span></div>
    ${renderRibbon(orderedTasks(st.tasks), iso)}
    <div class="ribbon-legend">
      <span class="legend-item"><span class="dot" style="background:var(--ink);"></span>tamamlandı</span>
      <span class="legend-item"><span class="dot" style="background:var(--ink); opacity:.5;"></span>devam / yarım</span>
      <span class="legend-item"><span class="dot" style="background:var(--ink); opacity:.22;"></span>bekliyor</span>
      <span class="legend-item"><span class="dot" style="background:var(--sand);"></span>ertelendi</span>
    </div>
  </div>
  ${isToday? carryHTML() : ''}${loadWarningHTML(iso, st.tasks)}${jokerControlHTML(iso, st)}
  <div class="section-title"><h2>${isToday?'Bugünün görevleri':'Günün görevleri'}</h2>
    <div class="btn-row">${st.tasks.length>0? `<div class="seg-ctl" role="group" aria-label="Görünüm"><button data-view="list" aria-pressed="${!timeline}">Liste</button><button data-view="timeline" aria-pressed="${timeline}">Çizelge</button></div><button class="btn btn-sm" id="btn-tpl">Şablonlar</button><button class="btn btn-sm" id="btn-copy" title="Günü kopyala">Kopyala</button>`:''}<button class="btn btn-sm" id="btn-profile">Profil</button></div></div>
  ${body}
  ${closeDayHTML(iso, st)}
  <button class="fab" id="btn-fab" data-open-picker="1" aria-label="Görev ekle">＋ Görev ekle</button>`;
}
function barRow(label, pct, color){
  return `<div class="bar-row"><span>${escapeHTML(label)}</span><div class="bar-track"><div class="bar-fill" style="width:${pct||0}%; background:${color};"></div></div><span class="bar-val">${pct===null?'–':'%'+pct}</span></div>`;
}
function renderSummaryTab(){
  const today = todayISO(); const dates = weekDates(0); const labels=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
  const remaining = JOKER_LIMIT - jokersUsedThisMonth();
  const heat = `<div class="week-card"><h2 class="h-sm">Bu hafta</h2>
    <div class="note">Bir güne dokunup Bugün ekranında açabilirsin. Ayda ${JOKER_LIMIT} joker hakkın var (bu ay kalan: ${remaining}).</div>
    <div class="week-row">${dates.map((iso,i)=>{
      const st=dayStats(iso); const jok=!!state.jokers[iso]; const future=iso>today;
      const h = st.pct===null?0:Math.max(4, st.pct*0.6);
      return `<button class="day-cell ${iso===today?'today':''}" data-open-day="${iso}"><div class="lbl">${labels[i]}${jok?' 🛡️':''}</div>
        <div class="day-bar-bg">${future?'':`<div class="day-bar-fill" style="height:${h}px; background:${(st.pct===100||jok)?'var(--gelisim)':'var(--ders)'};"></div>`}</div>
        <div class="day-pct">${future?'·':(st.pct===null?'–':st.pct+'%')}</div></button>`;
    }).join('')}</div></div>`;
  const cells = [-4,-3,-2,-1,0].map(o=>weekDates(o)).reduce((a,b)=>a.concat(b),[]).map(iso=>{
    const future = iso>today; const st = dayStats(iso); const p = state.jokers[iso]? 100 : st.pct;
    const bg = (future||p===null)? 'var(--paper-2)' : `color-mix(in srgb, var(--gelisim) ${Math.max(14,p)}%, var(--paper-2))`;
    return `<button class="heat-cell ${iso===today?'today':''}" ${future?'disabled':`data-open-day="${iso}"`} style="background:${bg};" title="${escapeHTML(fmtShort(iso))}${p!==null?' · %'+p:''}">${parseISO(iso).getDate()}</button>`;
  }).join('');
  const ins = weekdayInsight();
  const heat5 = `<div class="card"><h2 class="h-sm">Son 5 hafta</h2><div class="note">Koyu renk, o günün tamamlama yüzdesinin yüksek olduğunu gösterir.</div>
    <div class="heat-days">${labels.map(l=>`<span>${l}</span>`).join('')}</div>
    <div class="heat-grid">${cells}</div>
    ${ins? `<div class="note" style="margin-top:12px;">En verimli günün <b>${WD_NAMES[ins.best.i]}</b> (ort. %${ins.best.avg}), en zayıf günün <b>${WD_NAMES[ins.worst.i]}</b> (ort. %${ins.worst.avg}).</div>`:''}</div>`;
  const secOf = iso=> (state.tasksByDate[iso]||[]).reduce((a,t)=>a+(t.trackedSec||0),0);
  const secs = dates.map(secOf); const totalSec = secs.reduce((a,b)=>a+b,0); const maxSec = Math.max.apply(null, secs.concat([1]));
  const focus = `<div class="card"><h2 class="h-sm">Odak süresi</h2>
    <div class="note">Zamanlayıcıyla kaydettiğin çalışma süresi. Bu hafta toplam: <b>${totalSec>=60? fmtDur(totalSec) : '—'}</b> · Bugün: <b>${secOf(today)>=60? fmtDur(secOf(today)) : '—'}</b></div>
    <div class="week-row">${dates.map((iso,i)=>`<div class="day-cell ${iso===today?'today':''}"><div class="lbl">${labels[i]}</div>
      <div class="day-bar-bg"><div class="day-bar-fill" style="height:${secs[i]>0?Math.max(3, secs[i]/maxSec*60):0}px; background:var(--ders);"></div></div>
      <div class="day-pct">${secs[i]>=60? Math.floor(secs[i]/60)+' dk':'–'}</div></div>`).join('')}</div></div>`;
  const trendRows = [-3,-2,-1,0].map(o=>{
    const avg = weeklyAverage(weekDates(o));
    return barRow(o===0?'Bu hafta':(o===-1?'Geçen hafta':(-o)+' hafta önce'), avg, 'var(--ders)');
  }).join('');
  const trend = `<div class="card"><h2 class="h-sm">Son 4 haftanın seyri</h2><div class="note">Haftalık ortalama tamamlama yüzdesi.</div>${trendRows}</div>`;
  const cs = categoryStats(28).sort((a,b)=>a.pct-b.pct);
  let catHTML = `<div class="faint" style="font-size:13px;">Henüz yeterli veri yok.</div>`;
  if(cs.length>0){
    catHTML = cs.map(c=>barRow(catInfo(c.key).label, c.pct, catInfo(c.key).color)).join('');
    if(cs.length>1) catHTML += `<div class="note" style="margin-top:12px;">En çok ihmal edilen: <b>${escapeHTML(catInfo(cs[0].key).label)}</b> (%${cs[0].pct}).</div>`;
  }
  const cat = `<div class="card"><h2 class="h-sm">Kategori bazında tamamlama</h2><div class="note">Son 28 gün.</div>${catHTML}</div>`;
  const rows = [];
  dates.filter(d=>d<=today).forEach(iso=>{ (state.tasksByDate[iso]||[]).filter(t=>t.status==='missed'||t.status==='partial').forEach(t=>rows.push({iso,t})); });
  const missed = `<div class="missed-week-card"><h2 class="h-sm">Bu hafta ertelenen ve yarım kalanlar</h2>${rows.length===0
    ? `<div class="faint" style="font-size:13.5px;">Ertelenen veya yarım kalan görev yok.</div>`
    : rows.map(r=>`<div class="missed-week-row"><span>${escapeHTML(weekdayName(r.iso))} · ${escapeHTML(r.t.title)} — ${r.t.status==='partial'? '%'+r.t.donePct+' yapıldı' : 'ertelendi'}${r.t.movedTo? ' → '+escapeHTML(fmtShort(r.t.movedTo)):''}${r.t.note?' ('+escapeHTML(r.t.note)+')':''}</span><span class="faint">${escapeHTML(catInfo(r.t.catKey).label)}</span></div>`).join('')}</div>`;
  const ics = `<div class="card"><h2 class="h-sm">Takvime aktar</h2>
    <div class="note">Bugünden itibaren planlanan, tamamlanmamış görevleri .ics dosyası olarak indirir; Google Takvim, Apple Takvim ve Outlook'a eklenebilir. Saat girdiysen etkinlik o saatte, girmediysen tüm gün olarak görünür.</div>
    <button class="btn btn-sm" id="btn-ics">.ics dosyasını indir</button></div>`;
  return heat+heat5+focus+trend+cat+weightCardHTML()+missed+ics;
}
function renderBadgesTab(){
  return `<div class="badges-card"><h2 class="h-sm" style="margin-bottom:12px;">Rozetler</h2>
    <div class="badge-grid">${BADGES.map(b=>{
      const earned = state.earnedBadges[b.id];
      return `<div class="badge-card ${earned?'':'locked'}"><div class="icon">${b.icon}</div><div class="btitle">${escapeHTML(b.title)}</div><div class="bdesc">${escapeHTML(b.desc)}</div><div class="bdate">${earned?'kazanıldı':'kilitli'}</div></div>`;
    }).join('')}</div></div>`;
}
function renderSocialTab(){
  const streak = computeStreak(); const wk = weeklyAverage(weekDates(0));
  const earnedCount = Object.keys(state.earnedBadges).length; const joined = state.profile.joinBoard;
  return `<div class="profile-card"><h2 class="h-sm">Profilin</h2>
    <div class="profile-stats">
      <div class="stat-box"><div class="n">${streak}</div><div class="l">gün seri</div></div>
      <div class="stat-box"><div class="n">${wk===null?'—':wk+'%'}</div><div class="l">bu hafta ort.</div></div>
      <div class="stat-box"><div class="n">${totalCompletedTasks()}</div><div class="l">tamamlanan görev</div></div>
      <div class="stat-box"><div class="n">${earnedCount}/${BADGES.length}</div><div class="l">rozet</div></div>
    </div>
    <div style="margin-top:14px; display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
      <button class="btn btn-sm" id="btn-export">Verilerini indir (JSON)</button>
      <label class="btn btn-sm file-btn">Yedekten yükle<input type="file" id="file-import" accept="application/json,.json" hidden></label>
    </div>
    <div class="note" style="margin-top:8px;">İndirdiğin yedek dosyasını bu butonla geri yükleyebilirsin; yedekteki günler mevcut verinin üzerine yazılır.</div>
  </div>
  <div class="board-card"><h2 class="h-sm">Skor tahtası</h2>
    <div class="note">Katılırsan görünen adın, serin ve haftalık ortalaman bu bağlantıyı kullanan herkese görünür olur. Boy/kilo gibi bilgiler asla paylaşılmaz. Bu gerçek bir arkadaş listesi değil — herkese açık ortak bir pano.${window.__storagePolyfill? ' <b>Bu kopyada pano yalnızca bu tarayıcıdaki kayıtları gösterir.</b>':''}</div>
    <div id="board-list">Yükleniyor…</div>
    ${joined? '' : `<div class="join-row"><input id="display-name-input" placeholder="Panoda görünecek adın" value="${escapeHTML(state.profile.displayName||'')}"/><button class="btn btn-primary" id="btn-join-board">Panoya katıl</button></div>`}
    ${joined? `<div style="margin-top:10px;"><button class="btn btn-sm" id="btn-leave-board">Panodan ayrıl</button></div>`:''}
  </div>
  <div class="board-card"><h2 class="h-sm">Takip ettiklerin</h2>
    <div class="note">Takip, onay gerektirmez — panodaki birinin adını takip listene eklersin, güncel istatistiklerini burada görürsün.</div>
    <div id="follow-list">Yükleniyor…</div></div>`;
}
