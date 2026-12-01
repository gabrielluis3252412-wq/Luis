// =====================================================================
//  ANIMACAO CORPORAL — camada de movimento sobre as poses do roteiro
//  Na primeira vez que um plano e desenhado, ele e "ensaiado": o roteiro do plano roda quadro a quadro
//  (60 qps) so registrando onde cada personagem esta e que pose o roteiro pediu. Com a trajetoria
//  inteira em maos (passado e futuro), cada personagem ganha:
//   - passos de verdade: pe de apoio parado no chao (posicao fixa no mundo), pe de balanco em arco,
//     calcanhar que toca primeiro e pe que rola na saida, joelho/tornozelo por cinematica inversa;
//   - ritmo pela distancia percorrida (sem patinar), passada maior quando anda mais rapido;
//   - aceleracao e freada naturais (o caminho do roteiro e re-temporizado), passos de ajuste ao parar,
//     bracos que continuam balancando e assentam como pendulo, corpo que estabiliza;
//   - quadril que sobe/desce e transfere o peso, quadril e ombros girando em oposicao, cabeca que
//     compensa e balanca com atraso (acao sobreposta);
//   - giro do corpo na direcao do movimento: cabeca primeiro, depois ombros, depois quadril;
//   - respiracao, troca de peso de uma perna para a outra, micro-movimentos da cabeca, cada personagem
//     com o seu ritmo (clones nunca sincronizados);
//   - postura pela emocao (feliz, triste/cansado, com medo, concentrado...);
//   - trocas bruscas de pose viram transicoes com leve sobra (inercializacao por mola amortecida).
//  Tudo e deterministico: o mesmo quadro sai igual em qualquer ordem de render e em qualquer processo.
// =====================================================================
let MREC=null;
const MOT=(()=>{
const FPS=60,DT=1/FPS,D2R=Math.PI/180,R2D=180/Math.PI,TAU=Math.PI*2;
const SKL=RIG.SK,TH=SKL.th,SHN=SKL.sh,LEG=TH+SHN,HPW=SKL.hpw,ANK=SKL.ank;
const V0=330,VLOC=22,VRUN=470;   // unidades do boneco por segundo (1 m ~ 280 u): caminhada normal ~1,2 m/s
// vetor da pose: indices
const I={x:0,y:1,air:2,lean:3,side:4,twist:5,htw:6,hip:7,hab:9,knee:11,ank:13,shf:15,sab:17,el:19,ain:21,tilt:23,hyaw:24,hnod:25,br:26,rot:27,sx:28,sy:29},NV=30;
const toV=(p,rot)=>{const v=new Float64Array(NV),A=(i,k,d)=>{const q=p[k]||d;v[i]=q[0];v[i+1]=q[1]};
 v[0]=p.x||0;v[1]=p.y||0;v[2]=p.air||0;v[3]=p.lean||0;v[4]=p.side||0;v[5]=p.twist||0;v[6]=p.htw||0;
 A(7,'hip',[0,0]);A(9,'hab',[6,6]);A(11,'knee',[4,4]);A(13,'ank',[0,0]);A(15,'shf',[4,4]);A(17,'sab',[10,10]);A(19,'el',[14,14]);A(21,'ain',[0,0]);
 v[23]=p.tilt||0;v[24]=p.hyaw||0;v[25]=p.hnod||0;v[26]=p.br||0;v[27]=rot||0;return v};
const toP=v=>({gr:0,x:v[0],y:v[1],air:0,lean:v[3],side:v[4],twist:v[5],htw:v[6],hip:[v[7],v[8]],hab:[v[9],v[10]],knee:[v[11],v[12]],ank:[v[13],v[14]],
 shf:[v[15],v[16]],sab:[v[17],v[18]],el:[v[19],v[20]],ain:[v[21],v[22]],tilt:v[23],hyaw:v[24],hnod:v[25],br:v[26]});
const angd=(a,b)=>{let d=(a-b)%360;if(d>180)d-=360;if(d<-180)d+=360;return d};
const clp=(x,a,b)=>x<a?a:x>b?b:x,sstep=x=>{x=clp(x,0,1);return x*x*(3-2*x)},gb=(x,m,s)=>Math.exp(-(((x-m)/s)**2));
const hsh=(i,a)=>{const x=Math.sin(i*127.1+a*311.7)*43758.5453;return x-Math.floor(x)};
// ruido suave deterministico (soma de senos com fases do personagem)
const nz=(t,id,c)=>(Math.sin(t*.73+hsh(id,c)*6.3)*.5+Math.sin(t*1.31+hsh(id,c+1)*6.3)*.3+Math.sin(t*2.17+hsh(id,c+2)*6.3)*.2);
// sinal "segura e troca" (troca de peso, olhadas): valor em [-1,1] que fica parado alguns segundos e muda suave
const hold=(t,id,c,tmin,tmax,dur)=>{const P=tmin+(tmax-tmin)*.5;const k=Math.floor((t+hsh(id,c)*P)/P),fr=(t+hsh(id,c)*P)/P-k;
 const val=j=>{const r=hsh(id*31+j,c);return r<.18?0:(hsh(j*7+id,c+3)*2-1)};const a=val(k),b=val(k+1),tr=clp((fr-(1-dur/P))/(dur/P),0,1);return lp(a,b,sstep(tr))};
// troca de peso parado: alterna de perna a cada 4-6 s (ritmo proprio de cada personagem), as vezes fica no meio
const wshift=(t,id)=>{const P=4.2+1.8*hsh(id,7),x=(t+hsh(id,8)*P)/P,k=Math.floor(x),fr=x-k;
 const val=j=>(j%2?1:-1)*(.5+.5*hsh(id*13+j,9))*(hsh(id*17+j,10)<.15?.15:1);return lp(val(k),val(k+1),sstep(clp((fr-.8)/.2,0,1)))};
// ---------- postura pela emocao ----------
const MP={happy:{lean:-1.5,hnod:-2,bob:1.25,arm:1.15,lift:1.15,brT:.9},grin:{lean:-1.5,hnod:-2,bob:1.25,arm:1.15,lift:1.1,brT:.9},love:{lean:-1,hnod:-1,bob:1.2,arm:1.1},
 hope:{lean:-1,hnod:-3},awe:{lean:-2.5,hnod:-3,brT:.8},wow:{lean:-3,hnod:-2,brT:.75},cool:{lean:-1,bob:.9},smirk:{lean:-1},talk:{talk:1},talkd:{talk:1,lean:2},talka:{talk:1,lean:3},
 sad:{lean:5,hnod:9,shf:5,sab:-2,el:6,bob:.6,arm:.45,lift:.6,brT:1.25,brA:1.3},worry:{lean:3,hnod:5,shf:6,sab:-1,el:10,arm:.7,lift:.8,brT:.8},
 tired:{lean:6,hnod:10,shf:4,sab:-2,el:4,bob:.55,arm:.4,lift:.5,brT:1.35,brA:1.6,sway:1},sleepy:{lean:4,hnod:8,bob:.6,arm:.5,lift:.6,brT:1.3,brA:1.3,sway:1},
 shock:{lean:-5,shf:10,el:22,sab:-3,brT:.5,shake:.5,rec:1},fear:{lean:-4,shf:14,el:30,sab:-4,hnod:3,brT:.45,shake:1,rec:1},scared:{lean:-4,shf:14,el:30,sab:-4,hnod:3,brT:.45,shake:1,rec:1},
 focus:{lean:2,quiet:.45,brT:1.1},strain:{lean:3,quiet:.4,brT:.7,shake:.3},read:{lean:2,quiet:.5,brT:1.1},think:{quiet:.7,brT:1.15},angry:{lean:4,shf:4,brT:.7},
 dizzy:{sway:1.6},closed:{quiet:.6,brT:1.2},calm:{quiet:.7,brT:1.2},blank:{}};
const mp=m=>MP[m]||MP.blank;
// ---------- cinematica: pes neutros do roteiro e IK da perna ----------
// pes "de pe": sempre a base parada (quadril e joelho do repouso), so a abertura das pernas vem do roteiro
// (a pose de caminhada antiga do roteiro balancava as pernas: nao pode virar a base dos passos)
const neutral=v=>{const p=toP(v);p.gr=0;p.y=v[1];p.hip=[0,0];p.knee=[3,3];p.ank=[0,0];p.hab=[clp(v[9],2,12),clp(v[10],2,12)];const J=RIG.solve(p),P=J.P,lo=Math.min(J.AL[1],J.AR[1],J.TL[1]+2,J.TR[1]+2)-7;
 return{L:[J.AL[0],J.AL[2]],R:[J.AR[0],J.AR[2]],h:P[1]-lo,lo}};   // h = altura do quadril acima do chao quando apoiado
// perna sd (-1 = L, +1 = R): alvo do tornozelo (x, y acima do chao, z) relativo ao centro do quadril no chao; quadril a altura h, deslocado px, giro htw
const ik=(sd,ax,ay,az,h,px,htw)=>{const c=Math.cos(-htw*D2R),s=Math.sin(-htw*D2R);
 let x=ax-px,z=az;const X=x*c+z*s,Z=-x*s+z*c;   // desfaz o giro do quadril (rY por -htw)
 const dx=X-sd*HPW,dy=ay-h,dz=Z;const ab=Math.atan2(dx,-dy),dn=Math.hypot(dx,dy);let D=Math.hypot(dn,dz);D=clp(D,ab0,LEG-.05);
 const al=Math.atan2(dz,dn),b=Math.acos(clp((TH*TH+D*D-SHN*SHN)/(2*TH*D),-1,1)),g=Math.acos(clp((SHN*SHN+D*D-TH*TH)/(2*SHN*D),-1,1));
 return{hip:(al+b)*R2D,knee:(b+g)*R2D,hab:sd*ab*R2D,shin:(al-g)*R2D}};
const ab0=Math.abs(TH-SHN)+2;
// alcance: altura maxima do quadril para o tornozelo alcancar (ax,az) a altura ay
const reach=(sd,ax,ay,az,px)=>{const dx=ax-px-sd*HPW;const q=(LEG*.997)**2-dx*dx-az*az;return ay+Math.sqrt(Math.max(q,(LEG*.8)**2))};
// ---------- utilidades de series ----------
const smoothA=(a,r)=>{const n=a.length,o=new Float64Array(n);for(let i=0;i<n;i++){let s=0,w=0;for(let j=-r;j<=r;j++){const k=clp(i+j,0,n-1),q=.5+.5*Math.cos(Math.PI*j/(r+1));s+=a[k]*q;w+=q}o[i]=s/w}return o};
const spring=(tg,w,z,v0)=>{const n=tg.length,o=new Float64Array(n);let p=v0??tg[0],v=0;for(let i=0;i<n;i++){const a=w*w*(tg[i]-p)-2*z*w*v;v+=a*DT;p+=v*DT;o[i]=p}return o};
// ---------- ensaio do plano ----------
const CACHE=new Map();let BUILDING=0;
const rec=(k,x,y,z,o,pose,yw,p,ku)=>{const R=MREC,pl=CSH.pl,c=pl.cam||{};const az=c.eye&&c.tg?Math.atan2(c.eye[0]-c.tg[0],c.eye[2]-c.tg[2]):0;
 let E=R.E.get(k);if(!E){E=[];R.E.set(k,E)}
 const e={fi:R.fi,px:o.px?1:0,x,y,z,sx:p[0]+(o.dx||0),sy:p[1]+(o.dy||0),ku,VP:pl.VP,tf:pl.tf,v:toV(pose,o.rot),gr:pose.gr===0?0:1,yaw:yw,
  yex:(o.yaw!=null||(o.walking&&o.flip))?1:0,sit:o.sit?1:0,walk:o.walking?1:0,arms:o.keepArms?1:0,still:o.still?1:0,m:o.m||'happy',talk:o.talk>0?1:0,az,sc:o.sc||1,dx:o.dx||0,dy:o.dy||0,id:CHS[k].id};
 if(E.length&&E[E.length-1].fi==R.fi)E[E.length-1]=e;else E.push(e)};
const build=sh=>{let T=CACHE.get(sh);if(T)return T;T=new Map();CACHE.set(sh,T);
 if(CACHE.size>3)for(const k of CACHE.keys()){if(k!==sh){CACHE.delete(k);break}}
 const sv={GT,FX,FR,SHD,pl:sh.pl},R={E:new Map(),fi:0};BUILDING=1;MREC=R;
 const f0=Math.ceil(sh.t0*FPS-1e-6),f1=Math.max(f0+1,Math.ceil(Math.min(sh.t1,TOTAL)*FPS-1e-6));
 try{for(let fi=f0;fi<f1;fi++){R.fi=fi;GT=fi/FPS;FX={};FR=[];SHD=[];try{sh.f(GT-sh.t0,cl((GT-sh.t0)/(sh.t1-sh.t0)))}catch(e){}}}
 finally{MREC=null;BUILDING=0;GT=sv.GT;FX=sv.FX;FR=sv.FR;SHD=sv.SHD;sh.pl=sv.pl}
 const flo=/MINDSET/.test(sh.f.toString());
 for(const [k,E] of R.E){const tr=new Map();tr.steps=[];T.set(k,tr);segs(E,sh,flo).forEach(S=>seg(S,sh,flo,tr,k))}
 // ordem de desenho das partes do corpo e lado dos cachos do capuz, com memoria quadro a quadro: so trocam quando a
 // diferenca e clara (antes a respiracao e os micro-giros trocavam a ordem de um quadro para o outro e a roupa "piscava").
 // Calculado aqui, no ensaio do plano, sai igual em todos os processos de render.
 for(const [k,tr] of T){const C=CHS[k];if(!C)continue;let prev=null,pf=-9,hs=0;
  [...tr.keys()].sort((a,b)=>a-b).forEach(f=>{const A=tr.get(f),P=toP(A.v);if(f!=pf+1){prev=null;hs=0}
   A.zo=prev=RIG.zorder(C.rk||'CIB',{pose:P,yaw:A.yaw,outfit:C.outfit},prev);
   const hy=(A.yaw||0)+(P.hyaw||0);hs=hy>RIG.HDZ?1:hy<-RIG.HDZ?-1:(hs||(hy<0?-1:1));A.hsg=hs;pf=f})}
 return T};
const tele=(a,b)=>a.px?Math.hypot(b.sx-a.sx,b.sy-a.sy)>160*b.ku:Math.hypot(b.x-a.x,b.z-a.z)>.5;
const segs=E=>{const out=[];let s=[];for(const e of E){const q=s[s.length-1];if(q&&(e.fi!=q.fi+1||e.px!=q.px||e.sc!=q.sc||tele(q,e))){out.push(s);s=[]}s.push(e)}if(s.length)out.push(s);return out};
// re-temporiza um deslocamento [a,b]: mesmo caminho, mesmo inicio e fim, mas com aceleracao e freada naturais;
// se o roteiro marca quando anda (walk), o personagem para de verdade nas pausas.
const retime=(G,Gn,u,wh,a,b,n)=>{const S=[0];for(let i=a+1;i<=b;i++)S.push(S[S.length-1]+Math.hypot(G[i][0]-G[i-1][0],G[i][1]-G[i-1][1]));
 const L=S[S.length-1];if(L*u[a]<10)return;const m=b-a+1,T=(m-1)*DT;let hint=0;for(let i=a;i<=b;i++)hint|=wh[i];
 const w=new Float64Array(m);for(let j=0;j<m;j++)w[j]=hint?wh[a+j]:1;const ws=hint?smoothA(w,14):w;
 const ta=a>0?Math.min(.5,.3*T):0,td=b<n-1?Math.min(.6,.35*T):0;
 const v=new Float64Array(m);for(let j=0;j<m;j++){const t=j*DT;let e=1;if(ta>0&&t<ta)e*=sstep(t/ta)*.92+.08*(t/ta);if(td>0&&t>T-td)e*=sstep((T-t)/td)*.92+.08*((T-t)/td);v[j]=ws[j]*e+1e-7}
 const C=new Float64Array(m);for(let j=1;j<m;j++)C[j]=C[j-1]+(v[j]+v[j-1])/2;
 for(let j=0;j<m;j++){const s=L*C[j]/C[m-1];let k=0,hi=m-1;while(hi-k>1){const md=(k+hi)>>1;if(S[md]<=s)k=md;else hi=md}const f=clp((s-S[k])/Math.max(1e-9,S[hi]-S[k]),0,1);
  Gn[a+j]=[lp(G[a+k][0],G[a+hi][0],f),lp(G[a+k][1],G[a+hi][1],f)]}};
// cadencia (ciclos por segundo), passada (u) e fracao de apoio pela velocidade
const gait=(v,M)=>{const r=sstep((v-VRUN)/200);let Lw=clp(222*Math.pow(Math.max(v,1)/V0,.5)*(M.stride||1),40,245),Lr=clp(300*Math.pow(Math.max(v,1)/VRUN,.5),270,420);const L=lp(Lw,Lr,r);
 const f=Math.max(v,1)/L,beta=lp(lp(.62,.55,clp((v-200)/280,0,1)),.36,r),iv=clp(1/(2*f),.14,.95),sw=r>.5?clp((1-beta)/f,.16,.4):clp((1-beta)/f,.2,.42);
 return{L,f,beta,r,iv,sw,d:v*(2*iv-sw)/2}};   // iv = intervalo entre passos, sw = duracao do balanco, d = pouso a frente do quadril
// ---------- um trecho continuo de um personagem ----------
function seg(S,sh,flo,out,key){const n=S.length,e0=S[0],id=e0.id,pxm=!!e0.px;
 const U=pxm?0:1/(KUR*(PLS[sh.plate]||1.15)*e0.sc);
 const G=S.map(e=>pxm?[e.sx,0]:[e.x,e.z]),u=S.map(e=>pxm?1/e.ku:U),azd=S.map(e=>e.az*R2D);
 const V=S.map(e=>{const v=Float64Array.from(e.v);const M=mp(e.m);v[I.lean]+=M.lean||0;v[I.hnod]+=M.hnod||0;v[I.shf]+=M.shf||0;v[I.shf+1]+=M.shf||0;v[I.sab]+=M.sab||0;v[I.sab+1]+=M.sab||0;v[I.el]+=M.el||0;v[I.el+1]+=M.el||0;return v});
 const NF=S.map((e,i)=>neutral(e.v));
 // pernas "de pe" (pode andar com IK) x pernas do roteiro (sentado, deitado, pulando...)
 const grd=S.map(e=>{const v=e.v;return !e.sit&&e.gr&&Math.abs(v[27])<25&&v[2]<1&&Math.abs(v[1])<3&&Math.abs(v[7])<30&&Math.abs(v[8])<30&&v[11]<40&&v[12]<40});
 // altura do quadril em todos os quadros (sem o "aterramento" automatico do boneco: tudo com gr=0)
 S.forEach((e,i)=>{V[i][I.y]=e.gr?(NF[i].h-(ANK+TH+SHN)+(e.v[2]||0)):e.v[1]});
 // 1) caminho re-temporizado
 const Gn=G.map(g=>g.slice());const walkH=S.map(e=>e.walk);
 if(!flo){const sp=new Float64Array(n);for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);sp[i]=b>a?Math.hypot(G[b][0]-G[a][0],G[b][1]-G[a][1])/((b-a)*DT)*u[i]:0}
  const mv=[];let a=-1,last=-99;for(let i=0;i<n;i++)if(sp[i]>6&&grd[i]){if(a<0||i-last>12){if(a>=0)mv.push([a,last]);a=i}last=i}if(a>=0)mv.push([a,last]);
  mv.forEach(([a,b])=>retime(G,Gn,u,walkH,Math.max(0,a-1),Math.min(n-1,b+1),n))}
 const C=Gn.map((g,i)=>[g[0]*u[i],g[1]*u[i]]);   // posicao no chao em unidades do boneco
 const vel=C.map((c,i)=>{const a=Math.max(0,i-1),b=Math.min(n-1,i+1);return b>a?[(C[b][0]-C[a][0])/((b-a)*DT),(C[b][1]-C[a][1])/((b-a)*DT)]:[0,0]});
 // so conta como caminhada o deslocamento com os pes no chao (quedas, pulos e sentar nao geram passos)
 const spd=Float64Array.from(vel,(v,i)=>grd[i]&&grd[Math.max(0,i-1)]&&grd[Math.min(n-1,i+1)]?Math.hypot(v[0],v[1]):0),spS=smoothA(spd,4);
 const acc=new Float64Array(n);for(let i=0;i<n;i++){const a=Math.max(0,i-3),b=Math.min(n-1,i+3);acc[i]=b>a?(spS[b]-spS[a])/((b-a)*DT):0}
 const locF=S.map((e,i)=>grd[i]&&!flo&&spS[i]>VLOC);
 const locSoon=new Uint8Array(n);{let nx=1e9;for(let i=n-1;i>=0;i--){if(locF[i])nx=i;locSoon[i]=nx-i<=7?1:0}}
 // 2) para onde o corpo olha: roteiro parado; andando, na direcao do movimento (com leve "cheat" para a camera)
 const anch=(Math.max(...azd)-Math.min(...azd))>4?.6:0,azR=azd[n>>1];
 const tg=new Float64Array(n),hc=new Float64Array(n);
 for(let i=0;i<n;i++){const e=S[i];let y=e.yaw-anch*angd(azd[i],azR);const s=spS[i];
  if((locF[i]||locSoon[i])&&s>8){const yv=angd(Math.atan2(vel[i][0],vel[i][1])*R2D-azd[i],0);
   // andando: o corpo vai exatamente na direcao do movimento (pernas de perfil, sem andar de lado);
   // a cabeca "rouba" um pouco para a camera para o rosto continuar aparecendo (convencao de desenho animado)
   const st=e.yex&&Math.abs(angd(e.yaw,yv))<35?e.yaw:(Math.abs(yv)<=110?yv*.8:yv);y=yv;hc[i]=clp(angd(st,yv),-24,24)*clp(s/60,0,1)}
  else if(flo&&s>40){const yv=Math.atan2(vel[i][0],vel[i][1])*R2D-azd[i];y=e.yaw+clp(angd(yv,e.yaw),-40,40)*.5*clp(s/200,0,1)}
  tg[i]=i?tg[i-1]+angd(y,tg[i-1]):y}
 const look=(arr,la)=>Float64Array.from(arr,(x,i)=>arr[Math.min(n-1,i+la)]);
 const yB=spring(look(tg,6),10,1),yH=spring(look(tg,14),17,1),hcS=spring(look(hc,10),9,1);
 // 3) passos (pes plantados no mundo)
 const F=new Array(n).fill(null);
 const ft=[{W:null,sw:null,tS:-99,pt:0},{W:null,sw:null,tS:-99,pt:0}];let nxt=0,was=0,lastEnd=-99,stepIdx=0;
 const frame=i=>{const ps=(yB[i]+azd[i])*D2R;return{f:[Math.sin(ps),Math.cos(ps)],r:[Math.cos(ps),-Math.sin(ps)]}};
 const FR_=Array.from({length:n},(_,i)=>frame(i));
 const toW=(i,lx,lz)=>{const q=FR_[i];return[C[i][0]+q.r[0]*lx+q.f[0]*lz,C[i][1]+q.r[1]*lx+q.f[1]*lz]};
 const toL=(i,W)=>{const q=FR_[i],dx=W[0]-C[i][0],dz=W[1]-C[i][1];return[dx*q.r[0]+dz*q.r[1],dx*q.f[0]+dz*q.f[1]]};
 const vLoc=i=>{const q=FR_[i];return[vel[i][0]*q.r[0]+vel[i][1]*q.r[1],vel[i][0]*q.f[0]+vel[i][1]*q.f[1]]};
 const ws=Float64Array.from({length:n},(_,i)=>{const e=S[i];return e.still?0:wshift(e.fi*DT,id)});   // troca de peso parado
 const nfoot=(i,j)=>{const e=NF[i][j?'R':'L'];const w=ws[i],sd=j?1:-1;const free=(w*sd<0)?Math.abs(w):0;return[e[0],e[1]+5*free]};
 const land=(i1,j)=>{const g=gait(spS[i1],mp(S[i1].m)),vl=vLoc(i1),s=Math.hypot(vl[0],vl[1]),nf=nfoot(i1,j);const d=s>VLOC*.5?g.d*clp(s/VLOC-.5,0,1):0;
  return toW(i1,nf[0]*(1-.18*clp(s/V0,0,1))+(s>1?vl[0]/s:0)*d,nf[1]+(s>1?vl[1]/s:0)*d)};
 // o boneco e desenhado em projecao ortografica; o cenario, em perspectiva: ajusta a componente paralela a tela
 const persp=(i,W,l)=>{if(pxm)return l;const e=S[i],y0=e.y+(e.sit?.22:0),q=pj(e.VP,Gn[i][0],y0,Gn[i][1]),kq=KUR*(H/2)/(e.tf*q[2])*(PLS[sh.plate]||1.15)*e.sc;
  const w=pj(e.VP,W[0]/U,y0,W[1]/U),Xt=(w[0]-q[0])/kq,th=yB[i]*D2R,c=Math.cos(th),sn_=Math.sin(th),Xr=l[0]*c+l[1]*sn_,er=Xt-Xr;return[l[0]+er*c,l[1]+er*sn_]};
 const stepEv=[];const start=(i,j,dur,lift,adj=0)=>{const f=ft[j],i1=Math.min(n-1,i+Math.max(6,Math.round(dur*FPS)));for(let q=i;q<=i1;q++)if(!grd[q])return;f.sw={i0:i,i1,W0:f.W.slice(),Wt:land(i1,j),lift,p0:f.pt,adj};f.tS=i;stepIdx++};
 for(let i=0;i<n;i++){if(!grd[i]||flo){ft.forEach(f=>{f.W=null;f.sw=null});was=0;continue}
  const M=mp(S[i].m);
  ft.forEach((f,j)=>{if(!f.W){const nf=nfoot(i,j);f.W=toW(i,nf[0],nf[1]);f.sw=null}});
  const s=spS[i],g=gait(s,M);
  if(locSoon[i]){
   // passos por evento: o pe de apoio levanta quando ja foi para tras a mesma distancia em que pousou na frente
   // (passada simetrica em qualquer velocidade) e o outro pe ja esta no chao (na corrida: ja passou da metade do voo)
   const vl=vLoc(i),vs=Math.hypot(...vl)||1,lift=lp(22,40,g.r)*(M.lift||1)*clp(.55+s/V0*.6,.55,1.15);
   if(!was){const v8=vLoc(Math.min(n-1,i+8)),v8s=Math.hypot(...v8)||1;const b=ft.map(f=>{const l=toL(i,f.W);return(l[0]*v8[0]+l[1]*v8[1])/v8s});let j=b[0]<=b[1]?0:1;if(Math.abs(b[0]-b[1])<3)j=id%2;
    if(ft[j].sw)j=1-j;if(!ft[j].sw){start(i,j,g.sw,lift);nxt=1-j}}
   else for(const j of [nxt,1-nxt]){const f=ft[j],o=ft[1-j];if(f.sw)continue;const l=toL(i,f.W),back=-(l[0]*vl[0]+l[1]*vl[1])/vs;
    const ok=!o.sw?i-o.tS>=2:(g.r>.5&&(i-o.sw.i0)/(o.sw.i1-o.sw.i0)>.55);
    if((ok&&back>=Math.max(4,g.d*.97))||(back>.62*LEG&&!o.sw)){start(i,j,g.sw,lift);nxt=1-j;break}}
  }else if(!ft[0].sw&&!ft[1].sw&&i-lastEnd>4){
   // parado: passo de ajuste quando um pe ficou longe do lugar (fim da caminhada, giro do corpo)
   const er=ft.map((f,j)=>{const nf=nfoot(i,j),W=toW(i,nf[0],nf[1]);return Math.hypot(f.W[0]-W[0],f.W[1]-W[1])});const j=er[0]>=er[1]?0:1;
   if(er[j]>17)start(i,j,.3,10*(M.lift||1),1)}
  was=locSoon[i];
  // pes
  const fo=ft.map((f,j)=>{let W,y=0,pt=0;
   if(f.sw){const q=f.sw,uu=clp((i-q.i0)/(q.i1-q.i0),0,1),e=uu*uu*(3-2*uu);W=[lp(q.W0[0],q.Wt[0],e),lp(q.W0[1],q.Wt[1],e)];y=q.lift*Math.pow(Math.sin(Math.PI*Math.pow(uu,.85)),1.1);
    pt=lp(q.p0,-13,sstep(uu*1.15))+18*Math.sin(Math.PI*uu)*(1-uu);if(uu>=1){f.W=q.Wt.slice();f.sw=null;f.tS=i;lastEnd=i;stepEv.push([i,q.adj])}}
   else{W=f.W;const l=toL(i,W),since=(i-f.tS)*DT;pt=since<.09?lp(-13,0,sstep(since/.09)):0;
    if(locSoon[i]||s>VLOC){const back=-l[0]*vLoc(i)[0]/(s||1)-l[1]*vLoc(i)[1]/(s||1);const hl=clp((back-.12*g.L)/(.3*g.L),0,1)*clp(s/VLOC-1,0,1);pt=Math.max(pt,34*sstep(hl))}
    else{const sd=j?1:-1,w=ws[i];if(w*sd<0)pt=Math.max(pt,9*Math.abs(w))}}
   f.pt=pt;const l=persp(i,W,toL(i,W));return{l,y,pt,st:f.sw?0:1,u:f.sw?clp((i-f.sw.i0)/(f.sw.i1-f.sw.i0),0,1):1,since:(i-f.tS)*DT}});
  F[i]={fo,g,M}}
 // 4) corpo: altura do quadril, transferencia de peso, giro do quadril e ombros, bracos, cabeca
 const res=V.map(v=>Float64Array.from(v));
 const ph=new Float64Array(n);{let p=0;for(let i=0;i<n;i++){if(F[i]&&(locSoon[i]||spS[i]>VLOC))p+=F[i].g.f*DT;ph[i]=p}}
 const kvA=Float64Array.from(spS,s=>clp(s/V0,0,1.4)),kvS=smoothA(kvA,10);
 const bobA=new Float64Array(n),hA=new Float64Array(n),hM=new Float64Array(n).fill(1e9),xA=new Float64Array(n),twA=new Float64Array(n),sdA=new Float64Array(n);
 for(let i=0;i<n;i++){const Fi=F[i];if(!Fi){hA[i]=V[i][I.y]+ANK+TH+SHN;xA[i]=V[i][I.x];continue}const M=Fi.M,kv=kvS[i],nf=NF[i];let hm=1e9;
  Fi.fo.forEach((f,j)=>{const sd=j?1:-1;const ay=ANK+(f.st?0:f.y)+(f.pt>0?27*Math.sin(f.pt*D2R)*.9:0);f.ay=ay;if(f.st||f.u>.5)hm=Math.min(hm,reach(sd,f.l[0],ay,f.l[1],0))});
  let up=0,dn=0;Fi.fo.forEach(f=>{if(f.st)dn=Math.max(dn,gb(f.since,.07,.06));else up=Math.max(up,gb(f.u,.68,.2))});
  const bob=(.45*up-.25*dn)*9*(M.bob||1)*Math.min(1,kv*1.3);bobA[i]=bob;
  const w=ws[i];hA[i]=nf.h+bob-1.4*Math.abs(w)*(1-Math.min(1,kv*3));hM[i]=hm;
  // peso sobre o pe de apoio
  const st=Fi.fo.map(f=>f.st);let sx;if(st[0]&&!st[1])sx=Fi.fo[0].l[0];else if(st[1]&&!st[0])sx=Fi.fo[1].l[0];else sx=(Fi.fo[0].l[0]+Fi.fo[1].l[0])/2;
  xA[i]=lp(sx*.32,w*6.5,1-Math.min(1,kv*3));
  const zd=Fi.fo[0].l[1]-Fi.fo[1].l[1];twA[i]=6.5*clp(zd/(.5*Fi.g.L),-1,1)*Math.min(1,kv*1.5);sdA[i]=0}
 const hS=smoothA(hA,3),xS=spring(xA,15,.9),twS=smoothA(twA,3);
 {const r=2,er=new Float64Array(n);for(let i=0;i<n;i++){let m=1e9;for(let j=Math.max(0,i-r);j<=Math.min(n-1,i+r);j++)m=Math.min(m,hM[j]);er[i]=m}
  for(let i=0;i<n;i++){let s2=0,c2=0;for(let j=Math.max(0,i-r);j<=Math.min(n-1,i+r);j++){s2+=er[j];c2++}hM[i]=s2/c2}}
 // bracos: balanco oposto as pernas, com atraso e assentamento de pendulo
 const wa=S.map((e,i)=>(e.walk&&!e.arms)||(locF[i]&&!e.arms&&Math.abs(e.v[15])<16&&Math.abs(e.v[16])<16&&e.v[19]<30&&e.v[20]<30)?1:0);let armOn=new Uint8Array(n);{let lastW=-1e9;for(let i=0;i<n;i++){if(wa[i]&&(locSoon[i]||spS[i]>VLOC))lastW=i;armOn[i]=i-lastW<70&&F[i]?1:0}}
 const aT=[new Float64Array(n),new Float64Array(n)],eT=[new Float64Array(n),new Float64Array(n)];
 for(let i=0;i<n;i++)for(const j of [0,1]){const Fi=F[i];let a=V[i][I.shf+j],el=V[i][I.el+j];
  if(Fi&&wa[i]){const kv=Math.min(1,kvS[i]*1.2),r=Fi.g.r,A=(14+16*Math.min(1,kvS[i]))*(Fi.M.arm||1);const L=Fi.g.L,z=Fi.fo[j].l[1];const d=clp(-z/(.5*L),-1.2,1.2);
   a=lp(4,lp(10,22,r),kv)+A*d*kv;el=lp(14,lp(20,88,r),kv)+(16+10*r)*Math.max(0,d)*kv}
  aT[j][i]=a;eT[j][i]=el}
 const aS=aT.map(x=>spring(x,11,.34)),eS=eT.map(x=>spring(x,13,.45));
 // inclinacao do tronco: aceleracao e freada (com sobra ao parar)
 const lnA=Float64Array.from(acc,(a,i)=>F[i]?clp(Math.abs(a)*.0042,0,6)+(locSoon[i]?2+5*Math.min(1,kvS[i]):0)+lp(0,8,F[i].g.r):0),lnS=spring(lnA,9,.42);
 for(let i=0;i<n;i++){const v=res[i],e=S[i],Fi=F[i],t=e.fi*DT,M=mp(e.m),kv=Math.min(1,kvS[i]),q=e.still?0:1;
  if(Fi){const h=Math.min(hS[i],hM[i]),px=xS[i],tw=twS[i];
   Fi.fo.forEach((f,j)=>{const sd=j?1:-1;const r=ik(sd,f.l[0],f.ay,f.l[1],h,px,tw);v[I.hip+j]=r.hip;v[I.knee+j]=r.knee;v[I.hab+j]=r.hab;v[I.ank+j]=f.pt+r.shin*.35});
   v[I.y]=h-(ANK+TH+SHN);v[I.x]=V[i][I.x]+px;v[I.htw]=V[i][I.htw]+tw;v[I.twist]=V[i][I.twist]-1.6*tw;v[I.side]=V[i][I.side]-.12*px;
   v[I.lean]=V[i][I.lean]+lnS[i];
   v[I.hnod]+=-.4*bobA[Math.max(0,i-5)]-.3*lnS[i];v[I.tilt]+=.2*px*Math.min(1,kv*2)}
  if(armOn[i])for(const j of [0,1]){v[I.shf+j]=aS[j][i];v[I.el+j]=eS[j][i];v[I.sab+j]=lp(V[i][I.sab+j],9+4*(Fi?Fi.g.r:0),Math.min(1,kv*2))}
  else if(Fi&&kv>.05)for(const j of [0,1])v[I.shf+j]+=2.2*Math.sin(TAU*2*ph[i]+j)*kv;   // bracos ocupados (caixa, cesto): so o tranco do passo
  // giro: cabeca na frente, ombros acompanham
  const hl=clp(yH[i]-yB[i]+hcS[i],-55,55);v[I.hyaw]+=hl;v[I.twist]+=hl*.3;
  // respiracao
  const bT=(3.6+.9*hsh(id,3))*(M.brT||1)*(Fi&&kv>.3?.7:1),bA=(M.brA||1)*(Fi&&kv>.3?.7:1);const br=Math.sin(TAU*t/bT+hsh(id,4)*TAU)*bA;
  v[I.br]=br;v[I.sab]+=.9*br;v[I.sab+1]+=.9*br;v[I.shf]+=.5*br;v[I.shf+1]+=.5*br;v[I.hnod]-=.6*br;
  // vida parada: cabeca, olhadas, balanco (menos quando anda ou esta concentrado)
  const qi=q*(1-kv)*(M.quiet||1);
  v[I.hyaw]+=qi*(2.4*nz(t,id,20)+7*hold(t,id,21,4,9,.35));v[I.hnod]+=qi*1.5*nz(t*1.1,id,30);v[I.tilt]+=qi*1.3*nz(t*.9,id,40);
  v[I.lean]+=qi*.8*nz(t*.6,id,50);if(M.sway)v[I.side]+=q*M.sway*1.6*Math.sin(t*1.7+id);
  if(M.talk||e.talk)v[I.hnod]+=q*1.3*Math.sin(t*7.3+id)*Math.sin(t*2.1+id*2);
  if(M.shake){const k=M.shake*q;v[I.tilt]+=k*1.1*Math.sin(t*41+id);v[I.shf]+=k*1.5*Math.sin(t*37+id);v[I.shf+1]+=k*1.5*Math.sin(t*39+id+1)}}
 // susto: quando o humor vira choque/medo, o corpo recua e os ombros sobem rapido e depois assentam
 {let on=-1e9;for(let i=0;i<n;i++){const M=mp(S[i].m),Mp=i?mp(S[i-1].m):null;if(M.rec&&(!Mp||!Mp.rec)&&i>0)on=i;const tt=(i-on)*DT;if(tt>=0&&tt<1.2&&!S[i].still){
   const k=Math.sin(Math.min(tt/.09,1)*Math.PI/2)*Math.exp(-Math.max(0,tt-.09)/.22);const v=res[i];v[I.lean]-=7*k;v[I.hnod]-=5*k;v[I.shf]+=10*k;v[I.shf+1]+=10*k;v[I.el]+=14*k;v[I.el+1]+=14*k;v[I.sab]-=3*k;v[I.sab+1]-=3*k}}}
 // 5) raiz na tela (para suavizar sentar/levantar) e inercializacao de todas as trocas bruscas
 const root=S.map((e,i)=>{if(pxm)return[Gn[i][0],e.sy];const q=pj(e.VP,Gn[i][0],e.y+(e.sit?.22:0),Gn[i][1]);return[q[0]+e.dx,q[1]+e.dy]});
 res.forEach((v,i)=>{v[I.sx]=root[i][0];v[I.sy]=root[i][1]});
 inert(res,F.map(x=>!!x));
 stepEv.forEach(([i,adj])=>out.steps.push([S[i].fi,adj,root[i][0],S[i].ku]));
 {let c=0;for(let i=0;i<n;i++){if(walkH[i]&&spS[i]<8&&grd[i])c++;else c=0;if(c==30)console.warn('ANDANDO SEM SAIR DO LUGAR',key,(S[i].fi/FPS).toFixed(2))}}
 for(let i=0;i<n;i++){const e=S[i],v=res[i];out.set(e.fi,{pos:pxm?[Gn[i][0]-e.dx,e.sy-e.dy]:[Gn[i][0],Gn[i][1]],v,yaw:yB[i],dx:v[I.sx]-root[i][0],dy:v[I.sy]-root[i][1],rot:v[I.rot],ft:F[i]?F[i].fo.map(f=>f.st):null})}}
// inercializacao: um salto (mudanca brusca de velocidade) vira um desvio que volta a zero por uma mola amortecida
const THR=new Float64Array(NV).fill(3.2);THR[I.x]=THR[I.y]=THR[I.air]=2.2;THR[I.br]=99;THR[I.sx]=THR[I.sy]=6;
const IKC=[0,1,6,7,8,9,10,11,12,13,14];
function inert(R,ikm){const n=R.length;if(n<3)return;const skip=new Uint8Array(NV);const D=new Float64Array(NV),Dv=new Float64Array(NV),w=TAU*1.7,z=.72,raw=R.map(v=>Float64Array.from(v));
 for(let i=0;i<n;i++){const ikk=i>=2&&ikm[i]&&ikm[i-1]&&ikm[i-2];for(let j=0;j<NV;j++){if(i>=2&&!(ikk&&IKC.includes(j))){const d1=raw[i][j]-raw[i-1][j],d0=raw[i-1][j]-raw[i-2][j],ex=d1-d0;if(Math.abs(ex)>THR[j])D[j]-=ex}
   else if(i==1){const ex=raw[1][j]-raw[0][j];if(Math.abs(ex)>THR[j]*2)D[j]-=ex}
   const a=-w*w*D[j]-2*z*w*Dv[j];Dv[j]+=a*DT;D[j]+=Dv[j]*DT;R[i][j]=raw[i][j]+D[j]}}}
// ---------- consulta no quadro ----------
const at=k=>{if(MREC||BUILDING||!CSH||!window.MOTON)return null;const T=build(CSH),tr=T.get(k);if(!tr)return null;return tr.get(Math.round(GT*FPS))||null};
const pose=A=>toP(A.v);
// passos no som: um "step" em cada toque de calcanhar (mais fraco nos passos de ajuste), volume pelo tamanho na tela
const footsteps=()=>{const out=[],sv=CSH,n0=SFX.length,m0=MUS.length;
 SH.forEach(sh=>{if(sh.t0>=TOTAL)return;CSH=sh;sh.pl=sh.plate?getPl(sh.plate):{VP:getPl('qto').VP,tf:Math.tan(.31),cam:{}};const T=build(sh);let nw=0;for(const [,tr] of T)if(tr.steps.length)nw++;
  for(const [,tr] of T)tr.steps.forEach(([fi,adj,sx,ku])=>{const t=fi/FPS;if(t<sh.t0||t>=Math.min(sh.t1,TOTAL))return;
   out.push([+t.toFixed(3),'step',+((adj?.2:.42)*clp(ku/.75,.45,1.2)/Math.sqrt(Math.max(1,nw))).toFixed(2),+clp((sx-CX)/CX*.6,-.6,.6).toFixed(2)])})});
 SFX.length=n0;MUS.length=m0;CSH=sv;return out};
return{at,rec,build,pose,CACHE,I,footsteps}})();
window.MOTON=1;
