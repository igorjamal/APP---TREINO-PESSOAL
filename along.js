// Alongamento: AL = movimentos, ROT = rotinas, Boneco = ilustrações.
// AL: n nome, g parte do corpo, s segundos (por lado, se t), t troca de lado, x com cuidado (lombar), c passos, b aviso
const AL = {
pescoco:{n:'Pescoço de lado',g:'Pescoço',s:30,t:1,c:['Sentado, com as costas retas.','Leve a orelha em direção ao ombro.','Solte o outro ombro para baixo.']},
figura4:{n:'Figura 4 sentada na cama',g:'Glúteos',s:45,t:1,c:['Sente na beira da cama, com um pé no chão.','Apoie o tornozelo na outra coxa.','Incline à frente a partir do quadril, com as costas retas.']},
gato:{n:'Gato-camelo',g:'Costas',s:60,c:['Mãos sob os ombros, joelhos sob o quadril.','Arredonde as costas soltando o ar.','Volte devagar, sem forçar a lombar para baixo.']},
agulha:{n:'Agulha',g:'Costas',s:30,t:1,c:['Comece em quatro apoios.','Passe um braço por baixo do corpo.','Apoie o ombro e a cabeça no chão.']},
peito:{n:'Abertura de peito ajoelhado',g:'Peito',s:45,c:['Ajoelhe e entrelace as mãos atrás do corpo.','Leve os ombros para trás.','Suba o peito, sem arquear a lombar.']},
crianca:{n:'Postura da criança',g:'Costas',s:45,c:['Sente sobre os calcanhares.','Leve o tronco à frente e apoie a testa.','Estique os braços e respire fundo.']},
caojoelho:{n:'Cachorro para baixo, joelhos dobrados',g:'Pernas',s:30,x:1,c:['Mãos no chão, quadril para cima.','Mantenha os joelhos dobrados.','Empurre o chão e alongue as costas.']},
afundo:{n:'Afundo com joelho no chão',g:'Quadril',s:45,t:1,x:1,c:['Um pé à frente e o outro joelho no chão.','Leve o quadril à frente, devagar.','Aperte o glúteo da perna de trás.']},
joelhos:{n:'Joelhos caindo de lado',g:'Costas',s:45,c:['Deitado, joelhos dobrados e braços abertos.','Deixe os joelhos caírem para um lado.','Volte ao centro e vá para o outro.']},
abraca:{n:'Abraçar os joelhos',g:'Costas',s:45,c:['Deitado, puxe os joelhos em direção ao peito.','Leve o quadril para trás e solte a lombar no chão.','Respire fundo, sem puxar com força.']},
gluteo:{n:'Glúteo deitado',g:'Glúteos',s:45,t:1,c:['Deitado, cruze um tornozelo sobre a outra coxa.','Segure atrás da coxa.','Puxe a perna em direção ao peito.']},
trapezio:{n:'Trapézio sentado',g:'Pescoço',s:30,t:1,c:['Sentado, apoie a mão no lado oposto da cabeça.','Incline a cabeça, só com o peso da mão.','Mantenha o outro ombro baixo.']},
maos:{n:'Mãos atrás das costas',g:'Ombros',s:20,t:1,c:['Um braço por cima do ombro, o outro por baixo.','Aproxime as mãos nas costas.','Se não alcançar, segure uma toalha.']},
cachorrinho:{n:'Cachorrinho',g:'Ombros',s:45,x:1,c:['Em quatro apoios, quadril acima dos joelhos.','Caminhe com as mãos à frente.','Desça o peito em direção ao chão.']},
cobra:{n:'Cobra com quadril no chão',g:'Costas',s:30,x:1,c:['De bruços, mãos ao lado do peito.','Suba o peito com os cotovelos dobrados.','O quadril não sai do chão.']},
torcdeit:{n:'Torção deitada',g:'Costas',s:30,t:1,x:1,c:['Deitado, braços abertos.','Leve um joelho para o lado oposto.','Mantenha os dois ombros no chão.']},
torcsent:{n:'Torção sentada',g:'Costas',s:30,t:1,x:1,c:['Sentado, uma perna esticada e a outra cruzada por cima.','Cresça a coluna antes de girar.','Gire devagar, com o braço apoiado no joelho.']},
afundolado:{n:'Afundo com inclinação lateral',g:'Quadril',s:30,t:1,x:1,c:['Um pé à frente e o outro joelho no chão.','Suba o braço do lado da perna de trás.','Incline o tronco para o lado, sem girar.']},
afundogiro:{n:'Afundo com giro',g:'Quadril',s:30,t:1,x:1,c:['Um pé à frente e uma mão no chão.','Abra o outro braço para cima.','Gire pelo peito, não pela lombar.']},
agachafundo:{n:'Agachamento profundo, estendendo as pernas',g:'Pernas',s:45,x:1,c:['Agache fundo, com as mãos perto dos pés.','Suba o quadril e estenda as pernas.','Volte a agachar, sem pressa.']},
criancaped:{n:'Criança pedalando',g:'Quadril',s:30,c:['Comece na postura da criança.','Leve o peso para um lado do quadril.','Alterne os lados, como se pedalasse.']},
cachorro:{n:'Cachorro para baixo',g:'Pernas',s:30,x:1,c:['Mãos no chão, quadril para cima.','Leve os calcanhares em direção ao chão.','Se as costas arredondarem, dobre os joelhos.']}
};
const ROT = {
manha:{n:'Rotina da manhã',l:['pescoco','figura4','gato','agulha','peito','crianca','caojoelho','afundo','joelhos','abraca','gluteo']},
pescocomb:{n:'Pescoço e ombros',l:['trapezio','pescoco','maos','agulha','peito']},
quadril:{n:'Quadril e glúteos',l:['figura4','crianca','criancaped','abraca','gluteo']}
};
// Ilustrações: cada pose dá quadril (q), ombro (s), cabeça (h) e a ponta de cada membro; o cotovelo e o joelho são calculados.
// bp/bl = braço de perto/de longe, pp/pl = perna de perto/de longe: [x, y, lado da dobra] ou [xMeio, yMeio, xFim, yFim].
// m = curva das costas; sw/qw = meia largura de ombros/quadril (vista de frente); inc = inclinação dos ombros; foco = parte que alonga; b = segunda posição, em vaivém.
const Boneco = (() => {
  const frente = {sw:17, qw:10}, lunge = {q:[92,114], pp:[66,141,33,144], pl:[128,115,127,146], tl:[11,2]};
  const quatro = {pp:[72,141,38,144], pl:[78,140,46,143]};
  const sent = {...frente, q:[100,120], s:[100,76], pp:[136,136,104,147], pl:[64,136,96,147], tp:[-9,0], tl:[9,0]};
  const P = {
    pescoco:{...sent, h:[113,53], bp:[128,102,124,128], bl:[72,102,76,128], foco:'n'},
    trapezio:{...sent, h:[114,55], bp:[142,58,119,44], bl:[72,102,76,128], foco:'n'},
    figura4:{...frente, chao:158, cama:1, q:[100,112], s:[100,68], h:[100,45], pl:[84,122,84,152], pp:[140,116,90,117], tl:[-3,5], tp:[-9,-3], bp:[128,92,132,112], bl:[72,92,84,114], foco:'pp'},
    gato:{...quatro, q:[72,102], s:[122,97], m:[97,76], h:[138,116], bp:[120,122,121,147], bl:[128,121,129,145], foco:'t', b:{q:[72,102], s:[122,97], m:[97,108], h:[142,88]}},
    agulha:{q:[74,102], pp:[76,141,42,144], pl:[82,140,48,143], s:[116,130], m:[102,104], h:[135,139], bl:[140,142,166,146], bp:[104,146,80,148], foco:'t1'},
    peito:{q:[104,110], pp:[106,143,70,145], pl:[112,142,76,144], s:[98,64], m:[108,86], h:[93,44], bp:[74,84,70,108], bl:[78,84,74,107], foco:'t1'},
    crianca:{q:[60,122], pp:[90,142,54,145], pl:[94,141,58,144], s:[104,130], m:[82,106], h:[122,138], bp:[128,139,153,147], bl:[131,137,157,145], foco:'t'},
    criancaped:{q:[60,122], pp:[90,142,54,145], pl:[94,141,58,144], s:[104,130], m:[82,106], h:[122,138], bp:[128,139,153,147], bl:[131,137,157,145], foco:'t2', b:{q:[72,112], s:[108,130], m:[92,102], h:[126,138]}},
    caojoelho:{q:[98,92], pp:[74,146,1], pl:[82,146,1], s:[136,118], h:[143,135], bp:[168,146,-1], bl:[172,144,-1], foco:'pp'},
    cachorro:{q:[92,78], pp:[62,145,1], pl:[72,145,1], s:[130,108], h:[139,127], bp:[168,146,-1], bl:[172,144,-1], foco:'pp'},
    afundo:{...lunge, s:[98,67], h:[101,46], bp:[124,104,1], bl:[128,103,1], foco:'ppc'},
    afundolado:{...frente, q:[98,112], s:[108,70], inc:.32, m:[96,92], h:[121,50], pp:[128,122,126,147], pl:[84,144,70,147], tp:[4,4], tl:[-8,1], bl:[92,38,130,26], bp:[142,98,130,116], foco:'t'},
    afundogiro:{...lunge, q:[86,112], pp:[60,140,27,143], pl:[122,113,120,146], s:[128,94], h:[146,86], bl:[146,146,1], bp:[126,68,130,42], foco:'ppc'},
    joelhos:{...frente, deitado:1, q:[100,112], s:[100,72], h:[100,48], bp:[142,72,166,70], bl:[58,72,34,70], pp:[134,124,122,154], pl:[126,132,112,158], foco:'t2', tp:[-6,6], tl:[-6,6], b:{pp:[74,132,88,158], pl:[66,124,78,154], tp:[6,6], tl:[6,6]}},
    torcdeit:{...frente, deitado:1, q:[100,102], s:[100,62], h:[100,38], bp:[142,62,166,60], bl:[58,62,34,60], pl:[92,138,92,172], pp:[68,116,58,146], tl:[0,8], tp:[-3,8], foco:'t2'},
    abraca:{q:[116,134], s:[68,136], h:[47,133], pp:[94,106,127,99], pl:[99,104,132,97], tp:[4,-9], tl:[4,-9], bp:[102,102,1], bl:[106,100,1], foco:'t2'},
    gluteo:{...frente, deitado:1, q:[100,122], s:[100,78], h:[100,54], pl:[90,92,90,142], pp:[142,110,88,106], tl:[0,7], tp:[-9,-3], bp:[136,90,102,122], bl:[62,104,78,122], foco:'pp'},
    maos:{...sent, h:[100,52], bp:[136,54,101,92], bl:[64,106,96,103], foco:'bp'},
    cachorrinho:{q:[74,106], pp:[74,142,40,145], pl:[80,141,46,144], s:[116,129], m:[96,122], h:[133,139], bp:[164,146,-1], bl:[168,145,-1], foco:'t1'},
    cobra:{q:[98,140], pp:[64,143,32,145], pl:[66,142,36,144], s:[134,110], m:[124,138], h:[144,91], bp:[130,146,-1], bl:[138,145,-1], foco:'t'},
    torcsent:{q:[74,136], s:[72,88], h:[72,67], pl:[110,142,146,143], tl:[2,-9], pp:[102,110,106,144], bp:[96,106,112,86], bl:[46,143,1], foco:'t'},
    agachafundo:{q:[78,126], pp:[100,146,1], pl:[106,145,1], s:[112,94], h:[125,79], bp:[124,146,-1], bl:[130,145,-1], foco:'pp', b:{q:[90,79], s:[116,118], m:[112,88], h:[125,136]}}
  };
  const W = {b:[27,27,11], p:[37,36,15]};
  const meio = (a, b) => [(a[0]+b[0])/2, (a[1]+b[1])/2], mix = (a, b, t) => a.map((v, i) => v + (b[i]-v)*t);
  function membro(o, v, L1, L2) {
    if (v.length === 4) return [o, [v[0], v[1]], [v[2], v[3]]];
    let dx = v[0]-o[0], dy = v[1]-o[1], d = Math.hypot(dx, dy), m = L1+L2-.3; if (d > m) { dx *= m/d; dy *= m/d; d = m; }
    const a = (L1*L1 - L2*L2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, L1*L1 - a*a))*v[2], ux = dx/d, uy = dy/d;
    return [o, [o[0]+ux*a+uy*h, o[1]+uy*a-ux*h], [o[0]+dx, o[1]+dy]];
  }
  const n = x => x.toFixed(1), L = p => 'M' + p.map(q => n(q[0])+' '+n(q[1])).join('L');
  function corpo(id, t = 0) {
    const p = {...P[id]}; if (t && p.b) for (const k in p.b) p[k] = mix(p[k] || meio(p.q, p.s), p.b[k], t); else if (p.b?.m && !p.m) p.m = meio(p.q, p.s);
    const sw = p.sw || 0, qw = p.qw || 0, i = p.inc || 0, sp = [p.s[0]+sw*Math.cos(i), p.s[1]+sw*Math.sin(i)], sl = [p.s[0]-sw*Math.cos(i), p.s[1]-sw*Math.sin(i)], qp = [p.q[0]+qw, p.q[1]], ql = [p.q[0]-qw, p.q[1]];
    const tr = (d, w, c) => `<path d="${d}" stroke-width="${w}" class="${c}"/>`, halo = (d, w, c) => tr(d, w+5, 'fh') + tr(d, w, c), f = p.foco;
    const perna = (o, v, tp, c, sel) => { const [a, k, e] = membro(o, v, ...W.p.slice(0, 2)), pe = tp || (e[1] > 141 && k[1] < e[1]-12 ? [10,2] : [(e[0]-k[0])*.26, (e[1]-k[1])*.26]);
      return tr(L([a,k,e,[e[0]+pe[0],e[1]+pe[1]]]), 14, 'fh') + tr(L([a,k]), 16.5, sel ? 'ff' : c) + tr(L([k,e]), 12.5, sel === 2 ? 'ff' : c) + tr(L([e,[e[0]+pe[0],e[1]+pe[1]]]), 9, sel === 2 ? 'ff' : c); };
    const braco = (o, v, c, sel) => halo(L(membro(o, v, ...W.b.slice(0, 2))), 10, sel ? 'ff' : c);
    const ctl = p.m ? p.m.map((v, j) => 2*v - (p.s[j]+p.q[j])/2 ) : meio(p.q, p.s), curva = t => [0,1].map(j => (1-t)**2*p.q[j] + 2*t*(1-t)*ctl[j] + t*t*p.s[j]);
    const trecho = (a, b) => L(Array.from({length:9}, (_, j) => curva(a + (b-a)*j/8)));
    const tronco = sw ? `<path d="M${n(sl[0])} ${n(sl[1])}L${n(sp[0])} ${n(sp[1])}Q${n((sp[0]+qp[0])/2 + ctl[0] - (p.q[0]+p.s[0])/2)} ${n(ctl[1])} ${n(qp[0])} ${n(qp[1])}L${n(ql[0])} ${n(ql[1])}Q${n((sl[0]+ql[0])/2 + ctl[0] - (p.q[0]+p.s[0])/2)} ${n(ctl[1])} ${n(sl[0])} ${n(sl[1])}Z" stroke-width="13" class="fp cheio"/>` + (f[0] === 't' ? tr(trecho(f === 't1' ? .5 : .08, f === 't2' ? .5 : .92), 17, 'ff') : '')
      : tr(trecho(0, 1), 24, 'fp') + (f[0] === 't' ? tr(trecho(f === 't1' ? .5 : 0, f === 't2' ? .5 : 1), 24, 'ff') : '');
    const pescoco = tr(L([p.s, p.h]), 10, f === 'n' ? 'ff' : 'fp'), cabeca = `<circle cx="${n(p.h[0])}" cy="${n(p.h[1])}" r="12.5" class="fp cheio" stroke="none"/>`;
    const longe = sw ? 'fp' : 'fl', c = p.chao || 152, dp = braco(sp, p.bp, 'fp', f === 'bp'), dl = braco(sl, p.bl, longe);
    const fundo = p.deitado ? '<rect x="52" y="20" width="96" height="164" rx="16" class="ft"/>' : `${p.cama ? '<rect x="34" y="122" width="132" height="24" rx="9" class="ft"/>' : ''}<path d="M22 ${c}H178" stroke-width="2.5" class="fc"/>`;
    const pp = perna(qp, p.pp, p.tp, 'fp', f === 'pp' ? 2 : f === 'ppc' ? 1 : 0), pl = perna(ql, p.pl, p.tl, longe);
    return fundo + (sw ? pescoco + tronco + pl + pp + cabeca + dl + dp : dl + pl + pescoco + tronco + cabeca + pp + dp);
  }
  return {corpo, vaivem: id => !!P[id].b, svg: (id, lado = 1, t = 0) => `<svg class="boneco ${lado === 2 ? 'vira' : ''}" viewBox="6 8 188 188" aria-hidden="true"><g>${corpo(id, t)}</g></svg>`};
})();
