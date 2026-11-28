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
const hx=c=>{c=c.replace('#','');return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]},toH=a=>'#'+a.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,'0')).join('');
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
 const N=add(P,tor([0,L.tor,0])),J={P,N};
 [-1,1].forEach((sd,i)=>{const k=sd<0?'L':'R';
  const H=add(P,rY([sd*L.hpw,0,0],p.htw*D2R)),f=p.hip[i]*D2R,ab=sd*p.hab[i]*D2R,kn=p.knee[i]*D2R;
  const th=rY(rZ(rX([0,-L.th,0],-f),ab),p.htw*D2R),K=add(H,th),shv=rY(rZ(rX([0,-L.sh,0],-(f-kn)),ab),p.htw*D2R),A=add(K,shv);
  const fv=rY(rZ(rX([0,-3,27],-(f-kn)*.35+(p.ank[i]||0)*D2R),ab*.5),p.htw*D2R),T=add(A,fv);
  const S=add(N,sho([sd*L.shw,-8,0])),af=p.shf[i]*D2R,aa=sd*p.sab[i]*D2R,ai=-sd*(p.ain[i]||0)*D2R,el=p.el[i]*D2R;
  const arm=v=>tor(rY(v,p.twist*D2R*.2)),ua=arm(rY(rZ(rX([0,-L.ua,0],-af),aa),ai)),E=add(S,ua),fa=arm(rY(rZ(rX([0,-L.fa,0],-(af+el)),aa*.6),ai)),W=add(E,fa);
  Object.assign(J,{['H'+k]:H,['K'+k]:K,['A'+k]:A,['T'+k]:T,['S'+k]:S,['E'+k]:E,['W'+k]:W})});
 J.HD=add(N,sho(rX([0,L.neck+L.head-6,0],-(p.hnod||0)*D2R)));
 if(p.gr!==0){const lo=Math.min(J.AL[1],J.AR[1],J.TL[1]+2,J.TR[1]+2)-7;for(const k in J)J[k]=[J[k][0],J[k][1]-lo+(p.air||0),J[k][2]]}return J}
// ---------- desenho ----------
const f1=v=>(+v).toFixed(1);
// capsula entre dois pontos de tela (contorno fino + cor + luz/sombra laterais)
function caps(a,b,w0,w1,c,o={}){const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1e-3,nx=-dy/L,ny=dx/L;const ld=LITE.ld,sg=Math.sign(nx*ld[0]+ny*ld[1])||1;
 const P=(w0x,w1x)=>`M${f1(a[0]+nx*w0x)} ${f1(a[1]+ny*w0x)}L${f1(b[0]+nx*w1x)} ${f1(b[1]+ny*w1x)}A${f1(Math.abs(w1x))} ${f1(Math.abs(w1x))} 0 0 ${w1x>0?0:1} ${f1(b[0]-nx*w1x)} ${f1(b[1]-ny*w1x)}L${f1(a[0]-nx*w0x)} ${f1(a[1]-ny*w0x)}A${f1(Math.abs(w0x))} ${f1(Math.abs(w0x))} 0 0 ${w0x>0?0:1} ${f1(a[0]+nx*w0x)} ${f1(a[1]+ny*w0x)}Z`;
 const base=lit(c);let s=`<path d="${P(w0/2,w1/2)}" fill="${base}" stroke="${INK}" stroke-width="${OW}"/>`;
 // sombra propria (lado oposto a luz) e brilho (lado da luz)
 s+=`<path d="M${f1(a[0]-nx*sg*w0*.32)} ${f1(a[1]-ny*sg*w0*.32)}L${f1(b[0]-nx*sg*w1*.32)} ${f1(b[1]-ny*sg*w1*.32)}" stroke="${shade(base,.72)}" stroke-width="${f1(Math.min(w0,w1)*.32)}" stroke-linecap="round" opacity=".7"/>`;
 if(!o.nohl)s+=`<path d="M${f1(a[0]+nx*sg*w0*.3+dx*.12)} ${f1(a[1]+ny*sg*w0*.3+dy*.12)}L${f1(b[0]+nx*sg*w1*.3-dx*.12)} ${f1(b[1]+ny*sg*w1*.3-dy*.12)}" stroke="${mixC(base,'#ffffff',.35)}" stroke-width="${f1(Math.min(w0,w1)*.16)}" stroke-linecap="round" opacity=".55"/>`;
 if(o.rim&&LITE.ri>0)s+=`<path d="M${f1(a[0]+nx*sg*w0*.47)} ${f1(a[1]+ny*sg*w0*.47)}L${f1(b[0]+nx*sg*w1*.47)} ${f1(b[1]+ny*sg*w1*.47)}" stroke="${LITE.rim}" stroke-width="${f1(Math.min(w0,w1)*.12)}" stroke-linecap="round" opacity="${(LITE.ri*.8).toFixed(2)}"/>`;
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
};
// roupas do protagonista por cenario
const CIBO={escola:{top:'#1c1620',bot:'#2a1c18',sh:'#3a2418',sleeve:'short'},corrida:{top:'#1c1620',trim:'#e8b33a',bot:'#1a1418',sh:'#e8b33a',sleeve:'tank',num:'8'},
 luta:{top:null,bot:'#1c1620',trim:'#e8b33a',sh:'#1c1620',glove:'#1c1620',gtrim:'#e8b33a',boxer:1,sleeve:'tank'},casual:{top:'#1c1620',bot:'#2a1c18',sh:'#3a2418',sleeve:'short'}};
// ---------- cabeca ----------
// rosto: e (olhos: n w c h a s x d g), m (boca: s g o t f l k w gr), b (sobrancelha: n u a w), lx/ly (olhar), talk (0..1)
function head(d,c,r,yaw,f,ku){const cy=Math.cos(yaw*D2R),sy=Math.sin(yaw*D2R),back=Math.abs(yaw)>105,sk=d.sk,hc=d.hc;let s='',hb='',ht='';
 const sx=sy*r*.5;
 // cabelo atras da cabeca
 if(d.hs=='pony'){hb+=caps([c[0]-sy*r*.9,c[1]-r*.35],[c[0]-sy*r*1.35-8,c[1]+r*.45],r*.42,r*.3,hc,{nohl:1})}
 if(d.hs=='curly'){for(let i=0;i<9;i++){const a=-Math.PI*.95+i/8*Math.PI*.9;hb+=circ([c[0]+Math.cos(a)*r*.92-sy*8,c[1]+Math.sin(a)*r*.92],r*.36,hc)}}
 if(d.hs=='bun')hb+=circ([c[0]-sy*r*.4,c[1]-r*1.05],r*.42,hc);
 if(d.hs=='cibito'){ // capuz do Cibito (marrom, orelhas, focinho claro, abas laterais)
  hb+=`<path d="M${f1(c[0]-r*1.08)} ${f1(c[1]-r*.2)}C${f1(c[0]-r*1.2)} ${f1(c[1]+r*.9)} ${f1(c[0]-r*.95)} ${f1(c[1]+r*1.25)} ${f1(c[0]-r*.72)} ${f1(c[1]+r*1.2)}L${f1(c[0]+r*.72)} ${f1(c[1]+r*1.2)}C${f1(c[0]+r*.95)} ${f1(c[1]+r*1.25)} ${f1(c[0]+r*1.2)} ${f1(c[1]+r*.9)} ${f1(c[0]+r*1.08)} ${f1(c[1]-r*.2)}Z" fill="${lit('#a8602a')}" stroke="${INK}" stroke-width="${OW}"/>`;
  for(let i=0;i<7;i++){const a=Math.PI*.12+i/6*Math.PI*.76;hb+=circ([c[0]+Math.cos(a)*r*.98+sy*6,c[1]+r*.25+Math.sin(a)*r*.62],r*.26,hc)}}
 s+=hb;
 // orelhas e rosto
 if(!back){[-1,1].forEach(sd=>{const ex=c[0]+sd*r*.98*Math.abs(cy)-sy*r*.15;if(Math.abs(cy)>.25||sd*sy<0)s+=circ([ex,c[1]+r*.05],r*.2,sk)})}
 s+=circ(c,r,sk);
 // sombreamento da cabeca (meia-lua do lado oposto a luz) + luz de recorte
 const ld=LITE.ld,lx=ld[0],ly=ld[1];
 s+=`<path d="M${f1(c[0]-ly*r*.98)} ${f1(c[1]+lx*r*.98)}A${f1(r*.98)} ${f1(r*.98)} 0 0 0 ${f1(c[0]+ly*r*.98)} ${f1(c[1]-lx*r*.98)}A${f1(r*.75)} ${f1(r*.98)} 0 0 1 ${f1(c[0]-ly*r*.98)} ${f1(c[1]+lx*r*.98)}Z" transform="rotate(0)" fill="${shade(lit(sk),.8)}" opacity=".55"/>`;
 if(LITE.ri>0)s+=`<path d="M${f1(c[0]+lx*r*.9-ly*r*.42)} ${f1(c[1]+ly*r*.9+lx*r*.42)}A${f1(r*.94)} ${f1(r*.94)} 0 0 ${lx*ly>0?0:1} ${f1(c[0]+lx*r*.9+ly*r*.42)} ${f1(c[1]+ly*r*.9-lx*r*.42)}" fill="none" stroke="${LITE.rim}" stroke-width="${f1(r*.09)}" stroke-linecap="round" opacity="${(LITE.ri*.75).toFixed(2)}"/>`;
 if(!back){const ew=Math.max(.25,Math.abs(cy)),e=f.e||'n',ey=c[1]-r*.04+(f.ny||0),lk=f.lx||0,lky=f.ly||0;
  // bochechas
  [-1,1].forEach(sd=>{if(sd*sy>-.6)s+=`<ellipse cx="${f1(c[0]+sx+sd*r*.62*ew)}" cy="${f1(c[1]+r*.32)}" rx="${f1(r*.17*ew)}" ry="${f1(r*.1)}" fill="#ff6b8b" opacity=".35"/>`});
  [-1,1].forEach(sd=>{const vis=!(sd*sy<-.55);if(!vis)return;const fr=1-(Math.abs(sy)>.3&&sd*sy<0?.35:0),x=c[0]+sx+sd*r*.4*ew,rx=r*.32*ew*fr,ry=r*.38;
   if(e=='c'||e=='h'){s+=`<path d="M${f1(x-rx)} ${f1(ey+(e=='h'?4:0))}Q${f1(x)} ${f1(ey+(e=='h'?-ry*.7:ry*.5))} ${f1(x+rx)} ${f1(ey+(e=='h'?4:0))}" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.6)}" stroke-linecap="round"/>`;return}
   if(e=='s'){let sp='';for(let j=0;j<=36;j++){const a=j*.5+GT*9*sd,rr=j/36*Math.min(rx,ry)*.85;sp+=(j?'L':'M')+f1(x+Math.cos(a)*rr)+' '+f1(ey+Math.sin(a)*rr)}s+=`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fff" stroke="${INK}" stroke-width="${OW}"/><path d="${sp}" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;return}
   if(e=='x'){s+=`<path d="M${f1(x-rx*.6)} ${f1(ey-ry*.5)}L${f1(x+rx*.6)} ${f1(ey+ry*.5)}M${f1(x+rx*.6)} ${f1(ey-ry*.5)}L${f1(x-rx*.6)} ${f1(ey+ry*.5)}" stroke="${INK}" stroke-width="${f1(OW*1.5)}" stroke-linecap="round"/>`;return}
   const big=e=='w',pr=r*(big?.11:.17)*Math.min(1,ew*1.3),px=x+lk*rx*.45+sy*rx*.2,py=ey+lky*ry*.35+(big?0:ry*.08);
   s+=`<ellipse cx="${f1(x)}" cy="${f1(ey)}" rx="${f1(rx)}" ry="${f1(big?ry*1.12:ry)}" fill="#fff" stroke="${INK}" stroke-width="${OW}"/>`;
   const ic=e=='g'?'#ffb21e':(d.ic||'#3a2618');s+=`<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr)}" fill="${ic}"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr*.52)}" fill="${e=='g'?'#7a3a00':INK}"/><circle cx="${f1(px+pr*.35)}" cy="${f1(py-pr*.4)}" r="${f1(pr*.3)}" fill="#fff"/>`;
   if(e=='g')s+=`<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(pr*1.6)}" fill="none" stroke="#ffd46b" stroke-width="2.5" opacity=".9"/>`;
   if(e=='a'||e=='d'){const t=e=='a'?.42:.25;s+=`<path d="M${f1(x-rx-2)} ${f1(ey-ry-2)}L${f1(x+rx+2)} ${f1(ey-ry-2)}L${f1(x+rx+2)} ${f1(ey-ry+ry*2*t*(sd>0?.6:1.4))}L${f1(x-rx-2)} ${f1(ey-ry+ry*2*t*(sd>0?1.4:.6))}Z" fill="${lit(sk)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`}
   if(e=='l'){s+=`<path d="M${f1(x-rx-2)} ${f1(ey-ry-2)}H${f1(x+rx+2)}V${f1(ey-ry*.1)}H${f1(x-rx-2)}Z" fill="${lit(sk)}" stroke="${INK}" stroke-width="${OW}"/>`}});
  // sobrancelhas
  const b=f.b||'n',bw=r*.3*ew;[-1,1].forEach(sd=>{if(sd*sy<-.55)return;const x=c[0]+sx+sd*r*.4*ew,y=ey-r*.52+(f.by||0);const [y1,y2]=b=='u'?[-10,-10]:b=='a'?[sd>0?-4:8,sd>0?8:-4]:b=='w'?[sd>0?6:-6,sd>0?-6:6]:[0,0];
   s+=`<path d="M${f1(x-bw)} ${f1(y+(sd<0?y1:y2))}L${f1(x+bw)} ${f1(y+(sd<0?y2:y1))}" stroke="${shade(hc,.9)}" stroke-width="${f1(r*.11)}" stroke-linecap="round"/>`});
  if(d.glasses){[-1,1].forEach(sd=>{if(sd*sy<-.55)return;const x=c[0]+sx+sd*r*.4*ew;s+=`<rect x="${f1(x-r*.36*ew)}" y="${f1(ey-r*.3)}" width="${f1(r*.72*ew)}" height="${f1(r*.56)}" rx="${f1(r*.14)}" fill="rgba(200,230,255,.18)" stroke="#2a2a33" stroke-width="${f1(OW*1.1)}"/>`});s+=`<path d="M${f1(c[0]+sx-r*.05)} ${f1(ey-r*.1)}H${f1(c[0]+sx+r*.05)}" stroke="#2a2a33" stroke-width="3"/>`}
  // boca
  const m=f.m||'s',mx=c[0]+sx*1.05,my=c[1]+r*.45,mw=r*.26*Math.max(.5,ew),tk=f.talk||0;
  if(tk>.02||m=='t'){const oh=r*(.05+.22*tk);s+=`<path d="M${f1(mx-mw)} ${f1(my-2)}Q${f1(mx)} ${f1(my-6)} ${f1(mx+mw)} ${f1(my-2)}Q${f1(mx+mw*.8)} ${f1(my+oh)} ${f1(mx)} ${f1(my+oh+3)}Q${f1(mx-mw*.8)} ${f1(my+oh)} ${f1(mx-mw)} ${f1(my-2)}Z" fill="#7a1a30" stroke="${INK}" stroke-width="${OW}"/>${oh>8?`<ellipse cx="${f1(mx)}" cy="${f1(my+oh*.6)}" rx="${f1(mw*.45)}" ry="${f1(oh*.3)}" fill="#ff7a8a"/>`:''}`}
  else if(m=='s')s+=`<path d="M${f1(mx-mw)} ${f1(my-4)}Q${f1(mx)} ${f1(my+r*.32)} ${f1(mx+mw)} ${f1(my-4)}Z" fill="#7a1a30" stroke="${INK}" stroke-width="${OW}"/><path d="M${f1(mx-mw*.45)} ${f1(my+r*.12)}Q${f1(mx)} ${f1(my+r*.05)} ${f1(mx+mw*.45)} ${f1(my+r*.12)}" stroke="#ff7a8a" stroke-width="5" fill="none"/>`;
  else if(m=='g'||m=='gr')s+=`<rect x="${f1(mx-mw*1.1)}" y="${f1(my-r*.08)}" width="${f1(mw*2.2)}" height="${f1(r*.2)}" rx="5" fill="#fff" stroke="${INK}" stroke-width="${OW}"/><path d="M${f1(mx-mw*1.1)} ${f1(my+r*.02)}H${f1(mx+mw*1.1)}${[-.5,0,.5].map(k=>`M${f1(mx+mw*k*1.1)} ${f1(my-r*.08)}V${f1(my+r*.12)}`).join('')}" stroke="${INK}" stroke-width="2"/>`;
  else if(m=='o')s+=`<ellipse cx="${f1(mx)}" cy="${f1(my+r*.05)}" rx="${f1(mw*.5)}" ry="${f1(r*.16)}" fill="#7a1a30" stroke="${INK}" stroke-width="${OW}"/>`;
  else if(m=='f')s+=`<path d="M${f1(mx-mw*.8)} ${f1(my+6)}Q${f1(mx)} ${f1(my-8)} ${f1(mx+mw*.8)} ${f1(my+6)}" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.3)}" stroke-linecap="round"/>`;
  else if(m=='w')s+=`<path d="M${f1(mx-mw)} ${f1(my)}q${f1(mw/4)} -6 ${f1(mw/2)} 0t${f1(mw/2)} 0t${f1(mw/2)} 0t${f1(mw/2)} 0" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.2)}" stroke-linecap="round"/>`;
  else if(m=='k')s+=`<path d="M${f1(mx-mw*.7)} ${f1(my+2)}Q${f1(mx+mw*.1)} ${f1(my+8)} ${f1(mx+mw*.9)} ${f1(my-6)}" fill="none" stroke="${INK}" stroke-width="${f1(OW*1.3)}" stroke-linecap="round"/>`;
  else s+=`<path d="M${f1(mx-mw*.6)} ${f1(my+2)}H${f1(mx+mw*.6)}" stroke="${INK}" stroke-width="${f1(OW*1.3)}" stroke-linecap="round"/>`;
  if(d.beard)s+=`<path d="M${f1(c[0]+sx-r*.62*ew)} ${f1(c[1]+r*.25)}Q${f1(c[0]+sx)} ${f1(c[1]+r*1.15)} ${f1(c[0]+sx+r*.62*ew)} ${f1(c[1]+r*.25)}Q${f1(c[0]+sx)} ${f1(c[1]+r*.75)} ${f1(c[0]+sx-r*.62*ew)} ${f1(c[1]+r*.25)}Z" fill="${lit(d.beard)}" opacity=".55"/>`;
  if(f.sweat)s+=[0,1].slice(0,f.sweat).map(i=>`<path transform="translate(${f1(c[0]+(i?-1:1)*r*.85)} ${f1(c[1]-r*.4+((GT*1.5+i*.5)%1)*r*.5)})" d="M0-12Q9 3 0 9Q-9 3 0-12Z" fill="#9ad6ff" stroke="${INK}" stroke-width="2.5"/>`).join('');
  if(f.blush)s+=`<path d="M${f1(c[0]+sx-r*.7)} ${f1(c[1]+r*.2)}l8 -8m4 8l8 -8M${f1(c[0]+sx+r*.45)} ${f1(c[1]+r*.2)}l8 -8m4 8l8 -8" stroke="#e0405a" stroke-width="3"/>`}
 // cabelo por cima
 const tp=c[1]-r;const bk=cl((Math.abs(yaw)-35)/95);if(bk>0&&d.hs!='bald'&&d.hs!='cibito'){const sd=sy>0?-1:1,x0=c[0]+sd*r*(1-2*bk);ht+=`<path d="M${f1(c[0])} ${f1(c[1]-r)}A${f1(r)} ${f1(r)} 0 0 ${sd>0?1:0} ${f1(c[0]+sd*r*.25)} ${f1(c[1]+r*.97)}Q${f1(x0)} ${f1(c[1]+r*.3)} ${f1(x0+sd*r*.1)} ${f1(c[1]-r*.2)}Q${f1(x0)} ${f1(c[1]-r*.8)} ${f1(c[0])} ${f1(c[1]-r)}Z" fill="${lit(hc)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`}
 if(d.hs=='cibito'&&bk>.6)ht+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(r*1.02)}" fill="${lit('#a8602a')}" stroke="${INK}" stroke-width="${OW}" opacity="${cl((bk-.6)*4).toFixed(2)}"/>`;if(d.hs=='spiky'){let p=`M${f1(c[0]-r*1.02)} ${f1(c[1]-r*.1)}`;for(let i=0;i<7;i++){const a=Math.PI+i/6*Math.PI,a2=Math.PI+(i+.5)/6*Math.PI;p+=`L${f1(c[0]+Math.cos(a2)*r*1.38-sy*10)} ${f1(c[1]+Math.sin(a2)*r*1.32)}L${f1(c[0]+Math.cos(a+Math.PI/6)*r*1.02)} ${f1(c[1]+Math.sin(a+Math.PI/6)*r*1.02)}`}ht+=`<path d="${p}Q${f1(c[0]+sx*.5)} ${f1(c[1]-r*.55)} ${f1(c[0]-r*1.02)} ${f1(c[1]-r*.1)}Z" fill="${lit(hc)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`}
 else if(d.hs=='buzz')ht+=`<path d="M${f1(c[0]-r*.99)} ${f1(c[1]-r*.12)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(c[0]+r*.99)} ${f1(c[1]-r*.12)}Q${f1(c[0]+sx*.6)} ${f1(c[1]-r*.62)} ${f1(c[0]-r*.99)} ${f1(c[1]-r*.12)}Z" fill="${lit(hc)}" opacity=".92"/>`;
 else if(d.hs=='mohawk'){ht+=`<path d="M${f1(c[0]-r*.95)} ${f1(c[1]-r*.15)}A${f1(r)} ${f1(r)} 0 0 1 ${f1(c[0]+r*.95)} ${f1(c[1]-r*.15)}Q${f1(c[0])} ${f1(c[1]-r*.55)} ${f1(c[0]-r*.95)} ${f1(c[1]-r*.15)}Z" fill="${lit(hc)}" opacity=".45"/><path d="M${f1(c[0]-sy*r*.3-r*.22*Math.abs(cy)-r*.25)} ${f1(c[1]-r*.8)}Q${f1(c[0]+sx*.4)} ${f1(c[1]-r*1.75)} ${f1(c[0]+sx*.6+r*.4)} ${f1(c[1]-r*.82)}Z" fill="${lit(hc)}" stroke="${INK}" stroke-width="${OW}"/>`}
 else if(d.hs=='curly'||d.hs=='pony'||d.hs=='bun'||d.hs=='side'||d.hs=='cap'){ht+=`<path d="M${f1(c[0]-r*1.02)} ${f1(c[1]-r*.05)}C${f1(c[0]-r*1.1)} ${f1(tp-r*.35)} ${f1(c[0]+r*1.1)} ${f1(tp-r*.35)} ${f1(c[0]+r*1.02)} ${f1(c[1]-r*.05)}Q${f1(c[0]+r*.6+sx)} ${f1(c[1]-r*.62)} ${f1(c[0]+sx*.4)} ${f1(c[1]-r*.5)}Q${f1(c[0]-r*.6+sx)} ${f1(c[1]-r*.65)} ${f1(c[0]-r*1.02)} ${f1(c[1]-r*.05)}Z" fill="${lit(hc)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
  if(d.hs=='curly')for(let i=0;i<6;i++){const a=Math.PI*1.08+i/5*Math.PI*.84;ht+=circ([c[0]+Math.cos(a)*r*.98,c[1]+Math.sin(a)*r*.95],r*.3,hc)}
  if(d.hs=='cap')ht+=`<path d="M${f1(c[0]-r*1.04)} ${f1(c[1]-r*.25)}C${f1(c[0]-r*1.05)} ${f1(tp-r*.4)} ${f1(c[0]+r*1.05)} ${f1(tp-r*.4)} ${f1(c[0]+r*1.04)} ${f1(c[1]-r*.25)}Z" fill="${lit(d.top||'#c33')}" stroke="${INK}" stroke-width="${OW}"/><path d="M${f1(c[0]+sx-r*.6)} ${f1(c[1]-r*.28)}Q${f1(c[0]+sx+r*.2+sy*r*.6)} ${f1(c[1]-r*.4)} ${f1(c[0]+sx+r*.7+sy*r*.9)} ${f1(c[1]-r*.15)}L${f1(c[0]+sx-r*.6)} ${f1(c[1]-r*.2)}Z" fill="${lit(shade(d.top||'#c33',.8))}" stroke="${INK}" stroke-width="${OW}"/>`}
 if(d.hs=='cibito'&&back){ht+=[-1,1].map(sd=>`<path d="M${f1(c[0]+sd*r*.45)} ${f1(tp+r*.25)}L${f1(c[0]+sd*r*.98)} ${f1(tp-r*.55)}L${f1(c[0]+sd*r*.92)} ${f1(tp+r*.45)}Z" fill="${lit('#a8602a')}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`).join('')}
 else if(d.hs=='cibito'){ // topo do capuz: orelhas, focinho e cachinhos na testa
  const ex=sy*r*.35;ht+=[-1,1].map(sd=>`<path d="M${f1(c[0]+ex+sd*r*.45*Math.max(.55,Math.abs(cy)))} ${f1(tp+r*.25)}L${f1(c[0]+ex+sd*r*.98*Math.max(.55,Math.abs(cy)))} ${f1(tp-r*.55)}L${f1(c[0]+ex+sd*r*.92*Math.max(.55,Math.abs(cy)))} ${f1(tp+r*.45)}Z" fill="${lit('#a8602a')}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/><path d="M${f1(c[0]+ex+sd*r*.6*Math.max(.55,Math.abs(cy)))} ${f1(tp+r*.22)}L${f1(c[0]+ex+sd*r*.88*Math.max(.55,Math.abs(cy)))} ${f1(tp-r*.3)}L${f1(c[0]+ex+sd*r*.84*Math.max(.55,Math.abs(cy)))} ${f1(tp+r*.32)}Z" fill="${lit('#f0a98a')}"/>`).join('');
  ht+=`<path d="M${f1(c[0]-r*1.08)} ${f1(c[1]-r*.15)}C${f1(c[0]-r*1.12)} ${f1(tp-r*.55)} ${f1(c[0]+r*1.12)} ${f1(tp-r*.55)} ${f1(c[0]+r*1.08)} ${f1(c[1]-r*.15)}Q${f1(c[0]+sx)} ${f1(c[1]-r*.62)} ${f1(c[0]-r*1.08)} ${f1(c[1]-r*.15)}Z" fill="${lit('#a8602a')}" stroke="${INK}" stroke-width="${OW}"/>`;
  ht+=`<ellipse cx="${f1(c[0]+sx*.9)}" cy="${f1(tp-r*.02)}" rx="${f1(r*.56*Math.max(.6,Math.abs(cy)))}" ry="${f1(r*.34)}" fill="${lit('#f6c8a0')}" stroke="${INK}" stroke-width="${OW}"/>`+[-1,1].map(sd=>`<ellipse cx="${f1(c[0]+sx*.9+sd*r*.2*Math.max(.6,Math.abs(cy)))}" cy="${f1(tp-r*.02)}" rx="${f1(r*.07)}" ry="${f1(r*.1)}" fill="${INK}"/>`).join('');
  for(let i=0;i<5;i++){const x=c[0]+sx*.7+(i-2)*r*.36*Math.max(.6,Math.abs(cy));ht+=circ([x,c[1]-r*.52+(i%2)*5],r*.2,hc)}
  ht+=`<path d="M${f1(c[0]+sx*.9-r*.16)} ${f1(tp-r*.45)}l${f1(r*.08)} ${f1(-r*.3)}l${f1(r*.1)} ${f1(r*.22)}l${f1(r*.12)} ${f1(-r*.28)}l${f1(r*.06)} ${f1(r*.32)}Z" fill="${lit(hc)}" stroke="${INK}" stroke-width="${OW*.8}"/>`}
 if(d.headband)ht+=`<path d="M${f1(c[0]-r*.98)} ${f1(c[1]-r*.3)}Q${f1(c[0]+sx)} ${f1(c[1]-r*.55)} ${f1(c[0]+r*.98)} ${f1(c[1]-r*.3)}" stroke="${lit(d.headband)}" stroke-width="${f1(r*.18)}" fill="none"/>`;
 return s+ht}
// ---------- personagem completo ----------
// o: {pose, yaw (graus em relacao a camera: 0 = de frente, 90 = olhando para a direita da tela), face, outfit, glow (0..1 dourado)}
function charSVG(key,o){const d={...CD[key],...(o.outfit||{})},p=fillP(o.pose||{}),J=solve(p),yaw=(o.yaw||0)*D2R,cy=Math.cos(yaw),sy=Math.sin(yaw),bu=d.build||1;
 const pr=v=>[v[0]*cy+v[2]*sy,-v[1],v[2]*cy-v[0]*sy];const Q={};for(const k in J)Q[k]=pr(J[k]);
 const items=[];const add_=(z,s)=>items.push([z,s]);const zm=(...ks)=>ks.reduce((a,k)=>a+Q[k][2],0)/ks.length;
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
  add_(z-2,s)});
 // tronco (elipse em corte: largura projetada depende do giro)
 const wS=Math.hypot(SK.shw*bu*Math.cos(yaw+p.twist*D2R),20*bu*Math.sin(yaw+p.twist*D2R))+14*bu,wH=Math.hypot((SK.hpw+10)*bu*Math.cos(yaw),18*bu*Math.sin(yaw))+4,N=Q.N,P=Q.P;
 const ax=[N[0]-P[0],N[1]-P[1]],al=Math.hypot(...ax)||1,nx=-ax[1]/al,ny=ax[0]/al;
 const tor=(c,ex=0)=>`<path d="M${f1(P[0]+nx*wH)} ${f1(P[1]+ny*wH+ex)}C${f1(P[0]+nx*wH*1.1+ax[0]*.5)} ${f1(P[1]+ny*wH+ax[1]*.5)} ${f1(N[0]+nx*wS*1.08-ax[0]*.12)} ${f1(N[1]+ny*wS-ax[1]*.12)} ${f1(N[0]+nx*wS*.9+ax[0]*.06)} ${f1(N[1]+ny*wS*.9+ax[1]*.06)}Q${f1(N[0]+ax[0]*.12)} ${f1(N[1]+ax[1]*.12)} ${f1(N[0]-nx*wS*.9+ax[0]*.06)} ${f1(N[1]-ny*wS*.9+ax[1]*.06)}C${f1(N[0]-nx*wS*1.08-ax[0]*.12)} ${f1(N[1]-ny*wS-ax[1]*.12)} ${f1(P[0]-nx*wH*1.1+ax[0]*.5)} ${f1(P[1]-ny*wH+ax[1]*.5)} ${f1(P[0]-nx*wH)} ${f1(P[1]-ny*wH+ex)}Q${f1(P[0]-ax[0]*.1)} ${f1(P[1]-ax[1]*.1+ex)} ${f1(P[0]+nx*wH)} ${f1(P[1]+ny*wH+ex)}Z" fill="${c}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
 let ts='';const tc=top=='stripes'?'#f2f2f2':(top||skin);ts+=tor(lit(tc),6);
 const ld=LITE.ld,sg=Math.sign(nx*ld[0]+ny*ld[1])||1;
 ts+=`<path d="M${f1(P[0]-nx*sg*wH*.75)} ${f1(P[1]-ny*sg*wH*.75)}Q${f1((P[0]+N[0])/2-nx*sg*wS*1.05)} ${f1((P[1]+N[1])/2-ny*sg*wS)} ${f1(N[0]-nx*sg*wS*.7)} ${f1(N[1]-ny*sg*wS*.7)}" stroke="${shade(lit(tc),.7)}" stroke-width="${f1(wS*.35)}" fill="none" stroke-linecap="round" opacity=".55"/>`;
 if(LITE.ri>0)ts+=`<path d="M${f1(P[0]+nx*sg*wH*.92)} ${f1(P[1]+ny*sg*wH*.92)}Q${f1((P[0]+N[0])/2+nx*sg*wS*1.02)} ${f1((P[1]+N[1])/2+ny*sg*wS)} ${f1(N[0]+nx*sg*wS*.82)} ${f1(N[1]+ny*sg*wS*.82)}" stroke="${LITE.rim}" stroke-width="5" fill="none" stroke-linecap="round" opacity="${(LITE.ri*.8).toFixed(2)}"/>`;
 const fc=Math.cos(yaw+p.twist*D2R*.5); // quanto do peito aparece
 if(top=='stripes'){for(let i=-3;i<=3;i++){const t=i/3.6;ts+=`<path d="M${f1(P[0]+nx*wH*t)} ${f1(P[1]+ny*wH*t)}L${f1(N[0]+nx*wS*t*.95)} ${f1(N[1]+ny*wS*t*.95)}" stroke="${lit('#151515')}" stroke-width="${f1(wS*.12)}"/>`}}
 if(!top&&fc>.2){ // peito e abdomen (lutadores sem camisa)
  const cx=(P[0]+N[0])/2+sy*wS*.25,cyy=(P[1]+N[1])/2;ts+=`<g opacity="${(.55*fc).toFixed(2)}" stroke="${shade(lit(skin),.62)}" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M${f1(cx-wS*.55*fc)} ${f1(N[1]+al*.34)}Q${f1(cx-wS*.25*fc)} ${f1(N[1]+al*.42)} ${f1(cx)} ${f1(N[1]+al*.32)}Q${f1(cx+wS*.25*fc)} ${f1(N[1]+al*.42)} ${f1(cx+wS*.55*fc)} ${f1(N[1]+al*.34)}"/><path d="M${f1(cx)} ${f1(N[1]+al*.45)}V${f1(P[1]-al*.08)}"/>${[.58,.72,.86].map(k=>`<path d="M${f1(cx-wS*.3*fc)} ${f1(N[1]+al*k)}H${f1(cx+wS*.3*fc)}"/>`).join('')}</g>`}
 if(d.num&&fc>.25){const cx=(P[0]+N[0])/2+sy*wS*.3,cyy=(P[1]+N[1])/2-al*.08,w=wS*.95*fc;ts+=`<rect x="${f1(cx-w/2)}" y="${f1(cyy-al*.17)}" width="${f1(w)}" height="${f1(al*.36)}" rx="4" fill="${lit('#f8f8f4')}" stroke="${INK}" stroke-width="2.5"/><text x="${f1(cx)}" y="${f1(cyy+al*.13)}" font-size="${f1(al*.32)}" text-anchor="middle" font-family="Poppins,sans-serif" font-weight="900" fill="#151515" transform="translate(${f1(cx)} 0) scale(${fc.toFixed(2)} 1) translate(${f1(-cx)} 0)">${d.num}</text>`}
 if(d.trim&&top&&d.sleeve=='tank')ts+=`<path d="M${f1(N[0]-nx*wS*.5+ax[0]*.02)} ${f1(N[1]-ny*wS*.5+ax[1]*.02)}Q${f1(N[0]+ax[0]*.2)} ${f1(N[1]+ax[1]*.2)} ${f1(N[0]+nx*wS*.5+ax[0]*.02)} ${f1(N[1]+ny*wS*.5+ax[1]*.02)}" stroke="${lit(d.trim)}" stroke-width="6" fill="none"/>`;
 // cintura do short de boxe / calca
 ts+=`<path d="M${f1(P[0]+nx*(wH+4)+ax[0]*.16)} ${f1(P[1]+ny*(wH+4)+ax[1]*.16)}L${f1(P[0]-nx*(wH+4)+ax[0]*.16)} ${f1(P[1]-ny*(wH+4)+ax[1]*.16)}L${f1(P[0]-nx*(wH+2)-ax[0]*.08)} ${f1(P[1]-ny*(wH+2)+12)}L${f1(P[0]+nx*(wH+2)-ax[0]*.08)} ${f1(P[1]+ny*(wH+2)+12)}Z" fill="${lit(bot)}" stroke="${INK}" stroke-width="${OW}" stroke-linejoin="round"/>`;
 if(d.trim&&(d.boxer||d.belt))ts+=`<path d="M${f1(P[0]+nx*(wH+4)+ax[0]*.16)} ${f1(P[1]+ny*(wH+4)+ax[1]*.16)}L${f1(P[0]-nx*(wH+4)+ax[0]*.16)} ${f1(P[1]-ny*(wH+4)+ax[1]*.16)}" stroke="${lit(d.trim)}" stroke-width="${d.belt?14:9}"/>`;
 if(d.belt&&fc>.2)ts+=`<ellipse cx="${f1(P[0]+ax[0]*.14+sy*wH*.4)}" cy="${f1(P[1]+ax[1]*.14)}" rx="${f1(26*fc)}" ry="16" fill="${lit('#ffd54a')}" stroke="${INK}" stroke-width="3"/>`;
 if(d.bow)ts+=`<path d="M${f1(N[0]+sy*10-12)} ${f1(N[1]+4)}L${f1(N[0]+sy*10+12)} ${f1(N[1]+14)}V${f1(N[1]+4)}L${f1(N[0]+sy*10-12)} ${f1(N[1]+14)}Z" fill="#111"/>`;
 if(d.towel)ts+=`<path d="M${f1(N[0]-wS*.9)} ${f1(N[1]+4)}Q${f1(N[0])} ${f1(N[1]-12)} ${f1(N[0]+wS*.9)} ${f1(N[1]+4)}L${f1(N[0]+wS*.7)} ${f1(N[1]+40)}L${f1(N[0]+wS*.5)} ${f1(N[1]+8)}Q${f1(N[0])} ${f1(N[1]-2)} ${f1(N[0]-wS*.5)} ${f1(N[1]+8)}L${f1(N[0]-wS*.7)} ${f1(N[1]+40)}Z" fill="${lit('#f4f4f4')}" stroke="${INK}" stroke-width="3"/>`;
 add_((Q.N[2]+Q.P[2])/2-1,ts);
 // pescoco + cabeca
 const hy=(o.yaw||0)+(p.hyaw||0),HD=Q.HD,hr=SK.head*(d.hr||1);RIGOUT.head=[HD[0],HD[1],hr];RIGOUT.Q=Q;
 add_(Q.N[2]+4,caps([Q.N[0],Q.N[1]+6],[lp(Q.N[0],HD[0],.5),lp(Q.N[1],HD[1],.5)],22,22,skin,{nohl:1})+`<g transform="rotate(${f1(p.tilt||0)} ${f1(HD[0])} ${f1(HD[1]+hr*.6)})">${head(d,[HD[0],HD[1]],hr,hy,o.face||{},1)}${o.hat||''}</g>`);
 // bracos
 ['L','R'].forEach((k,i)=>{const S=Q['S'+k],E=Q['E'+k],Wr=Q['W'+k];const sl=d.sleeve,armc=skin;let s='';
  s+=caps(S,E,25*bu,22*bu,armc,{rim:1});if(sl=='short'||sl=='long')s+=caps(S,[lp(S[0],E[0],sl=='long'?1:.55),lp(S[1],E[1],sl=='long'?1:.55)],29*bu,26*bu,top=='stripes'?'#f2f2f2':top,{rim:1});
  s+=caps(E,Wr,22*bu,19*bu,sl=='long'?(top||skin):armc,{rim:1});
  const g=d.glove||(o.gloves?o.gloves:null);
  if(g){const dir=[Wr[0]-E[0],Wr[1]-E[1]],dl=Math.hypot(...dir)||1,gc=[Wr[0]+dir[0]/dl*12,Wr[1]+dir[1]/dl*12];s+=caps([lp(E[0],Wr[0],.6),lp(E[1],Wr[1],.6)],Wr,24,24,'#f2f2f2',{nohl:1});
   const an=Math.atan2(dir[1],dir[0])*180/Math.PI,gr=27*bu*.95;s+=`<g transform="translate(${f1(gc[0])} ${f1(gc[1])}) rotate(${f1(an)})"><ellipse rx="${f1(gr*1.12)}" ry="${f1(gr*.92)}" fill="${lit(g)}" stroke="${INK}" stroke-width="${OW}"/><ellipse cx="${f1(-gr*.25)}" cy="${f1(gr*.62)}" rx="${f1(gr*.42)}" ry="${f1(gr*.3)}" fill="${lit(g)}" stroke="${INK}" stroke-width="${OW}"/><ellipse cx="${f1(gr*.15)}" cy="${f1(-gr*.3)}" rx="${f1(gr*.55)}" ry="${f1(gr*.25)}" fill="#fff" opacity=".25"/><path d="M${f1(-gr*.9)} ${f1(-gr*.55)}Q${f1(-gr*1.1)} 0 ${f1(-gr*.9)} ${f1(gr*.55)}" stroke="${lit('#f2f2f2')}" stroke-width="7" fill="none"/></g>`;
   if(d.gtrim)s+=`<path d="M${f1(Wr[0]-nx*14)} ${f1(Wr[1]-ny*14)}L${f1(Wr[0]+nx*14)} ${f1(Wr[1]+ny*14)}" stroke="${lit(d.gtrim)}" stroke-width="7"/>`}
  else{s+=`<circle cx="${f1(Wr[0])}" cy="${f1(Wr[1])}" r="${f1(14*bu)}" fill="${lit(skin)}" stroke="${INK}" stroke-width="${OW}"/>`;if(o.hold&&o.hold[i])s+=o.hold[i](Wr,E)}
  add_(zm('S'+k,'E'+k,'W'+k)+(g?3:0),s)});
 items.sort((a,b)=>a[0]-b[0]);return items.map(x=>x[1]).join('')}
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
