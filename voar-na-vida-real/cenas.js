// =====================================================================
//  CENARIOS 3D DO "VOAR NA VIDA REAL" (estilo desenho, tudo por codigo):
//   LAB   laboratorio futurista (reator de energia, bancadas, telas holograficas, tubos, luzes)
//   CID   cidade vista de cima (quarteiroes, predios com janelas, ruas, carros, pessoas, pracas, o predio do lab)
//   CEU   ceu em altitude (camadas de nuvens, cor do ceu escurecendo com a altura, cristais de gelo)
//   VAL   viagem: vale com plantacoes, rios, montanhas com neve, cidades ao longe; e a TEMPESTADE
//   CASA  casa da mae com quintal (grama, cerca, arvores, flores, janela)
//  Coordenadas em metros, y para cima. Cada cenario devolve {sky, env, scene(side), shadow}.
// =====================================================================
const CEN=(()=>{const M_=MESH,TRS=M_.TRS;const O={};const R=(i,a)=>rnd(i,a);let ok={};
const blob=(seed,sx=1,sy=1,sz=1,k=.3)=>M_.displace(M_.icos(2),(x,y,z)=>{const r=1+k*(M_.fbm3(x*1.8+seed,y*1.8,z*1.8,3)-.5)*2;return[x*r*sx,y*r*sy,z*r*sz]});
// nuvem cumulo (cartoon): varias bolhas juntas, base achatada
function cloudMesh(seed,n=7){const L=[];for(let i=0;i<n;i++){const a=R(seed+i,1)*6.28,d=R(seed+i,2)*1.3,s=.65+R(seed+i,3)*.6;L.push([blob(seed+i*3,1,1,1,.18),TRS([Math.cos(a)*d,R(seed+i,4)*.7*s,Math.sin(a)*d*.8],[0,0,0],[s,s*.85,s])])}
 const m=M_.merge(L);for(let k=1;k<m.p.length;k+=3)if(m.p[k]<-.25)m.p[k]=-.25-(m.p[k]+.25)*.15;return M_.normals(m)}
// arvore simples (tronco + copa)
function treeMesh(seed){return M_.merge([[M_.cyl(.12,.18,1.6,7,1),I4()],[blob(seed,1.1,.95,1.1,.25),TRS([0,2.1,0],[0,0,0],[1.15])]])}
// ---------------- LABORATORIO ----------------
function buildLab(){if(ok.lab)return;ok.lab=1;const W=8,D=8;
 O.labRoom=GL3.mesh(M_.merge([[M_.box(2*W,.2,2*D,-.2),I4()],[M_.box(2*W,.3,2*D,0),T4(0,5.2,0)],[M_.box(2*W,5.4,.3,0),T4(0,0,-D)],[M_.box(.3,5.4,2*D,0),T4(-W,0,0)],[M_.box(.3,5.4,2*D,0),T4(W,0,0)],[M_.box(2*W,5.4,.3,0),T4(0,0,D)]]));
 // faixas de luz nas paredes e no chao, paineis do teto
 const st=[];for(const y of [1.15,4.1])st.push({M:TRS([0,y,-D+.17],[0,0,0],[2*W-.6,.07,.04]),c:[.3,.9,1,0]},{M:TRS([-W+.17,y,0],[0,90,0],[2*D-.6,.07,.04]),c:[.3,.9,1,0]},{M:TRS([W-.17,y,0],[0,90,0],[2*D-.6,.07,.04]),c:[.3,.9,1,0]});
 for(let i=-2;i<=2;i++)st.push({M:TRS([i*3,5.18,-2],[0,0,0],[1.6,.04,5]),c:[.85,.95,1,0]});for(let i=-3;i<=3;i++)st.push({M:TRS([i*2.2,.012,1.5],[0,0,0],[.06,.02,12]),c:[.25,.75,1,0]});
 O.labLights=GL3.mesh(M_.box(1,1,1,-.5),st);
 // paineis das paredes (relevo), tubos pela parede do fundo
 const pn=[];for(let i=-7;i<=7;i++)pn.push({M:TRS([i*1.05,2.6,-D+.2],[0,0,0],[.95,2.6,.08]),c:[.78,.82,.9,0]});for(let i=-7;i<=7;i++){pn.push({M:TRS([-W+.2,2.6,i*1.05],[0,90,0],[.95,2.6,.08]),c:[.78,.82,.9,0]},{M:TRS([W-.2,2.6,i*1.05],[0,90,0],[.95,2.6,.08]),c:[.78,.82,.9,0]})}
 O.labPanels=GL3.mesh(M_.box(1,1,1,-.5),pn);
 const pipes=[];for(let k=0;k<4;k++){const y=4.5-k*.25;pipes.push([M_.tube([[-W+.3,y,-D+.45],[-2,y,-D+.45],[-1.4,y+.3,-D+.45],[-.6,y+.3,-4.2],[0,4.6,-3]],.07+.02*k,8,1),I4()])}
 for(let k=0;k<3;k++){const x=W-.5-k*.3;pipes.push([M_.tube([[x,0,-D+.5],[x,4.8,-D+.5],[x,4.8,-2],[1.5,4.8,-2.6],[.4,4.4,-3]],.06,8,1),I4()])}
 O.labPipes=GL3.mesh(M_.merge(pipes));
 // reator: base, camara de vidro, nucleo, aneis, tampa
 O.reBase=GL3.mesh(M_.merge([[M_.cyl(1.5,1.7,.45,32,1),I4()],[M_.cyl(1.2,1.3,.2,32,1),T4(0,.45,0)],[M_.cyl(1.25,1.15,.35,32,1),T4(0,3.15,0)],[M_.cyl(.5,.9,.6,24,1),T4(0,3.5,0)]]));
 O.reGlass=GL3.mesh(M_.cyl(1.02,1.02,2.5,40,0,.65));O.reCore=GL3.mesh(M_.icos(3));
 const ring=k=>{const P=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2;P.push([Math.cos(a)*k,0,Math.sin(a)*k])}return M_.tube(P,.05,8,0)};O.reRing=GL3.mesh(ring(1));
 // bancadas, armarios, computadores, frascos
 const bench=M_.merge([[M_.box(2.6,.08,1,.9),I4()],[M_.box(.08,.9,.08,0),T4(-1.2,0,-.42)],[M_.box(.08,.9,.08,0),T4(1.2,0,-.42)],[M_.box(.08,.9,.08,0),T4(-1.2,0,.42)],[M_.box(.08,.9,.08,0),T4(1.2,0,.42)],[M_.box(2.5,.5,.9,.1),I4()]]);
 O.benches=[[-5,0,-5.4,0],[5,0,-5.4,0],[-6.6,0,-1,90],[6.6,0,-1,-90],[-6.6,0,2.4,90],[2.2,0,3.2,180]];
 O.labBench=GL3.mesh(bench,O.benches.map(([x,y,z,r])=>({M:TRS([x,y,z],[0,r,0]),c:[.86,.88,.94,0]})));
 const mon=[];O.benches.forEach(([x,y,z,r],i)=>{const M=TRS([x,y,z],[0,r,0]);mon.push({M:mul(M,TRS([-.6,.98,-.25],[0,15,0],[.75,.48,.05])),c:[.12,.14,.2,0]},{M:mul(M,TRS([.7,.98,-.2],[0,-10,0],[.6,.4,.05])),c:[.12,.14,.2,0]},{M:mul(M,TRS([.1,.98,.15],[0,0,0],[.5,.04,.32])),c:[.3,.32,.4,0]})});
 O.labMon=GL3.mesh(M_.box(1,1,1,0),mon);
 const fl=[];O.benches.forEach(([x,y,z,r],i)=>{const M=TRS([x,y,z],[0,r,0]);for(let j=0;j<4;j++){const c=[[.3,1,.6],[.4,.7,1],[1,.4,.8],[1,.8,.3]][(i+j)%4];fl.push({M:mul(M,TRS([.4+j*.18,.98,.25+(j%2)*.1],[0,0,0],[.07,.16+.08*(j%3),.07])),c:[...c,0]})}});
 O.labFlask=GL3.mesh(M_.cyl(1,1,1,10,1),fl);
 // telas holograficas (quadros finos emissivos)
 O.holo=[[-4.2,2.2,-7.4,0,2.6,1.4],[4.2,2.4,-7.4,0,2.2,1.2],[-7.4,2.3,-3.2,90,2,1.1],[7.4,2.3,-3.4,-90,2.2,1.2],[-2.6,1.9,-3.4,25,1.2,.8],[2.6,2,-3.4,-25,1.2,.8]];
 O.labHolo=GL3.mesh(M_.box(1,1,1,-.5),O.holo.map(([x,y,z,r,w,h])=>({M:TRS([x,y,z],[0,r,0],[w,h,.02]),c:[.25,.8,1,0]})));
 // armario com prateleiras
 const sh=[];for(const [x,z,r] of [[-7.5,3.2,90],[7.5,2,-90]])for(let k=0;k<4;k++)sh.push({M:TRS([x,.2+k*.85,z],[0,r,0],[2,.06,.5]),c:[.8,.82,.88,0]});O.labShelf=GL3.mesh(M_.box(1,1,1,0),sh);
 const bx=[];for(const [x,z,r] of [[-7.5,3.2,90],[7.5,2,-90]])for(let k=0;k<4;k++)for(let j=0;j<5;j++)bx.push({M:mul(TRS([x,.26+k*.85,z],[0,r,0]),TRS([-.8+j*.38,0,0],[0,R(k*7+j,1)*30,0],[.25,.2+R(k*5+j,2)*.35,.3])),c:[...[[.9,.5,.3],[.3,.6,.9],[.9,.85,.4],[.5,.8,.5],[.7,.5,.9]][(k+j)%5],0]});O.labBox=GL3.mesh(M_.box(1,1,1,0),bx);
 // cabos no chao
 O.labCable=GL3.mesh(M_.merge([0,1,2,3,4].map(k=>{const a=k/5*Math.PI*2+.3,P=[];for(let i=0;i<=12;i++){const u=i/12,r=1.7+u*(4+k%2*1.5);P.push([Math.cos(a+u*.4)*r,.06+.04*Math.sin(u*9+k),Math.sin(a+u*.4)*r-3])}return[M_.tube(P,.06,6,1),I4()]})));
}
// o = {k: brilho do reator 0..1, boom: 0..1 explosao, flick: 0..1 luzes piscando, ring: rotacao}
function lab(o={}){buildLab();const k=o.k??.5,bo=o.boom||0,fk=o.flick||0,t=GT;
 const lt=fk>0?(.35+.65*Math.abs(sn(t*43)*sn(t*17+1)))*fk+(1-fk):1;const cc=[lp(.45,.8,bo),lp(.6,.45,bo),1];
 const pl=[[0,1.9,-3,4+5*bo,...cc,.55*k+2.4*bo],[-4,4.5,-2,5,.6,.8,1,.25*lt],[4,4.5,1.5,5,.6,.8,1,.25*lt],[0,3,4,6,.85,.9,1,.2*lt]];
 const fn=side=>{GL3.draw(O.labRoom,{mode:0,base:[.36,.4,.5].map(v=>v*lt),out:0,rimK:0,soft:.4,two:1});
  GL3.draw(O.labPanels,{mode:0,base:[.5,.55,.66].map(v=>v*lt),out:1.4,rimK:.15,soft:.4});
  GL3.draw(O.labLights,{mode:10,base:[1,1,1],em:[(1.2+.6*sn(t*3))*lt,0,0]});
  GL3.draw(O.labPipes,{mode:0,base:[.5,.55,.65],out:1.8,rimK:.4});
  GL3.draw(O.labCable,{mode:0,base:[.18,.18,.24],out:1.4,rimK:.3});
  GL3.draw(O.labBench,{mode:0,base:[1,1,1],out:2,rimK:.35});GL3.draw(O.labMon,{mode:0,base:[1,1,1],out:1.6,rimK:.3});
  GL3.draw(O.labFlask,{mode:10,base:[1,1,1],em:[.9*lt+.6*bo,0,0]});GL3.draw(O.labShelf,{mode:0,base:[1,1,1],out:1.5});GL3.draw(O.labBox,{mode:0,base:[1,1,1],out:1.3,rimK:.2});
  GL3.draw(O.labHolo,{mode:10,base:[1,1,1],em:[(1.1+.3*sn(t*7))*lt*(1-.6*bo*Math.abs(sn(t*30))),0,0],alpha:.75});
  const B=T4(0,0,-3);GL3.draw(O.reBase,{mode:0,base:[.55,.6,.72],M:B,out:2.4,rimK:.5});
  const pu=1+.08*sn(t*6)+.5*bo;GL3.draw(O.reCore,{mode:10,base:[1,1,1],em:[2+3*k+6*bo,0,0],M:mul(B,TRS([0,1.85,0],[t*40,t*25,0],[.42*pu])),rim:[.6,.5,1]});
  GL3.draw(O.reCore,{mode:8,base:[.55,.45,1],M:mul(B,TRS([0,1.85,0],[0,0,0],[.62*pu+.9*bo])),alpha:.6});
  [0,1,2].forEach(i=>GL3.draw(O.reRing,{mode:10,base:[1,1,1],em:[1.4+2*k+3*bo,0,0],M:mul(B,TRS([0,1.85,0],[i*60+t*(80+200*bo)*(i%2?1:-1),t*(50+150*bo),i*35],[.72+.12*i]))}));
  GL3.draw(O.reGlass,{mode:8,base:[.5,.8,1],M:B,alpha:.5});
  GL3.skyNow();if(o.extra)o.extra(side)};
 return{sky:{zen:[.05,.06,.1],hor:[.08,.1,.16],gnd:[.05,.05,.08],sund:[0,1,0],sunc:[0,0,0],moond:[0,-1,0],fogc:[.1,.12,.2]},
  env:{sunD:norm([.2,1,.35]),sunC:[.42,.46,.56].map(v=>v*lt),ambT:[.3,.36,.52].map(v=>v*(.6+.4*lt)),ambB:[.14,.14,.22],fogC:[.08,.1,.18],fog:[.02,0,6,.5],rim:[.6,.8,1],pl},scene:fn,shadow:{c:[0,0,-2],r:10,d:14}}}
// ---------------- CIDADE ----------------
const BLK=60,RW=12,NB=14;
const LBC=[30,0,30],DT=[-420,0,-480];
const isPark=(i,j)=>(R(i*131+j*17,4.7)<.13&&(Math.abs(i)+Math.abs(j))>2)||(i==1&&j==0)||(i==0&&j==1);
function buildCity(){if(ok.cid)return;ok.cid=1;
 O.cGround=GL3.mesh(M_.grid(2*NB*BLK+400,2*NB*BLK+400,8,8));
 const B=[],pk=[],tr=[],roofs=[];
 for(let i=-NB;i<NB;i++)for(let j=-NB;j<NB;j++){const cx=(i+.5)*BLK,cz=(j+.5)*BLK,d=Math.hypot(cx-DT[0],cz-DT[2]),near=Math.max(Math.abs(i),Math.abs(j))<=2,lot=BLK-RW-8;
  if(isPark(i,j)){pk.push({M:TRS([cx,.02,cz],[0,0,0],[lot+4,.05,lot+4]),c:[.36,.56,.26,0]});for(let k=0;k<12;k++)tr.push({M:TRS([cx+(R(i*9+j,k)-.5)*lot*.9,0,cz+(R(j*7+i,k+.5)-.5)*lot*.9],[0,R(k,i+j)*360,0],[1.2+R(k,j)*1.2]),c:[.3+.12*R(k,1),.55+.15*R(k,2),.25,0]});continue}
  if(i==0&&j==0)continue;   // quarteirao do laboratorio (desenhado a parte)
  const nb=R(i*7+j,1.1)<.45?1:R(i*7+j,1.1)<.75?2:4,hmax=near?9+R(i,j)*8:lp(130,16,cl(d/(NB*BLK*.6)))*(.55+.7*R(i,j+2.2));
  const lots=nb==1?[[0,0,lot]]:nb==2?[[-lot/4,0,lot/2-2],[lot/4,0,lot/2-2]]:[[-lot/4,-lot/4,lot/2-2],[lot/4,-lot/4,lot/2-2],[-lot/4,lot/4,lot/2-2],[lot/4,lot/4,lot/2-2]];
  lots.forEach(([ox,oz,s],q)=>{const h=Math.max(7,hmax*(.5+.6*R(i*13+j*3,q+.3))),w=s*(.75+.25*R(q,i+j)),dd=s*(.75+.25*R(q+1,i-j));
   const pal=[[.92,.86,.74],[.78,.8,.84],[.62,.7,.82],[.86,.62,.5],[.95,.94,.9],[.7,.66,.62],[.55,.62,.7]];const c=pal[Math.floor(R(i*3+j*5,q+9)*pal.length)];
   B.push({M:TRS([cx+ox,0,cz+oz],[0,0,0],[w,h,dd]),c:[...c,R(i,j*3+q)]});
   if(R(q,i*5+j)<.6)roofs.push({M:TRS([cx+ox+(R(q,i)-.5)*w*.4,h,cz+oz+(R(q,j)-.5)*dd*.4],[0,0,0],[2.5+R(q,j)*3,1.2+R(i,q)*1.5,2.5+R(j,q)*3]),c:[.62,.62,.66,0]})})}
 O.cBld=GL3.chunks(M_.box(1,1,1,0),B,120);O.cRoof=GL3.chunks(M_.box(1,1,1,0),roofs,120);O.cPark=GL3.chunks(M_.box(1,1,1,0),pk,120);O.cTree=GL3.chunks(treeMesh(3),tr,120);
 // o predio do laboratorio: bloco claro com cupula e antena, faixas azuis
 O.labB=GL3.mesh(M_.merge([[M_.box(36,22,32,0),I4()],[M_.box(38,1.2,34,0),T4(0,22,0)],[M_.cyl(5,6,3,24,1),T4(6,23.2,4)],[M_.cyl(.25,.35,9,8,1),T4(-10,23,-8)]]));
 O.labDome=GL3.mesh(M_.displace(M_.icos(3),(x,y,z)=>[x*5.5,Math.max(0,y)*4.5,z*5.5]));
 O.labStripe=GL3.mesh(M_.box(1,1,1,-.5),[{M:TRS([0,7,16.05],[0,0,0],[34,.5,.1]),c:[.3,.85,1,0]},{M:TRS([0,15,16.05],[0,0,0],[34,.5,.1]),c:[.3,.85,1,0]},{M:TRS([18.05,7,0],[0,90,0],[30,.5,.1]),c:[.3,.85,1,0]},{M:TRS([18.05,15,0],[0,90,0],[30,.5,.1]),c:[.3,.85,1,0]}]);
 // carros e pessoas (instancias atualizadas a cada quadro)
 O.car=GL3.mesh(M_.merge([[M_.box(4.2,.8,1.9,.25),I4()],[M_.box(2.3,.65,1.7,1.05),T4(-.2,0,0)]]));O.person=GL3.mesh(M_.merge([[M_.cyl(.22,.22,1.2,6,1),I4()],[M_.icos(1),TRS([0,1.45,0],[0,0,0],[.22])]]));
}
const CARS=[...Array(520)].map((_,k)=>({ns:R(k,1)<.5,line:Math.floor((R(k,2)-.5)*2*NB),lane:R(k,3)<.5?-1:1,off:R(k,4)*2*NB*BLK,v:(9+R(k,5)*8),c:[[.9,.2,.2],[.2,.4,.9],[.95,.95,.95],[.15,.15,.18],[.95,.8,.2],[.3,.7,.4],[.7,.7,.75]][k%7]}));
function carInst(t){const L=2*NB*BLK;return CARS.map(c=>{const s=((c.off+c.v*t*c.lane)%L+L)%L-NB*BLK,x0=c.line*BLK,ln=c.lane*3;const p=c.ns?[x0+ln,0,s]:[s,0,x0+ln];return{M:TRS(p,[0,c.ns?(c.lane>0?-90:90):(c.lane>0?0:180),0]),c:[...c.c,0]}})}
function personInst(t){const o=[];for(let k=0;k<420;k++){const i=Math.floor((R(k,1)-.5)*8),j=Math.floor((R(k,2)-.5)*8),side=R(k,3)<.5,u=((R(k,4)+t*(.02+.02*R(k,5))*(R(k,6)<.5?1:-1))%1+1)%1;
 const along=(u-.5)*(BLK-RW),ed=(BLK/2-RW/2-1.5)*(R(k,7)<.5?1:-1);const p=side?[i*BLK+BLK/2+ed,0,j*BLK+BLK/2+along]:[i*BLK+BLK/2+along,0,j*BLK+BLK/2+ed];
 o.push({M:TRS(p,[0,0,0],[1]),c:[...[[.9,.3,.3],[.3,.5,.9],[.95,.8,.3],[.3,.75,.5],[.9,.9,.9],[.6,.4,.8]][k%6],0]})}return o}
function city(o={}){buildCity();const t=GT;GL3.setInst(O.car,carInst(t));GL3.setInst(O.person,personInst(t));
 const fn=side=>{GL3.draw(O.cGround,{mode:16,base:[1,1,1],mat:[BLK,RW,0,0],side:'back',soft:.3,rimK:0});
  GL3.draw(O.cPark,{mode:0,base:[1,1,1],out:0,rimK:0,soft:.4});GL3.draw(O.cTree,{mode:4,base:[1,1,1],out:1.6,rimK:.3});
  GL3.draw(O.cBld,{mode:17,base:[1,1,1],mat:[2.6,3.4,.25,o.night||0],out:o.out??1.6,rimK:.3,soft:.25});GL3.draw(O.cRoof,{mode:0,base:[1,1,1],out:1.2,rimK:.2});
  const LM=T4(...LBC);GL3.draw(O.labB,{mode:17,base:[.93,.95,1],M:LM,mat:[3,3.6,.6,0],out:2.2,rimK:.4,soft:.25});GL3.draw(O.labDome,{mode:0,base:[.38,.52,.7],M:T4(LBC[0]+6,26,LBC[2]+4),out:2,rimK:.6});GL3.draw(O.labStripe,{mode:10,base:[1,1,1],M:LM,em:[1.3,0,0]});
  GL3.draw(O.car,{mode:0,base:[1,1,1],out:1.2,rimK:.4});GL3.draw(O.person,{mode:0,base:[1,1,1],out:.8,rimK:.2});
  GL3.skyNow();if(o.extra)o.extra(side)};
 const sky={zen:[.18,.44,.86],hor:[.72,.86,.98],gnd:[.6,.65,.7],sund:norm([-.5,.62,.6]),sunc:[1,.94,.8],moond:[0,-1,0],fogc:[.74,.84,.95],cld:[1.4,1,.004,.9],cldc:[1.08,1.08,1.1,1],
  mt:[[1.2,.04,.08,0,.55,.65,.8,.55],[2.2,.02,.05,0,.45,.56,.72,.35]]};
 return{sky,env:{sunD:norm([-.5,.62,.6]),sunC:[.82,.76,.66],ambT:[.55,.62,.78],ambB:[.4,.4,.45],fogC:[.74,.84,.95],fog:[o.fogk??.0016,0,60,.92],rim:[1,.95,.85],pl:[]},scene:fn,shadow:o.shadow===false?null:{c:o.sc||[0,0,0],r:o.sr||70,d:160}}}
// ---------------- CEU EM ALTITUDE ----------------
function buildSky(){if(ok.ceu)return;ok.ceu=1;O.cl=[cloudMesh(3),cloudMesh(11),cloudMesh(29,9)].map(m=>GL3.mesh(m));
 // camadas de nuvens: mar de nuvens (abaixo) e nuvens soltas (perto), em espaco relativo a camera (repetem)
 O.clI=[[],[],[]];for(let k=0;k<520;k++){const L=k<260,N=k>=420,x=(R(k,1)-.5)*(N?500:3000),z=(R(k,2)-.5)*(N?500:3000),y=L?-160-R(k,3)*60:(R(k,3)-.5)*700,s=L?40+R(k,4)*70:N?5+R(k,4)*12:14+R(k,4)*30;O.clI[k%3].push({p:[x,y,z],s:[s,s*(L?.55:.75),s],c:[1,1,1,0]})}}
// a = altura relativa (0 = baixo, 1 = muito alto): o ceu escurece; scroll = deslocamento das nuvens (subida/voo)
function sky(o={}){buildSky();const a=o.a||0,sc=o.scroll||[0,0,0],cold=o.cold||0,st=o.storm||0;
 const W=3000,wr=v=>((v%W)+W*1.5)%W-W/2,wy=v=>((v+350)%700+700)%700-350;
 const fn=side=>{O.cl.forEach((m,i)=>{GL3.setInst(m,O.clI[i].map(q=>{const p=[wr(q.p[0]-sc[0]),sc[1]?wy(q.p[1]-sc[1]):q.p[1],wr(q.p[2]-sc[2])];
   // bolha livre em volta do personagem e da camera (perto da origem): a nuvem que chegaria nela desliza para o lado
   const rh=2.4*q.s[0]+14,rv=2.2*q.s[1]+9,dh=Math.hypot(p[0],p[2]),e=(dh/rh)**2+(p[1]/rv)**2;
   if(e<1){const h=rh*Math.sqrt(Math.max(0,1-(p[1]/rv)**2)),ux=dh>1e-3?p[0]/dh:.6,uz=dh>1e-3?p[2]/dh:-.8;p[0]=ux*h;p[2]=uz*h}
   return{M:TRS(p,[0,q.p[0]*.3,0],q.s),c:q.c}}));
   GL3.draw(m,{mode:0,base:st>0?mixA([1,1,1],[.42,.44,.5],st):[1.02,1.02,1.05],out:o.cout??1.4,rimK:.55,soft:.85})});
  if(o.extra)o.extra(side);GL3.skyNow()};
 const zen=mixA([.16,.42,.86],[.03,.06,.24],a),hor=mixA([.72,.86,.98],[.52,.66,.9],a);
 return{sky:{zen:st?mixA(zen,[.2,.22,.28],st):zen,hor:st?mixA(hor,[.35,.37,.42],st):hor,gnd:mixA([.88,.92,.97],[.78,.84,.95],a),sund:norm([-.45,.55,.7]),sunc:[1,.96,.86].map(v=>v*(1-st*.8)),moond:[0,-1,0],fogc:mixA([.82,.9,.98],[.62,.72,.9],a),stars:a>.75?(a-.75)*1.2:0},
  env:{sunD:norm([-.45,.55,.7]),sunC:mixA([.9,.84,.72],[.62,.7,.95],cold).map(v=>v*(1-st*.6)),ambT:mixA([.6,.66,.8],[.55,.66,.95],cold),ambB:[.5,.52,.6],fogC:mixA([.82,.9,.98],[.62,.72,.9],a),fog:[o.fogk??.0011,0,40,.88],rim:[1,1,1],pl:o.pl||[]},scene:fn,shadow:null}}
const mixA=(a,b,k)=>a.map((v,i)=>lp(v,b[i],k));
// ---------------- VIAGEM: vale, montanhas, cidades ao longe; tempestade ----------------
const HV=(x,z)=>{const r=Math.hypot(x,z*.6);const n=M_.fbm3(x*.0007,0,z*.0007,5),m=M_.fbm3(x*.00025+3,0,z*.00025,4);return ez((r-1800)/2600)*(500+1400*m)+n*90-20+ez((-z-3500)/3000)*900*m};
function buildVal(){if(ok.val)return;ok.val=1;O.vGround=GL3.mesh(M_.normals(M_.grid(16000,16000,220,220,HV)));
 const B=[];for(const [cx,cz,n] of [[-1400,-2600,80],[1900,-4200,120],[-3000,1500,60]])for(let k=0;k<n;k++){const x=cx+(R(k,cx)-.5)*500,z=cz+(R(k,cz)-.5)*500;B.push({M:TRS([x,HV(x,z),z],[0,0,0],[14+R(k,1)*20,10+R(k,2)*45*(1-Math.hypot(x-cx,z-cz)/400),14+R(k,3)*20]),c:[.9,.88,.84,R(k,4)]})}
 O.vCity=GL3.mesh(M_.box(1,1,1,0),B);
 const tr=[];for(let k=0;k<2600;k++){const x=(R(k,7.1)-.5)*7000,z=(R(k,8.3)-.5)*7000;if(M_.fbm3(x*.0013+.7,0,z*.0013,3)<.5)continue;tr.push({M:TRS([x,HV(x,z),z],[0,R(k,1)*360,0],[6+R(k,2)*5]),c:[.25,.45,.25,0]})}O.vTree=GL3.chunks(treeMesh(9),tr,800);
 buildSky()}
function vale(o={}){buildVal();const st=o.storm||0;const fn=side=>{GL3.draw(O.vGround,{mode:18,base:st?mixA([1,1,1],[.55,.58,.65],st):[1,1,1],mat:[38,620,980,0],side:'back',soft:.4,rimK:0});
  GL3.draw(O.vCity,{mode:17,base:[1,1,1],mat:[3,3.4,.3,st*.8],out:1,rimK:.2});GL3.draw(O.vTree,{mode:4,base:st?[.6,.65,.62]:[1,1,1],out:1,rimK:.2});
  if(o.clouds){const sc=o.scroll||[0,0,0];O.cl.forEach((m,i)=>{GL3.setInst(m,O.clI[i].map((q,k)=>{const W=6000,wr=v=>((v%W)+W*1.5)%W-W/2;const p=[wr(q.p[0]*2-sc[0]),(o.cy??900)+q.p[1]*.4,wr(q.p[2]*2-sc[2])],ss=q.s.map(v=>v*1.4);
    // bolha livre em volta do personagem/camera (o.clear): a nuvem desliza para o lado em vez de engolir a camera
    if(o.clear){const C=o.clear,x=p[0]-C[0],y=p[1]-C[1],z=p[2]-C[2],rh=2.4*ss[0]+(o.pad??24),rv=2.2*ss[1]+(o.pad??24)*.6,dh=Math.hypot(x,z);
     if((dh/rh)**2+(y/rv)**2<1){const h=rh*Math.sqrt(Math.max(0,1-(y/rv)**2)),ux=dh>1e-3?x/dh:.6,uz=dh>1e-3?z/dh:-.8;p[0]=C[0]+ux*h;p[2]=C[2]+uz*h}}
    return{M:TRS(p,[0,k*7,0],ss),c:q.c}}));
   GL3.draw(m,{mode:0,base:st?mixA([1.02,1.02,1.05],[.38,.4,.46],st):[1.02,1.02,1.05],out:1.2,rimK:.5,soft:.85})})}
  if(o.extra)o.extra(side);GL3.skyNow()};
 const sky={zen:mixA([.2,.46,.88],[.14,.15,.2],st),hor:mixA([.76,.88,.98],[.32,.34,.4],st),gnd:[.4,.45,.4],sund:norm([-.4,.5,.75]),sunc:[1,.94,.8].map(v=>v*(1-st)),moond:[0,-1,0],fogc:mixA([.74,.84,.95],[.3,.32,.38],st),
  cld:st?[1.2,1,.006,.95]:[1.5,1,.004,.85],cldc:st?[.5,.52,.58,1]:[1.06,1.06,1.1,1],mt:[[1.,.035,.07,0,.6,.7,.86,.6],[2.,.015,.04,0,.5,.6,.78,.35]].map(m=>st?[...m.slice(0,4),.28,.3,.36,m[7]]:m)};
 return{sky,env:{sunD:norm([-.4,.5,.75]),sunC:mixA([.85,.78,.66],[.25,.27,.32],st),ambT:mixA([.55,.62,.78],[.32,.34,.42],st),ambB:mixA([.42,.42,.46],[.2,.2,.24],st),fogC:sky.fogc,fog:[o.fogk??.00035,0,200,.93],rim:[1,.95,.85],pl:o.pl||[]},scene:fn,shadow:null}}
// nuvem de tempestade (cumulonimbo) gigante: torre escura com bigorna
function buildStorm(){if(ok.st)return;ok.st=1;const L=[];for(let i=0;i<16;i++){const y=i/15,r=lp(1.2,.8,y)+(y>.8?.9*(y-.8)*5:0);L.push([blob(i*3+1,1,.8,1,.3),TRS([(R(i,1)-.5)*.6,y*4,(R(i,2)-.5)*.6],[0,R(i,3)*360,0],[r,r*.8,r])])}
 L.push([blob(77,1,.3,1,.25),TRS([.6,4.3,0],[0,0,0],[3.2,1,2.4])]);O.cb=GL3.mesh(M_.normals(M_.merge(L)))}
function storm(o={}){buildStorm();return o.list||[]}
// ---------------- CASA DA MAE ----------------
function buildCasa(){if(ok.casa)return;ok.casa=1;
 O.yard=GL3.mesh(M_.grid(80,80,4,4));O.far=GL3.mesh(M_.grid(5000,5000,40,40));
 // casa: paredes, telhado de duas aguas, janelas, porta, varanda
 const roof=(w,d,h)=>{const p=[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2,-w/2,h,0,w/2,h,0],i=[0,4,1,1,4,5,2,5,3,3,5,4,0,3,4,1,5,2];return M_.normals({p,i})};
 O.house=GL3.mesh(M_.merge([[M_.box(10,3.2,8,0),I4()],[M_.box(10.6,.25,8.6,3.235),I4()],[M_.box(3,.2,2.6,0),T4(1.5,0,5.2)],[M_.box(.18,2.6,.18,0),T4(.15,.2,6.4)],[M_.box(.18,2.6,.18,0),T4(2.85,.2,6.4)],[M_.box(3.2,.18,2.8,2.7),T4(1.5,0,5.2)]]));
 O.roof=GL3.mesh(M_.merge([[roof(10.8,8.8,2.6),T4(0,3.435,0)],[M_.box(1,.18,1,0),I4()]]));
 O.chim=GL3.mesh(M_.box(.9,2.2,.9,0));
 O.win=GL3.mesh(M_.box(1,1,1,-.5),[{M:TRS([-2.8,1.75,4.02],[0,0,0],[1.7,1.4,.08]),c:[1,1,1,0]},{M:TRS([3.6,1.75,4.02],[0,0,0],[1.4,1.4,.08]),c:[1,1,1,0]},{M:TRS([5.02,1.75,0],[0,90,0],[1.4,1.4,.08]),c:[1,1,1,0]},{M:TRS([-5.02,1.75,-1],[0,90,0],[1.4,1.4,.08]),c:[1,1,1,0]}]);
 O.glass=GL3.mesh(M_.box(1,1,1,-.5),[{M:TRS([-2.8,1.75,4.07],[0,0,0],[1.45,1.15,.04]),c:[1,1,1,0]},{M:TRS([3.6,1.75,4.07],[0,0,0],[1.15,1.15,.04]),c:[1,1,1,0]},{M:TRS([5.07,1.75,0],[0,90,0],[1.15,1.15,.04]),c:[1,1,1,0]},{M:TRS([-5.07,1.75,-1],[0,90,0],[1.15,1.15,.04]),c:[1,1,1,0]}]);
 O.door=GL3.mesh(M_.box(1,1,1,-.5),[{M:TRS([1.5,1.05,4.03],[0,0,0],[1.1,2.1,.08]),c:[.55,.32,.22,0]}]);
 // cerca, arvores, arbustos com flores, varal, casas vizinhas
 const fe=[];for(let k=-14;k<=14;k++){fe.push({M:TRS([k*1.1,0,18],[0,0,0],[.14,1.3,.1]),c:[.96,.96,.94,0]});fe.push({M:TRS([-15.4,0,k*.75+7],[0,0,0],[.1,1.3,.14]),c:[.96,.96,.94,0]});fe.push({M:TRS([15.4,0,k*.75+7],[0,0,0],[.1,1.3,.14]),c:[.96,.96,.94,0]})}
 fe.push({M:TRS([0,.9,18],[0,0,0],[31,.1,.06]),c:[.96,.96,.94,0]},{M:TRS([0,.45,18],[0,0,0],[31,.1,.06]),c:[.96,.96,.94,0]});O.fence=GL3.mesh(M_.box(1,1,1,0),fe);
 O.trees=GL3.mesh(treeMesh(21),[[-11,0,12,1.6],[11.5,0,9,1.9],[-12,0,-4,2.2],[13,0,-6,2],[-22,0,20,2.4],[24,0,22,2.2],[0,0,-14,2.6]].map(([x,y,z,s])=>({M:TRS([x,y,z],[0,x*10,0],[s]),c:[.32,.56,.27,0]})));
 const fl=[];for(let k=0;k<60;k++){const x=(R(k,1)-.5)*28,z=5+R(k,2)*12;if(Math.abs(x)<4&&z<12)continue;fl.push({M:TRS([x,.25,z],[0,0,0],[.35+R(k,3)*.3,.3,.35+R(k,4)*.3]),c:[...[[1,.4,.6],[1,.85,.3],[.9,.3,.3],[.7,.5,1],[1,1,1]][k%5],0]})}O.flower=GL3.mesh(M_.icos(1),fl);
 const bu=[];for(let k=0;k<22;k++){const x=(R(k,5)-.5)*30,z=R(k,6)<.5?16.5:4.6+R(k,7)*.6;bu.push({M:TRS([x,.4,z],[0,0,0],[.9,.65,.8]),c:[.3,.55,.28,0]})}O.bush=GL3.mesh(blob(5,1,1,1,.25),bu);
 const nb=[];for(const [x,z,r] of [[-30,-6,0],[30,-4,0],[-34,24,180],[34,26,180],[0,-40,0]])nb.push({M:TRS([x,0,z],[0,r,0],[1]),c:[...[[.95,.85,.7],[.8,.88,.95],[.95,.75,.7],[.85,.92,.8],[.9,.9,.86]][nb.length],0]});O.nbHouse=GL3.mesh(M_.box(9,3,7,0),nb);O.nbRoof=GL3.mesh(roof(9.6,7.6,2.3),nb.map((q,i)=>({M:mul(q.M,T4(0,3,0)),c:[...[[.75,.3,.24],[.35,.42,.55],[.62,.26,.22],[.3,.45,.38],[.55,.33,.28]][i],0]})));
 // grama: tufos
 const GB=[];for(let k=0;k<9000;k++){const x=(R(k,1.3)-.5)*34,z=-8+R(k,2.7)*28;if(Math.abs(x)<5.2&&z<4.2&&z>-4.2)continue;GB.push({M:TRS([x,0,z],[0,R(k,3.1)*360,(R(k,4.2)-.5)*25],[1,.2+R(k,5.3)*.25,1]),c:[.85+.3*R(k,6),.95+.2*R(k,7),.8,R(k,8)]})}
 const bl=M_.normals({p:[-.03,0,0,.03,0,0,0,1,0,0,0,.02],i:[0,1,2,1,3,2]});O.grass=GL3.chunks(bl,GB,8)}
function casa(o={}){buildCasa();const fn=side=>{GL3.draw(O.far,{mode:18,base:[1,1,1],M:T4(0,-.06,0),mat:[38,620,980,0],side:'back',soft:.4,rimK:0});GL3.draw(O.yard,{mode:0,base:[.42,.66,.3],side:'back',soft:.4,rimK:0});GL3.draw(O.grass,{mode:0,base:[.5,.75,.32],two:1,rimK:.25,soft:.5,sway:.1,wind:o.wind||.3,nosh:1});
  GL3.draw(O.house,{mode:0,base:[.98,.92,.8],out:2.4,rimK:.3,soft:.3});GL3.draw(O.roof,{mode:0,base:[.82,.36,.26],out:2.4,rimK:.3,two:1});GL3.draw(O.chim,{mode:0,base:[.75,.4,.32],M:T4(-3,5,-1.5),out:2});
  GL3.draw(O.win,{mode:0,base:[.98,.98,.98],out:1.6,rimK:.2});GL3.draw(O.glass,{mode:0,base:o.winc||[.35,.5,.62],out:0,rimK:.6,soft:.2});GL3.draw(O.door,{mode:0,base:[1,1,1],out:1.6});
  GL3.draw(O.fence,{mode:0,base:[1,1,1],out:1.4,rimK:.2});GL3.draw(O.trees,{mode:4,base:[1,1,1],out:2,rimK:.35,sway:.04,wind:.4});GL3.draw(O.flower,{mode:0,base:[1,1,1],out:1,rimK:.3});GL3.draw(O.bush,{mode:4,base:[1,1,1],out:1.6,rimK:.3});
  GL3.draw(O.nbHouse,{mode:0,base:[.9,.88,.84],out:1.8,rimK:.2});GL3.draw(O.nbRoof,{mode:0,base:[1,1,1],out:1.8,rimK:.2,two:1});if(o.extra)o.extra(side);GL3.skyNow()};
 const sky={zen:[.2,.48,.9],hor:[.78,.9,1],gnd:[.42,.55,.36],sund:norm([.5,.55,.65]),sunc:[1,.92,.75],moond:[0,-1,0],fogc:[.78,.88,.97],cld:[1.6,1,.004,.9],cldc:[1.08,1.08,1.1,1],mt:[[1.,.03,.06,0,.55,.68,.8,.55]]};
 return{sky,env:{sunD:norm([.5,.55,.65]),sunC:[.74,.67,.55],ambT:[.55,.62,.78],ambB:[.42,.42,.4],fogC:[.78,.88,.97],fog:[.004,0,20,.9],rim:[1,.95,.8],pl:o.pl||[]},scene:fn,shadow:{c:o.shc||[0,0,4],r:o.shr||20,d:40}}}
return{lab,city,sky,vale,casa,O,HV,BLK,LBC,buildStorm,mixA,cloudMesh}})();
