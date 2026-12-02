// =====================================================================
//  CORPO HUMANO EM 3D (cenas de ciencia): pulmoes com arvore bronquica, alveolos com capilares e trocas
//  gasosas (O2 entra, CO2 sai), vaso sanguineo com hemacias, cerebro com arterias que se estreitam
//  (vasoconstricao pela falta de CO2), corpo em raio-x (ossos, musculos, medula e nervos) que segue a pose
//  do Cibito, e fibras musculares com a juncao neuromuscular.
// =====================================================================
const CORPO=(()=>{const M_=MESH,TRS=M_.TRS;const R=(i,a)=>rnd(i,a);const O={};let ok=0;
const PT=FOGO.PT;
// ---------- arvore bronquica (tubos que se dividem) ----------
function bronchi(){const L=[];const rec=(p,d,len,r,gen,side)=>{const e=vadd(p,vsc(d,len));const m=vadd(vlp(p,e,.5),vsc(norm(cross(d,[0,0,1])),.02*side));L.push([M_.tube([p,m,e],[r,r*.92,r*.85],8,0),I4()]);
  if(gen>=6)return;const ax=norm(cross(d,[0,0,1])),ax2=norm(cross(d,ax));for(const s of [-1,1]){const tw=gen*1.3;const nd=norm(vadd(vadd(d,vsc(ax,s*.62)),vsc(ax2,.35*sn(tw+s))));rec(e,nd,len*.72,r*.7,gen+1,s)}};
 const T0=[0,2.3,0],T1=[0,1.4,0];L.push([M_.tube([T0,[0,1.85,.02],T1],.085,12,0),I4()]);rec(T1,norm([-.75,-.62,0]),.3,.07,1,-1);rec(T1,norm([.68,-.7,0]),.29,.066,1,1);return M_.merge(L)}
function lung(side){// side -1 = direito do corpo (esquerda da tela), +1 = esquerdo (com a incisura do coracao)
 return M_.displace(M_.icos(4),(x,y,z)=>{let r=1+.06*(M_.fbm3(x*3+side,y*3,z*3,3)-.5);let X=x,Y=y,Z=z;
  // base larga e plana (diafragma), apice arredondado, face interna concava
  const k=Y<-.4?.82+.18*((Y+1)/.6):1;X*=k;Z*=k;if(Y<-.55)Y=-.55-(Y+.55)*.35;
  if(X*side<0)X*=.55;if(side>0&&X<.15&&Y<.1&&Z>-.1)X+=.18*Math.max(0,.1-Y);
  return[side*.32+X*.42*r,1.25+Y*.78*r,Z*.36*r]})}
// ---------- alveolos (cacho) + capilares ----------
const ALV=[];function alvCluster(){const C=[[0,0,0]];for(let i=0;i<17;i++){const a=R(i,1.1)*6.283,b=Math.acos(2*R(i,2.2)-1),rr=.42+.08*R(i,3.3);C.push([Math.cos(a)*Math.sin(b)*rr,Math.cos(b)*rr*.8,Math.sin(a)*Math.sin(b)*rr])}
 C.forEach((c,i)=>ALV.push([...c,.2+.06*R(i,4.4)]));const L=ALV.map(([x,y,z,r],i)=>[M_.displace(M_.icos(3),(a,b,c)=>{const q=1+.05*(M_.fbm3(a*3+i,b*3,c*3,2)-.5);return[a*q,b*q,c*q]}),TRS([x,y,z],[0,0,0],[r])]);return M_.merge(L)}
function capillaries(){const P=[];ALV.forEach(([x,y,z,r],i)=>{for(let k=0;k<2;k++){const pts=[];const a0=R(i*3+k,5.5)*6.283,tilt=R(i*3+k,6.6)*3;for(let s=0;s<=18;s++){const an=a0+s/18*Math.PI*1.6,v=[Math.cos(an),Math.sin(an)*Math.cos(tilt),Math.sin(an)*Math.sin(tilt)],w=1.06+.03*sn(s*2);pts.push([x+v[0]*r*w,y+v[1]*r*w,z+v[2]*r*w])}P.push(pts)}});return P}
// hemacia (disco bicôncavo)
const rbcMesh=()=>M_.displace(M_.icos(2),(x,y,z)=>{const r=Math.hypot(x,z);const th=.38*(.55+.9*r*r)*(1-.15*Math.exp(-r*r*8));return[x,y*th,z]});
const sph=(r,c=[0,0,0])=>[M_.icos(2),TRS(c,[0,0,0],[r])];
function build(){if(ok)return;ok=1;
 O.br=GL3.mesh(bronchi());O.lungR=GL3.mesh(lung(-1));O.lungL=GL3.mesh(lung(1));
 O.alv=GL3.mesh(alvCluster());O.cap=capillaries();O.capM=GL3.mesh(M_.merge(O.cap.map(p=>[M_.tube(p,.013,6,0),I4()])));
 O.bronchiole=GL3.mesh(M_.tube([[-1.6,1.4,0],[-1.,.95,.05],[-.45,.45,0]],[.16,.15,.14],12,0));
 O.rbc=GL3.mesh(rbcMesh());O.o2=GL3.mesh(M_.merge([sph(.05,[-.04,0,0]),sph(.05,[.04,0,0])]));O.co2=GL3.mesh(M_.merge([sph(.045,[0,0,0]),sph(.05,[-.075,0,0]),sph(.05,[.075,0,0])]));
 O.co2c=GL3.mesh(M_.merge([sph(.047,[0,0,0])]));
 // vaso (tunel) e cerebro
 const vp=[];for(let i=0;i<=40;i++){const z=-i*1.2;vp.push([.25*sn(i*.35),.18*sn(i*.27+1),z])}O.vesP=vp;O.ves=GL3.mesh(M_.tube(vp,1.1,24,0));
 {const bm=M_.displace(M_.icos(5),(x,y,z)=>{const g=M_.fbm3(x*4,y*4,z*4,3),ridge=1-Math.abs(g*2-1);let q=1+.07*ridge*ridge-.03;if(Math.abs(x)<.06)q-=.08*(1-Math.abs(x)/.06);if(y<-.3)q*=.92;return[x*q*.72,y*q*.62,z*q*.95]});
  const v=[];for(let k=0;k<bm.p.length;k+=3){const x=bm.p[k]/.72,y=bm.p[k+1]/.62,z=bm.p[k+2]/.95;const g=M_.fbm3(x*4,y*4,z*4,3),ridge=1-Math.abs(g*2-1);v.push(ridge,Math.abs(bm.p[k])<.05?0:1,0,0)}bm.v4=v;O.brain=GL3.mesh(bm)}
 const art=[];for(let k=0;k<7;k++){const pts=[];const a0=-1.2+k*.42;for(let s=0;s<=16;s++){const u=s/16,an=a0+.25*sn(u*6+k),el=lp(-.15,.95,u);pts.push([Math.cos(el)*Math.sin(an)*.77,Math.sin(el)*.665+.02*sn(u*9+k),Math.cos(el)*Math.cos(an)*1.01])}art.push(pts)}O.artP=art;O.art=GL3.mesh(M_.merge(art.map(p=>[M_.tube(p,.022,8,1),I4()])));
 // raio-x: capsula unitaria (y de 0 a 1) e esfera
 O.cap1=GL3.mesh(M_.cyl(1,1,1,14,1));O.ball=GL3.mesh(M_.icos(2));O.fib=GL3.mesh(M_.cyl(1,1,1,16,1));
 O.axon=GL3.mesh(M_.tube([[0,2.2,-.2],[0,1.4,.1],[.1,.9,.2],[.3,.62,.25]],[.07,.06,.05,.05],10,1));}
// ---------- ambiente das cenas de dentro do corpo ----------
const SKYC=(a,b)=>({zen:a,hor:b,gnd:vsc(b,.6),sund:[0,1,0],sunc:[0,0,0],moond:[0,-1,0],fogc:b,mt:[],cld:[0,0,0,0]});
const ENVC=(fog,o={})=>({sunD:o.sunD||[.3,.7,.65],sunC:o.sunC||[.75,.72,.8],ambT:o.ambT||[.45,.45,.6],ambB:o.ambB||[.3,.22,.3],fogC:fog,fog:o.fog||[.05,0,1,.9],rim:o.rim||[1,.7,.8],pl:o.pl||[]});
// bolhas/celulas flutuando (bokeh) no fundo
const bokeh=(t,C,n,R0,col,o={})=>{const L=[];for(let i=0;i<n;i++){const sd=i*1.7+(o.s||0);const x=C[0]+(R(sd,1)-.5)*R0*2+.3*sn(t*.3+sd),y=C[1]+(R(sd,2)-.5)*R0*1.6+.2*sn(t*.4+sd*2),z=C[2]+(R(sd,3)-.5)*R0*2;L.push(PT(x,y,z,(o.sz||.06)*(.5+R(sd,4)),col,-(o.a||.35)*(.5+.5*sn(t+sd)),0))}return L};
// ---------- 1) pulmoes: k = respiracao (0..1), fast = hiperventilacao ----------
function lungs(t,o={}){build();const br=o.br??0;const fn=side=>{
  GL3.draw(O.br,{mode:7,base:[.95,.78,.8],mat:[40,1.5,0,0],out:2.2,rimK:.4,soft:.3});
  GL3.draw(O.lungR,{mode:6,base:[.98,.55,.6],mat:[.75,.25,.3,.85],alpha:o.alpha??.72,def:[1,br*.11,0,0],rimK:.9,rim:[1,.8,.85],out:0});
  GL3.draw(O.lungL,{mode:6,base:[.98,.55,.6],mat:[.75,.25,.3,.85],alpha:o.alpha??.72,def:[1,br*.11,0,0],rimK:.9,rim:[1,.8,.85],out:0});
  GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:SKYC([.03,.05,.12],[.12,.08,.2]),env:ENVC([.1,.07,.18],{fog:[.03,0,2,.8]}),scene:fn}}
// ar entrando (O2, ciano) e saindo (CO2, laranja) pela traqueia: ph = fase da respiracao (sobe = inspira)
function airFlow(t,ph,rate,o={}){const L=[];const n=o.n||60;for(let i=0;i<n;i++){const sd=i*3.1;const u=((t*rate*.8+R(sd,1))%1);const inn=sn(ph)>0;const y=inn?lp(2.6,1.3,u):lp(1.3,2.7,u);
  const x=(R(sd,2)-.5)*.12,z=(R(sd,3)-.5)*.12;const c=inn?[.4,.85,1]:[1,.6,.15];L.push(PT(x,y,z,.035,c,-.9*Math.sin(Math.PI*u),0))}return L}
// ---------- 2) alveolos: troca gasosa; hv = hiperventilacao (0..1): muito CO2 saindo ----------
function alveoli(t,o={}){build();const hv=o.hv??0,brt=o.br??0;const fn=side=>{
  GL3.draw(O.bronchiole,{mode:6,base:[.95,.62,.66],mat:[.8,.3,.35,.6],alpha:.85,rimK:.8,out:2});
  GL3.draw(O.alv,{mode:6,base:[1,.62,.66],mat:[.8,.35,.4,.9],alpha:.42,rimK:1.1,rim:[1,.85,.9],def:[1,brt*.06,0,0],out:0,two:1});
  GL3.draw(O.capM,{mode:14,base:[1,1,1],mat:[18,6,1.9,0],rimK:.5,out:1.2});
  // hemacias andando nos capilares (azuladas na entrada, vermelhas na saida)
  const inst=[];O.cap.forEach((pts,ci)=>{for(let j=0;j<3;j++){const u=((t*.18+j/3+R(ci,7.7))%1),f=u*(pts.length-1),i0=Math.floor(f),fr=f-i0,p=vlp(pts[i0],pts[Math.min(pts.length-1,i0+1)],fr);
   const c=vlp([.55,.25,.55],[1,.25,.25],u);inst.push({M:TRS(p,[R(ci+j,1)*360,R(ci+j,2)*360,0],[.05]),c:[...c,0]})}});GL3.setInst(O.rbc,inst);GL3.draw(O.rbc,{mode:0,base:[1,1,1],rimK:.6,out:1.2});
  // moleculas: O2 (ciano) do ar para o sangue; CO2 (laranja) do sangue para o ar e para fora pelo bronquiolo
  const io2=[],ico2=[];const nO=16,nC=Math.round(lp(10,42,hv));
  for(let i=0;i<nO;i++){const a=ALV[i%ALV.length],sd=i*2.3,u=(t*.35+R(sd,1))%1;const dir=norm([R(sd,2)-.5,R(sd,3)-.5,R(sd,4)-.5]);const r=lp(a[3]*.4,a[3]*1.12,u);io2.push({M:TRS([a[0]+dir[0]*r,a[1]+dir[1]*r,a[2]+dir[2]*r],[t*90+sd*40,sd*60,0],[.8]),c:[.25,.8,1,0]})}
  for(let i=0;i<nC;i++){const a=ALV[i%ALV.length],sd=i*1.9+7,sp=lp(.3,1.1,hv),u=(t*sp+R(sd,1))%1;const dir=norm([R(sd,2)-.5,R(sd,3)-.5,R(sd,4)-.5]);let p;
   if(u<.45){const r=lp(a[3]*1.12,a[3]*.3,u/.45);p=[a[0]+dir[0]*r,a[1]+dir[1]*r,a[2]+dir[2]*r]}else{const w=(u-.45)/.55;const q=vlp([a[0],a[1],a[2]],[-.45,.45,0],Math.min(1,w*1.6));p=w>.62?vlp([-.45,.45,0],[-1.7,1.5,0],(w-.62)/.38):q;p=vadd(p,[(R(sd,5)-.5)*.12,(R(sd,6)-.5)*.12,(R(sd,7)-.5)*.12])}
   ico2.push({M:TRS(p,[sd*50,t*120+sd*30,0],[.8]),c:[1,.42,.08,0]})}
  GL3.setInst(O.o2,io2);GL3.draw(O.o2,{mode:0,base:[1,1,1],rimK:.8,rim:[.7,1,1],em:[0,0,0],out:1.2});GL3.setInst(O.co2,ico2);GL3.draw(O.co2,{mode:0,base:[1,1,1],rimK:.8,rim:[1,.9,.6],out:1.2});
  GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:SKYC([.04,.03,.1],[.16,.07,.16]),env:ENVC([.12,.06,.14],{fog:[.06,0,1.5,.85],pl:[[0,.2,1.2,2.5,1,.7,.75,.6]]}),scene:fn}}
// ---------- 3) dentro do vaso: hemacias passando; co2 = quantidade de CO2 no sangue (0..1) ----------
function vessel(t,o={}){build();const fn=side=>{GL3.draw(O.ves,{mode:7,base:[.75,.18,.22],mat:[8,4,0,0],two:1,rimK:.5,soft:.5});
  const inst=[],ic=[];for(let i=0;i<90;i++){const sd=i*1.3,u=((t*.09*(o.flow||1)+R(sd,1))%1),f=u*(O.vesP.length-1),i0=Math.floor(f),p=vlp(O.vesP[i0],O.vesP[Math.min(O.vesP.length-1,i0+1)],f-i0);
   const an=R(sd,2)*6.283,rr=Math.sqrt(R(sd,3))*.8;inst.push({M:TRS([p[0]+Math.cos(an)*rr,p[1]+Math.sin(an)*rr,p[2]],[R(sd,4)*360+t*40,R(sd,5)*360,0],[.13]),c:[1,.22,.25,0]});
   if(i<Math.round((o.co2??1)*30)){const an2=an+2,r2=rr*.8;ic.push({M:TRS([p[0]+Math.cos(an2)*r2,p[1]+Math.sin(an2)*r2,p[2]+.6],[t*90,sd*40,0],[2.2]),c:[1,.55,.12,0]})}}
  GL3.setInst(O.rbc,inst);GL3.draw(O.rbc,{mode:0,base:[1,1,1],rimK:.7,out:1.6});GL3.setInst(O.co2,ic);GL3.draw(O.co2,{mode:0,base:[1,1,1],rimK:.8,out:1.4});
  GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:SKYC([.25,.02,.04],[.4,.04,.06]),env:ENVC([.22,.02,.05],{fog:[.09,0,1,.92],ambT:[.6,.35,.4],ambB:[.4,.15,.2],pl:[[0,0,-2,6,1,.6,.6,.8]]}),scene:fn}}
// ---------- 4) cerebro: vc = vasoconstricao (0..1), glow = atividade ----------
function brain(t,o={}){build();const vc=o.vc??0;const fn=side=>{GL3.draw(O.brain,{mode:15,base:[.86,.52,.58],alpha:1,rimK:.5,out:3,soft:.35,mat:[(o.glow??1),0,0,0]});
  GL3.draw(O.art,{mode:7,base:[.9,.1,.12],mat:[30,lp(5,1.2,vc),0,0],def:[3,.018*vc,0,0],rimK:.5,out:1.4});
  // fluxo de sangue nas arterias (pontos que ficam mais lentos e raros com a constricao)
  const L=[];O.artP.forEach((pts,k)=>{const n=Math.round(lp(9,3,vc));for(let j=0;j<n;j++){const u=((t*lp(.5,.15,vc)+j/n+R(k,3))%1),f=u*(pts.length-1),i0=Math.floor(f),p=vlp(pts[i0],pts[Math.min(pts.length-1,i0+1)],f-i0);L.push(PT(p[0],p[1],p[2],.05,[1,.3,.25],-.9,0))}});GL3.parts(L);
  GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:SKYC([.03,.04,.1],[.1,.07,.18]),env:ENVC([.08,.06,.16],{fog:[.03,0,2,.7],pl:[[0,.5,1.2,2,1,.8,.9,(o.glow??1)*.8]]}),scene:fn}}
// ---------- 5) corpo em raio-x seguindo a pose: ossos, pele translucida, musculos que acendem, nervos ----------
// pose/yaw do rig; root = posicao no mundo; act(nome) -> ativacao 0..1 de cada grupo muscular; sig(t) -> sinais
const RU=.0042;
function xray(t,pose,yaw,root,o={}){build();const J=RIG.solve(RIG.fillP(pose)),cy=Math.cos(yaw*Math.PI/180),sy=Math.sin(yaw*Math.PI/180);
 const W=k=>{const v=J[k];const x=v[0]*cy+v[2]*sy,z=v[2]*cy-v[0]*sy;return[root[0]+x*RU,root[1]+v[1]*RU,root[2]+z*RU]};
 const seg=(a,b,r)=>{const d=sub(b,a),l=Math.hypot(...d)||1e-3,y=vsc(d,1/l),x=norm(cross(Math.abs(y[1])<.9?[0,1,0]:[1,0,0],y)),z=cross(x,y);return new Float32Array([x[0]*r,x[1]*r,x[2]*r,0,y[0]*l,y[1]*l,y[2]*l,0,z[0]*r,z[1]*r,z[2]*r,0,a[0],a[1],a[2],1])};
 const ell=(c,d,r1,r2)=>{const l=Math.hypot(...d)||1e-3,y=vsc(d,1/l),x=norm(cross(Math.abs(y[1])<.9?[0,1,0]:[1,0,0],y)),z=cross(x,y);return new Float32Array([x[0]*r1,x[1]*r1,x[2]*r1,0,y[0]*r2,y[1]*r2,y[2]*r2,0,z[0]*r1,z[1]*r1,z[2]*r1,0,c[0],c[1],c[2],1])};
 const P=W('P'),N=W('N'),HD=W('HD');const bones=[['P','N',.03],['HL','KL',.022],['KL','AL',.019],['HR','KR',.022],['KR','AR',.019],['SL','EL',.018],['EL','WL',.015],['SR','ER',.018],['ER','WR',.015],['SL','SR',.012],['HL','HR',.02],['AL','TL',.012],['AR','TR',.012]];
 const skin=[['P','N',.17],['HL','KL',.085],['KL','AL',.065],['HR','KR',.085],['KR','AR',.065],['SL','EL',.06],['EL','WL',.05],['SR','ER',.06],['ER','WR',.05]];
 const act=o.act||(()=>0);const MUS=[// nome, juntas, raio, grupo
  ['quadL','HL','KL',.07,'pernas'],['quadR','HR','KR',.07,'pernas'],['pantL','KL','AL',.05,'pernas'],['pantR','KR','AR',.05,'pernas'],['glu','HL','HR',.09,'quadril'],
  ['abd','P','N',.1,'tronco'],['delL','SL','EL',.055,'bracos'],['delR','SR','ER',.055,'bracos'],['antL','EL','WL',.04,'bracos'],['antR','ER','WR',.04,'bracos']];
 const fn=side=>{
  // pele translucida (holograma) e ossos
  GL3.setInst(O.cap1,skin.map(([a,b,r])=>({M:seg(W(a),W(b),r),c:[.25,.75,1,0]})));GL3.draw(O.cap1,{mode:8,base:[1,1,1],alpha:.55});
  GL3.setInst(O.ball,[{M:MESH.TRS(HD,[0,0,0],[.26,.25,.25]),c:[.25,.75,1,0]},...['N','P'].map(k=>({M:MESH.TRS(W(k),[0,0,0],[.07]),c:[.25,.75,1,0]}))]);GL3.draw(O.ball,{mode:8,base:[1,1,1],alpha:.5});
  // musculos: vermelho escuro em repouso -> laranja/amarelo quando ativados (o sinal chegou)
  const mi=MUS.map(([n,a,b,r,g])=>{const A=W(a),B=W(b),k=act(g);const c=vlp([.9,.25,.3],[1,.85,.35],k).map(v=>v*(.55+1.4*k));const C=vlp(A,B,.5),d=sub(B,A);return{M:ell(C,d,r*(1+.15*k),Math.hypot(...d)*.5),c:[...c,0]}});
  GL3.setInst(O.ball,mi);GL3.draw(O.ball,{mode:8,base:[1,1,1],alpha:1});
  const bi=bones.map(([a,b,r])=>({M:seg(W(a),W(b),r),c:[.85,.95,1,0]}));GL3.setInst(O.cap1,bi);GL3.draw(O.cap1,{mode:8,base:[1,1,1],alpha:.9});
  // cerebro na cabeca + medula
  GL3.draw(O.brain,{mode:8,base:[1,.75,.95].map(v=>v*(.6+.8*(o.brain??0))),M:MESH.TRS(vadd(HD,[0,.03,0]),[0,-yaw,0],[.17]),alpha:1});
  const sp=[vadd(HD,[0,-.05,0]),vlp(HD,N,.5),N,vlp(N,P,.5),P];GL3.ribbon(sp,{mode:0,w:.035,col:[.6,.9,1],a:.9});
  // nervos: da medula ate cada grupo; pulsos de luz viajando (sig: lista de [grupo, inicio])
  const L=[];MUS.forEach(([n,a,b,r,gp])=>{const A=W(a),B=W(b),tgt=vlp(A,B,.5),src=gp=='pernas'||gp=='quadril'?P:N;const mid=vadd(vlp(src,tgt,.5),[0,.05,0]);const pts=[src,vlp(src,mid,.5),mid,vlp(mid,tgt,.5),tgt];
   GL3.ribbon(pts,{mode:0,w:.012,col:[.4,.8,1],a:.55});(o.sig||[]).forEach(([g2,t0])=>{if(g2!=gp)return;const u=(t-t0)/.45;if(u<0||u>1.2)return;const q=Math.min(1,u),f=q*(pts.length-1),i0=Math.floor(f),p=vlp(pts[i0],pts[Math.min(pts.length-1,i0+1)],f-i0);L.push(PT(p[0],p[1],p[2],.06,[.7,.95,1],-1.6*(u<1?1:1-(u-1)*5),0))})});
  (o.sig||[]).forEach(([g2,t0])=>{const u=(t-t0)/.25;if(u<0||u>1)return;const p=vlp(HD,N,u);L.push(PT(p[0],p[1],p[2],.08,[.8,1,1],-1.4,0))});
  GL3.parts(L);GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:SKYC([.01,.04,.08],[.03,.1,.16]),env:ENVC([.02,.08,.14],{fog:[.02,0,2,.6]}),scene:fn,W}}
// ---------- 6) fibras musculares + juncao neuromuscular: c = contracao (0..1), sig = pulso (0..1 ao longo do axonio) ----------
function fibers(t,o={}){build();const c=o.c??0;const fn=side=>{const inst=[];for(let i=0;i<19;i++){const a=i<1?0:i<7?(i-1)/6*6.283:(i-7)/12*6.283+.26,r=i<1?0:i<7?.32:.62;inst.push({M:MESH.TRS([0,Math.sin(a)*r*.75,Math.cos(a)*r*.75],[0,0,90],[.11,6,.11]),c:[1,1,1,0]})}
  GL3.setInst(O.fib,inst);GL3.draw(O.fib,{mode:9,base:[.95,.35,.4],mat:[c,26,(o.glow||0),0],def:[2,c*.18,0,0],rimK:.6,out:1.6,M:MESH.TRS([3.2-c*.4,0,0])});
  GL3.draw(O.axon,{mode:7,base:[.95,.85,.6],mat:[12,3,0,0],rimK:.6,out:1.6});
  const L=[];if(o.sig!=null&&o.sig>=0&&o.sig<=1.3){const pts=[[0,2.2,-.2],[0,1.4,.1],[.1,.9,.2],[.3,.62,.25]];const q=Math.min(1,o.sig),f=q*3,i0=Math.floor(f),p=vlp(pts[i0],pts[Math.min(3,i0+1)],f-i0);L.push(PT(p[0],p[1],p[2],.18,[.6,.95,1],-1.6,0))}
  if(o.burst>0){for(let i=0;i<40;i++){const sd=i*1.7,u=o.burst,an=R(sd,1)*6.283,rr=u*.5*R(sd,2);L.push(PT(.3+Math.cos(an)*rr,.55-u*.2*R(sd,3),.25+Math.sin(an)*rr,.03,[.7,1,.9],-(1-u)*1.4,0))}}
  GL3.parts(L);GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:SKYC([.08,.02,.06],[.2,.05,.1]),env:ENVC([.16,.04,.09],{fog:[.05,0,2,.8]}),scene:fn}}
return{lungs,airFlow,alveoli,vessel,brain,xray,fibers,bokeh,build,O,ALV}})();
