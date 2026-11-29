// =====================================================================
//  sets.js — os quatro ambientes 3D (renderizados ao vivo, com camera 3D real em cada plano)
//  sala  : sala de aula de manha (janelas, quadro-negro, carteiras, relogio animado)
//  est   : estadio de atletismo ao entardecer (pista oval de 8 raias, arquibancadas com publico,
//          placar eletronico, torres de iluminacao, bandeiras, placas de LED)
//  rin   : ginasio de boxe (ringue com cordas e postes, lona com emblema, trelica de refletores,
//          telao, arquibancadas, mesas de imprensa, neblina iluminada)
//  mente : espaco mental dourado (grade luminosa infinita)
// =====================================================================
const OB=[],SETS={},STAT={};let CUR;
const PM=(x,y,z,ry=0,rx=0,rz=0)=>mul(T4(x,y,z),mul(RY(ry),mul(RX(rx),RZ(rz))));
// objeto: geometria + matriz + material. Estaticos de mesmo material sao fundidos (menos chamadas de desenho).
const A=(g,m,o={})=>{const mat={col:[1,1,1],mode:0,spec:0,emis:[0,0,0],alpha:1,pc:[0,0,0],grp:'',...o};if(o.anim||o.dyn||[5,6,9].includes(mat.mode)||o.solo){OB.push({g,m,...mat,set:CUR});return}
 const k=JSON.stringify([mat.col,mat.mode,mat.spec,mat.emis,mat.alpha,mat.pc,mat.grp]);(STAT[CUR]=STAT[CUR]||{});(STAT[CUR][k]=STAT[CUR][k]||{mat,list:[]}).list.push([g,m])};
const Bx=(x,y,z,w,h,d,o={})=>A(box(w,h,d),PM(x,y,z,o.ry||0,o.rx||0,o.rz||0),o),Cy=(x,y,z,rt,rb,h,o={})=>A(cyl(rt,rb,h,o.s||20,o.cap===0?0:1),PM(x,y,z,o.ry||0,o.rx||0,o.rz||0),o),
 Sp=(x,y,z,r,o={})=>A(sph(r,o.s||14,o.sy||1),PM(x,y,z,o.ry||0,o.rx||0,o.rz||0),o),Pl=(x,y,z,w,d,o={})=>A(plane(w,d),PM(x,y,z,o.ry||0,o.rx||0,o.rz||0),o),
 Sh=(x,y,z,rx,rz,a)=>A(plane(Math.max(rx,rz)*2.2,Math.max(rx,rz)*2.2),PM(x,y,z),{mode:5,col:[rx,rz,1],alpha:a,pc:[x,0,z]});
const EM=(c,k=1.2)=>({mode:7,col:c,emis:[k,0,0]});
const closeSet=n=>{const S=STAT[n]||{};for(const k in S){const b=S[k];OB.push({g:merge(b.list),m:I4(),...b.mat,set:n})}};
// barra cilindrica entre dois pontos (cordas, canos, trelica)
const ORI=(a,b)=>{const d=sub(b,a),L=Math.hypot(...d),mid=scl(add(a,b),.5),dn=norm(d),cr=cross([0,1,0],dn),sn=Math.hypot(...cr);
 if(sn<1e-6)return[T4(...mid),L];const ax=scl(cr,1/sn),c=dn[1],s=sn,t=1-c,[x,y,z]=ax;
 return[new Float32Array([t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,mid[0],mid[1],mid[2],1]),L]};
const BAR=(a,b,r,o={})=>{const [m,L]=ORI(a,b);A(cyl(r,r,L,o.s||12,0),m,o)};
// cone de luz: estreito na lampada (a), largo no chao (b)
const CONE=(a,b,r1,r2,o={})=>{const [m,L]=ORI(a,b);A(cyl(r2,r1,L,28,0),m,{mode:6,...o})};
// ===================== SALA DE AULA =====================
CUR='sala';{
 const WALL=[.88,.84,.72],WAIN=[.38,.56,.6],WOOD=[.62,.38,.2];
 Pl(0,0,0,9.4,9,{mode:16,col:[.8,.77,.7]});
 Bx(0,1.6,-4.3,9.4,3.2,.2,{mode:24,col:WALL});Bx(0,1.6,4.6,9.4,3.2,.2,{mode:24,col:WALL});Bx(4.7,1.6,0,.2,3.2,9,{mode:24,col:WALL});
 // parede das janelas (esquerda) montada em pedacos em volta de 3 vaos
 const WZ=[-2.5,.2,2.9];Bx(-4.7,.45,0,.2,.9,9,{mode:24,col:WALL});Bx(-4.7,2.95,0,.2,.5,9,{mode:24,col:WALL});
 [[-4.5,-3.35],[-1.65,-.65],[1.05,2.05],[3.75,4.5]].forEach(([a,b])=>Bx(-4.7,1.7,(a+b)/2,.2,2.0,b-a,{mode:24,col:WALL}));
 WZ.forEach(z=>{Pl(-4.78,1.7,z,1.7,2.0,{mode:17,emis:[1.05,0,0],rz:-Math.PI/2,ry:0});[[0,-.95,1.8,.08],[0,.95,1.8,.08],[0,0,1.8,.05]].forEach(([dz,dy,w,hh])=>Bx(-4.6,1.7+dy,z+dz,.08,hh,w,{col:[.95,.95,.93],spec:.3}));
  [-.85,0,.85].forEach(dz=>Bx(-4.6,1.7,z+dz,.08,2.0,.06,{col:[.95,.95,.93],spec:.3}));Bx(-4.5,.72,z,.25,.05,1.9,{col:[.95,.95,.93]});
  Bx(-4.45,1.7,z-1.05,.1,2.2,.32,{col:[.85,.35,.25]});Bx(-4.45,1.7,z+1.05,.1,2.2,.32,{col:[.85,.35,.25]});  // cortinas
});
 Bx(-4.6,.08,0,.06,.16,9,{col:WAIN});Bx(4.6,.08,0,.06,.16,9,{col:WAIN});
 Bx(0,.55,-4.18,9.4,1.1,.04,{mode:24,col:WAIN});Bx(0,.55,4.48,9.4,1.1,.04,{mode:24,col:WAIN});Bx(4.58,.55,0,.04,1.1,9,{mode:24,col:WAIN});
 Bx(0,3.25,0,9.4,.12,9,{col:[.93,.93,.9]});
 [[-2.2,-1.5],[2.2,-1.5],[-2.2,2],[2.2,2]].forEach(([x,z])=>{Bx(x,3.18,z,1.3,.04,.6,EM([1,.98,.92],1.3));Bx(x,3.2,z,1.4,.05,.7,{col:[.7,.7,.72]})});
 // quadro-negro, moldura e calha de giz
 Bx(0,1.65,-4.17,4.9,1.6,.06,{col:WOOD,mode:3});Pl(0,1.65,-4.13,4.7,1.42,{mode:13,rx:Math.PI/2});Bx(0,.88,-4.07,4.8,.05,.14,{col:WOOD,mode:3});
 [[-1.2,[1,1,1]],[-1.05,[1,.9,.4]],[.9,[.6,.85,1]]].forEach(([x,c])=>Bx(x,.92,-4.06,.09,.025,.025,{col:c}));Bx(.4,.93,-4.06,.16,.05,.06,{col:[.25,.2,.18]});
 // relogio (ponteiros animados pela variavel global CLK, em horas)
 Cy(0,2.85,-4.16,.32,.32,.06,{rx:Math.PI/2,col:[.96,.96,.94],s:32});Cy(0,2.85,-4.18,.35,.35,.04,{rx:Math.PI/2,col:[.2,.22,.28],s:32,spec:.6});
 for(let i=0;i<12;i++){const a=i/12*6.2832;Bx(Math.sin(a)*.27,2.85+Math.cos(a)*.27,-4.12,.025,i%3?.04:.07,.01,{col:[.15,.15,.18],rz:-a})}
 window.CLK=8.2;A(box(.03,.17,.012),I4(),{col:[.1,.1,.12],solo:1,anim:()=>mul(T4(0,2.85,-4.1),mul(RZ(-(CLK%12)/12*6.2832),T4(0,.07,0)))});
 A(box(.02,.25,.012),I4(),{col:[.1,.1,.12],solo:1,anim:()=>mul(T4(0,2.85,-4.095),mul(RZ(-(CLK%1)*6.2832),T4(0,.11,0)))});
 A(box(.008,.26,.008),I4(),{col:[.85,.15,.15],solo:1,anim:()=>mul(T4(0,2.85,-4.09),mul(RZ(-((CLK*60)%1)*6.2832),T4(0,.1,0)))});
 // mesa do professor, livros, globo, maca
 Bx(1.7,.74,-3.05,1.6,.06,.8,{mode:3,col:WOOD,spec:.3});Bx(1.7,.4,-3.42,1.5,.66,.04,{mode:3,col:[.5,.3,.16]});[[1,-3.4],[2.4,-3.4],[1,-2.7],[2.4,-2.7]].forEach(([x,z])=>Bx(x,.37,z,.06,.74,.06,{col:[.3,.2,.12]}));
 [[2.25,[.8,.2,.2],.07],[2.25,[.2,.4,.8],.06],[2.25,[.95,.8,.2],.05]].forEach(([x,c,hh],i)=>Bx(x,.79+i*.06,-3.1,.32,hh,.24,{col:c,ry:i*.2}));
 Cy(1.25,.8,-3.15,.07,.09,.04,{col:[.35,.25,.15]});Sp(1.25,1.02,-3.15,.17,{col:[.2,.5,.85],spec:.6});Sp(1.25,1.06,-3.05,.08,{col:[.3,.7,.3]});Sp(1.75,.81,-2.85,.06,{col:[.85,.1,.15],spec:.7});
 Bx(1.7,.775,-2.9,.5,.01,.35,{col:[.97,.97,.95]});
 // carteiras e cadeiras (4 colunas x 4 fileiras); posicoes exportadas para os personagens
 // cadeira na medida dos alunos: assento a 31,5 cm (onde fica o quadril com os pes no chao), encosto preso nos pes de tras
 window.DESK=[];const CX=[-2.55,-.85,.85,2.55],RZs=[-1.7,-.25,1.2,2.65];
 const CH=[[.95,.55,.15],[.2,.55,.75],[.85,.3,.3],[.3,.65,.4]];
 RZs.forEach((z,ri)=>CX.forEach((x,ci)=>{const di=DESK.length,gd={grp:'desk'+di},gc={grp:'chair'+di};DESK.push([x,z]);Bx(x,.74,z,.74,.04,.5,{mode:3,col:[.78,.55,.32],spec:.35,...gd});Bx(x,.62,z-.02,.68,.18,.44,{col:[.45,.45,.5],...gd});
  [[-.33,-.2],[.33,-.2],[-.33,.2],[.33,.2]].forEach(([dx,dz])=>Cy(x+dx,.36,z+dz,.018,.018,.72,{col:[.55,.55,.6],spec:.7,...gd}));
  const c=CH[(ri+ci)%4];Bx(x,.295,z+.5,.42,.04,.4,{col:c,spec:.3,...gc});Bx(x,.56,z+.7,.42,.3,.04,{col:c,spec:.3,...gc});[[-.18,.32,.275],[.18,.32,.275],[-.18,.68,.7],[.18,.68,.7]].forEach(([dx,dz,h])=>Cy(x+dx,h/2,z+dz,.015,.015,h,{col:[.55,.55,.6],spec:.7,...gc}));
  Sh(x,.003,z+.2,.55,.55,.35)}));
 // parede da direita: porta, cartazes, armario; fundo: mural, estante, planta
 Bx(4.58,1.05,-3.1,.06,2.1,1.0,{mode:3,col:[.55,.32,.16]});Sp(4.53,1.0,-2.75,.04,{col:[.9,.8,.3],spec:.9});Bx(4.56,1.75,-3.1,.03,.4,.5,{mode:17,emis:[.8,0,0]});
 for(let i=0;i<6;i++)for(let j=0;j<4;j++)Bx(4.57,1.55+j*.2,-1.4+i*.2,.02,.17,.17,{col:[[.9,.4,.4],[.4,.7,.9],[.95,.85,.4],[.5,.85,.5],[.8,.6,.9]][(i*3+j*2)%5]});
 Bx(4.58,1.85,-.65,.02,1.0,1.75,{col:[.98,.97,.93]});
 Bx(4.57,1.9,1.4,.02,.9,1.4,{col:[.6,.82,.95]});[[1.2,2.0,.4,.3,[.4,.7,.35]],[1.6,1.75,.5,.25,[.45,.75,.4]],[1.15,1.68,.25,.2,[.5,.78,.4]]].forEach(([z,y,w,hh,c])=>Bx(4.555,y,z,.02,hh,w,{col:c}));
 Bx(0,1.7,4.48,3.2,1.2,.04,{col:[.6,.4,.25],mode:3});[[-1.2,1.9,[.95,.9,.5]],[-.5,1.6,[.6,.85,.95]],[.3,1.95,[.95,.6,.6]],[1.0,1.55,[.7,.95,.6]],[.9,2.0,[.98,.98,.95]]].forEach(([x,y,c])=>Bx(x,y,4.45,.45,.55,.02,{col:c,rz:(x*7%3-1)*.05}));
 Bx(-3.8,1.0,4.25,1.2,2.0,.4,{mode:3,col:WOOD});for(let j=0;j<4;j++)for(let i=0;i<7;i++)Bx(-4.3+i*.14+j*.02,.35+j*.48,4.15,.09,.32,.25,{col:[[.8,.25,.2],[.2,.45,.8],[.9,.75,.2],[.25,.6,.35],[.6,.3,.7]][(i+j*2)%5]});
 Cy(3.9,.25,3.9,.24,.18,.5,{col:[.85,.45,.25]});Sp(3.9,.85,3.9,.42,{col:[.2,.6,.28]});Sp(3.75,1.15,3.95,.28,{col:[.25,.68,.3]});
 SETS.sala={L:[[-2.2,3.0,-1.5,.55,.53,.48],[2.2,3.0,-1.5,.5,.5,.47],[-2.2,3.0,2,.5,.5,.47],[2.2,3.0,2,.5,.5,.47],[-3.8,1.8,0,.9,.7,.4]],
  ka:[.62,.68,.78],kb:[.42,.34,.26],sun:[-.75,.55,-.2],sunc:[1.25,1.02,.75],fogc:[.85,.88,.9],fogd:.0012,near:.08,far:40,clear:[.85,.88,.9]}}
closeSet('sala');
// ===================== ESTADIO DE ATLETISMO =====================
CUR='est';{
 const L=42.2,R0=36.5,WT=9.76;window.TRK={L,R0,W:WT,FIN:30,lane:k=>R0+(k-.5)*1.22};
 A(sph(320,24),T4(0,0,0),{mode:20,emis:[1,0,0],solo:1});
 Pl(0,0,0,420,420,{mode:11,pc:[L,R0,30]});
 // arquibancadas: retas (principal e oposta) e curvas (segmentos), com publico
 const stand=(cx,cz,ang,len,r0,rows,base,o={})=>{const dep=rows*.8,hgt=rows*.46;const dx=Math.cos(ang),dz=Math.sin(ang),nx=-dz,nz=dx;
  A(plane(len,Math.hypot(dep,hgt)),mul(PM(cx+nx*(r0+dep/2),base+hgt/2,cz+nz*(r0+dep/2),-ang),RX(-Math.atan2(hgt,dep))),{mode:12,col:[base,0,0],pc:[0,ang,o.dk||0],dyn:'crowd',grp:o.grp||'stand'});
  Bx(cx+nx*(r0-.3),base*.5+.2,cz+nz*(r0-.3),len,base+.4,.3,{ry:-ang,col:[.18,.2,.28]});
  Bx(cx+nx*(r0+dep+.4),base+hgt/2+1,cz+nz*(r0+dep+.4),len,hgt+2,.6,{ry:-ang,col:[.25,.27,.36]})};
 const zS=R0+WT+4.5;stand(0,0,0,120,zS,26,1.6,{grp:'main'});stand(0,0,Math.PI,120,zS,22,1.6,{grp:'opp'});
 for(let k=0;k<7;k++){const a0=-Math.PI/2+(k+.5)/7*Math.PI,r=R0+WT+4.5;[1,-1].forEach(sd=>{const phi=sd>0?a0:a0+Math.PI;stand(sd*L,0,phi-Math.PI/2,r*Math.PI/7+2.2,r,20,1.6,{grp:'end'})})}
 // cobertura da arquibancada principal + faixa de luz
 Bx(0,15.5,zS+16,124,.5,16,{col:[.75,.78,.85],spec:.4});Bx(0,15.2,zS+9,122,.12,.5,EM([1,.95,.85],1.6));for(let x=-55;x<=55;x+=22)Cy(x,8,zS+21,.35,.35,16,{col:[.6,.62,.7]});
 // placas de LED na mureta da pista
 Bx(0,.55,zS-.55,118,.9,.12,{mode:22,emis:[1.25,0,0],col:[.2,.4,1],pc:[0,0,0]});Bx(0,.55,-zS+.55,118,.9,.12,{mode:22,emis:[1.25,0,0],col:[1,.3,.2],pc:[0,0,0]});
 // torres de iluminacao
 [[-72,-66],[72,-66],[-72,66],[72,66]].forEach(([x,z])=>{Cy(x,22,z,.6,1.0,44,{col:[.5,.52,.6],spec:.5});const ry=Math.atan2(x,z);
  Bx(x,45,z,9,6,.8,{ry,col:[.3,.32,.4]});for(let i=0;i<5;i++)for(let j=0;j<4;j++)Bx(x+Math.cos(ry)*(i-2)*1.6,43.2+j*1.25,z-Math.sin(ry)*(i-2)*1.6,1.2,.9,.9,{ry,...EM([1,.98,.9],2.4)})});
 // placar eletronico atras da linha de chegada
 Bx(84,14,30,1.2,12,26,{col:[.12,.12,.16],spec:.4});Bx(83.35,14.3,30,.05,10.2,24.2,{...EM([.05,.06,.12],1),grp:'tela'});Cy(84,4,22,.5,.5,8,{col:[.4,.42,.5]});Cy(84,4,38,.5,.5,8,{col:[.4,.42,.5]});
 Bx(83.3,9.2,30,.06,.5,24,{mode:22,emis:[1.4,0,0],col:[1,.7,.2],pc:[0,1,0]});
 // bandeiras no alto das arquibancadas
 for(let i=0;i<13;i++){const x=-60+i*10,c=[[.9,.15,.2],[1,.8,.1],[.15,.4,.95],[.2,.75,.35],[.98,.98,.98]][i%5];Cy(x,19.2,zS+17,.06,.06,7,{col:[.85,.85,.9]});
  A(box(2.4,1.5,.04),I4(),{col:c,solo:1,anim:t=>mul(PM(x+1.25,21.8,zS+17,0,0,0),mul(RY(.25*Math.sin(t*2+i)),RZ(.04*Math.sin(t*3.1+i))))})}
 // linha de chegada: poste de cronometragem e camera de foto-finish
 Cy(30,1.2,R0-.6,.05,.05,2.4,{col:[.95,.95,.95]});Bx(30,2.45,R0-.6,.3,.3,.3,{col:[.15,.15,.2],spec:.6});Bx(30,1.4,R0+WT+.6,.25,2.8,.25,{col:[.95,.95,.95]});Bx(30,2.9,R0+WT+.6,.4,.3,.4,{col:[.15,.15,.2],spec:.6});
 // campo: colchao de salto em altura, gaiola, cones
 Bx(-10,.35,14,5,.7,3,{col:[.15,.35,.85],spec:.2});Bx(-10,.72,14,5,.05,3,{col:[.2,.45,.95]});[[-12.8,14],[-7.2,14]].forEach(([x,z])=>Cy(x,1.1,z-1.8,.03,.03,2.2,{col:[.9,.9,.9]}));
 for(let i=0;i<8;i++)Cy(-20+i*1.5,.18,R0-1.2,.02,.14,.36,{col:[1,.45,.1]});
 Sh(0,.005,0,1,1,0);
 SETS.est={L:[[-30,25,40,1.1,1.05,1],[30,25,40,1.1,1.05,1],[0,12,60,.4,.45,.6],[30,6,30,.5,.45,.4],[-60,20,0,.6,.5,.7]],
  ka:[.52,.55,.82],kb:[.38,.22,.18],sun:[.25,.85,.45],sunc:[1.1,1.05,1.0],fogc:[.42,.32,.48],fogd:.000035,near:.15,far:700,clear:[.3,.25,.4]}}
closeSet('est');
// ===================== GINASIO DE BOXE =====================
CUR='rin';{
 const P=1.0,HS=3.05;window.RING={P,HS};
 Pl(0,0,0,90,90,{col:[.1,.1,.13],spec:.3,mode:24});
 // plataforma, lona e saia do ringue
 Bx(0,P/2-.05,0,7.4,P-.1,7.4,{mode:25,col:[.08,.09,.2]});Pl(0,P,0,7.4,7.4,{mode:14,col:[.55,.66,.82],pc:[0,0,0]});
 [[0,3.71,0],[0,-3.71,Math.PI],[3.71,0,Math.PI/2],[-3.71,0,-Math.PI/2]].forEach(([x,z,r])=>{Bx(x,.62,z,7.3,.22,.02,{ry:r,mode:22,emis:[1.3,0,0],col:[.2,.4,1],pc:[0,r==0||r==Math.PI?0:1,0]});Bx(x*1.001,P-.04,z*1.001,7.45,.08,.04,{ry:r,col:[.85,.75,.3],spec:.6})});
 // postes, protetores e cordas (4 cordas)
 const POST=[[HS,HS,[.85,.15,.15]],[-HS,-HS,[.15,.3,.85]],[HS,-HS,[.95,.95,.95]],[-HS,HS,[.95,.95,.95]]];
 POST.forEach(([x,z,c],i)=>{Cy(x*1.04,P+.75,z*1.04,.07,.07,1.5,{col:[.6,.62,.68],spec:.8,grp:'post'+i});Bx(x*1.02,P+.9,z*1.02,.24,1.05,.24,{col:c,spec:.3,ry:Math.PI/4,grp:'post'+i})});
 const RH=[.45,.75,1.05,1.35],RC=[[.95,.95,.95],[.85,.15,.15],[.95,.95,.95],[.85,.15,.15]];
 [[[HS,HS],[HS,-HS]],[[HS,-HS],[-HS,-HS]],[[-HS,-HS],[-HS,HS]],[[-HS,HS],[HS,HS]]].forEach(([a,b],si)=>RH.forEach((y,ri)=>BAR([a[0],P+y,a[1]],[b[0],P+y,b[1]],.028,{col:RC[ri],spec:.5,grp:'rope'+si})));
 // escadinha e banquinhos dos cantos
 for(let i=0;i<4;i++)Bx(HS+.6+i*.32,(i+.5)*.24,HS+.6+i*.32,.9,.24,.35,{ry:Math.PI/4,col:[.2,.2,.25]});
 // trelica de refletores sobre o ringue + cones de luz
 const TY=8.2;[[0,-4.2],[0,4.2],[-4.2,0],[4.2,0]].forEach(([x,z])=>Bx(x,TY,z,x?0.35:8.8,.35,x?8.8:.35,{col:[.16,.16,.2],spec:.5}));
 for(let i=0;i<4;i++){const a=i/4*6.2832+Math.PI/4,x=Math.cos(a)*4.2,z=Math.sin(a)*4.2;Cy(x,TY-.35,z,.28,.36,.5,{col:[.12,.12,.15],spec:.6});Cy(x,TY-.61,z,.3,.3,.02,EM([1,.97,.9],3));
  (RING.lamps=RING.lamps||[]).push([x,TY-.62,z])}
 // telao cubico
 Bx(0,12.2,0,4.2,2.6,4.2,{col:[.1,.1,.14]});[[0,2.12,0],[0,-2.12,Math.PI],[2.12,0,Math.PI/2],[-2.12,0,-Math.PI/2]].forEach(([x,z,r])=>Bx(x,12.2,z,3.9,2.3,.03,{ry:r,mode:22,emis:[1.5,0,0],col:[.9,.3,.6],pc:[0,r==0||r==Math.PI?0:1,0]}));
 // mesas de imprensa, cadeiras e grades
 [[0,5.4,0],[0,-5.4,Math.PI]].forEach(([x,z,r])=>{Bx(x,.4,z,6,.8,.8,{ry:r,col:[.12,.12,.16]});Bx(x,.82,z,6.1,.04,.9,{ry:r,col:[.2,.2,.26],spec:.5});for(let i=-2;i<=2;i++)Bx(x+i*1.2,.84,z*1.0+(z>0?.1:-.1),.35,.02,.25,{ry:r,...EM([.4,.6,1],1)})});
 [[0,9,0,22],[0,-9,0,22],[9,0,Math.PI/2,18],[-9,0,Math.PI/2,18]].forEach(([x,z,r,len])=>Bx(x,.5,z,len,1,.08,{ry:r,col:[.25,.26,.32],spec:.6}));
 // arquibancadas nos 4 lados (publico na penumbra)
 [[0,1],[Math.PI/2,1],[Math.PI,1],[-Math.PI/2,1]].forEach(([ang])=>{const r0=10.5,rows=28,dep=rows*.8,hgt=rows*.5,nx=-Math.sin(ang),nz=Math.cos(ang);
  A(plane(30,Math.hypot(dep,hgt)),mul(PM(nx*(r0+dep/2),hgt/2+.4,nz*(r0+dep/2),-ang),RX(-Math.atan2(hgt,dep))),{mode:12,col:[.4,0,0],pc:[0,ang,.55],dyn:'crowd',grp:'stand'});
  Bx(nx*(r0+dep+.5),hgt/2+3,nz*(r0+dep+.5),32,hgt+6,.5,{ry:-ang,col:[.06,.06,.1]})});
 // cantos (arquibancadas diagonais), parede circular escura e teto: fecham o ginasio
 [1,3,5,7].forEach(q=>{const ang=q*Math.PI/4,r0=14.2,rows=24,dep=rows*.8,hgt=rows*.5,nx=-Math.sin(ang),nz=Math.cos(ang);
  A(plane(17,Math.hypot(dep,hgt)),mul(PM(nx*(r0+dep/2),hgt/2+.4,nz*(r0+dep/2),-ang),RX(-Math.atan2(hgt,dep))),{mode:12,col:[.4,0,0],pc:[0,ang,.6],dyn:'crowd',grp:'stand'})});
 A(cyl(36,36,34,48,0),T4(0,17,0),{col:[.05,.05,.08]});Cy(0,30,0,40,40,.5,{col:[.04,.04,.07]});
 for(let i=0;i<16;i++){const a=i/16*6.2832;Bx(Math.cos(a)*20,24,Math.sin(a)*20,1.2,.2,1.2,EM([1,.95,.85],1.6))}
 // faixas de luz colorida no alto das arquibancadas
 [[0,24,0],[0,-24,Math.PI],[24,0,Math.PI/2],[-24,0,-Math.PI/2]].forEach(([x,z,r],i)=>Bx(x,15,z,30,.3,.2,{ry:r,...EM(i%2?[1,.25,.55]:[.3,.5,1],2.2),grp:'strip'}));
 SETS.rin={L:[[0,7.5,0,2.6,2.5,2.35],[3,6,3,.6,.55,.5],[-3,6,-3,.6,.55,.5],[0,6,-9,.35,.2,.7],[0,6,9,.7,.2,.5]],
  ka:[.2,.2,.34],kb:[.12,.08,.12],sun:[.2,.95,.3],sunc:[.35,.33,.32],fogc:[.06,.04,.1],fogd:.0016,near:.1,far:120,clear:[.04,.03,.08]}}
closeSet('rin');
// ===================== ESPACO MENTAL =====================
CUR='mente';{Pl(0,0,0,400,400,{mode:23,emis:[1.2,0,0]});
 SETS.mente={L:[[0,4,0,1,.75,.3],[0,1,4,.5,.4,.2],[0,1,-4,.3,.2,.5],[4,2,0,.3,.2,.1],[-4,2,0,.3,.2,.1]],ka:[.5,.4,.6],kb:[.2,.12,.1],sun:[0,1,0],sunc:[.3,.25,.2],fogc:[.02,.01,.04],fogd:.0025,near:.1,far:300,clear:[.02,.01,.04]}}
closeSet('mente');
// programa minimo para a silhueta dos personagens (so profundidade e estencil)
function silProg(g){const sh=(t,src)=>{const x=g.createShader(t);g.shaderSource(x,src);g.compileShader(x);return x},p=g.createProgram();
 g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec3 p;void main(){gl_Position=vec4(p,1.);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,'precision mediump float;void main(){gl_FragColor=vec4(0.);}'));
 g.bindAttribLocation(p,0,'p');g.linkProgram(p);return{p,l:0,b:g.createBuffer()}}
// ---------- desenho de um cenario com uma camera (camada A = fundo; B = objetos na frente dos personagens) ----------
let FUID=0;
function drawSet(G,S,n,VP,eye,o={}){const g=G.g,lay=o.lay||'A';g.viewport(0,0,g.drawingBufferWidth,g.drawingBufferHeight);const c=S.clear;
 g.clearColor(lay=='A'?c[0]:0,lay=='A'?c[1]:0,lay=='A'?c[2]:0,lay=='A'?1:0);g.depthMask(true);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.enable(g.BLEND);
 const Ls=o.L||S.L,LPs=new Float32Array(15),LCs=new Float32Array(15);Ls.forEach((l,i)=>{LPs.set(l.slice(0,3),i*3);LCs.set(l.slice(3,6),i*3)});
 const FU={id:++FUID,VP,cam:eye,LP:LPs,LC:LCs,ka:o.ka||S.ka,kb:o.kb||S.kb,sunD:norm(S.sun),sunC:o.sunc||S.sunc,fogc:S.fogc,fogd:o.fogd??S.fogd,T:o.T||0};
 const fg=o.fg||(()=>false),list=OB.filter(x=>x.set==n&&(lay=='A'?!fg(x):fg(x))&&!(o.skip&&o.skip(x)));const tr=x=>x.mode==5||x.mode==6||x.mode==9;
 const ord=[...list.filter(x=>!tr(x)).sort((a,b)=>a.mode-b.mode),...list.filter(x=>tr(x))];let cur=-1,P=null;
 g.blendFuncSeparate(g.ONE,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
 // camada B: antes, os "oclusores". Cada personagem entra como silhueta (capsulas dos membros, tronco e cabeca) no plano
 // de profundidade dele; o mais perto da camera vence em cada pixel. Depois os moveis sao desenhados so onde o personagem
 // mais perto e um que aceita oclusao (estencil 1) e so as partes mais perto da camera que o plano dele: o encosto cobre as
 // costas, a carteira da fileira de tras esconde as pernas — e um aluno na frente de outro nao e coberto por engano.
 if(o.occ&&o.occ.some(q=>q.act)){const n0=S.near,f0=S.far,m10=(f0+n0)/(n0-f0),m14=2*f0*n0/(n0-f0),SP=G.sil||(G.sil=silProg(g));
  g.useProgram(SP.p);cur=-1;g.clearStencil(0);g.clear(g.STENCIL_BUFFER_BIT);g.enable(g.STENCIL_TEST);g.colorMask(false,false,false,false);g.depthMask(true);g.stencilOp(g.KEEP,g.KEEP,g.REPLACE);
  for(let i=0;i<8;i++)g.disableVertexAttribArray(i);
  const Z=w=>Math.min(.9999,Math.max(-1,m14/Math.max(n0*1.01,w)-m10));
  for(const q of o.occ){const v=[];
   for(const pts of q.sil){const c0=pts[0];for(let i=1;i<pts.length-1;i++)v.push(c0,pts[i],pts[i+1])}
   const f=new Float32Array(v.length*3);v.forEach((p,j)=>{f[j*3]=p[0]/1080*2-1;f[j*3+1]=1-p[1]/1920*2;f[j*3+2]=Z(p[2])});
   g.stencilFunc(g.ALWAYS,q.act?1:2,255);g.bindBuffer(g.ARRAY_BUFFER,SP.b);g.bufferData(g.ARRAY_BUFFER,f,g.STREAM_DRAW);g.enableVertexAttribArray(SP.l);g.vertexAttribPointer(SP.l,3,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLES,0,f.length/3)}
  g.disableVertexAttribArray(SP.l);g.colorMask(true,true,true,true);g.stencilFunc(g.EQUAL,1,255);g.stencilOp(g.KEEP,g.KEEP,g.KEEP);
  const gs=new Set(o.occ.filter(q=>q.act).flatMap(q=>q.g));for(const x of OB.filter(x=>x.set==n&&gs.has(x.grp)&&!tr(x)).sort((a,b)=>a.mode-b.mode))draw1(x);
  g.disable(g.STENCIL_TEST);g.clear(g.DEPTH_BUFFER_BIT)}
 for(const x of ord)draw1(x);
 function draw1(x){if(x.mode!==cur){cur=x.mode;P=use(G,cur,FU)}const u=P.u,b=bufs(G,x.g);g.bindBuffer(g.ARRAY_BUFFER,b.pb);g.enableVertexAttribArray(P.pl);g.vertexAttribPointer(P.pl,3,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,b.nb);g.enableVertexAttribArray(P.nl);g.vertexAttribPointer(P.nl,3,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b.ib);
  const m=x.anim?x.anim(o.T||0):x.m;let pc=x.pc;if(x.dyn=='crowd')pc=[o.crowd||0,x.pc[1],x.pc[2]];
  g.uniformMatrix4fv(u.M,false,m);g.uniform3fv(u.col,x.col);g.uniform3fv(u.emis,x.emis);g.uniform3fv(u.pc,pc);g.uniform1f(u.spec,x.spec);g.uniform1f(u.alpha,x.alpha*(tr(x)?(o.beam??1):1));g.uniform1f(u.glo,0);
  g.depthMask(!tr(x));g.drawElements(g.TRIANGLES,b.c,b.big?g.UNSIGNED_INT:g.UNSIGNED_SHORT,0)}}
