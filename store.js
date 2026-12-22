// Dados: um documento por dia em data/users/<id>/day-AAAA-MM-DD, mais um "config".
// Sem banco (fora do claude.ai), cai para localStorage.
const Store = (() => {
  const KEY = 'plano-treino-v1', days = {}, timers = {}, busy = {}, dirty = new Set();
  let cfg = {inicio:'2026-12-21', pesoIni:null, pesoMeta:null, passos:8500, sono:7.5};
  let db = null, base = '', ready = false, onChange = () => {}, onStatus = () => {};
  const same = (a, b) => JSON.stringify(sort(a)) === JSON.stringify(sort(b));
  const sort = o => Array.isArray(o) ? o.map(sort) : o && typeof o === 'object' ? Object.fromEntries(Object.keys(o).sort().map(k => [k, sort(o[k])])) : o;
  const copy = o => JSON.parse(JSON.stringify(o));
  const local = () => { try { localStorage.setItem(KEY, JSON.stringify({days, cfg})); } catch {} };
  function useLocal(msg) {
    if (ready) return;
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s) { Object.assign(days, s.days); Object.assign(cfg, s.cfg); } } catch {}
    db = null; ready = true; onStatus(msg); onChange();
  }
  async function start(change, status) {
    onChange = change; onStatus = status;
    if (!window.claude?.use) return useLocal('Salvando só neste aparelho.');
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
    dirty.add(k); if (!db) { local(); return; }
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
  return { start, days, get cfg() { return cfg; }, get ready() { return ready; },
    day: d => days[d] || {d},
    edit(d, fn) { if (!ready) return false; const v = days[d] || (days[d] = {d}); fn(v); queue(d); return true; },
    // Restaura uma cópia: os dias dela substituem os iguais; os outros ficam. Falso se não coube no aparelho.
    juntar(ds, c) { if (!ready) return false; if (c.meus) c = {...c, meus: {...cfg.meus, ...c.meus}}; const antes = {days: {...days}, cfg: {...cfg}}; Object.assign(days, ds); Object.assign(cfg, c); if (db) { Object.keys(ds).forEach(queue); queue('config'); return true; }
      local(); try { if (same(JSON.parse(localStorage.getItem(KEY)), {days, cfg})) return true; } catch {}
      Object.keys(ds).forEach(d => delete days[d]); Object.assign(days, antes.days); cfg = antes.cfg; return false; },
    setCfg(o) { if (!ready) return; Object.assign(cfg, o); queue('config'); } };
})();
