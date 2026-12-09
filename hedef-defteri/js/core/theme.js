/* ================= tema motoru =================
   Sayfa çizilmeden önce çalışır; böylece açılışta renk çakması olmaz.
   theme: system | paper | ink | sepia   density: comfy | compact   accent: null | '#RRGGBB' */
(function(){
  const root = document.documentElement;
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  const OVERRIDES = ['--paper','--paper-2','--card','--ink-soft','--ink-faint','--accent','--on-accent'];
  let current = {};
  function rgb(h){ return [1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); }
  function hex(a){ return '#'+a.map(v=>Math.round(Math.max(0,Math.min(255,v))).toString(16).padStart(2,'0')).join(''); }
  function mix(a,b,t){ const x=rgb(a), y=rgb(b); return hex(x.map((v,i)=>v+(y[i]-v)*t)); }
  function lum(h){ const c=rgb(h).map(v=>{ v/=255; return v<=0.03928? v/12.92 : Math.pow((v+0.055)/1.055,2.4); }); return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2]; }
  function contrast(a,b){ const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
  function readable(color, bg, min){
    const pole = lum(bg)>0.35 ? '#000000' : '#FFFFFF';
    for(let t=0;t<=1;t+=0.04){ const c=mix(color,pole,t); if(contrast(c,bg)>=min) return c; }
    return pole;
  }
  function apply(prefs){
    current = prefs && typeof prefs==='object' ? prefs : {};
    const theme = ['system','paper','ink','sepia'].includes(current.theme) ? current.theme : 'system';
    const tone = theme==='system' ? (mq && mq.matches ? 'ink' : 'paper') : theme;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-tone', tone);
    root.setAttribute('data-density', current.density==='compact' ? 'compact' : 'comfy');
    OVERRIDES.forEach(v=>root.style.removeProperty(v));
    const cs = getComputedStyle(root); const base = n=>cs.getPropertyValue(n).trim();
    let paper = base('--paper');
    if(/^#[0-9a-f]{6}$/i.test(current.accent||'')){
      const raw = current.accent; const dark = tone==='ink';
      const set = (k,v)=>root.style.setProperty(k,v);
      const card = mix(base('--card'), raw, dark?0.05:0.015), soft = base('--ink-soft'), faint = base('--ink-faint'), paper2 = mix(base('--paper-2'), raw, dark? 0.12 : 0.08);
      paper = mix(paper, raw, dark? 0.08 : 0.05);
      const accent = readable(raw, dark? card : paper, 4.5);
      set('--paper', paper); set('--paper-2', paper2); set('--card', card);
      set('--ink-soft', readable(soft, paper2, 4.5)); set('--ink-faint', readable(faint, paper, 4.5));
      set('--accent', accent); set('--on-accent', contrast('#FFFFFF',accent)>=contrast('#141714',accent) ? '#FFFFFF' : '#141714');
    }
    const meta = document.querySelector('meta[name="theme-color"]'); if(meta && paper) meta.setAttribute('content', paper);
  }
  window.HDTheme = {apply};
  if(mq){ const again=()=>apply(current); if(mq.addEventListener) mq.addEventListener('change', again); else if(mq.addListener) mq.addListener(again); }
  let saved = {}; try{ saved = JSON.parse(localStorage.getItem('ui-prefs')||'{}'); }catch(e){}
  apply(saved);
})();
