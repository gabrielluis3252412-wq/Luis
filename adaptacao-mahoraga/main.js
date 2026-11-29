// =====================================================================
//  main.js — os planos do Short, presos as palavras da narracao (wt(frase,'palavra'))
//  Ato 0 gancho | 1 espaco mental | 2 escola | 3 corrida | 4 lutas | 5 final
// =====================================================================
// ---------- RODA: clanks (cada um = 1/8 de volta) e cabos acesos ----------
const CK={
 hook:[wt(1,'poder',.25),wt(1,'mahoraga',.35)],
 mind:[wt(2,'adaptar',.45),wt(2,'coisa',.3)],
 school:[wt(4,'girar',.15),wt(5,'analisar',.3),wt(5,'formula',.3),wt(5,'questao',.35),wt(6,'facil',.25)],
 race:[wt(11,'analisava',.3),wt(11,'aperfeicoava',.4),wt(12,'ultrapassou',.3),wt(14,'gigantes',.3),wt(15,'costas',.3),wt(16,'confundir',.4),wt(17,'trajetoria',.4),wt(19,'girando',.2)],
 fight:[wt(23,'girar',.2),wt(24,'desviava',.3),wt(25,'profissional',.35),wt(27,'so',.2),wt(28,'fechados',.3),wt(29,'tropecar',.3),wt(30,'tonto',.3),wt(32,'girando',.2),wt(32,'estrategias',.3),wt(32,'absurdas',.45)],
 fin:[wt(37,'adaptar',.35)]};
const ALLCK=[].concat(...Object.values(CK)).sort((a,b)=>a-b);
const LITT=[[wt(6,'facil',.6),1],[wt(19,'ridiculas',.3),2],[wt(32,'absurdas',.3),3],[wt(37,'adaptar',.45),8]];
const litAt=t=>LITT.reduce((n,[a,k])=>t>=a?k:n,0);
const WH=(o={})=>{FX.wheel={ang:wheelAng(GT,ALLCK),lit:o.lit??litAt(GT),glow:Math.max(o.glow||0,wheelFlash(GT,ALLCK)),op:o.op??1,clk:ALLCK,...o}};
// rosto do protagonista: dourado nos instantes de adaptacao
const adaptK=t=>ALLCK.reduce((m,c)=>{const d=t-c;return d<-.25||d>1.6?m:Math.max(m,d<0?1-(-d/.25):Math.exp(-d*1.1))},0);
const goldLite=k=>k>.02?{rim:mixC('#fff1d6','#ffc13a',cl(k)),ri:.55+.4*k}:{};
const SLOW=(t,a,b,k)=>t<a?t:t<b?a+(t-a)*k:a+(b-a)*k+(t-b); // camera lenta (mapa de tempo)
// ---------- textos de tela ----------
const TITLE=(t,t0,t1,l1,l2)=>{if(t<t0||t>t1)return'';const o=cl((t1-t)/.25),s1=pop(t,t0),s2=pop(t,t0+.12);
 return`<g opacity="${o.toFixed(2)}"><g transform="translate(540 300) scale(${s1.toFixed(3)})">${TX(l1,0,0,60,'#fff',{st:INK,sw:.2})}</g><g transform="translate(540 410) scale(${s2.toFixed(3)})">${TX(l2,0,0,118,'url(#gold)',{st:'#3a1d00',sw:.13})}</g></g>`};
const GOLDDEF=`<defs><linearGradient id="gold" x1="0" y1="-1" x2="0" y2="0" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#fff6c8"/><stop offset=".45" stop-color="#ffd25a"/><stop offset="1" stop-color="#d98a12"/></linearGradient></defs>`;
// interrogacoes flutuando
const QMARK=(x,y,t,n=3,col='#fff')=>{let s='';for(let i=0;i<n;i++){const ph=(t*.7+i/n)%1;s+=TX('?',x+(i-1)*46+10*sn(t*3+i),y-ph*120,64+10*i,col,{st:INK,sw:.18,op:(sn(ph*3.14)).toFixed(2)})}return s};
// ---------- icones (espaco mental) ----------
const ICON={
 prova:`<rect x="-34" y="-44" width="68" height="88" rx="6" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-20-24H20M-20-8H20M-20 8H10M-20 24H14" stroke="#556" stroke-width="5" stroke-linecap="round"/><path d="M8 18L16 28L32 8" stroke="#e33" stroke-width="7" fill="none" stroke-linecap="round"/>`,
 tenis:`<path d="M-44 14Q-46-14-30-22L-6-34Q4-20 14-14L40-6Q52 0 50 14Z" fill="#ff5a4a" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/><path d="M-46 14H50V24H-46Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-10-24L0-10M2-28L10-14" stroke="#fff" stroke-width="5"/>`,
 luva:`<path d="M-30 30V-8Q-34-40-2-42Q34-42 34-8Q36 22 18 30Z" fill="#d42030" stroke="${INK}" stroke-width="5"/><path d="M-30 30H20V44H-30Z" fill="#fff" stroke="${INK}" stroke-width="5"/><path d="M-30 0Q-44-6-38 14Q-34 20-28 16" fill="#d42030" stroke="${INK}" stroke-width="5"/>`,
 fogo:`<path d="M0-44Q24-14 22 12Q20 40 0 42Q-22 40-22 12Q-22-6-6-18Q-6 0 4 2Q10-18 0-44Z" fill="#ff8a1c" stroke="${INK}" stroke-width="5"/><path d="M0 0Q12 14 8 28Q0 36-8 28Q-12 16 0 0Z" fill="#ffd23a"/>`,
 neve:`<g stroke="#bfeaff" stroke-width="7" stroke-linecap="round">${[0,60,120].map(a=>`<path d="M0-40V40M-10-30L0-20L10-30M-10 30L0 20L10 30" transform="rotate(${a})"/>`).join('')}</g>`,
 haltere:`<path d="M-30 0H30" stroke="#555" stroke-width="10"/><rect x="-46" y="-22" width="16" height="44" rx="4" fill="#444" stroke="${INK}" stroke-width="5"/><rect x="30" y="-22" width="16" height="44" rx="4" fill="#444" stroke="${INK}" stroke-width="5"/>`,
 raio:`<path d="M6-46L-26 6H0L-8 46L28-8H2Z" fill="#ffe14d" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`,
 livro:`<path d="M0-30Q-24-42-44-34V34Q-24 26 0 38Q24 26 44 34V-34Q24-42 0-30Z" fill="#3d7cf0" stroke="${INK}" stroke-width="5"/><path d="M0-30V38" stroke="${INK}" stroke-width="4"/>`};
const ICONAT=(k,x,y,s,a=1,rot=0)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s.toFixed(3)})" opacity="${a.toFixed(2)}"><circle r="62" fill="rgba(255,200,80,.18)" stroke="#ffd36a" stroke-width="3"/>${ICON[k]}</g>`;
// ---------- formulas (quadro e prova) ----------
const FORM=['x² + 5x − 14 = 0','∫₀² 3x² dx = ?','sen 30° + cos 60°','√144 ÷ 3 + 2³','log₂ 64 = ?','(a + b)² = ?','f(x) = 2x − 7','Δ = b² − 4ac'];
const FF='DejaVu Sans,Poppins,sans-serif';
const BOARD=k=>onPlane([-2.2,2.28,-4.12],[2.2,2.28,-4.12],[-2.2,1.02,-4.12],880,250,FORM.slice(0,6).map((f,i)=>TX(f,30+(i%2)*440,52+Math.floor(i/2)*78,40,'rgba(245,245,235,.85)',{a:'start',ff:FF,fw:700,op:cl(k*6-i)})).join('')+`<path d="M600 225Q660 190 720 225" stroke="rgba(255,255,255,.5)" stroke-width="5" fill="none"/>`);
// folha da prova sobre a carteira i (n = linhas visiveis, ok = quantas com visto, nota)
const PAPER=(i,o={})=>{const [x,z]=DESK[i],w=.34,h=.26,y=.768,rt=o.rot||.06,c=Math.cos(rt),s=Math.sin(rt),Pt=(u,v)=>[x+(u-.5)*w*c-(v-.5)*h*s,y,z+(u-.5)*w*s+(v-.5)*h*c];
 let inner=`<rect width="340" height="260" rx="4" fill="#fbfbf6" stroke="#9aa" stroke-width="2"/><rect x="16" y="12" width="180" height="16" rx="3" fill="#dde"/>`;
 const n=o.n??6;for(let j=0;j<n;j++){const yy=52+j*34;inner+=TX(`${j+1}) ${FORM[j]}`,16,yy,19,'#223',{a:'start',ff:FF,fw:700,op:o.wob?(.85+.15*sn(GT*9+j)):1});
  if((o.ok||0)>j)inner+=`<path d="M300 ${yy-14}l10 12l20-22" stroke="#1a9a3a" stroke-width="6" fill="none" stroke-linecap="round"/>`;else if(o.lines)inner+=`<path d="M230 ${yy}h${f1(80*cl((o.lines-j)))}" stroke="#335" stroke-width="3"/>`}
 if(o.grade)inner+=`<g transform="translate(276 40) scale(${pop(GT,o.grade).toFixed(3)})" opacity="${cl((GT-o.grade)*8).toFixed(2)}"><circle r="34" fill="none" stroke="#e02020" stroke-width="6"/>${TX('10',0,14,40,'#e02020',{ff:'Poppins'})}</g>`;
 return`<g transform="translate(0 0)">${onPlane(Pt(0,0),Pt(1,0),Pt(0,1),340,260,inner)}</g>`};
// lapis na mao
const PENCIL=a=>(W,E)=>{const an=Math.atan2(W[1]-E[1],W[0]-E[0])*180/Math.PI+(a||0);return`<g transform="translate(${f1(W[0])} ${f1(W[1])}) rotate(${f1(an+60)})"><rect x="-5" y="-46" width="10" height="56" fill="#ffc21a" stroke="${INK}" stroke-width="3"/><path d="M-5 10L0 22L5 10Z" fill="#f2d4a8" stroke="${INK}" stroke-width="2.5"/><rect x="-5" y="-52" width="10" height="8" fill="#ff7a9a" stroke="${INK}" stroke-width="2.5"/></g>`};
const PAPERH=(W,E)=>{const an=Math.atan2(W[1]-E[1],W[0]-E[0])*180/Math.PI;return`<g transform="translate(${f1(W[0])} ${f1(W[1])}) rotate(${f1(an-90)})"><rect x="-38" y="-6" width="76" height="98" fill="#fbfbf6" stroke="${INK}" stroke-width="3"/><path d="M-26 14H26M-26 30H26M-26 46H18M-26 62H22" stroke="#99a" stroke-width="3"/></g>`};
const STACK=(W,E)=>`<g transform="translate(${f1(W[0])} ${f1(W[1]-10)})">${[0,1,2,3].map(i=>`<rect x="${-42+i}" y="${-14-i*5}" width="84" height="18" fill="#fbfbf6" stroke="${INK}" stroke-width="2.5"/>`).join('')}</g>`;
// ---------- SALA: quem senta onde ----------
// moveis que podem passar na frente de quem esta sentado (cadeira propria, carteira e cadeira da fileira de tras)
const FURN=[...Array(16).keys()].flatMap(i=>['desk'+i,'chair'+i]);
const SEAT={0:'AL5',2:'AL2',3:'AL6',4:'AL3',6:'AL1',7:'AL4',9:'CIB',10:'AL7',11:'AL8',12:'AL9',14:'AL10'};const CIBD=9;
const studentPose=(i,t,k)=>{const b=PO.sit(t,i);if(k=='write')return{...b,shf:[40,55+6*sn(t*9+i)],el:[60,70+10*sn(t*7+i)],ain:[20,30],hnod:14};if(k=='think')return{...b,shf:[40,-20],sab:[6,160],el:[60,200],ain:[18,40],tilt:-6};return b};
const CLASS=(t,o={})=>{for(const i in SEAT){const k=SEAT[i];if(k=='CIB'&&o.nocib)continue;const [x,z]=DESK[i];const strug=(i*7)%3;
  C(k,{x,z:z+.47,y:0,ang:180,pose:o.pose?.(+i,t)||studentPose(+i,t,strug==0?'write':strug==1?'think':'sit'),ex:o.ex?.(+i,t)||{e:strug==1?'n':'d',m:strug==2?'w':'f',b:'w',ly:.6,sweat:strug==1?1:0},outfit:k=='CIB'?CIBO.escola:null,hero:k=='CIB',
   hold:k!='CIB'&&strug==0?[null,PENCIL()]:null,nosh:1,occ:FURN,...(o.each?o.each(+i,k):{})})}};
const fgDesk=ids=>o=>ids.some(i=>o.grp=='desk'+i);
// =====================================================================
//  ATO 0 — GANCHO (a roda surge e gira; o golpe passa direto)
// =====================================================================
const H1=CK.hook[0],H2=CK.hook[1];
shot('rin',0,(t)=>{const K=[[0,[.25,2.95,1.05],[0,2.92,0],34],[.9,[.4,2.9,1.5],[0,2.85,0],36],[1.75,[1.1,2.5,3.0],[0,2.3,0],38]];cam(...Object.values(camK(t,K)).slice(0,3));
 const wo=ez2(t,.1,.95);WH({op:wo,glow:Math.max(.9*(1-wo),0),lit:3,up:2.0});FX.crowd=.15;FX.beam=1.2;FX.vig=.6;
 C('CIB',{x:0,y:RING.P,z:0,ang:30,pose:PO.guard(t),ex:{e:GT<H1?'c':'g',m:'k',b:'a'},outfit:CIBO.luta,hero:1});
 FX.pf=[[540,560,420,40,'255,200,90',.9*(1-wo*.6),'in',1.4]];if(t<.3)FX.black=1-t/.3;FX.fg=fgNear(['rope','post'],[0,1,0],.4);
 ui(GOLDDEF)},{res:.7});
shot('rin',1.75,(t)=>{const T=SLOW(GT,2.15,2.75,.28),lt=T-1.75;const K=[[0,[.3,2.75,8.0],[.05,1.9,0],30],[2.25,[.12,2.65,7.0],[.05,1.95,0],30]];cam(...Object.values(camK(lt,K)).slice(0,3));
 const ph=T-H2;const wind=ez2(T,2.05,2.25),hit=ez2(T,2.25,2.38),back=ez2(T,2.6,2.95);const pk=Math.max(0,hit-back)*1;
 const bp=PUNCH(PO.guard(T,2),1,cl(-.3*wind*(1-hit)+pk),'cross');bp.lean+=14*pk;
 C('BX1',{x:.5-.3*pk+(.45*ez2(T,2.7,3.4)),y:RING.P,z:-.05,ang:-90,pose:bp,ex:{e:'a',m:'g',b:'a'}});
 const dg=ez2(T,2.18,2.32)-ez2(T,3.0,3.5);const cp=DODGE(PO.guard(T),'slipL',cl(dg));
 for(let g=1;g<=3;g++)if(dg>.05&&dg<.99)C('CIB',{x:-.42,y:RING.P,z:0,ang:90,pose:DODGE(PO.guard(T-g*.05),'slipL',cl(dg-g*.18)),ex:{e:'g',m:'k',b:'a'},outfit:CIBO.luta,ghost:'#ffc23a',op:.35-g*.08,nosh:1});
 C('CIB',{x:-.42,y:RING.P,z:0,ang:90,pose:cp,ex:{e:'g',m:T>3.0?'k':'f',b:'a'},outfit:CIBO.luta,hero:1});
 C('REF',{x:-2.2,y:RING.P,z:-2.6,ang:40,pose:PO.stand(t,3),ex:{e:T>2.5?'w':'n',m:T>2.5?'o':'f'}});
 WH({lit:3});FX.lite=goldLite(adaptK(GT));FX.crowd=.5;FX.fg=fgNear(['rope','post'],[0,1,0],.4);
 if(GT>2.15&&GT<2.75)FX.tint='255,190,80,.08';
 ui(GOLDDEF+TITLE(GT,2.95,4.0,'O PODER DE','ADAPTAÇÃO'))});
// =====================================================================
//  ATO 1 — CORPO E MENTE (espaco mental dourado)
// =====================================================================
const M1=wt(2,'corpo',.1),M2=wt(2,'mente',.1),M3=wt(2,'absolutamente',0);
shot('mente',4.0,(t)=>{const K=[[0,[0,.9,3.6],[0,1.0,0],40],[3.2,[0,1.25,2.5],[0,1.05,0],40]];cam(...Object.values(camK(t,K)).slice(0,3));
 const look=ez2(GT,4.4,5.2);C('CIB',{x:0,z:0,ang:0,pose:{...PO.stand(t),shf:[lp(4,58,look),lp(4,58,look)],el:[lp(12,78,look),lp(12,78,look)],ain:[0,6*look],hnod:16*look},ex:{e:GT>M1?'g':'w',m:GT>M1?'s':'o',ly:.7*look},outfit:CIBO.casual,hero:1});
 const gk=ez2(GT,M1-.1,M1+.4);if(gk>0)C('CIB',{x:0,z:-.02,ang:0,sc:1.045,pose:{...PO.stand(t),shf:[lp(4,58,look),lp(4,58,look)],el:[lp(12,78,look),lp(12,78,look)],ain:[0,6*look],hnod:16*look},outfit:CIBO.casual,ghost:'#ffb21e',op:.55*gk,back:1,nosh:1});
 WH({op:.25+.5*ez2(GT,M2,M2+.4),glow:.4*ez2(GT,M2,M2+.4)});FX.lite=goldLite(.4+.6*gk);
 const hs=HEADP();if(hs&&GT>M2-.1){const k=ez2(GT,M2-.1,M2+.3);glow(hs[0],hs[1],hs[2]*3.2,'255,200,80',.55*k);for(let i=0;i<10;i++){const a=i/10*6.283+GT*.6;fxs(`<path d="M${f1(hs[0]+cs(a)*hs[2]*.6)} ${f1(hs[1]+sn(a)*hs[2]*.6)}L${f1(hs[0]+cs(a)*hs[2]*(1.2+.5*k))} ${f1(hs[1]+sn(a)*hs[2]*(1.2+.5*k))}" stroke="#ffd36a" stroke-width="3" opacity="${(.7*k).toFixed(2)}"/><circle cx="${f1(hs[0]+cs(a)*hs[2]*(1.2+.5*k))}" cy="${f1(hs[1]+sn(a)*hs[2]*(1.2+.5*k))}" r="5" fill="#fff3c4" opacity="${k.toFixed(2)}"/>`)}}
 FX.pf=[[540,1100,520,50,'255,200,90',.8,'rise',.6]];FX.vig=.55});
shot('mente',7.15,(t)=>{const a=lp(-.5,.65,ez(t/4.3)),r=lp(3.0,2.6,t/4.3);cam([sn(a)*r,1.15+.2*sn(t*.6),cs(a)*r],[0,1.15,0],42);
 C('CIB',{x:0,z:0,ang:0,pose:{...PO.stand(t),shf:[10,10],sab:[28,28],el:[20,20]},ex:{e:'g',m:'k',b:'a'},outfit:CIBO.casual,hero:1});
 WH({glow:.35});FX.lite=goldLite(1);
 const keys=['prova','tenis','luva','fogo','neve','haltere','raio','livro'],burst=ez2(GT,M3-.2,M3+.6);
 keys.forEach((k,i)=>{if(i>=3&&burst<=0)return;const n=i<3?3:8,an=i/n*6.283+GT*.7+(i<3?0:.4),R=1.05+(i<3?0:.5*burst),p=pj(cs(an)*R,1.0+.35*sn(GT*1.3+i)+(i%2)*.3,sn(an)*R);
  const show=i<3?ez2(GT,7.3+i*.35,7.7+i*.35):burst;if(p[2]>0)fxs(ICONAT(k,p[0],p[1],show*1.35*Math.min(1.6,3.2/p[2]),show,10*sn(GT*2+i)))});
 FX.pf=[[540,950,600,60,'255,200,90',.7,'orbit',.8]];FX.vig=.55});
// =====================================================================
//  ATO 2 — ESCOLA
// =====================================================================
const S_DIF=wt(3,'dificuldade',0),S_PROVA=wt(4,'prova',.2),S_EXT=wt(4,'extremamente',0),S_RODA=wt(4,'roda',0),S_CAB=wt(4,'cabeca',0),S_GIR=CK.school[0];
const S_MIN=wt(6,'minutos',0),S_FAC=CK.school[4],S_NOT=wt(7,'notas',.3),S_MAI=wt(7,'maior',0);
const [CXc,CZc]=DESK[CIBD];
// 1) plano geral (de tras): professor escrevendo no quadro
shot('sala',11.45,(t)=>{const K=[[0,[3.4,2.7,4.3],[-.6,1.1,-2.6],50],[2,[2.6,2.1,3.4],[-.8,1.2,-2.8],46]];cam(...Object.values(camK(t,K)).slice(0,3));
 CLASS(t,{ex:(i,t)=>({e:'n',m:'f',b:'w'})});const wr=sn(t*10)*.5+.5;
 C('PROF',{x:-.8,z:-3.55,ang:180,pose:{...PO.stand(t),shf:[4,118+8*sn(t*6)],sab:[8,40],el:[12,30+10*wr]},ex:{e:'n',m:'s'}});
 fxb(BOARD(ez2(t,0,1.8)));FX.lite={ld:[-.8,-.5]}});
// 2) de frente: o protagonista nao entende nada
shot('sala',13.4,(t)=>{const K=[[0,[-.5,1.34,-1.3],[-.85,1.3,1.67],30],[2.95,[-.68,1.32,-.95],[-.85,1.3,1.67],28]];cam(...Object.values(camK(t,K)).slice(0,3));
 const sc=(sn(t*7)*.5+.5);CLASS(t,{nocib:0,each:(i,k)=>k=='CIB'?{pose:{...PO.sit(t),shf:[40,-20],sab:[6,160],el:[60,195+10*sc],ain:[18,40],tilt:-8+4*sn(t*2)},ex:{e:'w',m:'w',b:'w',sweat:2,lx:.3,ly:-.4}}:{}});
 FX.fg=fgDesk([5,8,9,10,11]);const hs=HEADP();if(hs)fxs(QMARK(hs[0]+hs[2]*1.2,hs[1]-hs[2]*.8,t,3,'#fff'));fxb(BOARD(1))});
// 3) a prova chega na carteira
shot('sala',16.35,(t)=>{const K=[[0,[1.7,1.7,3.9],[-.3,.95,.6],44],[2.2,[1.3,1.6,3.6],[-.6,.95,1.0],40]];cam(...Object.values(camK(t,K)).slice(0,3));
 CLASS(t,{each:(i,k)=>k=='CIB'?{ex:{e:'w',m:'w',b:'w',ly:.5}}:{}});const wk=ez2(GT,16.4,17.9),px=lp(.05,-.2,wk),pz=lp(-1.2,1.15,wk);
 const give=ez2(GT,S_PROVA-.45,S_PROVA-.1)-ez2(GT,S_PROVA+.2,S_PROVA+.6);
 C('PROF',{x:px,z:pz,ang:wk<1?0:-80,pose:wk<1?{...PO.walk(GT*7),shf:[50,-10],el:[80,15]}:{...PO.stand(t),shf:[lp(50,75,give),4],el:[lp(80,25,give),12]},hold:[STACK,null],ex:{e:'n',m:'s'}});
 if(GT>S_PROVA-.1)fxs(PAPER(CIBD,{n:6,rot:.05+.3*Math.exp(-(GT-S_PROVA)*8)}))});
// 4) por cima do ombro: a folha com formulas dificeis; depois o rosto suando
shot('sala',18.6,(t)=>{cam([CXc+.85,1.95,CZc+1.4],[CXc-.05,.8,CZc],28);
 CLASS(t,{each:(i,k)=>k=='CIB'?{pose:{...PO.sit(t),shf:[42,46+3*sn(t*30)],el:[62,72],ain:[18,26],hnod:20},ex:{e:'w',m:'w',b:'w',sweat:2,ly:.6},hold:[null,PENCIL()]}:{}});
 fxb(PAPER(CIBD,{n:6,rot:.05,wob:1}));FX.lite={ld:[-.8,-.5]}});
shot('sala',19.5,(t)=>{cam([CXc+.12,1.27,lp(-.95,-.78,t)],[CXc,1.22,CZc+.47],26);
 CLASS(t,{each:(i,k)=>k=='CIB'?{pose:{...PO.sit(t),shf:[42,46+3*sn(t*30)],el:[62,72],ain:[18,26]},ex:{e:'w',m:'w',b:'w',sweat:2,ly:.6,lx:.2*sn(t*9)},armsTop:1,hold:[null,PENCIL()]}:{}});
 FX.fg=fgDesk([5,8,9,10,11]);FX.lite={ld:[-.8,-.5]};FX.shake=2});
// 5) A RODA aparece acima da cabeca e comeca a girar
shot('sala',20.45,(t)=>{const tl=ez2(GT,S_CAB-.2,S_CAB+.7);cam([CXc+.08,lp(1.05,.9,tl),lp(-.95,-1.1,tl)],[CXc,lp(1.25,1.75,tl),CZc+.47],lp(32,34,tl));
 const wo=ez2(GT,S_RODA-.05,S_RODA+.7);const gk=adaptK(GT);
 CLASS(t,{each:(i,k)=>k=='CIB'?{pose:{...PO.sit(t),hnod:-14*tl},ex:{e:GT>S_GIR-.1?'g':'w',m:GT>S_GIR?'o':'w',b:'u',ly:-1,lx:0},armsTop:1,hold:[null,PENCIL()]}:{ex:{e:'d',m:'f',b:'w',ly:.6}}});
 FX.fg=fgDesk([5,8,9,10,11]);WH({op:wo,glow:Math.max(.9*(1-wo),gk*.5),up:2.05});FX.lite=goldLite(gk);
 const hs=HEADP();if(hs&&wo<1)FX.pf=[[hs[0],hs[1]-hs[2]*2,hs[2]*4,40,'255,200,90',.9*(1-wo*.5),'in',1.3]];
 if(GT>S_GIR-.1)FX.tint=`20,8,0,${(.25*ez2(GT,S_GIR-.1,S_GIR+.3)).toFixed(3)}`});
// 6) o cerebro analisa: formulas saem da folha e viram vistos
shot('sala',23.6,(t)=>{cam([CXc+.04,1.32,lp(-.65,-.4,t/4.5)],[CXc,1.42,CZc+.47],30);
 CLASS(t,{each:(i,k)=>k=='CIB'?{pose:{...PO.sit(t),hnod:6},ex:{e:'g',m:'k',b:'a'},armsTop:1,hold:[null,PENCIL()]}:{}});
 FX.fg=fgDesk([5,8,9,10,11]);WH({up:2.0});FX.lite=goldLite(1);FX.tint='18,8,0,.32';const hs=HEADP();
 if(hs){glow(hs[0],hs[1],hs[2]*2.4,'255,190,70',.35+.2*sn(GT*6));for(let i=0;i<8;i++){const t0=23.9+i*.45,k=(GT-t0)/1.1;if(k<0||k>1.25)continue;const sx=200+((i*317)%680),sy=1850,ex=hs[0]+(i%2?-1:1)*hs[2]*.3,ey=hs[1]-hs[2]*.1,e=ez(Math.min(1,k));
   const x=lp(sx,ex,e)+120*sn(e*3.14)*(i%2?1:-1),y=lp(sy,ey,e)-200*sn(e*3.14);if(k<1)fxs(TX(FORM[i],x,y,62*(1-.45*e),'#fff6d0',{ff:FF,fw:700,st:'#6a3a00',sw:.12,op:Math.min(1,k*5)}));
   else fxs(`<path transform="translate(${f1(ex+(i-3.5)*hs[2]*.35)} ${f1(ey-hs[2]*1.3)}) scale(${(pop(GT,t0+1.1)*1.2).toFixed(2)})" d="M-14 0l10 12l20-24" stroke="#4dff7a" stroke-width="8" fill="none" stroke-linecap="round" opacity="${(1-(k-1)*4).toFixed(2)}"/>`)}
  for(let i=0;i<14;i++){const a=i/14*6.283,r1=hs[2]*1.15,r2=hs[2]*(1.6+.3*sn(GT*4+i));fxs(`<path d="M${f1(hs[0]+cs(a)*r1)} ${f1(hs[1]+sn(a)*r1)}L${f1(hs[0]+cs(a)*r2)} ${f1(hs[1]+sn(a)*r2)}" stroke="#ffd36a" stroke-width="3" opacity=".5"/><circle cx="${f1(hs[0]+cs(a)*r2)}" cy="${f1(hs[1]+sn(a)*r2)}" r="4" fill="#fff3c4" opacity=".8"/>`)}}});
// 7) relogio acelerado
shot('sala',28.1,(t)=>{window.CLK=8.2+ez(t/1.2)*.95;cam([.25,2.6,-2.75],[0,2.82,-4.2],30+4*t);FX.zoom=.02*sn(t*20)*Math.exp(-t*2);
 fxs(SPEEDL(GT,.5,{cx:540,cy:860,r0:420,n:26,col:'#fff'}))});
// 8) escrevendo rapido -> "facil"
shot('sala',29.3,(t)=>{cam([CXc+.6,1.42,lp(-.55,-.35,t/2)],[CXc,1.12,CZc+.4],34);const done=GT>S_FAC-.05,lean=ez2(GT,S_FAC-.05,S_FAC+.35);
 const wr={...PO.sit(t),shf:[42,50+12*sn(t*40)],el:[62,70+14*sn(t*33)],ain:[18,28]},wp=done?mixP(wr,{...PO.sit(t),lean:-12,shf:[-20,-20],sab:[160,160],el:[200,200],ain:[40,40]},lean):wr; // "facil": maos atras da cabeca
 CLASS(t,{each:(i,k)=>k=='CIB'?{pose:wp,ex:{e:done?'h':'g',m:done?'s':'k',b:done?'n':'a'},armsTop:!done,hold:done?null:[null,PENCIL()]}:{}});
 FX.fg=fgDesk([5,8,9,10,11]);WH({up:2.0});FX.lite=goldLite(adaptK(GT));fxs(PAPER(CIBD,{n:6,ok:Math.floor(ez2(GT,29.4,S_FAC-.1)*6.99)}));
 if(!done){const hs=HEADP();if(hs)fxs(SPEEDL(GT,.35,{cx:hs[0],cy:hs[1]+300,r0:150,n:14,col:'#ffe9a8'}))}});
// 9) o professor mostra a nota 10
shot('sala',31.3,(t)=>{const K=[[0,[.3,1.25,.4],[.9,1.55,-3.2],40],[2.1,[.4,1.3,-.2],[.95,1.65,-3.2],34]];cam(...Object.values(camK(t,K)).slice(0,3));
 const raise=ez2(GT,S_NOT-.35,S_NOT+.1);C('PROF',{x:.95,z:-3.25,ang:0,pose:{...PO.stand(t),shf:[lp(10,95,raise),lp(10,100,raise)],el:[lp(14,40,raise),lp(14,40,raise)],ain:[lp(0,30,raise),lp(0,30,raise)]},ex:{e:'w',m:'o',b:'u'}});
 if(raise>.6){const p=pj(.95,1.95,-3.0),s=960/Math.tan(CAM.fov*D2R/2)/p[2]*.0016;fxs(`<g transform="translate(${f1(p[0])} ${f1(p[1])}) scale(${s.toFixed(3)})"><rect x="-130" y="-170" width="260" height="340" fill="#fbfbf6" stroke="${INK}" stroke-width="6"/>${[0,1,2,3,4].map(j=>`<path d="M-100 ${-110+j*50}H40" stroke="#99a" stroke-width="8"/><path d="M60 ${-120+j*50}l14 16l28-32" stroke="#1a9a3a" stroke-width="9" fill="none"/>`).join('')}<g transform="translate(40 110) scale(${pop(GT,S_NOT+.15).toFixed(3)})"><circle r="62" fill="none" stroke="#e02020" stroke-width="10"/>${TX('10',0,24,72,'#e02020')}</g></g>`)}
 CLASS(t,{ex:(i)=>({e:'w',m:'o',b:'u',ly:-.3})});fxb(BOARD(1))},{res:.6});
// 10) a turma inteira olha para ele
shot('sala',33.4,(t)=>{const K=[[0,[-2.45,1.5,-.95],[-.3,1.05,1.7],40],[2.1,[-2.25,1.45,-.78],[-.4,1.05,1.7],38]];cam(...Object.values(camK(t,K)).slice(0,3));
 const tn=ez2(GT,33.55,34.1);CLASS(t,{each:(i,k)=>k=='CIB'?{pose:{...PO.sit(t),lean:-8,shf:[-20,-20],sab:[160,160],el:[200,200],ain:[40,40]},ex:{e:'h',m:'s',blush:1}}:{dyaw:0,pose:{...PO.sit(t,i),hyaw:0},ex:{e:'w',m:'o',b:'u',lx:i<9?1:-1}},ex:null});
 FX.fg=fgDesk([5,8,9,10,11]);WH({up:2.0});
 const hs=HEADP();if(hs&&GT>S_MAI)fxs(`<g transform="translate(${f1(hs[0]+hs[2]*1.8)} ${f1(hs[1]-hs[2]*.5)}) scale(${pop(GT,S_MAI).toFixed(3)}) rotate(-12)"><circle r="70" fill="#fff" stroke="#e02020" stroke-width="10"/>${TX('10',0,26,76,'#e02020')}</g>`);
 for(let i=0;i<16;i++){const ph=(GT*.6+rnd(i,3.3))%1;fxs(`<rect x="${f1(rnd(i,7.1)*1080)}" y="${f1(-40+ph*2000)}" width="16" height="9" fill="${['#ffd23a','#ff5d8f','#2ec4b6','#7a5cff'][i%4]}" transform="rotate(${f1(GT*200+i*40)} ${f1(rnd(i,7.1)*1080)} ${f1(-40+ph*2000)})" opacity="${(ez2(GT,S_MAI,S_MAI+.3)).toFixed(2)}"/>`)}});
// 11) "apenas a primeira adaptacao": contra-plongee, o primeiro cabo acende
shot('sala',35.5,(t)=>{const K=[[0,[CXc+1.4,.75,-.95],[CXc,1.6,CZc+.6],42],[2.25,[CXc+1.2,.7,-.75],[CXc,1.85,CZc+.6],40]];cam(...Object.values(camK(t,K)).slice(0,3));
 const st=ez2(GT,35.6,36.3);C('CIB',{x:CXc,z:CZc+.62,ang:200,pose:mixP(PO.sit(t),PO.stand(t),st),ex:{e:'d',m:'k',b:'a'},outfit:CIBO.escola,hero:1});
 WH({up:2.05,glow:.3+.5*ez2(GT,36.5,36.9)});FX.lite=goldLite(.7);
 const W=FX.wheel;if(W){/* brilho no cabo aceso */}
 if(t>1.9)FX.flash=(t-1.9)/.35*.35});
// =====================================================================
//  ATO 3 — CORRIDA
// =====================================================================
const LN=k=>TRK.lane(k),FIN=TRK.FIN;
const R_LAR=wt(10,'largada',.1),R_DIS=wt(10,'dispararam',0),R_ANA=CK.race[0],R_APE=CK.race[1],R_ULT=wt(12,'ultima',0),R_PAS=CK.race[2];
const R_INC=wt(13,'inconformados',0),R_TEN=wt(13,'tentar',0),R_GIG=CK.race[3],R_COS=CK.race[4],R_CON=CK.race[5],R_TRJ=CK.race[6],R_GIR=CK.race[7],R_RID=wt(19,'ridiculas',0);
const RIV=['RN1','RN2','RN3','RN4','RN5','RN6'];
// placar eletronico: textos na tela de LED
const BOARDT=(l1,l2,o={})=>fxb(onPlane([83.3,19.2,18.1],[83.3,19.2,41.9],[83.3,9.4,18.1],2400,1000,`<rect width="2400" height="1000" fill="#050812"/>`+TX(l1,1200,420,300,o.c1||'#ffd23a',{ff:'Poppins'})+TX(l2,1200,820,260,o.c2||'#fff',{ff:'Poppins'})+`<rect width="2400" height="1000" fill="url(#led)" opacity=".35"/>`));
const LEDDEF=`<defs><pattern id="led" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#000"/><circle cx="6" cy="6" r="4" fill="#fff"/></pattern></defs>`;
const runP=(x,q=1,k=1)=>PO.run(x*2.25,q,k);  // passada presa a distancia percorrida (sem patinar)
const RUN=(key,x,lane,o={})=>C(key,{x,z:typeof lane=='number'&&lane<20?LN(lane):lane,ang:90,pose:runP(x+(o.ph||0),o.q??1,o.k??1),ex:o.ex||{e:'d',m:'gr',b:'a'},outfit:key=='CIB'?CIBO.corrida:null,hero:key=='CIB',...o});
// 1) estadio: grua descendo das torres ate a linha de largada
shot('est',37.75,(t)=>{const K=[[0,[8,26,22],[40,3,40],46],[2.8,[23.5,1.7,48.5],[31,1.1,40],40]];cam(...Object.values(camK(t,K)).slice(0,3));
 const wk=ez2(GT,38.3,40.4);C('CIB',{x:lp(26.5,29.1,wk),z:LN(3),ang:90,pose:PO.walk(GT*6),ex:{e:'d',m:'k',b:'a'},outfit:CIBO.corrida,hero:1});
 RIV.forEach((k,i)=>{const ln=[1,2,4,5,6,7][i];C(k,{x:29.3+.15*sn(i),z:LN(ln),ang:90,pose:{...PO.stand(GT,i),shf:[8+20*sn(GT*2+i),8],sab:[20,20]},ex:{e:'n',m:'f'}})});
 WH({up:2.0});FX.crowd=.6;BOARDT('1500 M','FINAL');ui(LEDDEF)});
// 2) largada: tiro de partida, todos saem; ele sai atrasado
const crouch={lean:32,hip:[46,-18],knee:[52,18],hab:[6,6],shf:[-30,40],el:[60,70],sab:[10,10],hnod:-8};
shot('est',40.55,(t)=>{cam([34.6,.95,LN(0)-1.2],[29.3,1.15,LN(3.9)],40);const go=GT>R_LAR+.12;
 RIV.forEach((k,i)=>{const ln=[1,2,4,5,6,7][i],tt=Math.max(0,GT-R_LAR-.12-.04*i),x=29.4+2.6*tt*tt+2*tt;C(k,{x,z:LN(ln),ang:90,pose:go?mixP(crouch,runP(x,1,1),cl(tt*4)):{...crouch,lean:32+2*sn(GT*3+i)},ex:{e:'d',m:go?'gr':'f',b:'a'}})});
 const ct=Math.max(0,GT-R_LAR-.55),cx=29.4+1.2*ct*ct+.6*ct;C('CIB',{x:cx,z:LN(3),ang:90,pose:GT<R_LAR+.55?{...crouch,lean:32}:mixP(crouch,{...runP(cx,.1,1),lean:-6,sab:[60,60],shf:[60,-40]},cl(ct*3)),ex:{e:go?'w':'d',m:go?'o':'f',b:go?'u':'a'},outfit:CIBO.corrida,hero:1});
 C('STR',{x:27.2,z:LN(0)-1.6,ang:60,pose:{...PO.stand(GT),shf:[4,lp(4,165,ez2(GT,40.6,40.85))],sab:[8,26],el:[12,8]},ex:{e:'c',m:'f'}});
 const g=pj(27.4,2.35,LN(0)-1.5);if(GT>R_LAR){const d=GT-R_LAR;fxs(`<g opacity="${cl(1-d/1.4).toFixed(2)}">${[0,1,2,3,4].map(i=>`<circle cx="${f1(g[0]+(i-2)*14+30*d*sn(i))}" cy="${f1(g[1]-60*d-i*8)}" r="${f1(14+40*d+i*4)}" fill="#e8e8ee" opacity=".7"/>`).join('')}</g>`+STARB(g[0],g[1],R_LAR,.5,'#fff2a8',.18));FX.flash=.3*Math.exp(-d*14)}
 WH({up:2.0});FX.crowd=GT>R_LAR?.9:.3});
shot('est',41.75,(t)=>{const cx=-30+2.2*t+1.0*t*t;cam([cx-4.2,1.55,LN(3.6)],[cx+4,.95,LN(3.6)],38);
 RIV.forEach((k,i)=>{const ln=[1,2,4,5,6,7][i],x=cx+2.2+7.5*t+(i%3)*.9;RUN(k,x,ln,{ex:{e:'d',m:'gr',b:'a'}})});
 RUN('CIB',cx,3,{q:.1,ex:{e:'w',m:'o',b:'w',sweat:1}});WH({up:2.0});FX.crowd=.8;fxs(SPEEDL(GT,.25,{dir:-1,n:14}))});
// 3) a cada segundo ele analisa e aperfeicoa: linhas de leitura nos adversarios, forma melhorando
const qAt=t=>cl((t-R_ANA+.3)/(49.0-R_ANA+.3));
shot('est',43.65,(t)=>{const cx=-24+7*t;cam([cx-3.8,1.75,LN(2.0)],[cx+6,.9,LN(3.8)],38);const q=.12+.88*qAt(GT),gap=lp(7,3,qAt(GT));
 RIV.slice(0,4).forEach((k,i)=>RUN(k,cx+gap+[0,1.1,.5,1.6][i],[2,4,5,6][i],{ex:{e:'d',m:'gr',b:'a'}}));
 RUN('CIB',cx,3,{q,ex:{e:GT>R_ANA-.2?'g':'w',m:GT>R_ANA?'k':'o',b:'a'}});
 WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.7;
 const hs=HEADP();if(hs&&GT>R_ANA-.1){const k=ez2(GT,R_ANA-.1,R_ANA+.4);[0,1,2,3].forEach(i=>{const p=pj(cx+gap+[0,1.1,.5,1.6][i],.35,LN([2,4,5,6][i]));fxs(`<path d="M${f1(hs[0]+hs[2]*.3)} ${f1(hs[1])}L${f1(p[0])} ${f1(p[1])}" stroke="#ffd36a" stroke-width="3" stroke-dasharray="14 10" stroke-dashoffset="${f1(-GT*80)}" opacity="${(.75*k).toFixed(2)}"/><circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(30+6*sn(GT*8+i))}" fill="none" stroke="#ffd36a" stroke-width="4" opacity="${k.toFixed(2)}"/><path d="M${f1(p[0]-44)} ${f1(p[1])}h20M${f1(p[0]+24)} ${f1(p[1])}h20" stroke="#ffd36a" stroke-width="4" opacity="${k.toFixed(2)}"/>`)})}
 fxs(SPEEDL(GT,.2,{dir:-1,n:12}))});
shot('est',46.95,(t)=>{const cx=-1+7.4*t;cam([cx+3.4,1.1,LN(3)-1.6],[cx,1.15,LN(3)],34);const q=.12+.88*qAt(GT);
 for(let g=1;g<=2;g++)RUN('CIB',cx-g*.06,3,{q:1,ph:-.25*g,ghost:'#ffc23a',op:.32-.1*g,nosh:1,hero:0,sc:1.02});
 RUN('CIB',cx,3,{q,ex:{e:'g',m:'k',b:'a'}});RUN('RN2',cx+2.6-.3*t,4,{ex:{e:'d',m:'gr',b:'a'}});
 WH({up:2.0});FX.lite=goldLite(Math.max(.5,adaptK(GT)));FX.crowd=.7;fxs(SPEEDL(GT,.3,{dir:-1,n:16}))});
// 4) ultima volta: o sino e a ultrapassagem
shot('est',49.7,(t)=>{cam([40,8.6,30],[83.3,14.2,30],34);BOARDT('ÚLTIMA','VOLTA',{c1:'#ff5040'});ui(LEDDEF);FX.zoom=.03*pop(GT,R_ULT)-.03});
shot('est',50.55,(t)=>{const cx=-18+9.5*t;cam([cx+5.5,.75,LN(3.2)+.3],[cx+.5,1.2,LN(3.2)],38);const pass=t/2.5;
 [['RN1',2,0],['RN3',3,1.6],['RN2',4,.6],['RN4',5,2.4]].forEach(([k,ln,o],i)=>{const x=cx+3.2-lp(0,5.6,ez(pass))+o;RUN(k,x,ln,{ex:{e:x<cx?'w':'d',m:x<cx?'o':'gr',b:x<cx?'u':'a'}})});
 RUN('CIB',cx,3.5,{ex:{e:'g',m:'k',b:'a'}});WH({up:2.0});FX.lite=goldLite(.8);FX.crowd=1;fxs(SPEEDL(GT,.6,{cx:540,cy:880,r0:430,n:30}))});
// 5) os atletas inconformados
shot('est',53.05,(t)=>{const cx=0+7*t;cam([cx+8.5,1.3,LN(2.6)],[cx+.6,1.0,LN(4.4)],42);const nod=ez2(GT,R_TEN-.2,R_TEN+.4);
 [['RN1',2.6,0],['RN2',3.8,1.2],['RN3',5,2.4],['RN4',6.2,-1.0]].forEach(([k,ln,o],i)=>RUN(k,cx+o,ln,{ex:{e:'a',m:i%2?'g':'t',talk:i%2?0:.4+.4*sn(GT*9+i),b:'a',sweat:1,lx:nod>0?(i<2?1:-1)*nod:0},pose:{...runP(cx+o),hyaw:(i<2?1:-1)*30*nod*sn(cl((GT-R_TEN)/1.4)*3.14)}}));
 WH({up:2.0,op:0});FX.crowd=.6});
// 6) passos gigantes
shot('est',58.7,(t)=>{const cx=8+7*t;cam([cx+6.2,1.3,LN(0)-2.2],[cx+.5,1.25,LN(3.6)],38);
 const ph=GT*5.2,air=130*ab(sn(ph)),gx=cx-1+lp(0,3.2,ez2(GT,59.1,60.4))-lp(0,4,ez2(GT,R_GIG,R_GIG+.9));
 C('RN1',{x:gx,z:LN(4),ang:90,pose:{...runP(0,1,1),hip:[12+80*sn(ph),12-80*sn(ph)],knee:[30,30],air,lean:8,shf:[-60*sn(ph),60*sn(ph)],el:[40,40]},ex:{e:'d',m:'gr',b:'a'}});
 RUN('CIB',cx,3,{ex:{e:GT>R_GIG-.2?'g':'d',m:'k',b:'a'},k:GT>R_GIG?1.25:1});WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.7;
 const p=pj(gx,0,LN(4));if(ab(sn(ph))<.12)fxs(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1])}" rx="60" ry="12" fill="none" stroke="#fff" stroke-width="5" opacity=".6"/>`)});
// 7) correndo de costas (e fazendo careta)
shot('est',61.6,(t)=>{const cx=-28+7*t;cam([cx-3.6,1.3,LN(5.2)+.6],[cx+.6,1.15,LN(3.5)],36);
 C('RN2',{x:cx+1.1,z:LN(4),ang:-90,pose:{...PO.run(-(cx+1.1)*2.25,.8,1),lean:-10,hyaw:0},ex:{e:'h',m:'o',b:'u'}});
 RUN('CIB',cx,3,{ex:{e:GT>R_COS-.2?'g':'n',m:'f',b:'n'}});WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.7;fxs(SPEEDL(GT,.2,{dir:-1,n:10}))});
// 8) bracos exagerados
shot('est',63.65,(t)=>{const cx=-12+7*t;cam([cx+5,1.3,LN(5.8)+1.0],[cx+.2,1.2,LN(3.6)],36);const a=GT*780;
 C('RN3',{x:cx+.7,z:LN(4.2),ang:90,pose:{...runP(cx+.7),shf:[a%360,(a+180)%360],sab:[25,25],el:[5,5],tilt:8*sn(GT*9)},ex:{e:'s',m:'o',b:'u'}});
 RUN('CIB',cx,3,{ex:{e:GT>R_CON-.3?'g':'n',m:GT>R_CON?'k':'f',b:'n',lx:.8}});WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.7;
 const p=pj(cx+.7,1.35,LN(4.2));for(let i=0;i<6;i++){const an=a*D2R*1.0+i;fxs(`<path d="M${f1(p[0]+cs(an)*120)} ${f1(p[1]+sn(an)*120)}A120 120 0 0 1 ${f1(p[0]+cs(an+.9)*120)} ${f1(p[1]+sn(an+.9)*120)}" stroke="#fff" stroke-width="6" fill="none" opacity=".35"/>`)}});
// 9) zigue-zague: a trajetoria prevista aparece e ele acompanha
const zz=x=>LN(4.2)+1.8*sn(x*.8);
shot('est',69.15,(t)=>{const cx=-12+7*t;cam([cx-4.6,4.4,LN(3.3)+1.2],[cx+1.6,.4,LN(3.9)],42);const rx=cx+2.2;
 C('RN4',{x:rx,z:zz(rx),ang:90-40*cs(rx*.8),pose:{...runP(rx),side:-14*cs(rx*.8)},ex:{e:'h',m:'g',b:'u'}});
 const fol=ez2(GT,71.2,72.4),zc=lp(LN(3),zz(cx),fol)-lp(0,zz(cx)-LN(3),ez2(GT,R_TRJ,R_TRJ+.5));RUN('CIB',cx,zc,{ex:{e:'g',m:'k',b:'a'},ang:90-40*cs(cx*.8)*fol});
 WH({up:2.0});FX.lite=goldLite(.7);FX.crowd=.7;const pp=[];for(let k=0;k<26;k++){const x=rx+k*.35;pp.push(pj(x,.02,zz(x)))}
 const ap=ez2(GT,70.6,71.3);fxs(`<path d="${pp.map((p,i)=>(i?'L':'M')+f1(p[0])+' '+f1(p[1])).join('')}" fill="none" stroke="#ffd36a" stroke-width="7" stroke-dasharray="4 18" stroke-linecap="round" stroke-dashoffset="${f1(GT*60)}" opacity="${(ap*(1-ez2(GT,R_TRJ,R_TRJ+.4))).toFixed(2)}"/>`)});
// 10) nao adiantava: os quatro desabam
shot('est',74.85,(t)=>{const cx=20;cam([cx+4.5,1.0,LN(4)+3.5],[cx,.6,LN(4)],40);
 ['RN1','RN2','RN3','RN4'].forEach((k,i)=>{const f=ez2(GT,74.95+i*.08,75.3+i*.08);C(k,{x:cx+(i-1.5)*.55,z:LN(3+i*.6),ang:90,rot:lp(0,i%2?84:-84,f),rotY:30,pose:{...PO.stand(GT,i),shf:[60,60],sab:[50,50]},ex:{e:f>.5?'x':'w',m:'o'}})});
 FX.crowd=.8});
// 11) chegada: rompe a fita em camera lenta; o segundo cabo acende
shot('est',75.5,(t)=>{const T=SLOW(GT,75.75,76.9,.3),tt=T-75.5,cx=tt<.75?FIN-2.4+6.5*tt:FIN-2.4+6.5*.75+6.5*(1-Math.exp(-(tt-.75)*3.5))/3.5,fk=ez2(tt,.8,1.7);cam([FIN+7.8+2.2*fk,1.15+.1*fk,LN(3)+1.2-.3*fk],[lp(FIN-.2,cx-.3,fk),1.3+.1*fk,LN(3)],32);
 const stop=ez2(tt,.95,1.6);RUN('CIB',cx,3,{ex:{e:stop>.5?'h':'g',m:stop>.5?'s':'k',b:'a'},pose:mixP(runP(cx),PO.celeb(GT),stop)});
 const cut=cx>FIN,A1=pj(FIN,1.15,LN(0)-.3),B1=pj(FIN,1.15,LN(8)+.3),m1=pj(Math.min(cx,FIN+1.2)+.25,1.15,LN(3));
 fxb(cut?`<path d="M${f1(A1[0])} ${f1(A1[1])}Q${f1(lp(A1[0],m1[0],.5))} ${f1(A1[1]+40)} ${f1(m1[0]-20)} ${f1(m1[1]+60+20*sn(GT*8))}" stroke="#fff" stroke-width="6" fill="none"/><path d="M${f1(B1[0])} ${f1(B1[1])}Q${f1(lp(B1[0],m1[0],.5))} ${f1(B1[1]+40)} ${f1(m1[0]+30)} ${f1(m1[1]+70+20*sn(GT*7))}" stroke="#fff" stroke-width="6" fill="none"/>`:`<path d="M${f1(A1[0])} ${f1(A1[1])}L${f1(B1[0])} ${f1(B1[1])}" stroke="#fff" stroke-width="6"/>`);
 [['RN1',2,-2.6],['RN2',4,-3.4],['RN3',5,-4.2]].forEach(([k,ln,o])=>{const x=Math.min(cx+o,FIN+.6);RUN(k,x,ln,{ex:{e:'w',m:'o',b:'w',sweat:1}})});
 WH({up:2.0});FX.lite=goldLite(.9);FX.crowd=1;if(GT>75.75&&GT<76.9)FX.tint='255,190,80,.07';
 if(GT>R_RID-.2)FX.pf=[[540,700,500,40,'255,200,90',.8,'out',.8]]});
// =====================================================================
//  ATO 4 — LUTAS
// =====================================================================
const RP=RING.P;
const F_LUT=wt(20,'lutas',0),F_ENT=wt(21,'entrou',0),F_PRI=wt(22,'primeiro',0),F_GIR=CK.fight[0],F_DES=CK.fight[1],F_PRO=CK.fight[2];
const F_DSP=wt(26,'desesperados',0),F_TEN=wt(26,'tentaram',0),F_SO=CK.fight[3],F_FEC=CK.fight[4],F_TRO=CK.fight[5],F_TON=CK.fight[6],F_GI2=wt(30,'girar',0),F_ATA=wt(30,'atacar',0);
// curva do golpe: antecipacao -> golpe rapido -> segura no contato -> volta
const PK=h=>{const d=GT-h;if(d<-.18||d>.5)return 0;if(d<-.07)return -.3*sn((d+.18)/.11*Math.PI/2);if(d<0)return lp(-.3,1,ez((d+.07)/.07));if(d<.08)return 1;return Math.max(0,1-ez((d-.08)/.32))};
const COMBO=(base,L)=>{let p=base;for(const [h,sd,kd] of L){const k=PK(h);if(k!=0){p=PUNCH(base,sd,k,kd);break}}return p};
const DG=(t0,a=.12,b=.3)=>cl(ez2(GT,t0-a,t0)-ez2(GT,t0+b,t0+b+.3));
const DODGES=(base,L)=>{let p=base,on=0;for(const [h,kd] of L){const k=DG(h);if(k>0){p=DODGE(base,kd,k);on=k;break}}return[p,on]};
const BOP=(t0)=>{const d=GT-t0;return d<0||d>.7?0:Math.exp(-d*6)*sn(Math.min(1,d/.05)*1.57)};
const STARS=(x,y,t,n=4,r=70)=>{let s='';for(let i=0;i<n;i++){const a=t*5+i/n*6.283;s+=`<path transform="translate(${f1(x+cs(a)*r)} ${f1(y+sn(a)*r*.35)}) scale(.9)" d="M0-16L4-5L16-5L6 2L10 14L0 7L-10 14L-6 2L-16-5L-4-5Z" fill="#ffe14d" stroke="${INK}" stroke-width="3"/>`}return s};
const orbit=(a,d,h,tg=[0,RP+.95,0],fov=32)=>cam([tg[0]+Math.sin(a*D2R)*d,h,tg[2]+Math.cos(a*D2R)*d],tg,fov);
const RF=()=>{FX.fg=fgNear(['rope','post'],[0,1,0],.6)};
const LO=CIBO.luta;
// 1) as luzes do ginasio acendem uma a uma
shot('rin',79.55,(t)=>{const K=[[0,[7,9.5,13],[0,1.6,0],44],[1.9,[4.2,3.6,8.2],[0,1.7,0],40]];cam(...Object.values(camK(t,K)).slice(0,3));
 const on=[79.75,80.05,80.35,80.75].filter(x=>GT>x).length,k=on/4;FX.L=SETS.rin.L.map((l,i)=>[...l.slice(0,3),...l.slice(3).map(v=>v*(i==0?k:.4+.6*k))]);FX.ka=SETS.rin.ka.map(v=>v*(.4+.6*k));FX.beam=k*1.3;
 FX.beams=RING.lamps.slice(0,on).map(([x,y,z])=>[[x,y,z],[x*.12,RP,z*.12],.25,1.9,'255,240,215',.09]);FX.crowd=.2+.6*k;FX.flash=.25*sh1(GT,[79.75,80.05,80.35,80.75],10);
 C('REF',{x:0,y:RP,z:.3,ang:20,pose:PO.stand(t),ex:{e:'n',m:'f'}});RF()});
// 2) ele entra no ringue sem experiencia
shot('rin',81.45,(t)=>{orbit(lp(150,165,t/2.7),6.6,2.75,[0,RP+.9,1.2],32);const st=ez2(GT,81.6,82.6),inside=ez2(GT,82.2,82.9);
 const shake=GT>82.8?6*sn(GT*40):0;C('CIB',{x:.2,y:RP,z:lp(3.6,2.2,inside),ang:180,pose:st<1&&inside<1?{...PO.stand(t),lean:lp(0,48,st)*(1-inside),knee:[lp(4,60,st)*(1-inside)+shake,lp(4,40,st)*(1-inside)-shake],hip:[30*st*(1-inside),10],shf:[40,40],el:[80,80]}:{...PO.guard(t),knee:[28+shake,24-shake],lean:-4,shf:[30,30],el:[90,90]},ex:{e:'w',m:'w',b:'w',sweat:2,lx:sn(GT*2)},outfit:LO,hero:1});
 C('REF',{x:-.8,y:RP,z:.6,ang:160,pose:{...PO.stand(t),shf:[4,lp(20,115,ez2(GT,82.6,83)),],sab:[10,38],el:[12,40+30*sn(GT*6)]},ex:{e:'n',m:'s'}});
 C('BX1',{x:-2.0,y:RP,z:-1.5,ang:40,pose:PO.guard(GT,1),ex:{e:'a',m:'g',b:'a'}});WH({up:2.0});FX.crowd=.5;RF()});
// 3) primeiro combate: ele mal acompanha
const B1=[[84.7,0,'jab'],[85.05,0,'jab'],[85.4,1,'cross'],[86.1,1,'hook'],[86.7,0,'jab'],[87.2,1,'upper'],[87.9,0,'jab'],[88.3,1,'cross']];const B1H=[85.4,86.1,87.2,88.3];
shot('rin',84.15,(t)=>{orbit(lp(22,34,t/5),6.4,3.25,[0,RP+.95,0],30);
 C('BX1',{x:.42,y:RP,z:-.02,ang:-90,pose:COMBO(PO.guard(GT,2),B1),ex:{e:'a',m:'g',b:'a'}});
 const b=Math.max(...B1H.map(BOP));const cp={...PO.guard(GT),shf:[60,64],el:[130,134],ain:[30,30],lean:-6-26*b,tilt:14*b,hnod:-18*b,knee:[30+6*sn(GT*30),26]};
 C('CIB',{x:-.45-.15*b,y:RP,z:0,ang:90,pose:cp,ex:{e:b>.3?'x':(GT>86.4?'s':'c'),m:b>.2?'o':'w',b:'w',sweat:2},outfit:LO,hero:1});WH({up:2.0});
 const hs=HEADP();if(hs&&GT>86.3)fxs(STARS(hs[0],hs[1]-hs[2]*1.1,GT,4,hs[2]*1.1));B1H.forEach(h=>{if(GT>h&&GT<h+.3&&hs)fxs(STARB(hs[0]+hs[2]*.6,hs[1],h,.55,'#fff2a8',.25))});
 FX.shake=10*Math.max(...B1H.map(h=>sh1(GT,[h],9)));FX.crowd=.7;RF();fxs(SPEEDL(GT,.18,{cx:540,cy:900,n:16}))});
// 4) "mas a roda comecou a girar": close com a roda
shot('rin',89.1,(t)=>{cam([lp(1.95,1.75,t/2.5),RP+1.05,.55],[-.5,RP+1.45,0],lp(32,27,ez2(GT,F_GIR-.2,F_GIR+.4)));
 C('CIB',{x:-.5,y:RP,z:0,ang:90,pose:{...PO.guard(GT),lean:4},ex:{e:GT>F_GIR-.25?'g':'d',m:GT>F_GIR?'k':'f',b:'a'},outfit:LO,hero:1});
 WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.ka=SETS.rin.ka.map(v=>v*lp(1,.5,ez2(GT,F_GIR-.2,F_GIR+.3)));FX.crowd=.3;FX.beam=lp(1,.4,ez2(GT,F_GIR-.2,F_GIR+.3))},{res:.55});
// 5) segundo confronto: desvia de tudo (imagens residuais)
const B2=[[92.35,0,'jab'],[93.0,1,'hook'],[93.75,0,'upper'],[94.35,1,'cross'],[95.1,1,'hook'],[95.75,0,'jab']];
const D2=[[92.35,'slipL'],[93.0,'duck'],[93.75,'back'],[94.35,'slipR'],[95.1,'duck'],[95.75,'slipL']];
shot('rin',91.65,(t)=>{const T=SLOW(GT,94.1,94.75,.35);orbit(lp(-28,-12,t/4.9),5.8,3.3,[0,RP+.95,0],30);
 C('BX2',{x:.4,y:RP,z:0,ang:-90,pose:COMBO(PO.guard(GT,1),B2),ex:{e:'a',m:'g',b:'a'}});
 const [cp,on]=DODGES(PO.guard(GT),D2);
 if(on>.05&&on<.98)for(let g=1;g<=3;g++){const gt0=GT;GT=gt0-g*.05;const [gp]=DODGES(PO.guard(GT),D2);GT=gt0;C('CIB',{x:-.45,y:RP,z:-.01*g,ang:90,pose:gp,outfit:LO,ghost:'#ffc23a',op:.38-g*.1,nosh:1,ex:{e:'g'}})}
 C('CIB',{x:-.45,y:RP,z:0,ang:90,pose:cp,ex:{e:'g',m:'k',b:'a'},outfit:LO,hero:1});WH({up:2.0});FX.lite=goldLite(Math.max(.5,adaptK(GT)));FX.crowd=.8;RF();
 if(GT>94.1&&GT<94.75)FX.tint='255,190,80,.06'});
// 6) terceiro: movimentos de lutador profissional
const C3=[[97.6,0,'jab'],[97.85,0,'jab'],[98.25,1,'cross'],[99.35,1,'upper']];const C3H=[97.6,97.85,98.25,99.35];
shot('rin',96.55,(t)=>{orbit(lp(28,14,t/4.5),5.6,3.2,[0,RP+.95,0],30);const st=Math.max(...C3H.map(BOP));
 const bp=DODGE(PO.guard(GT,3),'back',st*.8);bp.tilt=-10*st;C('BX3',{x:.5+.35*ez2(GT,99.4,99.9),y:RP,z:0,ang:-90,pose:GT>98.7&&GT<99.1?PUNCH(PO.guard(GT,3),1,PK(98.9),'hook'):bp,ex:{e:GT>99.4?'s':'a',m:'g',b:'a',sweat:GT>98.3?1:0}});
 const fw=.18*sn(GT*6);let cp=COMBO({...PO.guard(GT),air:3+3*sn(GT*12)},C3);if(DG(98.9)>0)cp=DODGE(cp,'duck',DG(98.9));
 C('CIB',{x:-.45+fw,y:RP,z:0,ang:90,pose:cp,ex:{e:'g',m:'k',b:'a'},outfit:LO,hero:1});WH({up:2.0});FX.lite=goldLite(Math.max(.6,adaptK(GT)));FX.crowd=1;RF();
 C3H.forEach(h=>{const p=pj(.35,RP+1.35,0);if(GT>h&&GT<h+.3)fxs(STARB(p[0],p[1],h,.7,'#ffd36a',.28)+SPARKS(p[0],p[1],h,.7))});FX.shake=12*sh1(GT,C3H,9)});
// 7) os adversarios ficam desesperados (fora do ringue, com o treinador)
const GRP=[['BX4',4.6,4.9,-140],['BX5',5.5,4.3,-125],['BX6',4.2,5.9,-155],['BX7',5.6,5.4,-135],['COA',5.0,6.6,-150]];
shot('rin',101.1,(t)=>{const K=[[0,[2.4,1.45,1.6],[5.0,1.1,5.2],40],[6.2,[3.2,1.4,2.9],[5.0,1.15,5.2],34]];cam(...Object.values(camK(t,K)).slice(0,3));const turn=ez2(GT,F_TEN-.1,F_TEN+.4);
 GRP.forEach(([k,x,z,a],i)=>{const pan={...PO.stand(GT,i),shf:[60+20*sn(GT*7+i),70+20*sn(GT*6+i)],el:[100,110],ain:[30,30],knee:[8+6*sn(GT*25+i),8]};
  C(k,{x,z,ang:a,pose:k=='COA'?{...PO.stand(GT),shf:[4,55+15*sn(GT*5)],sab:[8,95],el:[12,35+15*sn(GT*5)]}:mixP(pan,PO.guard(GT,i),turn),ex:turn>.5?{e:'d',m:'g',b:'a'}:{e:'w',m:i%2?'w':'o',b:'w',sweat:2},dyaw:turn*-25})});
 FX.crowd=.5;FX.L=SETS.rin.L},{res:.6});
// 8) pulando numa perna so
shot('rin',107.3,(t)=>{orbit(lp(18,30,t/2.9),5.6,3.2,[0,RP+.9,0],30);const hop=ab(sn(GT*8));
 C('BX4',{x:.45,y:RP,z:0,ang:-90,pose:{...COMBO(PO.guard(GT,4),[[107.9,0,'jab'],[108.5,1,'cross'],[109.2,0,'jab'],[109.8,1,'cross']]),hip:[70,-10],knee:[110,20],air:40*hop,lean:6},ex:{e:'d',m:'g',b:'a',sweat:1}});
 const [cp]=DODGES(PO.guard(GT),[[107.9,'slipL'],[108.5,'back'],[109.2,'slipR'],[109.8,'duck']]);const mim=ez2(GT,F_SO-.1,F_SO+.3);
 C('CIB',{x:-.45,y:RP,z:0,ang:90,pose:mim>0?{...cp,hip:[lp(cp.hip[0],70,mim),cp.hip[1]],knee:[lp(cp.knee[0],110,mim),cp.knee[1]],air:40*hop*mim}:cp,ex:{e:'g',m:'k',b:'a'},outfit:LO,hero:1});
 WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.8;RF()});
// 9) atacando de olhos fechados (e acertando o poste)
shot('rin',110.2,(t)=>{const K=[[0,[-2.4,3.6,5.2],[.1,RP+.85,-.5],34],[2.5,[-2.1,3.5,4.9],[.5,RP+.85,-.9],34]];cam(...Object.values(camK(t,K)).slice(0,3));const sw=GT*7,hitP=ez2(GT,111.9,112.2);
 C('BX5',{x:lp(.4,2.35,ez2(GT,111.4,112.2)),y:RP,z:lp(0,-2.4,ez2(GT,111.4,112.2)),ang:lp(-90,140,ez2(GT,111.3,111.6)),pose:{...PO.guard(GT,5),shf:[60+60*sn(sw),60+60*sn(sw+3)],sab:[40+40*cs(sw),40+40*cs(sw+2)],el:[30,30],lean:10},ex:{e:'c',m:GT>112.2?'o':'g',b:'a'},rot:-25*BOP(112.2),rotY:150});
 const lean=sn(GT*5)*.6;C('CIB',{x:-.5,y:RP,z:0,ang:90,pose:{...PO.guard(GT),side:22*lean,shf:[30,30],el:[100,100]},ex:{e:'g',m:'k',b:'n'},outfit:LO,hero:1});
 const pp=pj(2.95,RP+1.5,-2.95);if(GT>112.2&&GT<112.75)fxs(STARB(pp[0],pp[1],112.2,.8,'#fff2a8',.3)+STARS(pp[0],pp[1]-60,GT,3,60));FX.shake=14*sh1(GT,[112.2],8);
 WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.8;RF()});
// 10) finge tropecar, ataca escondido e cai de verdade
shot('rin',112.75,(t)=>{orbit(lp(20,32,t/3.25),5.8,3.25,[0,RP+.9,.2],30);const trip=ez2(GT,113.3,113.6)-ez2(GT,114.2,114.35),snk=PK(114.6),fall=ez2(GT,115.0,115.4);
 const bp=fall>0?{...PO.stand(GT),shf:[160,160],sab:[20,20],el:[10,10]}:snk!=0?PUNCH(PO.guard(GT,6),1,snk,'cross'):{...PO.guard(GT,6),lean:lp(8,55,trip),shf:[lp(40,150,trip),lp(52,-30,trip)],sab:[lp(26,70,trip),lp(22,60,trip)],el:[20,20],hip:[lp(26,-30,trip),lp(-14,60,trip)],knee:[28,lp(24,80,trip)]};
 C('BX6',{x:lp(.45,-.4,fall),y:RP,z:lp(0,.2,fall),ang:-90,pose:bp,ex:{e:fall>.5?'x':trip>.3?'w':'a',m:trip>.3?'o':'g',b:trip>.3?'u':'a'},rot:-88*fall,rotY:20});
 const step=ez2(GT,114.4,114.6);C('CIB',{x:-.45,y:RP,z:lp(0,.7,step),ang:90,pose:PO.guard(GT),ex:{e:'g',m:trip>.3?'f':'k',b:'n'},outfit:LO,hero:1});
 FX.shake=12*sh1(GT,[115.4],8);WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.8;RF()});
// 11) gira antes de atacar e fica tonto
shot('rin',116.0,(t)=>{orbit(lp(-16,-4,t/5.8),5.8,3.2,[0,RP+.9,0],30);const sp=ez2(GT,117.0,117.6),atk=PK(F_ATA+.15),diz=ez2(GT,F_TON-.6,F_TON),fl=ez2(GT,121.2,121.6);
 const yawS=sp>0&&GT<F_ATA?(GT-117)*900:0;const bp=diz>0?{...PO.stand(GT),shf:[30,30],sab:[50,50],el:[20,20],lean:12*sn(GT*4),side:15*sn(GT*3)}:atk!=0?PUNCH(PO.guard(GT,7),1,atk,'hook'):{...PO.stand(GT),shf:[20,20],sab:[85,85],el:[5,5]};
 C('BX7',{x:.5,y:RP,z:0,ang:-90,yaw:yawS?(-90+yawS):undefined,pose:bp,ex:{e:diz>.3?'s':'d',m:diz>.3?'o':'g',b:'a'},rot:-85*fl,rotY:20});
 const [cp]=DODGES(PO.guard(GT),[[F_ATA+.15,'slipR']]);C('CIB',{x:-.5,y:RP,z:0,ang:90,pose:cp,ex:{e:'g',m:diz>.3?'s':'k',b:'n'},outfit:LO,hero:1});
 const p=pj(.5,RP+.9,0);if(sp>0&&GT<F_ATA)for(let i=0;i<4;i++)fxs(`<ellipse cx="${f1(p[0])}" cy="${f1(p[1]+i*40-60)}" rx="${f1(110+i*12)}" ry="${f1(26+i*4)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="80 40" stroke-dashoffset="${f1(GT*900+i*50)}" opacity=".55"/>`);
 const hp=pj(.5,RP+1.45,0);if(diz>.3&&fl<.5)fxs(STARS(hp[0],hp[1]-70,GT,4,70));FX.shake=10*sh1(GT,[121.6],8);
 WH({up:2.0});FX.lite=goldLite(adaptK(GT));FX.crowd=.9;RF()});
// 12) nao adiantava: todos no chao
shot('rin',121.8,(t)=>{const K=[[0,[1.5,5.8,6.4],[0,RP+.5,0],42],[1.65,[1.2,5.2,5.6],[0,RP+.5,0],42]];cam(...Object.values(camK(t,K)).slice(0,3));
 [['BX4',1.6,-1.2,60],['BX5',-1.8,-1.4,-30],['BX6',1.2,1.6,110],['BX7',-1.5,1.3,-140]].forEach(([k,x,z,a],i)=>C(k,{x,y:RP,z,ang:a,pose:{...PO.stand(GT),shf:[160,170],sab:[30,30]},rot:i%2?88:-88,rotY:20,ex:{e:'x',m:'o'}}));
 C('CIB',{x:0,y:RP,z:0,ang:20,pose:{...PO.stand(GT),shf:[20,20],sab:[14,14],el:[40,40]},ex:{e:'n',m:'k',b:'n'},outfit:LO,hero:1});
 C('REF',{x:-.9,y:RP,z:-2,ang:30,pose:{...PO.stand(GT),shf:[4,-20],sab:[8,160],el:[12,200],ain:[0,40]},ex:{e:'w',m:'w',b:'w'}});WH({up:2.0});FX.crowd=.9;RF()});
// 13) a roda continuava girando: orbita heroica, terceiro cabo acende
shot('rin',123.45,(t)=>{orbit(lp(-60,60,ez(t/5.95)),2.75,RP+lp(1.15,1.5,t/6),[0,RP+1.3,0],38);
 C('CIB',{x:0,y:RP,z:0,ang:0,pose:{...PO.guard(GT),air:2},ex:{e:'g',m:'k',b:'a'},outfit:LO,hero:1});
 WH({up:2.0,glow:.35});FX.lite=goldLite(1);FX.crowd=1;FX.beam=1.3;FX.pf=[[540,1150,520,60,'255,200,90',.8,'rise',.8]];RF()},{res:.6});
// =====================================================================
//  ATO 5 — O ULTIMO COMBATE
// =====================================================================
const E_PER=wt(33,'perguntou',0),E_ADA=CK.fin[0];
shot('rin',129.4,(t)=>{const K=[[0,[-2.6,2.75,2.0],[1.2,1.95,-.6],38],[3.9,[-2.3,2.65,1.7],[.6,2.0,-.2],36]];cam(...Object.values(camK(t,K)).slice(0,3));
 const wk=ez2(GT,129.5,131.6);C('CHP',{x:lp(2.6,.62,wk),y:RP,z:lp(-2.4,-.05,wk),ang:wk<1?-50:-90,pose:wk<1?{...PO.walk(GT*6),shf:[30,30],el:[60,60]}:PO.guard(GT,8),ex:{e:'a',m:'g',b:'a'}});
 C('CIB',{x:-.55,y:RP,z:0,ang:90,pose:PO.guard(GT),ex:{e:'d',m:'f',b:'a'},outfit:LO,hero:1});WH({up:2.0});FX.crowd=.9;FX.beams=[[[.62,8.2,-.05],[.62,RP,-.05],.2,1.0,'255,240,215',.14],[[-.55,8.2,0],[-.55,RP,0],.2,1.0,'255,240,215',.1]];RF()});
shot('rin',133.3,(t)=>{cam([-1.6,RP+1.42,.95],[.62,RP+1.25,-.05],30);
 C('CHP',{x:.62,y:RP,z:-.05,ang:-90,pose:{...PO.guard(GT,8),shf:[14,18],el:[70,75],ain:[10,10],sab:[22,22]},ex:{e:'w',m:'t',b:'w',talk:Math.min(1,vox(GT)*1.6),sweat:2}});
 C('CIB',{x:-.55,y:RP,z:0,ang:90,pose:PO.guard(GT),ex:{e:'d',m:'f'},outfit:LO,hero:1,back:1});WH({up:2.0,op:.9});FX.crowd=.3;RF()},{res:.5});
shot('rin',136.35,(t)=>{cam([2.3,RP+1.5,.95],[-.55,RP+1.78,0],lp(31,29,t/1.35));
 C('CIB',{x:-.55,y:RP,z:0,ang:90,pose:{...PO.guard(GT),shf:[20,20],el:[60,60]},ex:{e:'n',m:'k',b:'n'},outfit:LO,hero:1});WH({up:2.0});FX.crowd=.3},{res:.5});
shot('rin',137.7,(t)=>{const a=lp(64,78,t/3.45);cam([-.55+Math.sin(a*D2R)*3.1,RP+1.45,Math.cos(a*D2R)*3.1],[-.55,RP+1.78,0],30);
 C('CIB',{x:-.55,y:RP,z:0,ang:90,pose:{...PO.guard(GT),shf:[20,20],el:[60,60]},ex:{e:GT>140.3?'g':'n',m:'t',talk:Math.min(1,vox(GT)*1.6),b:'n'},outfit:LO,hero:1});WH({up:2.0});FX.lite=goldLite(GT>140.3?.6:0);FX.crowd=.2},{res:.5});
shot('rin',141.15,(t)=>{const k=ez2(GT,141.2,E_ADA);cam([lp(2.7,2.05,k),RP+lp(1.5,1.35,k),lp(1.6,.85,k)],[-.55,RP+lp(1.7,1.95,k),0],lp(32,31,k));
 C('CIB',{x:-.55,y:RP,z:0,ang:90,pose:{...PO.guard(GT),shf:[20,20],el:[60,60]},ex:{e:'g',m:GT>E_ADA+.2?'k':'t',talk:Math.min(1,vox(GT)*1.6),b:'a'},outfit:LO,hero:1});
 WH({up:2.0,glow:.3+.7*ez2(GT,E_ADA,E_ADA+.3),shk:22});FX.lite=goldLite(1);FX.crowd=.3;FX.ka=SETS.rin.ka.map(v=>v*.7);FX.skip=x=>x.grp=='strip'},{res:.5});
shot('rin',144.75,(t)=>{const K=[[0,[1.1,2.5,3.2],[-.2,RP+1.4,0],34],[3.2,[2.2,5.0,8.5],[-.1,RP+.8,0],44]];cam(...Object.values(camK(t,K)).slice(0,3));
 C('CIB',{x:-.55,y:RP,z:0,ang:70,pose:PO.guard(GT),ex:{e:'g',m:'k',b:'a'},outfit:LO,hero:1});
 const fb=ez2(GT,144.8,145.4);C('CHP',{x:.62+.5*fb,y:RP,z:-.05,ang:-90,pose:{...PO.stand(GT),shf:[10,10],sab:[20,20],lean:-12*fb},ex:{e:'w',m:'o',b:'u',sweat:2}});
 WH({up:2.0,glow:.8});FX.lite=goldLite(1);FX.crowd=1;FX.beam=1.4;FX.pf=[[540,900,700,80,'255,200,90',.9,'out',.7]];
 const w=FX.wheel;fxs(SHOCK(540,1000,E_ADA+.05,1500,'#ffd36a',1.4,.35,26));if(t>2.5)FX.black=(t-2.5)/.6;RF()});
finalize();
// =====================================================================
//  BOTAO DE LIKE — aparece faltando 10 s para o fim e fica 5 s na tela (camada UI, logo abaixo das legendas).
//  Entra com um pulo, uma maozinha toca no polegar, o botao afunda, fica vermelho a partir do toque
//  (com estouro de coracoes e brilhos), da um brilho de vidro e sai encolhendo.
// =====================================================================
const LK0=TOTAL-10,LKD=5,LKX=540,LKY=1712,LKI=[-142,0];   // inicio, duracao, centro do botao, centro do icone (local)
const LK_TH='M32 50L44 44C50 40 54 30 53 20C52 10 58 5 64 7C72 10 72 22 69 32L67 40L86 40C95 40 96 52 87 53C95 54 95 65 86 66C93 67 93 77 85 78C91 80 89 91 81 91L40 91C35 91 32 88 32 84Z';
const LK_THL='M70 53L86 53M70 66L85 66M68 78L84 78';
const lkThumb=(fill,tr)=>`<g transform="${tr}"><rect x="4" y="46" width="24" height="48" rx="6" fill="${fill}" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/><path d="${LK_TH}" fill="${fill}" stroke="${INK}" stroke-width="6.5" stroke-linejoin="round"/><path d="${LK_THL}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" fill="none"/></g>`;
// mao de luva apontando (ponta do dedo em 0,0)
const LK_HS=`<rect x="-46" y="70" width="44" height="28" rx="14" transform="rotate(-28 -24 84)"/><rect x="-15" y="-2" width="30" height="92" rx="15"/><rect x="-22" y="52" width="92" height="86" rx="32"/><circle cx="29" cy="63" r="17"/><circle cx="51" cy="69" r="15"/><circle cx="67" cy="81" r="13"/>`;
const lkHand=(x,y,s,rot,op)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s.toFixed(3)})" opacity="${op.toFixed(3)}">
 <g fill="#000" opacity=".28" transform="translate(10 14)">${LK_HS}</g>
 <g fill="${INK}" stroke="${INK}" stroke-width="13" stroke-linejoin="round">${LK_HS}<rect x="-16" y="126" width="88" height="38" rx="12"/></g>
 <rect x="-16" y="126" width="88" height="38" rx="12" fill="#cfd5e2"/><g fill="#fff">${LK_HS}</g>
 <path d="M-8 60Q0 66 8 60M20 78L20 96M42 84L42 100" stroke="${INK}" stroke-width="4" stroke-linecap="round" fill="none"/>
 <path d="M58 104Q66 124 46 134" stroke="#dfe3ec" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
const lkEO=x=>{x=cl(x);return 1-(1-x)*(1-x)*(1-x)};          // ease out cubic
const lkInBack=x=>{x=cl(x);const c=1.7;return x*x*((c+1)*x-c)};
window.LIKE=gt=>{const u=gt-LK0;if(!(u>0&&u<LKD))return'';
 // entrada (pulo com sobra), respiracao, saida (encolhe com antecipacao)
 let S=ob(u,0,.42),yo=(1-lkEO(u/.42))*110,op=cl(u/.12);
 const vo=(u-(LKD-.42))/.42;if(vo>0){S*=1-lkInBack(vo);op*=cl((1-vo)/.35)}
 // toque: afunda 1.30-1.38 s, volta ate 1.52 s
 const TAP=1.30,pr=u<TAP?0:u<TAP+.08?ez((u-TAP)/.08):u<TAP+.22?1-ez((u-TAP-.08)/.14):0;
 S*=(1+.012*sn(u*4.4))*(1-.045*pr);
 const LKT=TAP+.06,lk=u<LKT?0:lkEO((u-LKT)/.34),R=470*lk;  // onda vermelha a partir do icone
 const kb=(u-LKT)/.6,bump=kb>0&&kb<1?Math.sin(kb*Math.PI)*(1-.35*kb):0;
 const th=(sc,rot)=>`translate(${LKI[0]} ${LKI[1]}) rotate(${f1(rot)}) scale(${sc.toFixed(3)}) translate(-50 -50)`;
 const face=(grad,tc,lip,thr)=>`<rect x="-220" y="-50" width="440" height="124" rx="62" fill="${lip}" stroke="${INK}" stroke-width="6.5"/>
  <g transform="translate(0 ${f1(8*pr)})"><rect x="-220" y="-62" width="440" height="124" rx="62" fill="url(#${grad})" stroke="${INK}" stroke-width="6.5"/>
  <rect x="-186" y="-50" width="372" height="40" rx="20" fill="#fff" opacity="${grad=='lkR'?.22:.55}"/>
  ${lkThumb('#fff',thr)}${TX('LIKE',52,25,70,tc,{fw:900})}</g>`;
 let s=`<defs><linearGradient id="lkW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e4e8f1"/></linearGradient>
  <linearGradient id="lkR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff5d7e"/><stop offset="1" stop-color="#e3133f"/></linearGradient>
  <radialGradient id="lkG"><stop offset="0" stop-color="#ff3d68" stop-opacity=".75"/><stop offset="1" stop-color="#ff3d68" stop-opacity="0"/></radialGradient>
  <filter id="lkB" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="11"/></filter>
  <clipPath id="lkP"><rect x="-220" y="${f1(-62+8*pr)}" width="440" height="124" rx="62"/></clipPath>
  <clipPath id="lkC"><circle cx="${LKI[0]}" cy="${LKI[1]}" r="${f1(R)}"/></clipPath></defs>
 <g transform="translate(${LKX} ${f1(LKY+yo)}) scale(${S.toFixed(4)})" opacity="${op.toFixed(3)}">`;
 if(lk>0)s+=`<ellipse cx="0" cy="10" rx="330" ry="130" fill="url(#lkG)" opacity="${(lk*(.55+.2*sn(u*6))).toFixed(3)}"/>`;
 s+=`<rect x="-214" y="-34" width="428" height="124" rx="62" fill="#000" opacity=".5" filter="url(#lkB)"/>`;
 s+=face('lkW',INK,'#aeb5c6',th(1,0));
 if(lk>0)s+=`<g clip-path="url(#lkC)">${face('lkR','#fff','#9c0e2c',th(1+.42*bump,-22*bump))}</g>`;
 // brilho de vidro passando
 for(const t0 of [.45,2.35,3.55]){const k=(u-t0)/.55;if(k>0&&k<1){const x=lp(-330,330,ez(k));s+=`<g clip-path="url(#lkP)"><rect x="${f1(x-34)}" y="-90" width="44" height="180" fill="#fff" opacity=".55" transform="skewX(-22)"/><rect x="${f1(x+22)}" y="-90" width="14" height="180" fill="#fff" opacity=".4" transform="skewX(-22)"/></g>`}}
 // estouro: anel, coracoes, bolinhas douradas e brilhos
 const k2=(u-LKT)/.45;if(k2>0&&k2<1)s+=`<circle cx="${LKI[0]}" cy="${LKI[1]}" r="${f1(46+150*lkEO(k2))}" fill="none" stroke="#ff4d73" stroke-width="${f1(12*(1-k2)+1)}" opacity="${(1-k2).toFixed(3)}"/><circle cx="${LKI[0]}" cy="${LKI[1]}" r="${f1(40+110*lkEO(k2))}" fill="none" stroke="#fff" stroke-width="${f1(6*(1-k2))}" opacity="${(.9*(1-k2)).toFixed(3)}"/>`;
 const k3=(u-LKT)/.8;if(k3>0&&k3<1){for(let i=0;i<14;i++){const a=(i/14+.03*rnd(i,4.1))*6.283-1.2,d=60+(110+60*rnd(i,2.7))*lkEO(k3),x=LKI[0]+cs(a)*d,y=LKI[1]+sn(a)*d*.8+40*k3*k3,z=(1-k3)*(.8+.5*rnd(i,6.3));
   const sh=i%3==0?`<path d="M0 8C-14-2-9-16 0-8C9-16 14-2 0 8Z" fill="#ff3b5c" stroke="${INK}" stroke-width="2.5"/>`:i%3==1?`<circle r="7" fill="#ffc23a" stroke="${INK}" stroke-width="2.5"/>`:`<path d="M0-13L3.5-3.5L13 0L3.5 3.5L0 13L-3.5 3.5L-13 0L-3.5-3.5Z" fill="#fff"/>`;
   s+=`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a*57+k3*90)}) scale(${z.toFixed(3)})">${sh}</g>`}}
 s+='</g>';
 // mao: entra pela direita de baixo, toca no polegar e sai
 const hx0=LKX+360,hy0=LKY+380,hx1=LKX+(LKI[0]+12)*S,hy1=LKY+yo+(LKI[1]+14+8*pr)*S;
 const pa=lkEO((u-.6)/.62),pl=ez((u-1.62)/.5);
 if(u>.6&&pl<1){const p=pa*(1-pl);const hx=lp(hx0,hx1,p)+Math.sin(p*Math.PI)*50,hy=lp(hy0,hy1,p);s+=lkHand(hx,hy,1.05*(1-.1*pr),lp(-10,-18,p),cl((1-pl)/.3))}
 return s};
