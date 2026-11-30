// =====================================================================
//  PLANOS 1/4 — ABERTURA, TITULO, DIA 1 E DIA 2
//  Cada corte, efeito e texto esta preso a palavra da narracao: T('frase','palavra',fracao)
// =====================================================================
const STEPS=()=>{};  // os passos agora saem da propria animacao (anim.js: MOT.footsteps, no toque de cada calcanhar)
const LB=(a=1)=>{FX.lbox=a};
const ROOFSET=(hr,o={})=>{FX.bg=c=>{const cm=CSH.pl.cam;SKY(c,cm,hr,o);if(TER.ok){TER3D(c,hr);POOL(c,hr,o)}else{CITY(c,hr);ROOF(c,hr,o)}};FX.bgfix=1};
const orbit=(a,R,h,tg=[0,1,0],fov=.62)=>setCam([sn(a)*R,h,cs(a)*R],tg,fov);
// posicoes dos clones no terraco (dois aneis)
const RING=[];for(let i=0;i<26;i++){const r=i<10?2.2:3.6,n=i<10?10:16,a=(i<10?i/n:(i-10)/n+.5/n)*6.283;RING.push([sn(a)*r,cs(a)*r,i])}
const RMOOD=['wow','grin','happy','smirk','awe','cool','happy','wow','grin','awe'];

// ===================== ABERTURA (sem narracao) =====================
mus(0,'misterio');sfx(0,'wind_night',1);
const oS=2.4,oE=3.4,oB=4.05,oL=7.0,oP=8.1,oT=OFF1;
shot(null,0,(t,u)=>{orbit(-.15+.05*t,lp(8,4.2,eio(t/2.4)),lp(2.4,1.5,eio(t/2.4)),[0,1.0,0]);ROOFSET(0);LB(1);FX.black=1-ez(t/.9);
 put('CIB',0,0,0,{m:'calm',still:0,aR:4,aL:-4});(FX.gls=FX.gls||[]).push([CX,CY+200,500,'110,150,255',.12])},null,{lit:'ter'});
sfx(oS+.32,'seal',1);sfx(oS+.05,'cloth',.6);
shot(null,oS,(t,u)=>{setCam([0,1.0,lp(2.1,1.8,u)],[0,.9,0],.5);ROOFSET(0);LB(1);const k=ez((GT-oS-.05)/.3);
 put('CIB',0,0,0,{...ACT.seal(GT,0,k,cl((GT-oS-.3)/.4)),m:'closed'});AURA('CIB',cl((GT-oS-.3)/.5));FX.shake=GT>oS+.32&&GT<oS+.5?4:0},null,{lit:'ter'});
sfx(oE+.15,'whoosh_up',1);
shot(null,oE,(t,u)=>{setCam([0,1.3,lp(1.35,1.15,u)],[0,1.28,0],.42);ROOFSET(0);LB(1);const op=GT>oE+.22;
 put('CIB',0,0,0,{...ACT.seal(GT,0,1,1),m:op?'focus':'closed',brow:op?4:0,still:1});AURA('CIB',1);if(op){const e=eyeP('CIB'),p=CHS.CIB.sp;(FX.gls=FX.gls||[]).push([e[0]-25*p[2],e[1],60*p[2],'150,230,255',.5],[e[0]+25*p[2],e[1],60*p[2],'150,230,255',.5])}},null,{lit:'ter'});
// a explosao de fumaca e as dezenas de clones
sfx(oB,'poof_mega',1);sfx(oB+.05,'poof_multi',1);for(let i=0;i<26;i++)sfx(oB+.04+rnd(i,3.3)*.25,'poof_in',.35,(rnd(i,1.1)-.5)*1.4);
shot(null,oB,(t,u)=>{const a=lp(.2,1.9,eio((GT-oB)/(oL-oB)));orbit(a,lp(3.4,5.2,u),lp(1.4,1.8,u),[0,1.0,0],.66);ROOFSET(0,{pa:.5});LB(1);
 const cov=GT<oB+.45?1-ez((GT-oB-.1)/.35):0;
 put('CIB',0,0,0,{m:'shock',aR:-20,aL:20,still:0});
 RING.forEach(([x,z,i])=>{if(GT>oB+.3)put('K'+i,x,0,z,{m:RMOOD[i%10],aR:i%4==0?-120+15*sn(GT*9+i):undefined,look:[-x*3,0]})});
 // nuvens de cada clone + cortina inicial
 RING.forEach(([x,z,i])=>{const p=P3(x,0,z);if(p[3]>.3)fw(POOF(p[0],p[1]-150*p[2],p[2],oB+.04+rnd(i,3.3)*.25,i))});
 if(cov>0)ui(SMOKEWIPE(1-cov));FX.flash=GT<oB+.15?1-(GT-oB)/.15:0},null,{lit:'ter'});
shot(null,oL,(t,u)=>{setCam([-1.0,1.4,lp(3.7,3.5,u)],[.2,1.15,.6],.5);ROOFSET(0);LB(1);
 const tl=oL+.35;put('K0',RING[0][0],0,RING[0][1],{m:GT>tl+.2?'smirk':'blank',look:GT>tl?[-9,1]:[0,0],tilt:GT>tl?-6*ez((GT-tl)/.3):0});
 put('CIB',0,0,0,{m:'shock',still:1,tint:'blur(2px)'})},null,{lit:'ter'});
sfx(oP,'sting',1);
shot(null,oP,(t,u)=>{setCam([0,1.32,lp(1.7,1.45,u)],[0,1.29,0],.45);ROOFSET(0);LB(1);put('CIB',0,0,0,{m:'shock',still:1,extra:SWEAT(70,-290,1)});FX.punch=.05*Math.exp(-(GT-oP)*6)},null,{lit:'ter'});
// ===================== TITULO =====================
mus(oT,'titulo');sfx(oT+.05,'boom_title',1);
shot(null,oT,(t,u)=>{orbit(lp(2.2,2.8,u),lp(5.6,9.5,eio(u)),lp(1.7,4.8,eio(u)),[0,.9,0],.64);ROOFSET(0);LB(lp(1,0,u));
 put('CIB',0,0,0,{m:'awe'});RING.forEach(([x,z,i])=>put('K'+i,x,0,z,{m:RMOOD[i%10],aR:i%3==0?-130+18*sn(GT*8+i):undefined,look:[-x*3,0]}));
 ui(TITLE(oT+.15,DAY(1)[1]-.1))},'flashB',{lit:'ter'});

// ===================== DIA 1 =====================
const d1=DAYC(1);mus(d1.t0,'manha');sfx(d1.t0,'day_whoosh',1);sfx(d1.t0+.3,'birds',1);
shot('casaN',d1.t0,(t,u)=>{CASA(.05,.85,d1.t0,St('Tudo começa')+.2,{alt:1});cam([[d1.t0,.08,0,30],[St('Tudo começa'),.22,0,10]]);d1.draw()},'dip',{alt:'casaD',lit:'casa'});
// entra no quarto
const w1=St('Tudo começa'),w1e=w1+2.3;STEPS(w1+.1,w1e,9,.45,.3);sfx(w1e+.3,'yawn',.8);
shot('qto',w1,(t,u)=>{const k=cl((GT-w1)/2.3),x=lp(3.4,1.2,eio(k)),wk=GT<w1e?walk(GT,9):{};
 cam([[w1,.04,0,0],[w1e+1,.14,-40,10]]);
 put('CIB',x,0,-.5,GT>w1e+.2?{...ACT.stretch(GT),m:'sleepy',mry:GT<w1e+1.4?10:undefined}:{...wk,m:GT<w1e?'happy':'sleepy',flip:GT<w1e?-1:1});
 DUST(500,300,500,50);BEAM(330,180,.75,.3,1400,'255,240,200',.16)},'smoke');
// olhando no espelho (a camera e o espelho)
const MIRRORUI=(a=1)=>`<g opacity="${a}"><path fill-rule="evenodd" d="M0 0H1920V1080H0ZM210 60Q210 30 240 30H1680Q1710 30 1710 60V1020Q1710 1050 1680 1050H240Q210 1050 210 1020Z" fill="#6e4426"/><path fill-rule="evenodd" d="M0 0H1920V1080H0ZM236 70Q236 56 250 56H1670Q1684 56 1684 70V1010Q1684 1024 1670 1024H250Q236 1024 236 1010Z" fill="#8a5a34" opacity=".7"/><rect x="236" y="56" width="1448" height="968" fill="url(#glass)" opacity=".6"/><path d="M500 120L760 120L520 520Z" fill="#fff" opacity=".08"/><path d="M1380 700L1500 640L1500 1000L1180 1000Z" fill="#fff" opacity=".06"/></g>`;
shot('qtoE',St('Você está em casa, olhando'),(t,u)=>{camK('CIB',.35+.05*u,1.5);const t0=St('Você está em casa, olhando');
 put('CIB',1.35,0,-1.3,{m:GT<t0+1.1?'calm':'smirk',tilt:GT>t0+1.1?-5:4*sn(GT*1.6),rot:GT<t0+1.1?3*sn(GT*1.1):0,look:[0,-2]});ui(MIRRORUI())},'dip');
// o anime no celular, depois imitando os movimentos
const an0=St('quando decide fazer'),an1=an0+1.25;sfx(an0,'phone_anim',.7);
const ANIMEPH=k=>{let s=`<g transform="translate(960 540)"><rect x="-300" y="-460" width="600" height="920" rx="60" fill="#15161c" stroke="${INK}" stroke-width="10"/><rect x="-270" y="-410" width="540" height="820" rx="20" fill="#2a1d4a"/>`;
 s+=`<circle cx="0" cy="-60" r="${R2(200+20*sn(GT*6))}" fill="#ff8a1f" opacity=".5"/>`+[...Array(14).keys()].map(i=>{const a=i/14*6.283+GT*2;return`<line x1="${R2(cs(a)*160)}" y1="${R2(-60+sn(a)*160)}" x2="${R2(cs(a)*260)}" y2="${R2(-60+sn(a)*260)}" stroke="#fff" stroke-width="6" opacity=".5"/>`}).join('');
 s+=`<g transform="translate(0 120) scale(1.3)">${SIL(0,0,1,'#120c22',1)}</g><g transform="translate(0 -150)">${SEAL(1,1).replace('translate(0 0)','')}</g>`+TXT('EPISÓDIO 1',0,330,46,'#fff',{fw:800})+`<rect x="-230" y="370" width="460" height="10" rx="5" fill="#444"/><rect x="-230" y="370" width="${R2(460*k)}" height="10" rx="5" fill="#ff4d6d"/></g>`;return s};
shot('qtoE',an0,(t,u)=>{camK('CIB',.25,2);const P=[[an1,'cheer'],[an1+.7,'point'],[an1+1.4,'seal']];let o={m:'grin'};P.forEach(([tt,a])=>{if(GT>tt)o={...ACT[a](GT,0,1,0),m:a=='seal'?'focus':'grin',sq:SQ(tt,.8)}});
 put('CIB',1.35,0,-1.3,o);ui(MIRRORUI());if(GT<an1)ui(`<rect width="1920" height="1080" fill="#05040c"/>`+ANIMEPH((GT-an0)/1.25))},'dip');
// junta as maos e concentra
const jm=T('Você junta as mãos','junta',.2),ce=T('Você junta as mãos','concentra',.1);sfx(jm,'seal',.9);sfx(ce,'chakra_hum',.8);
shot('qtoE',St('Você junta as mãos'),(t,u)=>{camKA('CIB',[[St('Você junta as mãos'),.6,0,1.6],[E('Você junta as mãos'),.95,0,2.4]]);const k=ez((GT-jm+.25)/.3);
 put('CIB',1.35,0,-1.3,{...ACT.seal(GT,0,k,cl((GT-ce)/.6)),m:GT>ce?'closed':'focus'});AURA('CIB',cl((GT-ce)/.8));FX.vig=.6},'zoom');
// KAGE BUNSHIN NO JUTSU!
const kb=T('e tenta executar o famoso','Kage',0);sfx(kb,'shout_fx',1);sfx(kb-.1,'whoosh_up',.8);
shot('qto',St('e tenta executar o famoso'),(t,u)=>{camKA('CIB',[[St('e tenta executar o famoso'),.18,0,1.5],[kb,.32,0,1.2],[kb+.15,.42,0,1.1]]);FX.punch=GT>kb?.06*Math.exp(-(GT-kb)*5):0;
 put('CIB',1.2,0,-.6,{...ACT.seal(GT,0,1,GT>kb?1:.5),m:GT>kb?'angry':'focus',mry:GT>kb&&GT<kb+1.6?14+4*sn(GT*20):undefined});AURA('CIB',GT>kb?1:.5);
 if(GT>kb-.05){const sc=pop(GT,kb);ui(`<g transform="translate(960 850) rotate(-4)">`+TXT('KAGE BUNSHIN',0,0,120,OR,{sc})+TXT('NO JUTSU!',0,110,92,'#fff',{sc:pop(GT,kb+.35)})+'</g>')}},'flashB');
// nada acontece
const nd=T('Por alguns segundos','nada',0);sfx(St('Por alguns segundos'),'crickets',.9);
shot('qto',St('Por alguns segundos'),(t,u)=>{FX.still=1;camF(1150,600,.14);const pk=GT>nd+.3;
 put('CIB',1.2,0,-.6,{...ACT.seal(GT,0,1,0),m:pk?'blank':'closed',still:1,noblink:1,look:pk?[8*sn((GT-nd)*3),0]:[0,0],extra:pk?SWEAT(74,-290,cl((GT-nd-.6)/.3)):''})},'pull');
// a explosao de fumaca ao lado
const ex1=T('Mas, de repente','explosão',.1);PIN(ex1,1.1,.3);sfx(ex1+.02,'sting_small',.6);
const ap1=St('existe alguém exatamente')+.15;
shot('qto',St('Mas, de repente'),(t,u)=>{camKA('CIB',[[St('Mas, de repente'),.12,2,2],[ex1,.16,3,2],[ap1,.28,5,2],[E('existe alguém exatamente'),.34,5.5,2]]);FX.shake=GT>ex1&&GT<ex1+.3?10*(1-(GT-ex1)/.3):0;
 const jb=GT>ex1+.05;put('CIB',jb?1.0:1.2,0,-.6,{...(jb?{m:'shock',aR:-40,aL:40}:ACT.seal(GT,0,1,0)),sq:SQ(ex1+.05,1.2),still:jb?0:1});
 const p=P3(2.2,0,-.7);if(GT>ap1-.6)put('K0',2.2,0,-.7,{...ACT.seal(GT,0,1,0),m:'closed',op:cl((GT-ap1+.6)/.6)});
 fw(POOF(p[0],p[1]-150*p[2],p[2],ex1,2,{life:ap1-ex1+.5,big:1.15}))});
// mesma aparencia, voz, lembrancas, personalidade
const mA=T('Mesma aparência','aparência',0),mV=T('Mesma aparência','voz',0),mL=T('mesmas lembranças','lembranças',0),mP=T('mesmas lembranças','personalidade',0);
[mA,mV,mL,mP].forEach((t,i)=>sfx(t,'tick_ui',.7));sfx(mA,'scan',.6);
shot('qtoE',St('Mesma aparência'),(t,u)=>{camM(['CIB','K0'],.22,2);const sc=GT>mA&&GT<mA+1;
 const both=(k,x)=>{let o={m:'blank'};if(GT>mV&&GT<mV+1.2)o={m:'talk',talk:.8};if(GT>mL&&GT<mP)o={m:'think',...ACT.think(GT)};if(GT>mP)o={...ACT.think(GT),m:'grin',aR:110+8*sn(GT*14)};put(k,x,0,-1.3,o)};
 both('CIB',.85);both('K0',1.95);
 if(sc){const y=lp(140,940,(GT-mA));ui(`<rect x="420" y="${R2(y)}" width="1080" height="8" fill="#9ff6ff" opacity=".8"/><rect x="420" y="${R2(y-60)}" width="1080" height="60" fill="#9ff6ff" opacity=".12"/>`)}
 if(GT>mL&&GT<mP+.2){const a=SC(eyeP('CIB')),b=SC(eyeP('K0'));ui(THOUGHT(a[0]+40,a[1]-120,1.2,'heart',mL)+THOUGHT(b[0]+40,b[1]-120,1.2,'heart',mL))}
 [['APARÊNCIA',mA],['VOZ',mV],['LEMBRANÇAS',mL],['PERSONALIDADE',mP]].forEach(([s,t0],i)=>ui(TAG(1700,180+i*72,s+' ✓','#5bd17a',t0,1,1.1)))},'wl');
// paralisado
shot('qtoE',St('Você fica completamente paralisado'),(t,u)=>{camKA('CIB',[[St('Você fica completamente paralisado'),.6,0,.7],[E('Você fica completamente paralisado'),.85,0,.5]]);FX.still=1;
 put('CIB',.85,0,-1.3,{m:'shock',still:1,extra:SWEAT(74,-292,1)+SWEAT(-70,-270,.8)});put('K0',1.95,0,-1.3,{m:'blank',tint:'blur(3px)'})},'zoom');
// o clone olha e pergunta
const ol=T('O clone olha para você','olha',0);
shot('qtoE',St('O clone olha para você'),(t,u)=>{camKA('K0',[[St('O clone olha para você'),.62,0,.8],[E('Cara, o que acabou'),.72,0,.7]]);
 const tk=GT>St('Cara, o que acabou'),v=vox(GT);
 put('K0',1.95,0,-1.3,{m:tk?'talk':'blank',look:GT>ol?[-10,0]:[0,0],tilt:GT>ol?-5:0,talk:tk?1:0,lip:cl(v*1.6),gest:tk?1:0,aR:tk?-50-20*v:undefined,aL:tk?50+20*v:undefined});
 put('CIB',.85,0,-1.3,{m:'shock',tint:'blur(3px)',still:1});
 if(tk){const w=PWD[PI('Cara, o que acabou')],n=w.filter(x=>x[1]<=GT).length;
  // fala em ate duas linhas, com o balao do tamanho do texto (antes a frase inteira vazava para fora do balao)
  const ws=w.slice(0,n).map(x=>x[0]),L=[[]];ws.forEach(x=>{const cur=L[L.length-1];if(cur.length&&(cur.join(' ')+' '+x).length>19)L.push([x]);else cur.push(x)});
  const mx=Math.max(...L.map(l=>l.join(' ').length)),pw=Math.max(300,mx*25+90),ph=70+52*L.length;
  ui(`<g transform="translate(560 ${R2(190+26*(L.length-1))})">`+PANEL(0,0,pw,ph,1,'#fff')+L.map((l,i)=>TXT(l.join(' '),0,16+52*(i-(L.length-1)/2),44,INK,{nost:1})).join('')+'</g>')}},'wr');
// nao e ilusao: o cutucao
const ilu=T('Naquele momento, você percebe','ilusão',0);sfx(ilu+.15,'boop',.9);
shot('qtoE',St('Naquele momento, você percebe'),(t,u)=>{camM(['CIB','K0'],.3,1.6);const pk=ez((GT-ilu+.35)/.35)*(1-ez((GT-ilu-.9)/.3));
 put('CIB',.95,0,-1.3,{m:GT<ilu?'think':'wow',aR:lp(4,-80,pk),fr:'R'});put('K0',1.85,0,-1.3,{m:GT>ilu+.15&&GT<ilu+1?'angry':'blank',sq:SQ(ilu+.15,1),tilt:GT>ilu+.15?6:0});
 if(GT>ilu)ui(BIG('NÃO É ILUSÃO',960,170,84,'#fff',ilu+.1,E('Naquele momento, você percebe')+.4))},'wl');
// copia fisica: toca aqui
const tf=T('Você acabou de criar uma cópia','física',0);sfx(tf,'clap',1);
shot('qto',St('Você acabou de criar uma cópia'),(t,u)=>{camM(['CIB','K0'],lp(.2,.34,eio(u)),1.8);const k=ez((GT-tf+.4)/.35);
 put('CIB',1.0,0,-.6,{m:GT>tf?'happy':'grin',pose:AP(ST0(GT,0),{sab:[9,lp(10,128,k)],shf:[6,lp(6,24,k)],el:[12,lp(10,34,k)]})});put('K0',1.7,0,-.6,{m:GT>tf?'happy':'grin',pose:AP(ST0(GT,1),{sab:[lp(10,128,k),9],shf:[lp(6,24,k),6],el:[lp(10,34,k),12]})});
 if(GT>tf&&GT<tf+.4){const A=CHS.CIB.hd,B=CHS.K0.hd,a=A&&B?[(A[0]+B[0])/2,(A[1]+B[1])/2+A[2]*2.4]:P3(1.35,1.0,-.6);fw(`<g transform="translate(${R2(a[0])} ${R2(a[1])}) scale(${R2(pop(GT,tf),3)})">`+TXT('PLAFT!',0,0,70,YL)+'</g>');FX.punch=.04}
 ui(BIG('CÓPIA FÍSICA',960,975,90,OR,tf+.2,E('Você acabou de criar uma cópia')+.3))},'wr');
// pensar, falar, andar, tarefas
const pP=T('E o mais impressionante','pensar',0),pF=T('falar, andar e realizar','falar',0),pA=T('falar, andar e realizar','andar',0),pT=T('falar, andar e realizar','tarefas',0);
sfx(pA+2.25,'book_take',.7);
shot('qto',St('E o mais impressionante'),(t,u)=>{cam([[St('E o mais impressionante'),.08,0,20],[pA,.12,60,20],[pT+1,.16,160,30]]);
 const wk=GT>pA&&GT<pA+2.2,kk=eio((GT-pA)/2.2),x=GT<pA?1.7:lp(1.7,0,kk);
 let o={m:'happy'};if(GT>pP&&GT<pF)o={...ACT.think(GT),m:'think'};if(GT>pF&&GT<pA)o={m:'talk',talk:1,gest:1};if(wk)o={...walk(GT,9),m:'happy',flip:-1};if(GT>pA+2.2)o=GT>pT+.3?{...ACT.read(GT,0),m:'read'}:{m:'happy',aR:-100};
 put('K0',x,0,GT<pA?-.6:lp(-.6,-2.0,kk),o);put('CIB',2.1,0,-.3,{m:'awe',look:[-8,0]});
 const h=headP('K0');if(GT>pP&&GT<pF+.2)fw(THOUGHTK('K0',CHS.K0.sp[2]*1.6,'idea',pP));if(GT>pF&&GT<pA)fw(`<g transform="translate(${R2(h[0]+90*CHS.K0.sp[2])} ${R2(h[1]-20)})">`+TXT('blá blá',0,0,40,'#fff')+'</g>');
 [['PENSAR',pP],['FALAR',pF],['ANDAR',pA],['FAZER TAREFAS',pT]].forEach(([s,t0],i)=>ui(TAG(880,170+i*80,s,'#9ff6ff',t0,1,1)))},'wl');
// a regra: o clone e voce (espaco da mente)
mus(St('Mas existe uma regra importante'),'regra');sfx(St('Mas existe uma regra importante'),'low_boom',.9);
const MINDSET=(o={})=>{FX.bg=c=>MIND(c,GT,o);FX.bgfix=1};
const PX=(k,x,y,s,o={})=>put(k,0,0,0,{px:[x,y],ku:s,...o});
const ev=St('Ele é você');
shot(null,St('Mas existe uma regra importante'),(t,u)=>{MINDSET();LB(1);cam([[St('Mas existe uma regra importante'),.0,0,0],[E('Ele é você'),.1,0,0]]);
 const mg=ez((GT-ev)/.8),xc=lp(1260,960,mg);PX('CIB',lp(660,960,mg),900,1.65,{m:GT>ev+.8?'awe':'focus'});if(mg<.98)PX('K0',xc,900,1.65,{m:'focus',op:1-ez((GT-ev-.5)/.4)});
 ui(BIG('UMA REGRA IMPORTANTE',960,150,84,'#fff',St('Mas existe uma regra importante')+.2,St('O clone não é uma pessoa')));
 const nd=T('O clone não é uma pessoa','diferente',0);if(GT>St('O clone não é uma pessoa')&&GT<ev+.2)ui(BIG(GT<nd?'≠':'=',960,640,200,GT<nd?RD:GR,St('O clone não é uma pessoa')+.1,ev+.2));
 if(GT>ev)ui(BIG('ELE É VOCÊ',960,170,110,OR,ev+.2,E('Ele é você')+.5));if(GT>ev+.4)(FX.gls=FX.gls||[]).push([960,520,520*mg,'160,230,255',.35*(1-ez((GT-ev-.8)/.8))])},'dip',{lit:'mind'});
// tudo o que sabe, ele tambem sabe
const ts=St('Tudo o que sabe');
shot(null,ts,(t,u)=>{MINDSET({c0:'#21307a'});cam([[ts,.0,0,0],[E('Tudo o que sabe'),.06,0,0]]);PX('CIB',620,900,1.5,{m:'calm'});PX('K0',1300,900,1.5,{m:'calm'});
 const a=SC(eyeP('CIB')),b=SC(eyeP('K0'));const k=ez((GT-ts-.2)/.5);ui(`<path d="M${R2(a[0])} ${R2(a[1]-80)}Q960 ${R2(a[1]-330)} ${R2(b[0])} ${R2(b[1]-80)}" stroke="#9ff6ff" stroke-width="8" fill="none" stroke-dasharray="${R2(1400*k)} 2000" opacity=".8"/>`);
 ['math','eng','heart'].forEach((ic,i)=>{const t0=ts+.3+i*.45;ui(THOUGHT(a[0]-30+i*0,a[1]-110-i*0,1.2,ic,t0,GT<t0+.45||i==2?1:0)+THOUGHT(b[0]-30,b[1]-110,1.2,ic,t0,GT<t0+.45||i==2?1:0))})},'wu',{lit:'mind'});
// quando desaparece: experiencias voltam
const dz=T('E quando desaparece','desaparece',0);POUT(dz,1,.3);sfx(dz+1.2,'mem_arrive',.9);sfx(dz+.1,'mem_flow',.8);
shot('qto',St('E quando desaparece'),(t,u)=>{camM(['CIB'],lp(.16,.3,eio(u)),2,4);
 put('CIB',.75,0,-.5,{m:GT>dz+1.2?'wow':'focus',sq:SQ(dz+1.2,.7)});CLN('K0',1.85,0,-.6,null,dz,{m:'happy',aR:-120});
 const a=chestP('K0'),h=headP('CIB');if(GT>dz)MEM(a[0],a[1],h[0],h[1]+40,dz+.1,1.1,CHS.CIB.sp[2]*1.8,['book','idea','heart','ok'],1);if(GT>dz+1.2)AURA('CIB',1-cl((GT-dz-1.2)/1.5))},'smoke');
// dividir tarefas sem dividir a consciencia
const dt=T('você pode dividir suas tarefas','dividir',0),dc=T('você pode dividir suas tarefas','consciência',0);sfx(dt,'split',.8);sfx(dc,'shine',.8);
shot('qto',St('Isso significa que, pela primeira'),(t,u)=>{camF(940,560,.18);FX.dark=.25;
 FX.ax=640;put('CIB',.6,0,-.6,{m:GT>dc?'awe':'focus'});const p=P3(.6,0,-.6),h=headP('CIB'),hs=SC(CHS.CIB.hd||[960,400,60]),ss=(CHS.CIB.hd?CHS.CIB.hd[2]:60)*XF.s/62,sx=1360,sy=hs[1]+320*ss;
 ui(SIL(sx,sy,ss,'#5fd0ff',.85*cl((GT-dt)/.5),0));
 const TK=['Estudar','Arrumar','Pesquisar','Treinar'],k=ez((GT-dt)/.6);TK.forEach((s,i)=>{const x0=560+i*270,y0=975,tx=i%2?Math.min(sx+300,1690):Math.max(hs[0]-300,190),ty=hs[1]-40+(i>>1)*72;ui(TAG(lp(x0,tx,k),lp(y0,ty,k),s,['#ffd23f','#9ff6ff','#ff9ec0','#9dffb0'][i],St('Isso significa que, pela primeira')+.2+i*.15,1,1))});
 if(GT>dc){const h2=SC(h);const g=.5+.5*sn(GT*4);ui(`<circle cx="${R2(h2[0])}" cy="${R2(h2[1]-60)}" r="${R2(46+6*g)}" fill="#bff4ff" stroke="${INK}" stroke-width="7"/><circle cx="${R2(h2[0])}" cy="${R2(h2[1]-60)}" r="22" fill="#fff"/>`+(h2[1]-140>64?TXT('UMA SÓ CONSCIÊNCIA',h2[0],h2[1]-140,40,'#fff',{sc:pop(GT,dc)}):TXT('UMA SÓ CONSCIÊNCIA',h2[0]+70,h2[1]-46,40,'#fff',{sc:pop(GT,dc),anchor:'start'})));(FX.gl=FX.gl||[]).push([h[0],h[1]-60,200,'160,230,255',.5])}},'wl');
// a descoberta muda a rotina
shot('qto',St('E essa descoberta mudaria'),(t,u)=>{camKA('CIB',[[St('E essa descoberta mudaria'),.5,0,2],[E('E essa descoberta mudaria')+.6,.05,0,0]]);
 put('CIB',.9,0,-.6,{...ACT.hands(GT,0)});DUST(700,300,700,40);BEAM(330,180,.75,.3,1400,'255,240,200',.14)},'pull');

// ===================== DIA 2 =====================
const d2=DAYC(2);mus(d2.t0,'leve');sfx(d2.t0,'day_whoosh',1);sfx(d2.t0+1,'rooster',.6);
shot('casaN',d2.t0,(t,u)=>{CASA(0,.9,d2.t0,St('No segundo dia')+.3,{alt:1});cam([[d2.t0,.05,0,0],[St('No segundo dia'),.18,0,30]]);d2.draw();
 ui(CLOCKF(1700,190,80,lp(22,31,eio((GT-d2.t0)/3)),fade(d2.t0)*fadeO(St('No segundo dia'))))},'dip',{alt:'casaD',lit:'casa'});
const k2=St('No segundo dia'),k2s=T('No segundo dia','testar',0),k2p=T('No segundo dia','simples',.2);STEPS(k2,k2+1.8,8,.45,-.3);SEALS(k2s+.3,.8);PIN(k2p,1,.4);
shot('coz',k2,(t,u)=>{KCH();cam([[k2,.06,0,20],[E('No segundo dia'),.16,-60,40]]);const x=lp(-2.1,-.4,eio((GT-k2)/1.8)),wk=GT<k2+1.8;
 put('CIB',x,0,-.1,{...(wk?{...walk(GT,8),m:'sleepy',flip:1}:GT>k2s+.2?{...ACT.seal(GT,0,ez((GT-k2s-.2)/.25),1),m:'focus'}:{...ACT.stretch(GT)}),top:1});
 CLN('K0',2.0,0,-1.35,k2p,null,{m:'happy',...SEAT,aR:-110})},'dip');
// cadeira da mesinha da cozinha (o clone sentado ficava no ar): desenhada em 3D atras de quem senta
const KCH=(x=2.0,z=-1.35)=>{const P=(a,b,c)=>P3(a,b,c),q=(pts,f,sw=4)=>`<path d="M${pts.map(p=>R2(p[0])+' '+R2(p[1])).join('L')}Z" fill="${f}" stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round"/>`;
 const x0=x-.21,x1=x+.21,z0=z-.2,z1=z+.22,sy=.55,s=P(x,sy,z)[2];let o='';
 [[x0,z0],[x1,z0],[x0,z1],[x1,z1]].forEach(([a,c])=>{const p=P(a,0,c),r=P(a,sy,c);o+=`<path d="M${R2(p[0])} ${R2(p[1])}L${R2(r[0])} ${R2(r[1])}" stroke="${INK}" stroke-width="${R2(s*.07+4)}" stroke-linecap="round"/><path d="M${R2(p[0])} ${R2(p[1])}L${R2(r[0])} ${R2(r[1])}" stroke="#3b3b46" stroke-width="${R2(s*.07)}" stroke-linecap="round"/>`});
 o+=q([P(x0,sy,z0),P(x1,sy,z0),P(x1,1.02,z0-.03),P(x0,1.02,z0-.03)],'#e0b22c');
 o+=q([P(x0,sy-.05,z1),P(x1,sy-.05,z1),P(x1,sy,z1),P(x0,sy,z1)],'#c9981e')+q([P(x0,sy,z0),P(x1,sy,z0),P(x1,sy,z1),P(x0,sy,z1)],'#f4c430');
 sprite(o,0,0,1,P(x,.4,z-.25)[3],'C12')};
const ILH=.3; // atras da ilha da cozinha: sobe o personagem (o balcao cobria ate o queixo)
// preparando o cafe enquanto o clone estuda (travelling lateral)
const cf=St('Enquanto você prepara o café'),cfc=T('seu clone começa a estudar','clone',0);sfx(cf+.2,'sizzle',.9);
shot('coz',cf,(t,u)=>{KCH();{const A=HDK('CIB'),B=HDK('K0');if(A&&B){const k=eio(cl((GT-cfc+.2)/1));camF(lp(A[0],B[0],k),lp(A[1]+1.4*A[2],B[1]+1.6*B[2],k),lp(1.15,1.2,u))}}
 put('CIB',-1.4,ILH,-1.6,ACT.cook(GT));put('K0',2.0,0,-1.35,{...ACT.read(GT,0),...SEAT})},'wr');
// pega o livro, abre o computador, exercicios
const lv=T('Ele pega um livro','livro',0),pc=T('Ele pega um livro','computador',0),exs=T('e tenta resolver exercícios','exercícios',0),hrs=T('e tenta resolver exercícios','horas',0);sfx(lv,'book_take',.8);sfx(pc,'laptop_open',.8);sfx(exs+.2,'typing',.7);
const LAPS=(k,scr='#5d8bff')=>`<g><path d="M-110 0L110 0L124 18L-124 18Z" fill="#b9bdc9" ${S5}/><g transform="scale(1 ${R2(Math.max(.05,k),3)})"><rect x="-110" y="-150" width="220" height="150" rx="10" fill="#cfd3de" ${S5}/><path d="M-10-86Q0-100 10-86Q14-70 0-62Q-14-70-10-86Z" fill="#9aa0b2"/></g></g>`;
shot('cozM',St('Ele pega um livro'),(t,u)=>{KCH();cam([[St('Ele pega um livro'),.08,0,40],[exs,.2,0,60]]);
 const rd=GT>lv+.25;put('K0',2.0,0,-1.35,{...(rd&&GT<pc?ACT.read(GT,0):GT>pc?ACT.type(GT):{m:'happy',aR:lp(4,-80,ez((GT-lv+.2)/.3))}),...SEAT});
 const p=P3(2.0,.78,-.75);sprite(LAPS(ez((GT-pc)/.4)),p[0]-60*p[2],p[1],p[2]*.55,0,'C',0,1,1);
 if(GT>exs){const k=cl((GT-exs)/(E('e tenta resolver exercícios')-exs));ui(BEZEL(SCR_MATH(k,0),ez((GT-exs)/.3)));if(GT>hrs)ui(CLOCKF(1640,180,70,10+(GT-hrs)*3,fade(hrs)))}},'wl');
// tudo parece perfeito
shot('coz',St('No início, tudo parece perfeito'),(t,u)=>{KCH();camK('K0',lp(.95,1.15,eio(u)),1.6,-.6);
 put('CIB',-1.4,ILH,-1.6,{...ACT.cook(GT),m:'happy'});put('K0',2.0,0,-1.35,{...ACT.write(GT,1),...SEAT,m:'happy'});BEAM(1150,250,2.0,.35,1300,'255,236,190',.2);DUST(1100,500,500,40)},'dip');
const vt=T('Você está fazendo uma tarefa','tarefa',0),ov=T('enquanto outra versão sua','outra',0);
shot('coz',St('Você está fazendo uma tarefa'),(t,u)=>{KCH();{const A=HDK('CIB'),B=HDK('K0');if(A&&B){const k=eio(cl((GT-ov+.2)/.8));camF(lp(A[0],B[0],k),lp(A[1]+1.4*A[2],B[1]+1.6*B[2],k),1.1)}}
 put('CIB',-1.4,ILH,-1.6,{...ACT.cook(GT),m:'happy'});put('K0',2.0,0,-1.35,{...ACT.read(GT,1),...SEAT});
 const a=headP('CIB'),b=headP('K0');const kk=eio(cl((GT-ov+.2)/.8));fw(TAGW(a[0],a[1]-85,'VOCÊ: CAFÉ','#ffd23f',vt,1-cl(kk*2.5))+TAGW(b[0],b[1]-85,'CLONE: ESTUDO','#9ff6ff',ov,cl(kk*2.5-1.5)))},'wl');
// percebe uma coisa importante
shot('cozI',St('Mas logo percebe'),(t,u)=>{camK('CIB',.3,1.2);put('CIB',-1.3,ILH,-1.6,{...ACT.think(GT),m:'think',look:[10,-2]})},'zoom');
// o conhecimento nao aparece magicamente
const mg2=T('O clone não faz o conhecimento','magicamente',0),cb=T('O clone não faz o conhecimento','cabeça',0);sfx(mg2,'magic',.8);sfx(cb+.1,'buzz',.9);
shot('cozI',St('O clone não faz o conhecimento'),(t,u)=>{camK('CIB',.3,1.2);put('CIB',-1.3,ILH,-1.6,{m:GT<cb?'awe':'blank',look:[0,-8]});const h=headP('CIB');
 if(GT>mg2-.3&&GT<cb+.3)for(let i=0;i<6;i++){const k=cl((GT-mg2+.3-i*.12)/.7);if(k>0&&k<1)fw(`<g transform="translate(${R2(lp(h[0]+(i-2.5)*220,h[0],eio(k)))} ${R2(lp(h[1]-300,h[1],eio(k)))}) scale(${R2(1.2*(1-k*.5),3)})"><circle r="34" fill="#16204a" stroke="#ffd23f" stroke-width="4"/>${IC[['math','book','eng','idea','code','chart'][i]]?IC[['math','eng','idea','code','chart','math'][i]](.8):''}</g>`)}
 if(GT>cb)ui(XMARK(SC(h)[0],SC(h)[1]-60,1.2,cb)+BIG('NÃO É MÁGICA',960,950,80,'#fff',cb+.15,E('O clone não faz o conhecimento')+.4))},'pull');
// estudar, errar, pesquisar, entender
const sE=T('Ele precisa estudar','estudar',0),sR=T('errar','errar',0),sP=T('pesquisar e entender','pesquisar',0),sN=T('pesquisar e entender','entender',0);sfx(sR+.05,'wrong',.9);sfx(sP,'click',.6);sfx(sN,'ding',.9);
shot('cozM',St('Ele precisa estudar'),(t,u)=>{KCH();camK('K0',.26,1.4);let o={...ACT.read(GT,0)};if(GT>sR)o={m:'angry',aR:-130,aL:130,extra:SWEAT(70,-290)};if(GT>sP)o=ACT.phone(GT);if(GT>sN)o=ACT.eureka(GT);
 put('K0',2.0,0,-1.35,{...o,...SEAT});const h=headP('K0'),s=CHS.K0.sp[2]*1.7;
 if(GT>sR&&GT<sP)fw(THOUGHTK('K0',s,'x',sR));if(GT>sP&&GT<sN)fw(THOUGHTK('K0',s,'search',sP));if(GT>sN)fw(THOUGHTK('K0',s,'idea',sN));
 [['ESTUDAR',sE],['ERRAR',sR],['PESQUISAR',sP],['ENTENDER',sN]].forEach(([w,t0],i)=>ui(TAG(220,200+i*70,w,['#9ff6ff','#ff9ea8','#ffd23f','#9dffb0'][i],t0,1,1.1)))},'wr');
// enquanto voce faz suas atividades, ele aprende
const ap2=T('ele também está aprendendo','aprendendo',0);
shot('coz',St('A diferença é que, enquanto'),(t,u)=>{KCH();{const A=HDK('CIB'),B=HDK('K0');if(A&&B){const k=eio(cl((GT-St('A diferença é que, enquanto')-1.2)/1.6));camF(lp(A[0],B[0],k),lp(A[1]+1.4*A[2],B[1]+1.6*B[2],k),1.05)}}
 put('CIB',-1.4,ILH,-1.6,ACT.drink(GT));put('K0',2.0,0,-1.35,{...ACT.write(GT,2),...SEAT});const b=headP('K0');
 {const hd=CHS.K0.hd;if(hd)fw(BAR(hd[0]-hd[2]*1.3-300,hd[1]-hd[2]*.1,300,cl((GT-St('A diferença é que, enquanto'))/5.5),'APRENDENDO','#5bd17a',fade(St('A diferença é que, enquanto')+.3)))}},'wl');
// desfaz o clone: experiencias voltam
const dzf=T('E quando decide desfazê-lo','desfazê',.2);SEALS(dzf-.4,.8);POUT(dzf,1,.4);sfx(dzf+.15,'mem_flow',.9);sfx(dzf+1.4,'mem_arrive',1);
shot('coz',St('E quando decide desfazê-lo'),(t,u)=>{KCH();cam([[St('E quando decide desfazê-lo'),.12,0,30],[E('todas as experiências daquele'),.28,300,80]]);
 put('CIB',-1.4,ILH,-1.6,{...(GT<dzf+.3?ACT.seal(GT,0,ez((GT-dzf+.5)/.25),1):{}),m:GT>dzf+1.4?'wow':'focus',sq:SQ(dzf+1.4,.7)});CLN('K0',2.0,0,-1.35,null,dzf,{...ACT.write(GT,0),...SEAT});
 const a=chestP('K0'),h=headP('CIB');if(GT>dzf)MEM(a[0],a[1]-40,h[0],h[1]+40,dzf+.15,1.25,CHS.CIB.sp[2]*1.8,['math','book','x','ok','idea'],2);if(GT>dzf+1.4)AURA('CIB',1-cl((GT-dzf-1.4)/1.5))},'wr');
// sente como se tivesse participado
const MEMPIC=(x,y,s,a,ic,rot)=>a<=.01?'':`<g transform="translate(${R2(x)} ${R2(y)}) rotate(${rot}) scale(${R2(s,3)})" opacity="${R2(a,2)}"><rect x="-120" y="-90" width="240" height="190" fill="#f4efe6" stroke="${INK}" stroke-width="6"/><rect x="-104" y="-74" width="208" height="130" fill="#3a3a62"/><g transform="translate(0 -10)">${IC[ic](1.5)}</g></g>`;
shot('cozI',St('Você sente como se tivesse'),(t,u)=>{camKA('CIB',[[St('Você sente como se tivesse'),.25,0,1.5],[E('Você sente como se tivesse'),.38,0,1]]);FX.dark=.2;
 put('CIB',-1.3,ILH,-1.6,{m:'closed',still:0});const h=headP('CIB');
 [['math',-420,-180,-8],['book',380,-220,6],['ok',-300,120,5],['idea',420,80,-6]].forEach(([ic,dx,dy,r],i)=>{const t0=St('Você sente como se tivesse')+.3+i*.55;ui(MEMPIC(CX+dx,CY+dy-20*ez((GT-t0)/2),1,cl((GT-t0)/.4)*.95,ic,r))});(FX.gls=FX.gls||[]).push([h[0],h[1],300,'255,220,150',.25])},'dip');
// um pequeno problema: cansaco e chakra dividido
mus(St('Mas existe um pequeno problema'),'tensao_leve');sfx(St('Mas existe um pequeno problema'),'low_boom',.6);
shot('coz',St('Mas existe um pequeno problema'),(t,u)=>{camK('CIB',.25,2);put('CIB',-1.4,ILH,-1.6,{m:'blank',rot:4*sn(GT*2),tilt:6*sn(GT*1.7)})},'pull');
const cn=T('você começa a sentir um cansaço','cansaço',0);sfx(cn,'heartbeat',.8);
shot('cozI',St('Depois de passar muito tempo'),(t,u)=>{camKA('CIB',[[St('Depois de passar muito tempo'),.3,0,1.5],[E('você começa a sentir um cansaço'),.5,0,.8]]);const k=cl((GT-St('Depois de passar muito tempo'))/6);FX.dark=.25*k;FX.vig=.45+.3*k;
 put('CIB',-1.3,ILH,-1.6,{m:k>.5?'tired':'strain',rot:3*sn(GT*1.5),extra:SWEAT(74,-290,k)});ui(CHAKRA(80,90,1-.5*ez(k)))},'zoom');
const dv=T('Seu corpo não está acostumado','dividir',0);sfx(dv,'split',.9);
shot(null,St('Seu corpo não está acostumado'),(t,u)=>{MINDSET({c0:'#14306a'});const k=ez((GT-dv)/.6);
 ui(SILCH(lp(960,700,k),900,1.6,lp(1,.5,k),1,'ca')+(k>0?SILCH(1220,900,1.6,.5,k,'cb'):''));if(GT>dv)ui(BIG('CHAKRA ÷ 2',960,180,96,'#9ff6ff',dv+.1,E('Seu corpo não está acostumado')+.4));
 ui(TXT('a energia é dividida igualmente entre você e o clone',960,1010,34,'#cfe8ff',{op:fade(dv+.4),fw:800}))},'dip',{lit:'mind'});
shot('cozM',St('E isso significa que o poder'),(t,u)=>{KCH();camK('CIB',.2,2);put('CIB',2.0,0,-1.35,{...SEAT,m:'tired',rot:2*sn(GT)});ui(BIG('⚠  USE COM CUIDADO',960,975,76,YL,St('E isso significa que o poder')+.4,E('E isso significa que o poder')+.4))},'wl');
// mesmo assim: a grande vantagem
mus(St('Mesmo assim, você acaba de descobrir'),'leve');
const um=T('Você pode transformar momentos','uma',0),ou=T('em oportunidades para avançar','outra',0);sfx(ou,'shine',.8);
shot('coz',St('Mesmo assim, você acaba de descobrir'),(t,u)=>{cam([[St('Mesmo assim, você acaba de descobrir'),.1,-200,40],[E('em oportunidades para avançar'),.18,-260,60]]);BEAM(1150,250,2.0,.35,1300,'255,236,190',.2);
 put('CIB',.7,0,-.3,{...ACT.drink(GT),m:GT>St('Mesmo assim, você acaba de descobrir')+1?'hope':'calm'});
 const k1=ez((GT-um)/.5),k2=ez((GT-ou)/.6),y=880;if(k1>0){ui(PANEL(960,y,1000,250,k1)+`<g opacity="${R2(k1,2)}"><circle cx="560" cy="${y}" r="38" fill="#ffd23f" stroke="${INK}" stroke-width="6"/>`+TXT('1 momento',560,y+80,30,'#fff',{fw:800})+`<path d="M610 ${y}H${R2(lp(610,1000,k2))}" stroke="#fff" stroke-width="10"/></g>`)}
 if(k2>0)ui(`<g opacity="${R2(k2,2)}"><path d="M1000 ${y}Q1080 ${y} 1120 ${y-50}H1360M1000 ${y}Q1080 ${y} 1120 ${y+50}H1360" stroke="#fff" stroke-width="10" fill="none"/>`+TAG(1300,y-50,'café','#ffd23f',ou)+TAG(1300,y+50,'estudo','#9ff6ff',ou+.15)+TXT('2 avanços',1150,y-80,30,'#9dffb0',{fw:800})+'</g>')},'wr');
