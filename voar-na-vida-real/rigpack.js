// =====================================================================
//  PERSONAGENS ARTICULADOS (rig.js do projeto Mahoraga, sem alteracao no desenho)
//  Copia fiel do rig.js de adaptacao-mahoraga: esqueleto 3D projetado, cabeca esfera 3D (giro de frente
//  ate de costas), capuz do Cibito. Fica dentro de um escopo proprio (RIG) para nao colidir com o motor.
// =====================================================================
const RIG=(()=>{
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
// =====================================================================
//  rig.js — personagens 2D articulados (esqueleto 3D simples projetado na tela)
//  Cada personagem tem tronco, cabeca, bracos (2 segmentos) e pernas (2 segmentos + pe).
//  As poses sao angulos (graus); a mesma pose funciona de frente, de perfil ou de 3/4,
//  porque o esqueleto e girado em 3D e so depois achatado na tela. Membros sao capsulas com
//  sombra/luz proprias; as cores recebem a luz do cenario (sem filtros de camada inteira).
// =====================================================================
const RIGOUT={},D2R=Math.PI/180,INK='#1c1222',OW=3.6;
const rX=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0],v[1]*c-v[2]*s,v[1]*s+v[2]*c]},rY=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c]},rZ=(v,a)=>{const c=Math.cos(a),s=Math.sin(a);return[v[0]*c-v[1]*s,v[0]*s+v[1]*c,v[2]]};
// ---------- cores ----------
const hx=c=>{c=c.replace('#','');if(c.length==3)c=c.split('').map(x=>x+x).join('');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]},toH=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
const shade=(c,k)=>toH(hx(c).map(v=>v*k)),mixC=(a,b,k)=>{const A=hx(a),B=hx(b);return toH(A.map((v,i)=>v+(B[i]-v)*k))};
let LITE={amb:[1,1,1],rim:'#ffe2b0',ri:.6,ld:[-.6,-.8],tint:null,tk:0};const LC=new Map();
const lit=c=>{const k=c+'|'+LITE.key;let r=LC.get(k);if(!r){let a=hx(c).map((v,i)=>v*LITE.amb[i]);if(LITE.tint){const t=hx(LITE.tint);a=a.map((v,i)=>v+(t[i]-v)*LITE.tk)}r=toH(a);LC.set(k,r)}return r};
const setLite=L=>{LITE={amb:[1,1,1],rim:'#ffe2b0',ri:.6,ld:[-.6,-.8],tint:null,tk:0,...L};LITE.key=JSON.stringify(LITE)};
// ---------- esqueleto ----------
const SK={ank:8,th:84,sh:78,tor:108,neck:12,head:56,shw:38,hpw:20,ua:62,fa:58};
const P0={x:0,y:0,air:0,lean:0,side:0,twist:0,htw:0,hip:[0,0],hab:[6,6],knee:[4,4],ank:[0,0],shf:[4,4],sab:[10,10],el:[14,14],ain:[0,0],tilt:0,hyaw:0,hnod:0,rot:0};
const mixP=(a,b,k)=>{const o={};for(const n in P0){const x=a[n]??P0[n],y=b[n]??P0[n];o[n]=Array.isArray(x)?x.map((v,i)=>v+(y[i]-v)*k):x+(y-x)*k}for(const n in b)if(!(n in o))o[n]=k<.5?(a[n]??b[n]):b[n];return o};
const fillP=p=>{const o={...P0,...p};return o};
// resolve as juntas em 3D (unidades do personagem; y para cima)
function solve(p){const L=SK,hy=L.ank+L.th+L.sh+(p.y||0),P=[p.x||0,hy,0];
 const tor=v=>rY(rZ(rX(v,-p.lean*D2R),-p.side*D2R),p.htw*D2R),sho=v=>tor(rY(v,p.twist*D2R));
 const N=add(P,tor([0,L.tor*(1+(p.br||0)*.016),0])),J={P,N};  // br = respiracao (o peito sobe e desce)
 [-1,1].forEach((sd,i)=>{const k=sd<0?'L':'R';
  const H=add(P,rY([sd*L.hpw,0,0],p.htw*D2R)),f=p.hip[i]*D2R,ab=sd*p.hab[i]*D2R,kn=p.knee[i]*D2R;
  const th=rY(rZ(rX([0,-L.th,0],-f),ab),p.htw*D2R),K=add(H,th),shv=rY(rZ(rX([0,-L.sh,0],-(f-kn)),ab),p.htw*D2R),A=add(K,shv);
  const fv=rY(rZ(rX([0,-3,27],-(f-kn)*.35+(p.ank[i]||0)*D2R),ab*.5),p.htw*D2R),T=add(A,fv);
  const S=add(N,sho([sd*L.shw,-8,0])),af=p.shf[i]*D2R,aa=sd*p.sab[i]*D2R,ai=-sd*(p.ain[i]||0)*D2R,el=p.el[i]*D2R;
  const arm=v=>tor(rY(v,p.twist*D2R*.2)),ua=arm(rY(rZ(rX([0,-L.ua,0],-af),aa),ai)),E=add(S,ua),fa=arm(rY(rZ(rX([0,-L.fa,0],-(af+el)),aa*.6),ai)),W=add(E,fa);
  Object.assign(J,{['H'+k]:H,['K'+k]:K,['A'+k]:A,['T'+k]:T,['S'+k]:S,['E'+k]:E,['W'+k]:W})});
 J.HD=add(N,sho(rX([0,L.neck+L.head-6,0],-(p.hnod||0)*D2R)));
 if(p.pitch||p.roll){const pc=(p.pitch||0)*D2R,rl=(p.roll||0)*D2R,rp=v=>add(P,rZ(rX(sub(v,P),pc),-rl));const nv=sub(J.HD,J.N);for(const k in J)if(k!='P')J[k]=rp(J[k]);
  // a cabeca levanta para olhar adiante (o pescoco dobra para tras): hup = quanto da inclinacao ela desfaz
  J.HD=add(J.N,rZ(rX(nv,pc*(1-(p.hup??.85))),-rl*.6))}
 if(p.gr!==0){const lo=Math.min(J.AL[1],J.AR[1],J.TL[1]+2,J.TR[1]+2)-7;for(const k in J)J[k]=[J[k][0],J[k][1]-lo+(p.air||0),J[k][2]]}return J}
// ---------- desenho ----------
const f1=v=>(+v).toFixed(1);
// capsula entre dois pontos de tela (contorno fino + cor + luz/sombra laterais)
// lado da luz sem pulo: quando o membro fica alinhado com a luz (n.luz perto de 0), sombra/brilho/contorno somem
// suavemente antes de trocar de lado (antes trocavam de lado num quadro so: as mangas e calcas "piscavam")
const sfade=v=>{const x=Math.min(1,Math.abs(v)/.3);return x*x*(3-2*x)};
const op2=v=>(+v).toFixed(2);
// ordem de desenho estavel: a profundidade so muda a ordem quando a diferenca passa de m; dentro disso fica a ordem de
// prioridade pr(i) (ordem natural, ou a do quadro anterior). Kahn com prioridade: sempre a mesma resposta, sem ciclos.
function zsort(z,pr,m){const n=z.length,deg=new Array(n).fill(0),used=new Array(n).fill(false),out=[];
 for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!=j&&z[i]<z[j]-m)deg[j]++;
 for(let s=0;s<n;s++){let b=-1;for(let i=0;i<n;i++)if(!used[i]&&deg[i]==0&&(b<0||pr(i)<pr(b)))b=i;if(b<0)b=used.indexOf(false);
  used[b]=true;out.push(b);for(let j=0;j<n;j++)if(!used[j]&&z[b]<z[j]-m)deg[j]--}return out}
function caps(a,b,w0,w1,c,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-3,nx=-dy/L,ny=dx/L;const ld=LITE.ld,sv=nx*ld[0]+ny*ld[1],sg=sv<0?-1:1,fa=sfade(sv);
 const P=(w0x,w1x)=>`M${f1(a[0]+nx*w0x)} ${f1(a[1]+ny*w0x)}L${f1(b[0]+nx*w1x)} ${f1(b[1]+ny*w1x)}A${f1(Math.abs(w1x))} ${f1(Math.abs(w1x))} 0 0 ${w1x>0?0:1} ${f1(b[0]-nx*w1x)} ${f1(b[1]-ny*w1x)}L${f1(a[0]-nx*w0x)} ${f1(a[1]-ny*w0x)}A${f1(Math.abs(w0x))} ${f1(Math.abs(w0x))} 0 0 ${w0x>0?0:1} ${f1(a[0]+nx*w0x)} ${f1(a[1]+ny*w0x)}Z`;
 const base=lit(c);let s=`<path d="${P(w0/2,w1/2)}" fill="${base}" stroke="${INK}" stroke-width="${OW}"/>`;
 if(fa<.01)return s;
 // sombra propria (lado oposto a luz) e brilho (lado da luz)
 s+=`<path d="M${f1(a[0]-nx*sg*w0*.32)} ${f1(a[1]-ny*sg*w0*.32)}L${f1(b[0]-nx*sg*w1*.32)} ${f1(b[1]-ny*sg*w1*.32)}" stroke="${shade(base,.72)}" stroke-width="${f1(Math.min(w0,w1)*.32)}" stroke-linecap="round" opacity="${op2(.7*fa)}"/>`;
 if(!o.nohl)s+=`<path d="M${f1(a[0]+nx*sg*w0*.3+dx*.12)} ${f1(a[1]+ny*sg*w0*.3+dy*.12)}L${f1(b[0]+nx*sg*w1*.3-dx*.12)} ${f1(b[1]+ny*sg*w1*.3-dy*.12)}" stroke="${mixC(base,'#ffffff',.35)}" stroke-width="${f1(Math.min(w0,w1)*.16)}" stroke-linecap="round" opacity="${op2(.55*fa)}"/>`;
 if(o.rim&&LITE.ri>0)s+=`<path d="M${f1(a[0]+nx*sg*w0*.47)} ${f1(a[1]+ny*sg*w0*.47)}L${f1(b[0]+nx*sg*w1*.47)} ${f1(b[1]+ny*sg*w1*.47)}" stroke="${LITE.rim}" stroke-width="${f1(Math.min(w0,w1)*.12)}" stroke-linecap="round" opacity="${op2(LITE.ri*.8*fa)}"/>`;
 return s}
const circ=(p,r,c,o={})=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${o.raw?c:lit(c)}" ${o.nos?'':`stroke="${INK}" stroke-width="${OW}"`}/>`;
// ---------- definicoes dos personagens ----------
// hs: cibito (capuz) | spiky | buzz | curly | pony | bald | mohawk | side | bun | cap
const CD={
 CIB:{sk:'#f6c8a0',hc:'#2a1712',hs:'cibito',ic:'#141014',h:1},
 // escola
 PROF:{sk:'#e9b48e',hc:'#8c8c94',hs:'side',ic:'#3a2a1a',top:'#5b6d8a',bot:'#3b3f4f',sh:'#3a2a20',sleeve:'long',glasses:1,beard:'#8c8c94',h:1.06},
 AL1:{sk:'#8d5a3a',hc:'#151010',hs:'curly',top:'#e94f64',bot:'#2f3e6e',sh:'#f2f2f2',sleeve:'short',h:.93},
 AL2:{sk:'#f3cda8',hc:'#d9892b',hs:'pony',top:'#2ec4b6',bot:'#3a3f7a',sh:'#ffffff',sleeve:'short',ic:'#2a8a4a',h:.92},
 AL3:{sk:'#e8b088',hc:'#2a1d18',hs:'spiky',top:'#ffbe0b',bot:'#344',sh:'#c33',sleeve:'short',glasses:1,h:.94},
 AL4:{sk:'#c98b5b',hc:'#3a2418',hs:'bun',top:'#7a5cff',bot:'#2b2b3a',sh:'#fff',sleeve:'short',h:.92},
 AL5:{sk:'#f2c29a',hc:'#a33a2a',hs:'buzz',top:'#4caf50',bot:'#2a2a38',sh:'#333',sleeve:'short',h:.95},
 AL6:{sk:'#6b4428',hc:'#0e0b0b',hs:'mohawk',top:'#ff7a2f',bot:'#2b2b3a',sh:'#eee',sleeve:'short',h:.94},
 AL7:{sk:'#f6d2b0',hc:'#1a1a1a',hs:'pony',top:'#ff9f1c',bot:'#3a3f7a',sh:'#fff',sleeve:'short',ic:'#3a2a1a',h:.92},
 AL8:{sk:'#b0764e',hc:'#2a1a12',hs:'spiky',top:'#e8e8ee',bot:'#2b2b3a',sh:'#c33',sleeve:'short',h:.95},
 AL9:{sk:'#e8b88f',hc:'#6b3a1e',hs:'curly',top:'#3d7cf0',bot:'#2b2b3a',sh:'#fff',sleeve:'short',h:.93},
 AL10:{sk:'#8d5a3a',hc:'#111',hs:'bun',top:'#ff5d8f',bot:'#3a3f7a',sh:'#fff',sleeve:'short',h:.92},
 // corredores (camiseta regata, short, tenis e numero de peito)
 RN1:{sk:'#c98b5b',hc:'#1a1210',hs:'buzz',top:'#1fb45a',trim:'#0b6b33',bot:'#151a22',sh:'#3fa9ff',num:'2',sleeve:'tank',h:1.12,build:.95},   // alto: passos gigantes
 RN2:{sk:'#f0c29c',hc:'#e0b040',hs:'spiky',top:'#2d6cdf',trim:'#ffd23a',bot:'#1d2c6a',sh:'#ff4d5a',num:'4',sleeve:'tank',h:1.0},                 // corre de costas
 RN3:{sk:'#8a5634',hc:'#120d0c',hs:'curly',top:'#ff7b1c',trim:'#fff',bot:'#2a2a33',sh:'#f2f2f2',num:'5',sleeve:'tank',h:1.02,build:1.1},          // bracos exagerados
 RN4:{sk:'#f6d2b0',hc:'#b8341f',hs:'pony',top:'#9b3dff',trim:'#ff7ad9',bot:'#24183a',sh:'#2bd9c4',num:'6',sleeve:'tank',h:.98,headband:'#ff3b6b'}, // zigue-zague
 RN5:{sk:'#f2c29a',hc:'#3a2418',hs:'side',top:'#e0263a',trim:'#fff',bot:'#151a22',sh:'#fff',num:'3',sleeve:'tank',h:1.0},
 RN6:{sk:'#6b4428',hc:'#0e0b0b',hs:'buzz',top:'#f2f2f2',trim:'#1d4fd8',bot:'#1d4fd8',sh:'#ffd23a',num:'7',sleeve:'tank',h:1.04},
 // lutadores (sem camisa ou regata, shorts de boxe, luvas, bandagens, botas)
 BX1:{sk:'#b97a4f',hc:'#1b120f',hs:'buzz',top:null,bot:'#c8202c',trim:'#ffd23a',sh:'#1b1b22',glove:'#d42030',h:1.12,build:1.25,boxer:1,beard:'#1b120f'},
 BX2:{sk:'#f0c29c',hc:'#d99a2b',hs:'mohawk',top:null,bot:'#1d4fd8',trim:'#fff',sh:'#f2f2f2',glove:'#1d4fd8',h:1.0,build:1.05,boxer:1},
 BX3:{sk:'#7a4a2c',hc:'#0e0a0a',hs:'bald',top:'#151515',bot:'#151515',trim:'#d4af37',sh:'#151515',glove:'#111',h:1.05,build:1.15,boxer:1,sleeve:'tank'},
 BX4:{sk:'#e7b48c',hc:'#5a3018',hs:'spiky',top:null,bot:'#18a058',trim:'#fff',sh:'#fff',glove:'#18a058',h:.95,build:1,boxer:1},          // uma perna so
 BX5:{sk:'#c98b5b',hc:'#2a1a14',hs:'curly',top:null,bot:'#7a2bd1',trim:'#ffd23a',sh:'#222',glove:'#7a2bd1',h:1.0,build:1.05,boxer:1},     // olhos fechados
 BX6:{sk:'#f6d2b0',hc:'#e3e0d8',hs:'side',top:null,bot:'#ff8a1c',trim:'#222',sh:'#eee',glove:'#ff8a1c',h:1.02,build:1,boxer:1},           // finge tropecar
 BX7:{sk:'#9a6240',hc:'#141010',hs:'pony',top:null,bot:'#e6e6e6',trim:'#e33',sh:'#e33',glove:'#e8e8e8',h:.98,build:1.05,boxer:1},           // gira
 CHP:{sk:'#6e4126',hc:'#0d0909',hs:'buzz',top:null,bot:'#111',trim:'#d4af37',sh:'#111',glove:'#c8a12c',h:1.18,build:1.35,boxer:1,beard:'#0d0909',belt:1}, // campeao
 REF:{sk:'#e9b48e',hc:'#555',hs:'side',top:'stripes',bot:'#1a1a1f',sh:'#111',sleeve:'short',bow:1,h:1.04},
 STR:{sk:'#c98b5b',hc:'#222',hs:'cap',top:'#203a7a',bot:'#203a7a',sh:'#fff',sleeve:'long',h:1.0},  // juiz de largada
 COA:{sk:'#d9a27a',hc:'#3a2a20',hs:'cap',top:'#c8202c',bot:'#222',sh:'#222',sleeve:'short',h:1.0,towel:1},
 // silhuetas de tinta (samurai com coque, cacador com rabo de cavalo)
 SAM:{sk:'#222',hc:'#111',hs:'bun',top:'#222',bot:'#222',sh:'#222',sleeve:'long',h:1.05},CAC:{sk:'#222',hc:'#111',hs:'pony',top:'#222',bot:'#222',sh:'#222',sleeve:'long',h:1.03},
};
// roupas do protagonista por cenario
const CIBO={escola:{top:'#1c1620',bot:'#2a1c18',sh:'#3a2418',sleeve:'short'},corrida:{top:'#1c1620',trim:'#e8b33a',bot:'#1a1418',sh:'#e8b33a',sleeve:'tank',num:'8'},
 luta:{top:null,bot:'#1c1620',trim:'#e8b33a',sh:'#1c1620',glove:'#1c1620',gtrim:'#e8b33a',boxer:1,sleeve:'tank'},casual:{top:'#1c1620',bot:'#2a1c18',sh:'#3a2418',sleeve:'short'}};
// ---------- cabeca: esfera 3D ----------
// Cada detalhe da cabeca (olhos, sobrancelhas, boca, orelhas, cabelo, capuz) tem um lugar na esfera:
// azimute th (0 = frente; + = direita da tela quando ele esta de frente) e elevacao ph (+ = para cima), em graus.
// A cabeca gira (yaw) e acena (nod) em 3D e cada detalhe e projetado: de lado, o olho de tras some atras da
// cabeca e o da frente encurta; o cabelo e o capuz cobrem sempre a mesma parte da esfera.
let RIGID=0;const nid=()=>'rg'+(++RIGID);
const HV={c:[0,0],r:1,cy:1,sy:0,cn:1,sn:0};
const hset=(c,r,yaw,nod)=>{HV.c=c;HV.r=r;HV.cy=Math.cos(yaw*D2R);HV.sy=Math.sin(yaw*D2R);HV.cn=Math.cos(nod*D2R);HV.sn=Math.sin(nod*D2R)};
const hcam=v=>{const y1=v[1]*HV.cn-v[2]*HV.sn,z1=v[1]*HV.sn+v[2]*HV.cn;return[v[0]*HV.cy+z1*HV.sy,y1,-v[0]*HV.sy+z1*HV.cy]};   // local -> camera (aceno, depois giro)
// ordem dos cachos do capuz/cabelo: olhando quase de frente (|giro| < HDZ) a ordem fica a do lado para onde a cabeca
// virou por ultimo (HSG, calculado com memoria no ensaio do plano); sem isso, cada micro-giro em volta de 0 invertia
// a sobreposicao de todos os cachos (o cabelo "piscava")
const HDZ=14;let HSG=0,HYW=0;
const hkey=(v,ny)=>{const z1=ny?v[2]:v[1]*HV.sn+v[2]*HV.cn;if(HSG&&Math.abs(HYW)<HDZ){const yv=HSG*HDZ*D2R;return -v[0]*Math.sin(yv)+z1*Math.cos(yv)}return -v[0]*HV.sy+z1*HV.cy};
const hcamY=v=>[v[0]*HV.cy+v[2]*HV.sy,v[1],-v[0]*HV.sy+v[2]*HV.cy];                                                       // so o giro (coisas que pendem)
const hloc=V=>{const x=V[0]*HV.cy-V[2]*HV.sy,z1=V[0]*HV.sy+V[2]*HV.cy;return[x,V[1]*HV.cn+z1*HV.sn,-V[1]*HV.sn+z1*HV.cn]}; // camera -> local
const hdir=(th,ph,R=1)=>{const t=th*D2R,p=ph*D2R;return[R*Math.sin(t)*Math.cos(p),R*Math.sin(p),R*Math.cos(t)*Math.cos(p)]};
const hs=V=>[HV.c[0]+V[0]*HV.r,HV.c[1]-V[1]*HV.r];
const thph=v=>{const L=Math.hypot(v[0],v[1],v[2])||1;return[Math.atan2(v[0],v[2])/D2R,Math.asin(Math.max(-1,Math.min(1,v[1]/L)))/D2R]};
const P2=p=>f1(p[0])+' '+f1(p[1]);
const cpath=(c,r)=>`M${f1(c[0]+r)} ${f1(c[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(c[0]-r)} ${f1(c[1])}A${f1(r)} ${f1(r)} 0 1 1 ${f1(c[0]+r)} ${f1(c[1])}Z`;
const hull=q=>{q=q.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of q){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=q.length-1;i>=0;i--){const p=q[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}lo.pop();up.pop();return lo.concat(up)};
// poligono convexo alargado d px para fora (cantos em esquadria, limitados)
const hoff=(H,d)=>{const n=H.length;if(n<3)return H;let ar=0;for(let i=0;i<n;i++){const a=H[i],b=H[(i+1)%n];ar+=a[0]*b[1]-b[0]*a[1]}const sg=ar>0?1:-1;
 const N=i=>{const a=H[i],b=H[(i+1)%n],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[sg*dy/L,-sg*dx/L]};
 return H.map((p,i)=>{const n1=N((i-1+n)%n),n2=N(i),k=Math.max(.3,1+n1[0]*n2[0]+n1[1]*n2[1]);return[p[0]+(n1[0]+n2[0])*d/k,p[1]+(n1[1]+n2[1])*d/k]})};
// parte visivel de uma regiao da esfera de raio R: bnd(u) -> [th,ph] da borda (laco fechado, u em 0..1), ins(th,ph) -> dentro?
// devolve contornos (listas de pontos de tela {x,y,lim,a,u}): trechos visiveis da borda + arcos do contorno da esfera (lim=1)
function hregP(bnd,ins,R=1,N=96){const r=HV.r*R,c=HV.c,P=[];for(let i=0;i<N;i++){const b=bnd(i/N);P.push(hcam(hdir(b[0],b[1])))}
 const an=V=>Math.atan2(-V[1],V[0]),insV=V=>{const q=thph(hloc(V));return ins(q[0],q[1])},lv=a=>[Math.cos(a),-Math.sin(a),0];
 const pb=(V,u)=>({x:c[0]+V[0]*r,y:c[1]-V[1]*r,lim:0,u}),pl=a=>({x:c[0]+Math.cos(a)*r,y:c[1]+Math.sin(a)*r,lim:1,a});
 const arc=(a0,a1,inc)=>{let d=inc?a1-a0:a0-a1;d=((d%(2*Math.PI))+2*Math.PI)%(2*Math.PI);const n=Math.max(1,Math.ceil(d/.07)),o=[];for(let k=1;k<n;k++)o.push(pl(a0+(inc?1:-1)*d*k/n));return o};
 const X=[];for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N];if((a[2]>=0)!=(b[2]>=0)){const k=a[2]/(a[2]-b[2]),x=a[0]+(b[0]-a[0])*k,y=a[1]+(b[1]-a[1])*k,L=Math.hypot(x,y)||1;X.push({i,en:a[2]<0,V:[x/L,y/L,0],u:(i+k)/N})}}
 const full=()=>{const o=[];for(let k=0;k<90;k++)o.push(pl(k/90*2*Math.PI));return o};
 if(!X.length){const li=insV([0,1,0]);if(P[0][2]>=0){const pg=P.map((V,i)=>pb(V,i/N));return li?[full(),pg]:[pg]}return li?[full()]:[]}
 const out=[],used=new Set();
 for(let guard=0;guard<8&&used.size<X.length;guard++){const s=X.findIndex((x,k)=>x.en&&!used.has(k));if(s<0)break;let k=s;const L=[pb(X[s].V,X[s].u)];
  for(let g=0;g<X.length;g++){const e=X[k];used.add(k);const k2=(k+1)%X.length,x2=X[k2];used.add(k2);
   for(let j=(e.i+1)%N,m=0;m<N;m++,j=(j+1)%N){L.push(pb(P[j],j/N));if(j==x2.i)break}
   L.push(pb(x2.V,x2.u));const a0=an(x2.V),inc=insV(lv(a0+.04));let best=-1,bd=1e9;
   X.forEach((y,q)=>{if(!y.en)return;let dd=inc?an(y.V)-a0:a0-an(y.V);dd=((dd%(2*Math.PI))+2*Math.PI)%(2*Math.PI);if(dd<1e-6)dd+=2*Math.PI;if(dd<bd){bd=dd;best=q}});
   if(best<0)break;L.push(...arc(a0,an(X[best].V),inc));if(best==s)break;L.push(pb(X[best].V,X[best].u));k=best}
  out.push(L)}
 return out}
const ptsD=S=>S.map(L=>'M'+L.map(p=>f1(p.x)+' '+f1(p.y)).join('L')+'Z').join('');
const hreg=(bnd,ins,R=1,N=96)=>ptsD(hregP(bnd,ins,R,N));
// regiao acima de uma "linha do cabelo" ph = fn(th)
const hcapP=(fn,R,N=96)=>hregP(u=>{const t=-180+360*u;return[t,fn(t)]},(t,p)=>p>fn(t),R,N),hcap=(fn,R,N)=>ptsD(hcapP(fn,R,N));
// contorno do cabelo deformado: espetos (spiky) ou cachos (curly) no contorno da cabeca e na franja
const tri=x=>{x=((x%1)+1)%1;return x<.5?x*2:2-x*2};
function hdeform(S,kind,r,ph){const sp=kind=='spiky';return S.map(L=>L.map(p=>{if(!p.lim)return p;const a=p.a,s=a*(sp?11:13)/(2*Math.PI)+ph,k=(sp?tri(s)*.36:Math.abs(Math.sin(s*Math.PI))*.17)*r*(.35+.65*Math.max(0,-Math.sin(a)));return{...p,x:p.x+Math.cos(a)*k,y:p.y+Math.sin(a)*k}}))}
// linhas do cabelo com franja espetada / em cachos (a borda e a mesma funcao usada para saber o que e cabelo)
const HLSP=t=>HLD(t)-8*(1-tri((t+180)/360*26)),HLCU=t=>HLD(t)-2-6*Math.abs(Math.sin((t+180)/360*30*Math.PI));
const hlf=(a,b,c)=>t=>{const u=t*D2R;return a+b*Math.cos(u)+c*Math.cos(2*u)};
const HLD=hlf(-9.75,43.5,-1.75),HLB=hlf(-1.25,37.5,-1.25); // cabelo comum, raspado
// recorte do cabelo em volta da orelha (azimute ~100): costeleta na frente, cabelo por cima e atras dela.
// Sem isso a linha do cabelo passava no meio da orelha e, de lado, a metade de baixo parecia um olho fechado.
// (um "calombo" suave somado a linha: sobe ate 14 graus em cima da orelha, mais curto na frente e mais longo atras, sem quinas)
const HEAR=fn=>t=>{const a=Math.abs(t),d=a-101,W=d<0?20:30;if(Math.abs(d)>=W)return fn(t);const w=Math.cos(Math.PI/2*d/W);return fn(t)+Math.max(0,14-fn(Math.sign(t)*101))*w*w};
// capuz do Cibito: cobre a cabeca inteira menos a abertura do rosto (superelipse em azimute x elevacao, em graus)
// assim, de lado e de costas, nao sobra pele descoberta na parte de baixo da cabeca
const HOA=78,HOC=-28,HOT=49,HOB=55,HON=4;
const hoTop=t=>HOC+HOT*Math.pow(1-Math.pow(Math.min(1,Math.abs(t)/HOA),HON),1/HON);
const hoIn=(t,p)=>Math.pow(Math.abs(t)/HOA,HON)+Math.pow(p>HOC?(p-HOC)/HOT:(HOC-p)/HOB,HON)<1;
const hoLoop=u=>{const s=u*2*Math.PI,c=Math.cos(s),si=Math.sin(s),k=2/HON;return[HOA*Math.sign(c)*Math.pow(Math.abs(c),k),HOC+(si>0?HOT:HOB)*Math.sign(si)*Math.pow(Math.abs(si),k)]};
// direcao da luz na tela para a sombra "cel" (sempre com um pouco de lado, para a sombra nao sumir com luz de cima)
const celDir=()=>{let [x,y]=LITE.ld;if(Math.abs(x)<.5)x=(x<0||x==0?-1:1)*.5;const L=Math.hypot(x,y)||1;return[x/L,y/L]};
// preenchimento com sombra propria (lado oposto a luz), luz de recorte e contorno; tudo recortado pela propria forma
function cel(d,col,sh,o={}){if(!d)return'';const id=nid(),L=celDir(),base=lit(col),dk=shade(base,o.k??.8);
 let s=`<clipPath id="${id}"><path d="${d}" clip-rule="evenodd"/></clipPath><path d="${d}" fill-rule="evenodd" fill="${dk}"/><g clip-path="url(#${id})"><path d="${d}" fill-rule="evenodd" fill="${base}" transform="translate(${f1(L[0]*sh)} ${f1(L[1]*sh)})"/>`;
 if(o.rim&&LITE.ri>0)s+=`<path d="${d}" fill="none" stroke="${LITE.rim}" stroke-width="${f1(o.rim)}" opacity="${(LITE.ri*.75).toFixed(2)}" transform="translate(${f1(-L[0]*o.rim*.6)} ${f1(-L[1]*o.rim*.6)})"/>`;
 s+=(o.inner||'')+'</g>';if(!o.nost)s+=`<path d="${d}" fill="none" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;return o.op!=null?`<g opacity="${o.op}">${s}</g>`:s}
// elipsoide (centro e semi-eixos locais, em raios da cabeca) projetado -> elipse SVG
function ell3(C,A,fill,o={}){const V=hcam(C),s=hs(V),B=A.map(hcam);let a=0,b=0,c=0;B.forEach(v=>{a+=v[0]*v[0];b-=v[0]*v[1];c+=v[1]*v[1]});
 const t=(a+c)/2,q=Math.sqrt(((a-c)/2)**2+b*b),l1=t+q,l2=Math.max(1e-6,t-q),an=Math.abs(b)<1e-9?(a>=c?0:90):Math.atan2(l1-a,b)/D2R,r=HV.r;
 return{z:V[2],s:`<ellipse cx="${f1(s[0])}" cy="${f1(s[1])}" rx="${f1(Math.sqrt(l1)*r)}" ry="${f1(Math.sqrt(l2)*r)}" transform="rotate(${f1(an)} ${f1(s[0])} ${f1(s[1])})" fill="${fill}" ${o.nos?'':`stroke="${INK}" stroke-width="${o.sw||OW}"`}/>`}}
// faixa visivel de um detalhe pintado na esfera entre os azimutes a0..a1, na elevacao ph -> {x0,x1,x,w,y,z} em px
function hfeat(a0,a1,ph,R=1){let x0=1e9,x1=-1e9,ys=0,n=0,zc=-2;for(let i=0;i<=8;i++){const t=a0+(a1-a0)*i/8,V=hcam(hdir(t,ph,R));if(i==4)zc=V[2];if(V[2]<0)continue;const s=hs(V);x0=Math.min(x0,s[0]);x1=Math.max(x1,s[0]);ys+=s[1];n++}
 if(n<2||x1-x0<HV.r*.015)return null;return{x0,x1,x:(x0+x1)/2,w:(x1-x0)/2,y:ys/n,z:zc}}
const hfv=(az,ph)=>{const a=hcam(hdir(az,ph+8)),b=hcam(hdir(az,ph-8));return Math.max(.3,Math.min(1.05,(a[1]-b[1])/(2*Math.sin(8*D2R))))};
// rosto: e (olhos: n w c h a s x d g l), m (boca: s g o t f l k w gr), b (sobrancelha: n u a w), lx/ly (olhar), talk (0..1)
function head(d,c,r,yaw,f,nod=0){hset(c,r,yaw,nod);HYW=yaw;const sk=d.sk,hc=d.hc,HS=d.hs;let B='',M='',T='',BR='',EA='';
 const front=[],behind=[]; // pecas soltas (rabo de cavalo, coque, espetos...) com profundidade
 // ===== cabelo / capuz: pecas de tras =====
 if(HS=='cibito'){ // capuz marrom: caimento sobre os ombros + cachos em volta do rosto
  const q=[];for(let i=0;i<28;i++){const a=i/28*2*Math.PI;q.push([c[0]+Math.cos(a)*r*1.08,c[1]+Math.sin(a)*r*1.08])}
  for(let i=0;i<20;i++){const a=i/20*2*Math.PI;q.push(hs(hcamY([.84*Math.cos(a),-1.2,-.42+.5*Math.sin(a)])))}
  B+=cel('M'+hull(q).map(P2).join('L')+'Z','#a8602a',r*.16);
  const cu=[];for(let i=0;i<7;i++){const a=Math.PI*.12+i/6*Math.PI*.76,L=[.98*Math.cos(a),-(.25+.62*Math.sin(a)),-.12];cu.push([hcamY(L),hkey(L,1)])}
  cu.sort((a,b)=>a[1]-b[1]).forEach(([V])=>B+=circ(hs(V),r*.26,hc))}
 if(HS=='pony'){const A=hcam(hdir(180,16,.97)),E=hcamY([.06*Math.sin(GT*2.1),-.95,-.34]),a=hs(A),e=hs([A[0]+E[0],A[1]+E[1],0]);
  const s=caps(a,e,r*.46,r*.3,hc,{nohl:1})+`<circle cx="${f1(a[0])}" cy="${f1(a[1])}" r="${f1(r*.13)}" fill="${lit(d.headband||'#e94f64')}" stroke="${INK}" stroke-width="${OW*.8}"/>`;(A[2]<0?behind:front).push([A[2],s])}
 if(HS=='bun'){const A=hcam(hdir(180,60,1.12));const s=cel(cpath(hs(A),r*.42),hc,r*.1);(A[2]<-.05?behind:front).push([A[2],s])}
 behind.sort((a,b)=>a[0]-b[0]).forEach(x=>{if(x[0]<.2)B+=x[1];else front.push(x)});
 // ===== orelhas humanas =====
 if(HS!='cibito')[-1,1].forEach(sd=>{const V=hcam(hdir(sd*100,-4,.97)),p=hs(V);if(V[2]<-.8)return;let e=V[2]>.3?`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="${f1(r*.16)}" ry="${f1(r*.22)}" fill="${lit(sk)}" stroke="${INK}" stroke-width="${OW}"/>`:circ(p,r*.2,sk);
  // a dobra interna so aparece quando a abertura da orelha (virada um pouco para a frente) olha para a camera; de costas ve-se o verso liso
  if(V[2]>.3&&hcam(hdir(sd*65,-4))[2]>.5){const fc=hs(hcam(hdir(0,0))),dr=Math.sign(fc[0]-p[0])||1;e+=`<path d="M${f1(p[0]+dr*r*.03)} ${f1(p[1]-r*.09)}Q${f1(p[0]-dr*r*.1)} ${f1(p[1])} ${f1(p[0]+dr*r*.03)} ${f1(p[1]+r*.09)}" fill="none" stroke="${shade(lit(sk),.7)}" stroke-width="2.5" stroke-linecap="round"/>`}
  // a orelha fica por cima do cabelo (ela sai da cabeca; o cabelo e recortado em volta dela). So o cabelo volumoso
  // (cacheado/espetado) cobre a orelha inteira, e ai ela fica por baixo.
  if(V[2]<.3)B+=e;else if(HS=='curly'||HS=='spiky')M+=e;else EA+=e});
 // ===== rosto =====
 // (olhos, boca e bochechas guardam a extensao: se algo passar da borda da cabeca, o rosto e recortado no circulo dela)
 const M0=M;M='';const EX=[],ex=(x,y,m=0)=>EX.push([x,y,m]);
 const e=f.e||'n';
 [-1,1].forEach(sd=>{const F=hfeat(sd>0?28:-56,sd>0?56:-28,-18.6);if(F){ex(F.x0,F.y);ex(F.x1,F.y);ex(F.x,F.y-r*.1);ex(F.x,F.y+r*.1)}if(F)M+=`<ellipse cx="${f1(F.x)}" cy="${f1(F.y)}" rx="${f1(F.w)}" ry="${f1(r*.1)}" fill="#ff6b8b" opacity=".35"/>`;
  if(F&&f.blush)M+=`<path d="M${f1(F.x-r*.12)} ${f1(F.y-r*.1)}l8 -8m4 8l8 -8" stroke="#e0405a" stroke-width="3"/>`});
 if(d.beard){const C=hdir(0,-72),up=[0,1,0],e1=norm(cross(up,C)),e2=cross(C,e1),cr=Math.cos(40*D2R),sr=Math.sin(40*D2R);
  const bd=hreg(u=>{const a=u*2*Math.PI;return thph([0,1,2].map(i=>C[i]*cr+(e1[i]*Math.cos(a)+e2[i]*Math.sin(a))*sr))},(t,p)=>{const v=hdir(t,p);return v[0]*C[0]+v[1]*C[1]+v[2]*C[2]>cr},1.03);
  if(bd)M+=cel(bd,d.beard,r*.12,{op:d.boxer?.8:1})}
 [-1,1].forEach(sd=>{const F=hfeat(sd*25-20,sd*25+20,2.3);if(!F)return;const x=F.x,rx=F.w,fv=hfv(sd*25,2.3),ry=r*.38*fv,ey=F.y+(f.ny||0);ex(x-rx,ey,OW*.5);ex(x+rx,ey,OW*.5);ex(x,ey-ry,OW*.5);ex(x,ey+ry,OW*.5);
  if(e=='c'||e=='h'){M+=`<path d="M${f1(x-rx)} ${f1(ey+(e=='h'?4:0))}Q${f1(x)} ${f1(ey+(e=='h'?-ry*.7:ry*.5))} ${f1(x+rx)} ${f1(ey+(e=='h'?4:0))}" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.6)}" stroke-linecap="round"/>`;return}
  if(e=='s'){let sp='';const m=Math.min(rx,ry)*.85;for(let j=0;j<=36;j++){const a=j*.5+GT*9*sd,rr=j/36;sp+=(j?'L':'M')+f1(x+Math.cos(a)*rr*m*rx/Math.min(rx,ry))+' '+f1(ey+Math.sin(a)*rr*m)}M+=`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fff" stroke="${INK}" stroke-width="${OW}"/><path d="${sp}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;return}
  if(e=='x'){M+=`<path d="M${f1(x-rx*.6)} ${f1(ey-ry*.5)}L${f1(x+rx*.6)} ${f1(ey+ry*.5)}M${f1(x+rx*.6)} ${f1(ey-ry*.5)}L${f1(x-rx*.6)} ${f1(ey+ry*.5)}" stroke="${INK}" stroke-width="${f1(OW*1.5)}" stroke-linecap="round"/>`;return}
  const big=e=='w';M+=`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(big?ry*1.12:ry)}" fill="#fff" stroke="${INK}" stroke-width="${OW}"/>`;
  const pr=r*(big?.11:.17),Vp=hcam(hdir(sd*25+(f.lx||0)*13,2.3-(f.ly||0)*11-(big?0:2),1));
  if(Vp[2]>.04){let [px,py]=hs(Vp);py+=(f.ny||0);const prx=pr*Math.max(.38,Math.min(1,Vp[2]*1.15)),pry=pr*Math.max(.6,fv);px=Math.max(x-rx+prx*.7,Math.min(x+rx-prx*.7,px));
   const ic=e=='g'?'#ffb21e':(d.ic||'#3a2618');M+=`<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(prx)}" ry="${f1(pry)}" fill="${ic}"/><ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(prx*.52)}" ry="${f1(pry*.52)}" fill="${e=='g'?'#7a3a00':INK}"/><circle cx="${f1(px+prx*.35)}" cy="${f1(py-pry*.4)}" r="${f1(pr*.3*Math.max(.6,prx/pr))}" fill="#fff"/>`;
   if(e=='g')M+=`<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(prx*1.6)}" ry="${f1(pry*1.6)}" fill="none" stroke="#ffd46b" stroke-width="2.5" opacity=".9"/>`}
  if(e=='a'||e=='d'){const t=e=='a'?.42:.25;M+=`<path d="M${f1(x-rx-2)} ${f1(ey-ry-2)}L${f1(x+rx+2)} ${f1(ey-ry-2)}L${f1(x+rx+2)} ${f1(ey-ry+ry*2*t*(sd>0?.6:1.4))}L${f1(x-rx-2)} ${f1(ey-ry+ry*2*t*(sd>0?1.4:.6))}Z" fill="${lit(sk)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`}
  if(e=='l'){M+=`<path d="M${f1(x-rx-2)} ${f1(ey-ry-2)}H${f1(x+rx+2)}V${f1(ey-ry*.1)}H${f1(x-rx-2)}Z" fill="${lit(sk)}" stroke="${INK}" stroke-width="${OW}"/>`}});
 if(d.glasses){const L=[];[-1,1].forEach(sd=>{const F=hfeat(sd*25-24,sd*25+24,2.3);if(F&&F.w>r*.07)L.push([sd,F])});
  L.forEach(([sd,F])=>{M+=`<rect x="${f1(F.x0-r*.02)}" y="${f1(F.y-r*.3)}" width="${f1(F.x1-F.x0+r*.04)}" height="${f1(r*.56)}" rx="${f1(Math.min(r*.14,(F.x1-F.x0)/2))}" fill="rgba(200,230,255,.18)" stroke="#2a2a33" stroke-width="${f1(OW*1.1)}"/>`;
   const P=[];for(let a=sd*49;Math.abs(a)<=96;a+=sd*6){const V=hcam(hdir(a,8,1.01));if(V[2]<0)break;P.push(hs(V))}if(P.length>1)M+=`<path d="M${P.map(P2).join('L')}" fill="none" stroke="#2a2a33" stroke-width="3"/>`});
  if(L.length==2){const a=L[0][1],b=L[1][1];M+=`<path d="M${f1(a.x1+r*.02)} ${f1(a.y-r*.1)}L${f1(b.x0-r*.02)} ${f1(b.y-r*.1)}" stroke="#2a2a33" stroke-width="3"/>`}}
 // boca
 const MF=hfeat(-17,17,-27);if(MF){const m=f.m||'s',mx=MF.x,my=MF.y,mw=Math.max(MF.w,r*.06),tk=f.talk||0,fv=hfv(0,-27);ex(mx-mw,my,OW);ex(mx+mw,my,OW);ex(mx,my+r*.3*fv,OW);
  if(tk>.02||m=='t'){const oh=r*(.05+.22*tk)*fv;M+=`<path d="M${f1(mx-mw)} ${f1(my-2)}Q${f1(mx)} ${f1(my-6)} ${f1(mx+mw)} ${f1(my-2)}Q${f1(mx+mw*.8)} ${f1(my+oh)} ${f1(mx)} ${f1(my+oh+3)}Q${f1(mx-mw*.8)} ${f1(my+oh)} ${f1(mx-mw)} ${f1(my-2)}Z" fill="#7a1a30" stroke="${INK}" stroke-width="${OW}"/>${oh>8?`<ellipse cx="${f1(mx)}" cy="${f1(my+oh*.6)}" rx="${f1(mw*.45)}" ry="${f1(oh*.3)}" fill="#ff7a8a"/>`:''}`}
  else if(m=='s')M+=`<path d="M${f1(mx-mw)} ${f1(my-4)}Q${f1(mx)} ${f1(my+r*.32*fv)} ${f1(mx+mw)} ${f1(my-4)}Z" fill="#7a1a30" stroke="${INK}" stroke-width="${OW}"/><path d="M${f1(mx-mw*.45)} ${f1(my+r*.12*fv)}Q${f1(mx)} ${f1(my+r*.05*fv)} ${f1(mx+mw*.45)} ${f1(my+r*.12*fv)}" stroke="#ff7a8a" stroke-width="5" fill="none"/>`;
  else if(m=='g'||m=='gr')M+=`<rect x="${f1(mx-mw*1.1)}" y="${f1(my-r*.08)}" width="${f1(mw*2.2)}" height="${f1(r*.2)}" rx="5" fill="#fff" stroke="${INK}" stroke-width="${OW}"/><path d="M${f1(mx-mw*1.1)} ${f1(my+r*.02)}H${f1(mx+mw*1.1)}${[-.5,0,.5].map(k=>`M${f1(mx+mw*k*1.1)} ${f1(my-r*.08)}V${f1(my+r*.12)}`).join('')}" stroke="${INK}" stroke-width="2"/>`;
  else if(m=='o')M+=`<ellipse cx="${f1(mx)}" cy="${f1(my+r*.05)}" rx="${f1(mw*.5)}" ry="${f1(r*.16*fv)}" fill="#7a1a30" stroke="${INK}" stroke-width="${OW}"/>`;
  else if(m=='f')M+=`<path d="M${f1(mx-mw*.8)} ${f1(my+6)}Q${f1(mx)} ${f1(my-8)} ${f1(mx+mw*.8)} ${f1(my+6)}" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.3)}" stroke-linecap="round"/>`;
  else if(m=='w')M+=`<path d="M${f1(mx-mw)} ${f1(my)}q${f1(mw/4)} -6 ${f1(mw/2)} 0t${f1(mw/2)} 0t${f1(mw/2)} 0t${f1(mw/2)} 0" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.2)}" stroke-linecap="round"/>`;
  else if(m=='k')M+=`<path d="M${f1(mx-mw*.7)} ${f1(my+2)}Q${f1(mx+mw*.1)} ${f1(my+8)} ${f1(mx+mw*.9)} ${f1(my-6)}" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.3)}" stroke-linecap="round"/>`;
  else M+=`<path d="M${f1(mx-mw*.6)} ${f1(my+2)}H${f1(mx+mw*.6)}" stroke="${INK}" stroke-width="${f1(OW*1.3)}" stroke-linecap="round"/>`}
 if(EX.some(([x,y,m])=>Math.hypot(x-c[0],y-c[1])+m>r-OW*.5)){const id=nid();M=`<clipPath id="${id}"><path d="${cpath(c,r-OW*.5)}"/></clipPath><g clip-path="url(#${id})">${M}</g>`}
 M=M0+M;
 // ===== cabelo / capuz: por cima =====
 if(HS=='cibito'){
  const ear=sd=>{const m=v=>[v[0]*sd,v[1],v[2]],b1=m([.45,.75,.632]),b2=m([.92,.55,.129]),tp=m([.98,1.55,.38]);let n=norm(cross(sub(b2,b1),sub(tp,b1)));if(n[2]<0)n=scl(n,-1);
   // orelha com espessura que afina ate a ponta (de perfil vira um triangulo, nao um palito)
   const cen=[0,1,2].map(i=>(b1[i]+b2[i]+tp[i])/3),pts=[b1,tp,b2].concat([b1,b2].map(v=>add(v,scl(n,-.1))),[add(tp,scl(n,-.03)),add(scl(add(b1,b2),.5),scl(n,-.24))]).map(v=>hs(hcam(v))),nz=hcam(n)[2];
   let s=`<path d="M${hull(pts).map(P2).join('L')}Z" fill="${lit('#a8602a')}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
   if(nz>.1){const inn=[b1,tp,b2].map(v=>hs(hcam(add(cen,scl(sub(v,cen),.6)))));s+=`<path d="M${inn.map(P2).join('L')}Z" fill="${lit('#f0a98a')}" opacity="${cl((nz-.1)*5).toFixed(2)}"/>`}
   return[hcam(cen)[2],s]};
  T+=[ear(-1),ear(1)].sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
  const C=hdir(0,60,.9),nn=norm([0,.2,.98]),a1=[.56,0,0],a2=scl(norm(cross(nn,[1,0,0])),-.27),ln=.36,F=add(C,scl(nn,ln)),ring=(O,k=1)=>{const o=[];for(let q=0;q<24;q++){const t=q/24*2*Math.PI;o.push(hs(hcam(add(O,add(scl(a1,k*Math.cos(t)),scl(a2,k*Math.sin(t)))))))}return o};
  const RV=[[0,.92],[.3,1],[.65,.98],[1,.9]].map(([u,k])=>{const O=add(C,scl(nn,ln*u)),o=[];for(let q=0;q<24;q++){const t=q/24*2*Math.PI;o.push(hcam(add(O,add(scl(a1,k*Math.cos(t)),scl(a2,k*Math.sin(t))))))}return o});
  const nz=hcam(nn)[2],sz=hcam(C)[2],RS=RV.flat().map(hs);let snS=`<path d="M${hull(RS).map(P2).join('L')}Z" fill="${lit(shade('#f6c8a0',.86))}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  if(nz>0){snS+=`<path d="M${ring(F,.9).map(P2).join('L')}Z" fill="${lit('#f6c8a0')}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;if(nz>.12)[-1,1].forEach(sd=>{snS+=ell3(add(F,[.19*sd,0,0]),[[.07,0,0],scl(a2,.36),scl(nn,.02)],INK,{nos:1}).s})}
  const tb=hcam(hdir(0,84,1.07)),tt=hcam(hdir(0,84,1.8)),tbs=hs(tb),tts=hs(tt),tw=r*.2,dx=tts[0]-tbs[0],dy=tts[1]-tbs[1],dl=Math.hypot(dx,dy)||1,ux=dx/dl,uy=dy/dl,vx=-uy,vy=ux;
  const TP=(s,t)=>[tbs[0]+ux*dl*s+vx*tw*t,tbs[1]+uy*dl*s+vy*tw*t],tuft=`<path d="M${[TP(0,-1),TP(.92,-.8),TP(.62,-.3),TP(1,.05),TP(.66,.45),TP(.9,.9),TP(0,1)].map(P2).join('L')}Z" fill="${lit(hc)}" stroke="${INK}" stroke-width="${f1(OW*.8)}" stroke-linejoin="round"/>`;
  // focinho sempre opaco e desenhado por cima, mas recortado: some o que fica escondido pelo capuz (atras da superficie da
  // esfera, dentro do disco), a menos que a parte visivel do proprio focinho cubra o lugar. Muda aos poucos ao girar (sem
  // pulo nem "fantasma"); os recortes sao alargados pela espessura do traco para nao sobrar contorno solto
  const vis=V=>V[2]-.5*Math.sqrt(Math.max(0,1.1664-V[0]*V[0]-V[1]*V[1])),NP=[],FP=[];
  RV.forEach((Rg,j)=>Rg.forEach((V,q)=>{const g=vis(V);(g>=0?NP:FP).push(V);[Rg[(q+1)%24]].concat(j<3?[RV[j+1][q]]:[]).forEach(W=>{const h=vis(W);if((g>=0)!=(h>=0)){const k=g/(g-h),X=[0,1,2].map(i=>V[i]+(W[i]-V[i])*k);NP.push(X);FP.push(X)}})}));
  let snF=snS;if(FP.length>2){const id=nid(),big=`M${f1(c[0]-4*r)} ${f1(c[1]-4*r)}h${f1(8*r)}v${f1(8*r)}h${f1(-8*r)}Z`,hp=P=>'M'+hoff(hull(P.map(hs)),OW*.6).map(P2).join('L')+'Z';
   snF=`<clipPath id="${id}"><path d="${big}${cpath(c,r*1.08+OW*.5)}" clip-rule="evenodd"/><path d="${big}${hp(FP)}" clip-rule="evenodd"/>${NP.length>2?`<path d="${hp(NP)}"/>`:''}</clipPath><g clip-path="url(#${id})">${snS}</g>`}
  if(tb[2]<0)T+=tuft;
  const HP=hregP(hoLoop,(t,p)=>!hoIn(t,p),1.08,120),lin=HP.map(L=>{let d='',on=false;L.forEach(p=>{if(!p.lim){d+=(on?'L':'M')+f1(p.x)+' '+f1(p.y);on=true}else on=false});return d}).join('');
  T+=cel(ptsD(HP),'#a8602a',r*.2,{rim:r*.05,inner:lin?`<path d="${lin}" fill="none" stroke="${lit('#c98447')}" stroke-width="${f1(r*.2)}" stroke-linejoin="round"/>`:''});
  const fc=[];for(let i=0;i<5;i++){const th=(i-2)*24,Lc=hdir(th,hoTop(th)+8-(i%2)*3,1.04),V=hcam(Lc);if(V[2]>.05)fc.push([V,hkey(Lc,0)])}fc.sort((a,b)=>a[1]-b[1]).forEach(([V])=>T+=circ(hs(V),r*.2,hc));
  if(sz<0)T+=snF;if(tb[2]>=0)T+=tuft;if(sz>=0)T+=snF}
 else if(HS=='buzz')T+=cel(hcap(HLB,1.01),hc,r*.18,{op:.93});
 else if(HS=='mohawk'){T+=cel(hcap(HLB,1.0),hc,r*.16,{op:.45,nost:1});const m=be=>[0,Math.sin(be*D2R),Math.cos(be*D2R)],X1=hcam([1,0,0]),t=Math.max(2,2*.2*r*Math.hypot(X1[0],X1[1]));
  // a crista e dividida: a parte que fica atras da cabeca e desenhada antes do rosto (escondida por ele)
  const crest=(b0,b1)=>{const bs=[],tp=[],n=Math.max(2,Math.round((b1-b0)/7.2));for(let i=0;i<=n;i++){const be=b0+(b1-b0)*i/n,u=(be-50)/115,k=Math.round(u*16),h=(.12+.4*Math.pow(Math.sin(Math.PI*Math.min(1,Math.max(0,u))),.6))*(k%2?1:.42);bs.push(hs(hcam(scl(m(be),.97))));tp.push(hs(hcam(scl(m(be+5),1+h))))}
   const dd='M'+bs.concat(tp.reverse()).map(P2).join('L')+'Z';return`<path d="${dd}" fill="${INK}" stroke="${INK}" stroke-width="${f1(t+2*OW)}" stroke-linejoin="round"/><path d="${dd}" fill="${lit(hc)}" stroke="${lit(hc)}" stroke-width="${f1(t)}" stroke-linejoin="round"/>`};
  let bk=null;for(let be=56;be<=165;be+=1){const z=hcam(m(be))[2]<-.15;if(bk==null)bk=[z,be];else if(z!=bk[0]){bk.push(be);break}}
  const sp=bk&&bk.length==3?bk[2]:null,front0=hcam(m(56))[2]>=-.15;
  if(sp==null){if(front0)T+=crest(56,165);else B+=crest(56,165)}else{const A=crest(56,sp+4),Bc=crest(sp-4,165);if(front0){B+=Bc;T+=A}else{B+=A;T+=Bc}}}
 else if(HS=='cap'){const cc=d.top||'#c33',fn=t=>20+6*Math.cos(t*D2R);T+=cel(hcap(HEAR(HLB),1.02,160),hc,r*.15);
  const inn=[],out=[],ob=[];for(let i=0;i<=12;i++){const th=-72+144*i/12,p=hdir(th,fn(th),1.1),L=.66*Math.cos(th*D2R*1.2),o=[p[0]*(1+.15*L),p[1]-.16*L,p[2]+L];inn.push(hs(hcam(p)));out.push(hs(hcam(o)));ob.push(hs(hcam([o[0],o[1]-.07,o[2]])))}
  const brim=`<path d="M${hull(inn.concat(out,ob)).map(P2).join('L')}Z" fill="${lit(shade(cc,.7))}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/><path d="M${inn.concat(out.slice().reverse()).map(P2).join('L')}Z" fill="${lit(shade(cc,.88))}" stroke="${INK}" stroke-width="${f1(OW*.8)}" stroke-linejoin="round"/>`,bz=hcam(hdir(0,0,1))[2];
  if(bz<-.2)T+=brim;T+=cel(hcap(fn,1.1),cc,r*.2,{rim:r*.05});const tb=hcam(hdir(0,90,1.1));T+=`<circle cx="${f1(hs(tb)[0])}" cy="${f1(hs(tb)[1])}" r="${f1(r*.08)}" fill="${lit(cc)}" stroke="${INK}" stroke-width="2.5"/>`;if(bz>=-.2)T+=brim}
 else if(HS=='curly')T+=cel(ptsD(hdeform(hcapP(HLCU,1.1,240),'curly',r,-yaw/90)),hc,r*.2,{rim:r*.04});
 else if(HS=='spiky')T+=cel(ptsD(hdeform(hcapP(HLSP,1.05,240),'spiky',r,-yaw/90)),hc,r*.2,{rim:r*.04});
 else if(HS=='side')T+=cel(hcap(HEAR(t=>HLD(t)+9*Math.sin(t*D2R)),1.07,160),hc,r*.2,{rim:r*.04});
 else if(HS=='pony'||HS=='bun')T+=cel(hcap(HEAR(HLD),1.05,160),hc,r*.2,{rim:r*.04});
 T+=EA+front.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join('');
 if(d.headband){let dd='',on=false;for(let i=0;i<=60;i++){const th=-180+360*i/60,V=hcam(hdir(th,24+8*Math.cos(th*D2R),1.07));if(V[2]>=-.03){dd+=(on?'L':'M')+P2(hs(V));on=true}else on=false}
  if(dd)T+=`<path d="${dd}" fill="none" stroke="${lit(d.headband)}" stroke-width="${f1(r*.18)}" stroke-linecap="butt" stroke-linejoin="round"/>`}
 // sobrancelhas (por cima da franja)
 if(HS!='cibito'){const b=f.b||'n';[-1,1].forEach(sd=>{const F=hfeat(sd*28-20,sd*28+20,31);if(!F)return;const y=F.y+(f.by||0);const [y1,y2]=b=='u'?[-10,-10]:b=='a'?[sd>0?-4:8,sd>0?8:-4]:b=='w'?[sd>0?6:-6,sd>0?-6:6]:[0,0];
  let s=`<path d="M${f1(F.x0)} ${f1(y+(sd<0?y1:y2))}L${f1(F.x1)} ${f1(y+(sd<0?y2:y1))}" stroke="${shade(hc,hx(hc).reduce((s,v)=>s+v,0)>330?.55:.9)}" stroke-width="${f1(r*.11)}" stroke-linecap="round"/>`;
  // perto do contorno a ponta redonda saia para fora da cabeca: recorta no circulo da cabeca so quando isso acontece
  const out=[[F.x0,y+(sd<0?y1:y2)],[F.x1,y+(sd<0?y2:y1)]].some(p=>Math.hypot(p[0]-c[0],p[1]-c[1])+r*.055>r);
  if(out){const id=nid();s=`<clipPath id="${id}"><path d="${cpath(c,r)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`}BR+=s})}
 let X='';if(f.sweat)[1,-1].slice(0,f.sweat).forEach((sd,i)=>{const V=hcam(hdir(sd*64,20,1.02));if(V[2]<.08)return;const p=hs(V),dx=p[0]-c[0],dy=p[1]-c[1],dl=Math.hypot(dx,dy)||1;
  X+=`<path transform="translate(${f1(p[0]+dx/dl*r*.14)} ${f1(p[1]+dy/dl*r*.06+((GT*1.5+i*.5)%1)*r*.5)})" d="M0-12Q9 3 0 9Q-9 3 0-12Z" fill="#9ad6ff" stroke="${INK}" stroke-width="2.5" opacity="${cl((V[2]-.08)*6).toFixed(2)}"/>`});
 let G='';if(d.goggles){const dn=d.goggles=='down',ph0=dn?3:36,lr=11;let dd='',on=false;
  for(let a=-120;a<=120;a+=5){const V=hcam(hdir(a,ph0,1.03));if(V[2]>-.04){dd+=(on?'L':'M')+P2(hs(V));on=true}else on=false}
  if(dd)G+=`<path d="${dd}" fill="none" stroke="${INK}" stroke-width="${f1(r*.12+2*OW)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${dd}" fill="none" stroke="${lit('#3b414d')}" stroke-width="${f1(r*.12)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  [-1,1].map(sd=>[sd,hcam(hdir(sd*24,ph0,1.05))]).sort((a,b)=>a[1][2]-b[1][2]).forEach(([sd,Cn])=>{if(Cn[2]<.06)return;const L=[];for(let q=0;q<22;q++){const a=q/22*2*Math.PI;L.push(hs(hcam(hdir(sd*24+lr*1.15*Math.cos(a),ph0+lr*Math.sin(a),1.07))))}
   const d0='M'+L.map(P2).join('L')+'Z',cc=hs(Cn);G+=`<path d="${d0}" fill="${dn?'rgba(130,215,255,.30)':lit('#62c4f2')}" stroke="${INK}" stroke-width="${f1(r*.07+2*OW)}" stroke-linejoin="round"/><path d="${d0}" fill="none" stroke="${lit('#b9c3d1')}" stroke-width="${f1(r*.07)}" stroke-linejoin="round"/>`;
   G+=`<ellipse cx="${f1(cc[0]-r*.06)}" cy="${f1(cc[1]-r*.07)}" rx="${f1(r*.07*Math.max(.3,Cn[2]))}" ry="${f1(r*.04)}" fill="#fff" opacity=".85"/>`})}
 return B+cel(cpath(c,r),sk,r*.22,{rim:r*.05})+M+(HS=='cap'?BR+T:T+BR)+G+X}
// ---------- personagem completo ----------
// o: {pose, yaw (graus em relacao a camera: 0 = de frente, 90 = olhando para a direita da tela), face, outfit, glow (0..1 dourado)}
function charSVG(key,o){const d={...CD[key],...(o.outfit||{})},p=fillP(o.pose||{}),J=solve(p),yaw=(o.yaw||0)*D2R,cy=Math.cos(yaw),sy=Math.sin(yaw),bu=d.build||1;
 const pr=v=>[v[0]*cy+v[2]*sy,-v[1],v[2]*cy-v[0]*sy];const Q={};for(const k in J)Q[k]=pr(J[k]);
 const items=[];const add_=(z,s,k)=>items.push([z,s,k]);const zm=(...ks)=>ks.reduce((a,k)=>a+Q[k][2],0)/ks.length;
 const skin=d.sk,top=d.top,bot=d.bot||'#333',shoe=d.sh||'#eee';
 // pernas
 ['L','R'].forEach(k=>{const z=zm('H'+k,'K'+k,'A'+k),H=Q['H'+k],K=Q['K'+k],A=Q['A'+k],T=Q['T'+k];const legc=d.boxer||d.sleeve=='tank'||d.shorts?skin:bot;
  let s=caps(K,A,27*bu,21*bu,legc,{rim:1})+caps(H,K,35*bu,27*bu,legc,{rim:1});
  if(d.boxer||d.sleeve=='tank'){const fr=d.boxer?.62:.5,mid=[lp(H[0],K[0],fr),lp(H[1],K[1],fr)],dx=mid[0]-H[0],dy=mid[1]-H[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,w0=(d.boxer?26:21)*bu,w1=(d.boxer?25:20)*bu;
   s+=`<path d="M${f1(H[0]+nx*w0-dx*.25)} ${f1(H[1]+ny*w0-dy*.25)}L${f1(mid[0]+nx*w1)} ${f1(mid[1]+ny*w1)}L${f1(mid[0]-nx*w1)} ${f1(mid[1]-ny*w1)}L${f1(H[0]-nx*w0-dx*.25)} ${f1(H[1]-ny*w0-dy*.25)}Z" fill="${lit(bot)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
   s+=`<path d="M${f1(H[0]+nx*w0*.35)} ${f1(H[1]+ny*w0*.35)}L${f1(mid[0]+nx*w1*.35)} ${f1(mid[1]+ny*w1*.35)}" stroke="${mixC(lit(bot),'#ffffff',.3)}" stroke-width="${f1(w1*.25)}" stroke-linecap="round" opacity=".45"/>`;
   if(d.trim)s+=`<path d="M${f1(mid[0]+nx*(w1-1)-dx*.07)} ${f1(mid[1]+ny*(w1-1)-dy*.07)}L${f1(mid[0]-nx*(w1-1)-dx*.07)} ${f1(mid[1]-ny*(w1-1)-dy*.07)}" stroke="${lit(d.trim)}" stroke-width="${f1(d.boxer?8:5)}"/>`}
  if(d.boxer)s+=caps([lp(K[0],A[0],.55),lp(K[1],A[1],.55)],A,24*bu,23*bu,shoe,{nohl:1});
  else if(d.sleeve=='tank'||d.shorts)s+=caps([lp(K[0],A[0],.7),lp(K[1],A[1],.7)],A,20,19,'#f4f4f4',{nohl:1});
  // pe / tenis
  const fl=Math.hypot(T[0]-A[0],T[1]-A[1]);s+=caps([A[0],A[1]+3],[T[0],T[1]+3],22,18,shoe,{nohl:1});if(fl>8&&!d.boxer)s+=`<path d="M${f1(A[0])} ${f1(A[1]+12)}L${f1(T[0])} ${f1(T[1]+11)}" stroke="${lit('#ffffff')}" stroke-width="4" stroke-linecap="round" opacity=".8"/>`;
  if(d.suit)s+=`<path d="M${f1(H[0])} ${f1(H[1])}L${f1(K[0])} ${f1(K[1])}L${f1(A[0])} ${f1(A[1])}" stroke="${d.suit}" stroke-width="5" fill="none" stroke-linejoin="round" opacity=".9"/>`;
  if(d.frost>0)s+=FROST([H,K,A],d.frost,k=="L"?1:2);
  add_(z-2,s)});
 // tronco (elipse em corte: largura projetada depende do giro)
 const wS=Math.hypot(SK.shw*bu*Math.cos(yaw+p.twist*D2R),20*bu*Math.sin(yaw+p.twist*D2R))+14*bu,wH=Math.hypot((SK.hpw+10)*bu*Math.cos(yaw),18*bu*Math.sin(yaw))+4,N=Q.N,P=Q.P;
 const ax=[N[0]-P[0],N[1]-P[1]],al=Math.hypot(...ax)||1,nx=-ax[1]/al,ny=ax[0]/al;
 const torD=(ex=0)=>`M${f1(P[0]+nx*wH)} ${f1(P[1]+ny*wH+ex)}C${f1(P[0]+nx*wH*1.1+ax[0]*.5)} ${f1(P[1]+ny*wH+ax[1]*.5)} ${f1(N[0]+nx*wS*1.08-ax[0]*.12)} ${f1(N[1]+ny*wS-ax[1]*.12)} ${f1(N[0]+nx*wS*.9+ax[0]*.06)} ${f1(N[1]+ny*wS*.9+ax[1]*.06)}Q${f1(N[0]+ax[0]*.12)} ${f1(N[1]+ax[1]*.12)} ${f1(N[0]-nx*wS*.9+ax[0]*.06)} ${f1(N[1]-ny*wS*.9+ax[1]*.06)}C${f1(N[0]-nx*wS*1.08-ax[0]*.12)} ${f1(N[1]-ny*wS-ax[1]*.12)} ${f1(P[0]-nx*wH*1.1+ax[0]*.5)} ${f1(P[1]-ny*wH+ax[1]*.5)} ${f1(P[0]-nx*wH)} ${f1(P[1]-ny*wH+ex)}Q${f1(P[0]-ax[0]*.1)} ${f1(P[1]-ax[1]*.1+ex)} ${f1(P[0]+nx*wH)} ${f1(P[1]+ny*wH+ex)}Z`;
 const tc=top=='stripes'?'#f2f2f2':(top||skin);const ld=LITE.ld,tsv=nx*ld[0]+ny*ld[1],sg=tsv<0?-1:1,tfa=sfade(tsv);
 const rimT=LITE.ri>0&&tfa>.01?`<path d="M${f1(P[0]+nx*sg*wH*.95)} ${f1(P[1]+ny*sg*wH*.95)}Q${f1((P[0]+N[0])/2+nx*sg*wS*1.08)} ${f1((P[1]+N[1])/2+ny*sg*wS)} ${f1(N[0]+nx*sg*wS*.9)} ${f1(N[1]+ny*sg*wS*.9)}" stroke="${LITE.rim}" stroke-width="9" fill="none" stroke-linecap="round" opacity="${op2(LITE.ri*.7*tfa)}"/>`:'';
 let ts='';
 const fc=Math.cos(yaw+p.twist*D2R*.5); // quanto do peito aparece
 if(top=='stripes'){for(let i=-3;i<=3;i++){const t=i/3.6;ts+=`<path d="M${f1(P[0]+nx*wH*t)} ${f1(P[1]+ny*wH*t)}L${f1(N[0]+nx*wS*t*.95)} ${f1(N[1]+ny*wS*t*.95)}" stroke="${lit('#151515')}" stroke-width="${f1(wS*.12)}"/>`}}
 if(!top&&fc>.2){ // peito e abdomen (lutadores sem camisa)
  const cx=(P[0]+N[0])/2+sy*wS*.25,cyy=(P[1]+N[1])/2;ts+=`<g opacity="${(.55*fc).toFixed(2)}" stroke="${shade(lit(skin),.62)}" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M${f1(cx-wS*.55*fc)} ${f1(N[1]+al*.34)}Q${f1(cx-wS*.25*fc)} ${f1(N[1]+al*.42)} ${f1(cx)} ${f1(N[1]+al*.32)}Q${f1(cx+wS*.25*fc)} ${f1(N[1]+al*.42)} ${f1(cx+wS*.55*fc)} ${f1(N[1]+al*.34)}"/><path d="M${f1(cx)} ${f1(N[1]+al*.45)}V${f1(P[1]-al*.08)}"/>${[.58,.72,.86].map(k=>`<path d="M${f1(cx-wS*.3*fc)} ${f1(N[1]+al*k)}H${f1(cx+wS*.3*fc)}"/>`).join('')}</g>`}
 if(d.num&&fc>.25){const cx=(P[0]+N[0])/2+sy*wS*.3,cyy=(P[1]+N[1])/2-al*.08,w=wS*.95*fc;ts+=`<rect x="${f1(cx-w/2)}" y="${f1(cyy-al*.17)}" width="${f1(w)}" height="${f1(al*.36)}" rx="4" fill="${lit('#f8f8f4')}" stroke="${INK}" stroke-width="2.5"/><text x="${f1(cx)}" y="${f1(cyy+al*.13)}" font-size="${f1(al*.32)}" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="900" fill="#151515" transform="translate(${f1(cx)} 0) scale(${fc.toFixed(2)} 1) translate(${f1(-cx)} 0)">${d.num}</text>`}
 if(d.trim&&top&&d.sleeve=='tank')ts+=`<path d="M${f1(N[0]-nx*wS*.5+ax[0]*.02)} ${f1(N[1]-ny*wS*.5+ax[1]*.02)}Q${f1(N[0]+ax[0]*.2)} ${f1(N[1]+ax[1]*.2)} ${f1(N[0]+nx*wS*.5+ax[0]*.02)} ${f1(N[1]+ny*wS*.5+ax[1]*.02)}" stroke="${lit(d.trim)}" stroke-width="6" fill="none"/>`;
 if(d.coat&&fc>.15){const cx=(P[0]+N[0])/2+sy*wS*.2,sh=d.shirt||'#1c1620';ts+=`<path d="M${f1(N[0]+sy*wS*.2-wS*.38*fc)} ${f1(N[1]-4)}L${f1(cx)} ${f1(N[1]+al*.5)}L${f1(N[0]+sy*wS*.2+wS*.38*fc)} ${f1(N[1]-4)}Z" fill="${lit(sh)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  ts+=`<path d="M${f1(cx)} ${f1(N[1]+al*.5)}L${f1(cx+sy*3)} ${f1(P[1]+12)}" stroke="${shade(lit(d.top),.7)}" stroke-width="3"/>`;
  if(fc>.35)ts+=`<rect x="${f1(cx+wS*.22*fc)}" y="${f1(N[1]+al*.38)}" width="${f1(wS*.34*fc)}" height="${f1(al*.16)}" fill="none" stroke="${shade(lit(d.top),.65)}" stroke-width="2.5"/><path d="M${f1(cx+wS*.3*fc)} ${f1(N[1]+al*.4)}v${f1(-al*.1)}" stroke="${lit('#3d7cf0')}" stroke-width="5" stroke-linecap="round"/>`}
 if(d.suit){ts+=`<path d="M${f1(N[0]+ax[0]*.04)} ${f1(N[1]+ax[1]*.04)}L${f1(P[0])} ${f1(P[1])}M${f1(N[0]-nx*wS*.85+ax[0]*.25)} ${f1(N[1]-ny*wS*.85+ax[1]*.25)}L${f1(N[0]+nx*wS*.85+ax[0]*.25)} ${f1(N[1]+ny*wS*.85+ax[1]*.25)}" stroke="${d.suit}" stroke-width="6" stroke-linecap="round" opacity=".95" filter="url(#blr2)"/><path d="M${f1(N[0]+ax[0]*.04)} ${f1(N[1]+ax[1]*.04)}L${f1(P[0])} ${f1(P[1])}M${f1(N[0]-nx*wS*.85+ax[0]*.25)} ${f1(N[1]-ny*wS*.85+ax[1]*.25)}L${f1(N[0]+nx*wS*.85+ax[0]*.25)} ${f1(N[1]+ny*wS*.85+ax[1]*.25)}" stroke="#fff6dc" stroke-width="2.5" stroke-linecap="round"/>`}
 ts=cel(torD(6),tc,Math.max(8,wS*.34),{inner:rimT+ts}); // detalhes do peito ficam recortados pelo tronco
 if(d.coat){const sgA=((Q.HL[0]-P[0])*nx+(Q.HL[1]-P[1])*ny)>=0,HA=sgA?Q.HL:Q.HR,KA=sgA?Q.KL:Q.KR,HB=sgA?Q.HR:Q.HL,KB=sgA?Q.KR:Q.KL,fl=d.flap||0;
  const A0=[P[0]+nx*(wH+7),P[1]+ny*(wH+7)],B0=[P[0]-nx*(wH+7),P[1]-ny*(wH+7)],hA=[lp(HA[0],KA[0],.62)+nx*16,lp(HA[1],KA[1],.62)+ny*16+fl*sn(GT*14)*6],hB=[lp(HB[0],KB[0],.62)-nx*16,lp(HB[1],KB[1],.62)-ny*16+fl*sn(GT*14+1.3)*6],hm=[(hA[0]+hB[0])/2,(hA[1]+hB[1])/2];
  const sk2=`<path d="M${f1(A0[0])} ${f1(A0[1])}L${f1(hA[0])} ${f1(hA[1])}Q${f1(hm[0]+(hA[0]-hB[0])*.1)} ${f1(hm[1]+8)} ${f1(hm[0])} ${f1(hm[1]+4)}Q${f1(hm[0]-(hA[0]-hB[0])*.1)} ${f1(hm[1]+8)} ${f1(hB[0])} ${f1(hB[1])}L${f1(B0[0])} ${f1(B0[1])}Z" fill="${lit(d.top)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  ts=sk2+(fc>.15?`<path d="M${f1(P[0]+sy*wH*.2)} ${f1(P[1]-4)}L${f1(hm[0]+sy*4)} ${f1(hm[1]+3)}" stroke="${INK}" stroke-width="3"/>`:'')+ts}
 // cintura do short de boxe / calca
 ts+=`<path d="M${f1(P[0]+nx*(wH+4)+ax[0]*.16)} ${f1(P[1]+ny*(wH+4)+ax[1]*.16)}L${f1(P[0]-nx*(wH+4)+ax[0]*.16)} ${f1(P[1]-ny*(wH+4)+ax[1]*.16)}L${f1(P[0]-nx*(wH+2)-ax[0]*.08)} ${f1(P[1]-ny*(wH+2)+12)}L${f1(P[0]+nx*(wH+2)-ax[0]*.08)} ${f1(P[1]+ny*(wH+2)+12)}Z" fill="${lit(bot)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
 if(d.trim&&(d.boxer||d.belt))ts+=`<path d="M${f1(P[0]+nx*(wH+4)+ax[0]*.16)} ${f1(P[1]+ny*(wH+4)+ax[1]*.16)}L${f1(P[0]-nx*(wH+4)+ax[0]*.16)} ${f1(P[1]-ny*(wH+4)+ax[1]*.16)}" stroke="${lit(d.trim)}" stroke-width="${d.belt?14:9}"/>`;
 if(d.belt&&fc>.2)ts+=`<ellipse cx="${f1(P[0]+ax[0]*.14+sy*wH*.4)}" cy="${f1(P[1]+ax[1]*.14)}" rx="${f1(26*fc)}" ry="16" fill="${lit('#ffd54a')}" stroke="${INK}" stroke-width="3"/>`;
 if(d.bow)ts+=`<path d="M${f1(N[0]+sy*10-12)} ${f1(N[1]+4)}L${f1(N[0]+sy*10+12)} ${f1(N[1]+14)}V${f1(N[1]+4)}L${f1(N[0]+sy*10-12)} ${f1(N[1]+14)}Z" fill="#111"/>`;
 if(d.towel)ts+=`<path d="M${f1(N[0]-wS*.9)} ${f1(N[1]+4)}Q${f1(N[0])} ${f1(N[1]-12)} ${f1(N[0]+wS*.9)} ${f1(N[1]+4)}L${f1(N[0]+wS*.7)} ${f1(N[1]+40)}L${f1(N[0]+wS*.5)} ${f1(N[1]+8)}Q${f1(N[0])} ${f1(N[1]-2)} ${f1(N[0]-wS*.5)} ${f1(N[1]+8)}L${f1(N[0]-wS*.7)} ${f1(N[1]+40)}Z" fill="${lit('#f4f4f4')}" stroke="${INK}" stroke-width="3"/>`;
 if(d.frost>0)ts+=FROST([N,P],d.frost,7,wS*.6);
 add_((Q.N[2]+Q.P[2])/2-1,ts);
 // pescoco + cabeca
 const hy=(o.yaw||0)+(p.hyaw||0),HD=Q.HD,hr=SK.head*(d.hr||1);RIGOUT.head=[HD[0],HD[1],hr];RIGOUT.Q=Q;HSG=o.hsg||0;
 add_(Q.N[2]+4,caps([Q.N[0],Q.N[1]+6],[lp(Q.N[0],HD[0],.5),lp(Q.N[1],HD[1],.5)],22,22,skin,{nohl:1})+`<g transform="rotate(${f1(p.tilt||0)} ${f1(HD[0])} ${f1(HD[1]+hr*.6)})">${head(d,[HD[0],HD[1]],hr,hy,o.face||{},p.hnod||0)}${o.hat||''}</g>`);HSG=0;
 // bracos
 ['L','R'].forEach((k,i)=>{const S=Q['S'+k],E=Q['E'+k],Wr=Q['W'+k];const sl=d.sleeve,armc=skin;let su='',s='';
  su+=caps(S,E,25*bu,22*bu,armc,{rim:1});if(sl=='short'||sl=='long')su+=caps(S,[lp(S[0],E[0],sl=='long'?1:.55),lp(S[1],E[1],sl=='long'?1:.55)],29*bu,26*bu,top=='stripes'?'#f2f2f2':top,{rim:1});
  s+=caps(E,Wr,22*bu,19*bu,sl=='long'?(top||skin):armc,{rim:1});
  const g=d.glove||(o.gloves?o.gloves:null);
  if(g){const dir=[Wr[0]-E[0],Wr[1]-E[1]],dl=Math.hypot(...dir)||1,gc=[Wr[0]+dir[0]/dl*12,Wr[1]+dir[1]/dl*12];s+=caps([lp(E[0],Wr[0],.6),lp(E[1],Wr[1],.6)],Wr,24,24,'#f2f2f2',{nohl:1});
   const an=Math.atan2(dir[1],dir[0])*180/Math.PI,gr=27*bu*.95;s+=`<g transform="translate(${f1(gc[0])} ${f1(gc[1])}) rotate(${f1(an)})"><ellipse rx="${f1(gr*1.12)}" ry="${f1(gr*.92)}" fill="${lit(g)}" stroke="${INK}" stroke-width="${OW}"/><ellipse cx="${f1(-gr*.25)}" cy="${f1(gr*.62)}" rx="${f1(gr*.42)}" ry="${f1(gr*.3)}" fill="${lit(g)}" stroke="${INK}" stroke-width="${OW}"/><ellipse cx="${f1(gr*.15)}" cy="${f1(-gr*.3)}" rx="${f1(gr*.55)}" ry="${f1(gr*.25)}" fill="#fff" opacity=".25"/><path d="M${f1(-gr*.9)} ${f1(-gr*.55)}Q${f1(-gr*1.1)} 0 ${f1(-gr*.9)} ${f1(gr*.55)}" stroke="${lit('#f2f2f2')}" stroke-width="7" fill="none"/></g>`;
   if(d.gtrim)s+=`<path d="M${f1(Wr[0]-nx*14)} ${f1(Wr[1]-ny*14)}L${f1(Wr[0]+nx*14)} ${f1(Wr[1]+ny*14)}" stroke="${lit(d.gtrim)}" stroke-width="7"/>`}
  else{s+=`<circle cx="${f1(Wr[0])}" cy="${f1(Wr[1])}" r="${f1(14*bu)}" fill="${lit(skin)}" stroke="${INK}" stroke-width="${OW}"/>`;if(o.hold&&o.hold[i])s+=o.hold[i](Wr,E)}
  if(d.suit){su+=`<path d="M${f1(S[0])} ${f1(S[1])}L${f1(E[0])} ${f1(E[1])}" stroke="${d.suit}" stroke-width="5" opacity=".9"/>`;s=`<path d="M${f1(E[0])} ${f1(E[1])}L${f1(lp(E[0],Wr[0],.8))} ${f1(lp(E[1],Wr[1],.8))}" stroke="${d.suit}" stroke-width="5" opacity=".9"/>`+s}
  if(d.frost>0){su+=FROST([S,E],d.frost,3+i);s+=FROST([E,Wr],d.frost,5+i)}
  add_(zm('S'+k,'E'+k),su,'a');add_(Q['W'+k][2]*.7+Q['E'+k][2]*.3+(g?3:0),s,'a')});
 // ordem de desenho: a do ensaio do plano (com memoria, o.zo) ou, sem ela, a ordem natural com margem de profundidade
 const ord=o.zo&&o.zo.length==items.length?o.zo:zsort(items.map(x=>x[0]),i=>items.length==8?ZRK[i]*10+i:i,ZH);
 let out=ord.map(i=>items[i]).filter(x=>o.only!='arms'||x[2]=='a').map(x=>x[1]).join('');
 if(d.tank){const up=sub(J.N,J.P),bk=norm(cross(up,sub(J.HR,J.HL))),t0=pr(add(add(J.N,scl(bk,26)),scl(up,-.12))),t1=pr(add(add(J.P,scl(bk,26)),scl(up,.22)));
  const tk=caps([t0[0],t0[1]],[t1[0],t1[1]],34,34,'#d5dce8',{rim:1})+`<path d="M${f1(lp(t0[0],t1[0],.3))} ${f1(lp(t0[1],t1[1],.3))}L${f1(lp(t0[0],t1[0],.42))} ${f1(lp(t0[1],t1[1],.42))}" stroke="${lit('#ff8a2a')}" stroke-width="30"/>`;
  out=((t0[2]+t1[2])/2<(Q.N[2]+Q.P[2])/2-3?tk+out:out+tk)}
 if(d.helmet){const HD=Q.HD,hr=SK.head*(d.hr||1),cx=HD[0],cyy=HD[1]-hr*.2,rx=hr*1.5,ry=hr*1.62;
  out+=`<ellipse cx="${f1(Q.N[0])}" cy="${f1(Q.N[1]+4)}" rx="${f1(hr*.95)}" ry="${f1(hr*.3)}" fill="${lit('#5b6472')}" stroke="${INK}" stroke-width="${OW}"/><ellipse cx="${f1(Q.N[0])}" cy="${f1(Q.N[1]-1)}" rx="${f1(hr*.8)}" ry="${f1(hr*.18)}" fill="none" stroke="${lit('#aeb8c8')}" stroke-width="4"/>`;
  if(d.visor){const vy=HD[1]+hr*.02,vw=hr*1.25;out+=`<rect x="${f1(cx-vw)}" y="${f1(vy-hr*.2)}" width="${f1(vw*2)}" height="${f1(hr*.42)}" rx="${f1(hr*.2)}" fill="rgba(40,220,255,.22)" stroke="#6ff0ff" stroke-width="3.5" filter="url(#gw)"/>`+
   [0,1,2,3].map(i=>`<path d="M${f1(cx-vw*.85+i*vw*.48)} ${f1(vy+hr*.1)}h${f1(vw*.22)}" stroke="#a8fbff" stroke-width="3" opacity=".9"/>`).join('')+`<circle cx="${f1(cx+vw*.82)}" cy="${f1(vy-hr*.06)}" r="${f1(hr*.05)}" fill="#7dff9b"/>`}
  out+=`<ellipse cx="${f1(cx)}" cy="${f1(cyy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="rgba(175,225,255,.13)" stroke="${INK}" stroke-width="${f1(OW+5)}"/><ellipse cx="${f1(cx)}" cy="${f1(cyy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="none" stroke="#eef7ff" stroke-width="5"/>`+
   `<path d="M${f1(cx-rx*.72)} ${f1(cyy-ry*.25)}Q${f1(cx-rx*.62)} ${f1(cyy-ry*.78)} ${f1(cx-rx*.05)} ${f1(cyy-ry*.86)}" stroke="#fff" stroke-width="${f1(hr*.09)}" fill="none" stroke-linecap="round" opacity=".75"/>`;
  if(d.tank){const up=sub(J.N,J.P),bk=norm(cross(up,sub(J.HR,J.HL))),a=pr(add(J.N,scl(bk,22))),b=[Q.N[0]+hr*.6,Q.N[1]+6];out+=`<path d="M${f1(a[0])} ${f1(a[1])}Q${f1((a[0]+b[0])/2)} ${f1(Math.max(a[1],b[1])+30)} ${f1(b[0])} ${f1(b[1])}" stroke="${INK}" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M${f1(a[0])} ${f1(a[1])}Q${f1((a[0]+b[0])/2)} ${f1(Math.max(a[1],b[1])+30)} ${f1(b[0])} ${f1(b[1])}" stroke="${lit('#4a5160')}" stroke-width="7" fill="none" stroke-linecap="round"/>`}}
 return out}
// cristais de gelo sobre a roupa (frio da altitude): pontos fixos ao longo de um segmento, k = 0..1
function FROST(pts,k,seed,w=10){let s='';for(let j=0;j<pts.length-1;j++){const a=pts[j],b=pts[j+1];for(let q=0;q<3;q++){const u=(q+.5)/3,rr=Math.sin((seed*7.1+j*3.3+q*1.9)*12.9898)*43758.5453,f=rr-Math.floor(rr),x=lp(a[0],b[0],u)+(f-.5)*w*1.6,y=lp(a[1],b[1],u)+(f*7%1-.5)*w,sz=(5+7*f)*Math.min(1,k*1.4);
  if(f>k*1.1)continue;s+=`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(f*60)})" opacity="${(.75*Math.min(1,k*1.5)).toFixed(2)}"><circle r="${f1(sz*.75)}" fill="#e8f8ff" opacity=".55"/><path d="M${f1(-sz)} 0H${f1(sz)}M${f1(-sz*.5)} ${f1(-sz*.87)}L${f1(sz*.5)} ${f1(sz*.87)}M${f1(-sz*.5)} ${f1(sz*.87)}L${f1(sz*.5)} ${f1(-sz*.87)}" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/></g>`}}return s}
// pernas, tronco, braco, cabeca, antebraco (L,R): ordem natural de frente; ZH = margem de profundidade (~3,5 cm)
const ZRK=[0,0,1,3,2,4,2,4],ZH=10;
const zvals=(Q,g)=>{const zm=(...ks)=>ks.reduce((a,k)=>a+Q[k][2],0)/ks.length;return[zm('HL','KL','AL')-2,zm('HR','KR','AR')-2,(Q.N[2]+Q.P[2])/2-1,Q.N[2]+4,zm('SL','EL'),Q.WL[2]*.7+Q.EL[2]*.3+g,zm('SR','ER'),Q.WR[2]*.7+Q.ER[2]*.3+g]};
// ordem com memoria, quadro a quadro (ensaio do plano): so troca quando a profundidade discorda da ordem anterior por mais de ZH
const zorder=(key,o,prev)=>{const S=skel(key,o),d={...CD[key],...(o.outfit||{})},z=zvals(S.Q,(d.glove||o.gloves)?3:0);
 if(prev&&prev.length==8){const pos=[];prev.forEach((v,i)=>pos[v]=i);return zsort(z,i=>pos[i],ZH)}return zsort(z,i=>ZRK[i]*10+i,ZH)};
// ---------- poses ----------
const sn=Math.sin,cs=Math.cos,ab=Math.abs,lp=(a,b,x)=>a+(b-a)*x,cl=x=>x<0?0:x>1?1:x,ez=x=>{x=cl(x);return x*x*(3-2*x)};
const PO={
 stand:(t=0,id=0)=>({shf:[3+2*sn(t*1.3+id),3-2*sn(t*1.3+id)],sab:[9,9],el:[12,12],tilt:2*sn(t*.7+id),hab:[5,5],knee:[3,3]}),
 sit:(t=0,id=0)=>({gr:0,y:-SK.th+12,hip:[88,88],knee:[88,88],hab:[8,8],lean:4+2*sn(t*1.2+id),shf:[38,38],el:[55,55],ain:[18,18],sab:[6,6]}),
 // corrida: q = qualidade (0 desajeitado -> 1 perfeito), k = intensidade
 run:(ph,q=1,k=1)=>{const s=sn(ph),c=cs(ph),A=(28+22*q)*k;return{air:10*Math.max(0,-sn(ph*2+.6))*k*q,lean:lp(-2,14,q)*k,hip:[12+A*s,12-A*s],knee:[22+lp(45,75,q)*k*Math.max(0,sn(ph+1.3)),22+lp(45,75,q)*k*Math.max(0,sn(ph+1.3+Math.PI))],ank:[-10,-10],
   shf:[-A*.95*s*lp(.5,1,q)+lp(25,5,q),A*.95*s*lp(.5,1,q)+lp(25,5,q)],sab:[lp(38,8,q)+lp(12,0,q)*s,lp(38,8,q)-lp(12,0,q)*s],el:[lp(40,92,q),lp(40,92,q)],ain:[lp(0,12,q),lp(0,12,q)],tilt:lp(6*sn(ph*.5),1.5*s,q),htw:lp(10,4,q)*s,twist:-lp(14,8,q)*s,hab:[4,4]}},
 walk:(ph,k=1)=>{const s=sn(ph);return{hip:[20*s*k,-20*s*k],knee:[8+18*Math.max(0,sn(ph+1.2))*k,8+18*Math.max(0,sn(ph+1.2+Math.PI))*k],shf:[-18*s*k,18*s*k],el:[18,18],sab:[8,8],twist:-4*s}},
 guard:(t,id=0,k=1)=>({air:2+2*sn(t*8+id),lean:8,twist:24,htw:12,hip:[26,-14],knee:[28,24],hab:[10,10],shf:[40,52],sab:[26,22],el:[112,118],ain:[14,18],tilt:3*sn(t*3+id),hnod:6}),
 celeb:(t)=>({air:6*Math.max(0,sn(t*6)),shf:[25,25],sab:[150+8*sn(t*8),150+8*sn(t*8+1)],el:[25,25],tilt:4*sn(t*3),hab:[8,8]}),
};
// golpes a partir da guarda: lado 0 = braco esquerdo (da frente), 1 = direito
const PUNCH=(p,side,k,kind='jab')=>{const o={...p,shf:[...p.shf],el:[...p.el],sab:[...p.sab],ain:[...p.ain]};const i=side;
 if(kind=='jab'||kind=='cross'){o.shf[i]=lp(p.shf[i],88,k);o.el[i]=lp(p.el[i],4,k);o.ain[i]=lp(p.ain[i],10,k);o.twist=p.twist+(side?-38:18)*k;o.lean=p.lean+6*k}
 if(kind=='hook'){o.shf[i]=lp(p.shf[i],70,k);o.sab[i]=lp(p.sab[i],80,k);o.el[i]=lp(p.el[i],95,k);o.ain[i]=lp(p.ain[i],60,k);o.twist=p.twist+(side?-50:40)*k}
 if(kind=='upper'){o.shf[i]=lp(p.shf[i],120,k);o.el[i]=lp(p.el[i],100,k);o.lean=p.lean-8*k;o.twist=p.twist-25*k}
 return o};
const DODGE=(p,kind,k)=>{const o={...p};if(kind=='slipL'){o.side=-26*k;o.lean=p.lean+10*k;o.knee=[p.knee[0]+20*k,p.knee[1]+20*k]}if(kind=='slipR'){o.side=26*k;o.lean=p.lean+10*k;o.knee=[p.knee[0]+20*k,p.knee[1]+20*k]}
 if(kind=='duck'){o.lean=p.lean+26*k;o.knee=[p.knee[0]+50*k,p.knee[1]+50*k];o.hip=[p.hip[0]+40*k,p.hip[1]+40*k]}if(kind=='back'){o.lean=p.lean-24*k}return o};
// personagens extras deste video (mesmo sistema de desenho)
CD.MAE={sk:'#c98b5b',hc:'#3a2418',hs:'bun',top:'#7a5cff',bot:'#2b2b3a',sh:'#f2f2f2',sleeve:'long',h:1.04};
CD.AMG={sk:'#f3cda8',hc:'#d9892b',hs:'pony',top:'#2ec4b6',bot:'#3a3f7a',sh:'#ffffff',sleeve:'short',ic:'#2a8a4a',h:.95};
// esqueleto projetado sem desenhar (ensaio dos planos pela camada de movimento): juntas na tela e cabeca
const skel=(key,o)=>{const d={...CD[key],...(o.outfit||{})},J=solve(fillP(o.pose||{})),yaw=(o.yaw||0)*D2R,cy=Math.cos(yaw),sy=Math.sin(yaw);const Q={};for(const k in J)Q[k]=[J[k][0]*cy+J[k][2]*sy,-J[k][1],J[k][2]*cy-J[k][0]*sy];return{Q,head:[Q.HD[0],Q.HD[1],SK.head*(d.hr||1)]}};
return{charSVG,PO,CD,CIBO,setLite,SK,RIGOUT,PUNCH,DODGE,mixP,fillP,solve,skel,zorder,HDZ}})();
