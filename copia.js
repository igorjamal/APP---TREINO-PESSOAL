// Cópia de segurança: um arquivo com todos os dias e a configuração.
// Ao ler, só passa o que o formato do app conhece; o resto do arquivo é ignorado.
const Copia = (() => {
  let novos = {}; // exercícios criados que vêm no arquivo
  const APP = 'plano-de-treino', QUANDO = 'plano-treino-copia';
  const obj = o => o && typeof o === 'object' && !Array.isArray(o) ? o : null;
  const data = s => { if (!/^\d{4}-\d\d-\d\d$/.test(s)) return false; const d = new Date(s + 'T12:00:00Z'); return !isNaN(d) && d.toISOString().slice(0, 10) === s; };
  const texto = max => v => typeof v === 'string' || Number.isFinite(v) ? String(v).slice(0, max) : undefined;
  const faixa = (a, b) => v => Number.isFinite(v) && v >= a && v <= b ? v : undefined;
  const bool = v => typeof v === 'boolean' ? v : undefined, hora = v => /^\d\d:\d\d$/.test(v) ? v : undefined;
  const exId = v => typeof v === 'string' && (Object.hasOwn(E, v) || Object.hasOwn(novos, v)) ? v : undefined, treino = v => v === '' || Object.hasOwn(W, v) ? v : undefined;
  const forma = f => o => { if (!obj(o)) return; const r = {}; for (const k in f) { const v = Object.hasOwn(o, k) ? f[k](o[k]) : undefined; if (v !== undefined) r[k] = v; } return r; };
  const mapa = (chave, f) => o => { if (!obj(o)) return; const r = {}; for (const [k, x] of Object.entries(o)) { const v = k !== '__proto__' && chave(k) ? f(x) : undefined; if (v !== undefined) r[k] = v; } return r; };
  const serie = forma({kg: texto(12), r: texto(12), ok: bool});
  const series = v => Array.isArray(v) ? v.slice(0, 20).map(s => serie(s) || {}) : undefined;
  const exs = mapa(k => k.length < 40, o => { const e = forma({id: exId, sets: series, old: mapa(k => exId(k), series)})(o); return e?.id && e.sets ? e : undefined; });
  const lugar = k => /^[a-z]+\d*$/.test(k) && k.length < 20, ordem = v => typeof v === 'string' && v.length < 400 && v.split(',').every(lugar) ? v : undefined, quandoFoi = v => data(v) ? v : undefined;
  const treinos = mapa(k => Object.hasOwn(W, k), forma({ordem, fora: mapa(lugar, quandoFoi), volta: mapa(lugar, quandoFoi), mais: mapa(k => /^m\d{1,3}$/.test(k), o => { const e = forma({id: exId, desde: quandoFoi})(o); return e?.id && e.desde ? e : undefined; })}));
  const dia = forma({
    w: forma({key: treino, curto: bool, ini: faixa(0, 1e14), fim: faixa(0, 1e14), min: faixa(1, 600), depois: bool, done: bool, esf: faixa(1, 4), mais: v => Array.isArray(v) ? v.filter(x => /^x\d{1,3}$/.test(x)).slice(0, 30) : undefined, ordem, fora: mapa(lugar, bool), bike: bool, dor: faixa(0, 10), alerta: bool, nota: texto(5000), ex: exs, old: mapa(k => treino(k) !== undefined, exs)}),
    s: forma({in: hora, out: hora}), h: mapa(k => k.length < 40, v => bool(v) ?? faixa(0, 99)(v)),
    al: mapa(k => /^[a-z0-9]{6,12}$/.test(k), forma({r: v => Object.hasOwn(ROT, v) || Object.hasOwn(AL, v) ? v : undefined, n: faixa(0, 99), q: faixa(0, 200), s: faixa(0, 36000)})), passos: texto(12), km: texto(12), peso: texto(12), dorAc: faixa(0, 10)});
  const meus = mapa(k => /^meu_[a-z0-9]{1,20}$/.test(k), o => { const e = forma({n: texto(40), g: v => Object.values(E).some(x => x.g === v) ? v : undefined})(o); return e?.n && e.g ? e : undefined; });
  const config = forma({nome: texto(40), meus, treinos, modelos: mapa(data, v => Object.hasOwn(MODELOS, v) ? v : undefined), pausas: mapa(k => exId(k) !== undefined, faixa(15, 600)), along: mapa(k => Object.hasOwn(AL, k), faixa(15, 300)), metaSeq: v => [3, 7, 14, 30].includes(v) ? v : undefined, inicio: v => data(v) ? v : undefined, passos: faixa(500, 1e5), sono: faixa(3, 14),
    pesoIni: v => v === null ? v : faixa(30, 300)(v), pesoMeta: v => v === null ? v : faixa(30, 300)(v)});
  const hoje = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
  const arquivo = (ext, type) => new File([JSON.stringify({app: APP, versao: 1, criado: hoje(), days: Store.days, cfg: Store.cfg})], `treino-copia-${hoje()}.${ext}`, {type});
  const marcar = () => { try { localStorage.setItem(QUANDO, hoje()); } catch {} };
  return {
    get ultima() { try { const d = localStorage.getItem(QUANDO); return data(d) ? d : null; } catch { return null; } },
    // Celulares compartilham .txt, mas recusam .json.
    get envia() { try { return !!navigator.canShare?.({files: [new File(['{}'], 'a.txt', {type: 'text/plain'})]}); } catch { return false; } },
    baixar() { const u = URL.createObjectURL(arquivo('json', 'application/json')), a = document.createElement('a'); a.href = u; a.download = `treino-copia-${hoje()}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); marcar(); },
    async enviar() { await navigator.share({files: [arquivo('txt', 'text/plain')]}); marcar(); },
    ler(txt) {
      let o; try { o = JSON.parse(txt); } catch {}
      if (obj(o)?.app !== APP || o.versao !== 1 || !obj(o.days) || !obj(o.cfg)) return null;
      const days = {}; let fora = 0; novos = meus(o.cfg.meus) || {};
      for (const [d, x] of Object.entries(o.days)) { const v = data(d) && dia(x); if (v) days[d] = {d, ...v}; else fora++; }
      return {days, cfg: config(o.cfg), criado: data(o.criado) ? o.criado : null, fora};
    }};
})();
