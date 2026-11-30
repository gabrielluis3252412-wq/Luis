// =====================================================================
//  PLANOS 2/4 — DIA 3, DIA 4, DIA 5, DIA 6
// =====================================================================
// posicoes na sala: atras da mesa grande (sentados), lousa, sofa
const TBL=[[-1.25,-.45],[0,-.45],[1.25,-.45]];
const seat=(k,i,o)=>put(k,TBL[i][0],0,TBL[i][1],{...SEAT,...o});
// insert de tela (o cenario fica desfocado e escuro atras)
const INS=(scr,a=1)=>{FX.dof=6;FX.dark=.45;ui(BEZEL(scr,a))};
const LECTURE=k=>WINBAR('Aula 3 — Lógica de programação','#2a50c8')+`<rect y="56" width="1400" height="804" fill="#1b2240"/><rect x="80" y="110" width="860" height="560" rx="16" fill="#f4f6fb"/>`+SIL(510,640,1.2,'#3d6ad6',1)+`<rect x="560" y="170" width="340" height="200" rx="10" fill="#fff" stroke="#c9d0e0" stroke-width="4"/>`+TXT('if (x) {...}',730,285,40,'#1b2240',{nost:1,fw:800})+`<rect x="80" y="700" width="860" height="14" rx="7" fill="#3a4470"/><rect x="80" y="700" width="${R2(860*k)}" height="14" rx="7" fill="#ff4d6d"/>`+[0,1,2,3].map(i=>`<rect x="990" y="${110+i*140}" width="340" height="120" rx="12" fill="#2a3360"/>`).join('');

// ===================== DIA 3 =====================
const d3=DAYC(3);mus(d3.t0,'curioso');sfx(d3.t0,'day_whoosh',1);
shot('sal',d3.t0,(t,u)=>{cam([[d3.t0,.18,0,20],[St('No terceiro dia'),.05,0,0]]);const k=eio((GT-d3.t0)/3.2);FX.dark=.15*(1-k);BEAM(lp(200,900,k),120,lp(.6,1.2,k),.35,1500,'255,236,190',.22);DUST(800,400,700,50);d3.draw();
 ui(`<g opacity="${R2(fade(d3.t0)*fadeO(St('No terceiro dia')),2)}" transform="translate(1690 190) rotate(${R2(-4+8*k)})"><rect x="-110" y="-120" width="220" height="240" rx="16" fill="#fff" stroke="${INK}" stroke-width="8"/><rect x="-110" y="-120" width="220" height="70" rx="16" fill="#ff4d6d" stroke="${INK}" stroke-width="8"/>`+TXT(k<.5?'2':'3',0,70,130,INK,{nost:1})+'</g>')},'dip');
const c3=St('No terceiro dia');STEPS(c3,c3+1.6,9,.45);
shot('sal',c3,(t,u)=>{cam([[c3,.05,0,0],[E('No terceiro dia'),.16,0,40]]);const x=lp(-2.1,-.2,eio((GT-c3)/2.1)),wk=GT<c3+2.1;
 put('CIB',x,0,-1.4,wk?{...walk(GT,9),m:'happy'}:{m:'grin',pose:AP(ST0(GT,0),{shf:[46,46],sab:[8,8],el:[74+8*sn(GT*14),74-8*sn(GT*14)],ain:[24,24]})})},'smoke');
// cinco clones
const c5=T('Você decide criar cinco clones','cinco',0),c5t=STAG(c5+.35,5,.1,.9);SEALS(c5,.9);
const POS5=[[-2.4,-1.6],[-1.2,-1.2],[1.4,-1.2],[2.6,-1.6],[.7,-2.3]];
shot('sal',St('Você decide criar cinco clones'),(t,u)=>{cam([[St('Você decide criar cinco clones'),.12,0,30],[c5+.4,.06,0,0]]);FX.shake=GT>c5+.35&&GT<c5+.9?6:0;
 put('CIB',-.2,0,-.6,GT<c5+.35?ACT.seal(GT,0,ez((GT-c5)/.25),1):{m:'grin'});POS5.forEach(([x,z],i)=>CLN('K'+i,x,0,z,c5t[i],null,{m:['happy','grin','wow','cool','awe'][i],aR:-130},i));
 if(GT>c5+.9)ui(BIG('×5',1700,200,150,OR,c5+.9,E('Você decide criar cinco clones')+.3))},'wl');
// cada um numa atividade
const a1=St('Um começa a estudar matemática'),a2=St('Outro pratica inglês'),a3=St('O terceiro tenta aprender'),a4=St('O quarto organiza'),a5=St('E o último pesquisa');
sfx(a1+.3,'pencil',.7);sfx(a2+.2,'hello',.6);sfx(a3+.4,'click',.6);sfx(a4+.3,'paper',.6);sfx(a5+.3,'click',.5);
shot('salT',a1,(t,u)=>{camK('K0',.35,1.3);seat('K0',0,ACT.write(GT,0));seat('K1',1,{...ACT.listen(GT,1),tint:'blur(2px)'});const h=headP('K0');fw(THOUGHTK('K0',CHS.K0.sp[2]*1.5,'math',a1+.3));ui(TAG(960,980,'MATEMÁTICA','#ffd23f',a1+.2))},'wr');
shot('salT',a2,(t,u)=>{camK('K1',.35,1.3);seat('K1',1,{...ACT.speak(GT,1),talk:.8,lip:ab(sn(GT*11))});seat('K0',0,{...ACT.write(GT,0),tint:'blur(2px)'});seat('K2',2,{...ACT.type(GT,2),tint:'blur(2px)'});const h=headP('K1');
 fw(`<g transform="translate(${R2(h[0]+170)} ${R2(h[1]-30)})">`+PANEL(0,0,250,90,1,'#fff')+TXT('Hello!',0,16,48,INK,{nost:1,sc:pop(GT,a2+.3)})+'</g>');ui(TAG(960,980,'INGLÊS','#9ff6ff',a2+.2))},'wr');
shot('salT',a3,(t,u)=>{camK('K2',.35,1.3);seat('K2',2,ACT.type(GT,2));seat('K1',1,{...ACT.listen(GT,1),tint:'blur(2px)'});const h=headP('K2');fw(THOUGHTK('K2',CHS.K2.sp[2]*1.5,'film',a3+.3));ui(TAG(960,980,'EDIÇÃO DE VÍDEO','#ff9ec0',a3+.2));
 if(GT>a3+1.2)INS(SCR_VIDEO(cl((GT-a3-1.2)/1.6)),ez((GT-a3-1.2)/.3))},'wr');
shot('salQ',a4,(t,u)=>{camF(960,560,.12);const mv=(GT-a4)%1.6<.8;put('K3',-1.1,0,-2.8,{m:'focus',aR:mv?-100+10*sn(GT*6):-60,look:[-6,-4]});const h=headP('K3');fw(THOUGHTK('K3',CHS.K3.sp[2]*1.4,'plan',a4+.3));ui(TAG(960,980,'ORGANIZAÇÃO','#9dffb0',a4+.2))},'wl');
shot('salS',a5,(t,u)=>{camF(960,560,.1);put('K4',.2,.05,-2.6,{...ACT.tablet(GT,4,'#2a50c8'),sit:30});const h=headP('K4');fw(THOUGHTK('K4',CHS.K4.sp[2]*1.4,'search',a5+.3));ui(TAG(960,980,'PESQUISA','#ffd23f',a5+.2));
 if(GT>a5+1.6)INS(SCR_SEARCH(cl((GT-a5-1.6)/2)),ez((GT-a5-1.6)/.3))},'wr');
// enquanto isso, voce segue a sua rotina (travelling acompanhando)
const r3=St('Enquanto isso, você continua cuidando');STEPS(r3+.3,r3+3.2,8,.4);sfx(r3+3.3,'water',.6);
const BUSY=(o={},x3=-1.65)=>{seat('K0',0,{...ACT.write(GT,0),...o});seat('K1',1,{...ACT.listen(GT,1),...o});seat('K2',2,{...ACT.type(GT,2),...o});put('K3',x3,0,-3.0,{m:'focus',aR:-100+10*sn(GT*5),look:[-6,-4],...o});put('K4',.9,.05,-2.75,{...ACT.tablet(GT,4,'#2a50c8'),sit:30,...o})};
shot('sal',r3,(t,u)=>{const k=eio((GT-r3)/3.4),x=lp(-2.0,1.4,k);cam([[r3,.25,lp(600,-600,0),20],[r3+3.4,.25,-600,20],[E('Enquanto isso, você continua cuidando'),.22,-560,20]]);
 BUSY();put('CIB',x,0,-2.0,GT<r3+3.4?{...walk(GT,8),m:'happy',flip:1}:{...ACT.basket(GT,0)});
 const cx=CHS.CIB.sp;if(cx)FX.cpn=[lp(FX.cpn[0],-(cx[0]-CX)*1.25,.9),FX.cpn[1]]},'dip');
// horas passando (timelapse com a luz mudando)
const h3=St('Durante algumas horas');sfx(h3,'timelapse',.8);
shot('sal',h3,(t,u)=>{cam([[h3,.0,0,0],[E('cinco versões suas estão trabalhando')+.4,.06,0,0]]);const k=eio(u);FX.alt=k;
 BUSY({},-2.75);BEAM(lp(300,500,k),140,lp(.8,1.3,k),.3,1500,lp(0,1,k)>.5?'255,190,120':'255,236,190',.2);
 ui(CLOCKF(1800,110,62,lp(9,17,k),1)+TXT('×8',1690,128,40,'#fff',{op:.85}));const tg=[['MATEMÁTICA','#ffd23f'],['INGLÊS','#9ff6ff'],['VÍDEO','#ff9ec0'],['ORGANIZAÇÃO','#9dffb0'],['PESQUISA','#ffd23f']];
 ['K0','K1','K2','K3','K4'].forEach((kk,i)=>{const h=headP(kk);if(h)fw(TAGW(h[0],h[1]-50,tg[i][0],tg[i][1],h3+.2+i*.1,1,.75))})},'dip',{alt:'salE'});
// desfaz os cinco: experiencias voltam
const dz3=T('Quando chega o momento de desfazê','desfazê',.3),dz3t=STAGO(dz3,5,.14,.9);SEALS(dz3-.45,.9);sfx(dz3+.3,'mem_flow',1);sfx(dz3+1.6,'mem_arrive',1);
shot('salE',St('Quando chega o momento de desfazê'),(t,u)=>{cam([[St('Quando chega o momento de desfazê'),.06,0,10],[E('as experiências retornam'),.14,0,40]]);
 put('CIB',-.2,0,-1.0,{...(GT<dz3+.2?ACT.seal(GT,0,ez((GT-dz3+.5)/.25),1):{m:GT>dz3+1.6?'wow':'focus'}),sq:SQ(dz3+1.6,.8)});
 POS5.forEach(([x,z],i)=>CLN('K'+i,x,0,z,null,dz3t[i],{m:'happy',aR:-120},i));const h=headP('CIB');
 POS5.forEach(([x,z],i)=>{if(GT>dz3t[i]){const p=P3(x,0,z);MEM(p[0],p[1]-150*p[2],h[0],h[1]+40,dz3t[i]+.1,1.2,CHS.CIB.sp[2]*1.5,[['math'],['eng'],['film'],['org'],['search']][i],i+3)}});if(GT>dz3+1.6)AURA('CIB',1-cl((GT-dz3-1.6)/1.5))},'dip');
// lembrancas: exercicios resolvidos, erros, explicacoes
const lr=T('Você consegue lembrar dos exercícios','resolvidos',0),le=T('dos erros cometidos','erros',0),lx=T('dos erros cometidos','explicações',0);[lr,le,lx].forEach(t=>sfx(t,'card',.7));
const MEMPIC2=(x,y,s,a,ic,rot,lab,col)=>a<=.01?'':`<g transform="translate(${R2(x)} ${R2(y)}) rotate(${rot}) scale(${R2(s,3)})" opacity="${R2(a,2)}"><rect x="-150" y="-120" width="300" height="250" rx="10" fill="#f4efe6" stroke="${INK}" stroke-width="7"/><rect x="-130" y="-100" width="260" height="160" fill="#2e3566"/><g transform="translate(0 -20)">${IC[ic](2)}</g>`+TXT(lab,0,105,30,col,{fw:900,nost:1})+'</g>';
shot(null,St('Você consegue lembrar dos exercícios'),(t,u)=>{MINDSET();PX('CIB',960,1000,1.35,{m:'closed'});
 [[lr,'ok','RESOLVIDOS','#1b7a46',-520,-60,-6],[le,'x','ERROS','#c4213d',0,-210,3],[lx,'idea','EXPLICAÇÕES','#2a50c8',520,-60,6]].forEach(([t0,ic,lab,col,dx,dy,r])=>ui(MEMPIC2(CX+dx,CY+dy+10*sn(GT+dx),1.1*pop(GT,t0),cl((GT-t0)/.3),ic,r,lab,col)))},'dip',{lit:'mind'});
// nao vira especialista, mas e muito mais interessante
const esp=T('Mas não se torna um especialista','especialista',0),it=St('O que acontece é muito mais interessante');sfx(esp+.3,'buzz',.8);sfx(it+.2,'ding',.7);
shot('salE',St('Mas não se torna um especialista'),(t,u)=>{camK('CIB',.32,1.2);put('CIB',-.2,0,-1.0,{m:GT<it?'wow':'think',...(GT>it?ACT.think(GT):{})});const h=headP('CIB');
 const k=ez((GT-esp+.6)/.6);if(GT<it+.3)ui(`<g transform="translate(${R2(SC(h)[0])} ${R2(lp(SC(h)[1]-400,SC(h)[1]-60,k))})" opacity="${R2(fadeO(it+.3),2)}"><path d="M-90 0L0-40L90 0L0 40Z" fill="#1b1b2a" stroke="${INK}" stroke-width="6"/><rect x="-50" y="10" width="100" height="40" fill="#1b1b2a"/><path d="M70 6V60" stroke="#ffd23f" stroke-width="6"/>`+TXT('ESPECIALISTA',250,8,40,'#fff')+'</g>');
 if(GT>esp+.3)ui(XMARK(SC(h)[0],SC(h)[1]-80,1.1,esp+.3));if(GT>it)fw(THOUGHTK('CIB',CHS.CIB.sp[2]*1.6,'q',it))},'zoom');
// sessoes em paralelo x pessoa comum
const sp3=St('Você teve várias sessões'),pc3=T('que nenhuma pessoa comum','pessoa',0);sfx(sp3+.2,'whoosh',.6);
shot('salE',sp3,(t,u)=>{FX.dof=6;FX.dark=.5;const k=cl((GT-sp3-.4)/6);ui(PANEL(960,520,1300,700,fade(sp3)));
 ['Matemática','Inglês','Vídeo','Organização','Pesquisa'].forEach((s,i)=>ui(BAR(420,280+i*85,760,ez(k)*.9,s,['#ffd23f','#9ff6ff','#ff9ec0','#9dffb0','#ffb347'][i],fade(sp3+i*.1))));
 ui(TXT('VOCÊ COM 5 CLONES',960,200,46,OR,{op:fade(sp3)}));if(GT>pc3-1)ui(BAR(420,780,760,ez(k)*.18,'Pessoa comum (uma coisa por vez)','#9aa0ba',fade(pc3-1)))},'dip');
// mente sobrecarregada -> descansar
const sb=T('sua mente fica sobrecarregada','sobrecarregada',0),ds=T('Você precisa descansar','descansar',0);sfx(sb,'overload',.9);sfx(ds+.2,'sofa',.8);
shot('salE',St('Só que, ao receber tantas'),(t,u)=>{camKA('CIB',[[St('Só que, ao receber tantas'),.22,0,1.5],[sb,.36,0,1],[ds,.14,0,2]]);const ov=cl((GT-St('Só que, ao receber tantas'))/2)*(1-cl((GT-ds)/.5));FX.shake=ov*5;
 if(GT<ds)put('CIB',-.2,0,-1.0,{m:GT>sb?'blank':'strain',rot:ov*6*sn(GT*9),extra:SWEAT(74,-290,ov)});else{const kf=ez((GT-ds)/.6);  // desaba para tras ate o sofa (antes era um salto de 1,6 m num quadro)
  if(kf<1)put('CIB',lp(-.2,.2,kf),.08*kf+.16*Math.sin(Math.PI*kf),lp(-1.0,-2.55,kf),{m:'sleepy',pose:{...RIG.PO.stand(GT,1),air:4,lean:-14*Math.sin(Math.PI*kf),shf:[lp(4,34,kf),lp(4,34,kf)],sab:[lp(9,30,kf),lp(9,30,kf)],el:[30,30],hnod:-8*Math.sin(Math.PI*kf)},rot:-6*kf});
  else put('CIB',.2,.08,-2.55,{m:'sleepy',sit:30,aR:20,aL:-20,rot:-6})}
 const h=headP('CIB');if(ov>0)for(let i=0;i<12;i++){const a=GT*4+i/12*6.283;fw(`<g transform="translate(${R2(h[0]+cs(a)*160*ov)} ${R2(h[1]+sn(a)*70*ov)}) scale(${R2(.8*ov,3)})"><circle r="30" fill="#16204a" stroke="#9ff6ff" stroke-width="4"/>${IC[['math','eng','film','org','search','idea'][i%6]](.7)}</g>`)}
 if(GT>ds+.5)fw(THOUGHTK('CIB',CHS.CIB.sp[2]*1.4,'zzz',ds+.5))},'zoom');
const fp=St('Porque, mesmo sendo clones');
shot('salNS',fp,(t,u)=>{camF(960,600,.08);put('CIB',.2,.05,-2.6,{m:'calm',sit:30,aR:16,aL:-16});const p=CHS.CIB.sp;
 for(let i=0;i<5;i++){const k=ez((GT-fp-.4-i*.5)/1.4);if(k>0&&k<1){const hd=CHS.CIB.hd,q=SC(hd),s=hd[2]*XF.s/62*lp(1.25,1,k);ui(SIL(lp(q[0]+(i-2)*300*XF.s,q[0],k),q[1]+320*s,s,'#9ff6ff',(1-k)*.6,0))}}(FX.gls=FX.gls||[]).push([p[0],p[1]-200,320,'160,230,255',.18])},'dip',{lit:'salN'});

// ===================== DIA 4 =====================
const d4=DAYC(4);mus(d4.t0,'manha2');sfx(d4.t0,'day_whoosh',1);sfx(d4.t0+.8,'alarm',.6);
shot('qtoJ',d4.t0,(t,u)=>{cam([[d4.t0,.1,0,0],[St('No quarto dia'),.2,-60,0]]);const k=eio((GT-d4.t0)/3.6);FX.flash=k>.7?(k-.7)*1.2:0;FX.flcol='255,236,200';d4.draw();
 ui(CLOCKF(1740,880,80,lp(1,7,k),fade(d4.t0)*fadeO(St('No quarto dia'))))},'dip',{lit:'qtoN'});
const q4=St('No quarto dia');sfx(q4+.5,'pencil',.6);
shot('qtoM',q4,(t,u)=>{cam([[q4,.08,0,0],[E('você começa a perceber o verdadeiro'),.24,0,60]]);put('CIB',-1.9,0,-1.75,{...ACT.write(GT,0),...SEAT,m:'focus',brow:4});
 const h=headP('CIB');fw(THOUGHTK('CIB',CHS.CIB.sp[2]*1.4,'idea',T('você começa a perceber o verdadeiro','potencial',0)))},'dip');
// clones de programacao, desenho, IA, idiomas
const s4=[T('Você cria clones para estudar programação','programação',0),T('desenho, inteligência','desenho',0),T('desenho, inteligência','inteligência',0),T('desenho, inteligência','idiomas',0)];s4.forEach((t,i)=>PIN(t,.95,(i-1.5)*.4));
const POS4=[[-2.6,-1.6],[-1.0,-1.3],[1.0,-1.3],[2.6,-1.6]],L4=[['PROGRAMAÇÃO','#9dffb0','code'],['DESENHO','#ff9ec0','draw'],['INTELIGÊNCIA ARTIFICIAL','#c9b8ff','ai'],['IDIOMAS','#ffd23f','lang']];
shot('sal',St('Você cria clones para estudar programação'),(t,u)=>{{const A=HDK('CIB');if(A){const k=eio(cl((GT-s4[0]+.3)/.9));const G=P3(.1,1.05,-1.5);camF(lp(A[0],G[0],k),lp(A[1]+1.6*A[2],G[1],k),lp(1.25,.13,k)+.03*k*u)}}
 put('CIB',0,0,-2.3,{m:'focus',...ACT.seal(GT,0,1,.6)});POS4.forEach(([x,z],i)=>{CLN('K'+i,x,0,z,s4[i],null,{m:'happy',aR:-120+10*sn(GT*8+i)},i);const h=CHS['K'+i].sp;if(h&&GT>s4[i]+.1){const hh=headP('K'+i);fw(TAGW(hh[0],hh[1]-50,L4[i][0],L4[i][1],s4[i]+.15,1,.85,40))}})},'wr',{wide:1});
// cada um segue uma atividade (travelling na mesa)
const cad=St('Cada um segue uma atividade');
shot('salT',cad,(t,u)=>{cam([[cad,.3,520,30],[E('Cada um segue uma atividade'),.3,-520,30]]);seat('K0',0,ACT.type(GT,0));seat('K1',1,{...ACT.tablet(GT,1,'#fff'),...SEAT});seat('K2',2,ACT.type(GT,2));
 ['K0','K1','K2'].forEach((k,i)=>{const h=headP(k);fw(THOUGHTK(k,CHS[k].sp[2]*1.3,['code','draw','ai'][i],cad+.2+i*.3))})},'dip');
const au=St('Enquanto um assiste a uma aula'),ex4=T('outro pratica exercícios','exercícios',0);
shot('salT',au,(t,u)=>{camK('K0',.3,1.3);seat('K0',0,{...ACT.listen(GT,0),m:'focus'});if(GT<ex4-.2)INS(LECTURE(cl((GT-au)/3)),ez((GT-au-.5)/.3)*(1-ez((GT-ex4+.5)/.3)));
 if(GT>ex4-.3){seat('K1',1,ACT.write(GT,1));camK('K1',.35,1.3)}},'wr');
const pr4=St('Um terceiro tenta criar um pequeno projeto'),me4=St('E outro pesquisa como melhorar');
shot('salT',pr4,(t,u)=>{camK('K2',.35,1.3);seat('K2',2,ACT.type(GT,2));if(GT>pr4+.6&&GT<me4)INS(SCR_CODE(cl((GT-pr4-.6)/1.8)),ez((GT-pr4-.6)/.3)*(1-ez((GT-me4+.3)/.3)));
 if(GT>me4){camF(960,560,.12);put('K3',-1.1,0,-2.8,{...ACT.magnify(GT,3)});const h=headP('K3');fw(THOUGHTK('K3',CHS.K3.sp[2]*1.3,'chart',me4+.3))}},'wr',{plate2:'salQ'});
// organizar corretamente
const org=St('Você percebe que, se organizar');sfx(org+.5,'marker',.7);
const PLANGRID=k=>{let s='';const D=['SEG','TER','QUA','QUI','SEX'];D.forEach((d,i)=>s+=TXT(d,-300+i*150,-150,30,'#fff',{fw:800}));for(let i=0;i<5;i++)for(let j=0;j<3;j++){const on=cl(k*15-(i*3+j));s+=`<rect x="${-360+i*150}" y="${-120+j*90}" width="120" height="70" rx="10" fill="${['#ffd23f','#9ff6ff','#ff9ec0','#9dffb0'][(i+j)%4]}" stroke="${INK}" stroke-width="5" opacity="${R2(on,2)}" transform="translate(0 ${R2((1-on)*-30)})"/>`}return s};
shot('salQ',org,(t,u)=>{camF(900,560,.12);put('CIB',-2.0,0,-2.9,{...ACT.board(GT),look:[8,-4]});ui(`<g transform="translate(1260 520)">`+PANEL(0,0,820,460,fade(org))+PLANGRID(cl((GT-org)/5))+'</g>');ui(CLOCKF(1700,170,70,9+(GT-org)*.8,fade(org+.5)))},'dip',{ax:560});
// a limitacao: quanto mais clones, mais esforco
mus(St('Mas também descobre uma limitação'),'tensao');sfx(St('Mas também descobre uma limitação'),'low_boom',.8);
shot('qtoM',St('Mas também descobre uma limitação'),(t,u)=>{camK('CIB',.3,1.3);put('CIB',-1.9,0,-1.75,{...SEAT,m:'worry',...ACT.think(GT),m:'worry'})},'zoom');
const qm=St('Quanto mais clones cria'),qmt=[];for(let i=0;i<12;i++)qmt.push(qm+.4+i*.38);qmt.forEach((t,i)=>PIN(t,.6,(rnd(i,2)-.5)));
const POS12=[];for(let i=0;i<12;i++)POS12.push([-3.2+(i%6)*1.3+(i>5?.6:0),i>5?-2.4:-1.5]);
shot('sal',qm,(t,u)=>{cam([[qm,.04,0,10],[E('maior é o esforço necessário'),.14,0,60]]);const n=qmt.filter(x=>GT>x).length;
 put('CIB',0,0,-.9,{m:n>6?'strain':'focus',...ACT.seal(GT,0,1,.5),extra:SWEAT(74,-290,n/12),rot:n>8?3*sn(GT*14):0});POS12.forEach(([x,z],i)=>CLN('K'+i,x,0,z,qmt[i],null,{m:'happy'},i));
 ui(CHAKRA(80,90,1-n/14)+TXT(`CLONES: ${n}`,1700,130,54,'#fff'))},'dip');
const dm=T('Seu chakra começa a diminuir','diminuir',0);sfx(dm,'drain',.9);sfx(dm+.6,'heartbeat',.8);
shot('sal',St('Seu chakra começa a diminuir'),(t,u)=>{camK('CIB',.55,1.6);const k=cl((GT-St('Seu chakra começa a diminuir'))/2.6);FX.vig=.5+.3*k;FX.tint=[255,40,60,.06*k*(.6+.4*sn(GT*8))];
 put('CIB',0,0,-.9,{m:'strain',...ACT.seal(GT,0,1,.2)+SWEAT(74,-290,1)+SWEAT(-70,-270,k),rot:3*sn(GT*16)});ui(CHAKRA(80,90,lp(.15,.04,k)))},'zoom');
// varios somem: enxurrada de experiencias
const v4=T('E quando alguns clones desaparecem','desaparecem',0),v4t=STAGO(v4,8,.07,.8);sfx(v4+.3,'mem_flood',1);sfx(v4+1.8,'impact_soft',.9);
shot('sal',St('E quando alguns clones desaparecem'),(t,u)=>{cam([[St('E quando alguns clones desaparecem'),.06,0,20],[E('você recebe uma quantidade enorme'),.2,0,40]]);const h=headP('CIB')||[960,400];
 put('CIB',0,0,-.9,{m:GT>v4+1.8?'shock':'strain',sq:SQ(v4+1.8,1.2)});POS12.forEach(([x,z],i)=>CLN('K'+i,x,0,z,null,i<8?v4t[i]:null,{m:'happy'},i));
 POS12.slice(0,8).forEach(([x,z],i)=>{if(GT>v4t[i]){const p=P3(x,0,z);MEM(p[0],p[1]-150*p[2],h[0],h[1]+40,v4t[i]+.05,1.3,CHS.CIB.sp[2]*1.3,['math','code','ai','lang','draw','book'].slice(0,3+i%3),i+20)}});
 FX.flash=GT>v4+1.8&&GT<v4+2.2?1-(GT-v4-1.8)/.4:0;FX.shake=GT>v4+1.8&&GT<v4+2.3?9:0},'dip');
const df=St('Por alguns minutos');
shot(null,df,(t,u)=>{MINDSET({c0:'#3a1f6a',k:2});PX('CIB',960,1000,1.3,{m:'blank',rot:5*sn(GT*3),tilt:8*sn(GT*2)});for(let i=0;i<16;i++){const a=GT*(1+i%3*.4)+i*.9,r=300+120*sn(i*1.3+GT);ui(`<g transform="translate(${R2(960+cs(a)*r*1.4)} ${R2(560+sn(a)*r*.6)}) rotate(${R2(a*40)})">${MEMPIC2(0,0,.55,.85,['math','code','ai','lang','draw','book','film','org'][i%8],0,'','#000')}</g>`)}
 const h=eyeP('CIB');ui(`<g transform="translate(${R2(h[0])} ${R2(h[1]-150)}) rotate(${R2(GT*200)})"><path d="M0 0m-40 0a40 40 0 1 0 80 0a30 30 0 1 0-60 0a20 20 0 1 0 40 0" stroke="#fff" stroke-width="8" fill="none"/></g>`)},'dip',{lit:'mind'});
// nao basta criar dezenas: cada um precisa de objetivo
const db=St('Você entende que não basta'),cu=St('É preciso saber exatamente');sfx(cu+.4,'whoosh',.7);
shot('sal',db,(t,u)=>{cam([[db,.04,0,10],[E('É preciso saber exatamente'),.1,0,20]]);const as=GT>cu+.3;
 POS12.forEach(([x,z],i)=>{const tg=i%4;let o=as&&GT>cu+.3+i*.12?{...[ACT.read,ACT.type,ACT.write,ACT.clip][tg](GT,i),m:'focus'}:{m:['blank','sleepy','grin','blank'][i%4],rot:6*sn(GT*2+i),tilt:8*sn(GT+i)};if(tg==1&&o.fr)o={m:'focus',fr:'R',aR:40+6*sn(GT*16+i),extra:''};put('K'+i,x,0,z,o)});
 put('CIB',0,0,-.9,{...ACT.clip(GT,0,cl((GT-cu)/2.5)),m:'focus'});if(!as)ui(BIG('?',960,200,140,'#fff',db+.3,cu));
 if(as)POS12.forEach(([x,z],i)=>{const k=cl((GT-cu-.1-i*.12)/.4);if(k>0&&k<1){const a=P3(0,1.2,-.9),b=P3(x,1.6,z);fw(`<g transform="translate(${R2(lp(a[0],b[0],eio(k)))} ${R2(lp(a[1],b[1],eio(k))-60*sn(k*3.14))})"><rect x="-26" y="-18" width="52" height="36" rx="6" fill="#ffd23f" stroke="${INK}" stroke-width="5"/></g>`)}})},'dip');
// clone sem objetivo gasta energia
const so=St('Porque um clone sem objetivo');sfx(so+1.5,'drain',.6);
shot('salS',so,(t,u)=>{camF(960,560,.12);put('K0',.2,.05,-2.6,{m:'blank',sit:30,rot:8*sn(GT*1.3),aR:-130+40*sn(GT*4),look:[0,-8]});const p=CHS.K0.sp;
 fw(`<circle cx="${R2(p[0]+cs(GT*4)*30)}" cy="${R2(p[1]-420*p[2]+sn(GT*8)*60)}" r="${R2(22*p[2]*2)}" fill="#ff5d5d" stroke="${INK}" stroke-width="5"/>`);(FX.pf=FX.pf||[]).push([p[0],p[1]-150*p[2],200*p[2],30,'120,210,255',.8,'out',1.5]);
 ui(CHAKRA(80,90,lp(.7,.4,cl((GT-so)/5)))+BIG('SEM OBJETIVO = ENERGIA GASTA',960,980,56,'#fff',so+1,E('pode gastar energia sem')+.4))},'wr',{lit:'sal'});
const fe=St('E agora, você começa a tratar');sfx(fe+.5,'pencil',.7);
shot('qtoMN',fe,(t,u)=>{FX.ax=640;camKA('CIB',[[fe,.15,0,2],[E('como uma ferramenta de verdade'),.3,0,1.5]]);put('CIB',-1.9,0,-1.75,{...ACT.write(GT,0),...SEAT,m:'cool'});
 ui(`<g transform="translate(1500 300) rotate(4)">`+PANEL(0,0,520,330,fade(fe+.4),'#fffdf4')+TXT('REGRAS DO CLONE',0,-110,38,INK,{nost:1,op:fade(fe+.4)})+['1. um objetivo por clone','2. só os necessários','3. descansar entre sessões'].map((l,i)=>TXT(l,-220,-40+i*60,30,'#2a3a8a',{anchor:'start',nost:1,fw:800,op:fade(fe+.8+i*.6)})).join('')+'</g>')},'dip',{lit:'qtoN'});

// ===================== DIA 5 =====================
const d5=DAYC(5);mus(d5.t0,'projetos');sfx(d5.t0,'day_whoosh',1);
shot('casaE',d5.t0,(t,u)=>{CASA(.45,1,d5.t0,St('No quinto dia')+.3,{alt:1});cam([[d5.t0,.05,0,0],[St('No quinto dia'),.16,0,30]]);d5.draw()},'dip',{alt:'casaD',lit:'casa'});
const q5=St('No quinto dia'),fu=T('você decide usar os clones para algo','futuro',0);sfx(fu,'shine',.8);
shot('qtoM',q5,(t,u)=>{camKA('CIB',[[q5,.06,0,2],[E('você decide usar os clones para algo'),.3,0,1.2]]);put('CIB',-1.9,0,-1.75,{...SEAT,m:GT>fu?'hope':'think',...(GT<fu?ACT.think(GT):{})});
 if(GT>fu){const h=headP('CIB');for(let i=0;i<7;i++){const a=i/7*6.283+GT*.4;fw(`<g transform="translate(${R2(h[0]+cs(a)*220)} ${R2(h[1]-60+sn(a)*90)}) scale(${R2(pop(GT,fu+i*.08),3)})">`+TXT('★',0,14,46,'#ffd23f')+'</g>')}ui(BIG('O SEU FUTURO',1450,330,90,OR,fu+.1,E('você decide usar os clones para algo')+.4))}},'dip');
const pj5=[T('Você quer desenvolver projetos','projetos',0),T('melhorar suas habilidades','habilidades',0),T('e encontrar maneiras de construir','oportunidades',0)];pj5.forEach(t=>sfx(t,'pop',.7));
shot('qtoM',St('Você quer desenvolver projetos'),(t,u)=>{camK('CIB',.2,2.5);put('CIB',-1.9,0,-1.75,{...SEAT,...ACT.hands(GT,0),m:'grin'});
 [['PROJETOS','idea','#ffd23f',-560],['HABILIDADES','chart','#9dffb0',0],['OPORTUNIDADES','money','#9ff6ff',560]].forEach(([l,ic,c,dx],i)=>{const k=ob(GT,pj5[i],.4);if(k>0)ui(`<g transform="translate(1580 ${215+i*235}) scale(${R2(k*.92,3)})">`+PANEL(0,0,330,200,1)+`<g transform="translate(0 -24)">${IC[ic](1.6)}</g>`+TXT(l,0,70,32,c)+'</g>')})},'wu');
// clones nos projetos
const pv=T('Então, cria algumas cópias','cópias',0),pv2=STAG(pv,2,.12,.9);const pp5=STAG(T('Outras ficam responsáveis','Outras',0),2,.12,.8);
shot('sal',St('Então, cria algumas cópias'),(t,u)=>{{const G=P3(-.5,1.0,-.9);camF(G[0],G[1],.3+.06*u)}
 CLN('K0',TBL[0][0],0,TBL[0][1],pv2[0],null,{...ACT.type(GT,0),...SEAT},1);CLN('K1',TBL[1][0],0,TBL[1][1],pv2[1],null,{...ACT.type(GT,1),...SEAT},2);CLN('K2',TBL[2][0],0,TBL[2][1],pp5[0],null,{...ACT.type(GT,2),...SEAT},3);CLN('K3',-2.6,0,-1.8,pp5[1],null,{...ACT.tablet(GT,3,'#1e2233')},4);
 ['K0','K1','K2','K3'].forEach((k,i)=>{if(CHS[k].sp&&FR.includes(CHS[k])){const h=headP(k);fw(TAGW(h[0],h[1]-50,['VÍDEO','VÍDEO','PROGRAMAÇÃO','PROGRAMAÇÃO'][i],['#ff9ec0','#ff9ec0','#9dffb0','#9dffb0'][i],[pv2[0],pv2[1],pp5[0],pp5[1]][i]+.2,1,.8))}});
 const iv=St('Outras ficam responsáveis');if(GT>iv-.9&&GT<iv+.4)INS(SCR_VIDEO(cl((GT-iv+.9)/1.3)),ez((GT-iv+.9)/.25)*(1-ez((GT-iv+.1)/.3)))},'dip',{wide:1});
const ia5=St('Uma pesquisa ferramentas'),ct5=St('E outra tenta entender');PIN(ia5+.1,.8);PIN(ct5+.1,.8);
shot('salT',ia5,(t,u)=>{camK('K4',.3,1.3);if(GT<ct5){CLN('K4',0,0,-.45,ia5+.1,null,{...ACT.type(GT,4),...SEAT},5);if(GT>ia5+.8)INS(SCR_AI(cl((GT-ia5-.8)/2.2)),ez((GT-ia5-.8)/.3)*(1-ez((GT-ct5+.3)/.3)))}
 else{camK('K5',.18,2);CLN('K5',.4,.05,-2.6,ct5+.1,null,{m:'talk',talk:.8,sit:30,aR:-60+20*sn(GT*5),aL:60},6);const p=P3(-.6,.9,-1.8);sprite(`<g><path d="M0 0L-40 220M0 0L40 220M0 0L0 230" stroke="${INK}" stroke-width="10"/><rect x="-60" y="-110" width="120" height="110" rx="14" fill="#22232b" ${S5}/><circle cy="-55" r="30" fill="#3a7bd5" stroke="#9ff6ff" stroke-width="6"/><circle cx="40" cy="-90" r="8" fill="#ff4d6d"/></g>`,p[0],p[1],p[2]*.9,0,'C2');
  const h=headP('K5');if(h)fw(THOUGHTK('K5',CHS.K5.sp[2]*1.3,'video',ct5+.4));ui(TAG(960,980,'CRIAR CONTEÚDO','#ffd23f',ct5+.3))}
 if(GT<ct5)ui(TAG(960,980,'FERRAMENTAS DE IA','#c9b8ff',ia5+.2))},'wr',{lit:'sal'});
const oi=St('Enquanto isso, você organiza as ideias'),mr=T('e decide quais projetos realmente','merecem',0);sfx(oi+.4,'paper',.7);sfx(mr,'ding',.8);
shot('salQ',oi,(t,u)=>{camF(900,560,.12);put('CIB',-2.0,0,-2.9,{...ACT.board(GT),m:GT>mr?'happy':'think',look:[-8,-4]});const notes=['canal','app','jogo','loja','curso','blog'];
 ui(`<g transform="translate(1290 520)">`+PANEL(0,0,760,520,fade(oi))+notes.map((n,i)=>{const x=-240+(i%3)*240,y=-110+Math.floor(i/3)*200,sel=i==0||i==2;return`<g transform="translate(${x} ${y}) rotate(${(i%2?3:-3)})" opacity="${R2(GT>mr&&!sel?.35:1,2)}"><rect x="-90" y="-70" width="180" height="140" fill="${['#ffd23f','#ff9ec0','#9ff6ff','#9dffb0','#ffb347','#c9b8ff'][i]}" stroke="${INK}" stroke-width="6"/>`+TXT(n,0,12,40,INK,{nost:1})+(GT>mr&&sel?TXT('★',70,-50,60,'#ff4d6d',{sc:pop(GT,mr)}):'')+'</g>'}).join('')+'</g>')},'dip',{ax:560});
// recebe as experiencias e analisa possibilidades
const ds5=T('Quando os clones desaparecem','desaparecem',0),ds5t=STAGO(ds5,6,.1,.85);sfx(ds5+.3,'mem_flow',.9);sfx(ds5+1.7,'mem_arrive',.9);
const PS6=[TBL[0],TBL[1],TBL[2],[-2.6,-1.8],[0,-.45],[.4,-2.6]];
shot('sal',St('Quando os clones desaparecem',PI('Você quer desenvolver projetos')),(t,u)=>{cam([[ds5-.6,.05,0,10],[ds5+2.5,.12,0,30]]);put('CIB',-1.65,0,-3.0,{m:GT>ds5+1.7?'wow':'focus',sq:SQ(ds5+1.7,.8)});const h=headP('CIB');
 [[...TBL[0],1],[...TBL[1],1],[...TBL[2],1],[-2.6,-1.8,0],[.8,-2.6,0]].forEach(([x,z,s],i)=>{CLN('K'+i,x,0,z,null,ds5t[i],s?{...ACT.type(GT,i),...SEAT}:{m:'happy'},i);if(GT>ds5t[i]){const p=P3(x,s?.6:0,z);MEM(p[0],p[1]-120*p[2],h[0],h[1]+40,ds5t[i]+.05,1.3,CHS.CIB.sp[2]*1.4,[['film'],['film'],['code'],['code'],['ai']][i],i+40)}})},'dip');
const an5=St('Agora consegue analisar');
shot('salQ',an5,(t,u)=>{camF(900,560,.12);put('CIB',-2.0,0,-2.9,{...ACT.think(GT),m:'cool'});const N=[[0,0,'IDEIA'],[-250,-150,'vídeo'],[250,-150,'código'],[-250,150,'IA'],[250,150,'conteúdo']];
 ui(`<g transform="translate(1290 520)">`+PANEL(0,0,760,520,fade(an5))+N.slice(1).map(([x,y],i)=>`<path d="M0 0L${x} ${y}" stroke="#9ff6ff" stroke-width="6" stroke-dasharray="${R2(400*cl((GT-an5-.3-i*.2)/.5))} 400"/>`).join('')+N.map(([x,y,l],i)=>`<g transform="translate(${x} ${y}) scale(${R2(ob(GT,an5+i*.2,.4),3)})"><circle r="${i?70:90}" fill="${i?'#24305e':'#ffd23f'}" stroke="${INK}" stroke-width="6"/>`+TXT(l,0,10,i?28:34,i?'#fff':INK,{nost:1})+'</g>').join('')+'</g>')},'wl',{ax:560});
// o que os clones NAO fazem
mus(St('Mas existe uma coisa que você aprende'),'pausa');
const di=T('Os clones não criam dinheiro','dinheiro',0),su=T('Eles não garantem sucesso','sucesso',0),au5=T('E também não fazem um projeto','automaticamente',0);[di,su,au5].forEach(t=>sfx(t+.35,'buzz',.8));
shot('sal',St('Mas existe uma coisa que você aprende'),(t,u)=>{cam([[St('Mas existe uma coisa que você aprende'),.05,0,10],[E('E também não fazem um projeto'),.1,0,20]]);
 put('CIB',0,0,-.9,{m:'think'});put('K0',-1.6,0,-1.5,{m:GT>di+.35?'blank':'grin',aR:GT>di+.35?-60:undefined,aL:GT>di+.35?60:undefined,tilt:GT>di+.35?6:0});put('K1',1.6,0,-1.5,{m:GT>su+.35?'blank':'grin',aR:-60,aL:60,tilt:-6});
 const IT=[[di,'$$$','DINHEIRO DO NADA','#5bd17a',-560],[su,'🏆','SUCESSO GARANTIDO','#ffd23f',0],[au5,'▶','PROJETO AUTOMÁTICO','#9ff6ff',560]];
 IT.forEach(([t0,ic,l,c,dx],i)=>{if(GT<t0-.4)return;const k=ob(GT,t0-.4,.4);ui(`<g transform="translate(${960+dx} 880) scale(${R2(k*.92,3)})">`+PANEL(0,0,400,240,1)+TXT(ic=='🏆'?'★':ic,0,0,90,c)+TXT(l,0,80,30,'#fff')+'</g>'+XMARK(960+dx,880,.85,t0+.35))});
 if(GT>di-.4&&GT<su){for(let i=0;i<10;i++){const y=((GT-di)*400+i*130)%700;ui(TXT('$',200+i*160,y,50,'#5bd17a',{op:.7*(1-y/700)}))}}},'dip');
const ov5=St('O que eles oferecem'),m1=T('Mais tempo de aprendizado','tempo',0),m2=T('mais experiências e mais','experiências',0),m3=T('mais experiências e mais','possibilidades',0);[m1,m2,m3].forEach(t=>sfx(t,'ding',.8));
shot('salE',ov5,(t,u)=>{cam([[ov5,.0,0,0],[E('mais experiências e mais')+.3,.08,0,0]]);FX.dark=.35;FX.dof=4;FX.ax=560;put('CIB',0,0,-.9,{m:'hope'});ui(BIG('ALGO MAIS VALIOSO',1390,150,70,OR,ov5+.3,E('mais experiências e mais')+.4));
 [[m1,'MAIS TEMPO DE APRENDIZADO','book',0],[m2,'MAIS EXPERIÊNCIAS','heart',1],[m3,'MAIS CHANCES DE UMA BOA IDEIA','idea',2]].forEach(([t0,l,ic,j])=>{const k=ob(GT,t0,.4);if(k>0)ui(`<g transform="translate(1390 ${340+j*250}) scale(${R2(k*.86,3)})">`+PANEL(0,0,500,250,1)+TXT('+',-180,-30,90,'#9dffb0')+`<g transform="translate(20 -30)">${IC[ic](1.8)}</g>`+TXT(l,0,80,28,'#fff')+'</g>')})},'dip',{lit:'salE'});
const av5=St('E, pela primeira vez');
shot('salE',av5,(t,u)=>{FX.ax=640;cam([[av5,.1,0,20],[E('sem abandonar completamente nenhuma')+.4,.2,-40,40]]);BEAM(260,180,.85,.3,1600,'255,190,120',.22);DUST(600,450,600,50,'255,210,160');put('CIB',-.5,0,-1.2,{m:'calm',...ACT.drink(GT)});
 const k=cl((GT-av5-.5)/5);['Vídeo','Programação','IA','Conteúdo'].forEach((s,i)=>ui(BAR(1180,300+i*110,560,.25+.4*ez(k)+.05*i,s,['#ff9ec0','#9dffb0','#c9b8ff','#ffd23f'][i],fade(av5+.3+i*.15))))},'dip');

// ===================== DIA 6 =====================
const d6=DAYC(6);mus(d6.t0,'idioma');sfx(d6.t0,'day_whoosh',1);
shot(null,d6.t0,(t,u)=>{const k=eio((GT-d6.t0)/3.6);orbit(lp(-.4,.2,k),8,lp(1.6,2.4,k),[0,lp(2,4,k),0],.62);ROOFSET(lp(.25,.8,k),{saz:-.1,sel:lp(-.04,.25,k)});d6.draw()},'dip',{lit:'terE'});
const q6=St('No sexto dia'),id6=St('Aprender um idioma');sfx(id6,'shine',.7);
// 'Aprender um idioma' aparece duas vezes (subtitulo do Dia 6 e depois na fala): os baloes entram na segunda
const i6=St('Aprender um idioma',PI('No sexto dia')),i6e=E('Aprender um idioma',PI('No sexto dia'));
shot('qto',q6,(t,u)=>{camKA('CIB',[[q6,.08,0,3],[i6,.16,0,2.6]]);put('CIB',.9,0,-.6,{m:'think',...ACT.think(GT)})},'dip');
// baloes na tela (fora do zoom), dos dois lados do rosto, sem sair do quadro
shot('qto',i6,(t,u)=>{camKA('CIB',[[i6,.22,0,2],[i6e+1.2,.26,0,2]]);put('CIB',.9,0,-.6,{m:'awe',...ACT.read(GT,1)});
 const h=SC(eyeP('CIB')),cy=Math.max(h[1],260);[['Hello!',-430,-70],['Hola!',430,-40],['Bonjour!',-470,120],['Ciao!',450,150],['Hallo!',-400,300]].forEach(([w,dx,dy],i)=>{
  const x=Math.min(Math.max(h[0]+dx,190),W-190),y=Math.min(Math.max(cy+dy+14*sn(GT*2.2+i*1.7),70),1010);
  ui(`<g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(1.35*ob(GT,i6+.15+i*.14,.4),3)})">`+PANEL(0,0,200,76,1,'#fff')+TXT(w,0,12,34,INK,{nost:1})+'</g>')})},'zoom');
const v6=[T('Você cria clones para estudar vocabulário','vocabulário',0),T('gramática, pronúncia','gramática',0),T('gramática, pronúncia','pronúncia',0),T('gramática, pronúncia','compreensão',0)];v6.forEach((t,i)=>PIN(t,.9,(i-1.5)*.4));
const L6=[['VOCABULÁRIO','#9ff6ff','vocab'],['GRAMÁTICA','#ffd23f','gram'],['PRONÚNCIA','#ff9ec0','pron'],['COMPREENSÃO','#9dffb0','eng']];
shot('sal',St('Você cria clones para estudar vocabulário'),(t,u)=>{cam([[St('Você cria clones para estudar vocabulário'),.08,0,20],[E('gramática, pronúncia'),.12,0,30]]);put('CIB',0,0,-2.3,{m:'focus',...ACT.seal(GT,0,1,.6)});
 POS4.forEach(([x,z],i)=>{CLN('K'+i,x,0,z,v6[i],null,{m:'happy',aR:-120+10*sn(GT*8+i)},i);if(GT>v6[i]+.1){const hh=headP('K'+i);fw(TAGW(hh[0],hh[1]-50,L6[i][0],L6[i][1],v6[i]+.15,1,.85))}})},'wr');
const f1=St('Um pratica frases'),f2=T('outro acompanha vídeos','outro',0),f3=St('um terceiro tenta traduzir'),f4=St('e outro revisa tudo');
shot('qtoE',f1,(t,u)=>{camK('K0',.25,2);put('K0',1.35,0,-1.3,{m:'talk',talk:.9,gest:1});const h=headP('K0');fw(`<g transform="translate(${R2(h[0]+260)} ${R2(h[1]-20)})">`+PANEL(0,0,380,90,1,'#fff')+TXT('How are you?',0,14,42,INK,{nost:1,sc:pop(GT,f1+.3)})+'</g>');ui(MIRRORUI(.9))},'wr');
shot('salT',f2,(t,u)=>{camK('K1',.32,1.3);seat('K1',0,{...ACT.listen(GT,1),m:'focus'});if(GT>f2+.6)INS(WINBAR('Vídeo em inglês — legendas','#c0392b')+`<rect y="56" width="1400" height="804" fill="#111"/><circle cx="700" cy="380" r="${R2(160+10*sn(GT*2))}" fill="#3d6ad6"/>`+SIL(700,640,1,'#ffb347')+`<rect x="300" y="700" width="800" height="80" rx="10" fill="rgba(0,0,0,.7)"/>`+TXT('"Practice makes perfect."',700,755,42,'#fff',{nost:1}),ez((GT-f2-.6)/.3))},'wr');
shot('salT',f3,(t,u)=>{camK('K2',.32,1.3);seat('K2',2,ACT.write(GT,2));const h=headP('K2');fw(`<g transform="translate(${R2(h[0]-300)} ${R2(h[1]-20)})">`+PANEL(0,0,420,130,1,'#fffdf4')+TXT('the house → a casa',0,10,36,'#2a3a8a',{nost:1,sc:pop(GT,f3+.4)})+'</g>')},'wr');
shot('salS',f4,(t,u)=>{camF(960,560,.12);const w=['apple','learn','world','friend'][Math.floor(((GT-f4)*1.2)%4)];put('K3',.2,.05,-2.6,{...ACT.card(GT,3,w),sit:30});ui(TAG(960,980,'REVISÃO','#9dffb0',f4+.2))},'wr');
const vh=St('Durante várias horas',PI('No sexto dia'));sfx(vh,'timelapse',.8);
shot('sal',vh,(t,u)=>{cam([[vh,.0,0,0],[E('diferentes partes do aprendizado')+.4,.06,0,0]]);FX.alt=eio(u);put('K0',-2.6,0,-1.6,{m:'talk',talk:.8});seat('K1',0,ACT.listen(GT,1));seat('K2',2,ACT.write(GT,2));put('K3',.9,.05,-2.75,{...ACT.card(GT,3,'word'),sit:30});
 ui(CLOCKF(1720,180,80,lp(9,16,eio(u)),1))},'dip',{alt:'salE'});
const ds6=T('Quando os clones desaparecem','desaparecem',0,0);const ds6b=PWD[PI('Quando os clones desaparecem',PI('Durante várias horas',PI('No sexto dia')))];const d6t0=ds6b[ds6b.length-1][1],d6tt=STAGO(d6t0,4,.12,.9);sfx(d6t0+.3,'mem_flow',.9);sfx(d6t0+1.6,'mem_arrive',.9);
shot('salE',St('Quando os clones desaparecem',PI('Durante várias horas',PI('No sexto dia'))),(t,u)=>{cam([[d6t0-.6,.05,0,10],[d6t0+2.5,.12,0,30]]);put('CIB',0,0,-.9,{m:GT>d6t0+1.6?'wow':'focus',sq:SQ(d6t0+1.6,.8)});const h=headP('CIB');
 POS4.forEach(([x,z],i)=>{CLN('K'+i,x,0,z,null,d6tt[i],{m:'happy'},i);if(GT>d6tt[i]){const p=P3(x,0,z);MEM(p[0],p[1]-150*p[2],h[0],h[1]+40,d6tt[i]+.05,1.2,CHS.CIB.sp[2]*1.4,[['vocab'],['gram'],['pron'],['eng']][i],i+60)}})},'dip');
// vocabulario aumenta: palavras desconhecidas ficam claras
const vb=St('Seu vocabulário aumenta'),rc=T('Você começa a reconhecer palavras','reconhecer',0);sfx(vb+.3,'counter',.8);
const SCR=(w,k,seed)=>{const ch='#@%&?*';return w.split('').map((c,i)=>k*w.length*1.4>i+rnd(i,seed)*w.length*.4?c:ch[Math.floor(rnd(i+Math.floor(GT*12),seed)*6)]).join('')};
shot('qto',vb,(t,u)=>{FX.ax=520;camKA('CIB',[[vb,.12,0,3],[E('e consegue compreender algumas frases'),.2,0,2.5]]);put('CIB',.9,0,-.6,{...ACT.read(GT,1),m:GT>rc+1?'awe':'read'});
 const n=Math.round(lp(120,480,ez((GT-vb)/2)));ui(`<g transform="translate(1620 160)">`+PANEL(0,0,460,140,fade(vb))+TXT('VOCABULÁRIO',0,-14,30,'#9ff6ff',{fw:800,op:fade(vb)})+TXT(String(n),0,48,64,'#fff',{op:fade(vb)})+'</g>');
 ['because','although','meanwhile','knowledge','however','through'].forEach((w,i)=>{const t0=rc+i*.5;if(GT<t0)return;const k=cl((GT-t0-.3)/1.2),x=1010+(i%3)*295,y=420+Math.floor(i/3)*130+10*sn(GT+i);ui(`<g transform="translate(${x} ${y})">`+PANEL(0,0,270,80,cl((GT-t0)/.3),k>=1?'#fff':'#3a3a5a')+TXT(SCR(w,k,i+1),0,12,34,k>=1?INK:'#bbb',{nost:1})+'</g>')})},'dip');
// ainda precisa praticar
const pt6=St('Mas ainda precisa praticar');sfx(pt6+1,'uh',.6);
shot('qtoE',pt6,(t,u)=>{camK('CIB',.25,2);put('CIB',1.35,0,-1.3,{m:GT<pt6+1?'talk':'worry',talk:GT<pt6+1?.8:0,extra:GT>pt6+1?SWEAT(74,-290,1):''});const h=headP('CIB');
 fw(`<g transform="translate(${R2(h[0]+300)} ${R2(h[1]-30)})">`+PANEL(0,0,420,100,1,'#fff')+TXT(GT<pt6+1?'I... uh...':'Hmm...?',0,14,44,INK,{nost:1})+'</g>');ui(MIRRORUI(.9));
 if(GT>St('porque aprender um idioma'))ui(BIG('MEMORIZAR ≠ CONVERSAR',960,980,64,'#fff',St('porque aprender um idioma')+.5,E('porque aprender um idioma')+.4))},'wl');
const cv=St('Você precisa desenvolver sua própria');sfx(cv+.4,'call',.7);
shot('qtoM',cv,(t,u)=>{FX.ax=700;camK('CIB',.22,2);put('CIB',-1.9,0,-1.75,{...SEAT,m:'talk',talk:.6+.4*vox(GT),gest:1});
 ui(`<g transform="translate(1500 330)">`+PANEL(0,0,560,380,fade(cv+.3),'#1b2240')+`<g transform="translate(0 175) scale(.62)">${RIG.charSVG('AMG',{pose:RIG.PO.stand(GT,3),yaw:0,face:{e:'n',m:GT%3<1.5?'t':'s',talk:.5*ab(sn(GT*11))}})}</g>`+'</g>');
 const L=[['How was your day?',0],['It was great, thanks!',1],['What did you learn?',0]];L.forEach(([s,me],i)=>{const t0=cv+.8+i*1.6;if(GT>t0)ui(`<g transform="translate(${me?720:1500} ${600+i*0}) translate(0 ${i*110})">`+PANEL(0,0,s.length*22+60,84,cl((GT-t0)/.3),me?'#3d6ad6':'#fff')+TXT(s,0,12,34,me?'#fff':INK,{nost:1})+'</g>')})},'wr');
// estudos separados -> em paralelo
const sp6=St('Mesmo assim, o progresso seria'),par=T('agora poderia ser trabalhado','paralela',0);sfx(par,'whoosh',.8);
shot('sal',sp6,(t,u)=>{FX.dof=6;FX.dark=.5;const k=ez((GT-par+.8)/1);ui(PANEL(960,540,1400,640,fade(sp6)));const C4=['#9ff6ff','#ffd23f','#ff9ec0','#9dffb0'],L4b=['vocabulário','gramática','pronúncia','compreensão'];
 ui(TXT(k<.5?'SESSÕES SEPARADAS':'EM PARALELO',960,300,52,OR,{op:fade(sp6)}));
 L4b.forEach((l,i)=>{const x=lp(360+i*300,360,k),y=lp(520,400+i*90,k),w=lp(280,1200,k)*cl((GT-sp6-.3-i*.2)/.4);ui(`<rect x="${R2(x)}" y="${R2(y)}" width="${R2(Math.max(0,k<.5?280*cl((GT-sp6-.3-i*.4)/.5):1200))}" height="70" rx="14" fill="${C4[i]}" stroke="${INK}" stroke-width="6"/>`+TXT(l,x+20,y+48,32,INK,{anchor:'start',nost:1,op:cl((GT-sp6-.3-i*.4)/.5)}))});
 ui(`<path d="M360 790H1560" stroke="#fff" stroke-width="6"/>`+TXT('tempo →',1560,840,30,'#cfe0ff',{anchor:'end',fw:800}))},'dip');
const hb=St('E você percebe que esse poder'),vi=T('Ele pode ajudar você a desenvolver','vida',0);sfx(vi,'shine',.9);
shot('qtoE',hb,(t,u)=>{camKA('CIB',[[hb,.1,0,3],[E('Ele pode ajudar você a desenvolver')+.4,.32,0,1.5]]);BEAM(200,120,.9,.3,1500,'255,236,190',.18);put('CIB',1.35,0,-1.3,{m:GT>vi?'hope':'calm',look:[-6,-4]});const h=headP('CIB');
 if(GT>St('Ele pode ajudar você a desenvolver'))['book','code','lang','film','idea','chart'].forEach((ic,i)=>{const a=i/6*6.283+GT*.6,t0=St('Ele pode ajudar você a desenvolver')+i*.15;fw(`<g transform="translate(${R2(h[0]+cs(a)*260)} ${R2(h[1]+sn(a)*110)}) scale(${R2(ob(GT,t0,.4),3)})"><circle r="44" fill="#24305e" stroke="#ffd23f" stroke-width="5"/>${IC[ic](1)}</g>`)})},'dip');
