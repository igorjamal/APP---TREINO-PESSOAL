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
manha:{n:'Corpo inteiro',g:[],l:['pescoco','figura4','gato','agulha','peito','crianca','caojoelho','afundo','joelhos','abraca','gluteo']},
pescocomb:{n:'Pescoço e ombros',g:['Pescoço','Ombros'],l:['trapezio','pescoco','maos','agulha','peito']},
quadril:{n:'Quadril e glúteos',g:['Quadril','Glúteos'],l:['figura4','crianca','criancaped','abraca','gluteo']}
};
// Ilustrações: ícones em contorno. Só retas, largura constante e cantos arredondados; quase sempre um contorno único.
// Pose: s peças, na ordem de desenho ('p' contorno por pontos [x,y,raio], 't' tubo pela linha central [x,y,largura,raio], 'l' linha solta;
// terceiro item 1 = começo aberto, para sair do corpo sem emenda), h centro da cabeça (sempre à mesma distância do tronco),
// o traço laranja onde alonga, b segunda posição, com as mesmas peças e o mesmo número de pontos.
const Boneco = (() => {
const LT = 3.6, A = 11, L = 13, T = 18, n = x => +x.toFixed(1); // braço, perna e tronco
// caminho por pontos [x,y,raio]
function cam(p,fecha){const N=p.length;let d='';for(let i=0;i<N;i++){const b=p[i],a=p[(i+N-1)%N],c=p[(i+1)%N];if(!fecha&&(i===0||i===N-1)){d+=(i?'L':'M')+n(b[0])+' '+n(b[1]);continue}
 const u=[a[0]-b[0],a[1]-b[1]],v=[c[0]-b[0],c[1]-b[1]],lu=Math.hypot(...u),lv=Math.hypot(...v),cs=Math.max(-1,Math.min(1,(u[0]*v[0]+u[1]*v[1])/lu/lv)),an=Math.acos(cs),tg=Math.tan(an/2);
 let r=b[2]??4,t=Math.min(r/tg,lu/2,lv/2);r=t*tg;if(an>3.1){d+=(i?'L':'M')+n(b[0])+' '+n(b[1]);continue}
 d+=(i?'L':'M')+n(b[0]+u[0]/lu*t)+' '+n(b[1]+u[1]/lu*t)+'A'+n(r)+' '+n(r)+' 0 0 '+(u[0]*v[1]-u[1]*v[0]<0?1:0)+' '+n(b[0]+v[0]/lv*t)+' '+n(b[1]+v[1]/lv*t)}
 return d+(fecha?'Z':'')}
// tubo: linha central [x,y,largura]; aberto = sem tampa no começo
function tubo(p,aberto){const N=p.length,E=[],D=[];for(let i=0;i<N;i++){const w=p[i][2]/2,s=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return[-y/l,x/l]};let m,k=1,vira=0;
 if(i===0)m=s(p[0],p[1]);else if(i===N-1)m=s(p[i-1],p[i]);else{const a=s(p[i-1],p[i]),b=s(p[i],p[i+1]);m=[a[0]+b[0],a[1]+b[1]];const l=Math.hypot(...m);m=[m[0]/l,m[1]/l];k=1/(m[0]*a[0]+m[1]*a[1]);vira=a[0]*b[1]-a[1]*b[0]}
 const ponta=i===0||i===N-1,ext=ponta?w:0,dir=i===0?[p[0][0]-p[1][0],p[0][1]-p[1][1]]:i===N-1?[p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]]:[0,0],ld=Math.hypot(...dir)||1,ex=(i===0&&aberto)?0:ext,ox=p[i][0]+dir[0]/ld*ex,oy=p[i][1]+dir[1]/ld*ex,R=p[i][3];
 const re=ponta?w:vira<0?(R??w*1.1):(R?R*.6:3),rd=ponta?w:vira>0?(R??w*1.1):(R?R*.6:3);
 E.push([ox+m[0]*w*k,oy+m[1]*w*k,re]);D.unshift([ox-m[0]*w*k,oy-m[1]*w*k,rd])}
 const q=[...E,...D];return cam(q,!aberto)}
const esp = (d, cx = 100) => [...d, ...d.slice().reverse().map(p => [2*cx-p[0], p[1], p[2]])];
// base (Torção deitada): ombro reto em y=60, braço 12, tronco 27
const baseT=b=>[[38,60,6],[162,60,6],[162,72,6],[113,73,4],[113,b,8],[87,b,8],[87,73,4],[38,72,6]];
const baseBaixo=b=>esp([[121.5,60,8],[130,111,6],[118.5,112.5,6],[112,82,2],[111.5,b,8]]);
const colo=[[113,116,4],[147,136,8],[141,151,8],[59,151,8],[53,136,8],[87,116,4]]; // pernas cruzadas: mesmo contorno do corpo
const sentado=[['l',[[124,136],[84,139,6],[84,151]]]];
const baseSentada=[[121.5,60,8],[130,111,6],[118.5,112.5,6],[112,82,2],...colo,[88,82,2],[81.5,112.5,6],[70,111,6],[78.5,60,8]];
const baseTSentada=[...baseT(0).slice(0,4),...colo,...baseT(0).slice(6)];
const Tx=[[38,66,6],[162,66,6],[162,78,6],[114,79,4],[113,108,4],[142,122,8],[126,164,6],[114,160,6],[124,131,3],[87,116,12],[86,79,4],[38,78,6]];
const P={
    pescoco:{s:[['p',baseSentada],...sentado],h:[115.8, 39.6],o:[[95,68],[82,68]]},
    figura4:{s:[['l',[[42,136],[158,136]]],['t',[[86,129,L],[86,160,L]]],['p',baseBaixo(126)],['t',[[70,128,L],[134,126,L]]]],h:[100, 39.8],o:[[100,127],[130,126.1]]},
    gato:{s:[['t',[[40,145,L],[78,145,L],[78,104,15,14],[106,76,T,46],[134,104,13,14],[134,145,A]]]],h:[160.6, 112],o:[[88,94],[106,76,34],[124,94]],b:{s:[['t',[[40,145,L],[78,145,L],[78,102,15,14],[106,114,T,46],[134,102,13,14],[134,145,A]]]],h:[152.2,88.3],o:[[90,106],[106,113,34],[122,106]]}},
    agulha:{s:[['t',[[24,144.5,L],[64,144.5,L],[64,98,T],[116,136,14],[172,145,A]]],['t',[[116,137.6,A],[86,145.5,A]],1]],h:[143.4, 138.2],o:[[77,103],[102,121]]},
    peito:{s:[['t',[[100,66,A],[70,102,A]]],['t',[[58,144,L],[102,144,L],[106,100,T],[98,58,T]]]],h:[100.9, 28.9],o:[[104,64],[109,88]]},
    crianca:{s:[['t',[[38,145,L],[100,145,L],[58,119,15,11],[88,105,T,30],[122,136,13],[170,145,A]]]],h:[149.3, 139.3],o:[[74,112],[89,106,20],[107,121]]},
    caojoelho:{s:[['t',[[60,145,L],[92,120,L],[84,82,T],[132,110,15],[142,145,A]]]],h:[161.1, 112.9],o:[[86,92],[92,120,4],[70,137]]},
    afundo:{s:[['t',[[36,144,L],[74,144,L],[92,106,L]]],['t',[[96,56,T],[94,106,T],[132,106,L],[132,144,L]]],['t',[[97,64,A],[126,97,A]],1]],h:[98.4, 26.6],o:[[72,140],[84,116]]},
    joelhos:{s:[['t',[[98,120,L],[114,138,L],[98,162,L]]],['p',Tx]],h:[100, 45.8],o:[[100,86],[100,106]],b:{s:[['t',[[102,120,L],[86,138,L],[102,162,L]]],['p',Tx.map((_,i)=>{const q=Tx[(13-i)%12];return[200-q[0],q[1],q[2]]})]],h:[100,45.8],o:[[100,86],[100,106]]}},
    abraca:{s:[['t',[[70,136,A],[106,100,A]]],['t',[[62,143,16],[124,143,T],[98,94,L],[140,88,L]]]],h:[33.9, 140.2],o:[[88,143],[116,143]]},
    gluteo:{s:[['t',[[62,136,A],[96,112,A]]],['t',[[56,143,16],[104,143,T],[130,104,L],[148,145,L]]],['t',[[104,138,L],[100,88,L],[148,97,L]],1]],h:[27.9, 140.2],o:[[102,128],[100,100]]},
    trapezio:{s:[['p',baseTSentada],...sentado],h:[115.8, 39.6],o:[[92,66],[70,66]]},
    maos:{s:[['p',[[114,60,3],[131,45,3],[104,45,2],[104,33,2],[146,33,9],[113,82,4],...colo.slice(0,5),[87,118,4],[87,110,3],[52,103,9],[80,60,9]]],['p',[[87,80,2],[72,95,3],[87,98,2]]],...sentado],h:[100, 39.5],o:[[119,66],[135,46]]},
    cachorrinho:{s:[['t',[[34,144,L],[74,144,L],[74,98,T],[118,136,14],[168,144,A]]]],h:[145.5, 137.6],o:[[86,103],[106,121]]},
    cobra:{s:[['t',[[26,145,A],[98,143,T,26],[126,92,T]]],['t',[[122,102,A],[138,145,A]],1]],h:[141, 66.9],o:[[104,132],[117,110]]},
    torcdeit:{s:[['p',[[38,60,6],[162,60,6],[162,72,6],[113,73,4],[113,110,10],[107,170,6],[94,170,6],[87,110,10],[87,73,4],[38,72,6]]],['t',[[109,109,L],[62,119,L],[62,150,L]],1]],h:[100, 39.8],o:[[100,80],[100,98]]},
    torcsent:{s:[['t',[[78,84,T],[80,142,T],[150,145,L]]],['t',[[85,137,L],[113,103,L],[123,145,L]],1],['t',[[74,95,A],[49,145,A]],1]],h:[78, 54.8],o:[[82,92],[82,124]]},
    afundolado:{s:[['p',[[36,138.5,6],[68,138.5,3],[84,108,10],[87,66,6],[93,10,6],[105,11,6],[100,60,4],[118,62,8],[146,90,6],[137,99,6],[116,82,3],[112,110,4],[142,110,9],[142,151,6],[129,151,6],[129,123,4],[100,123,8],[80,151.5,6],[36,151.5,6]]]],h:[124.6, 43.1],o:[[95,70],[91,106]]},
    afundogiro:{s:[['p',[[22,138.5,6],[50,138.5,3],[70,92,12],[124,74,4],[124,26,6],[136,26,6],[136,151,6],[124,151,6],[124,98,4],[86,110,8],[62,151.5,6],[22,151.5,6]]],['t',[[84,101,L],[108,111,L],[108,145,L]],1]],h:[156.3, 86],o:[[60,132],[74,102]]},
    agachafundo:{s:[['t',[[106,80,A],[144,145,A]]],['t',[[103,74,16],[66,125,T],[111,116,L],[103,144,L]]]],h:[117.5, 49.8],o:[[80,122],[103,117]],b:{s:[['t',[[142,105,A],[150,145,A]]],['t',[[142,105,15],[100,77,T],[103,112,L],[103,144,L]]]],h:[170.7,109.3],o:[[101,88],[102.5,106]]}},
    criancaped:{s:[['t',[[38,145,L],[92,145,L],[72,106,T,14],[100,98,T,26],[122,131,14],[170,145,A]]]],h:[149, 136.4],o:[[80,104],[99,99,14],[108,112]],b:{s:[['t',[[38,145,L],[92,145,L],[54,119,15,11],[86,105,T,30],[122,136,13],[170,145,A]]]],h:[149.3,139.3],o:[[72,112],[87,106,20],[107,121]]}},
    cachorro:{s:[['t',[[48,145,L],[88,76,T],[134,106,15],[144,145,A]]]],h:[162.9, 108.9],o:[[56,132],[82,88]]}
};
const mix = (a, b, t) => a.map((v, i) => v + ((b[i] ?? v)-v)*t), varios = (a, b, t) => a.map((q, i) => mix(q, b[i], t));
const centro = {}; // cada pose fica no meio do círculo; a segunda posição usa o mesmo deslocamento
const meio = id => centro[id] ??= [0, 1].map(j => { const v = [...P[id].s.flatMap(x => x[1]), P[id].h].map(q => q[j]); return n(100 - (Math.min(...v) + Math.max(...v))/2); });
function monta(id, t) {
  let {s, h, o, b} = P[id];
  if (b && t) { s = s.map(([k, p, a], i) => [k, varios(p, b.s[i][1], t), a]); h = mix(h, b.h, t); o = varios(o, b.o, t); }
  if (id === 'agachafundo' && t > .5) s = [s[1], ['t', s[0][1], 1]]; // de pé, o braço passa à frente e emenda no ombro
  return `<g transform="translate(${meio(id).join(' ')})" stroke-width="${LT}">` + s.map(([k, p, a]) => `<path class="${k === 'l' ? 'linha' : 'corpo'}" d="${k === 'l' ? cam(p) : k === 'p' ? cam(p, 1) : tubo(p, a)}"/>`).join('') + `<circle class="corpo" cx="${n(h[0])}" cy="${n(h[1])}" r="13"/><path class="alonga" d="${cam(o)}"/></g>`;
}
const guardado = {}, corpo = (id, t = 0) => t ? monta(id, t) : guardado[id] ??= monta(id, 0);
return {corpo, vaivem: id => !!P[id].b, svg: (id, lado = 1, t = 0) => `<svg class="boneco ${lado === 2 ? 'vira' : ''}" viewBox="10 10 180 180" aria-hidden="true"><g>${corpo(id, t)}</g></svg>`};
})();
