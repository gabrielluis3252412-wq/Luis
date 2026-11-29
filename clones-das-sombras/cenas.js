// =====================================================================
//  AJUDANTES DOS PLANOS (posicoes, atividades, clones, cartelas)
// =====================================================================
const T=wt,St=ps,E=pe;
const cam=K=>camA(K);
// atividades (opcoes do personagem): cada uma anima bracos/rosto e desenha o objeto na frente do corpo
const ST0=(t,i)=>RIG.PO.stand(t,i),SI0=(t,i)=>RIG.PO.sit(t,i);
const AP=(b,a)=>({...b,...a});
const ACT={
 idle:(t,i=0)=>({}),
 type:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[46+5*sn(t*17+i),46+5*sn(t*19+i+1.7)],sab:[8,8],el:[72,72],ain:[6,6],hnod:6}),look:[0,6]}),
 write:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[42,44+3*sn(t*9+i)],sab:[8,8],el:[90,92],ain:[30,34],hnod:10}),pr:Q=>NOTER(Q,(t*.22+i*.3)%1),look:[0,8]}),
 read:(t,i=0,col)=>({m:'read',pose:AP(ST0(t,i),{shf:[34,34],sab:[8,8],el:[90,90],ain:[22,22],hnod:10}),pr:Q=>BOOKR(Q,((t*.18+i*.37)%1)>.85?((t*.18+i*.37)%1-.85)/.15:0,col||['#3d6ad6','#d6453d','#2bb36a','#ffb347'][i%4])}),
 phone:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[8,18],el:[14,70],ain:[0,34],hnod:16}),pr:Q=>PHONER(Q),look:[2,3]}),
 tablet:(t,i=0,scr)=>({m:'focus',pose:AP(ST0(t,i),{shf:[30,30],sab:[8,8],el:[84,84],ain:[22,22],hnod:12}),pr:Q=>TABLETR(Q,scr||'#2b3a8f'),look:[0,7]}),
 listen:(t,i=0)=>({m:'calm',pr:(Q,R)=>HEADPHR(R),tilt:3*sn(t*3.2+i),nod:ab(sn(t*3.2+i))}),
 speak:(t,i=0)=>({m:'talk',talk:.8,pr:(Q,R)=>HEADPHR(R,'#5fd0ff'),pose:AP(ST0(t,i),{shf:[20,30+10*sn(t*4)],el:[40,60],sab:[14,20]})}),
 clip:(t,i=0,k)=>({m:'focus',pose:AP(ST0(t,i),{shf:[44,44],sab:[8,8],el:[96,96],ain:[22,22],hnod:6}),pr:Q=>CLIPR(Q,k??((t*.25)%1.2))}),
 cook:(t,i=0)=>({m:'happy',pose:AP(ST0(t,i),{shf:[30,62+5*sn(t*5)],el:[60,40],ain:[20,10],sab:[9,14]}),pr:Q=>PANR(Q,t*5),look:[3,7]}),
 drink:(t,i=0)=>({m:'calm',pose:AP(ST0(t,i),{shf:[8,40],el:[14,96],ain:[0,30]}),pr:Q=>MUGR(Q)}),
 carry:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[48,48],sab:[12,12],el:[64,64],ain:[8,8]}),pr:Q=>BOXR(Q)}),
 basket:(t,i=0)=>({m:'happy',pose:AP(ST0(t,i),{shf:[40,40],sab:[14,14],el:[60,60],ain:[6,6]}),pr:Q=>BASKETR(Q)}),
 think:(t,i=0)=>({m:'think',pose:AP(ST0(t,i),{shf:[12,70],el:[20,140],ain:[0,40]}),look:[6,-6]}),
 tired:(t,i=0)=>({m:'tired',pose:AP(ST0(t,i),{lean:6,shf:[0,0],sab:[4,4],el:[6,6],tilt:5*sn(t*.8),hnod:10})}),
 seal:(t,i=0,k=1,g=1)=>({m:'focus',pose:AP(ST0(t,i),{shf:[lp(4,46,ez(k)),lp(4,46,ez(k))],sab:[lp(9,6,k),lp(9,6,k)],el:[lp(12,70,ez(k)),lp(12,70,ez(k))],ain:[lp(0,26,ez(k)),lp(0,26,ez(k))]}),pr:Q=>SEALR(Q,k,g)}),
 wave:(t,i=0)=>({m:'happy',pose:AP(ST0(t,i),{shf:[6,22],sab:[9,118+14*sn(t*10+i)],el:[12,40+22*sn(t*10+i+.8)]})}),
 cheer:(t,i=0)=>({m:'happy',pose:AP(ST0(t,i),{shf:[160+6*sn(t*12+i),160+6*sn(t*12+i+1)],sab:[26,26],el:[10,10]})}),
 stretch:(t,i=0)=>({m:'sleepy',pose:AP(ST0(t,i),{sab:[146+6*sn(t*2),146+6*sn(t*2+1)],shf:[12,12],el:[28,28],lean:-4}),mry:10}),
 point:(t,i=0,dir=1)=>({m:'focus',pose:AP(ST0(t,i),dir>0?{sab:[9,85],shf:[4,6],el:[12,4]}:{sab:[85,9],shf:[6,4],el:[4,12]})}),
 eureka:(t,i=0)=>({m:'awe',pose:AP(ST0(t,i),{sab:[9,135],shf:[4,18],el:[12,40]}),look:[4,-6]}),
 pointF:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[6,86],el:[12,4]})}),
 shrug:(t,i=0)=>({m:'blank',pose:AP(ST0(t,i),{shf:[30,30],sab:[50,50],el:[110,110],ain:[-30,-30],tilt:6})}),
 hands:(t,i=0)=>({m:'awe',pose:AP(ST0(t,i),{shf:[50,50],sab:[10,10],el:[80,80],ain:[-6,-6],hnod:14}),look:[0,9]}),
 magnify:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[8,80],el:[12,70],ain:[0,20]}),pr:Q=>MAGR(Q)}),
 card:(t,i=0,txt='word',col)=>({m:'focus',pose:AP(ST0(t,i),{shf:[8,40],el:[12,50],ain:[0,24]}),pr:Q=>CARDR(Q,txt,col||'#ffd23f'),look:[2,6]}),
 board:(t,i=0)=>({m:'focus',pose:AP(ST0(t,i),{shf:[8,26+10*sn(t*4)],sab:[9,92+6*sn(t*2.3)],el:[12,22]}),look:[6,-4]}),
};
const SIT=(o,t,i=0)=>({...o,pose:{...(o.pose||{}),...SI0(t,i),...['shf','sab','el','ain','hnod','tilt'].reduce((a,k)=>{if(o.pose&&o.pose[k]!=null)a[k]=o.pose[k];return a},{})}});
const SEAT={sit:1,noshd:1};
// clone que aparece (tIn) e/ou some (tOut) em fumaca; o corpo so aparece/some quando a nuvem cobre
const CLN=(k,x,y,z,tIn,tOut,o={},seed=0)=>{const vis=(tIn==null||GT>=tIn+.07)&&(tOut==null||GT<tOut+.06);
 if(vis)put(k,x,y,z,{...o,sq:tIn!=null&&GT<tIn+.8?SQ(tIn+.07,.9):o.sq});const p=CHS[k].sp||(()=>{const q=P3(x,y,z);return[q[0],q[1]+(o.sit?(o.sit===true?90:o.sit)*q[2]:0),q[2]]})();const sp=vis?CHS[k].sp:null,pp=sp||(()=>{const q=P3(x,y,z,o.sc||1);return[q[0]+(o.dx||0),q[1]+(o.dy||0),q[2]]})();
 const cx=pp[0],cy=pp[1]-150*pp[2];if(tIn!=null)fw(POOF(cx,cy,pp[2],tIn,seed,{kind:'in',big:o.pbig}));if(tOut!=null)fw(POOF(cx,cy,pp[2],tOut,seed+7,{kind:'out',big:o.pbig}));return vis};
// sons do clone: aparece / some, mais forte quando perto e quando sao varios juntos
const PIN=(t,v=1,pan=0)=>sfx(t,'poof_in',v,pan),POUT=(t,v=1,pan=0)=>sfx(t,'poof_out',v,pan),SEALS=(t,v=1)=>sfx(t,'seal',v);
// grupo de clones aparecendo em sequencia: devolve os tempos
const STAG=(t0,n,dt=.12,v=.8,pan=0)=>{const r=[];for(let i=0;i<n;i++){r.push(t0+i*dt);PIN(t0+i*dt,v*(n>4?.75:1),pan+(i/(n-1||1)-.5)*.6)}if(n>3)sfx(t0,'poof_multi',Math.min(1,.5+n*.05));return r};
const STAGO=(t0,n,dt=.1,v=.8,pan=0)=>{const r=[];for(let i=0;i<n;i++){r.push(t0+i*dt);POUT(t0+i*dt,v*(n>4?.75:1),pan+(i/(n-1||1)-.5)*.6)}if(n>3)sfx(t0,'poof_multi_out',Math.min(1,.5+n*.05));return r};
// cartela do dia em cima do plano atual
const DAYC=(n,o={})=>{const d=DAY(n),i=d[2],t0=d[1]-.05,tt=PHR[i+1]&&PHR[i+1][0].length<40&&!PHR[i][0].includes('.')?E(i+1):E(i),t1=o.t1||tt+.55;const title={1:'O poder que não deveria existir',2:'A primeira vantagem',3:'Cinco versões de você',4:'Uma rotina impossível',5:'O começo dos seus projetos',6:'Aprender um idioma mais rápido',7:'O preço de ter tanto tempo',8:'Quando as experiências se acumulam',9:'O uso inteligente',10:'O segredo quase descoberto',11:'O que realmente importa',12:'A verdadeira vantagem'}[n];
 return{t0,t1,draw:()=>ui(DAYCARD(n,title,t0,t1,o))}};
// marca de musica por dia (secoes da trilha)
const fade=(t0,d=.5)=>cl((GT-t0)/d),fadeO=(t1,d=.5)=>1-cl((GT-t1+d)/d);
// texto grande na tela (titulos internos), com entrada e saida
const BIG=(txt,x,y,sz,col,t0,t1,o={})=>{if(GT<t0||GT>t1)return'';const a=ob(GT,t0,.35),f=1-ez((GT-t1+.3)/.3);return TXT(txt,x,y,sz,col,{sc:a*(o.sc||1),op:f,rot:o.rot||0,...o})};
// selo X vermelho (mito desfeito)
const XMARK=(x,y,s,t0)=>{const k=ob(GT,t0,.25);if(k<=0)return'';return`<g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(s*k,3)}) rotate(-8)"><path d="M-90-90L90 90M90-90L-90 90" stroke="${INK}" stroke-width="56" stroke-linecap="round"/><path d="M-90-90L90 90M90-90L-90 90" stroke="#ff3d5a" stroke-width="34" stroke-linecap="round"/></g>`};
const CHECK=(x,y,s,t0)=>{const k=ob(GT,t0,.25);if(k<=0)return'';return`<g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(s*k,3)})"><path d="M-70 0L-20 50L80-60" stroke="${INK}" stroke-width="50" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M-70 0L-20 50L80-60" stroke="#2bd36a" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`};
// painel arredondado (graficos explicativos)
const PANEL=(x,y,w,h,a=1,col='rgba(10,14,40,.82)')=>a<=.01?'':`<rect x="${R2(x-w/2)}" y="${R2(y-h/2)}" width="${R2(w)}" height="${R2(h)}" rx="28" fill="${col}" stroke="${INK}" stroke-width="8" opacity="${R2(a,2)}"/><rect x="${R2(x-w/2+8)}" y="${R2(y-h/2+8)}" width="${R2(w-16)}" height="${R2(h-16)}" rx="22" fill="none" stroke="rgba(255,255,255,.15)" stroke-width="3" opacity="${R2(a,2)}"/>`;
// barra de progresso rotulada
const BAR=(x,y,w,val,lab,col,a=1)=>a<=.01?'':`<g opacity="${R2(a,2)}">${TXT(lab,x,y-16,30,'#fff',{anchor:'start',fw:800})}<rect x="${x}" y="${y}" width="${w}" height="30" rx="15" fill="rgba(255,255,255,.12)" stroke="${INK}" stroke-width="5"/><rect x="${x}" y="${y}" width="${R2(Math.max(30,w*cl(val)))}" height="30" rx="15" fill="${col}" stroke="${INK}" stroke-width="5"/></g>`;
// silhueta do personagem (diagramas)
const SIL=(x,y,s,col='#5fd0ff',a=1,fill=1)=>`<g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(s,3)})" opacity="${R2(a,2)}"><path d="M-60-300C-80-380 80-380 60-300C90-290 90-200 50-180L60-90H-60L-50-180C-90-200-90-290-60-300Z" fill="${fill?col:'none'}" stroke="${fill?INK:col}" stroke-width="10" stroke-linejoin="round"/><path d="M-60-90L-50 0H-8L0-60L8 0H50L60-90Z" fill="${fill?col:'none'}" stroke="${fill?INK:col}" stroke-width="10" stroke-linejoin="round"/></g>`;
// silhueta "cheia de chakra" ate o nivel lv (0..1)
const SILCH=(x,y,s,lv,a=1,id='c0')=>`<defs><clipPath id="${id}"><rect x="-200" y="${R2(-380*lv)}" width="400" height="${R2(380*lv+20)}"/></clipPath></defs><g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(s,3)})" opacity="${R2(a,2)}"><path d="M-60-300C-80-380 80-380 60-300C90-290 90-200 50-180L60-90H-60L-50-180C-90-200-90-290-60-300ZM-60-90L-50 0H-8L0-60L8 0H50L60-90Z" fill="rgba(255,255,255,.08)" stroke="#bff4ff" stroke-width="8"/><g clip-path="url(#${id})"><path d="M-60-300C-80-380 80-380 60-300C90-290 90-200 50-180L60-90H-60L-50-180C-90-200-90-290-60-300ZM-60-90L-50 0H-8L0-60L8 0H50L60-90Z" fill="#3fb6ff" opacity=".85"/><path d="M-90 ${R2(-380*lv+6*sn(GT*4))}Q-30 ${R2(-380*lv-12)} 0 ${R2(-380*lv+4)}T90 ${R2(-380*lv)}" stroke="#e8fbff" stroke-width="8" fill="none"/></g></g>`;
// bolinhas de luz (ambiente) e raios da janela
const DUST=(x,y,R,n=40,col='255,240,200',a=.5)=>{(FX.pf=FX.pf||[]).push([x,y,R,n,col,a,'dust',1])};
const BEAM=(x,y,an,sp,L,col,a)=>{(FX.beams=FX.beams||[]).push([x,y,an,sp,L,col,a])};
const AURA=(k,a,col='120,210,255')=>{const p=CHS[k].sp;if(!p||a<=0)return;(FX.pf=FX.pf||[]).push([p[0],p[1]-160*p[2],180*p[2],26,col,a,'rise',1.6]);(FX.gls=FX.gls||[]).push([p[0],p[1]-160*p[2],260*p[2],col,.22*a])};
// ceu/fachada: hora do dia animada
const CASA=(h0,h1,t0,t1,o={})=>{const k=eio((GT-t0)/(t1-t0)),hr=lp(h0,h1,k);FX.bg=c=>{SKY(c,CASAC,hr,{saz:o.saz??-.25,sel:o.sel,maz:.3,mel:.5,clouds:7})};FX.alt=o.alt?(o.altk?o.altk(hr):cl((hr-.25)/.4)):0;return hr};
// camera presa ao personagem (enquadra a cabeca; dy/dx em raios da cabeca: dy 2 = peito)
// ponto do cenario -> ponto na tela (com a camera do quadro): para desenhar na camada fixa (ui) sobre um personagem
const SC=p=>zpS(p[0],p[1]);
const HDK=k=>{const C=CHS[k];return C&&C.hd?C.hd:null};
const camK=(k,z,dy=0,dx=0,r=0)=>{const h=HDK(k);if(!h)return;camF(h[0]+dx*h[2],h[1]+dy*h[2],z,r)};
const camKA=(k,K)=>{const h=HDK(k);if(!h)return;camA(K.map(([t,z,dx=0,dy=0,r=0])=>{const f=foc(h[0]+dx*h[2],h[1]+dy*h[2],z);return[t,z,f[0],f[1],r]}))};
const camM=(ks,z,dy=0,dx=0)=>{const H=ks.map(HDK).filter(Boolean);if(!H.length)return;const x=H.reduce((a,h)=>a+h[0],0)/H.length,y=H.reduce((a,h)=>a+h[1],0)/H.length,r=H[0][2];camF(x+dx*r,y+dy*r,z)};
