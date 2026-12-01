// =====================================================================
//  PLANOS DE CIENCIA E HISTORIA: CO2 (pulmoes, alveolos, sangue, cerebro), os cacadores, samurais
//  (rolo de pintura, zanshin, kime), bambuzal, pesquisa (acampamento), raio-x dos musculos, fibras,
//  fisica do golpe e o "desbloqueio" imaginado.
// =====================================================================
const GLS_=(S,c,o={})=>{FX.gl={...S,cam:c,split:null,post:{bloom:.7,thr:.85,dof:o.dof||0,focus:o.focus||3,...(o.post||{})}}};
// ---------- C) por que deu tontura: CO2 ----------
shot(ps(3)-.05,(t,u)=>{// pulmoes respirando rapido (hiperventilacao), camera se aproxima da traqueia
 const k=eio(u),c=CAMS([lp(.9,.25,k),lp(1.35,1.75,k),lp(4.4,2.3,k)],[0,lp(1.3,1.55,k),0],.72);const ph=GT*2*Math.PI*3.2,br=.5+.5*sn(ph);
 GLS_(CORPO.lungs(GT,{br,extra:s=>GL3.parts([...CORPO.airFlow(GT,ph,3.2,{n:70}),...CORPO.bokeh(GT,[0,1.3,-1],40,3,[1,.5,.6],{a:.25})])}),c,{post:{bloom:.9}});
 ui(UI.card(CX,300,'PULMÕES',52,'#e2557a',ob(GT,ps(3)+.15,.3)*(1-cl((GT-T(3,'rápido',0)+.1)/.2))));
 ui(UI.breathWave(80,1530,560,90,ph,3.2,'RESPIRAÇÃO','RÁPIDA',ob(GT,ps(3)+.3,.3),'#ff7a5a'));FX.capy=1380;FX.vig=.55},{lit:'holo',tin:'zoom'});
shot(T(3,'rápido',0)-.05,(t,u)=>{// alveolos: o CO2 (laranja) sai em excesso; o O2 (ciano) entra
 const k=eio(u),an=lp(-.4,.35,k),c=CAMS([Math.sin(an)*3.3,lp(.75,.5,k),Math.cos(an)*3.3],[-.15,.2,0],.78);const hv=cl((GT-T(3,'elimina',0)+.3)/.6);
 GLS_(CORPO.alveoli(GT,{hv,br:.5+.5*sn(GT*20),extra:s=>GL3.parts(CORPO.bokeh(GT,[0,0,-1.5],30,3,[1,.5,.6],{a:.2}))}),c,{post:{bloom:.8}});
 ui(UI.tag3(.1,.55,.25,'O₂ entra','#1aa7d9',{a:ob(GT,T(3,'rápido',0)+.2,.3),dx:220,dy:-260,sz:44}));
 ui(UI.tag3(-.8,.8,0,'CO₂ sai','#ff7a1a',{a:ob(GT,T(3,'carbônico',0)-.1,.3),dx:-120,dy:-330,sz:52}));
 ui(UI.card(CX,1560,'CO₂ EM EXCESSO',60,'#ff5a1a',ob(GT,T(3,'elimina',0)+.15,.3)));FX.capy=1380;FX.vig=.55},{lit:'holo',tin:'zoom'});
shot(T(3,'demais',0,1)-.05,(t,u)=>{// dentro do vaso: pouco CO2 no sangue -> pH sobe (alcalose)
 const k=eio(u),c=CAMS([.1*sn(GT),.05,lp(2,-4,k)],[0,0,lp(-6,-12,k)],.95);const lo=cl((GT-T(3,'demais',0,1))/1.3);
 GLS_(CORPO.vessel(GT,{co2:lp(.7,.08,lo),flow:1.4}),c,{post:{bloom:.7}});
 ui(UI.bar(80,330,560,lp(.75,.12,lo),'CO₂ NO SANGUE','#ff7a1a',ob(GT,T(3,'demais',0,1)+.05,.3)));
 ui(UI.gauge(CX,1300,210,lp(.48,.86,lo),'pH DO SANGUE',{a:ob(GT,T(3,'sangue',0),.3),lo:'ÁCIDO',hi:'ALCALINO',mid:lo<.5?'7,4':'7,6 ↑',midc:lo<.5?'#fff':'#ff8a7a'}));FX.capy=1690;FX.vig=.5},{lit:'holo',tin:'wd'});
shot(T(3,'corpo',0)-.35,(t,u)=>{// cerebro: arterias se estreitam (vasoconstricao), menos sangue -> tontura
 const k=eio(u),an=lp(1.25,.95,k),c=CAMS([Math.sin(an)*3.9,lp(.9,.6,k),Math.cos(an)*3.9],[0,.05,0],.72);const vc=cl((GT-T(3,'corpo',0)+.2)/.9);
 GLS_(CORPO.brain(GT,{vc,glow:1-vc*.7,extra:s=>GL3.parts(CORPO.bokeh(GT,[0,0,-1],30,2.5,[.7,.6,1],{a:.2}))}),c,{post:{bloom:.35,thr:1}});
 ui(UI.card(CX,320,'VASOS DO CÉREBRO SE ESTREITAM',44,'#8a4dff',ob(GT,T(3,'corpo',0)-.2,.3)));
 ui(UI.card(CX,1560,'MENOS SANGUE = TONTURA',54,'#e8452a',ob(GT,T(3,'hora',0)-.1,.3)));FX.capy=1400;FX.vig=.55},{lit:'holo',tin:'flashB'});
// ---------- D) os cacadores respiram com controle (rolo de tinta) ----------
const INKBG=(c,t,o={})=>{c.drawImage(TINTA.paper(),0,0,W,H);TINTA.sun(c,o.sx||760,o.sy||420,o.sr||120,o.sa??.9);TINTA.mountains(c,t,{a:o.ma??1,dx:o.mdx||0});TINTA.mist(c,t,1100,.6)};
// silhueta de tinta de um espadachim (o mesmo rig, pintado de preto) com manto
const COAT=(Q,HR,t,pose,yw)=>{const L=Q.SL,Rr=Q.SR,P=Q.P,KL=Q.KL,KR=Q.KR;const sw=4*sn(t*2);return`<path d="M${R2(L[0]-14)} ${R2(L[1]-4)}L${R2(Rr[0]+14)} ${R2(Rr[1]-4)}L${R2(Math.max(KR[0],KL[0])+46+sw)} ${R2((KL[1]+KR[1])/2+30)}L${R2(Math.min(KR[0],KL[0])-46+sw)} ${R2((KL[1]+KR[1])/2+30)}Z" fill="#000"/>`};
const KABUTO=(Q,HR)=>{const x=HR[0],y=HR[1],r=HR[2];return`<path d="M${R2(x-r*1.25)} ${R2(y-r*.05)}Q${R2(x)} ${R2(y-r*1.75)} ${R2(x+r*1.25)} ${R2(y-r*.05)}L${R2(x+r*1.5)} ${R2(y+r*.35)}L${R2(x-r*1.5)} ${R2(y+r*.35)}Z" fill="#000"/><path d="M${R2(x-r*.15)} ${R2(y-r*.9)}L${R2(x-r*.9)} ${R2(y-r*2.1)}L${R2(x-r*.35)} ${R2(y-r*1.05)}M${R2(x+r*.15)} ${R2(y-r*.9)}L${R2(x+r*.9)} ${R2(y-r*2.1)}L${R2(x+r*.35)} ${R2(y-r*1.05)}" stroke="#000" stroke-width="${R2(r*.16)}" fill="#000"/>`};
const INKMAN=(k,px,o)=>{CHS[k].rk=o.rk||'SAM';CHS[k].outfit=null;put(k,0,0,0,{px,ku:o.ku||.9,pose:o.pose,sword:o.sword,m:'closedF',yaw:o.yaw||0,nomot:1,noshd:1,filter:'url(#sil)',prBack:o.coat?COAT:null,pr:o.helmet?((Q,HR)=>KABUTO(Q,HR)):null,op:o.op??1});CHS[k].rk='CIB';CHS[k].outfit=RIG.CIBO.casual};
shot(ps(4)-.04,(t,u)=>{FX.bg=c=>INKBG(c,GT,{sx:820,sy:300,sr:100,mdx:-20*u});FX.bgfix=1;FX.lite=LIT.tinta;
 const a=ob(GT,ps(4),.3),b=ob(GT,T(4,'não',0)-.05,.3);
 // em cima: respiracao desesperada (onda serrilhada, X vermelho); embaixo: o cacador calmo (onda lenta, check)
 const P=PANT(GT,ps(4)-1,ps(5),2.5,3.5);put('K0',0,0,0,{px:[300,760],ku:.82,pose:{...STANCE.idle(GT,1),br:4*P.s,hnod:-3},m:'pant',yaw:20,nomot:1,noshd:1,filter:'url(#sil)'});
 {const pz={...KAMAE(GT),br:2.5*sn(GT*1.1)};INKMAN('K1',[300,1560],{ku:.92,pose:pz,sword:KEN.spec('chudan',pz),coat:1,yaw:25,rk:'CAC'})}
 let jag='',smooth='';for(let i=0;i<=60;i++){const x=520+i*8;jag+=(i?'L':'M')+x+' '+R2(560+((i%2)?-1:1)*(30+20*rnd(i,3))*a);smooth+=(i?'L':'M')+x+' '+R2(1360+60*sn(i*.18+GT*1.2))}
 ui(`<path d="${jag}" stroke="#16110e" stroke-width="9" fill="none" stroke-linejoin="round" filter="url(#ink)" opacity="${R2(a,2)}"/><path d="${smooth}" stroke="#16110e" stroke-width="11" fill="none" stroke-linecap="round" filter="url(#ink)" opacity="${R2(ob(GT,ps(4)+.4,.4),2)}"/>`);
 {const xa=ob(GT,T(4,'não',0),.25);if(xa>0)ui(`<g transform="translate(880 690) scale(${R2(xa,3)})"><path d="M-70-70L70 70M70-70L-70 70" stroke="#e8452a" stroke-width="34" stroke-linecap="round" filter="url(#ink)"/></g>`)}
 ui(TXT('DESESPERADO',760,860,48,'#e8452a',{op:a,sc2:'#f3e9d2'})+TXT('CONTROLADO',760,1520,52,'#1f8a4c',{op:b,sc2:'#f3e9d2'}));
 if(b>0)ui(`<g transform="translate(900 1260) scale(${R2(b,3)})"><path d="M-60 0L-15 45L70-55" stroke="#1f8a4c" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#ink)"/></g>`);
 ui(TINTA.enso(300,1360,250,cl((GT-T(4,'caçadores',0))/1.2),{w:20}));FX.vig=.25;FX.grade2=[60,40,20,.06,90,50,20,.05];FX.capy=1780},{lit:'tinta',tin:'dip',tind:.3});
shot(ps(5)-.04,(t,u)=>{// de volta a clareira: inspira subindo a espada (hasso), solta o ar cortando devagar (kesa): movimento e respiracao juntos
 const P0_=[2.1,0,3.3];const k=eio(u),an=lp(.7,.35,k),R=lp(3.6,3.1,k),c=CAMS([P0_[0]+Math.sin(an)*R,1.35,P0_[2]+Math.cos(an)*R],[P0_[0],1.2,P0_[2]],.7);
 const pl={a:ps(5)+.3,b:ps(5)+1.9,c:ps(5)+3.0,d:ps(5)+3.5,from:'chudan',top:'hasso',hit:'kesaHit',end:'kesaEnd',shime:2};
 const inh=GT<pl.b?ez((GT-ps(5))/(pl.b-ps(5))):1-ez((GT-pl.b)/(pl.d-pl.b));const pz={...KEN.body(GT,pl),br:-2+6*inh};
 put('CIB',P0_[0],0,P0_[2],{pose:pz,sword:KEN.spec(KEN.cut(GT,pl).key,pz),saya:{},m:'closedF',yaw:15,nomot:1});
 CLR(c,{tod:'dia',wind:.3,dof:1.2,extra:s=>GL3.parts(MOTES(GT,P0_,50))});
 fw(AIRIN(GT,.55+.45*inh,{dx:.1}));
 const h=CHS.CIB.hd;if(h){const r=h[2]*(2.6+1.6*inh);aw(`<circle cx="${R2(h[0])}" cy="${R2(h[1]+h[2]*2.6)}" r="${R2(r)}" fill="none" stroke="rgba(160,240,255,.55)" stroke-width="6" filter="url(#gw)"/>`)}
 ui(UI.card(CX,300,GT<pl.b?'INSPIRA...':'SOLTA...',54,'#2aa7c9',ob(GT,ps(5)+.1,.3)));
 ui(UI.breathWave(80,1560,560,90,(GT-ps(5))*2*Math.PI/3.6,.35,'RESPIRAÇÃO','CALMA',ob(GT,ps(5)+.2,.3),'#7fe3ff'));FX.capy=1400},{lit:'dia',tin:'dip',tind:.3});
// ---------- F) samurais: rolo pendurado que se desenrola; zanshin; kime ----------
const SCROLL=(c,k)=>{// moldura do rolo (kakejiku): faixa de papel que desce com a vara de madeira
 const top=120,bot=lp(160,1800,ez(k)),x0=110,x1=W-110;c.save();const wg=c.createLinearGradient(0,0,W,0);wg.addColorStop(0,'#1d120b');wg.addColorStop(.5,'#3a2616');wg.addColorStop(1,'#1d120b');c.fillStyle=wg;c.fillRect(0,0,W,H);c.globalAlpha=.25;for(let i=0;i<40;i++){c.fillStyle=i%2?'#2a1a0e':'#4a301a';c.fillRect(0,i*48,W,2)}c.globalAlpha=1;const lg=c.createRadialGradient(CX,700,50,CX,700,1100);lg.addColorStop(0,'rgba(255,190,110,.25)');lg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=lg;c.fillRect(0,0,W,H);c.beginPath();c.rect(x0,top,x1-x0,bot-top);c.clip();INKBG(c,GT,{sx:760,sy:380,sr:120});c.restore();
 c.fillStyle='#6b4a2a';c.fillRect(x0-40,top-26,x1-x0+80,30);c.fillStyle='#4a3018';c.fillRect(x0-40,bot,x1-x0+80,34);c.fillStyle='#c8a24a';[x0-52,x1+28].forEach(x=>{c.fillRect(x,bot-2,24,38)});
 c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=6;c.strokeRect(x0,top,x1-x0,bot-top)};
shot(ps(7)-.05,(t,u)=>{const k=cl((GT-ps(7))/1.1);FX.bg=c=>SCROLL(c,k);FX.bgfix=1;FX.lite=LIT.tinta;
 const a=cl((k-.55)/.3);// samurai meditando (seiza) com elmo
 INKMAN('K0',[CX-60,1500],{ku:1.05,pose:{gr:0,y:-128,hip:[96,96],knee:[172,172],hab:[9,9],lean:-4,shf:[30,30],sab:[8,8],el:[70,70],ain:[30,30],br:2*sn(GT*1.1)},helmet:1,yaw:62,op:a});
 ui(`<g opacity="${R2(a,2)}">`+TINTA.kanji('侍',880,1300,150,cl((GT-ps(7)-.9)/1.2),{w:9})+`<rect x="830" y="1430" width="90" height="90" rx="10" fill="#c8301e" opacity=".9" filter="url(#ink)"/>${TXT('侍',875,1494,60,'#f3e9d2',{nost:1})}</g>`);
 ui(UI.card(CX,1720,'SAMURAIS',60,'#16110e',ob(GT,T(7,'samurais',0),.3),{tc:'#f3e9d2'}));FX.vig=.35;FX.capy=1840;FX.nocap=GT>=T(7,'samurais',0)-.05?1:0},{lit:'tinta',tin:'dip',tind:.35});   // o cartao ja diz SAMURAIS: sem legenda repetida
shot(ps(8)-.04,(t,u)=>{FX.bg=c=>INKBG(c,GT,{sx:300,sy:330,sr:110,mdx:10*u});FX.bgfix=1;FX.lite=LIT.tinta;
 const tz=T(8,'Zanshin',0)-.1,kz=cl((GT-tz)/1.3),ta=T(8,'atenção',0)-.2,ka=cl((GT-ta)/1.6);
 // depois do corte, a postura se mantem (zanshin): espada estendida, olhar atento; ondas de atencao em volta
 {const pz=KEN.body(1e9,{a:0,b:1,c:2,d:3});INKMAN('K0',[CX+40,1520],{ku:1.1,pose:pz,sword:KEN.spec(KEN.mix('kiri','chudan',ez((GT-ta-.4)/1.6)*.7),pz),coat:1,yaw:-60})}
 ui(TINTA.kanji('残',230,560,330,cl(kz*2),{w:9})+TINTA.kanji('心',230,880,330,cl(kz*2-1),{w:9}));
 ui(UI.card(760,560,'ZANSHIN',72,'#16110e',ob(GT,tz+.3,.3),{tc:'#f3e9d2'}));
 if(ka>0){let s='';for(let i=0;i<4;i++){const q=((GT-ta)*.55+i*.25)%1;s+=`<circle cx="${CX+40}" cy="1260" r="${R2(120+q*560)}" fill="none" stroke="#16110e" stroke-width="${R2(14*(1-q))}" opacity="${R2(ka*(1-q)*.8,2)}" filter="url(#ink2)"/>`}ui(s);
  ui(UI.card(760,700,'ATENÇÃO CONSTANTE',46,'#c8301e',ob(GT,ta+.1,.3)))}
 FX.vig=.3;FX.capy=1840},{lit:'tinta',tin:'wl'});
shot(ps(9)-.04,(t,u)=>{FX.bg=c=>INKBG(c,GT,{sx:540,sy:520,sr:180,sa:.95});FX.bgfix=1;FX.lite=LIT.tinta;
 const tk=T(9,'Kime',0)-.1,kk=cl((GT-tk)/1.1),td=T(9,'momento',0)-.15;const sl=cl((GT-td)/.25),fr=GT>td+.25;
 const pl={a:td-.55,b:td-.12,c:td+.25,d:td+.6},tg=Math.min(GT,pl.c),pz=KEN.body(tg,pl);INKMAN('K0',[CX,1600],{ku:1.15,pose:pz,sword:KEN.spec(KEN.cut(tg,pl).key,pz),coat:1,yaw:-70});
 ui(TINTA.kanji('決',240,520,300,cl(kk*1.5),{w:9})+TINTA.kanji('め',240,820,240,cl(kk*1.5-.9),{w:9}));
 ui(UI.card(800,520,'KIME',80,'#16110e',ob(GT,tk+.3,.3),{tc:'#f3e9d2'}));
 // impacto: o ponto vermelho fica no monouchi (parte da lamina que corta, perto da ponta); as linhas de foco pegam ele e a silhueta
 if(fr){const q=cl((GT-td-.25)/.35);ui(TINTA.focus(390,1250,q,{n:80,r0:215}));{const r=34+5*sn(GT*20);ui(`<g opacity="${R2(q,2)}" filter="url(#ink)" stroke="#c8301e" stroke-linecap="round" fill="none"><circle cx="262" cy="1296" r="${R2(r)}" stroke-width="9"/>${[...Array(8)].map((_,i)=>{const a=i*Math.PI/4+.39;return`<path d="M${R2(262+Math.cos(a)*(r+12))} ${R2(1296+Math.sin(a)*(r+12))}L${R2(262+Math.cos(a)*(r+30))} ${R2(1296+Math.sin(a)*(r+30))}" stroke-width="8"/>`}).join('')}</g>`)}ui(UI.card(800,690,'O INSTANTE DECISIVO',42,'#c8301e',q));FX.flash=.35*Math.exp(-(GT-td-.25)*10)}
 FX.vig=.3;FX.capy=1840},{lit:'tinta',tin:'wr'});
// ---------- G1) bambuzal: movimento controlado, corte limpo no bambu ----------
shot(ps(10)-.05,(t,u)=>{const P_=[.1,0,-3.2],B=[-.55,0,-4.05];const k=eio(u),c=CAMS([lp(2.2,1.9,k),1.25,lp(-6.4,-6.1,k)],[-.22,1.3,-3.62],.8);
 const tc=T(10,'melhoram',0),pl={a:ps(10)+.05,b:tc-.25,c:tc+.18,d:tc+.55,from:'chudan',top:'kesaTop',hit:'kesaHit',end:'kesaEnd'},pz=KEN.body(GT,pl),sw=KEN.spec(KEN.cut(GT,pl).key,pz),sl=cl((GT-tc)/.4);
 put('CIB',P_[0],0,P_[2],{pose:pz,sword:sw,saya:{},m:sl>0?'focus':'calm',yaw:yawW(Math.atan2(B[0]-P_[0],B[2]-P_[2]),P_,c.eye),nomot:1});
 const cut=GT>tc+.18,fall=cl((GT-tc-.18)/1.3);
 FX.gl={...WLD.bamboo({wind:.3,extra:s=>{const h=1.15;GL3.draw(WLD.O.bcut,{M:MESH.TRS(B,[0,0,0],[1,cut?h:6,1]),mode:5,base:[.75,.95,.5],mat:[6,0,0,0],out:2.6,rimK:.5});
  if(cut){const d=ez(fall),ang=60*d*d;GL3.draw(WLD.O.bcut,{M:mul(T4(B[0]+.7*d*d,h-2.2*d*d,B[2]+.2*d),mul(RZ(-ang*Math.PI/180),MESH.TRS([0,0,0],[0,0,0],[1,4.85,1]))),mode:5,base:[.75,.95,.5],mat:[6,0,0,0],out:2.6,rimK:.5})}
  GL3.parts([...MOTES(GT,[0,0,-4],60,{col:[.95,1,.8]}),...LEAVES(GT,[0,0,-4],16,.3)])}}),cam:c,split:CHS.CIB.sp?CHS.CIB.sp[3]:null,post:{bloom:.5,dof:.9,focus:2.3}};
 FX.beams=[[700,-60,1.95,.22,1700,'255,250,220',.18]];FX.lite=LIT.bambu},{lit:'bambu',tin:'dip',tind:.3});
// ---------- H) pesquisa sobre o corpo (acampamento a noite) -> raio-x -> fibras -> coordenacao ----------
const PH=[5.2,0,6.4];
shot(ps(12)-.06,(t,u)=>{const k=eio(u),c=CAMS([PH[0]-lp(2.4,2.1,k),1.15,PH[2]+lp(2.9,2.5,k)],[PH[0]+.2,.6,PH[2]],.72);const F0=[PH[0]+1,0,PH[2]+.2];
 put('CIB',PH[0],0,PH[2],{pose:{gr:0,y:-128,hip:[96,96],knee:[172,172],hab:[9,9],lean:6,shf:[42,42],sab:[8,8],el:[78,78],ain:[22,22],hnod:14,br:1.5*sn(GT*1.2)},saya:{},m:'read',yaw:28,nomot:1,noshd:1,pr:(Q)=>BOOK(Q)});
 CLR(c,{tod:'noite',wind:.2,pl:[[F0[0],.5,F0[2],2.6,1,.55,.25,1.4*(.85+.15*sn(GT*11))]],dof:1.4,extra:s=>{GL3.parts([...FOGO.field(GT,F0,.6,{rings:[[.12,9,.55],[.25,12,.4]],om:.2}),...FOGO.embers(GT,F0,.4,30,.7,{h:2.5,s:.02})])}});
 FX.lite={...LIT.acampa}},{lit:'acampa',tin:'dip',tind:.3});
// livro de anatomia aberto nas maos (desenho de musculos)
const BOOK=Q=>{const a=Q.WL,b=Q.WR,cx=(a[0]+b[0])/2,cy=(a[1]+b[1])/2-14;return`<g transform="translate(${R2(cx)} ${R2(cy)}) rotate(-8)"><path d="M-74-46L0-38L74-46L74 40L0 48L-74 40Z" fill="#f3ead6" stroke="${INK}" stroke-width="4"/><path d="M0-38V48" stroke="${INK}" stroke-width="3"/>
 <g transform="translate(-37 0) scale(.42)" fill="none" stroke="#c8301e" stroke-width="6"><circle cy="-62" r="16"/><path d="M0-46V20M-30-30L30-30M-30-30L-40 10M30-30L40 10M0 20L-18 70M0 20L18 70"/><ellipse cx="-14" cy="40" rx="8" ry="22"/><ellipse cx="14" cy="40" rx="8" ry="22"/></g>
 <path d="M12-20H62M12-8H58M12 4H62M12 16H50" stroke="#555" stroke-width="3"/></g>`};
// raio-x: ele comeca o golpe e a camera "entra" no corpo: cerebro -> medula -> musculos em sequencia
const XR=[0,0,0];const XACT=(t0,stag=.22)=>{const G=['pernas','quadril','tronco','bracos'];return g=>{const i=G.indexOf(g),q=GT-(t0+i*stag);return q<0?0:Math.exp(-q*1.6)*cl(q/.12)}};
const XSIG=(t0,stag=.22)=>['pernas','quadril','tronco','bracos'].map((g,i)=>[g,t0+i*stag-.45]);
shot(T(12,'humano',0)-.1,(t,u)=>{const k=eio(u),an=lp(-.6,.5,k),c=CAMS([XR[0]+Math.sin(an)*2.8,1.15,XR[2]+Math.cos(an)*2.8],[XR[0],.95,XR[2]],.78);
 const t0=T(12,'descobre',0)-.05,pl={a:t0-.2,b:t0+.35,c:t0+.95,d:t0+1.4},pose=KEN.body(GT,pl),r=KAT.hold(pose,KEN.spec(KEN.cut(GT,pl).key,pose));
 const X=CORPO.xray(GT,r.pose,30,XR,{act:XACT(pl.b-.05),sig:XSIG(pl.b-.05),brain:cl((GT-t0+.4)/.3)});GLS_(X,c,{post:{bloom:1}});
 // lamina em holograma
 const W0=X.W('WR'),tp=vadd(W0,vsc(norm([r.sw.D[0]*Math.cos(.52)+r.sw.D[2]*Math.sin(.52),r.sw.D[1],r.sw.D[2]*Math.cos(.52)-r.sw.D[0]*Math.sin(.52)]),.78));const ex=FX.gl.scene;FX.gl.scene=s=>{ex(s);GL3.ribbon([W0,tp],{mode:0,w:.03,col:[.7,.95,1],a:.9})};
 ui(UI.card(CX,300,'CÉREBRO → MEDULA → MÚSCULOS',40,'#1a8fd0',ob(GT,T(12,'descobre',0),.3)));FX.capy=1560;FX.vig=.5},{lit:'holo',tin:'flashB'});
shot(ps(13)-.06,(t,u)=>{// fibras musculares: o sinal chega pela juncao neuromuscular e elas encurtam juntas
 const k=eio(u),c=CAMS([lp(-2.6,-1.9,k),lp(1.9,1.4,k),lp(4.6,3.8,k)],[0,.35,0],.8);const ts=ps(13)+.1,sig=(GT-ts)/.55,burst=cl((GT-ts-.55)/.6),con=ez(cl((GT-ts-.6)/.5))*(1-ez(cl((GT-ts-2.2)/.6)));
 GLS_(CORPO.fibers(GT,{c:con,sig,burst:burst>0&&burst<1?burst:0,glow:con*.9,extra:s=>GL3.parts(CORPO.bokeh(GT,[-1,0,-1],30,3,[1,.5,.6],{a:.2}))}),c,{post:{bloom:.8}});
 ui(UI.tag3(.3,.62,.25,'sinal do nervo','#1aa7d9',{a:ob(GT,ts+.3,.3)*(1-ob(GT,T(13,'juntos',0)-.55,.25)),dx:200,dy:-260,sz:40}));
 ui(UI.card(CX,1560,'FIBRAS CONTRAEM JUNTAS',50,'#e2557a',ob(GT,ts+.9,.3)));FX.capy=1400;FX.vig=.55;
 // grafico da coordenacao (sequencia: pernas -> quadril -> tronco -> bracos)
 const g0=T(13,'juntos',0)-.5,ga=ob(GT,g0,.3);if(ga>0){const L=['PERNAS','QUADRIL','TRONCO','BRAÇOS'],cols=['#35d07f','#ffd23f','#ff9a3d','#ff5a4a'];let s=`<g opacity="${R2(ga,2)}"><rect x="70" y="200" width="940" height="430" rx="30" fill="rgba(8,10,30,.82)" stroke="#140a12" stroke-width="7"/>${TXT('COORDENAÇÃO',CX,262,46,'#fff')}`;
  L.forEach((nm,i)=>{const y=330+i*76,x0=330;s+=TXT(nm,300,y+14,32,cols[i],{anchor:'end',fw:900});let d='';for(let j=0;j<=80;j++){const x=x0+j*8,tt=j/80,pk=Math.exp(-(((tt-.2-i*.17)/.07)**2));d+=(j?'L':'M')+x+' '+R2(y+14-pk*48)}
   const prog=cl((GT-g0-.2)/1.1);s+=`<path d="${d}" stroke="${cols[i]}" stroke-width="7" fill="none" stroke-dasharray="${R2(1400*prog)} 2000" stroke-linejoin="round"/>`});s+='</g>';ui(s)}},{lit:'holo',tin:'zoom'});
// ---------- I) fisica do golpe: velocidade, massa, transferencia de energia (holograma) ----------
shot(T(14,'golpe',0)-.25,(t,u)=>{FX.bg=c=>TINTA.holoBG(c,GT);FX.bgfix=1;FX.lite=LIT.holo;
 const tv=T(14,'velocidade',0),tm=T(14,'massa',0),te=T(14,'energia',0);const sl=GT<tv-.1?0:cl((GT-tv+.1)/.8),sl2=GT>te-.2?cl((GT-te+.2)/.7):0;const k=GT>te-.2?sl2:sl*(1-cl((GT-tm+.3)/.3));
 const pl1={a:tv-.7,b:tv-.2,c:tv+.15,d:tv+.45},pl2={a:te-.75,b:te-.25,c:te+.15,d:te+.5},PLx=GT<tm?pl1:pl2,pz=KEN.body(GT,PLx);let ky=KEN.cut(GT,PLx).key;if(GT<tm&&GT>pl1.d+.25)ky=KEN.mix('kiri','chudan',ez((GT-pl1.d-.25)/.5));
 const pos=[340,1560];put('CIB',0,0,0,{px:pos,ku:1.55,pose:pz,sword:KEN.spec(ky,pz),m:'focus',yaw:75,nomot:1,noshd:1,filter:'url(#holo)'});   // de frente para a pedra (a direita)
 // pedra (contorno) a direita
 ui(`<path d="M720 1500C660 1500 640 1380 680 1300C720 1210 860 1200 930 1260C1000 1320 1010 1450 960 1500Z" fill="rgba(80,190,255,.08)" stroke="#5fd0ff" stroke-width="5" stroke-dasharray="14 10"/>`);
 const C=CHS.CIB;const J=k=>jointS('CIB',k);
 // velocidade: setas na ponta da lamina e velocimetro
 const va=ob(GT,tv-.05,.3);if(va>0){const w=J('WR');ui(`<g opacity="${R2(va,2)}"><path d="M${R2(w[0]+40)} ${R2(w[1]-120)}A260 260 0 0 1 ${R2(w[0]+200)} ${R2(w[1]+140)}" fill="none" stroke="#ffd23f" stroke-width="10" stroke-dasharray="20 14" marker-end=""/>`+TXT('v',w[0]+250,w[1]-40,90,'#ffd23f',{sc2:'#03122a'})+'</g>')}
 const ma=ob(GT,tm-.05,.3);if(ma>0)ui(UI.card(800,640,'MASSA (m)',56,'#3d6ad6',ma)+`<g transform="translate(800 820) scale(${R2(ma,3)})" opacity="${R2(ma,2)}"><path d="M-80 60L-55-40H55L80 60Z" fill="#1c2a5a" stroke="#5fd0ff" stroke-width="6"/><circle cy="-52" r="20" fill="none" stroke="#5fd0ff" stroke-width="6"/>${TXT('m',0,40,64,'#fff',{nost:1})}</g>`);
 // energia transferida: pontos de luz subindo pela cadeia (pe -> joelho -> quadril -> peito -> ombro -> mao -> ponta)
 const ea=ob(GT,te-.1,.3);if(ea>0){const ch=['TR','KR','P','N','SR','ER','WR'].map(J);let d=ch.map((p,i)=>(i?'L':'M')+R2(p[0])+' '+R2(p[1])).join('');ui(`<path d="${d}" stroke="rgba(255,210,63,.35)" stroke-width="12" fill="none" stroke-linejoin="round"/>`);
  for(let i=0;i<6;i++){const q=((((GT-te)*1.3+i/6)%1)+1)%1,f=q*(ch.length-1),a=Math.floor(f),p=[lp(ch[a][0],ch[Math.min(ch.length-1,a+1)][0],f-a),lp(ch[a][1],ch[Math.min(ch.length-1,a+1)][1],f-a)];ui(`<circle cx="${R2(p[0])}" cy="${R2(p[1])}" r="16" fill="#fff3b0" filter="url(#gw)" opacity="${R2(ea,2)}"/>`)}
  ui(UI.card(CX,1720,'ENERGIA: DO CHÃO ATÉ A LÂMINA',44,'#ff9a1a',ea))}
 // grafico discreto: energia cresce com o quadrado da velocidade
 const ga=ob(GT,tv+.4,.3);if(ga>0){let d='';for(let i=0;i<=40;i++){const x=i/40;d+=(i?'L':'M')+R2(720+x*260)+' '+R2(420-x*x*200)}ui(`<g opacity="${R2(ga,2)}"><rect x="690" y="180" width="320" height="290" rx="20" fill="rgba(3,18,42,.85)" stroke="#5fd0ff" stroke-width="4"/>${TXT('E = ½·m·v²',850,240,40,'#fff',{fw:800})}<path d="M720 420H990M720 420V260" stroke="#5fd0ff" stroke-width="4"/><path d="${d}" stroke="#ffd23f" stroke-width="7" fill="none"/>${TXT('v',990,455,28,'#5fd0ff',{fw:800})}${TXT('E',705,270,28,'#5fd0ff',{fw:800})}</g>`)}
 ui(UI.card(300,330,'FÍSICA DO GOLPE',56,'#1a8fd0',ob(GT,T(14,'golpe',0)-.15,.3)));FX.vig=.35;FX.capy=1840},{lit:'holo',tin:'flashB'});
// ---------- J) imaginando o desbloqueio da Respiracao da Concentracao Total ----------
shot(ps(15)-.06,(t,u)=>{FX.bg=c=>TINTA.dreamBG(c,GT,1);FX.bgfix=1;const k=cl((GT-ps(15))/2.2),ul=cl((GT-T(15,'desbloqueando',0))/.5);
 FX.lite={...LIT.sonho,ri:1+ul*.5};put('CIB',0,0,0,{px:[CX,1640],ku:1.85,pose:{...KAMAE(GT),br:3*sn(GT*1.4)},sword:KEN.spec('ver',{...KAMAE(GT),br:3*sn(GT*1.4)},{glow:ul,heat:ul*.6}),saya:{},m:ul>.5?'fireS':'closedF',yaw:-15,nomot:1,noshd:1});
 const h=CHS.CIB.hd,cx=CX,cy=h?h[1]+h[2]*2:1100;
 // os tres aprendizados voando para dentro dele
 const IC=[ [LUNGICON(0,0,1.3),'RESPIRAÇÃO'],[TXT('残心',0,30,90,'#fff',{nost:1}),'ZANSHIN · KIME'],[`<path d="M-50 20C-60-30-20-60 10-40L30-60L50-40L30-20C50 0 40 40 0 40Z" fill="#ff8a6a" stroke="${INK}" stroke-width="6"/>`,'MÚSCULOS · ENERGIA'] ];
 IC.forEach(([g,lab],i)=>{const a0=-Math.PI/2+i*2.09+GT*.6,R0=lp(380,0,ez(cl((k-.15*i)/.8)));const x=cx+Math.cos(a0)*R0,y=cy-200+Math.sin(a0)*R0*.8;const op=1-cl((k-.8-.05*i)/.15);if(op<=0)return;
  ui(`<g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(.9*op+.1,3)})" opacity="${R2(op,2)}"><circle r="110" fill="rgba(20,10,40,.85)" stroke="#ffd23f" stroke-width="8"/>${g}</g>`+(R0>140?TXT(lab,x,y+160,34,'#fff',{op:op*op}):''))});
 if(ul>0){FX.gls=[[cx,cy-150,600*ul,'255,150,60',.45*ul]];FX.flash=.4*Math.exp(-(GT-T(15,'desbloqueando',0))*6);ui(UI.card(CX,560,'DESBLOQUEADO!',70,'#ff6a1a',ob(GT,T(15,'desbloqueando',0)+.1,.3)))}
 ui(UI.title('RESPIRAÇÃO DA','CONCENTRAÇÃO TOTAL',250,T(15,'Respiração',0),T(15,'Concentração',0),{sh:2}));FX.vig=.45;FX.capy=1790},{lit:'sonho',tin:'flashO'});
