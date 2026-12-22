// Dados: um documento por dia em data/users/<id>/day-AAAA-MM-DD, mais um "config".
// Sem banco (fora do claude.ai), cai para localStorage.
const Store = (() => {
  const KEY = 'plano-treino-v1', days = {}, timers = {}, busy = {}, dirty = new Set();
  let cfg = {inicio:'2026-12-21', pesoIni:null, pesoMeta:null, passos:8500, sono:7.5};
  let db = null, base = '', ready = false, onChange = () => {}, onStatus = () => {};
  const same = (a, b) => JSON.stringify(sort(a)) === JSON.stringify(sort(b));
  const sort = o => Array.isArray(o) ? o.map(sort) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : o;
  const copy = o => JSON.parse(JSON.stringify(o));
  let quieto = () => {}, lido = null; // lido: o texto que esta aba leu ou gravou por último
  const local = () => { try { const t = JSON.stringify({days, cfg}); localStorage.setItem(KEY, t); lido = t; return true; } catch { return false; } };
  // O app instalado e uma aba do mesmo navegador dividem a memória: lê de novo o que o outro gravou.
  function recarregar() {
    if (!ready || db) return false;
    try { const t = localStorage.getItem(KEY); if (!t || t === lido) return false; const s = JSON.parse(t); lido = t; if (same(s, {days, cfg})) return false; Object.keys(days).forEach(k => delete days[k]); Object.assign(days, s.days); cfg = {...cfg, ...s.cfg}; return true; } catch { return false; }
  }
  function useLocal(msg) {
    if (ready) return;
    try { lido = localStorage.getItem(KEY); const s = JSON.parse(lido); if (s) { Object.assign(days, s.days); Object.assign(cfg, s.cfg); } } catch {}
    db = null; ready = true; onStatus(msg); onChange();
  }
  async function start(change, status) {
    onChange = change; onStatus = status;
    if (!window.claude?.use) return useLocal('');
    const slow = setTimeout(() => { if (!ready) onStatus('Ainda carregando seus registros. A marcação libera assim que chegarem.'); }, 10000);
    try {
      const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]);
      const id = d && u && await u.id();
      if (!id) { clearTimeout(slow); return useLocal('Entre na sua conta para sincronizar. Por enquanto, salvando só neste aparelho.'); }
      db = d; base = 'data/users/' + id;
      const got = {d: false, c: false};
      const done = () => { if (got.d && got.c && !ready) { ready = true; clearTimeout(slow); onStatus(''); } onChange(); };
      const fail = () => { clearTimeout(slow); onStatus('Não consegui ler seus registros. Recarregue a página para tentar de novo.'); };
      db.collection(base).orderBy('d', 'desc').limit(400).onSnapshot(s => {
        let ch = !got.d;
        s.docs.forEach(x => { const v = x.data(); if (!v?.d) return; if (!dirty.has(v.d) && !same(days[v.d], v)) { days[v.d] = copy(v); ch = true; } });
        if (!s.metadata?.fromCache) got.d = true;
        if (ch) done();
      }, fail);
      db.doc(base + '/config').onSnapshot(s => {
        const v = s.exists ? s.data() : {}; const ch = !got.c || !same({...cfg, ...v}, cfg);
        if (!dirty.has('config')) cfg = {...cfg, ...copy(v)};
        if (!s.metadata?.fromCache) got.c = true;
        if (ch) done();
      }, fail);
    } catch { clearTimeout(slow); onStatus('Não consegui abrir seus registros. Recarregue a página.'); }
  }
  function queue(k) {
    dirty.add(k); if (!db) { local(); quieto(k); return; }
    clearTimeout(timers[k]); timers[k] = setTimeout(() => flush(k), 500);
  }
  async function flush(k) {
    if (busy[k]) return; busy[k] = true;
    const v = copy(k === 'config' ? cfg : days[k]); let ok = true;
    try { await db.doc(base + '/' + (k === 'config' ? k : 'day-' + k)).set(v); onStatus(''); }
    catch { ok = false; onStatus('Não salvou. Vou tentar de novo em instantes.'); }
    busy[k] = false;
    if (ok && same(v, k === 'config' ? cfg : days[k])) dirty.delete(k); else { clearTimeout(timers[k]); timers[k] = setTimeout(() => flush(k), ok ? 200 : 5000); }
  }
  addEventListener('visibilitychange', () => { if (document.hidden && db) dirty.forEach(k => { clearTimeout(timers[k]); flush(k); }); });
  // Para a nuvem: cada dia é um documento, e a configuração é o "config".
  addEventListener('storage', e => { if (e.key === KEY && recarregar()) onChange(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && recarregar()) onChange(); });
  return { recarregar, redesenhar: () => onChange(), aoMudar(f) { quieto = f; },
    chaves: () => ['config', ...Object.keys(days)], doc: k => k === 'config' ? cfg : days[k],
    aplicar(m) { const antes = {d: {...days}, c: cfg}; for (const k in m) k === 'config' ? cfg = {...m[k]} : days[k] = m[k]; if (local()) return true; Object.keys(days).forEach(k => delete days[k]); Object.assign(days, antes.d); cfg = antes.c; return false; },
    start, days, get cfg() { return cfg; }, get ready() { return ready; },
    day: d => days[d] || {d},
    edit(d, fn) { if (!ready) return false; if (!db) recarregar(); const v = days[d] || (days[d] = {d}); fn(v); queue(d); return true; },
    // Restaura uma cópia: os dias dela substituem os iguais; os outros ficam. Falso se não coube no aparelho.
    juntar(ds, c) { if (!ready) return false; if (c.meus) c = {...c, meus: {...cfg.meus, ...c.meus}}; const antes = {days: {...days}, cfg: {...cfg}}; Object.assign(days, ds); Object.assign(cfg, c); if (db) { Object.keys(ds).forEach(queue); queue('config'); return true; }
      if (local()) { [...Object.keys(ds), 'config'].forEach(k => quieto(k)); return true; }
      Object.keys(ds).forEach(d => delete days[d]); Object.assign(days, antes.days); cfg = antes.cfg; return false; },
    setCfg(o) { if (!ready) return; if (!db) recarregar(); Object.assign(cfg, o); queue('config'); } };
})();
