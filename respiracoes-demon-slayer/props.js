// =====================================================================
//  PROPS E POSES: katana (desenho por codigo), bainha, livro, cinematica inversa dos bracos,
//  posturas de espada (chudan, jodan, hasso), golpe, respiracao ofegante, tontura, meditacao.
//  Coordenadas do boneco: unidades do rig (1 u = 4,2 mm), y para cima, +z = para onde ele olha.
// =====================================================================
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
 else if(s.left)armSet(p,0,s.left);
 return{pose:p,sw:{D,two:s.two!==false,glow:s.glow||0,fire:s.fire||0,heat:s.heat||0,trail:s.trail}}}
// desenho da katana no espaco do personagem (Q = juntas projetadas, yaw em graus)
const f1=v=>(+v).toFixed(1);
function svg(Q,yaw,pose,sw,o={}){if(!sw)return'';const cy=Math.cos(yaw*D2R),sy=Math.sin(yaw*D2R);const J=RIG.solve(RIG.fillP(pose));const W=J.WR,D=sw.D;
 const pr=v=>[v[0]*cy+v[2]*sy,-v[1],v[2]*cy-v[0]*sy];
 let E=cross([1,0,0],D);if(Math.hypot(...E)<.2)E=[0,-1,0];E=norm(E);const F=cross(D,E);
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
 const H=J.HL,P=J.P;const base=[H[0]-8,P[1]-4,H[2]+16];const D=norm(o.D||[.12,-.42,-.9]);const tip=vadd(base,vsc(D,190)),mouth=vadd(base,vsc(D,-6));
 const a=pr(mouth),b=pr(tip);const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l;let s=`<path d="M${f1(a[0]+nx*8)} ${f1(a[1]+ny*8)}L${f1(b[0]+nx*6)} ${f1(b[1]+ny*6)}Q${f1(b[0]+(b[0]-a[0])/l*6)} ${f1(b[1]+(b[1]-a[1])/l*6)} ${f1(b[0]-nx*6)} ${f1(b[1]-ny*6)}L${f1(a[0]-nx*8)} ${f1(a[1]-ny*8)}Z" fill="#3a0f14" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`;
 s+=`<path d="M${f1(a[0]+nx*4)} ${f1(a[1]+ny*4)}L${f1(b[0]+nx*3)} ${f1(b[1]+ny*3)}" stroke="#8a2a30" stroke-width="2.5" opacity=".8"/>`;
 const k1=pr(vadd(base,vsc(D,30)));s+=`<circle cx="${f1(k1[0])}" cy="${f1(k1[1])}" r="5" fill="#c8a24a" stroke="${INK}" stroke-width="2"/>`;
 // cabo e guarda saindo da bainha (quando a espada esta guardada)
 if(o.sheathed){const hD=vsc(D,-1),g0=vadd(mouth,vsc(hD,4)),g1=vadd(mouth,vsc(hD,76));const A=pr(g0),B=pr(g1);const hl=Math.hypot(B[0]-A[0],B[1]-A[1])||1,hx=-(B[1]-A[1])/hl,hy=(B[0]-A[0])/hl;
  s+=`<ellipse cx="${f1(A[0])}" cy="${f1(A[1])}" rx="17" ry="7" transform="rotate(${f1(Math.atan2(B[1]-A[1],B[0]-A[0])*57.3+90)} ${f1(A[0])} ${f1(A[1])})" fill="#2b2a33" stroke="#c8a24a" stroke-width="2.4"/>`;
  s+=`<path d="M${f1(A[0]+hx*9)} ${f1(A[1]+hy*9)}L${f1(B[0]+hx*9)} ${f1(B[1]+hy*9)}L${f1(B[0]-hx*9)} ${f1(B[1]-hy*9)}L${f1(A[0]-hx*9)} ${f1(A[1]-hy*9)}Z" fill="#1e2340" stroke="${INK}" stroke-width="3"/><circle cx="${f1(B[0])}" cy="${f1(B[1])}" r="9.5" fill="#c8a24a" stroke="${INK}" stroke-width="3"/>`}
 return s}
return{ik,hold,svg,saya,U}})();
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
