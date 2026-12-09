/* ================= window.storage uyumluluk katmanı =================
   Claude içinde yerleşik depolama kullanılır. Kendi bilgisayarında/IDE'nde açıldığında
   (window.storage yoksa) tarayıcının localStorage'ı kullanılır. */
(function(){
  if(window.storage) return;
  window.__storagePolyfill = true;
  const SH = '__shared__:'; const mem = {};
  const lsGet = k=>{ try{ return localStorage.getItem(k); }catch(e){ return mem[k]===undefined? null : mem[k]; } };
  const lsSet = (k,v)=>{ try{ localStorage.setItem(k,v); }catch(e){ mem[k]=v; } };
  const lsDel = k=>{ try{ localStorage.removeItem(k); }catch(e){ delete mem[k]; } };
  const lsKeys = ()=>{ try{ const a=[]; for(let i=0;i<localStorage.length;i++) a.push(localStorage.key(i)); return a; }catch(e){ return Object.keys(mem); } };
  const full = (k,shared)=> shared? SH+k : k;
  window.storage = {
    async get(k, shared){ const v = lsGet(full(k,shared)); if(v===null) throw new Error('bulunamadı'); return {key:k, value:v, shared:!!shared}; },
    async set(k, v, shared){ lsSet(full(k,shared), v); return {key:k, value:v, shared:!!shared}; },
    async delete(k, shared){ lsDel(full(k,shared)); return {key:k, deleted:true, shared:!!shared}; },
    async list(prefix, shared){
      const p = prefix||'';
      const keys = lsKeys().filter(k=> shared? k.startsWith(SH+p) : (!k.startsWith(SH) && k.startsWith(p))).map(k=> shared? k.slice(SH.length) : k);
      return {keys, prefix:p, shared:!!shared};
    }
  };
})();
