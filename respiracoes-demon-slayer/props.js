// =====================================================================
//  PROPS E POSES: katana (desenho por codigo), bainha, livro, cinematica inversa dos bracos,
//  posturas de espada (chudan, jodan, hasso), golpe, respiracao ofegante, tontura, meditacao.
//  Coordenadas do boneco: unidades do rig (1 u = 4,2 mm), y para cima, +z = para onde ele olha.
// =====================================================================
const RIGOUT_SW={behind:false};
const KAT=(()=>{const U=1/0.0042;   // unidades do rig por metro
const D2R=Math.PI/180;
// ---------- cinematica inversa do braco (Levenberg-Marquardt numerico sobre shf, sab, el, ain) ----------
const armSet=(p,i,x)=>{p.shf=[...p.shf];p.sab=[...p.sab];p.el=[...p.el];p.ain=[...(p.ain||[0,0])];p.shf[i]=x[0];p.sab[i]=x[1];p.el[i]=Math.max(0,x[2]);p.ain[i]=x[3]};
const wrist=(p,i)=>RIG.solve(p)[i?'WR':'WL'];
function ik(pose,i,T,hint){const p=RIG.fillP(pose);let x=hint?hint.slice():[p.shf[i],p.sab[i],p.el[i],(p.ain||[0,0])[i]];const lim=[[-60,185],[-20,160],[0,150],[-60,90]];
 const err=x=>{armSet(p,i,x);const w=wrist(p,i);return[w[0]-T[0],w[1]-T[1],w[2]-T[2]]};let lam=.02;
 for(let it=0;it<14;it++){const e=err(x),E=e[0]*e[0]+e[1]*e[1]+e[2]*e[2];if(E<.25)break;const J=[];for(let k=0;k<4;k++){const y=x.slice();y[k]+=.5;const f=err(y);J.push([(f[0]-e[0])/.5,(f[1]-e[1])/.5,(f[2]-e[2])/.5])}
  // (JtJ + lam*diag) dx = -Jt e, com regularizacao para a dica (evita torcoes estranhas)
  const A=[...Array(4)].map((_,a)=>[...Array(4)].map((_,b)=>J[a][0]*J[b][0]+J[a][1]*J[b][1]+J[a][2]*J[b][2]));const g=J.map(r=>r[0]*e[0]+r[1]*e[1]+r[2]*e[2]);
  for(let a=0;a<4;a++){A[a][a]*=1+lam;A[a][a]+=.6;g[a]+=hint?.6*(x[a]-hint[a])*.15:0}
  const dx=solve4(A,g.map(v=>-v));let y=x.map((v,k)=>Math.max(lim[k][0],Math.min(lim[k][1],v+dx[k])));const e2=err(y),E2=e2[0]*e2[0]+e2[1]*e2[1]+e2[2]*e2[2];
  if(E2<E){x=y;lam*=.5}else lam*=4}
 armSet(p,i,x);return x}
function solve4(A,b){const n=4,M=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let mx=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[mx][c]))mx=r;[M[c],M[mx]]=[M[mx],M[c]];const d=M[c][c]||1e-9;
 for(let r=0;r<n;r++){if(r==c)continue;const f=M[r][c]/d;for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}return M.map((r,i)=>r[n]/(r[i]||1e-9))}
// ---------- espada: s = {G (ponto da mao direita, u), D (direcao da lamina), two (duas maos), hintR, hintL} ----------
// devolve a pose com os bracos resolvidos e o estado da espada (para desenhar)
function hold(pose,s){const p={...RIG.fillP(pose)};const D=norm(s.D);const G=s.G;
 const xr=ik(p,1,G,s.hintR||[60,20,40,10]);armSet(p,1,xr);
 if(s.two!==false){const L=sub(G,vsc(D,s.gap||40));const xl=ik(p,0,L,s.hintL||[50,15,50,15]);armSet(p,0,xl)}
 else if(s.leftT){const xl=ik(p,0,s.leftT,s.hintL||[30,20,80,30]);armSet(p,0,xl)}   // mao esquerda na boca da bainha (saque e noto)
 else if(s.left)armSet(p,0,s.left);
 return{pose:p,sw:{D,E:s.E,two:s.two!==false,glow:s.glow||0,fire:s.fire||0,heat:s.heat||0,trail:s.trail,sheath:s.sheath}}}
// geometria da bainha na cintura esquerda (mesma do desenho): K = boca (koiguchi), Ds = direcao da bainha (para tras e para baixo)
function sayaGeom(pose,o={}){const J=RIG.solve(RIG.fillP(pose)),H=J.HL,P=J.P;const Ds=norm(o.D||[.12,-.42,-.9]),base=vadd([H[0]-8,P[1]-4,H[2]+16],vsc(Ds,o.pull||0));return{K:vadd(base,vsc(Ds,-6)),Ds}}
// desenho da katana no espaco do personagem (Q = juntas projetadas, yaw em graus)
const f1=v=>(+v).toFixed(1);
function svg(Q,yaw,pose,sw,o={}){if(!sw)return'';const cy=Math.cos(yaw*D2R),sy=Math.sin(yaw*D2R);const J=RIG.solve(RIG.fillP(pose));const W=J.WR,D=sw.D;
 const pr=v=>[v[0]*cy+v[2]*sy,-v[1],v[2]*cy-v[0]*sy];
 let E=sw.E?norm(sw.E):cross([1,0,0],D);if(Math.hypot(...E)<.2)E=[0,-1,0];E=norm(sub(E,vsc(D,dot(E,D))));const F=cross(D,E);
 const at=(t,e=0,f=0)=>pr(vadd(vadd(vadd(W,vsc(D,t)),vsc(E,e)),vsc(F,f)));
 // lamina com curvatura (sori) e ponta (kissaki)
 const L0=16,L1=16+172,N=22;const edge=[],back=[],mid=[];for(let k=0;k<=N;k++){const u=k/N,t=lp(L0,L1,u),so=-7*u*u,w=lp(7.6,5.4,u)*(u>.9?Math.sqrt(Math.max(0,(1-u)/.1)):1);
  edge.push(at(t,so+w*.55));back.push(at(t,so-w*.45));mid.push(at(t,so+w*.18))}
 // largura minima na tela (lamina vista de lado)
 const fat=(A,B,m)=>A.map((a,k)=>{const b=B[k],dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy);if(l>=m)return a;const n=k<A.length-1?[A[k+1][0]-a[0],A[k+1][1]-a[1]]:[a[0]-A[k-1][0],a[1]-A[k-1][1]],nl=Math.hypot(...n)||1;const px=-n[1]/nl,py=n[0]/nl;const s=(dx*px+dy*py)>=0?1:-1;return[b[0]+px*m*s,b[1]+py*m*s,a[2]]});
 const ed=fat(edge,back,2.2);
 const poly=[...ed,...back.slice().reverse()].map(q=>f1(q[0])+' '+f1(q[1])).join('L');
 const hamon=mid.map((q,k)=>{const e=ed[k],w=.5+.5*Math.sin(k*1.7);return[lp(q[0],e[0],w*.5),lp(q[1],e[1],w*.5)]}).map((q,k)=>(k?'L':'M')+f1(q[0])+' '+f1(q[1])).join('');
 const g=sw.glow||0,heat=sw.heat||0;let s='';
 // profundidade do meio da lamina x cabeca (para o personagem decidir se a espada vai atras dele)
 RIGOUT_SW.behind=pr(vadd(W,vsc(D,100)))[2]<pr(J.HD)[2]-18&&pr(vadd(W,vsc(D,100)))[1]<pr(J.N)[1];
 // cabo (tsuka) trancado, kashira, tsuba, habaki
 const a=at(-66),b=at(8);const hl=Math.hypot(b[0]-a[0],b[1]-a[1])||1,hx=(b[0]-a[0])/hl,hy=(b[1]-a[1])/hl,nx=-hy,ny=hx;const tw=9.5;
 s+=`<path d="M${f1(a[0]+nx*tw)} ${f1(a[1]+ny*tw)}L${f1(b[0]+nx*tw*.9)} ${f1(b[1]+ny*tw*.9)}L${f1(b[0]-nx*tw*.9)} ${f1(b[1]-ny*tw*.9)}L${f1(a[0]-nx*tw)} ${f1(a[1]-ny*tw)}Z" fill="#1e2340" stroke="${INK}" stroke-width="3.2" stroke-linejoin="round"/>`;
 let dm='';for(let k=0;k<8;k++){const u0=k/8,u1=(k+.5)/8,u2=(k+1)/8;const P=u=>[lp(a[0],b[0],u),lp(a[1],b[1],u)];const p0=P(u0),p1=P(u1),p2=P(u2);dm+=`M${f1(p0[0]+nx*tw*.8)} ${f1(p0[1]+ny*tw*.8)}L${f1(p1[0]-nx*tw*.8)} ${f1(p1[1]-ny*tw*.8)}L${f1(p2[0]+nx*tw*.8)} ${f1(p2[1]+ny*tw*.8)}M${f1(p0[0]-nx*tw*.8)} ${f1(p0[1]-ny*tw*.8)}L${f1(p1[0]+nx*tw*.8)} ${f1(p1[1]+ny*tw*.8)}L${f1(p2[0]-nx*tw*.8)} ${f1(p2[1]-ny*tw*.8)}`}
 s+=`<path d="${dm}" stroke="#d9d2c0" stroke-width="2.1" fill="none" opacity=".85"/>`;
 s+=`<ellipse cx="${f1(a[0])}" cy="${f1(a[1])}" rx="${f1(tw*1.05)}" ry="${f1(tw*1.05)}" fill="#c8a24a" stroke="${INK}" stroke-width="3"/>`;
 // tsuba: disco perpendicular a lamina (elipse projetada)
 const tc=W.slice();const ring=[...Array(18)].map((_,k)=>{const an=k/18*Math.PI*2;return pr(vadd(vadd(W,vsc(D,11)),vadd(vsc(E,Math.cos(an)*19),vsc(F,Math.sin(an)*17))))});
 s+=`<path d="M${ring.map(q=>f1(q[0])+' '+f1(q[1])).join('L')}Z" fill="#2b2a33" stroke="#c8a24a" stroke-width="2.4"/><path d="M${ring.map(q=>f1(q[0])+' '+f1(q[1])).join('L')}Z" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
 const h0=at(13,-1),h1=at(19,-1);s+=`<path d="M${f1(h0[0])} ${f1(h0[1])}L${f1(h1[0])} ${f1(h1[1])}" stroke="#e0b64e" stroke-width="10" stroke-linecap="butt"/>`;
 // lamina: aco claro, linha de tempera ondulada, fio brilhante; aquece para laranja com o brilho das chamas
 const steel=heat>0?`rgb(${Math.round(lp(222,255,heat))},${Math.round(lp(230,170,heat))},${Math.round(lp(240,80,heat))})`:'#dfe6f1';
 s+=`<path d="M${poly}Z" fill="${steel}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
 s+=`<path d="M${back.map(q=>f1(q[0])+' '+f1(q[1])).join('L')}" stroke="${heat>0?'#b0501a':'#8e9db3'}" stroke-width="3" fill="none" opacity=".75"/>`;
 s+=`<path d="${hamon}" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="${R2(.9-heat*.3,2)}"/>`;
 s+=`<path d="M${ed.map(q=>f1(q[0])+' '+f1(q[1])).join('L')}" stroke="#ffffff" stroke-width="1.6" fill="none" opacity=".95"/>`;
 if(g>0){const pts=mid.map(q=>f1(q[0])+' '+f1(q[1])).join('L');
  s+=`<path d="M${pts}" stroke="rgba(255,140,40,${R2(.55*g,2)})" stroke-width="${f1(26*g+6)}" fill="none" stroke-linecap="round" filter="url(#gw2)"/>`;
  s+=`<path d="M${pts}" stroke="rgba(255,236,170,${R2(.9*g,2)})" stroke-width="${f1(6+4*g)}" fill="none" stroke-linecap="round"/>`}
 // linguas de fogo saindo da lamina (estilo desenho: contorno escuro, laranja, miolo amarelo)
 if(sw.fire>0){let fl='';const nF=9;for(let k=0;k<nF;k++){const u=(k+.5)/nF,t=lp(L0+10,L1-8,u),ph=GT*7+k*1.9,h=(14+12*Math.sin(ph))*sw.fire*(1-.4*u),lean=6*Math.sin(ph*.7);
   const p0=at(t-7,0),p1=at(t+7,0),tip=pr(vadd(vadd(W,vsc(D,t+lean)),[0,h+10,0]));fl+=`<path d="M${f1(p0[0])} ${f1(p0[1])}Q${f1((p0[0]+tip[0])/2-4)} ${f1((p0[1]+tip[1])/2)} ${f1(tip[0])} ${f1(tip[1])}Q${f1((p1[0]+tip[0])/2+4)} ${f1((p1[1]+tip[1])/2)} ${f1(p1[0])} ${f1(p1[1])}Z" fill="url(#og)" stroke="#7a1606" stroke-width="2.2" opacity="${R2(Math.min(1,sw.fire*1.4),2)}"/>`}
  s=fl+s}
 return s}
// bainha (saya) presa no quadril esquerdo, com o cabo para a frente; k = quanto da lamina ainda esta dentro (1 = guardada)
function saya(Q,yaw,pose,o={}){const cy=Math.cos(yaw*D2R),sy=Math.sin(yaw*D2R);const J=RIG.solve(RIG.fillP(pose));const pr=v=>[v[0]*cy+v[2]*sy,-v[1],v[2]*cy-v[0]*sy];
 const H=J.HL,P=J.P;const D=norm(o.D||[.12,-.42,-.9]);const base=vadd([H[0]-8,P[1]-4,H[2]+16],vsc(D,o.pull||0));const tip=vadd(base,vsc(D,190)),mouth=vadd(base,vsc(D,-6));
 const a=pr(mouth),b=pr(tip);const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;let s=`<path d="M${f1(a[0]+nx*8)} ${f1(a[1]+ny*8)}L${f1(b[0]+nx*6)} ${f1(b[1]+ny*6)}Q${f1(b[0]+(b[0]-a[0])/l*6)} ${f1(b[1]+(b[1]-a[1])/l*6)} ${f1(b[0]-nx*6)} ${f1(b[1]-ny*6)}L${f1(a[0]-nx*8)} ${f1(a[1]-ny*8)}Z" fill="#3a0f14" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
 s+=`<path d="M${f1(a[0]+nx*4)} ${f1(a[1]+ny*4)}L${f1(b[0]+nx*3)} ${f1(b[1]+ny*3)}" stroke="#8a2a30" stroke-width="2.5" opacity=".8"/>`;
 const k1=pr(vadd(base,vsc(D,30)));s+=`<circle cx="${f1(k1[0])}" cy="${f1(k1[1])}" r="5" fill="#c8a24a" stroke="${INK}" stroke-width="2"/>`;
 // cabo e guarda saindo da bainha (quando a espada esta guardada)
 if(o.sheathed){const hD=vsc(D,-1),g0=vadd(mouth,vsc(hD,4)),g1=vadd(mouth,vsc(hD,76));const A=pr(g0),B=pr(g1);const hl=Math.hypot(B[0]-A[0],B[1]-A[1])||1,hx=-(B[1]-A[1])/hl,hy=(B[0]-A[0])/hl;
  s+=`<ellipse cx="${f1(A[0])}" cy="${f1(A[1])}" rx="17" ry="7" transform="rotate(${f1(Math.atan2(B[1]-A[1],B[0]-A[0])*57.3+90)} ${f1(A[0])} ${f1(A[1])})" fill="#2b2a33" stroke="#c8a24a" stroke-width="2.4"/>`;
  s+=`<path d="M${f1(A[0]+hx*9)} ${f1(A[1]+hy*9)}L${f1(B[0]+hx*9)} ${f1(B[1]+hy*9)}L${f1(B[0]-hx*9)} ${f1(B[1]-hy*9)}L${f1(A[0]-hx*9)} ${f1(A[1]-hy*9)}Z" fill="#1e2340" stroke="${INK}" stroke-width="3"/><circle cx="${f1(B[0])}" cy="${f1(B[1])}" r="9.5" fill="#c8a24a" stroke="${INK}" stroke-width="3"/>`}
 return s}
return{ik,hold,svg,saya,sayaGeom,U}})();
// ---------- posturas do corpo (pernas e tronco) ----------
const STANCE={
 // em guarda: pe direito a frente, joelhos levemente dobrados, peso centralizado
 guard:(t,i=1,k=1)=>({hip:[lp(0,-12,k),lp(0,22,k)],knee:[lp(3,14,k),lp(3,20,k)],hab:[lp(5,9,k),lp(5,5,k)],lean:lp(0,4,k)+1.2*sn(t*1.6),br:1.5*sn(t*1.6),twist:lp(0,-6,k),tilt:0,hnod:lp(0,4,k)}),
 // passo longo do golpe
 lunge:(t,k=1)=>({hip:[lp(-12,-24,k),lp(22,50,k)],knee:[lp(14,10,k),lp(20,52,k)],hab:[9,6],lean:lp(4,16,k),twist:lp(-6,-14,k),hnod:lp(4,10,k)}),
 idle:(t,i=1)=>({hip:[0,0],knee:[3,3],hab:[5,5],lean:.8*sn(t*1.5),br:1.6*sn(t*1.5)}),
};
// respiracao ofegante (cada vez mais rapida): fase acumulada para nao "pular"
const PANT=(t,t0,t1,f0=1.2,f1=4.2)=>{const d=Math.max(0,t-t0),T=t1-t0,k=cl(d/T);const ph=2*Math.PI*(f0*d+(f1-f0)*d*d/(2*T));return{ph,k,s:sn(ph)}};

// =====================================================================
//  KEN — golpes de espada como no kendo/kenjutsu (referencia para os movimentos):
//  kamae chudan: pe direito a frente, calcanhar esquerdo levantado, tronco reto, mao esquerda um punho a frente
//  do umbigo, ponta na altura da garganta. Furikaburi: a espada sobe por cima da cabeca com a lamina para tras.
//  Golpe: o pe da frente avanca e bate (fumikomi), o quadril empurra, os bracos estendem, a mao esquerda puxa
//  para o umbigo e a direita empurra; a lamina comeca devagar, acelera e da um "estalo" de pulso no impacto
//  (te-no-uchi), parando firme. Zanshin: a postura e a atencao continuam depois do corte.
//  Kesa-giri: corte diagonal do ombro direito ate o quadril esquerdo, a partir de hasso.
//  Nukitsuke: a lamina desliza para fora da bainha (a mao esquerda segura a boca) e varre na horizontal.
//  Noto: chiburi (sacudida), o dorso da lamina apoia na mao esquerda e desliza ate a ponta entrar na bainha.
// =====================================================================
const KEN=(()=>{const D2R=Math.PI/180;
// chaves (no plano do corte): phi = angulo das maos acima da horizontal (a partir do centro dos ombros, graus),
// r = distancia das maos (u), th = angulo da lamina acima da horizontal (para a frente), x = deslocamento lateral, psi = giro do plano
const K={chudan:{phi:-50,r:98,th:26,x:6},jodan:{phi:76,r:112,th:128,x:6},furi:{phi:82,r:114,th:156,x:6},
 men:{phi:-2,r:124,th:2,x:4},kiri:{phi:-46,r:112,th:-34,x:2},gedan:{phi:-64,r:98,th:-20,x:4},
 hasso:{phi:24,r:60,th:100,x:42},kesaTop:{phi:55,r:100,th:140,x:30,psi:-40},kesaHit:{phi:-6,r:118,th:-4,x:4,psi:-40},kesaEnd:{phi:-50,r:108,th:-30,x:-6,psi:-40},
 ver:{phi:-32,r:72,th:86,x:30}};
const get=k=>typeof k=='string'?K[k]:k;
const mix=(a,b,k)=>{a=get(a);b=get(b);const o={};for(const n of ['phi','r','th','x','psi'])o[n]=lp(a[n]||0,b[n]||0,k);return o};
// chave -> especificacao da espada (mao direita G, direcao D, fio E) para KAT.hold
function spec(key,pose,ex={}){const J=RIG.solve(RIG.fillP(pose)),sc=vlp(J.SL,J.SR,.5),k=get(key);const ph=k.phi*D2R,th=k.th*D2R,ps=(k.psi||0)*D2R;
 const rz=v=>[v[0]*Math.cos(ps)-v[1]*Math.sin(ps),v[0]*Math.sin(ps)+v[1]*Math.cos(ps),v[2]];
 const off=rz([k.x,k.r*Math.sin(ph),k.r*Math.cos(ph)]),D=norm(rz([0,Math.sin(th),Math.cos(th)])),E=norm(rz([0,-Math.cos(th),Math.sin(th)]));
 const sh=Math.max(5,Math.min(175,k.phi+62)),el=Math.max(8,Math.min(110,(128-k.r)*1.6));
 return{G:vadd(sc,off),D,E,hintR:[sh,14,el,4],hintL:[sh-6,12,el+8,10],...ex}}
// um golpe no tempo: p = {a (comeca a subir), b (no alto), c (impacto), d (fim do corte), from, top, hit, end, psi}
function cut(t,p){const A=p.from||'chudan',T=p.top||'furi',Hh=p.hit||'men',En=p.end||'kiri';let key,ph,k;
 if(t<p.a){key=get(A);ph='kamae';k=0}
 else if(t<p.b){k=ez((t-p.a)/(p.b-p.a));key=mix(A,T,k);ph='sobe'}
 else if(t<p.c){const u=(t-p.b)/(p.c-p.b),uf=Math.pow(u,1.6),ut=Math.pow(u,2.5),a=get(T),b=get(Hh);   // a lamina "atrasa" e estala no fim
  key={phi:lp(a.phi,b.phi,uf),r:lp(a.r,b.r,uf),th:lp(a.th,b.th,ut),x:lp(a.x,b.x,uf),psi:lp(a.psi||0,b.psi||0,uf)};ph='desce';k=u}
 else if(t<p.d){const u=(t-p.c)/(p.d-p.c);k=eo(u);key=mix(Hh,En,k);
  // te-no-uchi: tranco curto logo depois do impacto (a lamina para firme e assenta)
  const sh=Math.exp(-u*9)*Math.sin(u*20)*(p.shime??4);key={...key,th:key.th+sh};ph='segue'}
 else{key=get(En);ph='zanshin';k=1}
 if(p.psi!=null)key={...key,psi:p.psi};return{key,ph,k}}
// corpo durante o golpe (pernas e tronco): kamae -> sobe (peso atras) -> desce (fumikomi: pe da frente avanca e dobra, perna de tras estica) -> zanshin
function body(t,p,o={}){const g={hip:[-14,20],knee:[16,22],hab:[8,5],ank:[22,0],lean:2,twist:-4,hnod:2,side:0,br:1.2*sn(t*1.4)};
 const up=ez((t-p.a)/(p.b-p.a)),dn=cl((t-p.b)/(p.c-p.b+.06)),fo=ez((t-p.c)/(p.d-p.c)),rec=o.rec?ez((t-p.d-.25)/.6):0;
 const lean=2-3*up*(1-dn)+lp(0,7,ez(dn))-2*rec,front=lp(20,36,ez(dn)),fk=lp(22,40,ez(dn))-6*fo,back=lp(-14,-28,ez(dn)),bk=lp(16,6,ez(dn));
 return{...g,hip:[back,front],knee:[bk,fk],ank:[lp(22,34,ez(dn)),0],lean,twist:-4-6*ez(dn)+4*fo,hnod:2-lean*.5+3*up*(1-dn)}}
// passo do fumikomi: 0..1 (o pe avanca durante a descida)
const step=(t,p)=>ez((t-p.b+.04)/(p.c-p.b+.12));
// saque (nukitsuke): q 0..1 -> {spec (espada), saya (bainha: direcao, recuo, por cima)}
const DS0=norm([.12,-.42,-.9]),GX=[86,246,112];
const kOf=(pose,D,pull)=>KAT.sayaGeom(pose,{D,pull}).K;
const lineD=(pose,G,pull,D0)=>{let D=norm(sub(kOf(pose,D0,pull),G));return norm(sub(kOf(pose,D,pull),G))};
function draw(q,pose,ex={}){const K0=kOf(pose,DS0,0),G0=sub(K0,vsc(DS0,13));
 if(q<.16){const k=ez(q/.16);return{spec:{G:vlp([28,160,46],G0,k),D:DS0,two:false,leftT:vadd(K0,[4,6,8]),sheath:1,hintR:[40,20,90,40],hintL:[25,25,75,30],...ex},saya:{D:DS0,front:1}}}
 if(q<.64){const k=ez((q-.16)/.48),pull=lp(0,14,k),G=vlp(G0,GX,k),D=lineD(pose,G,pull,DS0);   // a lamina desliza para fora; a bainha gira junto
  return{spec:{G,D,two:false,leftT:vadd(kOf(pose,D,pull),[4,6,8]),sheath:1,hintR:[70,35,50,20],hintL:[25,25,75,30],...ex},saya:{D,pull,front:1}}}
 const Dx=lineD(pose,GX,14,DS0);
 if(q<.72){const k=ez((q-.64)/.08),pull=lp(14,34,k),G=vlp(GX,[96,250,118],k),D=lineD(pose,G,pull,Dx);    // saya-biki: a ponta sai
  return{spec:{G,D,two:false,leftT:vadd(kOf(pose,Dx,pull),[4,6,8]),sheath:k<.7?1:0,hintR:[75,40,40,20],hintL:[25,25,75,30],...ex},saya:{D:Dx,pull,front:1}}}
 // corte horizontal: a lamina varre de tras/esquerda, pela frente, ate a direita; a bainha volta ao lugar
 // a mao esquerda continua na boca da bainha (saya-biki) e volta com ela para a cintura
 const k=ez((q-.72)/.28),a0=Math.atan2(Dx[0],Dx[2]),a=lp(a0,.55,k),y=lp(Dx[1],.04,k),c=Math.sqrt(1-y*y),Ds=norm(vlp(Dx,DS0,k)),pull=lp(34,0,k);
 return{spec:{G:vlp([96,250,118],[28,246,124],k),D:[Math.sin(a)*c,y,Math.cos(a)*c],E:[0,-1,0],two:false,leftT:vadd(kOf(pose,Ds,pull),[4,6,8]),hintR:[85,40,20,10],hintL:[25,25,75,30],...ex},saya:{D:Ds,pull,front:k<.5?1:0}}}
// noto (como no iaido): q 0..1 -> chiburi (sacudida para a direita) -> a lamina vem ate a mao esquerda na boca da bainha
//  (apontando para a esquerda) -> o dorso desliza pela mao enquanto a direita vai para a frente/direita e a bainha gira
//  para receber a ponta -> a lamina entra devagar ate o clique (q=1). Sem saltos entre as fases.
function noto(q,pose,ex={}){const K0=kOf(pose,DS0,0),PE=25,Dn=lineD(pose,GX,PE,DS0),hL=[25,25,75,30];
 const Dc=norm([.5,-.55,.67]),Gc=[74,196,108],D0=norm([-1,-.08,-.1]),Gs=sub(K0,vsc(D0,24));
 if(q<.16){const k=q/.16,s=k<.6?ez(k/.6):1;const G=vlp([24,230,118],Gc,s),D=norm(vlp([.15,.45,.88],Dc,s));   // chiburi: estala para baixo, a direita
  return{spec:{G,D,two:false,leftT:vadd(K0,[4,6,8]),hintR:[60,40,20,10],hintL:hL,...ex},saya:{D:DS0}}}
 if(q<.36){const k=ez((q-.16)/.2),ac=Math.atan2(Dc[0],Dc[2]),as=Math.atan2(D0[0],D0[2]),a=lp(ac,as,k),y=lp(Dc[1],D0[1],k),c=Math.sqrt(1-y*y);   // a ponta passa pela frente e o dorso pousa na mao esquerda
  return{spec:{G:vlp(Gc,Gs,k),D:[Math.sin(a)*c,y,Math.cos(a)*c],two:false,leftT:vadd(K0,[4,6,8]),hintR:[60,40,20,10].map((v,i)=>lp(v,[40,30,70,20][i],k)),hintL:hL,...ex},saya:{D:DS0}}}
 if(q<.72){const k=ez((q-.36)/.36),Ds=norm(vlp(DS0,Dn,ez(cl((q-.46)/.26)))),pull=lp(0,PE,k),G=vlp(Gs,GX,k),K=kOf(pose,Ds,pull);   // o dorso desliza pela mao
  return{spec:{G,D:norm(sub(K,G)),two:false,leftT:vadd(K,[4,6,8]),hintR:[40,30,70,20].map((v,i)=>lp(v,[55,30,60,30][i],k)),hintL:hL,...ex},saya:{D:Ds,pull}}}
 const k=ez((q-.72)/.28),pull=lp(PE,0,k),Kk=kOf(pose,Dn,pull),G=sub(Kk,vsc(Dn,lp(Math.hypot(...sub(kOf(pose,Dn,PE),GX)),13,k)));   // a lamina entra devagar; a bainha vem ao encontro
 return{spec:{G,D:Dn,two:false,leftT:vadd(Kk,[4,6,8]),sheath:1,hintR:[55,30,60,30],hintL:hL,...ex},saya:{D:Dn,pull,front:1}}}
return{K,get,mix,spec,cut,body,step,draw,noto}})();
