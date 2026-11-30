// =====================================================================
//  PLANOS 3/4 — DIA 7, DIA 8, DIA 9
// =====================================================================
const PAPERS=(n=14,seed=1)=>{let s='';for(let i=0;i<n;i++){const x=rnd(i,seed+1.1)*1920,y=760+rnd(i,seed+2.3)*300,r=rnd(i,seed+3.7)*60-30;s+=`<g transform="translate(${R2(x)} ${R2(y)}) rotate(${R2(r)})"><rect x="-46" y="-30" width="92" height="60" fill="#fbf7ee" stroke="${INK}" stroke-width="4"/><path d="M-34-12H34M-34 0H24M-34 12H30" stroke="#9aa4c8" stroke-width="4"/></g>`}return s};
// ===================== DIA 7 =====================
const d7=DAYC(7);mus(d7.t0,'cansaco');sfx(d7.t0,'day_whoosh',.8);sfx(d7.t0+.5,'clock_slow',.6);
shot('casaE',d7.t0,(t,u)=>{CASA(.55,.02,d7.t0,St('No sétimo dia')+.3,{alt:1,altk:hr=>cl((.5-hr)/.4)});cam([[d7.t0,.12,0,20],[St('No sétimo dia'),.05,0,0]]);d7.draw()},'dip',{alt:'casaN',lit:'casa'});
const s7=St('No sétimo dia');
shot('salN',s7,(t,u)=>{cam([[s7,.06,0,10],[E('No sétimo dia'),.16,0,40]]);FX.vig=.62;ui(PAPERS(16,7));
 put('CIB',0,0,-.45,{...SEAT,m:'tired',pose:{...RIG.PO.sit(GT,1),lean:22,shf:[30,30],el:[100,100],ain:[30,30],hnod:24,tilt:-8}})},'dip');
const cz=T('Depois de usar clones durante','cansado',0),cc=T('Depois de usar clones durante','concentração',0),lp7=T('e a quantidade de lembranças','pesar',0);sfx(cz,'yawn',.8);sfx(lp7,'weight',.9);
shot('salNT',St('Depois de usar clones durante'),(t,u)=>{FX.vig=.62;const ph=GT<cc?0:GT<St('e a quantidade de lembranças')?1:2;
 if(ph==0){camK('CIB',.35,1.2);seat('CIB',1,{m:GT>cz?'tired':'sleepy',pose:{...RIG.PO.sit(GT,1),shf:[8,60],el:[14,120],ain:[0,30],hnod:8},mry:GT>cz&&GT<cz+1.4?12:undefined})}
 else if(ph==1){camK('CIB',.3,1.6);seat('CIB',1,{...ACT.read(GT,1),...SEAT,m:'tired'});FX.dof=6*cl((GT-cc)/1.5);const h=headP('CIB');fw(THOUGHTK('CIB',CHS.CIB.sp[2]*1.4,'q',cc+.3))}
 else{const k=cl((GT-St('e a quantidade de lembranças'))/3);camK('CIB',.16,-2.0);FX.noauto=1;/* abre para a pilha de lembrancas caber no quadro */seat('CIB',1,{m:'strain',pose:{...RIG.PO.sit(GT,1),lean:10+14*k,hnod:12*k},sy:1-.06*k,sweat:1});const h=headP('CIB');
  for(let i=0;i<6;i++){const kk=ob(GT,St('e a quantidade de lembranças')+.25+i*.35,.3);if(kk>0)fw(`<g transform="translate(${R2(h[0]+(i%2?-30:30)*CHS.CIB.sp[2]*1.4)} ${R2(h[1]-(14+i*27)*CHS.CIB.sp[2]*1.2*kk)}) scale(${R2(CHS.CIB.sp[2]*1.0,3)}) rotate(${(i%2?-6:5)})"><rect x="-46" y="-26" width="92" height="52" rx="6" fill="#24305e" stroke="#9ff6ff" stroke-width="4"/>${IC[['math','code','lang','film','org','ai'][i]](.65)}</g>`)}}},'dip',{lit:'salN'});
// 50 clones? existe um limite
const c50=T('Você percebe que não pode simplesmente','50',0),lim=St('Existe um limite');sfx(c50,'poof_multi',1);for(let i=0;i<20;i++)sfx(c50+.05+i*.04,'poof_in',.3,(rnd(i,2)-.5)*1.4);sfx(lim,'alarm_low',1);sfx(lim+.1,'record_scratch',.7);
const POS50=[];for(let i=0;i<36;i++)POS50.push([-3.6+(i%9)*.9+(Math.floor(i/9)%2)*.45,-1.0-Math.floor(i/9)*.6]);
shot('sal',St('Você percebe que não pode simplesmente'),(t,u)=>{const on=GT>c50;cam([[St('Você percebe que não pode simplesmente'),.06,0,10],[lim,.12,0,20]]);
 if(on&&GT<lim){POS50.forEach(([x,z],i)=>CLN('K'+i,x,0,z,c50+.05+(i%20)*.04,null,{m:['wow','grin','blank','happy'][i%4],rot:4*sn(GT*6+i),aR:i%3?undefined:-120},i));FX.shake=3}
 else put('CIB',0,0,-1.1,{m:on?'shock':'think',...(on?{}:ACT.think(GT))});
 ui(CHAKRA(80,90,on?Math.max(0,1-(GT-c50)*1.5):1)+(on&&GT<lim?TXT(`CLONES: ${Math.min(50,Math.round((GT-c50)*80))}`,1660,130,54,'#fff'):''));
 if(GT>lim){FX.flash=1-cl((GT-lim)/.4);FX.flcol='255,60,80';ui(BIG('EXISTE UM LIMITE',960,540,110,RD,lim,E('Existe um limite')+.5))}},'dip');
// chakra dividido em partes iguais
const pc7=St('Cada cópia utiliza parte do seu chakra');sfx(pc7+.4,'split',.7);
const PIE=(cx,cy,R,n,a=1)=>{let s=`<g opacity="${R2(a,2)}"><circle cx="${cx}" cy="${cy}" r="${R}" fill="#3fb6ff" stroke="${INK}" stroke-width="8"/>`;for(let i=0;i<n;i++){const q=i/n*6.283-1.571;s+=`<line x1="${cx}" y1="${cy}" x2="${R2(cx+cs(q)*R)}" y2="${R2(cy+sn(q)*R)}" stroke="#0b1240" stroke-width="7"/>`}return s+TXT(n==1?'100%':`1/${n} cada`,cx,cy+R+70,44,'#fff')+'</g>'};
shot(null,pc7,(t,u)=>{MINDSET({c0:'#14306a'});const n=[1,2,4,8,16][Math.min(4,Math.floor((GT-pc7-.3)/1.6))]||1;ui(PIE(700,480,230,n));
 ui(TXT('MAIS CLONES',1350,360,54,'#fff')+TXT('=',1350,450,70,'#9ff6ff')+TXT('MENOS CHAKRA PARA CADA UM',1350,540,40,'#ffb347')+TXT('E MAIS ESFORÇO PARA CONTROLAR',1350,610,40,'#ffb347',{op:fade(T('maior é o esforço necessário para controlar','esforço',0))}));
 const k=Math.min(n,8);for(let i=0;i<k;i++)PX('K'+i,1080+(i%4)*150,1040-Math.floor(i/4)*90,.6,{m:n>4?'tired':'happy',zz:i})},'dip',{lit:'mind'});
// muitas informacoes: dificil de organizar
const rt7=St('Além disso, todas as experiências');sfx(rt7+.2,'mem_flood',.8);
shot(null,rt7,(t,u)=>{MINDSET({c0:'#3a1f6a',k:1.5});PX('CIB',960,1020,1.25,{m:GT>St('Isso significa que uma grande')?'strain':'wow',sweat:GT>St('Isso significa que uma grande')?1:0});
 for(let i=0;i<22;i++){const k=cl((GT-rt7-i*.18)/1.4);if(k<=0)continue;const x=lp(rnd(i,3.3)*1920,960+(rnd(i,5.1)-.5)*700,eio(k)),y=lp(-80,250+rnd(i,7.7)*420,eio(k));ui(`<g transform="translate(${R2(x)} ${R2(y)}) rotate(${R2((rnd(i,9.1)-.5)*50)})"><rect x="-56" y="-34" width="112" height="68" rx="6" fill="#24305e" stroke="#9ff6ff" stroke-width="4"/>${IC[['math','code','lang','film','org','ai','book','chart'][i%8]](.75)}</g>`)}
 if(GT>St('Isso significa que uma grande'))ui(BIG('DIFÍCIL DE ORGANIZAR',960,140,80,'#ffb347',St('Isso significa que uma grande')+.4,E('Isso significa que uma grande')+.3))},'dip',{lit:'mind'});
// o segredo: so os necessarios
const nec=T('está em criar apenas os necessários','necessários',0);sfx(nec,'ding',.9);
shot('sal',St('Você começa a entender que o verdadeiro'),(t,u)=>{cam([[St('Você começa a entender que o verdadeiro'),.04,0,10],[E('está em criar apenas os necessários'),.1,0,20]]);const k=cl((GT-nec+.2)/.6);
 POS12.forEach(([x,z],i)=>{const keep=i==1||i==2;if(!keep&&k>=1)return;put('K'+i,x,0,z,{m:keep?'happy':'blank',op:keep?1:1-k,...(keep?ACT.read(GT,i):{})})});put('CIB',0,0,-.9,{m:GT>nec?'happy':'think',...(GT>nec?{}:ACT.think(GT))});
 if(GT>nec)ui(BIG('APENAS OS NECESSÁRIOS',960,160,86,GR,nec,E('está em criar apenas os necessários')+.4))},'dip');
const esg=T('pode acabar deixando você completamente esgotado','esgotado',0);sfx(esg+.4,'flop',.9);sfx(esg+.85,'lights_off',.7);
shot('qtoN',St('Porque, se exagerar, o poder'),(t,u)=>{cam([[St('Porque, se exagerar, o poder'),.06,0,10],[esg+1,.22,250,60]]);FX.vig=.6;FX.black=cl((GT-esg-1.2)/1.2)*.85;
 const t0e=St('Porque, se exagerar, o poder')+.3,ke=eio((GT-t0e)/(esg-.15-t0e));
 if(GT<esg)put('CIB',lp(0,2.3,ke),0,lp(-.5,-1.5,ke),{...((GT<550.4||GT>551.2)&&GT<esg-.15?walk(GT,5):{yaw:GT<552?38:0,look:[-3,1]}),flip:1,m:'tired',sweat:1,pose:AP(ST0(GT,0),{lean:6,hnod:-2})});
 else{const p=P3(3.3,.6,-2.3),kf=ez((GT-esg)/.4);put('CIB',lp(2.3,3.0,kf),lp(0,.62,kf)+.22*Math.sin(Math.PI*kf),lp(-1.5,-2.2,kf),{m:'closed',pose:{...RIG.PO.stand(GT,1),lean:lp(8,80,kf),shf:[lp(10,150,kf),lp(10,150,kf)],el:[10,10]},rot:-70*kf,dy:-20*kf,sq:SQ(esg+.4,1.2)});const h=headP('CIB');fw(THOUGHTK('CIB',CHS.CIB.sp[2]*1.3,'zzz',esg+.6))}},'dip',{lit:'qtoN'});

// ===================== DIA 8 =====================
const d8=DAYC(8);mus(d8.t0,'estrategia');sfx(d8.t0,'day_whoosh',1);sfx(d8.t0+.3,'clock_fast',.7);
shot('sal',d8.t0,(t,u)=>{cam([[d8.t0,.12,0,20],[St('No oitavo dia'),.04,0,0]]);const k=eio((GT-d8.t0)/3.5);d8.draw();ui(CLOCKF(1700,190,80,lp(20,32,k),fade(d8.t0)*fadeO(St('No oitavo dia'))));FX.alt=1-k},'dip',{alt:'salN'});
const s8=St('No oitavo dia'),es8=T('você decide testar uma estratégia','estratégia',0);sfx(es8,'marker',.8);
const GROUPS=k=>`<g transform="translate(1290 520)">`+PANEL(0,0,760,480,1)+[[-230,'#ffd23f','ESTUDO'],[0,'#9dffb0','PROJETOS'],[230,'#9ff6ff','ROTINA']].map(([x,c,l],i)=>{const kk=cl(k*3-i);return`<g opacity="${R2(kk,2)}"><circle cx="${x}" cy="-30" r="${R2(90*kk)}" fill="none" stroke="${c}" stroke-width="10" stroke-dasharray="${R2(570*kk)} 600"/>`+TXT('2',x,0,80,c)+TXT(l,x,120,32,'#fff')+'</g>'}).join('')+'</g>';
shot('salQ',s8,(t,u)=>{camF(900,560,.12);put('CIB',-2.0,0,-2.9,ACT.board(GT));ui(GROUPS(cl((GT-es8)/2)))},'dip',{ax:560});
const gp=T('você organiza pequenos grupos','grupos',0),gpt=[gp-.4,gp-.25,gp+.35,gp+.5,gp+1.1,gp+1.25];gpt.forEach((t,i)=>PIN(t,.8,(i-2.5)*.3));sfx(St('Em vez de criar muitos clones'),'whoosh',.5);
const G8=[[TBL[0],1],[TBL[1],1],[[-2.6,-1.8],0],[[-1.65,-3.0],0],[TBL[2],1],[[.9,-2.75],2]];
shot('sal',St('Em vez de criar muitos clones'),(t,u)=>{cam([[St('Em vez de criar muitos clones'),.06,0,20],[E('você organiza pequenos grupos'),.1,0,30]]);
 if(GT<gp-.5){ui(`<g transform="translate(960 300)">`+PANEL(0,0,520,260,1)+[...Array(24).keys()].map(i=>SIL(-200+(i%8)*57,60-Math.floor(i/8)*55,.22,'#9ff6ff',.8,0)).join('')+'</g>'+XMARK(960,300,1,St('Em vez de criar muitos clones')+.9))}
 G8.forEach(([[x,z],s],i)=>CLN('K'+i,x,0,z,gpt[i],null,s==1?{...ACT.type(GT,i),...SEAT}:s==2?{...ACT.tablet(GT,i),sit:1,y:.05}:{m:'happy',...ACT.board(GT,i)},i))},'dip',{wide:1});
const al=T('Alguns estudam','estudam',0),ot=T('outros trabalham em projetos','projetos',0),ar=T('e alguns ajudam a planejar','rotina',0);
shot('sal',St('Alguns estudam'),(t,u)=>{const fo=GT<ot?[-1.25,-.45]:GT<ar?[1.25,-.45]:[-1.65,-3.0];cam([[St('Alguns estudam'),.1,0,20]]);
 seat('K0',0,ACT.write(GT,0));seat('K1',1,ACT.read(GT,1));seat('K4',2,ACT.type(GT,4));put('K5',.9,.05,-2.75,{...ACT.tablet(GT,5,'#1e2233'),sit:1});put('K2',-2.6,0,-1.8,{...ACT.clip(GT,2)});put('K3',-1.65,0,-3.0,ACT.board(GT,3));
 [['ESTUDO','#ffd23f',al,['K0','K1']],['PROJETOS','#9dffb0',ot,['K4','K5']],['ROTINA','#9ff6ff',ar,['K2','K3']]].forEach(([l,c,t0,ks])=>ks.forEach(k=>{const h=headP(k);fw(TAGW(h[0],h[1]-40,l,c,t0,1,.7))}))},'dip');
// acompanha tudo em casa, sem revelar o segredo
const cs8=St('Como todos estão em casa'),sg8=T('sem correr o risco de revelar','segredo',0);sfx(cs8+.2,'curtain',.8);sfx(sg8,'lock',.8);
shot('sal',cs8,(t,u)=>{const k=eio((GT-cs8)/6.2),x=lp(-2.4,1.4,k);cam([[cs8,.28,600,20],[cs8+6.5,.28,-600,20]]);const pn=FX.cpn;
 seat('K0',0,ACT.write(GT,0));seat('K1',1,ACT.read(GT,1));seat('K4',2,ACT.type(GT,4));put('K5',.9,.05,-2.75,{...ACT.tablet(GT,5,'#1e2233'),sit:1});put('K2',-2.6,0,-1.8,ACT.clip(GT,2));put('K3',-1.65,0,-3.0,ACT.board(GT,3));
 const wk=GT-cs8<6.2&&(GT-cs8)%2.2<1.6;put('CIB',x,0,-1.9,wk?{...walk(GT,8),flip:1,m:'happy'}:{m:'happy',yaw:-30,look:[-6,0]});const C0=CHS.CIB.sp;if(C0)FX.cpn=[-(C0[0]-CX)*1.3,pn[1]];
 if(GT>sg8){const tw=(twidth('SEGREDO GUARDADO',28)+40)*1.54;ui(TAG(1870-tw/2,140,'SEGREDO GUARDADO','#ffd23f',sg8,1,1.1)+`<g transform="translate(${R2(1870-tw-46)} 140) scale(${R2(pop(GT,sg8),3)})"><rect x="-22" y="-8" width="44" height="34" rx="6" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><path d="M-13-8V-20Q0-36 13-20V-8" fill="none" stroke="${INK}" stroke-width="6"/></g>`)}},'wl');
// desfaz: lembrancas de atividades diferentes
const dz8=T('Mas, ao desfazê-los','desfazê',.2),dz8t=STAGO(dz8,6,.11,.85);SEALS(dz8-.45,.8);sfx(dz8+.3,'mem_flow',.9);sfx(dz8+1.8,'mem_arrive',.9);sfx(T('acontece algo inesperado','inesperado',0),'sting_small',.6);
shot('sal',St('Mas, ao desfazê-los'),(t,u)=>{cam([[St('Mas, ao desfazê-los'),.06,0,20],[E('Você começa a receber lembranças de diferentes'),.16,0,40]]);
 put('CIB',0,0,-1.35,{...(GT<dz8+.2?ACT.seal(GT,0,ez((GT-dz8+.5)/.25),1):{m:GT>dz8+1.8?'wow':'focus'}),sq:SQ(dz8+1.8,.8)});const h=headP('CIB');
 const L=[[TBL[0],1,'#ffd23f'],[TBL[1],1,'#ffd23f'],[[-2.6,-1.8],0,'#9ff6ff'],[[-1.65,-3.0],0,'#9ff6ff'],[TBL[2],1,'#9dffb0'],[[.9,-2.75],2,'#9dffb0']];
 L.forEach(([[x,z],s,c],i)=>{CLN('K'+i,x,0,z,null,dz8t[i],s==1?{...ACT.type(GT,i),...SEAT}:s==2?{...ACT.tablet(GT,i),sit:1}:{m:'happy'},i);if(GT>dz8t[i]){const p=P3(x,s?.6:0,z);MEM(p[0],p[1]-150*p[2],h[0],h[1]+40,dz8t[i]+.05,1.3,CHS.CIB.sp[2]*1.4,[['math'],['book'],['org'],['plan'],['code'],['idea']][i],i+80,['255,220,120','255,220,120','160,240,255','160,240,255','150,255,170','150,255,170'][i])}})},'dip');
// a sensacao: horas resolvendo problemas, aulas, organizando, ideias
const sw8=[T('É como se tivesse passado horas','problemas',0),T('É como se tivesse passado horas','aulas',0),T('organizando objetos e desenvolvendo','organizando',0),T('organizando objetos e desenvolvendo','ideias',0)];sw8.forEach(t=>sfx(t,'film_flick',.7));
shot(null,St('A sensação é estranha'),(t,u)=>{MINDSET({c0:'#1b3f7a'});PX('CIB',300,1040,1.1,{m:'closed'});const k=sw8.filter(x=>GT>x).length;
 const L=[['math','RESOLVENDO PROBLEMAS'],['film','ASSISTINDO A AULAS'],['org','ORGANIZANDO OBJETOS'],['idea','DESENVOLVENDO IDEIAS']];
 L.forEach(([ic,l],i)=>{const t0=sw8[i];if(GT<t0-.1)return;const a=ob(GT,t0,.4),x=650+(i%2)*640,y=300+Math.floor(i/2)*400;ui(`<g transform="translate(${x} ${y}) scale(${R2(a,3)}) rotate(${i%2?3:-3})"><rect x="-260" y="-150" width="520" height="300" rx="12" fill="#f4efe6" stroke="${INK}" stroke-width="8"/><rect x="-236" y="-126" width="472" height="200" fill="#2e3566"/><g transform="translate(0 -26)">${IC[ic](2.6)}</g>`+TXT(l,0,118,32,INK,{nost:1})+'</g>')});
 if(GT<sw8[0]-.2)ui(BIG('UMA SENSAÇÃO ESTRANHA',1100,540,74,'#fff',St('A sensação é estranha')+.1,sw8[0]-.2))},'dip',{lit:'mind'});
const um8=T('Mas, agora, as experiências estão reunidas','única',0);sfx(um8,'merge',.9);
shot(null,St('Tudo aquilo aconteceu com versões'),(t,u)=>{MINDSET();const k=ez((GT-um8+.6)/1.2);PX('CIB',960,1000,1.4,{m:GT>um8?'awe':'calm'});
 for(let i=0;i<6;i++){const a=i/6*6.283+GT*.2,R=lp(520,0,k);if(k<.98)PX('K'+i,960+cs(a)*R,1000+sn(a)*R*.25,1.1,{m:'happy',op:1-k*.8,zz:2+sn(a)})}
 if(GT>um8)(FX.gls=FX.gls||[]).push([960,560,520,'160,230,255',.35*(1-cl((GT-um8-.4)/1))]);if(GT>um8)ui(BIG('UMA ÚNICA MENTE',960,170,90,'#9ff6ff',um8,E('Mas, agora, as experiências estão reunidas')+.4))},'dip',{lit:'mind'});
// descanso entre as sessoes, organizar
const ds8=T('Você percebe que precisa de momentos de descanso','descanso',0),or8=T('Ele apenas oferece mais experiências','organizar',0);sfx(ds8+.2,'sofa',.7);sfx(or8,'paper',.7);
shot('salES',St('Você percebe que precisa de momentos de descanso'),(t,u)=>{const ph=GT<St('Ele apenas oferece mais experiências');
 if(ph){camK('CIB',.12,2);put('CIB',.2,.05,-2.6,{m:'calm',sit:1,pose:{...RIG.PO.sit(GT,1),lean:-14,shf:[12,12],sab:[24,24],el:[40,40]}});BEAM(300,150,.9,.3,1400,'255,190,120',.2);const h=headP('CIB');if(GT>ds8)fw(THOUGHTK('CIB',CHS.CIB.sp[2]*1.2,'zzz',ds8+.3))}
 else{camK('CIB',.2,2);put('CIB',.2,.05,-2.6,{...ACT.clip(GT,0,cl((GT-or8+.5)/2)),pose:AP(ST0(GT,0),{shf:[22,22],sab:[8,8],el:[66,66],ain:[22,22],hnod:8}),sit:1});const oe=St('Ele apenas oferece mais experiências')+.5;ui(`<g transform="translate(1500 330)">`+PANEL(0,0,460,300,1,'#f4efe6')+['MATEMÁTICA','PROJETOS','ROTINA'].map((l,i)=>`<rect x="-180" y="${-110+i*80}" width="360" height="60" rx="10" fill="${['#ffd23f','#9dffb0','#9ff6ff'][i]}" stroke="${INK}" stroke-width="5" opacity="${R2(cl((GT-oe-i*.45)/.3),2)}"/>`+TXT(l,0,-70+i*80,30,INK,{nost:1,op:cl((GT-oe-i*.45)/.3)})).join('')+'</g>')}},'dip',{lit:'salE'});
// vantagem x problema (balanca)
const SCALE=(x,y,tilt,a=1)=>`<g transform="translate(${x} ${y})" opacity="${R2(a,2)}"><path d="M0 0V260M-90 260H90" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M0 0V260" stroke="#c9a24a" stroke-width="8"/><g transform="rotate(${R2(tilt)})"><path d="M-300 0H300" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="M-300 0H300" stroke="#c9a24a" stroke-width="8"/>${[-1,1].map(s=>`<g transform="translate(${s*280} 0) rotate(${R2(-tilt)})"><path d="M0 0L-80 120H80Z" fill="none" stroke="${INK}" stroke-width="5"/><path d="M-110 120H110Q100 170 0 170Q-100 170-110 120Z" fill="#e6c56a" stroke="${INK}" stroke-width="7"/>`+TXT(s<0?'VANTAGEM':'PROBLEMA',0,230,36,s<0?GR:RD)+(s>0?[...Array(Math.round(cl(-tilt/14)*6)).keys()].map(i=>`<rect x="${-80+i%3*55}" y="${86-Math.floor(i/3)*40}" width="50" height="34" rx="5" fill="#24305e" stroke="#9ff6ff" stroke-width="3"/>`).join(''):'')+'</g>').join('')}</g></g>`;
const sb8=T('você entende que uma mente sobrecarregada','sobrecarregada',0);sfx(sb8+.6,'weight',.9);
shot('salE',St('E, naquele momento, você entende'),(t,u)=>{FX.dof=6;FX.dark=.45;const k=ez((GT-sb8)/1.6);ui(SCALE(960,330,lp(10,-16,k)))},'dip');

// ===================== DIA 9 =====================
const d9=DAYC(9);mus(d9.t0,'equilibrio');sfx(d9.t0,'day_whoosh',1);sfx(d9.t0+.4,'birds',.8);
shot('qtoJ',d9.t0,(t,u)=>{cam([[d9.t0,.1,0,0],[St('No nono dia'),.18,-40,0]]);const k=eio((GT-d9.t0)/3.3);FX.flash=k>.6?(k-.6)*1.4:0;FX.flcol='255,236,200';d9.draw()},'dip',{lit:'qtoN'});
const s9=St('No nono dia'),eq9=T('uma maneira mais equilibrada','equilibrada',0);sfx(eq9,'ding',.7);
shot('qto',s9,(t,u)=>{cam([[s9,.06,0,10],[E('No nono dia'),.16,-80,40]]);BEAM(330,180,.75,.3,1400,'255,240,200',.2);DUST(500,300,500,40);put('CIB',1.0,0,-.6,GT<eq9?ACT.stretch(GT):{m:'calm'});
 if(GT>eq9){const p=headP('CIB');ui(SCALE(1500,300,4*sn(GT*1.5),fade(eq9)).replace('translate(1500 300)','translate(1500 300) scale(.6)'))}},'dip');
const ob9=T('você define um objetivo','objetivo',0);sfx(ob9,'pencil',.8);
shot('qtoM',St('Agora, antes de criar qualquer um'),(t,u)=>{FX.ax=640;camK('CIB',.2,2.5);put('CIB',-1.9,0,-1.75,{...ACT.write(GT,0),...SEAT});
 if(GT>ob9-.4)ui(`<g transform="translate(1450 330) rotate(4) scale(${R2(ob(GT,ob9-.4,.4),3)})"><rect x="-230" y="-150" width="460" height="300" fill="#ffd23f" stroke="${INK}" stroke-width="8"/>`+TXT('OBJETIVO:',0,-60,46,INK,{nost:1})+TXT('revisar matemática',0,20,40,'#2a3a8a',{nost:1,op:cl((GT-ob9)/.8)})+TXT('→ 1 clone',0,90,40,'#c4213d',{nost:1,op:cl((GT-ob9-1)/.5)})+'</g>')},'wl');
const ne9=T('apenas os clones necessários','necessários',0);PIN(ne9,1,.2);
shot('qtoM',St('Se precisa estudar'),(t,u)=>{camK('CIB',.12,2.5,2);put('CIB',-1.2,0,-1.0,{m:'focus',...(GT<ne9?ACT.seal(GT,0,ez((GT-ne9+.6)/.3),.8):{})});
 CLN('K0',-1.9,0,-1.75,ne9,null,{...ACT.write(GT,0),...SEAT},3);if(GT>ne9+.4)ui(TAG(960,150,'1 OBJETIVO = 1 CLONE','#9dffb0',ne9+.4,1,1.2))},'wr',{lit:'qto'});
const et9=T('Se quer desenvolver um projeto','etapas',0),et9t=STAG(et9,3,.18,.8);
shot('sal',St('Se quer desenvolver um projeto'),(t,u)=>{cam([[St('Se quer desenvolver um projeto'),.06,0,20]]);put('CIB',-2.6,0,-1.8,{...ACT.clip(GT,0)});TBL.forEach(([x,z],i)=>CLN('K'+i,x,0,z,et9t[i],null,{...ACT.type(GT,i),...SEAT},i));
 TBL.forEach((_,i)=>{const h=headP('K'+i);if(GT>et9t[i]+.1)fw(TAGW(h[0],h[1]-40,['1. PLANEJAR','2. CRIAR','3. REVISAR'][i],['#ffd23f','#9dffb0','#9ff6ff'][i],et9t[i]+.1,1,.8))});
 const k=cl((GT-St('Se quer desenvolver um projeto'))/2.5);ui(`<g transform="translate(960 110)"><rect x="-420" y="-26" width="840" height="52" rx="26" fill="rgba(10,14,40,.8)" stroke="${INK}" stroke-width="6"/>${[0,1,2].map(i=>`<rect x="${-410+i*276}" y="-16" width="${R2(266*cl(k*3-i))}" height="32" rx="16" fill="${['#ffd23f','#9dffb0','#9ff6ff'][i]}"/>`).join('')}</g>`)},'wl');
const cs9=T('E, se está cansado','cansado',0),np9=T('simplesmente não usa o poder','não',0);sfx(np9+.63,'flop',.8);
shot('qto',St('E, se está cansado'),(t,u)=>{camK('CIB',.18,2.5);const k=ez((GT-cs9+.3)/.4)*(1-ez((GT-np9-.1)/.4));
 if(GT<np9+.3)put('CIB',2.3,0,-1.5,{...ACT.seal(GT,0,k,0),m:'tired',mry:GT>cs9&&GT<cs9+1?10:undefined});
 else{const kf=ez((GT-np9-.3)/.35);put('CIB',lp(2.3,3.0,kf),lp(0,.62,kf)+.22*Math.sin(Math.PI*kf),lp(-1.5,-2.3,kf),{m:'calm',pose:{...RIG.PO.stand(GT,1),lean:lp(4,80,kf),shf:[lp(10,150,kf),lp(10,150,kf)],el:[10,10]},rot:-70*kf,dy:-20*kf,sq:SQ(np9+.65,1)})}  // cai na cama (antes: salto de 2,2 m)
 if(GT>np9)ui(`<g transform="translate(1660 220) scale(${R2(pop(GT,np9),3)})">`+PANEL(0,0,260,200,1)+`<g transform="translate(0 -10)">${IC.zzz(1.6)}</g>`+TXT('HOJE NÃO',0,70,34,'#fff')+'</g>')},'wr');
// nao transformar cada minuto em trabalho: descansar, se divertir, aproveitar
const tb9=T('não precisa transformar cada minuto','trabalho',0),dc9=T('ainda precisa descansar, se divertir','descansar',0),dv9=T('ainda precisa descansar, se divertir','divertir',0),ap9=T('ainda precisa descansar, se divertir','presente',0);[dc9,dv9,ap9].forEach(t=>sfx(t,'pop',.7));
const HOURS=(k,flip)=>{let s='';for(let i=0;i<12;i++){const x=-330+(i%6)*132,y=-60+Math.floor(i/6)*120,f=cl(flip*12-i*.6),w=f>.5;const L=w?(['DESCANSO','DIVERSÃO','ESTUDO','LIVRE','PROJETO','FAMÍLIA'][i%6]):'TRABALHO',C=w?['#9ff6ff','#ff9ec0','#ffd23f','#9dffb0','#c9b8ff','#ffb347'][i%6]:'#8a8fa8';s+=`<g transform="translate(${x} ${y}) scale(1 ${R2(Math.max(.05,ab(cs(f*Math.PI))),3)})"><rect x="-60" y="-48" width="120" height="96" rx="10" fill="${C}" stroke="${INK}" stroke-width="5"/>`+TXT(L,0,8,19,INK,{nost:1})+'</g>'}return s};
shot('salE',St('Você percebe que não precisa transformar'),(t,u)=>{const ph=GT<dc9-.3;
 if(ph){FX.dof=6;FX.dark=.4;ui(`<g transform="translate(960 520)">`+PANEL(0,0,940,420,1)+HOURS(1,cl((GT-tb9-.4)/2.6))+'</g>')}
 else{const w=GT<dv9?0:GT<ap9?1:2;camK('CIB',.16,2);if(w==0)put('CIB',.2,.05,-2.6,{m:'calm',sit:1,pose:{...RIG.PO.sit(GT,1),lean:-14,shf:[12,12],sab:[24,24],el:[40,40]}});
  else if(w==1){put('CIB',.2,.05,-2.6,{m:'grin',sit:1,pose:{...RIG.PO.sit(GT,1),shf:[46,46],el:[70+10*sn(GT*14),70-10*sn(GT*14)],ain:[20,20]},pr:Q=>{const [x,y]=MID(Q,-6);return`<g transform="translate(${R2(x)} ${R2(y)})"><path d="M-70-10Q-70-40-40-40H40Q70-40 70-10L80 26Q84 44 64 44Q50 44 40 26H-40Q-50 44-64 44Q-84 44-80 26Z" fill="#3a3a48" stroke="${INK}" stroke-width="5"/><circle cx="34" cy="-14" r="8" fill="#ff5d5d"/><circle cx="50" cy="-2" r="8" fill="#5bd17a"/><path d="M-44-18V2M-54-8H-34" stroke="#ddd" stroke-width="7"/></g>`+RH([x-60,y+20])+RH([x+60,y+20])}})}
  else put('CIB',.2,.05,-2.6,{...ACT.drink(GT),sit:1});BEAM(260,180,.85,.3,1600,'255,190,120',.2)
  ;[['DESCANSAR',dc9,'#9ff6ff'],['SE DIVERTIR',dv9,'#ff9ec0'],['APROVEITAR O PRESENTE',ap9,'#ffd23f']].forEach(([l,t0,c],i)=>ui(TAG(1560,180+i*80,l,c,t0,1,1)))}},'dip',{lit:'salE'});
// uma maneira de aproveitar as oportunidades: muda a relacao com o poder
const op9=St('Ele se transforma em uma maneira'),rl9=T('E isso muda completamente sua relação','relação',0);sfx(rl9,'fistbump',.9);PIN(op9-.6,.8);
shot('qto',St('O Kage Bunshin começa a deixar'),(t,u)=>{const fb=ez((GT-rl9+.5)/.4);camM(['CIB','K0'],lp(.14,.28,eio(u)),2);BEAM(330,180,.75,.3,1400,'255,240,200',.2);
 put('CIB',.9,0,-.6,{m:GT>rl9?'happy':'calm',yaw:30,pose:{...RIG.PO.stand(GT,0),shf:[4,lp(4,80,fb)],el:[12,lp(12,6,fb)]}});CLN('K0',1.9,0,-.6,op9-.6,null,{m:GT>rl9?'happy':'calm',yaw:-30,pose:{...RIG.PO.stand(GT,1),shf:[lp(4,80,fb),4],el:[lp(12,6,fb),12]}},5);
 if(GT>rl9&&GT<rl9+.5){const a=CHS.CIB.sp;fw(`<g transform="translate(${R2((CHS.CIB.hd[0]+CHS.K0.hd[0])/2)} ${R2(CHS.CIB.hd[1]+120*a[2])}) scale(${R2(pop(GT,rl9)*a[2]*1.5,3)})">`+TXT('TOC!',0,0,60,YL)+'</g>')}
 if(GT<op9)ui(BIG('NÃO É SÓ FAZER MAIS COISAS',960,980,56,'#fff',St('O Kage Bunshin começa a deixar')+.4,op9))},'dip');
