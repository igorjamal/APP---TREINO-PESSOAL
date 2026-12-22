// Sincronização com o Supabase. O aparelho continua sendo a fonte da tela: tudo é salvo nele na hora
// e sobe quando há internet. Sem URL e chave aqui embaixo, o app funciona só no aparelho.
// A chave "publishable" pode ser pública: quem protege os dados são as regras do banco (supabase/configurar.sql).
const NUVEM = {url: 'https://fqopninzaduakpkoonlz.supabase.co', chave: 'sb_publishable_K7TUhnsOpYwxD8Z-2Yzq5g_4UkDyMEY'};

const Nuvem = (() => {
  const EST = 'plano-treino-nuvem', EM = 'plano-treino-nuvem-em', REST = '/rest/v1/treino_docs', CAMPOS = 'k,v,em,rev,atualizado';
  const obj = o => o && typeof o === 'object' && !Array.isArray(o);
  const copy = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  const ordem = o => Array.isArray(o) ? o.map(ordem) : obj(o) ? Object.fromEntries(Object.keys(o).sort().map(k => [k, ordem(o[k])])) : o;
  const same = (a, b) => JSON.stringify(ordem(a)) === JSON.stringify(ordem(b));
  // Estado: {sess:{acesso, renova, vence, email, uid}, dono, base:{k: última versão igual à do servidor}, rev:{k: n}, visto, quando}
  const ler = c => { try { return JSON.parse(localStorage.getItem(c)) || {}; } catch { return {}; } };
  const gravar = (c, v) => { try { localStorage.setItem(c, JSON.stringify(v)); return true; } catch { return false; } };
  let situacao = '', avisar = () => {}, timer = 0, rodando = null, denovo = false;
  const dizer = s => { situacao = s; avisar(); };

  // Junta três versões: a base (última combinada), a deste aparelho e a do servidor.
  // Quem mudou vence; se os dois mudaram o mesmo campo, vale a edição mais recente.
  function mergir(b, l, r, meu) {
    if (same(l, r) || same(b, r)) return l; if (same(b, l)) return r;
    if (obj(l) && obj(r)) {
      if (l.id !== undefined && r.id !== undefined && l.id !== r.id) return meu ? l : r; // exercícios diferentes no mesmo lugar não se misturam
      const o = {}; for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) { const v = mergir(obj(b) ? b[k] : undefined, l[k], r[k], meu); if (v !== undefined) o[k] = v; } return o;
    }
    if (Array.isArray(l) && Array.isArray(r)) {
      if ([...l, ...r].every(x => typeof x === 'string')) { const base = Array.isArray(b) ? b : []; return [...new Set([...r, ...l])].filter(x => !base.includes(x) || (l.includes(x) && r.includes(x))); }
      return Array.from({length: Math.max(l.length, r.length)}, (_, i) => mergir(b?.[i], l[i], r[i], meu) ?? {});
    }
    return meu ? l : r;
  }

  async function pedir(caminho, {metodo = 'GET', corpo, acesso, prefer} = {}) {
    let r; try { r = await fetch(NUVEM.url + caminho, {method: metodo, cache: 'no-store', signal: AbortSignal.timeout?.(20000), headers: {apikey: NUVEM.chave, ...(acesso && {Authorization: `Bearer ${acesso}`}), ...(corpo && {'Content-Type': 'application/json'}), ...(prefer && {Prefer: prefer})}, body: corpo && JSON.stringify(corpo)}); }
    catch { throw Object.assign(new Error('rede'), {tipo: 'rede'}); }
    const j = await r.json().catch(() => null);
    if (!r.ok) throw Object.assign(new Error(j?.message || j?.msg || String(r.status)), {status: r.status, codigo: j?.error_code || j?.code, tipo: r.status >= 500 || r.status === 429 ? 'rede' : 'recusa'});
    return j;
  }
  const guardarSess = j => { const s = ler(EST); s.sess = {acesso: j.access_token, renova: j.refresh_token, vence: Date.now() + (j.expires_in || 3600)*1000, email: j.user?.email || s.sess?.email, uid: j.user?.id || s.sess?.uid}; gravar(EST, s); return s.sess; };
  async function acesso(forcar) {
    const s = ler(EST).sess; if (!s) throw Object.assign(new Error('sessao'), {tipo: 'sessao'});
    if (!forcar && s.vence > Date.now() + 60000) return s.acesso;
    try { return guardarSess(await pedir('/auth/v1/token?grant_type=refresh_token', {metodo: 'POST', corpo: {refresh_token: s.renova}})).acesso; }
    catch (e) { if (e.tipo === 'recusa') { const x = ler(EST); delete x.sess; gravar(EST, x); throw Object.assign(new Error('sessao'), {tipo: 'sessao'}); } throw e; }
  }

  // Aplica uma linha do servidor. Tudo aqui é síncrono: nenhuma marcação feita no meio se perde.
  function receber(linha) {
    const s = ler(EST), {k, v, rev} = linha; if (!obj(v) || !/^(config|\d{4}-\d\d-\d\d)$/.test(k) || s.rev?.[k] === rev) return false;
    const l = Store.doc(k), novo = l === undefined ? v : mergir(s.base?.[k], l, v, (ler(EM)[k] || 0) > (linha.em || 0)), mudou = !same(l, novo);
    if (mudou && !Store.aplicar({[k]: copy(novo)})) throw Object.assign(new Error('cheio'), {tipo: 'cheio'});
    s.base = {...s.base, [k]: v}; s.rev = {...s.rev, [k]: rev}; if (!gravar(EST, s)) throw Object.assign(new Error('cheio'), {tipo: 'cheio'});
    return mudou;
  }
  const pendentes = () => { const b = ler(EST).base || {}; return Store.chaves().filter(k => !same(Store.doc(k), b[k])); };
  const enviado = l => { const s = ler(EST); s.base = {...s.base, [l.k]: l.v}; s.rev = {...s.rev, [l.k]: l.rev}; gravar(EST, s); };

  async function rodada() {
    let t = await acesso(), mudou = false;
    const falar = async (c, o) => { try { return await pedir(c, {...o, acesso: t}); } catch (e) { if (e.status !== 401) throw e; t = await acesso(true); return pedir(c, {...o, acesso: t}); } };
    // Memória do app apagada pela metade: o que já estava combinado volta da base.
    { const b = ler(EST).base || {}, f = Object.keys(b).filter(k => Store.doc(k) === undefined); if (f.length) mudou = Store.aplicar(Object.fromEntries(f.map(k => [k, copy(b[k])]))); }
    // 1. Baixa o que mudou desde a última vez, com folga de 2 min; o "rev" descarta repetidos.
    const visto = ler(EST).visto, desde = visto ? `&atualizado=gte.${encodeURIComponent(new Date(Date.parse(visto) - 120000).toISOString())}` : '';
    let ultimo = visto;
    for (let i = 0; ; i += 500) { const l = await falar(`${REST}?select=${CAMPOS}${desde}&order=atualizado.asc,k.asc&limit=500&offset=${i}`);
      for (const x of l.sort((a, b) => (b.k === 'config') - (a.k === 'config'))) { mudou = receber(x) || mudou; if (!ultimo || Date.parse(x.atualizado) > Date.parse(ultimo)) ultimo = x.atualizado; }
      if (l.length < 500) break; }
    { const s = ler(EST); s.visto = ultimo; gravar(EST, s); }
    if (mudou) Store.redesenhar();
    // 2. Sobe o que é diferente da base. Só grava por cima da revisão que este aparelho conhece.
    for (let volta = 0; volta < 4; volta++) {
      const em = ler(EM), rev = ler(EST).rev || {}, p = pendentes(); if (!p.length) return;
      const novos = p.filter(k => !rev[k]).map(k => ({k, v: copy(Store.doc(k)), em: em[k] || 0})), choque = [];
      for (let i = 0; i < novos.length; i += 50) { const lote = novos.slice(i, i + 50);
        try { (await falar(`${REST}?select=${CAMPOS}`, {metodo: 'POST', corpo: lote, prefer: 'return=representation'})).forEach(enviado); } catch (e) { if (e.status !== 409) throw e; choque.push(...lote.map(x => x.k)); } }
      for (const k of p.filter(k => rev[k])) { const r = await falar(`${REST}?k=eq.${k}&rev=eq.${rev[k]}&select=${CAMPOS}`, {metodo: 'PATCH', corpo: {v: copy(Store.doc(k)), em: em[k] || 0}, prefer: 'return=representation'}); r.length ? r.forEach(enviado) : choque.push(k); }
      // Outro aparelho gravou antes: busca a versão dele, junta e tenta de novo.
      if (choque.length) { let m = false; for (const x of await falar(`${REST}?select=${CAMPOS}&k=in.(${choque.join(',')})`)) m = receber(x) || m; if (m) Store.redesenhar(); }
    }
    if (pendentes().length) denovo = true;
  }

  // Uma sincronização por vez, também entre o app instalado e uma aba aberta no mesmo navegador.
  function sincronizar() {
    if (!NUVEM.url || !Store.ready || !ler(EST).sess) return Promise.resolve();
    if (rodando) { denovo = true; return rodando; }
    clearTimeout(timer); denovo = false; dizer('indo');
    const f = async () => { Store.recarregar(); await rodada(); };
    return rodando = (navigator.locks ? navigator.locks.request('plano-treino-nuvem', f) : f())
      .then(() => { const s = ler(EST); s.quando = Date.now(); gravar(EST, s); dizer('ok'); }, e => { dizer(e.tipo || 'erro'); if (e.tipo === 'rede') agendar(60000); })
      .finally(() => { rodando = null; if (denovo) agendar(1500); });
  }
  const agendar = ms => { clearTimeout(timer); timer = setTimeout(sincronizar, ms); };
  const reagir = () => { if (!document.hidden && navigator.onLine !== false) sincronizar(); };

  return {
    get existe() { return !!NUVEM.url; }, get situacao() { return situacao; }, get email() { return ler(EST).sess?.email || ''; }, get quando() { return ler(EST).quando || 0; },
    get faltam() { return ler(EST).sess ? pendentes().length : 0; }, mergir, sincronizar,
    iniciar(f) { avisar = f; if (!NUVEM.url) return; reagir(); addEventListener('online', reagir); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (ler(EST).sess && pendentes().length) sincronizar(); } else reagir(); }); setInterval(reagir, 300000); },
    mexeu(k) { if (!NUVEM.url) return; const e = ler(EM); e[k] = Date.now(); gravar(EM, e); if (ler(EST).sess) agendar(2500); },
    async entrar(email, senha) {
      const j = await pedir('/auth/v1/token?grant_type=password', {metodo: 'POST', corpo: {email, password: senha}}), s = ler(EST);
      if (s.dono && s.dono !== j.user.id) throw Object.assign(new Error('dono'), {tipo: 'dono'});
      s.dono = j.user.id; if (!gravar(EST, s)) throw Object.assign(new Error('cheio'), {tipo: 'cheio'}); guardarSess(j); await sincronizar();
    },
    // Os registros ficam no aparelho; só o acesso à conta sai.
    async sair() { const s = ler(EST), t = s.sess?.acesso; delete s.sess; gravar(EST, s); clearTimeout(timer); dizer(''); if (t) await pedir('/auth/v1/logout?scope=local', {metodo: 'POST', acesso: t}).catch(() => {}); }
  };
})();
