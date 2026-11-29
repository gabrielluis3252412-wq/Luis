// =====================================================================
//  PLANOS 4/4 — DIA 10, DIA 11, DIA 12 E ENCERRAMENTO
// =====================================================================
// ===================== DIA 10 =====================
const d10=DAYC(10);mus(d10.t0,'suspense');sfx(d10.t0,'day_whoosh',.9);sfx(d10.t0+.2,'low_boom',.7);
shot('casaE',d10.t0,(t,u)=>{CASA(.75,.62,d10.t0,St('No décimo dia')+.3,{alt:1,altk:()=>1});cam([[d10.t0,.05,0,0],[St('No décimo dia'),.22,0,60]]);FX.vig=.6;d10.draw()},'dip',{alt:'casaD',lit:'casa'});
const s10=St('No décimo dia'),cu10=T('você percebe que precisa tomar cuidado','cuidado',0);sfx(cu10,'curtain',.8);
shot('qtoE',s10,(t,u)=>{camK('CIB',.3,1.5);put('CIB',1.35,0,-1.3,{m:GT>cu10?'worry':'think',yaw:GT>cu10?-35:0,look:GT>cu10?[-8,0]:[0,0]});FX.vig=.6;LB(1)},'dip');
// a manchete imaginada
const NEWS=(k,a)=>`<g opacity="${R2(a,2)}" transform="translate(960 520) rotate(${R2((1-k)*720-4)}) scale(${R2(k,3)})"><rect x="-520" y="-330" width="1040" height="660" fill="#f4efe6" stroke="${INK}" stroke-width="10"/>`+TXT('JORNAL DA CIDADE',0,-250,46,'#333',{nost:1,ls:6})+`<path d="M-480-210H480" stroke="#333" stroke-width="6"/>`+TXT('GAROTO SE MULTIPLICA!',0,-120,82,'#c4213d',{nost:1})+`<rect x="-460" y="-60" width="420" height="320" fill="#ccd"/>`+[...Array(5).keys()].map(i=>SIL(-370+i*60,250,.5,'#556',1)).join('')+[...Array(7).keys()].map(i=>`<rect x="20" y="${-50+i*44}" width="${420-(i%3)*60}" height="18" fill="#bbb"/>`).join('')+'</g>';
const nw=T('Se alguém descobrir que você consegue','descobrir',0),cp10=T('sua vida pode se tornar muito','complicada',0);sfx(nw,'newspaper',.9);sfx(cp10,'camera_flash',.8);
shot('qtoE',St('Se alguém descobrir que você consegue'),(t,u)=>{FX.dof=6;FX.dark=.5;ui(NEWS(eo((GT-nw)/.7),fade(nw)));if(GT>cp10){for(let i=0;i<4;i++){const tt=cp10+i*.35;if(GT>tt&&GT<tt+.25)FX.flash=1-(GT-tt)/.25}}},'dip');
const ca10=T('Por isso, decide usar os clones apenas','casa',0);sfx(ca10,'lock',.9);
shot('casaD',St('Por isso, decide usar os clones apenas'),(t,u)=>{CASA(.85,.85,0,1);cam([[St('Por isso, decide usar os clones apenas'),.06,0,10],[E('Por isso, decide usar os clones apenas'),.14,0,30]]);
 if(GT>ca10)ui(`<g transform="translate(960 160) scale(${R2(pop(GT,ca10),3)})">`+PANEL(0,0,600,130,1)+TXT('SÓ DENTRO DE CASA',40,16,52,'#ffd23f')+`<g transform="translate(-240 -4)"><rect x="-26" y="-6" width="52" height="40" rx="7" fill="#ffd23f" stroke="${INK}" stroke-width="5"/><path d="M-15-6V-20Q0-40 15-20V-6" fill="none" stroke="${INK}" stroke-width="7"/></g></g>`)},'wl',{lit:'casa'});
// tres regras
const R10=[[St('Nada de aparecer com várias versões'),'NA ESCOLA','school'],[St('Nada de deixar cópias andando'),'NA CIDADE','city'],[St('E nada de criar clones sem pensar'),'SEM PENSAR','boom']];R10.forEach(([t])=>{sfx(t+.2,'card',.7);sfx(t+1.2,'stamp',.9)});
const RULEPIC=(kind,k)=>{let s=`<rect x="-230" y="-160" width="460" height="300" rx="10" fill="${kind=='school'?'#9fd0ff':kind=='city'?'#ffcf9f':'#d8c8ff'}"/>`;
 if(kind=='school')s+=`<rect x="-140" y="-60" width="280" height="190" fill="#ffd79a" stroke="${INK}" stroke-width="6"/><path d="M-160-60L0-140L160-60Z" fill="#c4413d" stroke="${INK}" stroke-width="6"/><rect x="-30" y="60" width="60" height="70" fill="#7a4a2a"/>`;
 if(kind=='city')s+=[...Array(5).keys()].map(i=>`<rect x="${-220+i*92}" y="${-120+(i%2)*40}" width="80" height="${250-(i%2)*40}" fill="#8a8fb0" stroke="${INK}" stroke-width="5"/>`).join('');
 if(kind=='boom')s+=`<circle r="${R2(90+10*sn(GT*6))}" fill="#fff" stroke="${INK}" stroke-width="6"/>`;
 return s+[...Array(kind=='boom'?3:5).keys()].map(i=>SIL(-150+i*(kind=='boom'?150:75),130,.42,'#3a2a22',1)).join('')};
shot('qto',R10[0][0],(t,u)=>{FX.dof=6;FX.dark=.5;R10.forEach(([t0,l,kind],i)=>{if(GT<t0)return;const a=ob(GT,t0,.4),x=360+i*600;ui(`<g transform="translate(${x} 500) rotate(${(i-1)*3}) scale(${R2(a,3)})"><rect x="-250" y="-190" width="500" height="430" fill="#f4efe6" stroke="${INK}" stroke-width="8"/>${RULEPIC(kind)}`+TXT(l,0,205,44,INK,{nost:1})+'</g>'+XMARK(x,470,1,t0+1.2))})},'dip');
// a tarde em que quase erra
mus(St('Mas, durante uma tarde'),'tensao_forte');
const tr10=St('Mas, durante uma tarde');
shot('por',tr10,(t,u)=>{cam([[tr10,.05,0,0],[E('Mas, durante uma tarde'),.14,-60,30]]);LB(1);FX.vig=.55;put('CIB',-1.4,0,-1.3,{...ACT.read(GT,0),sit:1});put('K0',1.3,0,-1.8,ACT.carry(GT,0))},'dip',{lit:'por'});
const oc10=St('Um clone está organizando algumas');STEPS(oc10+.3,oc10+3,7,.35,.4);
shot('por',oc10,(t,u)=>{const k=(GT-oc10)/4.4;camM(['CIB','K0'],.12,2);LB(1);const x=lp(1.6,.6,ez(k*1.6)),wk=k<.6;
 put('K0',x,0,-1.8,{...ACT.carry(GT,0),...(wk?{pose:{...RIG.PO.walk(GT*7,.7),shf:[48,48],sab:[12,12],el:[64,64],ain:[8,8]},yaw:-60}:{})});put('CIB',-1.4,0,-1.3,{...ACT.read(GT,0),sit:1});
 const a=headP('CIB'),b=headP('K0');fw(TAGW(b[0],b[1]-40,'CLONE: ORGANIZANDO','#9ff6ff',oc10+.3,1,.8)+TAGW(a[0],a[1]-40,'VOCÊ: LENDO','#ffd23f',oc10+.8,1,.8))},'wl',{lit:'por'});
// alguem chega perto da porta
const ap10=T('De repente, alguém chega perto','porta',0);sfx(St('De repente, alguém chega perto'),'steps_out',1);sfx(ap10+.3,'knob',.9);
const FEET=(a,x)=>`<g opacity="${R2(a,2)}"><ellipse cx="${R2(x-40)}" cy="0" rx="34" ry="10" fill="#000"/><ellipse cx="${R2(x+40)}" cy="0" rx="34" ry="10" fill="#000"/></g>`;
shot('porC',St('De repente, alguém chega perto'),(t,u)=>{camF(960,600,.18+.1*u);LB(1);FX.vig=.65;const k=cl((GT-St('De repente, alguém chega perto'))/1.5);
 const p=P3(0,.018,-3.33),q=P3(.5,.018,-3.33),sc=(q[0]-p[0])/.5;fw(`<g transform="translate(${R2(p[0])} ${R2(p[1])}) scale(${R2(sc/400,3)})"><rect x="-240" y="-8" width="480" height="16" fill="rgba(0,0,0,${R2(.85*k,2)})" style="mix-blend-mode:multiply"/>${FEET(k*.9,lp(-200,0,ez(k)))}</g>`);
 const kn=P3(.38,1.0,-3.29);if(GT>ap10+.3)fw(`<circle cx="${R2(kn[0])}" cy="${R2(kn[1])}" r="${R2(kn[2]*30)}" fill="none" stroke="#fff" stroke-width="5" opacity="${R2(.8*(1-cl((GT-ap10-.3)/.6)),2)}"/>`);FX.shake=GT>ap10+.3&&GT<ap10+.8?2:0},'zoom',{lit:'por'});
const ds10=T('Você percebe que precisa desfazê-lo','desfazê',0);sfx(ds10-.3,'heartbeat',1);
shot('por',St('Você percebe que precisa desfazê-lo'),(t,u)=>{LB(1);FX.vig=.65;const cu=GT<ds10;
 if(cu){camK('CIB',.7,.3);put('CIB',-1.4,0,-1.3,{m:'fear',sit:1,look:[8,0],sweat:1,pose:{...RIG.PO.sit(GT,0),shf:[44,44],el:[96,96],ain:[22,22]},pr:Q=>BOOKR(Q,0)})}
 else{camK('CIB',.3,1.5);put('CIB',-1.4,0,-1.3,{...ACT.seal(GT,0,ez((GT-ds10)/.2),1),sit:1,m:'focus'});put('K0',.6,0,-1.8,{...ACT.carry(GT,0),m:'fear',sweat:1})}},'zoom',{lit:'por'});
// a fumaca some antes que alguem entenda
const fm10=T('A fumaça desaparece antes','fumaça',0)-.35,ab10=T('A fumaça desaparece antes','antes',0);POUT(fm10,1.1,.3);sfx(fm10+.25,'box_drop',.9);sfx(ab10,'door_open',1);sfx(ab10+1.5,'hm',.7);
shot('por',St('A fumaça desaparece antes'),(t,u)=>{cam([[St('A fumaça desaparece antes'),.08,0,10],[E('A fumaça desaparece antes'),.12,0,20]]);LB(1);const op=ez((GT-ab10)/.6);FX.alt=op;
 put('CIB',-1.4,0,-1.3,{...ACT.read(GT,0),sit:1,m:GT>ab10?'grin':'focus',sweat:GT>ab10?1:0,look:GT>ab10?[8,0]:[0,6]});
 CLN('K0',.6,0,-1.8,null,fm10,ACT.carry(GT,0),4);if(GT>fm10+.08){const k=cl((GT-fm10-.08)/.35),p=P3(.6,lp(.6,.12,k*k),-1.8);fw(`<g transform="translate(${R2(p[0])} ${R2(p[1])}) scale(${R2(p[2]*.8,3)}) rotate(${R2(k*12)})">${BOXR({WL:[-72,-10],WR:[72,-10]}).replace(/<circle[^>]*\/>/g,'')}</g>`)}
 if(GT>ab10+.3)put('MAE',0,0,-3.1,{m:GT>ab10+1.3?'think':'blank',op:cl((GT-ab10-.3)/.4),look:[-6,2],...(GT>ab10+1.3?ACT.think(GT):{})});
 if(GT>ab10+1.4)fw(THOUGHTK('MAE',CHS.MAE.sp[2]*1.2,'q',ab10+1.4));
 const p=P3(.6,0,-1.8);for(let i=0;i<5;i++){const k=cl((GT-fm10-.6-i*.15)/2.4);if(k>0&&k<1)fw(`<circle cx="${R2(p[0]+(i-2)*30+k*40*sn(i))}" cy="${R2(p[1]-200*p[2]-k*160)}" r="${R2((18+k*30)*p[2])}" fill="url(#smk2)" opacity="${R2(.7*(1-k),2)}"/>`)}},'zoom',{alt:'porA',lit:'por'});
const fb10=T('Naquele momento, você sente um frio','frio',0);sfx(fb10,'shiver',.8);
shot('por',St('Naquele momento, você sente um frio'),(t,u)=>{camKA('CIB',[[St('Naquele momento, você sente um frio'),.5,0,.5],[E('Naquele momento, você sente um frio'),.7,0,.3]]);LB(1);FX.tint=[80,140,255,.08*fade(fb10)];
 put('CIB',-1.4,0,-1.3,{...ACT.read(GT,0),sit:1,m:GT>fb10?'worry':'grin',sweat:1,rot:GT>fb10?1.5*sn(GT*40)*Math.exp(-(GT-fb10)*1.5):0})},'zoom',{lit:'por'});
// responsabilidade
const rp10=T('O poder é incrível, mas também exige','responsabilidade',0);sfx(rp10,'low_boom',.6);mus(St('O poder é incrível'),'reflexao');
shot('qtoJ',St('O poder é incrível'),(t,u)=>{cam([[St('O poder é incrível'),.08,0,0],[E('talvez nunca mais enxergassem você')+.4,.22,-80,20]]);FX.vig=.6;
 if(GT>rp10)ui(BIG('RESPONSABILIDADE',960,160,86,'#ffd23f',rp10,St('Porque, se as pessoas descobrissem')));
 if(GT>St('Porque, se as pessoas descobrissem')){const k=fade(St('Porque, se as pessoas descobrissem'),1);for(let i=0;i<7;i++){const x=200+i*250,y=760+(i%2)*60;ui(`<g opacity="${R2(.85*k,2)}">`+SIL(x,y+300,.9,'#0c0a18',1)+`<circle cx="${x-12}" cy="${y+12}" r="7" fill="#fff"/><circle cx="${x+14}" cy="${y+12}" r="7" fill="#fff"/></g>`+TXT('?',x+40,y-60,50,'#fff',{op:k*cl((GT-St('Porque, se as pessoas descobrissem')-i*.2)/.3)}))}}},'dip',{lit:'qtoN'});

// ===================== DIA 11 =====================
const d11=DAYC(11);mus(d11.t0,'calma');sfx(d11.t0,'day_whoosh',.8);sfx(d11.t0+.3,'birds',.6);
shot('casaE',d11.t0,(t,u)=>{CASA(.6,.55,d11.t0,St('No décimo primeiro dia')+.3,{alt:0});cam([[d11.t0,.04,0,0],[St('No décimo primeiro dia'),.14,0,20]]);d11.draw()},'dip',{lit:'casa'});
const s11=St('No décimo primeiro dia');
shot('salES',s11,(t,u)=>{camK('CIB',.14,2);BEAM(300,150,.9,.3,1400,'255,190,120',.24);DUST(700,500,600,50,'255,210,160',.6);put('CIB',.2,.05,-2.6,{m:'think',sit:1,look:[-8,-3],pose:{...RIG.PO.sit(GT,1),shf:[12,70],el:[20,140],ain:[0,40]}})},'dip',{lit:'salE'});
const rc11=[T('Você aprendeu mais','aprendeu',0),T('Você aprendeu mais','organizou',0),T('Você aprendeu mais','melhorou',0),T('e conseguiu aproveitar melhor parte','tempo',0)];rc11.forEach(t=>sfx(t,'photo',.6));
shot('salEQ',St('Você aprendeu mais'),(t,u)=>{FX.ax=560;camF(900,560,.1);put('CIB',-2.1,0,-2.8,{m:'calm',yaw:40,look:[8,-4]});
 [['book','APRENDEU MAIS'],['org','PROJETOS ORGANIZADOS'],['chart','HABILIDADES MELHORES'],['plan','TEMPO MELHOR USADO']].forEach(([ic,l],i)=>{const t0=rc11[i];if(GT<t0-.1)return;const a=ob(GT,t0,.4),x=1080+(i%2)*380,y=330+Math.floor(i/2)*330;ui(`<g transform="translate(${x} ${y}) rotate(${[-4,3,2,-3][i]}) scale(${R2(a*.9,3)})"><rect x="-170" y="-140" width="340" height="270" fill="#f4efe6" stroke="${INK}" stroke-width="7"/><rect x="-150" y="-120" width="300" height="190" fill="#2e3566"/><g transform="translate(0 -26)">${IC[ic](2.2)}</g>`+TXT(l,0,110,24,INK,{nost:1})+`<circle cy="-140" r="12" fill="#ff4d6d" stroke="${INK}" stroke-width="4"/></g>`)})},'wl',{lit:'salE'});
const pn11=St('Mas também percebeu que não pode viver');
shot('salE',pn11,(t,u)=>{cam([[pn11,.06,0,20],[E('Existe algo que nenhuma cópia pode'),.14,-200,40]]);
 TBL.forEach(([x,z],i)=>seat('K'+i,i,ACT.type(GT,i)));put('K3',-2.6,0,-1.8,ACT.clip(GT,3));put('CIB',2.2,0,-1.6,{m:'think',yaw:-30,look:[-8,0]});
 if(GT>St('Existe algo que nenhuma cópia pode')){const h=headP('CIB');fw(THOUGHT(h[0],h[1],CHS.CIB.sp[2]*1.4,'q',St('Existe algo que nenhuma cópia pode')+.2))}},'dip');
const pr11=St('A sua própria presença');sfx(pr11+.2,'heartbeat_soft',.8);sfx(pr11+.3,'shine',.7);
shot('salE',pr11,(t,u)=>{camK('CIB',.55,1.6);put('CIB',1.7,0,-1.6,{m:'calm',pose:{...RIG.PO.stand(GT,0),shf:[4,62],el:[12,100],ain:[0,46]}});const c=chestP('CIB');(FX.gls=FX.gls||[]).push([c[0],c[1],260,'255,200,140',.4*fade(pr11+.2)]);
 ui(BIG('A SUA PRÓPRIA PRESENÇA',960,960,80,'#ffd23f',pr11+.1,E('A sua própria presença')+.6))},'zoom',{lit:'salE'});
// decisoes: placas de caminhos
const dt11=[T('Você pode dividir tarefas, pode acelerar','dividir',0),T('Você pode dividir tarefas, pode acelerar','acelerar',0),T('pode experimentar diferentes atividades','experimentar',0)],dc11=T('mas ainda precisa tomar as decisões','decisões',0),es11=T('Ainda precisa escolher','escolher',0);dt11.forEach(t=>sfx(t,'pop',.6));sfx(dc11,'ding',.8);
const SIGNS=(k,sel)=>{let s=`<path d="M0 0V-420" stroke="#6b4428" stroke-width="22"/>`;[['ESTUDOS',-1,-380,'#ffd23f'],['PROJETOS',1,-300,'#9dffb0'],['FAMÍLIA',-1,-220,'#ff9ec0'],['DESCANSO',1,-140,'#9ff6ff']].forEach(([l,d,y,c],i)=>{const a=cl(k*4-i);s+=`<g opacity="${R2(a,2)}" transform="translate(0 ${y}) rotate(${d*3})"><path d="M0-30H${d*240}L${d*280} 0L${d*240} 30H0Z" fill="${sel==i?c:'#e8dcc8'}" stroke="${INK}" stroke-width="7"/>`+TXT(l,d*130,13,34,INK,{nost:1})+'</g>'});return s};
shot('salE',St('Você pode dividir tarefas, pode acelerar'),(t,u)=>{FX.ax=1380;camK('CIB',.16,2,-3);put('CIB',1.4,0,-1.6,{m:GT>es11?'focus':'think',...(GT>es11?ACT.pointF(GT):ACT.think(GT)),yaw:-20});
 [['DIVIDIR TAREFAS',dt11[0],'#9ff6ff'],['ACELERAR O APRENDIZADO',dt11[1],'#ffd23f'],['EXPERIMENTAR',dt11[2],'#9dffb0']].forEach(([l,t0,c],i)=>ui(TAG(400,200+i*80,l+' ✓',c,t0,fadeO(dc11),1)));
 if(GT>dc11-.2)ui(`<g transform="translate(560 900) scale(1.1)">${SIGNS(cl((GT-dc11+.2)/1.4),GT>es11+.8?Math.floor((GT*.8)%4):-1)}</g>`+BIG('VOCÊ DECIDE',560,200,80,OR,dc11+.2,E('Ainda precisa escolher')+.5))},'dip',{lit:'salE'});
const mm11=St('E ainda precisa aproveitar os momentos');
shot('salES',mm11,(t,u)=>{camK('CIB',.14,2);BEAM(300,150,.9,.3,1400,'255,180,110',.28);DUST(700,500,600,60,'255,210,160',.7);put('CIB',.2,.05,-2.6,{m:'calm',sit:1,blink:GT%3<.15?0:1,pose:{...RIG.PO.sit(GT,1),lean:-10,shf:[10,10],el:[20,20]}})},'dip',{lit:'salE'});
// um clone sem lista de tarefas
const sl11=T('você decide criar um clone sem entregar','clone',0),ls11=T('sem entregar uma lista de tarefas','lista',0),tr11=T('e aproveite um momento tranquilo','tranquilo',0);PIN(sl11,.8,.3);sfx(ls11,'paper',.7);
shot('salE',St('Então, pela primeira vez'),(t,u)=>{camM(['CIB','K0'],.16,2);BEAM(260,180,.85,.3,1600,'255,190,120',.22);
 put('CIB',-.4,0,-1.6,{m:'calm',yaw:35,...(GT>ls11-.3&&GT<St('Apenas pede que ele fique')+1?{pose:{...RIG.PO.stand(GT,0),shf:[4,70],el:[12,40],ain:[0,10]},pr:Q=>`<g transform="translate(${R2(Q.WR[0]+30)} ${R2(Q.WR[1]-20)}) rotate(8)"><rect x="-44" y="-56" width="88" height="112" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/>${TXT('?',0,20,60,'#ccd',{nost:1})}</g>`+RH(Q.WR)}:{})});
 const sat=GT>tr11;CLN('K0',.9,0,-1.6,sl11,null,sat?{m:'calm',yaw:-20}:{m:GT>ls11?'think':'happy',yaw:-35,look:GT>ls11?[-6,4]:[0,0]},2);
 if(GT>ls11&&GT<St('Apenas pede que ele fique'))fw(THOUGHTK('K0',CHS.K0.sp[2]*1.3,'q',ls11+.2));if(GT>St('Apenas pede que ele fique'))fw(THOUGHTK('K0',CHS.K0.sp[2]*1.3,'heart',St('Apenas pede que ele fique')+.4))},'dip',{lit:'salE'});
// lembrancas simples: luz, silencio, musica, sem obrigacao
const dz11=T('Quando ele desaparece, você recebe lembranças','desaparece',0);POUT(dz11,.6,.2);sfx(dz11+.2,'mem_soft',.8);
const lz=T('A luz entrando pela janela','luz',0),si=T('A luz entrando pela janela','silêncio',0),mu11=T('A luz entrando pela janela','música',0),so11=T('e a sensação de ter passado alguns','sensação',0);sfx(mu11,'radio',.5);
shot('salES',St('Quando ele desaparece, você recebe lembranças'),(t,u)=>{camK('K0',.14,2);CLN('K0',.2,.05,-2.6,null,dz11,{m:'calm',sit:1,pose:{...RIG.PO.sit(GT,1),lean:-10}},5);if(GT>dz11){const p=P3(.2,.5,-2.6);MEM(p[0],p[1],CX+600,CY-300,dz11+.1,1.4,1.2,['heart'],9,'255,210,150')}BEAM(300,150,.9,.3,1400,'255,190,120',.24)},'dip',{lit:'salE'});
shot('salE',lz,(t,u)=>{const ph=GT<si?0:GT<mu11?1:GT<so11?2:3;BEAM(260,180,.85,.3,1700,'255,200,130',.32);DUST(600,450,700,80,'255,220,170',.8);FX.vig=.4;
 if(ph==0)cam([[lz,.3,500,250],[si,.38,560,260]]);
 if(ph==1){cam([[si,.0,0,0],[mu11,.05,0,0]]);FX.still=1}
 if(ph==2){camF(1700,600,.4);const p=P3(3.6,.95,-3.1);fw(`<g transform="translate(${R2(p[0])} ${R2(p[1])}) scale(${R2(p[2]*1.4,3)})"><rect x="-70" y="-50" width="140" height="80" rx="16" fill="#c0392b" stroke="${INK}" stroke-width="6"/><circle cx="-30" cy="-10" r="24" fill="#333" stroke="#ddd" stroke-width="4"/><rect x="10" y="-30" width="44" height="12" fill="#ffd23f"/></g>`);for(let i=0;i<4;i++){const k=((GT-mu11)*.6+i*.25)%1;fw(TXT(i%2?'♪':'♫',p[0]+40*sn(k*6+i)-20,p[1]-60-k*180,44,'#fff',{op:sn(k*3.14)}))}}
 if(ph==3){camK('CIB',.4,1.5);put('CIB',.2,.05,-2.6,{m:'calm',sit:1,pose:{...RIG.PO.sit(GT,1),lean:-14,shf:[12,12],sab:[24,24],el:[40,40]}});(FX.gls=FX.gls||[]).push([CX,CY,700,'255,210,150',.15])}
 ui(BIG(['A LUZ PELA JANELA','O SILÊNCIO DA CASA','UMA MÚSICA AO FUNDO','SEM NENHUMA OBRIGAÇÃO'][ph],960,980,52,'#fff',[lz,si,mu11,so11][ph]+.1,[si,mu11,so11,E('e a sensação de ter passado alguns')+.4][ph],{fw:800}))},'dip',{lit:'salE'});
const eq11=T('precisa ser usado com equilíbrio','equilíbrio',0);sfx(eq11,'ding',.8);
shot('salE',St('Você percebe que até mesmo um poder'),(t,u)=>{FX.dof=6;FX.dark=.4;ui(SCALE(960,330,lp(-12,0,ez((GT-St('Você percebe que até mesmo um poder'))/3))+1.2*sn(GT*1.2)).replace(/VANTAGEM/,'TRABALHO').replace(/PROBLEMA/,'DESCANSO'));if(GT>eq11)ui(BIG('EQUILÍBRIO',960,120,90,'#ffd23f',eq11,E('precisa ser usado com equilíbrio')+1))},'dip');

// ===================== DIA 12 =====================
const d12=DAYC(12);mus(d12.t0,'final');sfx(d12.t0,'day_whoosh',1);sfx(d12.t0+.4,'wind_day',.7);
shot(null,d12.t0,(t,u)=>{const k=eio((GT-d12.t0)/3.3);orbit(lp(2.6,3.1,k),9,lp(4,2.2,k),[0,1.6,0],.62);ROOFSET(.5,{saz:2.9,sel:.06,pool:'255,190,130',pa:.25});d12.draw()},'dip',{lit:'terE'});
const s12=St('No décimo segundo dia'),ta12=T('você olha para trás','trás',0);
shot(null,s12,(t,u)=>{const a=lp(2.8,3.35,u);orbit(a,3.7,1.45,[0,1.05,-1.4],.6);ROOFSET(.5,{saz:2.9,sel:.06,pool:'255,190,130',pa:.25});put('CIB',0,0,-1.5,{m:'calm',yaw:GT>ta12?150:180,look:[0,-2]})},'dip',{lit:'terE'});
// nao ficou perfeito
const np12=[T('Você não se tornou perfeito','perfeito',0),T('não aprendeu tudo instantaneamente','instantaneamente',0),T('e também não conseguiu eliminar','problemas',0)];np12.forEach(t=>sfx(t,'soft_tick',.6));
shot(null,St('Você não se tornou perfeito'),(t,u)=>{orbit(lp(3.6,3.9,u),3.2,1.4,[0,1.15,-.5],.6);ROOFSET(.5,{saz:2.9,sel:.06,pool:'255,190,130',pa:.25});put('CIB',0,0,-.5,{m:'calm',yaw:-150});
 ['PERFEITO','SABER TUDO NA HORA','ZERO PROBLEMAS'].forEach((l,i)=>{const t0=np12[i];if(GT<t0-.3)return;const a=cl((GT-t0+.3)/.4),y=260+i*130;ui(`<g opacity="${R2(a*.95,2)}">`+TXT(l,1400,y,50,'#fff',{fw:800})+`<path d="M${R2(1400-l.length*16)} ${y-16}H${R2(1400-l.length*16+l.length*32*cl((GT-t0-.1)/.4))}" stroke="${RD}" stroke-width="10" stroke-linecap="round"/></g>`)})},'dip',{lit:'terE'});
// a habilidade extraordinaria
const hb12=T('Mas agora, possui uma habilidade','extraordinária',0),hb12t=STAG(hb12+.3,3,.14,.8),es12=T('Uma habilidade que permite estudar','estudar',0),pj12=T('Uma habilidade que permite estudar','projetos',0),pt12=T('praticar diferentes atividades','praticar',0),op12=T('e aproveitar melhor as oportunidades','oportunidades',0);SEALS(hb12,.8);
const R3=[[-1.6,-.4],[1.6,-.4],[0,-1.9]],R3L=[[-2.05,-.4],[.65,-.3],[2.05,-.4]];
shot(null,St('Mas agora, possui uma habilidade'),(t,u)=>{orbit(lp(-.5,.5,u),4.6,1.5,[0,.95,-.4],.62);ROOFSET(.5,{saz:2.9,sel:.06,pool:'255,190,130',pa:.3});
 put('CIB',-.7,0,0,GT<hb12+.4?ACT.seal(GT,0,ez((GT-hb12+.3)/.3),1):{m:'happy'});
 R3L.forEach(([x,z],i)=>CLN('K'+i,x,0,z,hb12t[i],null,[ACT.read(GT,0),{...ACT.clip(GT,1)},ACT.tablet(GT,2,'#2b3a8f')][i],i));
 [['ESTUDAR',es12,'#ffd23f'],['ORGANIZAR PROJETOS',pj12,'#9dffb0'],['PRATICAR',pt12,'#9ff6ff'],['APROVEITAR OPORTUNIDADES',op12,'#ff9ec0']].forEach(([l,t0,c],i)=>ui(TAG(1580,110+i*72,l,c,t0,1,1)))},'dip',{lit:'terE'});
// multiplicar experiencias
const mx12=T('é uma forma de multiplicar experiências','multiplicar',0);sfx(mx12,'shine',1);
shot(null,St('Você entende que o Kage Bunshin não é'),(t,u)=>{orbit(lp(.5,1.2,u),4.0,1.45,[0,1.0,-.4],.62);ROOFSET(.52,{saz:2.9,sel:.05,pool:'255,190,130',pa:.3});put('CIB',0,0,0,{m:GT>mx12?'awe':'calm'});R3.forEach(([x,z],i)=>put('K'+i,x,0,z,{m:'happy',yaw:x*-20}));
 if(GT>mx12-.4){const h=eyeP('CIB');R3.forEach(([x,z],i)=>{const q=eyeP('K'+i),k=cl((GT-mx12+.4-i*.15)/.6);fw(`<path d="M${R2(q[0])} ${R2(q[1])}Q${R2((q[0]+h[0])/2)} ${R2(Math.min(q[1],h[1])-120)} ${R2(h[0])} ${R2(h[1])}" stroke="#ffe1a0" stroke-width="6" fill="none" stroke-dasharray="${R2(900*k)} 1200" opacity=".85"/>`)});(FX.gls=FX.gls||[]).push([h[0],h[1],260,'255,220,150',.4*fade(mx12)])}
 if(GT>mx12)ui(BIG('×  EXPERIÊNCIAS',960,170,96,'#ffd23f',mx12,E('é uma forma de multiplicar experiências')+.6))},'dip',{lit:'terE'});
// voce continua decidindo
const ul12=St('Mas existe uma última descoberta'),rs12=T('você continua sendo a pessoa responsável','responsável',0);sfx(ul12,'low_boom',.6);
shot(null,ul12,(t,u)=>{orbit(lp(1.2,1.6,u),2.6,1.35,[0,1.2,0],.58);ROOFSET(.52,{saz:2.9,sel:.05,pool:'255,190,130',pa:.3});put('CIB',0,0,0,{m:GT>rs12?'cool':'focus'});R3.forEach(([x,z],i)=>{if(i!=1)put('K'+i,x,0,z,{m:'calm',yaw:x>0?-70:x<0?70:0,look:[x>0?-8:x<0?8:0,0]})});
 if(GT>rs12)ui(BIG('QUEM DECIDE É VOCÊ',960,980,70,'#fff',rs12,E('por decidir o que fazer com tudo')+.4))},'dip',{lit:'terE'});
// 10 versoes sem direcao -> todos na mesma direcao
const dz12=St('Porque não adianta ter 10 versões'),dz12t=STAG(dz12+.1,7,.08,.7),pi12=T('se nenhuma sabe para onde está indo','indo',0);sfx(pi12+.3,'whistle',.6);
const R10P=[];for(let i=0;i<10;i++){const a=i/10*6.283;R10P.push([sn(a)*2.6,cs(a)*2.6-.6])}
shot(null,dz12,(t,u)=>{orbit(lp(1.9,2.3,u),7.5,2.6,[0,.8,-.4],.62);ROOFSET(.53,{saz:2.9,sel:.05,pool:'255,190,130',pa:.3});const al=GT>pi12+.4;
 put('CIB',0,0,-.4,al?{...ACT.point(GT,0,1),yaw:60}:{m:'worry'});
 R10P.forEach(([x,z],i)=>{const t0=i<3?null:dz12t[i-3],ang=al?90:(rnd(i,3.3)*360),wk=!al;const dd=(GT-dz12)*.5,xx=x+(al?0:cs(ang*Math.PI/180)*dd*.4),zz=z+(al?0:sn(ang*Math.PI/180)*dd*.4);
  CLN('K'+i,xx,0,zz,t0,null,{...(wk?{pose:RIG.PO.walk(GT*7+i,.8)}:{m:'happy'}),yaw:al?70:(ang>180?ang-360:ang),m:al?'happy':'blank'},i)});
 if(!al)R10P.slice(0,4).forEach((_,i)=>{const C=CHS['K'+i],h=headP('K'+i);if(h&&C.sp)fw(THOUGHT(h[0],h[1],C.sp[2]*1.2,'q',dz12+.5+i*.2))});
 if(al)ui(`<g transform="translate(1560 200) scale(${R2(pop(GT,pi12+.4),3)})">`+PANEL(0,0,360,150,1)+`<path d="M-110 0H90M50-40L100 0L50 40" stroke="#ffd23f" stroke-width="18" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`)},'dip',{lit:'terE'});
// aprender, crescer, construir
const ap12=[T('seria ter mais oportunidades de aprender','aprender',0),T('seria ter mais oportunidades de aprender','crescer',0),T('seria ter mais oportunidades de aprender','construir',0)],fm12=St('No final, o maior benefício'),fm12t=STAGO(fm12+1.2,3,.4,.6);ap12.forEach(t=>sfx(t,'ding',.8));
shot(null,fm12,(t,u)=>{orbit(lp(2.6,3.3,u),3.8,1.45,[0,1.1,-.3],.6);ROOFSET(lp(.53,.48,u),{saz:2.9,sel:lp(.05,.02,u),pool:'255,190,130',pa:.3});put('CIB',0,0,0,{m:GT>ap12[0]?'hope':'calm'});
 R3.forEach(([x,z],i)=>{CLN('K'+i,x,0,z,null,fm12t[i],{m:'happy',...ACT.wave(GT,i)},i);if(GT>fm12t[i]){const p=P3(x,0,z),h=headP('CIB');MEM(p[0],p[1]-150*p[2],h[0],h[1]+40,fm12t[i]+.05,1.2,CHS.CIB.sp[2]*1.3,['heart'],i+120,'255,220,150')}});
 const W=['APRENDER','CRESCER','CONSTRUIR'];W.forEach((w,i)=>{if(GT>ap12[i])ui(TXT(w,[490,960,1440][i],190,66,['#ffd23f','#9dffb0','#ff9ec0'][i],{sc:pop(GT,ap12[i])})+(i<2?TXT('•',[738,1196][i],186,56,'#fff',{op:fade(ap12[i+1]||0)}):''))});
 if(GT>St('seria ter mais oportunidades')+3.4)ui(BIG('O FUTURO QUE VOCÊ DESEJA',960,980,64,'#fff',St('seria ter mais oportunidades')+3.4,E('seria ter mais oportunidades')+.4))},'dip',{lit:'terE'});
// a pergunta para voce
mus(St('E agora fica a pergunta'),'pergunta');sfx(St('E agora fica a pergunta'),'sting_soft',.8);
const pq=St('E agora fica a pergunta'),hx12=T('o que faria com todas essas horas extras','horas',0);
shot(null,pq,(t,u)=>{orbit(lp(3.3,3.15,u),lp(3,1.9,eio(u)),1.35,[0,1.25,0],.55);ROOFSET(.47,{saz:2.9,sel:.02,pool:'255,190,130',pa:.3});put('CIB',0,0,0,{m:'happy',yaw:0,look:[0,0]});
 ui(BIG('E VOCÊ?',960,170,110,'#ffd23f',pq+.2,St('Estudaria')));if(GT>hx12)ui(CLOCKF(1680,220,80,10+(GT-hx12)*6,fade(hx12)*fadeO(St('Estudaria'))))},'dip',{lit:'terE'});
const op1=St('Estudaria'),op2=St('Trabalharia em vários projetos'),op3=St('Ou simplesmente aproveitaria');[op1,op2,op3].forEach(t=>PIN(t,.8));
const OPT=(x,y,ic,l,c,t0)=>{const a=ob(GT,t0,.4);if(a<=0)return'';return`<g transform="translate(${x} ${y}) scale(${R2(a,3)})">`+PANEL(0,0,420,300,1)+`<circle cy="-50" r="74" fill="${c}" stroke="${INK}" stroke-width="7"/><g transform="translate(0 -50)">${IC[ic](2)}</g>`+TXT(l,0,90,40,'#fff')+'</g>'};
shot(null,op1,(t,u)=>{orbit(3.14+.25*sn(GT*.3),5.0,1.5,[0,.85,-.6],.62);ROOFSET(.46,{saz:2.9,sel:.015,pool:'255,190,130',pa:.3});put('CIB',.6,0,-.6,{m:'happy'});
 const OX=[[op1,1.8,ACT.read,'book','ESTUDAR','#ffd23f'],[op2,-.6,ACT.tablet,'code','PROJETOS','#9dffb0'],[op3,-1.8,ACT.drink,'heart','TEMPO LIVRE','#ff9ec0']];
 OX.forEach(([t0,x,a],i)=>CLN('K'+i,x,0,-.6,t0,null,{...a(GT,i),m:'happy',yaw:0},i));
 ui(OX.map(([t0,x,a,ic,l,c],i)=>{const p=SC(P3(x,0,-.6));return`<g transform="translate(${R2(Math.min(Math.max(p[0],200),1720))} 875) scale(.78)">`+OPT(0,0,ic,l,c,t0)+'</g>'}).join(''))},'dip',{lit:'terE'});
// comenta aqui embaixo
const cm=St('Comenta aqui embaixo'),fz=E('Quero saber como você usaria');sfx(cm+.2,'pop',.9);sfx(fz+.4,'poof_multi',.8);
const CMT=(a)=>`<g opacity="${R2(a,2)}" transform="translate(960 900)">`+PANEL(0,0,1040,170,1)+`<g transform="translate(-410 0)"><path d="M-50-40H50Q64-40 64-26V20Q64 34 50 34H-6L-30 58V34H-50Q-64 34-64 20V-26Q-64-40-50-40Z" fill="#fff" stroke="${INK}" stroke-width="6"/><circle cx="-24" cy="-4" r="7" fill="${INK}"/><circle cx="0" cy="-4" r="7" fill="${INK}"/><circle cx="24" cy="-4" r="7" fill="${INK}"/></g>`+TXT('COMENTA O QUE VOCÊ FARIA!',75,17,48,'#fff')+'</g>';
shot(null,cm,(t,u)=>{orbit(3.14+lp(-.2,.2,u),lp(4.8,7.5,u),lp(1.5,2.6,u),[0,.9,-.6],.62);ROOFSET(lp(.46,.3,u),{saz:2.9,sel:.01,pool:'255,190,130',pa:.3});put('CIB',.6,0,-.6,{...ACT.wave(GT,0)});
 R3.forEach(([x,z],i)=>CLN('K'+i,[1.8,-.6,-1.8][i],0,-.6,null,fz+.4+i*.08,{...ACT.wave(GT,i+1)},i));ui(CMT(fade(cm+.2)*fadeO(TOTAL-1.5,1)))},'dip',{lit:'terE'});
// final: o titulo de novo, sobe a camera, escurece
const fim=fz+1.2;sfx(fim,'boom_title',.8);
shot(null,fim,(t,u)=>{orbit(3.14+.3*u,lp(8,14,eio(u)),lp(2.8,7,eio(u)),[0,lp(1,2.5,u),0],.62);ROOFSET(lp(.3,.12,u),{saz:2.9,sel:0,pool:'255,190,130',pa:.25});put('CIB',0,0,0,{m:'happy',yaw:180*cl(u*2)});
 ui(TITLE(fim+.3,TOTAL-.6,-230));FX.black=cl((GT-TOTAL+1.2)/1.1)},'dip',{lit:'terE'});
