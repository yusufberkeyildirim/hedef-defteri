/* ================= alt gezinme çubuğu ================= */
const ICONS = {
  today:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4M9 15l2 2 4-4"/></svg>',
  summary:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20v-7M12 20V5M19 20v-10"/></svg>',
  badges:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.5 7 21l5-2.6L17 21l-1.5-7.5"/></svg>',
  social:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5.4a3.5 3.5 0 0 1 0 6.2M18 14.6c2.1.8 3.5 2.7 3.5 5.4"/></svg>',
  plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  search:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>',
  look:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.5 0 2.2-1 1.8-2.2-.5-1.5.4-2.8 2-2.8H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10z"/><path d="M7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01"/></svg>',
};
function bottomNavHTML(){
  const b = (k,l)=>`<button data-tab="${k}" class="${state.tab===k?'active':''}" ${state.tab===k?'aria-current="page"':''}>${ICONS[k]}<span>${l}</span></button>`;
  return `<nav class="bottom-nav" aria-label="Ana gezinme">${b('today','Bugün')}${b('summary','Özet')}<button class="plus" data-open-picker="1" aria-label="Görev ekle">${ICONS.plus}</button>${b('badges','Rozetler')}${b('social','Sosyal')}</nav>`;
}
