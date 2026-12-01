// =====================================================================
//  MUNDO 3D — a clareira na montanha com a pedra gigante (dia, fim de tarde, noite) e o bambuzal
//  Tudo gerado por codigo (malhas procedurais) e desenhado pelo GL3 em estilo desenho.
//  Coordenadas em metros: pedra no centro (0,0,0); Cibito costuma ficar em z ~ 3, olhando para -z.
// =====================================================================
const WLD=(()=>{const M_=MESH,TRS=M_.TRS;let ok=0;const O={};
const R=(i,a)=>rnd(i,a);
// ---------- relevo: clareira plana, morros em volta ----------
const HGT=(x,z)=>{const r=Math.hypot(x,z);const k=ez((r-11)/40);return k*(2.5+9*M_.fbm3(x*.02,0,z*.02,4))+ez((r-60)/60)*14-.02*Math.max(0,8-r)*0};
// ---------- pedra: elipsoide com ruido e cortes planos (faces de pedra lascada) ----------
const ROCK={c:[0,1.45,0],s:[1.95,1.62,1.62]};
function rockMesh(){let m=M_.icos(5);const planes=[[.3,.9,.2,.88],[-.7,.5,.4,.86],[.8,.2,-.5,.9],[-.2,.3,-.9,.88],[.6,-.1,.75,.92],[-.9,-.1,-.3,.9],[.1,.95,-.25,.86]].map(p=>{const n=norm(p.slice(0,3));return[...n,p[3]]});
 m=M_.displace(m,(x,y,z)=>{let p=[x,y,z];const r=1+.2*(M_.fbm3(x*1.3+3,y*1.3,z*1.3,4)-.5)*2+.06*(M_.fbm3(x*4.5,y*4.5,z*4.5,3)-.5)*2;p=p.map(v=>v*r);
  for(const P of planes){const d=dot(p,P)-P[3];if(d>0)p=sub(p,vsc(P,d*.92))}
  if(p[1]<-.86)p[1]=-.86-(p[1]+.86)*.15;return[p[0]*ROCK.s[0],p[1]*ROCK.s[1]+ROCK.c[1],p[2]*ROCK.s[2]]});return m}
const rockV4=m=>{const v=[];for(let k=0;k<m.p.length;k+=3){const x=m.p[k],y=m.p[k+1],z=m.p[k+2];v.push(M_.fbm3(x*1.1+5,y*1.1,z*1.1,3),M_.fbm3(x*3.2,y*3.2+2,z*3.2,3),M_.fbm3(x*2.2+9,y*2.2,z*2.2,3),M_.fbm3(x*1.7,y*1.7+4,z*1.7+1,3))}m.v4=v;return m};
// corta a malha da pedra num plano (n,d): devolve as duas metades com a face do corte fechada (pedra quase convexa)
function splitMesh(m,n,d){const P=m.p,I=m.i;const side=k=>dot([P[k*3],P[k*3+1],P[k*3+2]],n)-d;const halves=[{p:[],i:[],cut:[]},{p:[],i:[],cut:[]}];
 const addV=(h,v)=>{h.p.push(...v);return h.p.length/3-1};
 for(let t=0;t<I.length;t+=3){const ids=[I[t],I[t+1],I[t+2]],V=ids.map(k=>[P[k*3],P[k*3+1],P[k*3+2]]),S=ids.map(side);
  [0,1].forEach(hi=>{const h=halves[hi],sg=hi?1:-1;const poly=[];for(let a=0;a<3;a++){const b=(a+1)%3,ia=S[a]*sg>=0,ib=S[b]*sg>=0;if(ia)poly.push(V[a]);if(ia!=ib){const k=S[a]/(S[a]-S[b]);const q=vlp(V[a],V[b],k);poly.push(q);h.cut.push(q)}}
   if(poly.length>=3){const b0=addV(h,poly[0]);for(let k=1;k<poly.length-1;k++){const b1=addV(h,poly[k]),b2=addV(h,poly[k+1]);h.i.push(b0,b1,b2)}}})}
 return halves.map((h,hi)=>{const sg=hi?1:-1;// tampa: leque em volta do centro dos pontos do corte, ordenados pelo angulo no plano
  const C=h.cut.reduce((a,q)=>vadd(a,q),[0,0,0]).map(v=>v/Math.max(1,h.cut.length));const u=norm(cross(n,Math.abs(n[1])<.9?[0,1,0]:[1,0,0])),v=cross(n,u);
  const pts=h.cut.map(q=>{const r=sub(q,C);return[Math.atan2(dot(r,v),dot(r,u)),q]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const base=h.p.length/3;h.p.push(...C);pts.forEach(q=>h.p.push(...q));const np=pts.length;
  const body=M_.normals({p:h.p.slice(0,base*3),i:h.i.slice()});
  // a tampa tem normais proprias (planas, para fora desta metade)
  const capN=vsc(n,-sg);const cap={p:[...C],n:[...capN],uv:[.5,.5],i:[]};pts.forEach((q,k)=>{cap.p.push(...q);cap.n.push(...capN);const r=sub(q,C);cap.uv.push(.5+dot(r,u)*.3,.5+dot(r,v)*.3)});
  for(let k=0;k<np;k++){const a=1+k,b=1+(k+1)%np;sg>0?cap.i.push(0,b,a):cap.i.push(0,a,b)}
  return{body,cap,C}})}
// ---------- arvores: pinheiro japones (almofadas de folhagem), bordo vermelho, cedro alto ----------
function pine(seed){const tr=[],fo=[];let p=[0,0,0],dir=[.15,1,0];const pts=[];for(let i=0;i<7;i++){pts.push(p.slice());dir=norm([dir[0]+(R(seed+i,3.1)-.5)*.5,1,dir[2]+(R(seed+i,5.3)-.5)*.5]);p=vadd(p,vsc(dir,.95))}
 tr.push([M_.tube(pts,k=>lp(.32,.12,k),9,1),I4()]);
 for(let j=0;j<6;j++){const k=2+j*.75,base=pts[Math.min(6,Math.floor(k))],an=R(seed+j,7.7)*6.28,len=1.2+R(seed+j,8.1)*1.4;const tip=[base[0]+Math.cos(an)*len,base[1]+.3+R(seed+j,9.3)*.6,base[2]+Math.sin(an)*len];
  tr.push([M_.tube([base,vlp(base,tip,.5).map((v,q)=>q==1?v+.15:v),tip],k2=>lp(.12,.05,k2),6,1),I4()]);
  const pad=M_.displace(M_.icos(2),(x,y,z)=>{const r=1+.25*(M_.fbm3(x*2+j,y*2,z*2+seed,3)-.5)*2;return[x*r*1.3,y*r*.42,z*r*1.3]});fo.push([pad,TRS(tip,[0,an*57,0],[1+R(seed+j,2.2)*.4])])}
 const top=M_.displace(M_.icos(2),(x,y,z)=>{const r=1+.25*(M_.fbm3(x*2,y*2,z*2+seed,3)-.5)*2;return[x*r*1.5,y*r*.5,z*r*1.5]});fo.push([top,TRS(pts[6],[0,0,0],[1.1])]);
 return{tr:M_.merge(tr),fo:M_.merge(fo)}}
function maple(seed){const tr=[],fo=[];const h=2.6+R(seed,1.1);tr.push([M_.tube([[0,0,0],[.1,h*.5,0],[0,h,.1]],k=>lp(.22,.1,k),8,1),I4()]);
 for(let j=0;j<4;j++){const an=j*1.57+R(seed+j,2.7);const tip=[Math.cos(an)*1.1,h+.8+R(seed+j,3.3)*.7,Math.sin(an)*1.1];tr.push([M_.tube([[0,h*.75,0],vlp([0,h*.75,0],tip,.5),tip],k=>lp(.09,.04,k),6,1),I4()])}
 for(let j=0;j<9;j++){const an=R(seed+j,4.4)*6.28,rr=R(seed+j,5.5)*1.5,c=[Math.cos(an)*rr,h+.8+R(seed+j,6.6)*1.6,Math.sin(an)*rr];
  const b=M_.displace(M_.icos(2),(x,y,z)=>{const r=1+.22*(M_.fbm3(x*2.2+j,y*2.2,z*2.2+seed,3)-.5)*2;return[x*r,y*r*.8,z*r]});fo.push([b,TRS(c,[0,0,0],[.9+R(seed+j,7.2)*.6])])}
 return{tr:M_.merge(tr),fo:M_.merge(fo)}}
function cedar(seed){const h=7+R(seed,1.3)*4;const tr=[[M_.cyl(.1,.28,h,10,1),I4()]],fo=[];for(let j=0;j<10;j++){const y=h*.3+j*h*.075,r=lp(1.35,.42,j/9),an=R(seed+j,2.2)*6.28,off=r*.35;
  const c=M_.displace(M_.icos(2),(x,yy,z)=>{const q=1+.3*(M_.fbm3(x*2.4+j,yy*2.4,z*2.4+seed,3)-.5)*2;return[x*q,yy*q*.62,z*q]});fo.push([c,TRS([Math.cos(an)*off,y,Math.sin(an)*off],[0,j*40,0],[r])])}
 fo.push([M_.displace(M_.icos(2),(x,yy,z)=>[x*.35,yy*.9,z*.35]),TRS([0,h*1.02,0])]);
 return{tr:M_.merge(tr),fo:M_.merge(fo)}}
// ---------- lanterna de pedra (toro), corda sagrada (shimenawa) ----------
function lantern(){const L=[[M_.cyl(.42,.48,.18,6,1),I4()],[M_.cyl(.14,.18,.75,12,1),TRS([0,.18,0])],[M_.cyl(.36,.3,.12,6,1),TRS([0,.93,0])],[M_.box(.46,.4,.46),TRS([0,1.05,0])],
  [M_.cyl(.02,.58,.32,6,1),TRS([0,1.45,0])],[M_.cyl(.08,.08,.12,8,1),TRS([0,1.77,0])],[M_.icos(1),TRS([0,1.93,0],[0,0,0],[.09])]];return M_.merge(L)}
function ropePath(m,h,pad){const B=[];for(let a=0;a<48;a++)B.push(0);const P=m.p;for(let k=0;k<P.length;k+=3){if(Math.abs(P[k+1]-h)>.12)continue;const an=Math.atan2(P[k+2],P[k]);const b=((Math.round(an/(Math.PI*2)*48)%48)+48)%48;B[b]=Math.max(B[b],Math.hypot(P[k],P[k+2]))}
 for(let i=0;i<48;i++)if(!B[i])B[i]=(B[(i+47)%48]+B[(i+1)%48])/2||1.8;const pts=[];for(let a=0;a<=96;a++){const an=a/96*Math.PI*2,b=a/2;const r=(B[Math.floor(b)%48]*(1-b%1)+B[Math.ceil(b)%48]*(b%1))+pad;pts.push([Math.cos(an)*r,h+.05*Math.sin(an*3),Math.sin(an)*r])}return pts}
function shide(){const p=[],n=[],uv=[],i=[];const seg=[[0,0],[.09,-.1],[0,-.2],[.09,-.3],[0,-.42]];seg.forEach(([x,y],k)=>{p.push(x,y,0,x+.08,y,0);n.push(0,0,1,0,0,1);uv.push(0,k/4,1,k/4);if(k<seg.length-1){const b=k*2;i.push(b,b+1,b+2,b+1,b+3,b+2)}});return{p,n,uv,i}}
// ---------- folhas no chao, pedrinhas, grama ----------
function leafMesh(){const p=[0,0,0],n=[0,1,0],uv=[.5,.5],i=[];const N=10;for(let k=0;k<=N;k++){const a=k/N*Math.PI*2,r=.06*(1+.45*Math.cos(a*5))*(1+.2*Math.sin(a));p.push(Math.cos(a)*r,0,Math.sin(a)*r);n.push(0,1,0);uv.push(.5,.5);if(k<N)i.push(0,k+2,k+1)}return{p,n,uv,i}}
function blade(){const p=[],n=[],uv=[],i=[];for(let k=0;k<=4;k++){const y=k/4,w=.022*(1-y*.9);p.push(-w,y,0,w,y,0);n.push(0,.3,1,0,.3,1);uv.push(0,y,1,y);if(k<4){const b=k*2;i.push(b,b+1,b+2,b+1,b+3,b+2)}}return{p,n,uv,i}}
// ---------- bambuzal ----------
function bambooMesh(){return M_.cyl(.07,.08,1,10,1)}
// ---------- construcao ----------
function build(){if(ok)return;ok=1;
 O.ground=GL3.mesh(M_.disc(160,70,160,HGT));
 const rm=rockV4(rockMesh());O.rockSrc=rm;O.rock=GL3.mesh(rm);
 // metades da pedra para o golpe final: plano levemente inclinado (corte diagonal de cima para baixo)
 O.cutN=norm([.97,.12,.2]);O.cutD=.05;const hv=splitMesh(rm,O.cutN,O.cutD);O.half=hv.map(h=>({body:GL3.mesh(rockV4(h.body)),cap:GL3.mesh(rockV4(h.cap)),C:h.C}));
 O.rope=GL3.mesh(M_.tube(ropePath(rm,2.15,.09),.13,10,0));O.ropeP=ropePath(rm,2.15,.2);
 const sh=shide();O.shide=GL3.mesh(sh,[0,1,2,3].map(k=>{const an=k/4*Math.PI*2+.4,P=O.ropeP[Math.round(k/4*96)];return{M:TRS([P[0],P[1]-.05,P[2]],[0,-an*57-90,0]),c:[1,1,1,0]}}));
 O.lant=GL3.mesh(lantern(),[{M:TRS([-3.4,0,2.2],[0,25,0]),c:[1,1,1,0]},{M:TRS([3.8,0,-3.2],[0,-15,0],[.9]),c:[1,1,1,0]}]);
 // arvores: tres especies, varias instancias em anel em volta da clareira
 const sp=[pine(3),pine(11),maple(5),maple(17),cedar(7),cedar(23)];O.trees=sp.map(()=>({tr:[],fo:[]}));
 for(let k=0;k<150;k++){const an=R(k,1.7)*Math.PI*2,r=15+Math.pow(R(k,2.9),.7)*45,x=Math.cos(an)*r,z=Math.sin(an)*r;if(Math.abs(an-Math.PI*1.5)<.18&&r<25)continue;
  const ty=R(k,4.1)<.33?0:R(k,4.1)<.62?2:4,v=ty+(R(k,5.2)<.5?0:1),s=.8+R(k,6.3)*.7;const M=TRS([x,HGT(x,z)-.1,z],[0,R(k,7.4)*360,0],[s]);
  const fc=ty==0?[.24+.06*R(k,8),.42+.08*R(k,9),.26]:ty==2?[.86+.1*R(k,8),.32+.2*R(k,9),.14]:[.2,.36+.06*R(k,9),.24];O.trees[v].tr.push({M,c:[1,1,1,0]});O.trees[v].fo.push({M,c:[...fc,R(k,9.9)]})}
 O.treeM=sp.map((s,i)=>({tr:GL3.chunks(s.tr,O.trees[i].tr,12),fo:GL3.chunks(s.fo,O.trees[i].fo,12)}));
 // pedrinhas e folhas no chao
 const peb=M_.displace(M_.icos(1),(x,y,z)=>{const r=1+.3*(M_.fbm3(x*2,y*2,z*2,2)-.5);return[x*r,y*r*.6,z*r]});
 O.peb=GL3.chunks(peb,[...Array(90)].map((_,k)=>{const an=R(k,3.3)*6.28,r=2.2+R(k,4.4)*9;return{M:TRS([Math.cos(an)*r,0,Math.sin(an)*r],[0,R(k,5)*360,0],[.06+R(k,6)*.14]),c:[.9+.1*R(k,7),.88,.85,0]}}));
 O.leaf=GL3.chunks(leafMesh(),[...Array(700)].map((_,k)=>{const an=R(k,8.3)*6.28,r=2.5+Math.pow(R(k,9.4),.6)*13,x=Math.cos(an)*r,z=Math.sin(an)*r;const c=R(k,1.2);
  return{M:TRS([x,HGT(x,z)+.01,z],[R(k,2)*20-10,R(k,3)*360,0],[.7+R(k,4)*.8]),c:c<.5?[.92,.3,.12,0]:c<.8?[.95,.55,.15,0]:[.85,.72,.2,0]}}));
 // grama: tufos na clareira (fora da terra batida em volta da pedra)
 const GB=[];for(let k=0;k<26000;k++){const an=R(k,1.31)*6.28,r=3.6+Math.pow(R(k,2.17),.75)*16,x=Math.cos(an)*r,z=Math.sin(an)*r;const nn=M_.fbm3(x*.15,0,z*.15,2);if(nn<.38&&r<7)continue;
  GB.push({M:TRS([x,HGT(x,z),z],[0,R(k,3.7)*360,(R(k,4.9)-.5)*30],[1,.18+R(k,5.3)*.32*(.6+nn),1]),c:[.85+.3*R(k,6.1),.95+.2*R(k,7.3),.8,R(k,8.9)]})}
 O.grass=GL3.chunks(blade(),GB,3);
 // bambuzal (cenario do treino): hastes altas inclinadas, nos
 const BB=[];for(let k=0;k<160;k++){const x=(R(k,1.9)-.5)*26,z=-2-R(k,2.8)*26;if(Math.abs(x)<1.6&&z>-4)continue;const h=9+R(k,3.7)*7;BB.push({M:TRS([x,0,z],[(R(k,4.6)-.5)*6,R(k,5)*360,(R(k,5.5)-.5)*6],[1+R(k,6.4)*.5,h,1+R(k,6.4)*.5]),c:[.62+.2*R(k,7.3),.78+.12*R(k,8.2),.42,h]})}
 O.bamboo=GL3.chunks(bambooMesh(),BB,6);O.bambooI=BB;
 const BL=[];for(let k=0;k<2600;k++){const b=BB[k%BB.length],h=b.c[3];const x=b.M[12]+(R(k,1.4)-.5)*3,z=b.M[14]+(R(k,2.5)-.5)*3,y=h*.55+R(k,3.6)*h*.5;
  BL.push({M:TRS([x,y,z],[R(k,4.7)*60-30,R(k,5.8)*360,R(k,6.9)*60-30],[2.2+R(k,7.1)*1.5,1,.55]),c:[.5+.2*R(k,8.2),.72+.15*R(k,9.3),.32,R(k,1.1)]})}
 O.bleaf=GL3.chunks(leafMesh(),BL,6);
 // cortavel: um bambu na frente (cortado no plano "controlar melhor")
 O.bcut=GL3.mesh(M_.cyl(.075,.085,1,12,1));
}
// ---------- ceus e luzes por hora do dia ----------
const SKY={dia:{zen:[.2,.46,.88],hor:[.7,.85,.98],gnd:[.42,.5,.42],sund:[-.55,.6,.58],sunc:[1,.94,.8],moond:[0,-1,0],fogc:[.72,.82,.93],cld:[1.6,1.,.004,.95],cldc:[1.08,1.08,1.1,1],
  mt:[[.9,.06,.12,0,.55,.63,.82,.55],[1.6,.03,.085,0,.42,.53,.72,.35],[2.7,.01,.05,0,.32,.45,.5,.2],[6.,.0,.035,0,.22,.36,.26,.08]]},
 tarde:{zen:[.25,.28,.55],hor:[1,.62,.38],gnd:[.4,.3,.3],sund:[.8,.16,.55],sunc:[1,.6,.32],moond:[0,-1,0],fogc:[.95,.62,.48],cld:[1.4,1.,.004,1],cldc:[1,.7,.58,1],
  mt:[[.9,.06,.12,0,.55,.42,.6,.6],[1.6,.03,.085,0,.44,.3,.48,.4],[2.7,.01,.05,0,.3,.2,.32,.22],[6.,.0,.035,0,.18,.14,.18,.1]]},
 noite:{zen:[.012,.018,.06],hor:[.07,.09,.2],gnd:[.03,.04,.06],sund:[0,-1,0],sunc:[0,0,0],moond:[-.35,.42,-.82],fogc:[.06,.08,.17],moon:1,stars:1,cld:[1.4,1.,.002,.55],cldc:[.22,.26,.42,1],
  mt:[[.9,.06,.12,0,.12,.15,.3,.6],[1.6,.03,.085,0,.08,.1,.22,.4],[2.7,.01,.05,0,.05,.07,.15,.25],[6.,.0,.035,0,.03,.05,.08,.1]]}};
const ENV={dia:{sunD:[-.55,.6,.58],sunC:[.78,.72,.62],ambT:[.52,.58,.74],ambB:[.38,.36,.42],fogC:[.74,.83,.94],fog:[.009,0,8,.9],rim:[1,.95,.8]},
 tarde:{sunD:[.8,.2,.55],sunC:[.95,.58,.34],ambT:[.46,.42,.62],ambB:[.38,.27,.31],fogC:[.95,.64,.5],fog:[.011,0,8,.9],rim:[1,.7,.4]},
 noite:{sunD:[-.35,.42,-.82],sunC:[.3,.38,.62],ambT:[.18,.22,.4],ambB:[.08,.08,.14],fogC:[.06,.08,.17],fog:[.016,0,6,.95],rim:[.55,.65,1]}};
const mixA=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>Array.isArray(v)?mixA(v,b[i],k):lp(v,b[i],k)):lp(a,b,k);
const mixO=(A,B,k)=>{const o={};for(const n in A)o[n]=n in B&&typeof A[n]!='string'?mixA(A[n],B[n],k):A[n];return o};
// ---------- desenho da clareira: o = {tod:'dia'|'tarde'|'noite'|mistura, rock:{...}, extra(side)} ----------
function scene(o={}){build();const tod=o.tod||'dia';const S=typeof tod=='string'?SKY[tod]:mixO(SKY[tod[0]],SKY[tod[1]],tod[2]);const E0=typeof tod=='string'?ENV[tod]:mixO(ENV[tod[0]],ENV[tod[1]],tod[2]);const E={...E0,pl:o.pl||[]};
 const wind=o.wind||0,rk=o.rock||{};
 const fn=side=>{
  if(!window.NOGRASS)GL3.draw(O.grass,{mode:0,base:[.5,.75,.32],two:1,rimK:.25,soft:.5,sway:.12,wind,nosh:1});
  // pedra (inteira, tremendo) ou as duas metades
  const sh=rk.shake?[ (sn(GT*83)+.5*sn(GT*131))*rk.shake*.02,0,(sn(GT*71+1))*rk.shake*.015]:[0,0,0];
  const rockO={mode:2,base:rk.base||[1,1,1],out:o.outPx??4.2,mat:[rk.crack||0,rk.cw||.05,rk.cx||0,rk.cy||1.6],mat2:[1,rk.glow||0,0,0],cut:[...O.cutN,O.cutD],rimK:.4,soft:.18};
  if(!rk.split){GL3.draw(O.rock,{...rockO,M:T4(...sh)});if(!o.norope)GL3.draw(O.rope,{M:T4(...sh),base:[.92,.76,.5],mode:13,out:3,rimK:.3,mat:[22,0,0,0]});if(!o.norope)GL3.draw(O.shide,{M:T4(...sh),base:[1,.98,.94],mode:11,two:1,out:1.6,rimK:.2})}
  else{const s=rk.split;// s = {k (0..1 abertura), rot}
   O.half.forEach((h,i)=>{const sg=i?1:-1,dd=s.k*(s.dist||.55),M=mul(T4(O.cutN[0]*dd*sg,0,O.cutN[2]*dd*sg),mul(T4(h.C[0],0,h.C[2]),mul(RZ(-sg*s.k*(s.rot||.16)),T4(-h.C[0],0,-h.C[2]))));
    GL3.draw(h.body,{...rockO,M,mat:[0,0,0,0]});GL3.draw(h.cap,{mode:2,M,base:[1.18,1.1,1.02],mat:[0,0,0,0],mat2:[0,0,0,0],em:[1,.45,.12],out:o.outPx??4.2,rimK:.2,soft:.25,
     mat2:[0,0,0,0]});
    if(s.glow>0)GL3.draw(h.cap,{mode:12,M,base:[.5,.3,.25],mat:[s.glow,0,0,0],out:0,rimK:0})})}
  GL3.draw(O.lant,{mode:2,base:[.95,.95,.95],out:3.2,rimK:.3,mat:[0,0,0,0],mat2:[.6,0,0,0]});
  if(!window.NOTREE)O.treeM.forEach(t=>{GL3.draw(t.tr,{mode:3,base:[.42,.3,.24],out:2.6,rimK:.2});GL3.draw(t.fo,{mode:4,base:[1,1,1],out:2.8,rimK:.45,sway:.04,wind:wind*.6})});
  GL3.draw(O.peb,{mode:2,base:[.85,.85,.85],out:1.6,mat2:[0,0,0,0]});
  GL3.draw(O.leaf,{mode:0,base:[1,1,1],two:1,rimK:0,soft:.4});
  GL3.draw(O.ground,{mode:1,base:o.gbase||[1,1,1],mat:[0,0,2.9,0],mat2:[rk.burn||0,rk.burnR||4,rk.ring||0,rk.ringA||0],side:'back',soft:.3,rimK:0});
  GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:S,env:E,scene:fn,shadow:o.noshadow?null:{c:[0,0,0],r:24,d:40}}}
// ---------- bambuzal (manha com neblina) ----------
const SKYB={zen:[.55,.75,.7],hor:[.86,.94,.86],gnd:[.5,.6,.45],sund:[-.4,.75,-.5],sunc:[1,.95,.8],moond:[0,-1,0],fogc:[.8,.9,.82],cld:[0,0,0,0],mt:[]};
const ENVB={sunD:[-.4,.75,-.5],sunC:[1,.97,.85],ambT:[.6,.72,.62],ambB:[.4,.45,.36],fogC:[.78,.88,.8],fog:[.045,0,3,.96],rim:[.9,1,.8]};
function bamboo(o={}){build();const fn=side=>{GL3.draw(O.ground,{mode:1,base:[.88,1,.82],mat:[0,0,-50,0],side:'back',soft:.3,rimK:0});
  GL3.draw(O.bamboo,{mode:5,base:[1,1,1],mat:[6,0,0,0],out:2.4,rimK:.5});GL3.draw(O.bleaf,{mode:4,base:[1,1,1],two:1,rimK:.3,sway:.08,wind:o.wind||0,out:0});
  GL3.draw(O.leaf,{mode:0,base:[.9,1,.6],two:1,rimK:0});GL3.draw(O.grass,{mode:0,base:[.45,.68,.3],two:1,rimK:.25,soft:.5,sway:.12,wind:o.wind||0,nosh:1});
  if(o.extra)o.extra(side)};
 return{sky:SKYB,env:{...ENVB,pl:o.pl||[]},scene:fn,shadow:{c:[0,0,-4],r:16,d:30}}}
// ponto da face da frente da pedra (+z) por onde passa o plano do corte, na altura y (para a camera seguir a rachadura)
const CRK=[];function crackPt(y){build();if(!CRK.length){const P=O.rockSrc.p,n=O.cutN,d=O.cutD;for(let k=0;k<P.length;k+=3){const p=[P[k],P[k+1],P[k+2]];if(Math.abs(dot(p,n)-d)<.06&&p[2]>0)CRK.push(p)}CRK.sort((a,b)=>a[1]-b[1])}
 let best=null,bd=1e9;for(const p of CRK){const dy=Math.abs(p[1]-y);if(dy<.08&&(!best||p[2]>best[2])){best=p;bd=dy}}if(!best)for(const p of CRK){const dy=Math.abs(p[1]-y);if(dy<bd){bd=dy;best=p}}return best||[0,y,1.4]}
return{scene,bamboo,build,O,HGT,ROCK,SKY,ENV,mixO,crackPt}})();
