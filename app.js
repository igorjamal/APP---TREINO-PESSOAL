{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const pad = n => String(n).padStart(2, '0'), iso = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const dt = s => { const [y,m,d] = s.split('-'); return new Date(y, m-1, d, 12); }, add = (s, n) => { const d = dt(s); d.setDate(d.getDate()+n); return iso(d); };
const fmt = (s, o) => dt(s).toLocaleDateString('pt-BR', o), num = (n, k=1) => Number(n).toLocaleString('pt-BR', {maximumFractionDigits:k});
const val = s => { const n = parseFloat(String(s ?? '').replace(',', '.')); return isFinite(n) ? n : null; };
const today = () => iso(new Date()), cap = s => s[0].toUpperCase() + s.slice(1);
const I = {ok:'<svg viewBox="0 0 24 24"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg>', x:'<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>', l:'<svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg>', r:'<svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>'};
const avatar = () => { const n = (Store.cfg.nome || '').trim(); return n ? esc([...n][0].toUpperCase()) : '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM4.5 20a7.5 7.5 0 0 1 15 0"/></svg>'; };
const irPerfil = () => `<a class="ava" href="#perfil" aria-label="Abrir meu perfil">${avatar()}</a>`;
const SEMFOTO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 80"><path fill="#3a3a3a" d="M0 0h120v80H0z"/><path d="M42 32v16M49 26v28M71 26v28M78 32v16M49 40h22" stroke="#bbb" stroke-width="3" stroke-linecap="round"/></svg>');
// Exercícios criados pela pessoa ficam em cfg.meus e entram em E a cada desenho da tela.
const meu = id => id.startsWith('meu_');
const EVITAR = /stiff|terra|romano|curvada|good ?morning|agachamento livre|t-?bar livre/i;
const registrar = () => { for (const [id, x] of Object.entries(Store.cfg.meus || {})) E[id] = {n: esc(x.n), g: x.g, c: [], ...(EVITAR.test(x.n) && {b: 'Parece um exercício da sua lista a evitar. Confirme com seu médico ou fisioterapeuta antes de fazer.'})}; };
const parte = id => `<span class="parte">${E[id].g}</span>`;
const pic = (id, i=1) => meu(id) ? SEMFOTO : `img/${E[id]?.p || id}-${i}.webp`;
let varia = 'troca', sub = [], arruma = null, leva = null, soltou = 0, cro = null, croT = null, cur = today(), tab = 'hoje', ficha = null, libG = 'Todos', chartEx = '', editar = null, nova = false, versao = '', reg = null, olhou = 0, busca = '', gPick = 'Todos', resetAt = 0, restTot = 0, tick = null;

/* ---------- movimento ---------- */
const ENTRA = 'cubic-bezier(.2,.7,.2,1)', SAI = 'cubic-bezier(.4,0,1,1)', calmo = matchMedia('(prefers-reduced-motion:reduce)');
const mover = (el, de, ms = 240, o = {}) => el && !calmo.matches && !document.hidden ? el.animate([de, {}], {duration: ms, easing: ENTRA, fill: 'backwards', ...o}) : null;
const desenhar = (p, de = 0, ms = 240) => mover(p, {strokeDasharray: '1 1', strokeDashoffset: 1 - de}, ms)?.effect.setKeyframes([{strokeDasharray: '1 1', strokeDashoffset: 1 - de}, {strokeDasharray: '1 1', strokeDashoffset: 0}]);
const surgir = (els, eixo = '0 8px', ms = 380, passo = 40) => els.filter(e => { const r = e.getBoundingClientRect(); return r.height && r.top < innerHeight && r.bottom > 0; }).slice(0, 8).forEach((e, i) => mover(e, {opacity: 0, translate: eixo}, ms, {delay: i*passo}));
const blocos = v => [...v.children].flatMap(e => e.matches('.duo,.cols') ? [...e.children].flatMap(c => c.matches('.palco') ? [...c.children] : [c]) : [e]);
// Entrada de tela: só quando a tela muda, nunca ao redesenhar.
function entrar() {
  const v = $('#v-' + tab); surgir(blocos(v));
  v.querySelectorAll('.track i').forEach(e => mover(e, {transform: 'scaleX(0)'}, 500, {delay: 120}));
  v.querySelectorAll('.bars i').forEach((e, i) => mover(e, {transform: 'scaleY(0)'}, 400, {delay: 120 + i*30}));
  v.querySelectorAll('svg path.linha').forEach(p => desenhar(p, 0, 600));
}
// As telas são redesenhadas por inteiro: guarda o estado antes e anima só o que mudou depois.
const ligado = e => e.getAttribute('aria-pressed') === 'true' || e.getAttribute('aria-checked') === 'true' || e.classList.contains('on') || e.classList.contains('ok');
const foto = v => ({ on: ['.tick', '.dots i', '.nums button', '.week button'].map(q => [q, [...v.querySelectorAll(q)].map(ligado)]), w: [...v.querySelectorAll('.track i')].map(e => parseFloat(e.style.width)), f: +v.querySelector('.feito')?.dataset.f || 0, n: v.querySelector('.arc b')?.textContent, warn: v.querySelectorAll('.warn').length });
function comparar(v, a) {
  for (const [q, antes] of a.on) { const els = [...v.querySelectorAll(q)]; if (els.length !== antes.length) continue;
    els.forEach((e, i) => { const on = ligado(e); if (on === antes[i]) return; if (!on) return mover(e, {opacity: .5}, 160);
      if (q === '.dots i') return mover(e, {transform: 'scaleX(.3)', opacity: .4}, 240); const x = q === '.week button' ? e.querySelector('i') : e; mover(x, {scale: .94}, 200); if (q !== '.nums button') desenhar(x.querySelector('path')); }); }
  const t = [...v.querySelectorAll('.track i')]; if (t.length === a.w.length) t.forEach((e, i) => { const w = parseFloat(e.style.width); if (w > 0 && w !== a.w[i]) mover(e, {transform: `scaleX(${a.w[i]/w})`}, 400); });
  const p = v.querySelector('.feito'), f = +p?.dataset.f; if (f > a.f) desenhar(p, a.f/f, 450);
  const b = v.querySelector('.arc b'); if (b && a.n !== undefined && b.textContent !== a.n) mover(b, {opacity: 0, translate: '0 6px'}, 200);
  const av = v.querySelectorAll('.warn'); if (av.length > a.warn) mover(av[av.length-1], {opacity: 0, translate: '0 -4px'}, 240);
}
const mostrar = el => { const novo = el.hidden || el.dataset.sai; delete el.dataset.sai; el.getAnimations().forEach(a => a.cancel()); el.hidden = false; if (novo) mover(el, {opacity: 0, translate: '0 12px'}, 280); };
function esconder(el) {
  if (el.hidden || el.dataset.sai) return;
  if (calmo.matches || document.hidden || !el.getClientRects().length) { el.hidden = true; return; }
  el.dataset.sai = 1; el.animate([{}, {opacity: 0, translate: '0 8px'}], {duration: 180, easing: SAI, fill: 'forwards'}).onfinish = e => { if (el.dataset.sai) { el.hidden = true; delete el.dataset.sai; } e.target.cancel(); };
}

/* ---------- regras do plano ---------- */
const week = d => { const w = (dt(d).getDay()+6)%7; return Array.from({length:7}, (_, i) => add(d, i-w)); };
const prog = d => Math.max(1, Math.floor((dt(d) - dt(Store.cfg.inicio))/6048e5 + .001) + 1);
// Modelo de semana em vigor em cada data: cfg.modelos guarda {data da troca: modelo}.
const modeloDe = d => { const m = Store.cfg.modelos || {}, k = Object.keys(m).filter(x => x <= d && MODELOS[m[x]]).sort().pop(); return k ? m[k] : 'ul4'; };
const agenda = d => MODELOS[modeloDe(d)].a, meta4 = d => MODELOS[modeloDe(d)].v;
const wkey = d => { const w = Store.day(d).w, k = w?.key; return k !== undefined && (k === '' || W[k]) ? k : (agenda(d)[dt(d).getDay()] || ''); };
const heroi = k => `img/hero-${W[k]?.h || k}.webp`;
// Séries e faixa de um exercício fora do lugar de origem: as do plano, se ele existir lá; senão, um padrão.
const receita = id => { if (E[id]?.r) return E[id].r; const s = Object.values(W).flatMap(t => t.s).find(s => s[4].includes(id)); return s ? [s[1], s[2], s[3], s[5]] : [2, 8, 12, {pausa:90}]; };
const extra = sid => /^x\d+$/.test(sid);
const porTempo = s => /^s\b/.test(s[5].un || ''), doisLados = s => /por lado/.test(s[5].un || '');
// Mudanças da pessoa em cada treino: cfg.treinos[k] = {ordem:'a,b,c', fora:{lugar: data}, volta:{lugar: data}, mais:{lugar: {id, desde}}}. Dias anteriores não mudam.
// A ordem é um texto, não uma lista: a sincronização junta listas como conjuntos e perderia a posição.
const mod = k => Store.cfg.treinos?.[k] || {};
const setMod = (k, fn) => { const m = JSON.parse(JSON.stringify(mod(k))); fn(m); Store.setCfg({treinos: {...Store.cfg.treinos, [k]: m}}); };
// Quem não está na ordem escolhida entra no fim do seu bloco; os blocos nunca se misturam (agrupar, em data.js).
function ordenar(l, ordem) {
  l = l.map(x => ({...x, casa: x.s[4][0]}));
  if (!ordem) return agrupar(l).map(x => x.s);
  const o = ordem.split(','), r = l.filter(x => o.includes(x.s[0])).sort((a, b) => o.indexOf(a.s[0]) - o.indexOf(b.s[0]));
  for (const x of l.filter(x => !r.includes(x))) { const meu = r.filter(y => parteDe(y.id) === parteDe(x.id)), antes = meu.filter(y => classe(y.id) <= classe(x.id)).pop(); r.splice(antes ? r.indexOf(antes) + 1 : meu.length ? r.indexOf(meu[0]) : r.length, 0, x); }
  return agrupar(r, true).map(x => x.s);
}
// Leva um exercício até a posição j. Dentro do bloco, só ele anda; fora, o bloco inteiro passa para o outro lado.
function levar(l, sid, j) {
  const S = Object.fromEntries(slots(cur).map(s => [s[0], parteDe(exOf(s, cur))])), i = l.indexOf(sid), b = S[sid], alvo = S[l[j]];
  if (alvo === b) { const r = l.filter(x => x !== sid); r.splice(j, 0, sid); return r; }
  const r = l.filter(x => S[x] !== b), k = j < i ? r.findIndex(x => S[x] === alvo) : r.findLastIndex(x => S[x] === alvo) + 1;
  r.splice(k, 0, ...l.filter(x => S[x] === b)); return r;
}
// Exercícios do dia: os do treino (com trocas e mudanças) e os adicionados só hoje, que ficam em w.mais.
function slots(d, tudo) {
  const k = wkey(d), w = Store.day(d).w; if (!k) return [];
  const m = mod(k), fica = sid => (!(m.fora?.[sid] <= d) || m.volta?.[sid] <= d) && (tudo || !w?.fora?.[sid]);
  const novo = (sid, id) => { const [n, a, b, o] = receita(id); return [sid, n, a, b, [id], o]; };
  const troca = s => { const id = w?.ex?.[s[0]]?.id; if (!id || !E[id]) return s; if (E[id].r) return [s[0], ...E[id].r.slice(0, 3), s[4].includes(id) ? s[4] : [...s[4], id], {...E[id].r[3], curto: s[5].curto}];
    if (s[4].includes(id) && !E[s[4][0]].r) return s; const [n, a, b, x] = receita(id); return [s[0], n, a, b, s[4].includes(id) ? s[4] : [...s[4], id], {...x, curto: s[5].curto}]; };
  const l = [...W[k].s.map(s => ({s, base: 1})), ...Object.entries(m.mais || {}).filter(([, x]) => E[x.id] && x.desde <= d).map(([sid, x]) => ({s: novo(sid, x.id)}))]
    .filter(x => fica(x.s[0]) && (tudo || !w?.curto || x.s[5].curto)).map(x => ({...x, s: troca(x.s)}))
    .concat((w?.mais || []).filter(x => E[w.ex?.[x]?.id]).map(x => ({s: novo(x, w.ex[x].id)})));
  return ordenar(l.map(x => ({...x, id: w?.ex?.[x.s[0]]?.id || x.s[4][0]})), w?.ordem || m.ordem);
}
const range = (s, d) => s[5].faixa2 && prog(d) > 6 ? [6,10] : [s[2], s[3]];
const reps = (s, d) => { const [a,b] = range(s, d); return `${a === b ? a : a+'–'+b} ${s[5].un || 'reps'}`; };
const exOf = (s, d) => Store.day(d).w?.ex?.[s[0]]?.id || s[4][0];
const setsOf = (s, d) => { const v = Store.day(d).w?.ex?.[s[0]]?.sets || []; return Array.from({length:s[1]}, (_, i) => v[i] || {}); };
const nOk = (s, d) => setsOf(s, d).filter(x => x.ok).length;
const count = d => slots(d).reduce((a, s) => [a[0]+nOk(s,d), a[1]+s[1]], [0,0]);
const isDone = d => { const [a,b] = count(d); return !!Store.day(d).w?.done || (b > 0 && a === b); };
const mins = d => Math.round((slots(d).reduce((t, s) => t + s[1]*(45 + pausaDe(s, d)), 0)/60 + 10)/5)*5;
const sleepH = d => { const s = Store.day(d).s; if (!s?.in || !s?.out) return null; const m = t => { const [h,n] = t.split(':'); return h*60 + +n; }; return ((m(s.out) - m(s.in) + 1440) % 1440)/60; };
const painAfter = d => Math.max(Store.day(d).w?.dor ?? 0, Store.day(add(d,1)).dorAc ?? 0);
function hist(id, before) {
  const out = [];
  for (const d of Object.keys(Store.days).sort()) { if (before && d >= before) continue;
    for (const v of Object.values(Store.days[d].w?.ex || {})) { if (!v.sets) continue; const s = v.sets.filter(x => x?.ok && (val(x.r) || val(x.kg))); if (v.id === id && s.length) out.push({d, s}); } }
  return out;
}
function advice(s, id, d) {
  const h = hist(id, d).pop(), [lo, hi] = range(s, d);
  if (!h) return s[5].livre ? 'Primeira vez aqui. Priorize a posição.' : `Primeira vez aqui. Aqueça leve e use uma carga que permita ${lo}–${hi} repetições.`.replace(`${lo}–${lo} `, `${lo} `);
  const txt = `Em ${fmt(h.d, {day:'numeric', month:'short'})}: ` + h.s.map(x => [val(x.kg) !== null && num(val(x.kg))+' kg', val(x.r) !== null && x.r+(porTempo(s) ? ' s' : s[5].livre ? '' : ' reps')].filter(Boolean).join(' × ')).join(', ') + '. ';
  if (s[5].livre) return txt + 'Mantenha ou avance um pouco, sem perder a posição.';
  if (painAfter(h.d) >= 4) return txt + 'A lombar passou de 3 depois desse treino: não suba a carga. Se este exercício incomodou, troque por outro.';
  const r = h.s.map(x => val(x.r)).filter(x => x !== null);
  if (r.length >= s[1] && r.every(x => x >= hi)) return txt + 'Você bateu o topo da faixa. Suba a menor carga disponível.';
  if (r.some(x => x < lo)) return txt + `Ficou abaixo de ${lo}. Reduza um pouco a carga.`;
  return txt + 'Repita a carga e tente uma repetição a mais.';
}
const allPrev = (s, id, d, i) => { const h = hist(id, d).pop(); return h ? (h.s[i] || h.s[h.s.length-1]) : {}; };
const slotEdit = (sid, fn) => Store.edit(cur, v => { v.w ??= {}; v.w.key ??= wkey(cur); v.w.ex ??= {}; const s = slots(cur).find(x => x[0] === sid); const e = v.w.ex[sid] ??= {id: s[4][0], sets: []}; for (let i = 0; i < s[1]; i++) e.sets[i] ??= {}; fn(e, s, v); });
function mark(sid, i, on) {
  slotEdit(sid, (e, s, v) => { const x = e.sets[i]; x.ok = on;
    if (on) { const p = i && e.sets[i-1].ok ? e.sets[i-1] : allPrev(s, e.id, cur, i); if (!x.kg && p.kg && !s[5].livre) x.kg = p.kg; if (cur === today() && !v.w.depois && !v.w.done) v.w.ini ??= Date.now(); } });
}

// Descanso: o do plano, ou o que a pessoa escolheu para aquele exercício.
const pausaDe = (s, d = cur) => Store.cfg.pausas?.[exOf(s, d)] ?? s[5].pausa;
// Sequência: semanas seguidas com pelo menos 2 treinos. A semana atual só soma, nunca quebra.
const MINSEM = 2, treinosSem = d => week(d).filter(x => wkey(x) && isDone(x)).length;
function semanas() { let d = today(), n = treinosSem(d) >= MINSEM ? 1 : 0; for (d = add(d, -7); treinosSem(d) >= MINSEM; d = add(d, -7)) n++; return n; }
const FOGO = '<svg class="fogo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.4 2c.5 3.6 5.9 6 5.9 11.6a6.3 6.3 0 0 1-12.6 0c0-2.5 1.200-4.300 2.500-5.700.2 1.500.8 2.400 1.700 2.900C9.700 7.500 10.600 4.200 12.400 2Z"/><path d="M12.100 11.500c.3 1.900 2.800 2.800 2.800 5.200a2.900 2.900 0 0 1-5.800 0c0-2.300 2.100-3 3-5.200Z"/></svg>';

/* ---------- régua de tempo ---------- */
const mmss = s => `${Math.floor(s/60)}:${pad(s%60)}`, RISCO = 12;
const M = {
  pausa: {min:30, max:300, passo:15, maior:60, chips:[60,90,120,180], txt:mmss, nome:'Tempo de descanso', fala: s => `${Math.floor(s/60)} min${s%60 ? ` e ${s%60} s` : ''}`,
    ler: () => pausaDe(slots(cur).find(x => x[0] === ficha.slot)), por(v) { const id = exOf(slots(cur).find(x => x[0] === ficha.slot), cur); Store.setCfg({pausas: {...Store.cfg.pausas, [id]: v}}); $('#v-pausa').textContent = mmss(v); $('#b-pausa').dataset.v = v; }},
  min: {min:5, max:180, passo:5, maior:30, chips:[30,45,60,75], txt: m => m + ' min', nome:'Duração do treino', fala: m => `${m} minutos`,
    ler: () => +$('#min').value || +$('#min').placeholder || 60, por(v) { const i = $('#min'); i.value = v; i.dispatchEvent(new Event('input', {bubbles:true})); }}};
const grade = (o, v) => Math.max(0, Math.min((o.max - o.min)/o.passo, Math.round((v - o.min)/o.passo)));
const medida = (m, centro, aberta) => { const o = M[m], n = (o.max - o.min)/o.passo; return `<div class="medida" data-m="${m}"><div class="mm"><button class="ib" data-a="passo" data-v="-1" aria-label="Diminuir">−</button>${centro}<button class="ib" data-a="passo" data-v="1" aria-label="Aumentar">+</button></div>
  <div class="abre" ${aberta ? '' : 'hidden'}><div class="atalhos">${o.chips.map(c => `<button class="chip" data-a="medir" data-v="${c}">${o.txt(c)}</button>`).join('')}</div><div class="visor"><div class="regua" role="slider" tabindex="0" aria-label="${o.nome}" aria-valuemin="${o.min}" aria-valuemax="${o.max}"><i style="--n:${n};--k:${o.maior/o.passo};--o:${((o.maior - o.min%o.maior)%o.maior)/o.passo}"></i></div></div></div></div>`; };
function marcarRegua(x, i) { const o = M[x.closest('.medida').dataset.m], v = o.min + i*o.passo; x._i = i; x.setAttribute('aria-valuenow', v); x.setAttribute('aria-valuetext', o.fala(v)); }
function chipsRegua(c, v) { c.querySelectorAll('.chip').forEach(b => b.setAttribute('aria-pressed', +b.dataset.v === v)); }
// Põe a régua no valor guardado, sem gravar nada.
function ajustar(raiz = document) { raiz.querySelectorAll('.medida').forEach(c => { const o = M[c.dataset.m], x = c.querySelector('.regua'), v = o.ler(), i = grade(o, v); if (!x.clientWidth) return; marcarRegua(x, i); x.scrollLeft = i*RISCO; chipsRegua(c, c.dataset.m === 'min' && !$('#min').value ? 0 : v); }); }
// Só grava se a pessoa tocou na régua: esconder a tela ou mudar o tamanho também gera rolagem.
for (const t of ['pointerdown', 'touchstart', 'wheel']) document.addEventListener(t, e => { const x = e.target.closest?.('.regua'); if (x) x._mao = true; }, {capture: true, passive: true});
function rolarRegua(x) { if (x._i === undefined || !x._mao || !x.clientWidth) return; const c = x.closest('.medida'), o = M[c.dataset.m], i = Math.max(0, Math.min((o.max - o.min)/o.passo, Math.round(x.scrollLeft/RISCO))); if (i === x._i) return; marcarRegua(x, i); const v = o.min + i*o.passo; o.por(v); chipsRegua(c, v); }
function medir(c, v) { const o = M[c.dataset.m], x = c.querySelector('.regua'); v = Math.max(o.min, Math.min(o.max, v)); marcarRegua(x, grade(o, v)); o.por(v); chipsRegua(c, v); x.scrollLeft = grade(o, v)*RISCO; }

/* ---------- tela Treino ---------- */
const weekStrip = () => `<div class="card week">${week(cur).map(d => { const k = wkey(d), ok = k && isDone(d); return `<button data-a="dia" data-v="${d}" aria-pressed="${d===cur}" class="${ok?'ok':k?'tr':''}" aria-label="${fmt(d,{weekday:'long',day:'numeric',month:'long'})}${k?', '+W[k].n:', descanso'}${ok?', feito':''}">${fmt(d,{weekday:'narrow'})}<i>${ok?I.ok:dt(d).getDate()}</i></button>`; }).join('')}</div>`;
const lado = () => { const n = semanas(); return `<div class="lado">${cur!==today()?'<button class="chip" data-a="dia" data-v="hoje">Hoje</button>':''}${n ? `<a class="seq" href="#progresso" aria-label="${n} ${n === 1 ? 'semana seguida' : 'semanas seguidas'} de treino">${FOGO}${n}</a>` : ''}${irPerfil()}</div>`; };
const data = () => `${cur===today()?'Hoje, ':''}${fmt(cur,{weekday:'long',day:'numeric',month:'long'})}`;
// Saudação: a frase muda com o dia, a hora e o que já foi feito.
const FRASES = {
  treino: {manha: ['Vamos começar o dia?', 'Vamos treinar?', 'Como você está hoje?'], tarde: ['Vamos treinar?', 'Como está seu dia?', 'Bora para o treino?'], noite: ['Vamos treinar?', 'Como foi seu dia?', 'Ainda dá tempo de treinar.']},
  meio: ['Vamos continuar?'], feito: ['Treino feito. Bom descanso!', 'Mandou bem hoje!'], folga: ['Hoje é dia de descansar.', 'Que tal uma caminhada?', 'Como você está hoje?'],
  alongar: {manha: ['Vamos iniciar o dia?', 'Vamos nos alongar?', 'Como você acordou?'], tarde: ['Vamos nos alongar?', 'Que tal uma pausa?', 'Como está seu corpo?'], noite: ['Vamos relaxar o corpo?', 'Vamos nos alongar?', 'Como foi seu dia?']},
  alongou: ['Corpo alongado!', 'Mandou bem hoje!']};
function frase() {
  const d = today(), w = Store.day(d).w || {}, h = new Date().getHours(), hora = h >= 5 && h < 12 ? 'manha' : h >= 12 && h < 18 ? 'tarde' : 'noite';
  const tipo = tab === 'alongar' ? (alHoje('manha')[0] >= ROT.manha.l.length ? 'alongou' : 'alongar') : !wkey(d) ? 'folga' : w.done ? 'feito' : w.ini || count(d)[0] ? 'meio' : 'treino';
  const l = FRASES[tipo][hora] || FRASES[tipo]; return l[Math.round(dt(d)/864e5) % l.length];
}
const oi = () => { const n = (Store.cfg.nome || '').trim().split(/\s+/)[0]; return `<div class="oi"><b>${n ? `Oi, ${esc(n)}!` : 'Oi!'}</b><span id="frase-${tab}">${frase()}</span></div>`; };
// Palco: gradiente do preto ao laranja no topo da tela; o conteúdo some ao rolar e os cartões sobem por cima.
const palco = (corpo, cls = '') => `<div class="hero palco ${cls}"><header class="top">${cur === today() ? oi() : `<small>${cap(fmt(cur, {weekday:'long', day:'numeric', month:'short'}))}</small>`}${lado()}</header>${weekStrip()}${corpo}</div>`;
const trio = l => `<dl class="trio some">${l.map(x => `<div><dt>${x[0]}</dt><dd ${x[2] || ''}>${x[1]}</dd></div>`).join('')}</dl>`;
const head = t => `<header class="top"><div><small>${data()}</small><h1>${t}</h1></div>${lado()}</header>`;
function arc(a, b, meio = b-a, txt = b-a===1?'série restante':'séries restantes') {
  const R = 84, seg = (f, t) => { const p = x => { const r = (135 + 270*x)*Math.PI/180; return `${(100+R*Math.cos(r)).toFixed(1)} ${(100+R*Math.sin(r)).toFixed(1)}`; }; return `M${p(f)}A${R} ${R} 0 ${(t-f)*270>180?1:0} 1 ${p(t)}`; };
  return `<div class="arc some"><svg viewBox="0 0 200 178" stroke-width="9"><path d="${seg(0,1)}" stroke="#fff8ec" stroke-opacity=".28"/>${a?`<path class="feito" pathLength="1" data-f="${a/b}" d="${seg(0,a/b)}" stroke="#fffdf8"/>`:''}</svg><div><b>${meio}</b><span>${txt}</span></div></div>`;
}
// Registro posterior: o treino já aconteceu, então não há cronômetro nem descanso. Dia passado sem início conta como posterior.
const tarde = d => { const w = Store.day(d).w; return !!w?.depois || (d < today() && !w?.ini); };
const dur = m => m < 60 ? `${m} min` : `${Math.floor(m/60)}h${m%60 ? pad(m%60) : ''}`;
const clock = w => { if (w?.min) return dur(w.min); if (!w?.ini || w.depois) return ''; const t = Math.max(0, Math.floor(((w.fim || Date.now()) - w.ini)/1000)); return t > 14400 && !w.fim ? '' : `${Math.floor(t/60)}:${pad(t%60)}`; };
const ESF = ['Leve', 'Bom', 'Puxado', 'Exausto'];
const avisos = w => w.alerta ? '<p class="warn">Pare os treinos de perna e fale com seu médico antes de voltar. Se houver dormência na região íntima ou dificuldade para urinar ou evacuar, vá a um pronto-socorro agora.</p>' : w.dor>=7 ? '<p class="warn">Dor forte. Interrompa o treino e procure avaliação médica ou de um fisioterapeuta antes do próximo.</p>' : w.dor>=4 ? '<p class="warn">Não suba a carga no próximo treino e troque o exercício que incomodou.</p>' : '';
const proximos = n => Array.from({length:7}, (_, i) => add(cur, i+1)).filter(wkey).slice(0, n);
const falta = d => { const n = Math.round((dt(d) - dt(today()))/864e5); return n < 0 ? cap(fmt(d, {weekday:'long', day:'numeric'})) : ['Hoje', 'Amanhã'][n] || `Em ${n} dias`; };
const previsto = () => `~${mins(cur)} min`;
const quando = d => d === today() ? 'Hoje' : d === add(today(), 1) ? 'Amanhã' : cap(fmt(d, {weekday:'long', day:'numeric', month:'short'}));
// Resumo que substitui a tela do treino depois de concluído, até o dia virar.
function vFeito() {
  const k = wkey(cur), w = Store.day(cur).w, S = slots(cur), [a, b] = count(cur), fez = S.filter(s => nOk(s, cur)), falta = S.filter(s => !nOk(s, cur));
  const m = w.min || (w.ini && w.fim && !w.depois ? Math.max(1, Math.round((w.fim - w.ini)/60000)) : 0);
  const kg = fez.reduce((t, s) => t + setsOf(s, cur).reduce((u, x) => u + (x.ok ? (val(x.kg) || 0)*(val(x.r) || 0) : 0), 0), 0);
  const sem = week(cur).filter(d => wkey(d) && isDone(d)).length, prox = proximos(1)[0];
  const uma = x => [val(x.kg) !== null && num(val(x.kg)) + ' kg', val(x.r) !== null && num(val(x.r))].filter(Boolean).join(' × ');
  const linha = s => { const o = setsOf(s, cur).filter(x => x.ok), t = o.map(uma).filter(Boolean).join(', '); return `${o.length} ${o.length === 1 ? 'série' : 'séries'}${t ? `: ${t}` : ''}`; };
  const nums = [kg && ['Carga total', num(kg, 0), 'kg'], w.esf && ['Esforço', ESF[w.esf-1], ''], w.dor !== undefined && ['Dor lombar', w.dor, 'de 10']].filter(Boolean);
  $('#v-hoje').innerHTML = `<div class="duo">${palco(`<div class="selo some">${I.ok}</div><h1 class="some">Treino concluído</h1><p class="some">${W[k].n}. ${a === b ? 'Você fez tudo o que estava previsto.' : 'O que você fez conta.'}</p>${trio([['Duração', m ? dur(m) : '—'], ['Séries', `${a} de ${b}`], ['Na semana', `${sem} de ${meta4(cur)}`]])}`, 'feitoh')}
   <div class="folha"><div class="card brilho" style="--p:${a/b}"><div class="tit"><h2>O que você fez</h2><span class="mut">${fez.length} de ${S.length}</span></div><div class="rows">${fez.map(s => `<div class="ex"><button data-a="abrir" data-v="${s[0]}"><img src="${pic(exOf(s,cur),2)}" alt=""><span><h3>${E[exOf(s,cur)].n}</h3><small class="sob">${parte(exOf(s,cur))}${linha(s)}</small></span></button></div>`).join('') || '<p class="empty">Nenhuma série marcada.</p>'}${falta.length ? `<div class="nao"><small>Ficou de fora: ${falta.map(s => E[exOf(s,cur)].n).join(', ')}.</small></div>` : ''}</div></div>
   ${nums.length ? `<div class="card" style="margin-top:12px"><div class="kpi">${nums.map(x => `<div><small>${x[0]}</small><div class="big">${x[1]} <small class="mut">${x[2]}</small></div></div>`).join('')}</div></div>` : ''}${avisos(w)}
   ${w.nota ? `<h2>Anotação</h2><div class="card"><p class="nota">${esc(w.nota)}</p></div>` : ''}
   ${prox ? `<h2>Próximo treino</h2><div class="card rows"><button class="chk" data-a="dia" data-v="${prox}"><span>${W[wkey(prox)].n}<small>${quando(prox)}</small></span><span class="mut">${W[wkey(prox)].t.split(',')[0]}</span></button></div>` : ''}
   <button class="btn wide" id="b-editar" style="margin-top:20px" data-a="editar">Editar registro</button></div></div>`;
}
function vHoje() {
  if (wkey(cur) && Store.day(cur).w?.done && editar !== cur) return vFeito();
  const k = wkey(cur), w = Store.day(cur).w || {}, [a,b] = count(cur), S = slots(cur), nx = S.find(s => nOk(s,cur) < s[1]);
  const prox = proximos(3);
  const pil = (a, id, t, on) => `<button class="pil" id="${id}" data-a="${a}" aria-pressed="${on}">${t} <b>${on ? 'Sim' : 'Não'}</b></button>`;
  const hero = k ? palco(`<h1 class="some">${W[k].n}</h1><p class="some">${W[k].t}</p>${arc(a,b)}${trio([['Exercícios', `${S.filter(s => nOk(s,cur) === s[1]).length} de ${S.length}`], ['Tempo', clock(w) || previsto(), 'id="relogio"'], ['Na semana', `${treinosSem(cur)} de ${meta4(cur)}`]])}<div class="acts">${nx?`<button class="btn pri" data-a="comecar">${a?'Continuar':tarde(cur)?'Registrar séries':'Começar treino'}</button>`:'<button class="btn pri" data-a="irfim">Fechar treino</button>'}</div><div class="pils">${pil('curto', 'b-curto', 'Versão curta', !!w.curto)}${cur === today() || (cur < today() && w.ini) ? pil('depois', 'ja-treinei', 'Já treinei', !!w.depois) : ''}</div>`)
    : palco(`<h1>Dia de descanso</h1><p>Caminhe de 10 a 15 min.</p><div class="acts"><button class="btn pri" id="b-cam" data-a="caminhar">Registrar caminhada</button></div>`, 'folga');
  const med = !tarde(cur) && w.ini && w.fim ? Math.round((w.fim - w.ini)/60000) : 0;
  const duracao = `<div class="dur"><label for="min">Duração real <small>em minutos</small></label>${medida('min', `<input id="min" data-i="min" inputmode="numeric" maxlength="3" autocomplete="off" aria-describedby="m-min" value="${w.min || ''}" placeholder="${med || '—'}">`, true)}<output id="m-min">${med && !w.min ? `O cronômetro marcou ${dur(med)}. Corrija se foi diferente.` : ''}</output></div>`;
  const antes = !k || cur > today() || !tarde(cur) ? '' : `<div class="card antes"><p class="mut">${w.depois ? 'Registrando depois: sem cronômetro e sem descanso.' : 'Registro de um dia que já passou.'}</p>${duracao}</div>`;
  const list = k ? `${antes}${arruma ? vArruma(k) : `<div class="card brilho" style="--p:${b ? a/b : 0}"><div class="tit"><h2>Exercícios</h2>${w.done ? `<span class="mut">${a} de ${b} séries</span>` : '<button class="lig" id="b-ordem" data-a="ordem">Editar</button>'}</div><div class="rows">${S.map(s => { const id = exOf(s,cur), n = nOk(s,cur), ok = n === s[1]; return `<div class="ex ${ok?'ok':''}"><button data-a="abrir" data-v="${s[0]}"><img src="${pic(id,2)}" alt=""><span><h3>${E[id].n}</h3><small class="sob">${parte(id)}${s[1]} × ${reps(s,cur)}${extra(s[0])?' · extra':''}</small><span class="dots" aria-label="${n} de ${s[1]} séries feitas">${setsOf(s,cur).map(x => `<i class="${x.ok?'on':''}"></i>`).join('')}</span></span></button><button class="tick" id="t-${s[0]}" data-a="tudo" data-v="${s[0]}" aria-pressed="${ok}" aria-label="Marcar ${E[id].n} como feito">${I.ok}</button></div>`; }).join('')}<button class="chk mais" id="b-mais" data-a="mais"><span class="add" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span><span>Adicionar exercício</span></button></div></div>`}
   <h2>Cardio</h2><div class="card rows"><button class="chk" data-a="bike" role="checkbox" aria-checked="${!!w.bike}"><span>Bike ou esteira leve<small>10 minutos</small></span><span class="tick" aria-checked="${!!w.bike}">${I.ok}</span></button></div>
   <h2 id="fim">Fechar o treino</h2><div class="card fin"><div><h3 id="r-esf">Como foi o esforço?</h3><div class="seg quatro" role="group" aria-labelledby="r-esf">${ESF.map((n, i) => `<button id="esf-${i+1}" data-a="esf" data-v="${i+1}" aria-pressed="${w.esf===i+1}">${n}</button>`).join('')}</div></div>
   <div><h3>Dor lombar no treino</h3><div class="nums" role="group" aria-label="Dor lombar de 0 a 10">${nums('dor', w.dor)}</div></div>
   <button class="chk" data-a="alerta" role="checkbox" aria-checked="${!!w.alerta}" style="padding:0"><span>Senti dor descendo para a perna, formigamento ou perda de força</span><span class="tick" aria-checked="${!!w.alerta}">${I.ok}</span></button>
   ${avisos(w)}
   <label class="fld">Anotação<textarea id="nota" data-i="nota" rows="2" placeholder="Qual exercício pesou, o que trocar">${esc(w.nota)}</textarea></label>${tarde(cur) || cur > today() ? '' : duracao}
   <button class="btn wide pri" data-a="concluir">${w.done?'Salvar e ver resumo':'Concluir treino'}</button>${w.done?'<button class="btn wide" data-a="reabrir">Ainda não terminei este treino</button>':''}</div>` : '';
  $('#v-hoje').innerHTML = `<div class="duo">${hero}<div class="folha ${k ? '' : 'solta'}">${list}
   <h2>Próximos treinos</h2><div class="fila">${prox.map(d => `<button class="wk" data-a="dia" data-v="${d}"><img src="${heroi(wkey(d))}" alt=""><span class="quando">${falta(d)}</span><b>${W[wkey(d)].n}</b><span>${W[wkey(d)].t.split(',')[0]}</span></button>`).join('')}</div></div></div>`;
  ajustar($('#v-hoje'));
}
// Caminhada: km e passos do dia, digitados na Rotina.
const camCampos = p => { const v = Store.day(cur); return `<div class="two"><label>Distância<span class="un"><input id="${p}km" data-i="km" inputmode="decimal" autocomplete="off" value="${esc(v.km)}" placeholder="0,0"><span>km</span></span></label><label>Passos no dia<input id="${p}passos" data-i="passos" inputmode="numeric" autocomplete="off" value="${esc(v.passos)}" placeholder="0"></label></div>`; };
const nomeModelo = m => `${MODELOS[m].n} ${MODELOS[m].v}x por semana`;
// Editar treino: tirar, pôr e mudar a ordem, só no dia ou em todo treino igual.
const soDia = () => arruma.esc === 'hoje' || cur < today();
const SOBE = '<svg viewBox="0 0 24 24"><path d="m5 15 7-7 7 7"/></svg>', DESCE = '<svg viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg>';
// Core leve abre e core forte fecha: ninguém passa por eles.
const podeIr = (S, i, j) => { if (!S[j]) return false; const a = parteDe(exOf(S[i], cur)), b = parteDe(exOf(S[j], cur)); return a === b || (typeof a === 'string' && typeof b === 'string'); };
function vArruma(k) {
  const S = slots(cur), w = Store.day(cur).w || {}, m = mod(k), n = W[k].n;
  const fora = [...W[k].s.map(s => [s[0], w.ex?.[s[0]]?.id || s[4][0]]), ...Object.entries(m.mais || {}).filter(([, x]) => E[x.id]).map(([sid, x]) => [sid, x.id])].filter(([sid]) => w.fora?.[sid] || (m.fora?.[sid] <= cur && !(m.volta?.[sid] <= cur)));
  return `<div class="card" id="arruma"><div class="tit"><h2>Editar treino</h2><button class="btn pri" id="b-pronto" data-a="ordem">Pronto</button></div>
    ${cur < today() ? '' : `<div class="seg duas" role="group" aria-label="Onde a mudança vale">${[['sempre', `Todo ${n}`], ['hoje', cur === today() ? 'Só hoje' : 'Só neste dia']].map(([v, t]) => `<button id="esc-${v}" data-a="escopo" data-v="${v}" aria-pressed="${arruma.esc === v}">${t}</button>`).join('')}</div>`}
    <div class="lista">${S.map((s, i) => { const id = exOf(s, cur), nm = E[id].n, on = arruma.pego === s[0]; return `<div class="mv ${on ? 'on' : ''}" data-s="${s[0]}"><button class="grip" id="g-${s[0]}" data-a="pego" data-v="${s[0]}" aria-expanded="${on}" aria-label="Mover ${nm}, ${i + 1} de ${S.length}"><img src="${pic(id, 2)}" alt=""><span>${nm}<br>${parte(id)}</span><svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg></button><button class="ib" data-a="fora" data-v="${s[0]}" aria-label="Tirar ${nm}">${I.x}</button>
      ${on ? `<div class="sd"><button class="btn" id="sobe" data-a="mover" data-v="-1" ${podeIr(S, i, i - 1) ? '' : 'disabled'}>${SOBE}Subir</button><button class="btn" id="desce" data-a="mover" data-v="1" ${podeIr(S, i, i + 1) ? '' : 'disabled'}>${DESCE}Descer</button></div>` : ''}</div>`; }).join('') || '<p class="empty">Nenhum exercício.</p>'}</div>
    <div class="botoes"><button class="btn" id="b-mais" data-a="mais">Adicionar exercício</button>${m.ordem || w.ordem ? '<button class="btn" id="b-padrao" data-a="padrao">Ordem padrão</button>' : ''}</div>
    ${fora.length ? `<h3 style="margin:20px 0 10px">Fora do treino</h3><div class="pilhas">${fora.map(([sid, id]) => `<button class="chip" data-a="volta" data-v="${sid}" aria-label="Pôr ${E[id].n} de volta">+ ${E[id].n}</button>`).join('')}</div>` : ''}</div>`;
}
// Guarda a ordem que está na tela. Quem está escondido (versão curta, tirado só hoje) mantém a posição.
function porOrdem(ids) {
  const k = wkey(cur), vis = new Set(ids); let i = 0; const l = slots(cur, true).map(s => vis.has(s[0]) ? ids[i++] : s[0]);
  if (soDia()) return wk(w => w.ordem = l.join(','));
  setMod(k, m => m.ordem = l.filter(x => !extra(x)).join(','));
  if (l.some(extra) || Store.day(cur).w?.ordem) wk(w => { if (l.some(extra)) w.ordem = l.join(','); else delete w.ordem; });
}
const nums = (a, v) => Array.from({length:11}, (_, i) => `<button data-a="${a}" data-v="${i}" aria-pressed="${v===i}">${i}</button>`).join('');

/* ---------- ficha do exercício ---------- */
function vSets() {
  const s = slots(cur).find(x => x[0] === ficha.slot), id = exOf(s,cur), liv = s[5].livre;
  const antes = foto($('#sets'));
  $('#sets').innerHTML = setsOf(s,cur).map((x, i) => { const p = i ? {...allPrev(s,id,cur,i), ...(setsOf(s,cur)[i-1].kg?{kg:setsOf(s,cur)[i-1].kg}:{})} : allPrev(s,id,cur,i); const u = porTempo(s) ? 's' : 'reps';
    return `<div class="set ${liv?'liv':''}"><span>Série ${i+1}</span>${liv?'':`<label><input id="kg${i}" data-i="kg" data-n="${i}" inputmode="decimal" autocomplete="off" aria-label="Carga da série ${i+1} em kg" value="${esc(x.kg)}" placeholder="${esc(p.kg)}"><span>kg</span></label>`}<label><input id="r${i}" data-i="r" data-n="${i}" inputmode="numeric" autocomplete="off" aria-label="${u === 's' ? 'Tempo' : 'Repetições'} da série ${i+1}" value="${esc(x.r)}" placeholder="${esc(p.r)}"><span>${u}</span></label><button class="tick" id="s${i}" data-a="serie" data-v="${i}" aria-pressed="${!!x.ok}" aria-label="Série ${i+1} feita">${I.ok}</button></div>`; }).join('');
  comparar($('#sets'), antes); vCrono();
}
// Cronômetro das séries por tempo: 5 s para se posicionar, conta para cima e apita no topo da faixa. Com dois lados, vale o mais curto.
const PREPARO = 5, croSeg = () => cro.fase === 'corre' ? cro.acum + (Date.now() - cro.t0)/1000 : cro.acum;
function vCrono() {
  const el = $('#crono'), s = ficha?.slot && slots(cur).find(x => x[0] === ficha.slot); if (!el || !s) return;
  const i = setsOf(s, cur).findIndex(x => !x.ok), f = cro?.fase, lado = doisLados(s) ? `, lado ${cro?.lado || 1}` : ''; el.hidden = !cro && i < 0; if (el.hidden) return;
  const bt = (v, t, pri) => `<button class="btn ${pri ? 'pri' : ''}" id="cro-${v}" data-a="cro" data-v="${v}">${t}</button>`;
  el.innerHTML = `<small>${f === 'prep' ? 'Prepare' : 'Série'}${f === 'prep' ? '' : ' ' + ((cro ? cro.i : i) + 1)}${lado}</small><div class="tempo" role="timer"></div><div class="track"><i></i></div><div class="botoes">${!cro ? bt('iniciar', 'Iniciar', 1) : f === 'prep' ? bt('parar', 'Cancelar') : bt(f === 'corre' ? 'pausar' : 'seguir', f === 'corre' ? 'Pausar' : 'Continuar') + bt('fechar', doisLados(s) && cro.lado === 1 ? 'Trocar de lado' : 'Concluir', 1)}</div>`;
  croPinta();
}
function croPinta() {
  const el = $('#crono'), s = ficha?.slot && slots(cur).find(x => x[0] === ficha.slot); if (!el?.firstChild || !s) return;
  const prep = cro?.fase === 'prep', t = cro && !prep ? Math.floor(croSeg()) : 0;
  el.querySelector('.tempo').textContent = prep ? Math.max(1, Math.ceil((cro.ate - Date.now())/1000)) : mmss(t); el.querySelector('.track i').style.width = Math.min(100, t/range(s, cur)[1]*100) + '%';
}
function croPasso() {
  if (!cro) return clearInterval(croT);
  if (cro.fase === 'prep' && Date.now() >= cro.ate) { cro.fase = 'corre'; cro.t0 = cro.ate; Alerta.apito(.2); vCrono(); }
  else if (cro.fase === 'corre' && !cro.fim && croSeg() >= cro.meta) { cro.fim = true; Alerta.apito(); }
  croPinta();
}
const croPrep = () => Object.assign(cro, {fase: 'prep', ate: Date.now() + PREPARO*1000, acum: 0, fim: false});
function croPara() { if (!cro) return; cro = null; clearInterval(croT); Alerta.tela(false); vCrono(); }
// Texto curto logo abaixo da foto. Quem fecha uma vez continua com ele fechado neste aparelho.
const COMO = 'plano-treino-como';
const comoAberto = () => { try { return localStorage.getItem(COMO) !== 'fechado'; } catch { return true; } };
const comoFazer = id => { const x = E[id]; return `<details class="card como" ${comoAberto() ? 'open' : ''}><summary><h3>Como fazer</h3><svg viewBox="0 0 24 24"><path d="m5 9 7 7 7-7"/></svg></summary>${x.c.length ? `<ol>${x.c.map(c => `<li>${c}</li>`).join('')}</ol>` : ''}<p><b>Boa prática:</b> ${BOA[x.g]}</p>${x.b ? `<p><b>${x.c.length ? 'Cuidado' : 'Atenção'}:</b> ${x.b}</p>` : ''}${x.p ? `<p class="mut"><small>Foto de um exercício parecido: ${E[x.p].n}.</small></p>` : ''}</details>`; };
$('#ficha').addEventListener('toggle', e => { if (e.target.matches?.('.como')) try { e.target.open ? localStorage.removeItem(COMO) : localStorage.setItem(COMO, 'fechado'); } catch {} }, true);
// Variações do exercício: as do lugar ou, nos adicionados, as da lista a que ele pertence.
const opcoes = s => s[4].length > 1 ? s[4] : Object.values(O).find(l => l.includes(s[4][0])) || Object.keys(E).filter(i => E[i].g === E[s[4][0]].g);
function vVaria(s, id) { const tem = new Set(slots(cur).map(x => exOf(x, cur))), soma = varia === 'soma';
  return opcoes(s).filter(o => !soma || o !== id).map(o => `<button data-a="${soma ? 'somar' : 'trocar'}" data-v="${o}" aria-pressed="${soma ? tem.has(o) : o===id}"><img loading="lazy" src="${pic(o,2)}" alt=""><span>${E[o].n}<br>${parte(o)}${tem.has(o) && o !== id ? '<small>Já está no treino</small>' : ''}</span></button>`).join(''); }
const sempreTem = id => { const m = mod(wkey(cur)); return Object.entries(m.mais || {}).some(([sid, x]) => x.id === id && !m.fora?.[sid]); };
function vFicha() {
  if (cro && cro.slot !== ficha.slot) croPara();
  if (ficha.pick) return vPick();
  const S = slots(cur), ix = S.findIndex(x => x[0] === ficha.slot), s = S[ix], id = s ? exOf(s,cur) : ficha.id, x = E[id];
  $('#ficha-in').innerHTML = `<div class="bar"><button class="ib" data-a="fechar" aria-label="Fechar">${I.x}</button>${s?`<span class="mut">${ix+1} de ${S.length}</span><div style="display:flex;gap:8px"><button class="ib" data-a="ir" data-v="-1" aria-label="Exercício anterior" ${ix?'':'disabled'}>${I.l}</button><button class="ib" data-a="ir" data-v="1" aria-label="Próximo exercício" ${ix<S.length-1?'':'disabled'}>${I.r}</button></div>`:''}</div>
  ${meu(id)?'':`<button class="pair" data-a="ampliar" aria-expanded="false" aria-label="Ver início e fim lado a lado"><span><img src="${pic(id,1)}" alt="${x.n}, posição inicial"><span>Início</span></span><span><img src="${pic(id,2)}" alt="${x.n}, posição final"><span>Fim</span></span></button>`}
  <h1 style="font-size:28px">${x.n}</h1><p class="mut sob" style="margin:8px 0 16px">${parte(id)}${s?`${s[1]} séries de ${reps(s,cur)}`:''}</p>
  ${comoFazer(id)}
  ${s && porTempo(s)?'<div class="card" id="crono"></div>':''}${s?`<div class="card" style="padding-block:10px 4px"><div id="sets"></div><p class="tip">${esc(advice(s,id,cur))}</p></div><div class="card pausa"><div class="tit"><h3>Descanso</h3><button class="btn" id="b-pausa" data-a="descanso" data-v="${pausaDe(s)}">Iniciar</button></div>${medida('pausa', `<button class="valor" id="v-pausa" data-a="abremed" aria-expanded="false" aria-label="Ajustar o tempo de descanso">${mmss(pausaDe(s))}</button>`, false)}</div>`:''}
  ${s && extra(s[0])?`<div class="botoes">${sempreTem(id)?`<p class="mut">Entra em todo ${W[wkey(cur)].n} a partir do próximo.</p>`:`<button class="btn" id="b-sempre" data-a="sempre" data-v="${id}">Repetir em todo ${W[wkey(cur)].n}</button>`}<button class="btn" data-a="tirar">Tirar do treino</button></div>`:''}
  ${s?`<h2>Variações</h2><div class="seg duas" role="group" aria-label="O que fazer com a variação">${[['troca','Trocar'],['soma','Fazer as duas']].map(([v, t]) => `<button id="va-${v}" data-a="varia" data-v="${v}" aria-pressed="${varia===v}">${t}</button>`).join('')}</div><div class="alts" id="variacoes">${vVaria(s, id)}</div><div class="botoes"><button class="btn" id="b-outro" data-a="outro">${varia==='soma'?'Adicionar':'Trocar por'} outro exercício</button></div>`:''}
  ${s?`<button class="btn pri wide" style="margin-top:24px" data-a="${ix<S.length-1?'ir':'irfim'}" data-v="1">${ix<S.length-1?'Próximo: '+E[exOf(S[ix+1],cur)].n:'Fechar treino'}</button>`:''}`;
  if (s) vSets();
}
// Escolha de exercício: ficha.pick é 'mais' (adicionar) ou o lugar que será trocado.
const semAcento = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const grupos = () => [...new Set(Object.values(E).map(x => x.g))];
function vLista() {
  const q = semAcento(busca.trim()), tem = new Set(slots(cur).map(s => exOf(s, cur))), l = Object.keys(E).filter(i => (gPick === 'Todos' || E[i].g === gPick) && (!q || q.split(/\s+/).every(p => semAcento(`${E[i].n} ${E[i].g} ${E[i].a || ''}`).includes(p))));
  $('#lista').innerHTML = l.map(i => `<button data-a="pegar" data-v="${i}" aria-pressed="${tem.has(i)}"><img loading="lazy" src="${pic(i,2)}" alt=""><span>${E[i].n}<br>${parte(i)}${tem.has(i) ? '<small>Já está no treino</small>' : ''}</span></button>`).join('') || '<p class="empty">Nenhum exercício com esse nome. Crie o seu abaixo.</p>';
}
function vPick() {
  const s = slots(cur).find(x => x[0] === ficha.pick), vem = s || ficha.de;
  $('#ficha-in').innerHTML = `<div class="bar"><button class="ib" data-a="${vem?'voltarf':'fechar'}" aria-label="${vem?'Voltar':'Fechar'}">${vem?I.l:I.x}</button></div>
  <h1 style="font-size:28px">${s?'Trocar exercício':'Adicionar exercício'}</h1><p class="mut" style="margin:4px 0 16px">${s?`No lugar de ${E[exOf(s,cur)].n}, só neste dia`:arruma && !soDia() ? `Entra em todo ${W[wkey(cur)].n}` : 'Só no treino deste dia'}</p>
  <input id="busca" type="search" placeholder="Buscar exercício" aria-label="Buscar exercício" autocomplete="off" value="${esc(busca)}">
  <div class="scroll" style="margin-block:12px 16px">${['Todos', ...grupos()].map(g => `<button class="chip" data-a="gpick" data-v="${g}" aria-pressed="${g===gPick}">${g}</button>`).join('')}</div>
  <div class="alts" id="lista"></div>
  <h2>Não achou? Crie o seu</h2><div class="card fin"><label class="fld">Nome do exercício<input id="novo-n" maxlength="40" autocomplete="off" aria-describedby="m-novo"></label><label class="fld">Músculo principal<select id="novo-g">${grupos().map(g => `<option ${g===gPick?'selected':''}>${g}</option>`).join('')}</select></label><output id="m-novo" class="erro"></output><button class="btn wide pri" data-a="criar">${s?'Criar e trocar':'Criar e adicionar'}</button></div>`;
  vLista();
}
const openF = (o, lado = 0) => { ficha = o; vFicha(); const d = $('#ficha'); if (!d.open) d.showModal(); d.scrollTop = 0; pintarSegue(); if (lado) surgir([...$('#ficha-in').children].slice(1), `${lado*12}px 0`, 260, 30); };

/* ---------- descanso ---------- */
function rest(sec) { resetAt = Date.now() + sec*1000; restTot = sec*1000; Alerta.marcar(sec); clearInterval(tick); tick = setInterval(tRest, 250); tRest(true); barra(); }
// Linha que esvazia junto com o tempo de descanso.
function barra() { const left = Math.max(0, resetAt - Date.now()); restTot = Math.max(restTot, left); $$('.resta').forEach(e => { e.getAnimations().forEach(a => a.cancel()); if (!calmo.matches && left) e.animate([{transform: `scaleX(${left/restTot})`}, {transform: 'scaleX(0)'}], {duration: left, fill: 'forwards'}); }); }
function tRest(build) {
  const left = Math.ceil((resetAt - Date.now())/1000);
  if (build === true) $$('.timer:not(.nova)').forEach(t => { mostrar(t); t.innerHTML = '<i class="resta"></i><b></b><button data-a="maisr" data-v="-15">−15</button><button data-a="maisr" data-v="15">+15</button><button data-a="pular">Pular</button>'; });
  if (left <= 0) { hideRest(); Alerta.terminar(); return; }
  $$('.timer b').forEach(b => b.textContent = `${Math.floor(left/60)}:${pad(left%60)}`);
}
const hideRest = () => { clearInterval(tick); $$('.timer:not(.nova)').forEach(esconder); };
const stopRest = () => { resetAt = 0; hideRest(); Alerta.cancelar(); };
const addRest = s => { resetAt += s*1000; const left = (resetAt - Date.now())/1000; Alerta.marcar(left); barra(); tRest(); };

/* ---------- tela Rotina ---------- */
const H = {sono:[['cafe','Último café até as 14h'],['tela','Sem tela 30 min antes de dormir'],['volta','Não voltei para a cama depois de levantar']],
 com:[['prot1','Proteína no café da manhã'],['prot2','Lanche com proteína e fruta'],['leg','Um legume a mais no almoço ou jantar']]};
const HN = Object.values(H).flat().map(x => x[0]);
const checks = (g, h) => H[g].map(([k,t,s]) => `<button class="chk" data-a="hab" data-v="${k}" role="checkbox" aria-checked="${!!h[k]}"><span>${t}${s?`<small>${s}</small>`:''}</span><span class="tick" aria-checked="${!!h[k]}">${I.ok}</span></button>`).join('');
function vRotina() {
  const v = Store.day(cur), h = v.h || {}, sl = sleepH(cur);
  const ps = val(v.passos) || 0, pct = (a, b) => Math.min(100, (a || 0)/b*100);
  $('#v-rotina').innerHTML = head('Rotina') + weekStrip() + `<div class="cols">
  <div class="card"><h3>Sono</h3><p class="big" style="margin:12px 0" id="hsono">${sl===null?'—':`${Math.floor(sl)}h${pad(Math.round(sl%1*60))}`} <small class="mut">de ${Math.floor(Store.cfg.sono)}h${pad(Math.round(Store.cfg.sono%1*60))}</small></p><div class="two"><label>Dormi às<input type="time" id="s-in" data-i="in" value="${esc(v.s?.in)}"></label><label>Acordei às<input type="time" id="s-out" data-i="out" value="${esc(v.s?.out)}"></label></div></div>
  <div class="card" id="cam"><h3>Caminhada</h3><p class="big" style="margin:12px 0 0" id="hpassos"><span>${num(ps, 0)}</span> <small class="mut">de ${num(Store.cfg.passos)} passos</small></p><div class="track"><i id="t-passos" style="width:${pct(ps, Store.cfg.passos)}%"></i></div>${camCampos('r-')}</div>
  ${cartaoAl()}
  <div class="card"><h3>Alimentação</h3><div class="rows" style="padding:0">${checks('com',h)}</div></div>
  <div class="card"><h3>Hábitos do sono</h3><div class="rows" style="padding:0">${checks('sono',h)}</div></div>
  <div class="card all"><h3>Corpo</h3><label class="fld" style="margin-top:12px">Peso em kg<input id="peso" data-i="peso" inputmode="decimal" value="${esc(v.peso)}" placeholder="0,0"></label><p style="margin-top:18px">Dor lombar ao acordar</p><div class="nums" role="group" aria-label="Dor lombar ao acordar, de 0 a 10">${nums('dorac', v.dorAc)}</div></div>${cartaoHist()}</div>`;
}

/* ---------- tela Alongamento ---------- */
const alSeg = id => Store.cfg.along?.[id] ?? AL[id].s, alTotal = l => l.reduce((t, id) => t + alSeg(id)*(AL[id].t ? 2 : 1), 0), emMin = s => Math.max(1, Math.round(s/60));
const alDia = d => Object.values(Store.day(d).al || {}).reduce((t, x) => t + (x.s || 0), 0), alongou = d => Object.keys(Store.day(d).al || {}).length > 0;
// Dias seguidos com alongamento. O dia de hoje só soma, nunca quebra.
function seqAl() { let d = today(), n = alongou(d) ? 1 : 0; for (d = add(d, -1); alongou(d); d = add(d, -1)) n++; return n; }
const METAS = [3, 7, 14, 30], metaSeq = () => Store.cfg.metaSeq || 7;
const bolas = (n, m) => `<div class="bolas" role="img" aria-label="${Math.min(n, m)} de ${m} dias">${Array.from({length: m}, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
const disco = (id, lado) => `<span class="disco">${Boneco.svg(id, lado)}</span>`, selo = id => `<span class="nivel ${AL[id].x ? 'cuida' : ''}">${AL[id].x ? 'Com cuidado' : 'Tranquilo'}</span>`;
const LEVE = 'Vá leve e pare antes de doer.', nDiasSeq = n => `${n} ${n === 1 ? 'dia seguido' : 'dias seguidos'}`;
let alG = 'Todos', alAberto = '';
const ajusteAl = id => `<div class="mm"><button class="ib" id="al-menos" data-a="altempo" data-v="-15" data-id="${id}" aria-label="Menos 15 segundos" ${alSeg(id) <= 15 ? 'disabled' : ''}>−</button><b class="valor" role="status">${mmss(alSeg(id))}${AL[id].t ? '<small> por lado</small>' : ''}</b><button class="ib" id="al-mais" data-a="altempo" data-v="15" data-id="${id}" aria-label="Mais 15 segundos" ${alSeg(id) >= 300 ? 'disabled' : ''}>+</button></div>`;
const passosAl = id => `<ol>${AL[id].c.map(c => `<li>${c}</li>`).join('')}</ol>${AL[id].x ? `<p class="aviso-al">${LEVE}</p>` : ''}`;
const linhasAl = l => l.map(id => { const on = alAberto === id; return `<div class="al ${on ? 'on' : ''}"><button id="al-${id}" data-a="alabre" data-v="${id}" aria-expanded="${on}">${disco(id)}<span><h3>${AL[id].n}</h3>${selo(id)}</span><b>${mmss(alSeg(id))}${AL[id].t ? '<small>por lado</small>' : ''}</b></button>${on ? `<div class="aldet">${ajusteAl(id)}${passosAl(id)}</div>` : ''}</div>`; }).join('');
const padraoAl = l => l.some(id => alSeg(id) !== AL[id].s) ? '<button class="btn wide" id="al-padrao" style="margin-top:12px" data-a="alpadrao">Voltar aos tempos originais</button>' : '';
// Melhor resultado de hoje numa rotina: [exercícios, séries].
const alHoje = k => Object.values(Store.day(today()).al || {}).filter(x => x.r === k).reduce((m, x) => x.n > m[0] || (x.n === m[0] && x.q > m[1]) ? [x.n, x.q] : m, [0, 0]);
function vAlongar() {
  const [p] = sub, v = $('#v-alongar');
  if (p && p !== 'manha' && Object.hasOwn(ROT, p)) {
    const r = ROT[p];
    v.innerHTML = volta('alongar', r.n, `${emMin(alTotal(r.l))} min, ${r.l.length} exercícios`) + `<div class="card rows alista">${linhasAl(r.l)}</div>
      ${padraoAl(r.l)}<div class="gruda"><button class="btn pri wide" id="al-vai" data-a="alcomecar" data-v="${p}">Começar</button></div>`;
    return; }
  if (p && Object.hasOwn(AL, p)) {
    v.innerHTML = volta('alongar', AL[p].n, AL[p].g) + `<div class="cols"><div class="card umal">${disco(p)}${selo(p)}${ajusteAl(p)}</div><div class="card"><h3>Como fazer</h3>${passosAl(p)}</div></div><div class="gruda"><button class="btn pri wide" id="al-vai" data-a="alcomecar" data-v="${p}">Começar</button></div>`;
    return; }
  const r = ROT.manha, [n, q] = alHoje('manha'), nS = r.l.reduce((t, id) => t + (AL[id].t ? 2 : 1), 0), tot = r.l.length, feito = n >= tot, dias = week(today()).filter(alongou).length, seq = seqAl();
  const partes = [...new Set(Object.values(AL).map(x => x.g))], cartao = ([k, r]) => `<a class="card rot ${alG === 'Todos' ? '' : 'larga'}" href="#alongar/${k}"><span class="pilha" aria-hidden="true">${r.l.slice(0, 2).map(id => disco(id)).join('')}</span><span><b>${r.n}</b><small>${emMin(alTotal(r.l))} min, ${r.l.length} exercícios</small></span></a>`;
  v.innerHTML = `<div class="duo"><div class="hero palco alo"><header class="top">${oi()}<div class="lado">${seq ? `<a class="seq" href="#rotina" aria-label="${nDiasSeq(seq)} de alongamento">${FOGO}${seq}</a>` : ''}${irPerfil()}</div></header>
    <h1 class="some">${r.n}</h1><p class="some">${feito ? 'Feito hoje' : 'Do pescoço ao quadril'}</p>${arc(Math.min(n, tot), tot, feito ? I.ok : emMin(alTotal(r.l)), feito ? 'tudo feito' : 'minutos')}
    ${trio([['Exercícios', `${n} de ${tot}`], ['Séries', `${q} de ${nS}`], ['Na semana', `${dias} ${dias === 1 ? 'dia' : 'dias'}`]])}<div class="acts"><button class="btn pri" id="b-al" data-a="alcomecar" data-v="manha">${feito ? 'Fazer de novo' : 'Começar alongamento'}</button></div></div>
    <div class="folha"><div class="card"><div class="tit"><h2>Exercícios</h2></div><div class="rows">${linhasAl(r.l)}</div></div>${padraoAl(r.l)}
    <h2>Alongamentos específicos</h2><div class="scroll" style="margin-bottom:16px">${['Todos', ...partes].map(g => `<button class="chip" data-a="algrupo" data-v="${g}" aria-pressed="${g === alG}">${g}</button>`).join('')}</div>
    <div class="alts als">${Object.entries(ROT).filter(([k, r]) => k !== 'manha' && (alG === 'Todos' || r.g.includes(alG))).map(cartao).join('')}${Object.keys(AL).filter(id => alG === 'Todos' || AL[id].g === alG).map(id => `<a href="#alongar/${id}">${disco(id)}<span>${AL[id].n}<small>${mmss(alSeg(id))}${AL[id].t ? ' por lado' : ''}</small>${selo(id)}</span></a>`).join('')}</div><p class="foot">“Com cuidado” é para a lombar: vá leve e pare antes de doer.</p></div></div>`;
}
// Execução guiada: um movimento por vez. Cada passo é um lado; 5 s para se posicionar, conta para baixo e segue sozinho.
let guia = null, guiaT = null, guiaQ = 0;
const passoG = () => guia.passos[guia.i], restaG = () => guia.fase === 'pausa' ? guia.resta : Math.max(0, guia.ate - Date.now()), rodandoG = () => guia && guia.fase !== 'pausa';
function guiaAbre(k) {
  const l = ROT[k]?.l || [k]; stopRest(); croPara(); Alerta.preparar(); Alerta.tela(true);
  guia = {k, l, i: 0, feitos: {}, painel: '', passos: l.flatMap((id, n) => (AL[id].t ? [1, 2] : [0]).map(lado => ({id, n, lado, s: alSeg(id)})))};
  guiaPasso(0); $('#guia').showModal(); clearInterval(guiaT); guiaT = setInterval(guiaTique, 100); cancelAnimationFrame(guiaQ); guiaQ = requestAnimationFrame(guiaMexe);
}
function guiaPasso(i) { const pausado = guia.fase === 'pausa'; guia.i = i; guia.era = 'prep'; guia.fase = 'prep'; guia.ate = Date.now() + PREPARO*1000; if (pausado) { guia.fase = 'pausa'; guia.resta = PREPARO*1000; } vGuia(); surgir([$('#guia .palcog')], '12px 0', 260); }
// Passo que correu pelo menos metade do tempo conta como feito.
function guiaConta(tudo) { const p = passoG(), f = guia.fase === 'pausa' ? guia.era : guia.fase; if (f !== 'corre') return; const s = tudo ? p.s : Math.round(p.s - restaG()/1000); if (s >= p.s/2) guia.feitos[guia.i] = Math.max(guia.feitos[guia.i] || 0, s); }
function guiaSegue(tudo) {
  guiaConta(tudo); const fim = guia.i === guia.passos.length - 1;
  if (tudo) Alerta.apito(fim ? .7 : passoG().lado === 1 ? .2 : .45);
  fim ? guiaFim() : guiaPasso(guia.i + 1);
}
function guiaTique() {
  if (!rodandoG()) return; if (Date.now() < guia.ate) return guiaPinta();
  if (guia.fase === 'prep') { guia.fase = guia.era = 'corre'; guia.ate = Date.now() + passoG().s*1000; vGuia(); } else guiaSegue(true);
}
function guiaPausa(on) { if (!guia || on === (guia.fase === 'pausa')) return; if (on) { guia.resta = restaG(); guia.era = guia.fase; guia.fase = 'pausa'; } else { Alerta.preparar(); guia.ate = Date.now() + guia.resta; guia.fase = guia.era; } Alerta.tela(!on); vGuia(); }
function guiaPinta() {
  const p = passoG(), f = guia.fase === 'pausa' ? guia.era : guia.fase, r = restaG()/1000, t = Math.ceil(r - .02), b = $('#g-tempo'); if (!b) return;
  const txt = f === 'prep' ? String(Math.max(1, t)) : mmss(t); if (b.textContent !== txt) b.textContent = txt;
  const an = $('#g-anel'); an.style.opacity = f === 'prep' ? 0 : 1; an.style.strokeDashoffset = f === 'prep' ? 1 : r/p.s;
}
// Movimentos de vaivém: o boneco vai de uma posição à outra enquanto o tempo corre.
function guiaMexe(agora) { if (!guia) return; const p = passoG(), g = $('#guia .boneco g'); if (g && Boneco.vaivem(p.id) && rodandoG() && !calmo.matches && agora - (guia.q || 0) > 32) { guia.fa = (guia.fa || 0) + Math.min(100, agora - (guia.q || agora)); guia.q = agora; g.innerHTML = Boneco.corpo(p.id, (1 - Math.cos(guia.fa/5000*2*Math.PI))/2); } else if (!rodandoG()) guia.q = agora; guiaQ = requestAnimationFrame(guiaMexe); }
const GI = {volta:'<svg viewBox="0 0 24 24"><path d="M18 6v12l-9-6ZM6 6v12"/></svg>', vai:'<svg viewBox="0 0 24 24"><path d="M6 6v12l9-6ZM18 6v12"/></svg>', pausa:'<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>', toca:'<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5Z"/></svg>', info:'<svg viewBox="0 0 24 24"><path d="M12 11v6M12 7.5v.1M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"/></svg>'};
function vGuia() {
  const p = passoG(), x = AL[p.id], par = guia.fase === 'pausa', f = par ? guia.era : guia.fase, prox = guia.passos[guia.i + 1], foco = document.activeElement?.id;
  const segue = !prox ? '' : prox.id === p.id ? 'A seguir: outro lado' : `A seguir: ${AL[prox.id].n}`;
  $('#guia-in').innerHTML = `<div class="bar" ${guia.painel ? 'inert' : ''}><button class="ib" id="g-x" data-a="gsair" aria-label="Encerrar">${I.x}</button><span>${p.n + 1} de ${guia.l.length}</span><button class="ib" id="g-info" data-a="ginfo" aria-label="Instruções">${GI.info}</button></div>
    <div class="palcog" ${guia.painel ? 'inert' : ''}><div class="anel">${disco(p.id, p.lado)}<svg class="volta" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" pathLength="1"/><circle id="g-anel" class="feita" cx="50" cy="50" r="48" pathLength="1"/></svg></div>
    <h1 id="g-nome">${x.n}</h1><p class="glado">${p.lado ? `Lado ${p.lado} de 2` : '&nbsp;'}</p><div class="tempo" id="g-tempo" role="timer"></div><p class="gfase" role="status">${par ? 'Pausado' : f === 'prep' ? (p.lado === 2 ? 'Troque de lado' : 'Prepare') : x.x ? LEVE : 'Respire fundo'}</p></div>
    <div class="gbot" ${guia.painel ? 'inert' : ''}><button class="ib" id="g-volta" data-a="gvolta" aria-label="Voltar">${GI.volta}</button><button class="ib grande" id="g-pausa" data-a="gpausa" aria-label="${par ? 'Continuar' : 'Pausar'}">${par ? GI.toca : GI.pausa}</button><button class="ib" id="g-vai" data-a="gvai" aria-label="Avançar">${GI.vai}</button></div><p class="gprox">${segue || '&nbsp;'}</p>
    ${guia.painel === 'info' ? `<div class="gpainel" role="group" aria-label="Instruções"><h2>${x.n}</h2>${passosAl(p.id)}<button class="btn pri wide" id="g-fecha" data-a="gfecha">Continuar</button></div>` : guia.painel === 'sair' ? `<div class="gpainel" role="group" aria-label="Encerrar"><h2>Encerrar o alongamento?</h2>${Object.keys(guia.feitos).length ? '<p class="mut">O que você já fez fica registrado.</p>' : ''}<button class="btn pri wide" id="g-fecha" data-a="gfecha">Continuar alongando</button><button class="btn wide" id="g-fim" data-a="gfim">Encerrar</button></div>` : ''}`;
  guiaPinta(); if (foco) document.getElementById(foco)?.focus({preventScroll: true});
}
function guiaPainel(q) { if (q) { guia.volta = rodandoG(); guiaPausa(true); } guia.painel = q; if (!q && guia.volta) guiaPausa(false); vGuia(); if (q) { $('#g-fecha').focus({preventScroll: true}); mover($('.gpainel'), {translate: '0 40px', opacity: 0}, 260); } }
function guiaFecha() { clearInterval(guiaT); cancelAnimationFrame(guiaQ); guia = null; Alerta.tela(false); if ($('#guia').open) $('#guia').close(); }
function guiaFim() {
  const g = guia, ks = Object.keys(g.feitos); guiaFecha(); if (!ks.length) return;
  const n = new Set(ks.map(k => g.passos[k].n)).size, s = ks.reduce((t, k) => t + g.feitos[k], 0), q = ks.length;
  Store.edit(today(), v => { v.al ??= {}; v.al[Date.now().toString(36)] = {r: g.k, n, q, s}; }); location.hash = 'alongar'; render();
  const seq = seqAl(), m = metaSeq();
  festa({t: 'Parabéns!', p: `${ROT[g.k]?.n || AL[g.k].n}: ${n === g.l.length ? 'tudo feito' : `${n} de ${g.l.length} feitos`}.`, nums: [[n, n === 1 ? 'exercício' : 'exercícios'], [q, q === 1 ? 'série' : 'séries'], [emMin(s), emMin(s) === 1 ? 'minuto' : 'minutos']],
    seq: nDiasSeq(seq), txt: seq >= m ? `Meta de ${m} dias batida.` : `${m - seq === 1 ? 'Falta 1 dia' : `Faltam ${m - seq} dias`} para a meta de ${m}.`, extra: bolas(seq, m)});
}
// Parabéns: fim do alongamento e do treino.
function festa(o) {
  const d = $('#festa'); d.innerHTML = `<div class="dentro"><div class="medalha"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" pathLength="1"/></svg>${I.ok}</div><h1 id="t-festa" tabindex="-1">${o.t}</h1><p>${o.p}</p>
    <dl class="fnums">${o.nums.map(x => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('')}</dl><div class="card fseq">${FOGO}<div><h3>${o.seq}</h3><p class="mut">${o.txt}</p>${o.extra || ''}</div></div><button class="btn pri wide" data-a="festaok">Continuar</button></div>`;
  d.showModal(); d.scrollTop = 0; $('#t-festa').focus({preventScroll: true});
  mover(d.querySelector('.medalha'), {scale: .8, opacity: 0}, 420); desenhar(d.querySelector('.medalha circle'), 0, 900); desenhar(d.querySelector('.medalha path'), 0, 500);
  [...d.querySelectorAll('h1,.dentro>p,.fnums div,.fseq,.btn')].forEach((e, i) => mover(e, {opacity: 0, translate: '0 14px'}, 420, {delay: 220 + i*60}));
}
function festaTreino() {
  const S = slots(cur), w = Store.day(cur).w, n = S.filter(s => nOk(s, cur)).length, q = count(cur)[0], m = w.min || (w.ini && w.fim && !w.depois ? Math.max(1, Math.round((w.fim - w.ini)/60000)) : 0), sem = semanas(), f = MINSEM - treinosSem(today());
  festa({t: 'Parabéns!', p: `${W[wkey(cur)].n} concluído.`, nums: [[n, n === 1 ? 'exercício' : 'exercícios'], [q, q === 1 ? 'série' : 'séries'], [m || '—', m === 1 ? 'minuto' : 'minutos']],
    seq: sem ? `${sem} ${sem === 1 ? 'semana seguida' : 'semanas seguidas'}` : 'Sequência começando', txt: f <= 0 ? 'Esta semana já conta.' : `${f === 1 ? 'Falta 1 treino' : `Faltam ${f} treinos`} para esta semana contar.`});
}
// Rotina: sequência com meta e histórico da semana.
function cartaoAl() { const n = seqAl(), m = metaSeq();
  return `<div class="card"><div class="tit"><h3>Alongamento</h3><span class="seqn ${n ? '' : 'fria'}">${FOGO}${n}</span></div><p class="mut" style="margin-top:4px">${n >= m ? `Meta de ${m} dias batida. Escolha a próxima.` : n ? nDiasSeq(n) : 'Alongue hoje para começar a sequência.'}</p>${bolas(n, m)}
    <p id="r-meta">Meta de dias seguidos</p><div class="seg quatro" role="group" aria-labelledby="r-meta">${METAS.map(x => `<button id="meta-${x}" data-a="metaseq" data-v="${x}" aria-pressed="${x === m}">${x}</button>`).join('')}</div><a class="btn wide" style="margin-top:14px;text-decoration:none" href="#alongar">Alongar</a></div>`; }
function cartaoHist() { const D = week(cur), L = D.filter(d => d <= today());
  return `<div class="card all" id="hist"><div class="tit"><h3>Histórico</h3><div class="setas"><button class="ib" id="h-antes" data-a="sem" data-v="-7" aria-label="Semana anterior">${I.l}</button><button class="ib" id="h-depois" data-a="sem" data-v="7" aria-label="Próxima semana" ${D[6] >= today() ? 'disabled' : ''}>${I.r}</button></div></div><small>${fmt(D[0], {day:'numeric', month:'short'})} a ${fmt(D[6], {day:'numeric', month:'short'})}</small>
    ${L.length ? `<table><thead><tr><th>Dia</th><th>Alongou</th><th>Passos</th><th>Treino</th></tr></thead><tbody>${L.map(d => { const s = alDia(d), p = val(Store.day(d).passos), k = wkey(d); return `<tr><th scope="row">${cap(fmt(d, {weekday:'short'}).replace('.', ''))} ${dt(d).getDate()}</th><td>${alongou(d) ? `<b>${emMin(s)} min</b>` : '—'}</td><td>${p ? `<b class="${p >= Store.cfg.passos ? 'bateu' : ''}">${num(p, 0)}</b>` : '—'}</td><td>${k && isDone(d) ? `<b>${W[k].n}</b>` : '—'}</td></tr>`; }).join('')}</tbody></table>` : '<p class="empty">Esta semana ainda não começou.</p>'}</div>`; }

/* ---------- tela Progresso ---------- */
const avg = a => a.length ? a.reduce((x,y) => x+y, 0)/a.length : null;
function resumo() {
  const D = week(cur), get = f => D.map(f).filter(x => x !== null && x !== undefined);
  return {D, tr: D.filter(d => wkey(d) && isDone(d)).length, sono: avg(get(sleepH)), dor: avg(get(d => Store.day(d).w?.dor ?? Store.day(d).dorAc)), passos: avg(get(d => val(Store.day(d).passos))), km: get(d => val(Store.day(d).km)).reduce((x, y) => x + y, 0), hab: D.reduce((n,d) => n + HN.filter(k => Store.day(d).h?.[k]).length, 0)};
}
function pesos() { return Object.keys(Store.days).sort().map(d => [d, val(Store.days[d].peso)]).filter(x => x[1]); }
function line(id, pts, u) {
  const el = $(id); if (!el) return; const w = el.clientWidth || 300, h = 170, ys = pts.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), sp = hi-lo || 1;
  const X = i => pts.length < 2 ? w/2 : 28 + i*(w-56)/(pts.length-1), Y = v => 34 + (1-(v-lo)/sp)*(h-76);
  el.setAttribute('viewBox', `0 0 ${w} ${h}`); const t = (x,y,s) => `<text x="${x}" y="${y}" text-anchor="middle" fill="currentColor" stroke="none" font-size="13">${s}</text>`;
  el.innerHTML = `<path class="linha" pathLength="1" d="M${pts.map((p,i) => X(i)+' '+Y(p[1])).join('L')}" stroke="var(--acc)" stroke-width="2.5"/>` + pts.map((p,i) => `<circle cx="${X(i)}" cy="${Y(p[1])}" r="4" fill="var(--acc)" stroke="none"/>` + (i===0||i===pts.length-1 ? t(X(i),Y(p[1])-12,num(p[1])+(u||'')) + t(X(i),h-8,fmt(p[0],{day:'numeric',month:'numeric'})) : '')).join('');
}
function vSeq() { const n = semanas(), t = treinosSem(today()), f = MINSEM - t;
  return `<div class="card all brilho sequencia" style="--p:${n ? 1 : 0}"><div><h3>${n ? `${n} ${n === 1 ? 'semana seguida' : 'semanas seguidas'}` : 'Comece sua sequência'}</h3><p class="mut">${f <= 0 ? 'Esta semana já conta.' : `${f === 1 ? 'Falta 1 treino' : `Faltam ${f} treinos`} para esta semana contar.`}</p></div><div class="chama ${n ? '' : 'fria'}">${FOGO}<b>${n}</b></div></div>`; }
function vProg() {
  const r = resumo(), c = Store.cfg, P = pesos(), at = P.length ? P[P.length-1] : null, metas = c.pesoIni && c.pesoMeta, pr = at && metas && c.pesoMeta !== c.pesoIni ? Math.max(0, Math.min(1, (at[1]-c.pesoIni)/(c.pesoMeta-c.pesoIni))) : 0;
  const feitos = [...new Set(Object.values(Store.days).flatMap(d => Object.values(d.w?.ex || {}).filter(e => e.sets?.some(s => s?.ok && val(s.kg))).map(e => e.id)))].filter(id => E[id]);
  if (!feitos.includes(chartEx)) chartEx = feitos[0] || '';
  const g = {}; r.D.forEach(d => slots(d).forEach(s => { const n = nOk(s,d); if (n) { const m = E[exOf(s,d)].g; g[m] = (g[m]||0) + n; } })); const G = Object.entries(g).sort((a,b) => b[1]-a[1]), mx = G[0]?.[1] || 1;
  const pd = r.D.map(d => val(Store.day(d).passos) || 0), pm = Math.max(c.passos, ...pd), kk = n => n >= 1000 ? num(n/1000, 1) + 'k' : num(n, 0);
  const dorD = r.D.map(d => Store.day(d).w?.dor ?? Store.day(d).dorAc);
  $('#v-progresso').innerHTML = `<header class="top"><h1>Progresso</h1>${irPerfil()}</header>
  <div class="periodo"><h3>${fmt(r.D[0],{day:'numeric',month:'short'})} a ${fmt(r.D[6],{day:'numeric',month:'short'})}</h3><div class="setas"><button class="ib" data-a="sem" data-v="-7" aria-label="Semana anterior">${I.l}</button><button class="ib" data-a="sem" data-v="7" aria-label="Próxima semana">${I.r}</button></div></div>
  <div class="cols">${vSeq()}<div class="card all"><div class="kpi">${[['Treinos',r.tr,'de ' + meta4(r.D[6])],['Sono médio',r.sono===null?'—':num(r.sono),'h'],['Dor lombar',r.dor===null?'—':num(r.dor),'de 10'],['Hábitos',r.hab,'de ' + HN.length*7]].map(k => `<div><small>${k[0]}</small><div class="big">${k[1]} <small class="mut">${k[2]}</small></div></div>`).join('')}</div><button class="btn wide" style="margin-top:20px" data-a="copiar">Copiar check-in da semana</button></div>
  <div class="card"><h3>Peso</h3>${at?`<p class="big" style="margin-top:12px">${num(at[1])} <small>kg</small></p><small>Atualizado em ${fmt(at[0],{day:'numeric',month:'long'})}</small>${metas?`<div class="track"><i style="width:${pr*100}%"></i></div><div class="two"><small>Início ${num(c.pesoIni)} kg</small><small style="text-align:right">Meta ${num(c.pesoMeta)} kg</small></div>`:''}${P.length>1?'<svg id="g-peso" width="100%" height="170" role="img" aria-label="Evolução do peso"></svg>':''}`:'<p class="empty">Registre o peso na aba Rotina para ver a evolução.</p>'}</div>
  <div class="card"><h3>Passos e caminhada</h3>${pd.some(Boolean) || r.km ? `<div class="two" style="margin-top:12px"><div><div class="big">${r.passos === null ? '—' : num(r.passos, 0)}</div><small>passos por dia</small></div><div><div class="big">${num(r.km)} <small>km</small></div><small>na semana</small></div></div><div class="bars passos" style="--m:${c.passos/pm}">${pd.map((n, i) => `<div>${n ? kk(n) : ''}${n ? `<i class="${n >= c.passos ? '' : 'meio'}" style="height:${n/pm*90}px"></i>` : ''}<span>${fmt(r.D[i], {weekday:'narrow'})}</span></div>`).join('')}</div>` : '<p class="empty">Digite os passos ou os km na aba Rotina.</p>'}</div>
  <div class="card"><h3>Carga por exercício</h3>${chartEx?`<select id="qual" data-c="chart" aria-label="Exercício" style="margin-top:12px">${feitos.map(i => `<option value="${i}" ${i===chartEx?'selected':''}>${E[i].n}</option>`).join('')}</select><svg id="g-carga" width="100%" height="170" role="img" aria-label="Maior carga por treino"></svg><small>Maior carga de cada treino</small>`:'<p class="empty">Marque uma série com a carga usada. O gráfico aparece a partir daí.</p>'}</div>
  <div class="card"><h3>Séries por músculo na semana</h3><div style="margin-top:12px">${G.map(([m,n]) => `<div class="hb"><span>${m}</span><div><div class="track" style="width:calc((100% - 40px)*${n/mx})"><i style="width:100%"></i></div><b>${n}</b></div></div>`).join('') || '<p class="empty">As séries marcadas nesta semana aparecem aqui, separadas por músculo.</p>'}</div></div>
  <div class="card"><h3>Dor lombar na semana</h3>${dorD.some(x => x !== undefined)?`<div class="bars">${r.D.map((d,i) => `<div>${dorD[i] ?? ''}${dorD[i]===undefined?'':`<i style="height:${dorD[i]*7}px"></i>`}<span>${fmt(d,{weekday:'narrow'})}</span></div>`).join('')}</div>`:'<p class="empty">Dê uma nota de 0 a 10 ao fechar o treino ou ao acordar.</p>'}</div></div>`;
  draw();
}
const draw = () => { if (tab !== 'progresso') return; const P = pesos(); if (P.length > 1) line('#g-peso', P.slice(-12), ' kg'); if (chartEx) line('#g-carga', hist(chartEx).map(h => [h.d, Math.max(...h.s.map(s => val(s.kg) ?? 0))]).filter(x => x[1]).slice(-12), ' kg'); };

/* ---------- tela Plano ---------- */
// Cada dica: [categoria, destaque, título, texto]
const DICAS = [
  ['Carga e repetições', 'Quanto fazer em cada exercício', [
    ['Volume', '2 séries', 'Duas séries por exercício', 'A elevação pélvica é a exceção e tem 3.'],
    ['Upper', '5 a 9 reps', 'Menos repetições em cima', 'Remada e upper back ficam entre 8 e 12.'],
    ['Lower', '8 a 12 reps', 'Seis semanas para acostumar', 'Depois, 6 a 10 repetições nos exercícios principais.'],
    ['Progressão', 'Topo da faixa', 'Hora de subir a carga', 'Fechou todas as séries no topo com técnica limpa? Suba a menor carga disponível.']]],
  ['Esforço e descanso', 'Até onde ir e quanto esperar', [
    ['Upper', '1 a 2 antes', 'Pare perto da falha', 'Termine quando ainda der para fazer 1 ou 2 repetições.'],
    ['Lower', '2 a 3 antes', 'Guarde mais fôlego', 'Nas pernas, pare 2 a 3 repetições antes da falha.'],
    ['Aquecimento', '1 série leve', 'Aqueça antes dos principais', 'Faça uma série leve antes de cada exercício principal. Ela não conta.'],
    ['Pausa', '1 a 2 min', 'Descanse conforme o exercício', 'Cerca de 2 min nos grandes e de 1 a 1,5 min nos menores.']]],
  ['Quando aumentar o volume', 'Sem pressa para fazer mais', [
    ['Prazo', '3 a 4 semanas', 'Espere antes de mudar', 'Dê esse tempo ao plano atual antes de aumentar.'],
    ['Sinal', '3 séries', 'Só com boa recuperação', 'Suba para 3 séries se estiver recuperando bem e a carga tiver parado de subir.'],
    ['Ordem', 'Costas', 'Comece pelas puxadas', 'Aumente primeiro as puxadas e as remadas.']]],
  ['Semana de prazo apertado', 'O mínimo que mantém o ritmo', [
    ['Treinos', '2 na semana', 'Dois valem mais que nenhum', 'Faça um upper e um lower.'],
    ['Tempo', 'Versão curta', 'Encurte o treino', 'Use o botão “Versão curta” na tela de treino.'],
    ['Trabalho', 'Em pé', 'Mantenha as pausas', 'Continue levantando durante o expediente.']]]];
const FORA = ['Fora da academia', 'Sono e alimentação', [
    ['Sono', '23h', 'Desligue mais cedo', 'Às 23h nas semanas 1 e 2. Depois, às 22h30.'],
    ['Sono', 'Até as 14h', 'Último café do dia', 'Depois desse horário, evite café.'],
    ['Sono', '7h30', 'Meta por noite', 'Cerca de 7 horas e meia de sono.'],
    ['Alimentação', 'Manhã e lanche', 'Distribua a proteína', 'Inclua no café da manhã e no lanche, não só no almoço e no jantar.'],
    ['Alimentação', '1,6 g por kg', 'Proteína por dia', 'É uma referência comum para ganhar massa. Confirme com um nutricionista.'],
    ['Alimentação', '+1 e +1', 'Uma fruta e um legume', 'Acrescente os dois à sua rotina de cada dia.']]];
const dicas = ([t, sub, l]) => `<section class="dicas"><header><div><h2>${t}</h2><small>${sub}</small></div><div class="setas"><button class="ib" data-a="carr" data-v="-1" aria-label="Voltar em ${t}">${I.l}</button><button class="ib" data-a="carr" data-v="1" aria-label="Avançar em ${t}">${I.r}</button></div></header><div class="carr" tabindex="0" role="group" aria-label="${t}">${l.map(c => `<article class="card dica"><div><span>${c[0]}</span><span>${c[1]}</span></div><h3>${c[2]}</h3><p>${c[3]}</p></article>`).join('')}</div></section>`;
const setas = c => { c.parentElement.querySelector('.setas').hidden = c.scrollWidth <= c.clientWidth + 4; const [a, b] = c.parentElement.querySelectorAll('.setas .ib'); a.disabled = c.scrollLeft < 4; b.disabled = c.scrollLeft + c.clientWidth > c.scrollWidth - 4; };
const DIAS = ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'];
const volta = (para, t, small = '') => `<header class="top sub"><a class="ib" href="#${para}" aria-label="Voltar">${I.l}</a><div>${small ? `<small>${small}</small>` : ''}<h1>${t}</h1></div></header>`;
const bloco = (href, img, t, s = '', cls = '') => `<a class="wk ${cls}" href="#plano/${href}"><img src="${img}" alt=""><b>${t}</b>${s ? `<span>${s}</span>` : ''}</a>`;
// Endereços: #plano, #plano/modelos, #plano/ul4, #plano/fb3/f1, #plano/praticas, #plano/exercicios, #plano/evite. O botão voltar do celular funciona.
// Sua semana: o treino de cada dia, sem passar pela tela inicial. Dia concluído não troca aqui.
let semP = 0;
const semanaPlano = () => `<div class="tit semt"><h2>Sua semana</h2><div class="seg" role="group" aria-label="Semana">${['Esta', 'Próxima'].map((n, i) => `<button id="sp-${i}" data-a="semplano" data-v="${i}" aria-pressed="${semP === i}">${n}</button>`).join('')}</div></div>
  <div class="card rows">${week(add(today(), semP*7)).map(d => { const k = wkey(d), nome = `<span>${cap(fmt(d, {weekday:'long'}))}<small>${d === today() ? 'Hoje' : fmt(d, {day:'numeric', month:'long'})}</small></span>`; return `<div class="diat">${nome}${k && isDone(d) ? `<b class="feitod">${I.ok}${W[k].n}</b>` : `<select id="td-${d}" data-c="treino" data-d="${d}" aria-label="Treino de ${fmt(d, {weekday:'long', day:'numeric', month:'long'})}"><option value="">Descanso</option>${Object.values(MODELOS).map(m => `<optgroup label="${m.n}">${Object.values(m.a).map(x => `<option value="${x}" ${x === k ? 'selected' : ''}>${W[x].n}</option>`).join('')}</optgroup>`).join('')}</select>`}</div>`; }).join('')}</div>`;
function vPlano() {
  const [p, q] = sub, at = modeloDe(today()), v = $('#v-plano'), sem = prog(today());
  if (MODELOS[p]) {
    const m = MODELOS[p], tem = Object.values(m.a).includes(q);
    if (tem) { v.innerHTML = volta('plano/' + p, W[q].n, m.n) + `<div class="card rows">${W[q].s.map(s => `<div class="ex"><button data-a="info" data-v="${s[4][0]}"><img src="${pic(s[4][0], 2)}" alt=""><span><h3>${E[s[4][0]].n}</h3><small class="sob">${parte(s[4][0])}${s[1]} × ${reps(s, today())}</small></span></button></div>`).join('')}</div>`; return; }
    v.innerHTML = volta(p === at ? 'plano' : 'plano/modelos', m.n, `${m.v}x por semana`) + (p === at ? `<div class="card" style="margin-bottom:16px"><div class="two"><span>Semana ${sem}</span><span class="mut" style="text-align:right">${sem <= 6 ? 'de 6' : ''}</span></div><div class="track" style="margin-bottom:0"><i style="width:${Math.min(100, sem/6*100)}%"></i></div></div>` : `<p class="mut" style="margin-bottom:16px">${m.d || ''}</p>`)
      + `<div class="cols">${Object.entries(m.a).map(([d, k]) => { const c = `<img src="${heroi(k)}" alt=""><small style="color:inherit">${DIAS[d]}</small><b>${W[k].n}</b><span>${W[k].t}</span>`; return p === at ? `<button class="wk" data-a="verw" data-v="${k}">${c}</button>` : `<a class="wk" href="#plano/${p}/${k}">${c}</a>`; }).join('')}</div>
      ${p === at ? '' : `<button class="btn pri wide" id="b-modelo" style="margin-top:20px" data-a="modelo" data-v="${p}">Usar este plano</button><p class="mut" style="margin-top:10px;text-align:center"><small>Vale a partir de hoje. Seus registros continuam.</small></p>`}`;
    return; }
  if (p === 'modelos') { v.innerHTML = volta('plano', 'Outros modelos') + `<div class="cols">${Object.keys(MODELOS).filter(k => k !== at).map(k => bloco(k, heroi(MODELOS[k].h), MODELOS[k].n, `${MODELOS[k].v}x por semana`)).join('')}</div>`; return; }
  if (p === 'praticas') { v.innerHTML = volta('plano', 'Boas práticas') + DICAS.map(dicas).join('') + dicas(FORA) + '<p class="foot">Este material organiza o treino e não substitui médico, fisioterapeuta ou educador físico. Estrutura baseada no vídeo “How to build the perfect upper lower”, de Samuel Meller.</p>'; $$('.carr').forEach(setas); return; }
  if (p === 'evite') { v.innerHTML = volta('plano', 'Evite por enquanto') + `<div class="card"><p style="margin-bottom:16px">Nestes, a lombar segura a carga. Reavalie em 2 a 3 meses com um fisioterapeuta.</p><div class="no">${AVOID.map(a => `<div><img src="img/${a[0]}-1.webp" alt=""><span>${a[1]}</span></div>`).join('')}</div></div>`; return; }
  if (p === 'exercicios') { v.innerHTML = volta('plano', 'Exercícios') + `<div class="scroll" style="margin-bottom:14px">${['Todos', ...grupos()].map(g => `<button class="chip" data-a="grupo" data-v="${g}" aria-pressed="${g===libG}">${g}</button>`).join('')}</div>
    <div class="alts">${Object.keys(E).filter(i => libG==='Todos' || E[i].g===libG).map(i => `<button data-a="info" data-v="${i}"><img loading="lazy" src="${pic(i,2)}" alt=""><span>${E[i].n}<br>${parte(i)}</span></button>`).join('')}</div><p class="foot">Fotos de domínio público do Free Exercise DB; bird dog e Bayesian curl são ilustrações.</p>`; return; }
  v.innerHTML = `<header class="top"><h1>Plano</h1>${irPerfil()}</header>${bloco(at, heroi(MODELOS[at].h), nomeModelo(at), `Semana ${sem}`, 'atual')}
  ${semanaPlano()}<h2>Modelos e exercícios</h2><div class="blocos">${bloco('modelos', 'img/hero-l2.webp', 'Outros modelos')}${bloco('praticas', 'img/hero-off.webp', 'Boas práticas')}${bloco('exercicios', pic('puxada', 2), 'Exercícios', `${Object.keys(E).length} opções`)}${bloco('evite', `img/${AVOID[0][0]}-1.webp`, 'Evite por enquanto')}</div>`;
}

/* ---------- tela Perfil ---------- */
const TEMA = 'plano-treino-tema', CORES = {light:'#f7f4ed', dark:'#141414'};
const tema = () => { try { return localStorage.getItem(TEMA) || ''; } catch { return ''; } };
// O navegador pinta a barra do sistema com estas metas; no automático cada uma segue o tema do aparelho.
function pintarBarra() { const t = tema(); $$('meta[name=theme-color]').forEach(m => m.content = tab === 'hoje' || (tab === 'alongar' && (!sub[0] || sub[0] === 'manha')) ? CORES.dark : CORES[t || (m.media.includes('dark') ? 'dark' : 'light')]); }
// Cada campo: [chave, rótulo, unidade, mínimo, máximo, aceita vazio]
const CAMPOS = {
  corpo: [['pesoIni','Peso inicial','kg',30,300,1],['pesoMeta','Meta de peso','kg',30,300,1]],
  metas: [['passos','Passos por dia','',500,100000],['sono','Sono por noite','horas',3,14]]};
const campo = ([k, t, u]) => `<div class="campo"><label for="c-${k}">${t}${u ? `<small>em ${u}</small>` : ""}</label><input id="c-${k}" data-c="cfg" data-n="${k}" inputmode="${k === 'passos' ? 'numeric' : 'decimal'}" autocomplete="off" aria-describedby="m-${k}" value="${Store.cfg[k] == null ? '' : num(Store.cfg[k]).replace(/\./g,'')}"><output id="m-${k}"></output></div>`;
const quem = () => `<span class="ava" aria-hidden="true">${avatar()}</span><div><h2>${esc((Store.cfg.nome || '').trim()) || 'Como você se chama?'}</h2><small>${nomeModelo(modeloDe(today()))}</small></div>`;
function vPerfil() {
  const c = Store.cfg, dias = Object.keys(Store.days), at = pesos().pop(), t = tema();
  const treinos = dias.filter(d => d >= c.inicio && wkey(d) && isDone(d)).length;
  const series = dias.reduce((n, d) => n + Object.values(Store.days[d].w?.ex || {}).reduce((m, e) => m + (e.sets || []).filter(s => s?.ok).length, 0), 0);
  $('#v-perfil').innerHTML = `<header class="top"><h1>Perfil</h1></header>
  <div class="quem" id="quem">${quem()}</div>
  <dl class="nume">${[[treinos, treinos === 1 ? 'treino' : 'treinos'], [series, series === 1 ? 'série' : 'séries'], [prog(today()) + 'ª', 'semana']].map(x => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('')}</dl>
  <div class="cols">
  <div class="card"><h3>Sobre você</h3><div class="rows" style="padding:0;margin-top:8px"><div class="campo"><label for="c-nome">Nome</label><input id="c-nome" data-c="cfg" data-n="nome" autocomplete="given-name" maxlength="40" aria-describedby="m-nome" value="${esc(c.nome)}" placeholder="Seu nome"><output id="m-nome"></output></div>
   <div class="campo"><span>Peso atual<small style="display:block">${at ? `${num(at[1])} kg em ${fmt(at[0],{day:'numeric',month:'short'})}` : 'Nenhum registro ainda'}</small></span><a href="#rotina" data-a="pesar">Registrar</a></div>${CAMPOS.corpo.map(campo).join('')}</div></div>
  <div class="card"><h3>Metas</h3><div class="rows" style="padding:0;margin-top:8px">${CAMPOS.metas.map(campo).join('')}<div class="campo"><label for="c-inicio">Início do plano<small>define a semana e a fase</small></label><input id="c-inicio" data-c="cfg" data-n="inicio" type="date" aria-describedby="m-inicio" value="${esc(c.inicio)}"><output id="m-inicio"></output></div></div></div>
  <div class="card all"><h3>Preferências</h3><p style="margin-top:16px" id="r-tema">Aparência</p><div class="seg" role="group" aria-labelledby="r-tema">${[['','Auto'],['light','Clara'],['dark','Escura']].map(([v,n]) => `<button id="tema-${v}" data-a="tema" data-v="${v}" aria-pressed="${v===t}">${n}</button>`).join('')}</div>
   <button class="chk" id="aviso-descanso" data-a="aviso" role="checkbox" aria-checked="${Alerta.ligado}"><span>Apito no fim do tempo</span><span class="tick" aria-checked="${Alerta.ligado}">${I.ok}</span></button></div>
  ${Nuvem.existe ? `<div class="card all" id="conta">${vConta()}</div>` : ''}<div class="card all" id="copia">${vCopia()}</div></div><p class="foot" id="versao">${versao ? `Versão ${versao}` : ''}</p>`;
}
let erroConta = '';
const hora = ms => { const d = new Date(ms); return iso(d) === today() ? `hoje às ${pad(d.getHours())}:${pad(d.getMinutes())}` : `em ${fmt(iso(d), {day:'numeric', month:'short'})}`; };
function vConta() {
  if (!Nuvem.email) return `<h3 id="t-conta" tabindex="-1">Sua conta</h3><p class="mut">Entre para ver os mesmos treinos em qualquer aparelho ou navegador. O que já está aqui sobe junto.</p>
    <form id="f-conta" class="fin" style="margin-top:16px"><label class="fld">E-mail<input id="n-email" type="email" autocomplete="username" autocapitalize="none" required></label><label class="fld">Senha<input id="n-senha" type="password" autocomplete="current-password" required aria-describedby="m-conta"></label><button class="btn pri wide">Entrar</button></form><output id="m-conta" class="erro">${esc(erroConta || (Nuvem.situacao === 'sessao' ? 'Seu acesso venceu. Entre de novo; nada foi perdido.' : ''))}</output>`;
  const n = Nuvem.faltam, s = Nuvem.situacao, q = Nuvem.quando, resta = n ? `${n === 1 ? '1 item espera' : `${n} itens esperam`} para subir.` : '';
  const t = s === 'indo' ? 'Sincronizando…' : s === 'rede' ? `Sem conexão com a conta. Está tudo salvo neste aparelho. ${resta}` : s === 'cheio' ? 'A memória do aparelho está cheia. Libere espaço para sincronizar.' : s && s !== 'ok' ? `Não consegui sincronizar. Está tudo salvo neste aparelho. ${resta}` : resta || (q ? `Tudo sincronizado ${hora(q)}.` : '');
  return `<h3 id="t-conta" tabindex="-1">Sua conta</h3><p style="overflow-wrap:anywhere">${esc(Nuvem.email)}</p><p class="${['', 'ok', 'indo', 'rede'].includes(s) ? 'mut' : 'erro'}" id="m-conta" role="status">${t}</p><div class="botoes"><button class="btn" id="b-sinc" data-a="sincronizar" ${s === 'indo' ? 'disabled' : ''}>Sincronizar agora</button><button class="btn" data-a="sair">Sair</button></div>`;
}
function pintarConta() { const c = $('#conta'); if (!c || (c.querySelector('form') && !Nuvem.email && !erroConta && Nuvem.situacao !== 'sessao')) return; const f = document.activeElement?.id; if (f === 'n-email' || f === 'n-senha') { if (!Nuvem.email) { $('#m-conta').textContent = erroConta; return; } } c.innerHTML = vConta(); if (f) document.getElementById(f)?.focus({preventScroll:true}); }
const FALHAS = {rede: 'Sem conexão com a conta agora. Tente de novo em instantes.', dono: 'Os registros deste aparelho são de outra conta. Entre com ela.', cheio: 'A memória do aparelho está cheia. Libere espaço e tente de novo.'};
const PORTA = document.documentElement.classList; if (!Nuvem.existe) PORTA.remove('porta');
function abrirApp() { PORTA.remove('porta'); wait = false; route(); entrar(); }
document.addEventListener('submit', async e => { const f = e.target, naPorta = f.id === 'f-entrada'; if (!naPorta && f.id !== 'f-conta') return; e.preventDefault(); const b = f.querySelector('button'), out = $(naPorta ? '#m-entrada' : '#m-conta'); erroConta = ''; out.textContent = ''; b.disabled = true; b.textContent = 'Entrando…';
  try { await Nuvem.entrar(f.querySelector('[type=email]').value.trim(), f.querySelector('[type=password]').value); if (naPorta) { f.reset(); document.activeElement?.blur(); return abrirApp(); } const c = $('#conta'); if (c) { c.innerHTML = vConta(); $('#t-conta').focus({preventScroll:true}); } if (tab === 'perfil') render(); }
  catch (x) { erroConta = FALHAS[x.tipo] || (x.status === 400 ? 'E-mail ou senha não conferem.' : 'Não consegui entrar. Tente de novo.'); $(naPorta ? '#m-entrada' : '#m-conta').textContent = erroConta; if (naPorta) erroConta = ''; b.disabled = false; b.textContent = 'Entrar'; } });
let copia = null, recado = null; // cópia lida à espera do sim; última mensagem do cartão
const nDias = n => n === 1 ? '1 dia registrado' : `${n} dias registrados`;
function vCopia() {
  const u = Copia.ultima, r = `<output id="m-copia" class="${recado?.erro ? 'erro' : ''}">${esc(recado?.t)}</output>`;
  if (copia) { const ds = Object.keys(copia.days), n = ds.filter(d => Store.days[d]).length;
    return `<h3 id="t-copia" tabindex="-1">Restaurar esta cópia?</h3><p>${copia.criado ? `Feita em ${fmt(copia.criado, {day:'numeric', month:'long', year:'numeric'})}, com ` : 'Tem '}${nDias(ds.length)}.</p>
    <p class="mut">${n ? `${n === 1 ? '1 dia que já está' : `${n} dias que já estão`} neste aparelho ${n === 1 ? 'será trocado' : 'serão trocados'} pela versão da cópia. Os outros dias continuam.` : 'Nada do que está neste aparelho será apagado.'} Nome, metas e início do plano passam a ser os da cópia.${copia.fora ? ` ${copia.fora === 1 ? '1 dia do arquivo está ilegível e ficará' : `${copia.fora} dias do arquivo estão ilegíveis e ficarão`} de fora.` : ''}</p>
    <div class="botoes"><button class="btn pri" data-a="restaurar">Restaurar</button><button class="btn" data-a="desistir">Cancelar</button></div>`; }
  return `<h3>Cópia de segurança</h3><p>${Nuvem.email ? 'Seus registros já estão na sua conta. O arquivo é uma segurança a mais.' : 'Seus registros ficam só neste aparelho. Guarde uma cópia fora dele de tempos em tempos.'}</p><p class="mut">${u ? `Última cópia em ${fmt(u, {day:'numeric', month:'long'})}` : 'Nenhuma cópia feita ainda'}</p>
    <div class="botoes">${Copia.envia ? '<button class="btn pri" data-a="enviar">Enviar cópia</button>' : ''}<button class="btn ${Copia.envia ? '' : 'pri'}" data-a="baixar">Baixar arquivo</button><button class="btn" data-a="escolher" id="b-escolher">Restaurar</button></div><input type="file" id="arq" aria-label="Arquivo da cópia" hidden>${r}`;
}
function pintarCopia(t, erro) { recado = t ? {t, erro} : null; const c = $('#copia'); if (!c) return; const era = !!c.querySelector('#t-copia'); c.innerHTML = vCopia(); if (!!copia !== era) { surgir([...c.children], '0 4px', 240, 30); (copia ? $('#t-copia') : $('#b-escolher')).focus({preventScroll:true}); c.scrollIntoView({block:'nearest'}); } }
async function lerCopia(f) {
  if (!f) return;
  let c = null; try { if (f.size < 2e7) c = Copia.ler(await f.text()); } catch {}
  copia = c; c ? pintarCopia() : pintarCopia('Este arquivo não é uma cópia do app. Escolha o que começa com “treino-copia”.', true);
}
function salvarCampo(el) {
  const k = el.dataset.n, out = $('#m-' + k), txt = el.value.trim(), f = Object.values(CAMPOS).flat().find(x => x[0] === k);
  let v = txt, erro = '';
  if (k === 'inicio') { if (!txt) erro = 'Escolha a data em que o plano começou.'; }
  else if (f) { v = !txt ? null : k === 'passos' ? val(txt.replace(/\D/g, '')) : val(txt);
    if (v === null ? txt || !f[5] : v < f[3] || v > f[4]) erro = `Use um número entre ${num(f[3])} e ${num(f[4])}.`; }
  if (!erro && !Store.ready) erro = 'Seus registros ainda estão carregando. Tente de novo em instantes.';
  el.setAttribute('aria-invalid', !!erro); out.className = erro ? 'erro' : ''; out.textContent = erro || 'Salvo'; mover(out, {opacity: 0, translate: '0 -4px'}, 200);
  if (erro) return;
  Store.setCfg({[k]: v}); if (k === 'nome') $('#quem').innerHTML = quem();
  setTimeout(() => { if (out.textContent === 'Salvo') out.textContent = ''; }, 2000);
}

/* ---------- eventos ---------- */
const V = {hoje:vHoje, alongar:vAlongar, rotina:vRotina, progresso:vProg, plano:vPlano, perfil:vPerfil};
let visto = {};
function render() { registrar(); const f = document.activeElement?.id, v = $('#v-' + tab), antes = visto.tab === tab && foto(v); V[tab]();
  if (antes && visto.cur !== cur) surgir(blocos(v).filter(e => !e.matches('.top,.week,.periodo')), `${cur > visto.cur ? 12 : -12}px 0`, 260, 30); else if (antes) comparar(v, antes);
  firmar(); visto = {tab, cur};
  if (ficha?.slot && $('#ficha').open) { if (slots(cur).some(s => s[0] === ficha.slot)) vSets(); else $('#ficha').close(); } if (f) document.getElementById(f)?.focus({preventScroll:true}); }
let rota = '';
function route() { copia = recado = editar = arruma = null; alAberto = ''; const [h, ...r] = location.hash.slice(1).split('/'), era = rota; tab = V[h] ? h : 'hoje'; sub = r; rota = [tab, ...r].join('/'); $$('.view').forEach(v => v.hidden = v.id !== 'v-'+tab); $$('nav a').forEach(a => a.hash === '#'+tab ? a.setAttribute('aria-current','page') : a.removeAttribute('aria-current')); render(); scrollTo(0,0); pintarBarra(); pintarSegue(); if (era !== rota) entrar(); }
const day = fn => Store.edit(cur, fn), wk = fn => day(v => { v.w ??= {}; v.w.key ??= wkey(cur); fn(v.w); });
const toEnd = () => { $('#ficha').close(); if (tab !== 'hoje') location.hash = 'hoje'; $('#fim')?.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); };
const A = {
  dia: v => { cur = v === 'hoje' ? today() : v; const era = editar || arruma; editar = arruma = null; render(); if (era || Store.day(cur).w?.done) scrollTo(0,0); }, sem: v => { cur = add(cur, +v); render(); },
  comecar() { if (cur === today() && !tarde(cur) && !Store.day(cur).w?.done) wk(w => w.ini ??= Date.now()); const s = slots(cur).find(s => nOk(s,cur) < s[1]); render(); if (s) openF({slot:s[0]}); },
  passo(v, b) { const c = b.closest('.medida'), o = M[c.dataset.m]; medir(c, o.ler() + v*o.passo); }, medir: (v, b) => medir(b.closest('.medida'), +v),
  abremed(_, b) { const a = b.closest('.medida').querySelector('.abre'), on = a.hidden; a.hidden = !on; b.setAttribute('aria-expanded', on); if (on) { ajustar($('#ficha')); mover(a, {opacity: 0, translate: '0 -6px'}, 240); } },
  segue() { const era = tab !== 'hoje'; cur = today(); const ir = () => { const s = slots(cur).find(s => nOk(s,cur) < s[1]); render(); s ? openF({slot:s[0]}) : toEnd(); }; if (era) { location.hash = 'hoje'; setTimeout(ir, 80); } else ir(); },
  abrir: v => openF({slot:v}), info: v => openF({id:v}), fechar: () => $('#ficha').close(), irfim: toEnd,
  ir(v) { const S = slots(cur), i = S.findIndex(s => s[0] === ficha.slot) + +v; if (S[i]) openF({slot:S[i][0]}, +v); },
  serie(v) { croPara(); const s = slots(cur).find(x => x[0] === ficha.slot), on = !setsOf(s,cur)[v].ok; mark(ficha.slot, +v, on); render(); if (on && Store.ready && !tarde(cur) && !Store.day(cur).w?.done) { const [a,b] = count(cur); a < b ? rest(pausaDe(s)) : stopRest(); } },
  tudo(v) { const s = slots(cur).find(x => x[0] === v), on = nOk(s,cur) < s[1]; for (let i = 0; i < s[1]; i++) if (!!setsOf(s,cur)[i].ok !== on) mark(v, i, on); render(); },
  varia(v) { varia = v; const s = slots(cur).find(x => x[0] === ficha.slot); $('#variacoes').innerHTML = vVaria(s, exOf(s, cur)); ['troca', 'soma'].forEach(x => $('#va-' + x).setAttribute('aria-pressed', x === v)); $('#b-outro').textContent = `${v === 'soma' ? 'Adicionar' : 'Trocar por'} outro exercício`; surgir([...$('#variacoes').children], '0 4px', 240, 30); },
  somar(v) { ficha = {pick:'mais'}; A.pegar(v); },
  sempre(v) { const depois = add(cur > today() ? cur : today(), 1); setMod(wkey(cur), m => { m.mais ??= {}; m.mais['m' + (Math.max(0, ...Object.keys(m.mais).map(x => +x.slice(1))) + 1)] = {id: v, desde: depois}; }); const y = $('#ficha').scrollTop; vFicha(); render(); $('#ficha').scrollTop = y; },
  trocar(v) { { const ja = slots(cur).find(s => s[0] !== ficha.slot && exOf(s, cur) === v); if (ja) return openF({slot:ja[0]}); } slotEdit(ficha.slot, e => { if (e.id !== v) { e.old = {...e.old, [e.id]: e.sets}; e.id = v; e.sets = e.old[v] || e.sets.map(() => ({})); } }); const y = $('#ficha').scrollTop; vFicha(); render(); $('#ficha').scrollTop = y > 300 ? 0 : y; surgir([...$('#ficha-in').children].slice(1, 3), '0 4px', 240, 30); },
  ampliar: (_, b) => { b.setAttribute('aria-expanded', b.getAttribute('aria-expanded') !== 'true'); [...b.children].forEach((e, i) => mover(e, {opacity: .4, scale: .98}, 260, {delay: i*40})); },
  descanso: v => rest(+v), maisr: v => addRest(+v), pular: stopRest,
  aviso() { Alerta.alternar(); render(); },
  tema(v) { try { v ? localStorage.setItem(TEMA, v) : localStorage.removeItem(TEMA); } catch {} const troca = () => { if (v) document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme; pintarBarra(); render(); }; document.startViewTransition && !calmo.matches ? document.startViewTransition(troca) : troca(); },
  pesar() { cur = today(); setTimeout(() => $('#peso')?.focus(), 50); },
  baixar() { Copia.baixar(); pintarCopia('Arquivo gerado. Procure na pasta Downloads.'); },
  async enviar() { try { await Copia.enviar(); pintarCopia('Cópia enviada.'); } catch (e) { if (e.name !== 'AbortError') pintarCopia('Não foi possível enviar. Use “Baixar arquivo”.', true); } },
  escolher() { $('#arq').click(); }, desistir() { copia = null; pintarCopia(); },
  restaurar() { const n = Object.keys(copia.days).length, ok = Store.juntar(copia.days, copia.cfg); copia = null; recado = ok ? {t: `Pronto: ${nDias(n)} de volta.`} : {t: 'A cópia não coube na memória do aparelho. Libere espaço e tente de novo.', erro: true}; render(); $('#b-escolher').focus({preventScroll:true}); $('#copia').scrollIntoView({block:'nearest'}); },
  caminhar() { location.hash = 'rotina'; setTimeout(() => $('#cam')?.scrollIntoView({block:'center', behavior: calmo.matches ? 'auto' : 'smooth'}), 80); }, semplano(v) { semP = +v; render(); },
  atualizar() { location.reload(); }, semconta() { try { sessionStorage.setItem('plano-treino-sem-conta', '1'); } catch {} abrirApp(); }, sincronizar() { Nuvem.sincronizar(); }, async sair() { erroConta = ''; const p = Nuvem.sair(); render(); $('#t-conta')?.focus({preventScroll:true}); await p; },
  depois() { wk(w => { if (w.depois) delete w.depois; else w.depois = true; }); if (tarde(cur)) stopRest(); render(); },
  curto() { wk(w => w.curto = !w.curto); render(); }, bike() { wk(w => w.bike = !w.bike); render(); }, alerta() { wk(w => w.alerta = !w.alerta); render(); },
  dor(v) { wk(w => { if (w.dor === +v) delete w.dor; else w.dor = +v; }); render(); }, dorac(v) { day(x => { if (x.dorAc === +v) delete x.dorAc; else x.dorAc = +v; }); render(); },
  concluir() { const novo = !Store.day(cur).w?.done; wk(w => { w.done = true; if (novo && w.ini && !w.depois) w.fim = Date.now(); }); editar = null; stopRest(); render(); scrollTo(0,0); entrar(); if (novo) festaTreino(); },
  reabrir() { wk(w => { delete w.done; delete w.fim; }); editar = null; render(); scrollTo(0,0); },
  editar() { editar = cur; render(); scrollTo(0,0); entrar(); },
  esf(v) { wk(w => { if (w.esf === +v) delete w.esf; else w.esf = +v; }); render(); },
  mais() { busca = ''; gPick = 'Todos'; openF({pick:'mais'}); }, outro() { const s = ficha.slot; busca = ''; gPick = E[exOf(slots(cur).find(x => x[0] === s), cur)].g; openF(varia === 'soma' ? {pick:'mais', de:s} : {pick:s}); }, voltarf() { openF({slot:ficha.de || ficha.pick}); },
  gpick(v) { gPick = v; $$('#ficha-in .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.v === v)); vLista(); },
  pegar(v) {
    const ja = slots(cur).find(s => exOf(s, cur) === v); if (ja) return openF({slot:ja[0]});
    if (ficha.pick !== 'mais') { ficha = {slot:ficha.pick}; A.trocar(v); $('#ficha').scrollTop = 0; return; }
    let sid; if (arruma && !soDia()) { const k = wkey(cur); setMod(k, m => { m.mais ??= {}; sid = 'm' + (Math.max(0, ...Object.keys(m.mais).map(x => +x.slice(1))) + 1); m.mais[sid] = {id: v, desde: cur}; }); $('#ficha').close(); render(); return; }
    wk(w => { w.mais ??= []; w.ex ??= {}; sid = 'x' + (Math.max(0, ...w.mais.map(x => +x.slice(1))) + 1); w.mais.push(sid); w.ex[sid] = {id:v, sets:[]}; }); render(); if (arruma) $('#ficha').close(); else openF({slot:sid}); },
  criar() { const n = $('#novo-n').value.trim().replace(/\s+/g, ' '), ja = Object.keys(E).find(i => semAcento(E[i].n) === semAcento(esc(n)));
    if (!n) { $('#m-novo').textContent = 'Dê um nome ao exercício.'; $('#novo-n').focus(); return; }
    if (ja) return A.pegar(ja);
    const id = 'meu_' + Date.now().toString(36); Store.setCfg({meus: {...Store.cfg.meus, [id]: {n, g: $('#novo-g').value}}}); registrar(); A.pegar(id); },
  tirar() { const s = ficha.slot; $('#ficha').close(); wk(w => { w.mais = w.mais.filter(x => x !== s); delete w.ex[s]; }); render(); },
  ordem() { arruma = arruma ? null : {esc: 'sempre', pego: ''}; render(); const l = $(arruma ? '#b-pronto' : '#b-ordem'); l?.focus({preventScroll:true}); if (arruma) surgir([$('#arruma')], '0 6px', 260); },
  escopo(v) { arruma.esc = v; render(); }, pego(v) { if (Date.now() - soltou < 350) return; arruma.pego = arruma.pego === v ? '' : v; render(); },
  mover(v) { const S = slots(cur); let l = S.map(s => s[0]); const i = l.indexOf(arruma.pego), j = i + +v; if (i < 0 || !podeIr(S, i, j)) return; l = levar(l, arruma.pego, j); const y = $(`.mv[data-s="${arruma.pego}"]`).getBoundingClientRect().top; porOrdem(l); render(); const r = $(`.mv[data-s="${arruma.pego}"]`), dy = y - r.getBoundingClientRect().top; mover(r, {translate: `0 ${dy}px`}, 220); if (!document.activeElement || document.activeElement === document.body) $('#g-' + arruma.pego).focus({preventScroll:true}); },
  fora(v) { if (extra(v)) wk(w => { w.mais = w.mais.filter(x => x !== v); delete w.ex?.[v]; }); else if (soDia()) wk(w => { w.fora ??= {}; w.fora[v] = true; }); else setMod(wkey(cur), m => { m.fora = {...m.fora, [v]: cur}; delete m.volta?.[v]; }); render(); },
  volta(v) { if (Store.day(cur).w?.fora?.[v]) wk(w => { delete w.fora[v]; }); if (mod(wkey(cur)).fora?.[v] <= cur) setMod(wkey(cur), m => { if (m.fora[v] === cur) delete m.fora[v]; else m.volta = {...m.volta, [v]: cur}; }); render(); },
  padrao() { if (Store.day(cur).w?.ordem) wk(w => { delete w.ordem; }); if (!soDia()) setMod(wkey(cur), m => { delete m.ordem; }); render(); },
  modelo(v) { Store.setCfg({modelos: {...Store.cfg.modelos, [today()]: v}}); cur = today(); render(); scrollTo(0,0); entrar(); },
  cro(v) { const s = slots(cur).find(x => x[0] === ficha.slot);
    if (v === 'iniciar') { stopRest(); Alerta.preparar(); Alerta.tela(true); if (cur === today() && !tarde(cur) && !Store.day(cur).w?.done) wk(w => w.ini ??= Date.now()); cro = {slot: s[0], i: setsOf(s, cur).findIndex(x => !x.ok), lado: 1, lados: [], meta: range(s, cur)[1]}; croPrep(); clearInterval(croT); croT = setInterval(croPasso, 200); }
    else if (v === 'parar') return croPara();
    else if (v === 'pausar') { cro.acum = croSeg(); cro.fase = 'pausa'; }
    else if (v === 'seguir') { Alerta.preparar(); cro.t0 = Date.now(); cro.fase = 'corre'; }
    else { const t = Math.floor(croSeg()); if (t < 1) return; cro.lados.push(t); Alerta.preparar();
      if (doisLados(s) && cro.lado === 1) { cro.lado = 2; croPrep(); }
      else { const i = cro.i, r = Math.min(...cro.lados); croPara(); slotEdit(s[0], e => { e.sets[i].r = String(r); }); return A.serie(i); } }
    vCrono(); $('#crono .btn.pri, #crono .btn')?.focus({preventScroll:true}); },
  alabre(v) { alAberto = alAberto === v ? '' : v; render(); mover($('.aldet'), {opacity: 0, translate: '0 -6px'}, 240); }, algrupo(v) { alG = v; const x = $('#v-alongar .scroll').scrollLeft; render(); $('#v-alongar .scroll').scrollLeft = x; },
  altempo(v, b) { const id = b.dataset.id; Store.setCfg({along: {...Store.cfg.along, [id]: Math.max(15, Math.min(300, alSeg(id) + +v))}}); render(); },
  alpadrao() { const a = {...Store.cfg.along}; (ROT[sub[0]] || ROT.manha).l.forEach(id => a[id] = AL[id].s); Store.setCfg({along: a}); render(); },
  alcomecar: guiaAbre, gpausa() { guiaPausa(rodandoG()); }, ginfo() { guiaPainel('info'); }, gsair() { guiaPainel('sair'); }, gfecha() { guiaPainel(''); }, gfim() { guiaFim(); },
  gvai() { Alerta.preparar(); guiaSegue(false); }, gvolta() { Alerta.preparar(); const f = guia.fase === 'pausa' ? guia.era : guia.fase; guiaPasso(f === 'corre' && passoG().s*1000 - restaG() > 3000 ? guia.i : Math.max(0, guia.i - 1)); },
  metaseq(v) { Store.setCfg({metaSeq: +v}); render(); }, festaok() { $('#festa').close(); },
  hab(v) { day(x => { x.h ??= {}; x.h[v] = !x.h[v]; }); render(); },
  grupo(v) { libG = v; const x = $('#v-plano .scroll').scrollLeft; vPlano(); $('#v-plano .scroll').scrollLeft = x; },
  carr(v, b) { const c = b.closest('.dicas').querySelector('.carr'); c.scrollBy({left: v*(c.firstElementChild.offsetWidth + 12), behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'}); },
  verw(v) { const d = [...week(today()), ...week(add(today(), 7))].find(d => wkey(d) === v); if (d) cur = d; location.hash = 'hoje'; },
  async copiar(_, b) { const r = resumo(), n = (x, u, k) => x === null ? 'sem registro' : num(x,k)+u, P = pesos().pop(); const t = `Check-in ${fmt(r.D[0],{day:'numeric',month:'numeric'})} a ${fmt(r.D[6],{day:'numeric',month:'numeric'})}\nTreinos: ${r.tr} de ${meta4(r.D[6])}\nSono médio: ${n(r.sono,' h')}\nDor lombar média: ${n(r.dor,' de 10')}\nPassos por dia: ${n(r.passos,'',0)}\nCaminhada: ${num(r.km)} km\nPeso: ${P?num(P[1])+' kg':'sem registro'}\nAlongamento: ${r.D.filter(alongou).length} dias\nHábitos: ${r.hab} de ${HN.length*7}\n` + r.D.filter(d => Store.day(d).w?.nota).map(d => `${fmt(d,{weekday:'short'})}: ${Store.day(d).w.nota}`).join('\n'); try { await navigator.clipboard.writeText(t); b.textContent = 'Copiado'; } catch { b.textContent = 'Não foi possível copiar'; } }
};
const FREE = ['caminhar','semplano','ordem','abremed','segue','ampliar','varia','dia','sem','abrir','info','fechar','irfim','ir','descanso','maisr','pular','grupo','verw','copiar','aviso','carr','tema','pesar','escolher','desistir','gpick','voltarf','editar','atualizar','alabre','algrupo','festaok'];
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (!Store.ready && !FREE.includes(b.dataset.a)) return status('Carregando seus registros…'); A[b.dataset.a](b.dataset.v, b); });
document.addEventListener('input', e => { if (e.target.id === 'busca') { busca = e.target.value; vLista(); return; } const k = e.target.dataset.i, x = e.target.value.trim(); if (!k) return;
  if (k === 'kg' || k === 'r') { slotEdit(ficha.slot, v => v.sets[+e.target.dataset.n][k] = x); if (k === 'kg') { const n = $('#kg' + (+e.target.dataset.n+1)); if (n) n.placeholder = x; } }
  else if (k === 'min') { const n = /^\d+$/.test(x) ? +x : 0, ok = !x || (n >= 1 && n <= 600), out = $('#m-min'), r = $('#relogio');
    wk(w => { if (x && ok) w.min = n; else delete w.min; }); e.target.setAttribute('aria-invalid', !ok); out.className = ok ? '' : 'erro'; out.textContent = ok ? '' : 'Use um número entre 1 e 600.'; const t = clock(Store.day(cur).w); r.textContent = t || previsto(); chipsRegua($('#min').closest('.medida'), ok ? n : 0); }
  else if (k === 'nota') wk(w => w.nota = e.target.value); else if (k === 'in' || k === 'out') { day(v => { v.s ??= {}; v.s[k] = x; }); const s = sleepH(cur); if (s !== null) $('#hsono').firstChild.textContent = `${Math.floor(s)}h${pad(Math.round(s%1*60))} `; }
  else day(v => v[k] = k === 'passos' ? x.replace(/\D/g,'') : k === 'km' ? x.replace(/[^\d.,]/g,'') : x);
  if (k === 'passos' && tab === 'rotina') { const n = val(Store.day(cur).passos) || 0; $('#hpassos span').textContent = num(n, 0); $('#t-passos').style.width = Math.min(100, n/Store.cfg.passos*100) + '%'; } });
document.addEventListener('change', e => { const t = e.target, k = t.dataset.c; if (k === 'treino') { const d = t.dataset.d; Store.edit(d, v => { const w = v.w || {}, parte = f => Object.fromEntries(Object.entries(w.ex || {}).filter(([s]) => extra(s) === f)), old = {...w.old, [w.key ?? wkey(d)]: parte(false)}; v.w = {...w, key:t.value, old, ex: {...old[t.value], ...parte(true)}}; delete v.w.ordem; delete v.w.fora; }); arruma = null; render(); } if (k === 'chart') { chartEx = t.value; draw(); } if (k === 'cfg') salvarCampo(t); if (t.id === 'arq') lerCopia(t.files[0]); });
// Voltar do celular no alongamento: fecha o painel aberto ou pergunta antes de sair.
$('#guia').addEventListener('cancel', e => { e.preventDefault(); if (guia) guiaPainel(guia.painel ? '' : 'sair'); });
$('#guia').addEventListener('close', () => { if (guia) guiaFim(); });
$('#ficha').addEventListener('close', () => { croPara(); ficha = null; pintarSegue(); });
// Painel: arrastar para baixo, a partir do topo, fecha.
{ const d = $('#ficha'); let y0 = null, x0 = 0, y = 0, t0 = 0, puxa = false;
  d.addEventListener('touchstart', e => { y0 = innerWidth < 760 && e.touches.length === 1 && d.scrollTop <= 0 && !e.target.closest('input,select,textarea,.regua,.scroll,.timer') ? e.touches[0].clientY : null; x0 = e.touches[0].clientX; y = 0; puxa = false; t0 = e.timeStamp; }, {passive:true});
  d.addEventListener('touchmove', e => { if (y0 === null) return; y = e.touches[0].clientY - y0; if (!puxa) { if (Math.abs(e.touches[0].clientX - x0) > Math.abs(y) || y < 0) { y0 = null; return; } if (y < 8) return; puxa = true; }
    if (e.cancelable) e.preventDefault(); d.style.transition = 'none'; d.style.translate = `0 ${Math.max(0, y)}px`; }, {passive:false});
  const solta = e => { if (y0 === null || !puxa) { y0 = null; return; } y0 = null; const fecha = e.type === 'touchend' && (y > 120 || (y > 40 && y/(e.timeStamp - t0) > .6)); d.getBoundingClientRect(); d.style.transition = ''; if (fecha) d.close(); d.style.translate = ''; };
  d.addEventListener('touchend', solta); d.addEventListener('touchcancel', solta); }
// Editar treino: arrastar pela alça. Move os vizinhos, nunca a própria linha, para não perder o toque.
document.addEventListener('pointerdown', e => { const g = e.target.closest('.grip svg'); if (!g || e.button) return; leva = {row: g.closest('.mv'), y: e.clientY, id: e.pointerId, on: false}; });
document.addEventListener('pointermove', e => { if (!leva || e.pointerId !== leva.id) return; const r = leva.row; let dy = e.clientY - leva.y;
  if (!leva.on) { if (Math.abs(dy) < 6) return; leva.on = true; r.classList.add('leva'); try { r.querySelector('.grip').setPointerCapture(e.pointerId); } catch {} }
  const borda = e.clientY < 110 ? -10 : e.clientY > innerHeight - 130 ? 10 : 0; if (borda) { const y = scrollY; scrollBy({top: borda, behavior: 'instant'}); leva.y -= scrollY - y; dy = e.clientY - leva.y; }
  for (;;) { const n = r.nextElementSibling, p = r.previousElementSibling;
    if (n && dy > n.offsetHeight/2) { const h = n.offsetHeight; r.before(n); mover(n, {translate: `0 ${r.offsetHeight}px`}, 180); leva.y += h; dy -= h; }
    else if (p && dy < -p.offsetHeight/2) { const h = p.offsetHeight; r.after(p); mover(p, {translate: `0 ${-r.offsetHeight}px`}, 180); leva.y -= h; dy += h; } else break; }
  r.style.translate = `0 ${dy}px`; });
const largar = e => { if (!leva || e.pointerId !== leva.id) return; const {row, on} = leva; leva = null; if (!on) return; soltou = Date.now(); row.classList.remove('leva'); row.style.translate = '';
  if (e.type === 'pointerup') { arruma.pego = ''; const S = slots(cur), l = S.map(s => s[0]), sid = row.dataset.s, j = $$('.mv').findIndex(x => x.dataset.s === sid), i = l.indexOf(sid); if (j !== i && podeIr(S, i, j)) porOrdem(levar(l, sid, j)); } wait = false; render(); };
document.addEventListener('pointerup', largar); document.addEventListener('pointercancel', largar);
// Pílula para voltar ao treino em andamento, quando o botão principal não está à vista.
// Topo fixo: fica parado enquanto o painel sobe por cima. Se não couber na tela, rola só até os botões aparecerem.
function firmar() { const p = $(`#v-${tab} .palco`); if (p) p.style.setProperty('--fixo', Math.min(0, innerHeight + 28 - p.offsetHeight) + 'px'); }
addEventListener('resize', firmar);
const acoesVisiveis = () => { const a = $('#v-hoje .acts')?.getBoundingClientRect(), f = $('#v-hoje .folha')?.getBoundingClientRect(); return !!a && a.bottom > 0 && (!f || f.left > a.left || f.top > a.top + 24); };
function pintarSegue() { const el = $('#segue'), w = Store.day(today()).w, on = !!(w?.ini && !w.fim && !w.done && !w.depois && Date.now() - w.ini < 144e5) && resetAt <= Date.now() && !$('#ficha').open && $('#nova').hidden && (tab !== 'hoje' || cur !== today() || !acoesVisiveis());
  if (!on) return el.hidden || esconder(el);
  const s = slots(today()).find(s => nOk(s, today()) < s[1]), id = s && exOf(s, today()), ch = id || 'fim';
  if (el.dataset.k !== ch) { el.dataset.k = ch; el.innerHTML = `${id ? `<img src="${pic(id,2)}" alt="">` : FOGO}<span><small>${id ? 'Continuar' : 'Tudo feito'}</small><b>${id ? E[id].n : 'Fechar treino'}</b></span><time></time>`; }
  el.querySelector('time').textContent = clock(w); if (el.hidden || el.dataset.sai) mostrar(el); }
document.addEventListener('scroll', e => { if (e.target === document) pintarSegue(); else if (e.target.classList?.contains('regua')) rolarRegua(e.target); }, {capture:true, passive:true});
document.addEventListener('scrollend', e => { const x = e.target; if (x.classList?.contains('regua') && x._i !== undefined && Math.abs(x.scrollLeft - x._i*RISCO) > 1) x.scrollTo({left: x._i*RISCO, behavior: 'smooth'}); }, true);
document.addEventListener('keydown', e => { const x = e.target; if (!x.classList?.contains('regua')) return; const p = {ArrowRight:1, ArrowUp:1, ArrowLeft:-1, ArrowDown:-1}[e.key]; if (p) { e.preventDefault(); A.passo(p, x); } });
$('#ficha').addEventListener('click', e => { if (e.target.id === 'ficha') e.target.close(); });
const typing = () => /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
const status = m => { $('#aviso').hidden = !m; $('#aviso').textContent = m; };
let hoje = today();
setInterval(() => { if (today() !== hoje && !ficha && !typing()) { const era = cur === hoje; hoje = today(); if (era) { cur = hoje; render(); } }
  const fr = $('#frase-' + tab); if (fr) { const x = frase(); if (fr.textContent !== x) fr.textContent = x; }
  const r = $('#relogio'), t = clock(Store.day(cur).w); if (r && t) r.textContent = t; pintarSegue(); }, 1000);
document.addEventListener('scroll', e => { if (e.target.classList?.contains('carr')) setas(e.target); }, true);
const rz = new ResizeObserver(() => { draw(); firmar(); if (sub[0] === 'praticas') $$('.carr').forEach(setas); }); rz.observe($('main'));
document.addEventListener('touchstart', () => {}, {passive: true}); // no iPhone, :active só responde ao toque com isto
pintarBarra(); addEventListener('hashchange', route); route();
/* ---------- versão do app ---------- */
// A versão nova se instala sozinha e vale na próxima abertura; o aviso permite trocar já. Nunca aparece no meio de um treino.
const SW = navigator.serviceWorker;
const treinando = () => { const w = Store.day(today()).w; return !!guia || resetAt > Date.now() || !!(w?.ini && !w.fim && !w.done && !w.depois && Date.now() - w.ini < 144e5); };
function avisarNova() { const el = $('#nova'); if (!nova || treinando()) return el.hidden || esconder(el); if (!el.hidden) return;
  el.innerHTML = '<span>Nova versão disponível</span><button data-a="atualizar">Atualizar</button>'; mostrar(el); }
if (SW) {
  const antes = SW.controller; // na primeira visita ainda não há versão anterior
  if (antes) { const m = new MessageChannel(); m.port1.onmessage = e => { versao = String(e.data); const v = $('#versao'); if (v) v.textContent = `Versão ${versao}`; }; antes.postMessage('versao', [m.port2]); }
  SW.addEventListener('controllerchange', () => { if (antes) { nova = true; avisarNova(); } });
  SW.register('sw.js', {updateViaCache: 'none'}).then(r => { reg = r; olhou = Date.now(); }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (document.hidden || !reg || Date.now() - olhou < 6e4) return; olhou = Date.now(); reg.update().catch(() => {}); });
  setInterval(avisarNova, 5000);
}
navigator.storage?.persist?.().catch(() => {});
let wait = false;
Store.start(() => { if (typing() || leva?.on) wait = true; else render(); }, status);
Store.aoMudar(Nuvem.mexeu); Nuvem.iniciar(pintarConta);
if (Store.ready) entrar(); // o início redesenha a tela: repete a entrada sobre a versão final
document.addEventListener('focusout', () => setTimeout(() => { if (wait && !typing()) { wait = false; render(); } }));
}
