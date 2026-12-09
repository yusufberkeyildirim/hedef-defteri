/* ================= ağırlık hesabı (yapay zekâ + elle zorluk) ================= */
async function estimateCoefficient(catLabel, topic){
  try{
    const ctrl = new AbortController(); const to = setTimeout(()=>ctrl.abort(), 9000);
    const prompt = `Bir hedef takip uygulamasında "${catLabel}" kategorisi altında "${topic}" konusu için, aynı kategorideki diğer olağan konulara kıyasla göreli bir zorluk/yoğunluk katsayısı ver. 1.0 ortalama zorluğu temsil eder, 0.6 daha hafif, 1.6 daha yoğun/zor bir konudur. Sadece şu formatta JSON döndür, başka hiçbir şey yazma: {"weight": <0.5 ile 2.0 arasında sayı>}`;
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method:"POST", headers:{"Content-Type":"application/json"}, signal:ctrl.signal,
      body: JSON.stringify({ model:"claude-sonnet-4-6", max_tokens:200, messages:[{role:"user", content:prompt}] })
    });
    clearTimeout(to);
    const data = await res.json();
    const text = (data.content||[]).map(b=>b.text||"").join("");
    const v = Number(JSON.parse(text.replace(/```json|```/g,"").trim()).weight);
    if(!isFinite(v)) return null;
    return Math.min(2, Math.max(0.5, v));
  }catch(e){ return null; }
}
async function getWeight(catKey, topic, durationMin){
  const key = weightCacheKey(catKey, topic);
  let coef = state.weightsCache[key];
  if(coef===undefined){
    if(state.aiDown){ coef = localCoef(topic); }
    else{
      const c = await estimateCoefficient(catInfo(catKey).label, topic);
      if(c===null){ state.aiDown = true; coef = localCoef(topic); showToast('Yapay zekâ kullanılamadı; zorluk yerel kurallarla tahmin edildi. İstersen görevde elle seçebilirsin.', null, 5000); }
      else{ coef = c; state.weightsCache[key] = c; saveWeightsCache(); }
    }
  }
  const hours = Math.max(0.1, (durationMin||30)/60);
  return Math.round(coef*hours*100)/100;
}
async function computeWeight(catKey, title, durationMin, difficulty){
  if(difficulty && DIFF[difficulty]){
    const hours = Math.max(0.1, (durationMin||30)/60);
    return Math.round(DIFF[difficulty]*hours*100)/100;
  }
  return getWeight(catKey, title, durationMin);
}
async function weightWithIndicator(catKey, title, durationMin, difficulty){
  const needsAI = !DIFF[difficulty] && state.weightsCache[weightCacheKey(catKey,title)]===undefined && !state.aiDown;
  if(needsAI){ state.calculating=true; render(); }
  const w = await computeWeight(catKey, title, durationMin, difficulty);
  state.calculating=false; return w;
}
