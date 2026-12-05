// =====================================================================
//  PLANOS DO "VOAR NA VIDA REAL": cada plano preso as palavras da narracao (T(frase,'palavra') = instante dito)
//  Cibito = o cientista (o "voce"): jaleco + oculos, depois traje termico, oxigenio e visor (rigpack: coat, goggles,
//  suit, helmet, tank, visor, frost). Perigos reais (pesquisa) em paineis "REAL"; equipamentos marcados "FICCAO".
// =====================================================================
const T=wt;
Object.assign(LIT,{lab:{amb:[.82,.9,1.06],rim:[140,215,255],ld:[-.3,-.95],ri:.9},boom:{amb:[1,.88,1.18],rim:[205,160,255],ld:[0,-1],ri:1.3},
 frio:{amb:[.8,.9,1.12],rim:[200,230,255],ld:[-.6,-.8],ri:.95},alto:{amb:[.92,.96,1.06],rim:[255,250,240],ld:[-.6,-.75],ri:.9},
 temp:{amb:[.56,.6,.74],rim:[170,195,255],ld:[-.5,-.85],ri:.85},ouro:{amb:[1.02,.92,.8],rim:[255,200,120],ld:[.8,-.55],ri:1}});
CHS.MAE={...mkg(),d:{id:5},id:5,rk:'MAE',outfit:null};
const WINCLIP=(C,c,w,h)=>{const q=[[-w/2,h/2],[w/2,h/2],[w/2,-h/2],[-w/2,-h/2]].map(([x,y])=>pj(CSH.pl.VP,c[0]+x,c[1]+y,c[2]));const m=(C.g.getAttribute('transform')||'').match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)/);if(!m)return;
 const tx=+m[1],ty=+m[2],sc=+m[3],d='M'+q.map(v=>R2((v[0]-tx)/sc)+' '+R2((v[1]-ty)/sc)).join('L')+'Z';let cp=document.getElementById('winclip');if(!cp){cp=document.createElementNS('http://www.w3.org/2000/svg','clipPath');cp.id='winclip';cp.innerHTML='<path/>';document.querySelector('#SV defs').appendChild(cp)}
 cp.firstChild.setAttribute('d',d);C.in.setAttribute('clip-path','url(#winclip)')};
// roupas do cientista (Cibito: capuz, topete e cachos preservados)
const ROUPA={jal:{top:'#f2f4f8',coat:1,shirt:'#1c1620',bot:'#2a2f3a',sh:'#3a2418',sleeve:'long',goggles:'up'},
 term:{top:'#2c4270',bot:'#2c4270',sh:'#e8edf4',sleeve:'long',suit:'#ffa63c',goggles:'up'}};
ROUPA.labx={...ROUPA.jal,goggles:'down'};ROUPA.oxi={...ROUPA.term,goggles:null,helmet:1,tank:1};ROUPA.vis={...ROUPA.oxi,visor:1};
const VEST=(k,ex={})=>{CHS.CIB.outfit={...ROUPA[k],...ex}};
const yawW=(head,pos,eye)=>{const ca=Math.atan2(eye[0]-pos[0],eye[2]-pos[2]);let d=(head-ca)*180/Math.PI;return((d%360)+540)%360-180};
const CAMS=(eye,tg,fov=.8,roll=0)=>{setCam(eye,tg,fov,roll);return{eye,tg,fov,roll}};
// cenario com a camera do plano; o corte por profundidade usa o personagem (ou o da mae)
const SCN=(S,c,o={})=>{const C=o.ch||CHS.CIB,sp=C.sp,vis=C.g.style.display!='none'&&sp;FX.gl={...S,cam:o.far?{...c,far:o.far,near:o.near||.3}:c,split:o.split===false||!vis?null:sp[3],post:{bloom:o.bloom??.55,thr:.9,dof:o.dof??.5,focus:o.focus||(vis?sp[3]:6),...(o.post||{})}}};
// ---------- poses ----------
const POSE=(t,o={})=>({...RIG.PO.stand(t,1),...o});
// voo deitado (super-heroi): braco direito para a frente, o outro junto ao corpo; pernas para tras balancando
const FLY=(t,o={})=>{const s=Math.sin(t*2.3);return{gr:0,pitch:o.pitch??80,roll:o.roll??0,hup:o.hup??.85,hip:[4+5*s,4-5*s],knee:[12+9*Math.max(0,s),12+9*Math.max(0,-s)],hab:[6,6],ank:[34,34],
 shf:o.arms=='open'?[90,90]:o.arms=='both'?[168,168]:[-2+3*s,168],sab:o.arms=='open'?[70,70]:[16,10],el:o.arms=='open'?[10,10]:[16,4],ain:[0,0],twist:o.twist||0,lean:0,hnod:o.hnod??-4,tilt:0,br:1.5*Math.sin(t*3),...(o.ex||{})}};
// subindo em pe (como um foguete): braco direito para cima
const CLIMB=(t,o={})=>{const s=Math.sin(t*2);return{gr:0,pitch:o.pitch??6,roll:o.roll??0,hip:[3+3*s,3-3*s],knee:[8+5*Math.max(0,s),8+5*Math.max(0,-s)],hab:[4,4],ank:[30,30],shf:[10,172],sab:[14,8],el:[18,4],ain:[0,0],lean:0,hnod:o.hnod??-10,br:2*Math.sin(t*3),...(o.ex||{})}};
// flutuando sem querer: pernas soltas, bracos abertos
const LEVIT=(t,k=1,o={})=>{const s=Math.sin(t*1.7);return{gr:0,hip:[10*k+4*s,-4*k-3*s],knee:[24*k+6*s,14*k-4*s],hab:[6,6],ank:[20*k,20*k],shf:[18,18],sab:[lp(12,72,k)+6*s,lp(12,72,k)-6*s],el:[20,20],ain:[0,0],lean:-3*k,tilt:5*s*k,hnod:o.hnod??0,br:3*Math.sin(t*4),...(o.ex||{})}};
// ---------- particulas e efeitos ----------
const PT=FOGO.PT;
const GLOW=(t,C,n,R0,col,o={})=>{const L=[];for(let i=0;i<n;i++){const sd=i*3.1+(o.s||0),ph=(t*(o.sp||.5)+rnd(sd,1))%1,an=rnd(sd,2)*6.283+t*(o.om||1),r=R0*(.3+.7*rnd(sd,3));
 L.push(PT(C[0]+Math.cos(an)*r,C[1]+(rnd(sd,4)-.3)*(o.h||1.5)+ph*(o.rise||.6),C[2]+Math.sin(an)*r,(o.sz||.05)*(.5+rnd(sd,5)),col,-(o.a||1.2)*Math.sin(Math.PI*ph),0))}return L};
const SPARK=(t,t0,C,n,o={})=>{const L=[],dt=t-t0;if(dt<0||dt>(o.life||1.6))return L;for(let i=0;i<n;i++){const sd=i*1.37+(o.s||0),v=[(rnd(sd,1)-.5)*2,(rnd(sd,2)-.2)*1.6,(rnd(sd,3)-.5)*2],sp=(o.v||7)*(.4+rnd(sd,4));
 const p=[C[0]+v[0]*sp*dt,C[1]+v[1]*sp*dt-4.9*dt*dt*(o.g??1),C[2]+v[2]*sp*dt];L.push(PT(...p,(o.sz||.035)*(.6+rnd(sd,5)),o.col||[1,.8,.5],-1.6*Math.max(0,1-dt/(o.life||1.6)),1,0,1,0,[v[0],v[1]-dt*2,v[2]],1.6))}return L};
// fitas de energia girando em volta de um centro (explosao, aura)
const SWIRL=(t,C,k,o={})=>{if(k<=0)return;const n=o.n||10;for(let j=0;j<n;j++){const sd=j*2.3+(o.s||0),per=(1+rnd(sd,1)),ph=((t/per+rnd(sd,2))%1),base=rnd(sd,3)*6.283+t*(o.om||2.2)*(j%2?1:-1),R0=(o.r||2)*(.5+.7*rnd(sd,4));
  const pts=[];for(let q=0;q<=20;q++){const u=ph*.6+q/20*.45,an=base+u*7,r=R0*(1-.3*u);pts.push([C[0]+Math.cos(an)*r,C[1]+(u-.3)*(o.h||3)*(rnd(sd,5)<.5?1:-.4),C[2]+Math.sin(an)*r])}
  GL3.ribbon(pts,{mode:0,w:q=>(o.w||.12)*k*Math.sin(Math.PI*q),a:q=>k*.95,col:j%3==0?[.8,.55,1]:j%3==1?[.4,.75,1]:[.65,.9,1]})}};
// raio: zigue-zague com ramos
const BOLT=(A,B,sd,k)=>{if(k<=0)return;const pts=[];for(let i=0;i<=14;i++){const u=i/14;pts.push([lp(A[0],B[0],u)+(rnd(sd,i)-.5)*(i&&i<14?18:0),lp(A[1],B[1],u),lp(A[2],B[2],u)+(rnd(sd+3,i)-.5)*(i&&i<14?18:0)])}
 GL3.ribbon(pts,{mode:0,w:9*k,a:k,col:[.75,.85,1]});GL3.ribbon(pts,{mode:0,w:3*k,a:k,col:[1,1,1]});const b=pts[6],c=[b[0]+30,b[1]-60,b[2]+10];GL3.ribbon([b,vlp(b,c,.5).map((v,q)=>v+(q==0?8:0)),c],{mode:0,w:4*k,a:k*.8,col:[.8,.9,1]})};
const RAIN=(t,C,n,R0,k)=>{const L=[];for(let i=0;i<n;i++){const sd=i*1.91,ph=(t*1.6+rnd(sd,1))%1;L.push(PT(C[0]+(rnd(sd,2)-.5)*R0,C[1]+R0*.4-ph*R0*.8,C[2]+(rnd(sd,3)-.5)*R0,.03*R0/20,[.8,.86,.98],-.75*k,1,0,1,0,[.12,-1,0],4))}return L};
const ICE=(t,C,n,R0,k)=>{const L=[];for(let i=0;i<n;i++){const sd=i*2.3,ph=(t*.25+rnd(sd,1))%1;L.push(PT(C[0]+(rnd(sd,2)-.5)*R0+.3*sn(t+sd),C[1]+(rnd(sd,3)-.5)*R0-ph*1.5,C[2]+(rnd(sd,4)-.5)*R0,.02+.02*rnd(sd,5),[.85,.95,1],-k*(.5+.5*sn(t*5+sd)),0))}return L};
// ---------- interface (HUD holografico, rotulos, balao de pensamento) ----------
const HCOL='#6ff0ff';
const HUDP=(x,y,w,h,a,col=HCOL)=>a<=0?'':`<g opacity="${R2(a,2)}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="18" fill="rgba(6,22,44,.72)" stroke="${col}" stroke-width="4"/>`+
 [[x,y,1,1],[x+w,y,-1,1],[x,y+h,1,-1],[x+w,y+h,-1,-1]].map(([X,Y,a,b])=>`<path d="M${X+a*6} ${Y+b*34}V${Y+b*6}H${X+a*34}" stroke="${col}" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('')+'</g>';
const HTXT=(s,x,y,sz,col='#ffffff',o={})=>TXT(s,x,y,sz,col,{anchor:o.anchor||'start',fw:o.fw||900,sc2:'#04121f',...o});
const nf=(v,d=0)=>v.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
const TEMP=h=>15-6.5*h/1000,PRES=h=>1013.25*Math.pow(1-2.25577e-5*h,5.25588);
// rotulo "FICCAO" (equipamento inventado) e "REAL" (dado da pesquisa)
const TAG=(x,y,txt,real,a)=>a<=0?'':`<g opacity="${R2(a,2)}">${UI.card(x,y,txt,38,real?'#1f9d55':'#b23bd6',1)}${TXT(real?'DADO REAL':'INVENÇÃO DA HISTÓRIA',x,y+58,26,real?'#bff5d2':'#f2d0ff',{fw:800})}</g>`;
const SPEED=(cx,cy,k,col='255,255,255',n=46)=>{if(k<=0)return'';let s='';for(let i=0;i<n;i++){const a=rnd(i,1)*6.283,r0=360+rnd(i,2)*260,r1=r0+220+rnd(i,3)*520;s+=`<path d="M${R2(cx+Math.cos(a)*r0)} ${R2(cy+Math.sin(a)*r0)}L${R2(cx+Math.cos(a)*r1)} ${R2(cy+Math.sin(a)*r1)}" stroke="rgba(${col},${R2(k*(.25+.5*rnd(i,4)),2)})" stroke-width="${R2(3+6*rnd(i,5))}" stroke-linecap="round"/>`}return s};
const HOUSEI=(x,y,s,a)=>a<=0?'':`<g transform="translate(${x} ${y}) scale(${R2(s,3)})" opacity="${R2(a,2)}"><circle r="120" fill="#fff" stroke="#140a12" stroke-width="8"/><circle cx="-130" cy="120" r="26" fill="#fff" stroke="#140a12" stroke-width="6"/><circle cx="-165" cy="165" r="14" fill="#fff" stroke="#140a12" stroke-width="5"/>
 <path d="M-62 10L0-48L62 10V62H-62Z" fill="#ffd9a8" stroke="#140a12" stroke-width="7" stroke-linejoin="round"/><path d="M-74 14L0-56L74 14" fill="none" stroke="#d6482e" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><rect x="-14" y="24" width="28" height="38" fill="#8a4a2a"/>
 <path d="M38-40c0-14 18-14 18 0c0-14 18-14 18 0c0 14-18 22-18 30c0-8-18-16-18-30z" fill="#ff4d6d" stroke="#140a12" stroke-width="4"/></g>`;
// painel de altitude e temperatura (o termometro acompanha a altitude real da atmosfera padrao)
const ALTT=(h,a,o={})=>{if(a<=0)return'';const x=o.x??60,y=o.y??190,t=TEMP(h),tc=t>5?'#ffd23f':t>-10?'#9fe6ff':'#4fb6ff';let s=HUDP(x,y,430,o.p?330:260,a);
 s+=`<g opacity="${R2(a,2)}">`+HTXT('ALTITUDE',x+30,y+54,30,HCOL)+HTXT(nf(Math.round(h/10)*10)+' m',x+30,y+118,64)+HTXT('TEMPERATURA',x+30,y+170,30,HCOL)+HTXT((t>0?'+':'')+nf(t,1)+' °C',x+30,y+230,52,tc);
 if(o.p)s+=HTXT('PRESSÃO',x+30,y+214,30,HCOL)+HTXT(nf(Math.round(PRES(h)))+' hPa',x+200,y+214,40,'#fff')+HTXT('O₂ POR RESPIRAÇÃO',x+30,y+262,26,HCOL)+HTXT(nf(Math.round(PRES(h)/1013.25*100))+'%',x+330,y+262,40,PRES(h)<600?'#ff6a5a':'#fff');
 return s+'</g>'};
// ---------- posicoes fixas ----------
const PL=[1.7,0,-.4],RE=[0,0,-3];
// =====================================================================
//  0) GANCHO: flash-forward do voo (sem mostrar personagens de outras obras)
// =====================================================================
shot(0,(t,u)=>{VEST('jal',{flap:1});const k=eio(u),P=[lp(-6,4,k),0,lp(-3,1,k)],c=CAMS([P[0]+lp(4,-.4,k),P[1]+lp(-1.2,.55,k),P[2]+lp(5,4.4,k)],[P[0]+lp(0,.25,k),P[1]+.9,P[2]],.85,lp(-.08,.05,k));
 put('CIB',P[0],P[1],P[2],{pose:FLY(GT,{roll:lp(-15,10,k)}),m:'grin',yaw:yawW(Math.atan2(1,.4),P,c.eye),nomot:1,noshd:1});
 SCN(CEN.sky({a:.15,scroll:[GT*40,0,GT*15]}),c,{far:4000,bloom:.7});FX.lite=LIT.alto;FX.flare=[[330,330,.7]];
 ui(UI.card(CX,300,'E SE VOCÊ PUDESSE',58,'#1a8fd0',ob(GT,.25,.3))+UI.card(CX,400,'VOAR NA VIDA REAL?',84,'#ff8a1c',ob(GT,T(0,'voar',0),.25)))},{lit:'alto'});
shot(T(0,'igual',0)-.12,(t,u)=>{VEST('jal',{flap:1});const k=eio(u),P=[lp(-60,30,k),170,lp(60,-20,k)],c=CAMS([P[0]-4,P[1]+1.6,P[2]+5],[P[0]+1,P[1]-.2,P[2]],.8,.08);
 put('CIB',P[0],P[1],P[2],{pose:FLY(GT,{roll:-25}),m:'grin',yaw:yawW(Math.atan2(70,-60),P,c.eye),nomot:1,noshd:1});
 SCN(CEN.city({fogk:.0012,sc:P,sr:90}),c,{far:3000,dof:.3});FX.lite=LIT.dia;ui(SPEED(CX,960,.9));
 ui(UI.boom('?',880,420,260,T(0,'Superman',0)+.1,'#ffd23f',{dur:1,shake:3,rot:8}))},{lit:'dia',tin:'wr'});
// =====================================================================
//  1) LABORATORIO: o experimento -> BOOOOM -> a energia toma conta -> ele flutua
// =====================================================================
shot(ps(1)-.05,(t,u)=>{VEST('labx');const k=eio(u),c=CAMS([lp(6.6,6.1,k),lp(2.6,2.3,k),lp(-5.0,-4.5,k)],[1.15,1.4,-1.5],1.0);
 put('CIB',PL[0],0,PL[2],{pose:POSE(GT,{shf:[34,30],el:[60,64],sab:[16,16],lean:4,hnod:6}),m:'focus',yaw:yawW(Math.atan2(RE[0]-PL[0],RE[2]-PL[2]),PL,c.eye),nomot:1});
 SCN(CEN.lab({k:.4,extra:s=>GL3.parts(GLOW(GT,[0,1.85,-3],40,1.1,[.6,.55,1],{sz:.04,h:1.2,om:2}))}),c,{bloom:.8});FX.lite=LIT.lab;FX.vig=.35},{lit:'lab',tin:'flashB'});
shot(T(1,'durante',0)-.1,(t,u)=>{VEST('labx');const k=eio(u),c=CAMS([lp(3.7,3.3,k),lp(1.85,1.7,k),lp(-2.9,-2.5,k)],[1.5,1.32,-.62],.72);const rk=lp(.55,1,ez(u));
 put('CIB',PL[0],0,PL[2],{pose:POSE(GT,{shf:[34,30],el:[60,64],sab:[16,16],lean:4,hnod:6}),m:u<.75?'focus':'worry',yaw:yawW(Math.atan2(RE[0]-PL[0],RE[2]-PL[2]),PL,c.eye),nomot:1});
 const red=u>.72?(.5+.5*sn(GT*22)):0;
 SCN(CEN.lab({k:rk,flick:u>.8?(u-.8)*4:0,extra:s=>GL3.parts([...GLOW(GT,[0,1.85,-3],40,1.1,[.6,.55,1],{sz:.04,h:1.2,om:2}),...SPARK(GT,ps(2)-.6,[0,1.9,-3],18,{life:.5,v:3,col:[.8,.7,1]})])}),c,{bloom:.8});
 FX.lite=LIT.lab;FX.flash=red*.12;FX.flcol='255,60,60';FX.vig=.4;
 ui(HUDP(70,200,420,150,1)+HTXT('ENERGIA DO REATOR',100,256,30,HCOL)+HTXT(nf(Math.round(lp(70,100,ez(u))))+'%',100,320,56,u>.5?'#ff6a5a':'#fff'))},{lit:'lab',tin:'zoom'});
shot(ps(2)-.05,(t,u)=>{VEST('labx');const q=GT-ps(2)+.05,c=CAMS([6.4,1.8,-4.8],[1.2,1.4,-1.4],1.0,.06*sn(q*30)*Math.exp(-q*3));const bk=Math.exp(-q*2.2);
 put('CIB',PL[0]+.25*ez(q/.3),0,PL[2]+.35*ez(q/.3),{pose:POSE(GT,{shf:[120,110],sab:[40,40],el:[50,50],lean:-14*bk,hnod:-14*bk,knee:[20,16],hip:[14,8]}),m:'shock',yaw:yawW(Math.atan2(RE[0]-PL[0],RE[2]-PL[2]),PL,c.eye),nomot:1});
 SCN(CEN.lab({k:1,boom:Math.exp(-q*1.5),flick:1,extra:s=>{GL3.parts([...SPARK(GT,ps(2)-.05,[0,1.85,-3],160,{life:1.5,v:9,col:[.75,.65,1],sz:.05}),...SPARK(GT,ps(2)-.05,[0,1.85,-3],90,{life:1.2,v:6,col:[.45,.85,1],s:9})]);
  const R0=q*11;if(R0<14){const P=[];for(let i=0;i<=60;i++){const a=i/60*6.283;P.push([Math.cos(a)*R0,1.2,Math.sin(a)*R0-3])}GL3.ribbon(P,{mode:0,w:.9,a:Math.max(0,1-q*.9),col:[.7,.6,1]})}
  SWIRL(GT,[0,1.8,-3],Math.min(1,q*3),{n:14,r:2.6,om:4})}}),c,{bloom:1.3,dof:.2});
 FX.lite=LIT.boom;FX.flash=Math.exp(-q*6)*.95;FX.flcol='225,200,255';FX.shake=26*Math.exp(-q*3);FX.vig=.35;
 ui(UI.boom('BOOOOM!',CX,560,158,ps(2),'#c69bff',{dur:1,shake:16,rot:-6}));FX.nocap=1},{lit:'boom'});
shot(ps(3)-.03,(t,u)=>{VEST('labx');const k=eio(u),lv=ez(cl((GT-ps(3)-.3)/1.6)),c=CAMS([lp(5.4,4.4,k),lp(2.3,2.1,k),lp(-5.2,-4.2,k)],[lp(1.45,1.85,k),lv*.8+lp(1.1,1.2,k),lp(-.75,-.2,k)],.8);
 const P=[PL[0]+.25,lv*.8,PL[2]+.35];put('CIB',...P,{pose:LEVIT(GT,lv),m:lv<.3?'shock':'fear',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])-.5,P,c.eye),nomot:1});
 SCN(CEN.lab({k:1,boom:.45+.2*sn(GT*3),flick:.7,extra:s=>{SWIRL(GT,[0,2,-1.5],1,{n:16,r:4.5,om:1.8,h:4});SWIRL(GT,[P[0],P[1]+1,P[2]],.7*lv,{n:6,r:.9,om:3,h:2,s:5,w:.07});
  GL3.parts([...GLOW(GT,[0,2,-1.5],160,6,[.65,.6,1],{sz:.05,h:4,om:.6,rise:1}),...GLOW(GT,[P[0],P[1]+1,P[2]],50,.8,[.6,.9,1],{sz:.03,h:1.6,om:3,s:7})])}}),c,{bloom:1.1});
 FX.lite=LIT.boom;FX.vig=.4;FX.beams=[[540,-80,1.57,.3,2000,'190,160,255',.16+.06*sn(GT*9)]]},{lit:'boom',tin:'flashB'});
shot(T(3,'misteriosamente',0)-.1,(t,u)=>{VEST('labx');const D=t/Math.max(u,1e-3),q=t;const lv=ez(cl(q/(D-.3)));const P=[PL[0]+.25,.8+lv*2.3,PL[2]+.35];
 // camera: chega rapido no rosto e depois gira em volta enquanto ele sobe ate o teto
 const app=ez(cl(q/.7)),an=lp(.2,2.9,ez(cl((q-.6)/(D-.6)))),dist=lp(3.4,1.35,app)+lp(0,.5,ez(cl((q-.6)/(D-.6)))),hc=P[1]+1.25;
 const c=CAMS([P[0]+Math.sin(an)*dist,hc+lp(-.3,.25,ez(u)),P[2]+Math.cos(an)*dist],[P[0],hc+.05,P[2]],.7);
 const mood=GT<T(3,'poder',0)?'wow':'happy';put('CIB',...P,{pose:LEVIT(GT,1,{hnod:-4-8*lv}),m:mood,yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])-.35,P,c.eye),nomot:1});
 SCN(CEN.lab({k:1,boom:.35,flick:.3,extra:s=>{SWIRL(GT,[P[0],P[1]+1,P[2]],1,{n:9,r:1.1,om:2.6,h:2.4,s:5,w:.08});GL3.parts(GLOW(GT,[P[0],P[1]+1,P[2]],80,1,[.6,.9,1],{sz:.03,h:1.8,om:2,s:7}))}}),c,{bloom:1,dof:.8});
 FX.lite=LIT.boom;FX.vig=.38;FX.capy=1760;if(GT>T(3,'voar',0)-.1)ui(UI.boom('!',860,430,200,T(3,'voar',0)-.05,'#ffd23f',{dur:1,shake:4,rot:10}))},{lit:'boom',tin:'zoom'});
// =====================================================================
//  2) SAI DO LABORATORIO E VOA SOBRE A CIDADE (quer mostrar para a mae)
// =====================================================================
shot(ps(4)-.05,(t,u)=>{VEST('jal',{flap:1});const L=CEN.LBC,k=ez(u),P=[L[0]-8,lp(23.3,33,k),L[2]-6],c=CAMS([L[0]-11.5,lp(24.4,31.2,k),L[2]+.5],[P[0],P[1]+lp(1,1.3,k),P[2]],.8);
 put('CIB',...P,{pose:CLIMB(GT,{ex:{shf:[30,172]}}),m:'grin',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.32,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.city({sc:[0,0,0],sr:60}),c,{far:3000,dof:.25,extra:0});FX.lite=LIT.dia;FX.capy=1690;
 ui(SPEED(CX,1300,.4*(1-k))+HOUSEI(850,455,lp(.4,1,ez(cl((GT-T(4,'casa',0)+.1)/.35))),cl((GT-T(4,'casa',0)+.1)/.25)))},{lit:'dia',tin:'wu'});
shot(T(4,'mostrar',0)-.25,(t,u)=>{VEST('jal',{flap:1});const k=eio(u),P=[lp(40,230,k),150,lp(80,-30,k)],dir=Math.atan2(190,-110),dv=[.865,-.501],pp=[.501,.865],dd=lp(3.6,3,k),ss=lp(2.4,1.8,k),c=CAMS([P[0]+dv[0]*dd+pp[0]*ss,P[1]+.9,P[2]+dv[1]*dd+pp[1]*ss],[P[0]+dv[0]*.6,P[1]+.25,P[2]+dv[1]*.6],.8,-.04);
 put('CIB',...P,{pose:FLY(GT,{roll:-12,arms:GT>T(4,'habilidade',0)?'open':null}),m:'grin',yaw:yawW(dir,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.city({sc:[P[0],0,P[2]],sr:140}),c,{far:3000,dof:.2});FX.lite=LIT.dia;FX.flare=[[900,250,.5]]},{lit:'dia',tin:'wr'});
// =====================================================================
//  3) SUBINDO: O FRIO (temperatura cai ~6,5 C a cada 1.000 m)
// =====================================================================
const ALT=(t0,t1,h0,h1)=>lp(h0,h1,ez(cl((GT-t0)/(t1-t0))));
shot(ps(5)-.05,(t,u)=>{const h=ALT(ps(5),pe(5),900,5200),fr=cl((h-2600)/2600);VEST('jal',{flap:1,frost:fr});const P=[0,0,0],sw=.35*sn(GT*1.3);
 const c=CAMS([P[0]+2.6+sw,P[1]-1.2,P[2]+3.2],[P[0],P[1]+1.4,P[2]],.85,.05);
 put('CIB',...P,{pose:CLIMB(GT,{hnod:-14+10*fr}),m:fr<.2?'grin':fr<.6?'worry':'strain',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.5,P,c.eye),nomot:1,noshd:1,sweat:fr>.5?1:0});
 SCN(CEN.sky({a:lp(.1,.5,u),cold:fr,scroll:[0,(GT-ps(5))*190,0],extra:s=>GL3.parts(ICE(GT,[0,1,0],60,6,fr))}),c,{far:4000,bloom:.6});
 FX.lite=fr>.4?LIT.frio:LIT.alto;FX.grade=`saturate(${R2(1-.25*fr,2)}) hue-rotate(${R2(-8*fr,1)}deg)`;ui(ALTT(h,ob(GT,ps(5)+.2,.3)))},{lit:'alto',tin:'wu'});
shot(T(5,'congelar',0)-.25,(t,u)=>{VEST('jal',{flap:1,frost:1});const P=[0,0,0],sh=sn(GT*60)*.012;const c=CAMS([P[0]+.95+sh,P[1]+1.5,P[2]+1.6],[P[0],P[1]+1.42,P[2]],.62);
 put('CIB',...P,{pose:CLIMB(GT,{ex:{shf:[20,30],sab:[30,30],el:[120,120],ain:[40,40],hnod:4,tilt:3*sn(GT*40)}}),m:'strain',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.35,P,c.eye),nomot:1,noshd:1,sweat:1});
 SCN(CEN.sky({a:.55,cold:1,scroll:[0,GT*20,0],extra:s=>GL3.parts(ICE(GT,[0,2,0],90,4,1))}),c,{far:4000,bloom:.6,dof:.8});FX.lite=LIT.frio;FX.grade='saturate(.72) hue-rotate(-10deg) brightness(1.03)';FX.vig=.5;
 const h=CHS.CIB.hd;if(h){let s='';for(let i=0;i<3;i++){const ph=((GT*1.2+i/3)%1);s+=`<ellipse cx="${R2(h[0]+h[2]*(.5+ph*1.4))}" cy="${R2(h[1]+h[2]*.5-ph*h[2]*.3)}" rx="${R2(h[2]*(.2+ph*.5))}" ry="${R2(h[2]*(.12+ph*.3))}" fill="rgba(240,250,255,${R2(.5*(1-ph),2)})" filter="url(#blr)"/>`}fw(s)}
 ui(ALTT(6000,1)+UI.boom('BRRR!',820,860,110,T(5,'congelar',0),'#9fe6ff',{dur:1.2,shake:10,rot:-8}))},{lit:'frio',tin:'zoom'});
// infografico: a temperatura cai ~6,5 C a cada 1.000 m (atmosfera padrao)
shot(ps(6)-.05,(t,u)=>{const P=[0,0,0],hk=ez(cl((GT-ps(6)-.3)/(pe(6)-ps(6)-.6))),h=hk*8000;VEST('jal',{flap:1,frost:cl(h/6000)});
 const c=CAMS([0,1.3,6],[-.55,1.5,0],.8);put('CIB',...P,{pose:CLIMB(GT,{hnod:-6}),m:h<3000?'happy':'worry',yaw:yawW(-.6,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.sky({a:hk*.8,cold:cl(h/6000),scroll:[0,(GT-ps(6))*120,0],extra:s=>GL3.parts(ICE(GT,[0,1,0],50,6,cl(h/6000)))}),c,{far:4000,bloom:.5,dof:.6});FX.lite=h>3000?LIT.frio:LIT.alto;
 // coluna de altitude com o termometro
 const a=ob(GT,ps(6)+.1,.35),x0=70,y0=1560,y1=480,hy=v=>lp(y0,y1,v/8000);let s=HUDP(40,330,500,1290,a);
 if(a>0){s+=`<g opacity="${R2(a,2)}">`+HTXT('ALTITUDE',x0+30,385,30,HCOL)+HTXT('TEMP.',x0+300,385,30,HCOL);
  for(let km=0;km<=8;km++){const y=hy(km*1000),on=h>=km*1000-1,tt=TEMP(km*1000);s+=`<path d="M${x0+20} ${y}H${x0+440}" stroke="${on?'rgba(111,240,255,.55)':'rgba(111,240,255,.18)'}" stroke-width="2"/>`+HTXT(nf(km*1000)+' m',x0+30,y-10,30,on?'#fff':'#7aa6b8')+HTXT((tt>0?'+':'')+nf(tt,1)+' °C',x0+300,y-10,32,on?(tt>0?'#ffd23f':tt>-15?'#9fe6ff':'#4fb6ff'):'#5f8090')}
  const yh=hy(h);s+=`<circle cx="${x0+250}" cy="${R2(yh)}" r="22" fill="#ff8a1c" stroke="#fff" stroke-width="5"/><path d="M${x0+250} ${y0}V${R2(yh)}" stroke="#ff8a1c" stroke-width="8"/>`+'</g>'}
 const g=ob(GT,T(6,'graus',0)-.2,.3);s+=TAG(780,420,'−6,5 °C',1,g)+(g>0?`<g opacity="${R2(g,2)}">${TXT('a cada 1.000 m de altitude',780,540,34,'#fff',{fw:900})}${TXT('atmosfera padrão (NASA)',780,590,28,'#dff6ff',{fw:800})}</g>`:'');ui(s);FX.capy=1760},{lit:'alto',tin:'zoom'});
// =====================================================================
//  4) A ROUPA TERMICA (invencao da historia)
// =====================================================================
const BENCH=[-5,0,-5.4];
shot(ps(7)-.05,(t,u)=>{const k=ez(cl((GT-ps(7))/1)),P=[lp(-1.2,-4.6,k),lp(3.4,0,ez(cl((GT-ps(7)-.2)/.9))),lp(-1.2,-4.2,k)];VEST('jal',{frost:lp(.9,.2,u)});
 const c=CAMS([1.2,2.0,1.8],[lp(-1.6,-3.9,k),lp(2.6,1.2,k),lp(-1.8,-4.2,k)],.8);const land=GT>ps(7)+1.05;
 put('CIB',...P,{pose:land?POSE(GT,{shf:[8,8],sab:[30,30],el:[40,40],tilt:4*sn(GT*30)*Math.exp(-(GT-ps(7)-1.05)*2)}):FLY(GT,{pitch:lp(60,10,k)}),m:land?'worry':'strain',yaw:land?yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])-.5,P,c.eye):yawW(Math.atan2(BENCH[0]-P[0]-1,BENCH[2]-P[2]),P,c.eye),nomot:1});
 SCN(CEN.lab({k:.4,extra:s=>GL3.parts(SPARK(GT,ps(7)+1.05,[P[0],.1,P[2]],40,{life:.8,v:2.5,col:[.85,.95,1],g:.3}))}),c,{bloom:.6});FX.lite=LIT.lab},{lit:'lab',tin:'wl'});
// bancada: planta holografica da roupa termica + faiscas de solda
const BLUE=(x,y,s,k,kind,lab)=>{if(k<=0)return'';const L=`stroke="#7ff2ff" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"`;let b='';
 if(kind=='roupa')b=`<path d="M-60-150h120l40 60-30 20v170h-40v120h-40V130h-20v120h-40V100h-40V-70l-30-20z" ${L}/><circle cy="-195" r="45" ${L}/><path d="M-60-80h120M-30-80v200M30-80v200M-90 0h180" stroke="#ffb14a" stroke-width="5" fill="none" opacity=".9"/>`;
 if(kind=='oxi')b=`<ellipse cy="-120" rx="110" ry="120" ${L}/><circle cy="-110" r="55" ${L}/><path d="M-70 10h140v20h-140z" ${L}/><rect x="90" y="-60" width="50" height="190" rx="25" ${L}/><path d="M115-60q0-60-60-70" ${L}/><path d="M100 0h30M100 40h30" stroke="#ffb14a" stroke-width="5"/>`;
 if(kind=='visor')b=`<ellipse cy="-60" rx="130" ry="140" ${L}/><rect x="-110" y="-100" width="220" height="70" rx="30" ${L}/><path d="M-90-65h50M-20-65h40M40-65h50" stroke="#ffb14a" stroke-width="6"/><circle cx="0" cy="110" r="60" ${L}/><path d="M0 60v100M-50 110h100" stroke="#7ff2ff" stroke-width="3"/><path d="M0 110l30-40" stroke="#ff6a5a" stroke-width="6"/>`;
 return`<g opacity="${R2(k,2)}" transform="translate(${x} ${y}) scale(${R2(s*(.8+.2*k),3)})" filter="url(#gw)"><rect x="-220" y="-300" width="440" height="560" rx="24" fill="rgba(20,120,170,.22)" stroke="#7ff2ff" stroke-width="3" stroke-dasharray="12 8"/>`+
  [...Array(9)].map((_,i)=>`<path d="M-220 ${-300+i*70}h440" stroke="rgba(127,242,255,.15)" stroke-width="2"/>`).join('')+b+TXT(lab,0,-240,34,'#bdfaff',{fw:900,nost:1})+'</g>'};
const WORK=(kind,lab,tag)=>(t,u)=>{VEST('labx');const k=eio(u),P=[BENCH[0]+.2,0,BENCH[2]+1.15],c=CAMS([BENCH[0]+lp(3.5,3.1,k),1.9,BENCH[2]+lp(.1,.35,k)],[P[0]+.35,1.32,P[2]-.12],.74);
 put('CIB',...P,{pose:POSE(GT,{shf:[60+12*sn(GT*9),58-10*sn(GT*8)],el:[70,80],sab:[18,20],lean:12,hnod:16}),m:'focus',yaw:yawW(Math.atan2(BENCH[0]-P[0],BENCH[2]-P[2]),P,c.eye),nomot:1});
 SCN(CEN.lab({k:.5,extra:s=>GL3.parts([...SPARK(GT,Math.floor(GT*3)/3,[BENCH[0]+.2,1.02,BENCH[2]+.2],26,{life:.33,v:2.2,col:[1,.85,.5],s:Math.floor(GT*3)}),...GLOW(GT,[BENCH[0],1.6,BENCH[2]],30,.6,[.5,.95,1],{sz:.025,h:.8})])}),c,{bloom:.8,dof:.9});
 FX.lite=LIT.lab;ui(BLUE(840,400,.8,ez(cl(t/.4)),kind,lab)+TAG(840,690,tag,0,ob(GT,CSH.t0+.5,.3)))};
shot(T(7,'cria',0)-.15,WORK('roupa','ROUPA TÉRMICA','ROUPA TÉRMICA'),{lit:'lab',tin:'zoom'});
shot(T(7,'suportar',0)-.25,(t,u)=>{VEST('term');const k=eio(u),P=[BENCH[0]+.4,0,BENCH[2]+1.6],c=CAMS([P[0]+lp(2.6,2,k),lp(1,1.3,k),P[2]+lp(2.6,2.1,k)],[P[0],1.45,P[2]],.75);
 put('CIB',...P,{pose:POSE(GT,{shf:[10,10],sab:[28,28],el:[110,110],ain:[60,60],lean:-3,hnod:-6}),m:'cool',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.4,P,c.eye),nomot:1});
 SCN(CEN.lab({k:.5,extra:s=>GL3.parts(GLOW(GT,[P[0],1,P[2]],50,.8,[1,.65,.3],{sz:.04,h:2,om:1.5,rise:.8}))}),c,{bloom:.9,dof:.6});FX.lite=LIT.lab;
 FX.flash=Math.exp(-t*7)*.8;FX.flcol='255,190,110';ui(TAG(CX,330,'ROUPA TÉRMICA',0,ob(GT,CSH.t0+.15,.3)))},{lit:'lab',tin:'flashO'});
// =====================================================================
//  5) MAIS ALTO: O AR RAREFEITO (pressao e oxigenio caem) -> SISTEMA DE OXIGENIO (invencao)
// =====================================================================
shot(ps(8)-.05,(t,u)=>{const h=ALT(ps(8),pe(8)+.2,5200,8000);VEST('term');const P=[0,0,0];const c=CAMS([-2.4,-.6,3.4],[0,1.4,0],.85,-.05);
 put('CIB',...P,{pose:CLIMB(GT),m:'grin',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])-.5,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.sky({a:lp(.5,.75,u),scroll:[0,(GT-ps(8))*220,0],extra:s=>GL3.parts(GLOW(GT,[0,1,0],30,.7,[1,.65,.3],{sz:.03,h:2}))}),c,{far:4000,bloom:.6});FX.lite=LIT.alto;ui(ALTT(h,1))},{lit:'alto',tin:'wu'});
shot(ps(9)-.05,(t,u)=>{VEST('term');const P=[0,0,0],k=eio(u),c=CAMS([1.4,lp(1.45,1.5,k),lp(2.6,2.0,k)],[0,1.38,0],.62);
 put('CIB',...P,{pose:LEVIT(GT,.4,{ex:{shf:[20,70],el:[30,120],sab:[20,30],ain:[0,50]}}),m:'worry',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.3,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.sky({a:.8,scroll:[GT*3,0,0]}),c,{far:4000,bloom:.6,dof:.8});FX.lite=LIT.alto;FX.capy=1700;ui(UI.boom('!',820,620,220,ps(9)+.15,'#ff5a4a',{dur:1.4,shake:6,rot:8}))},{lit:'alto',tin:'zoom'});
// amostras de ar: nivel do mar x 8.000 m (moleculas de O2 por litro de ar)
const AIRS=(cx,cy,r,dens,lab,a)=>{if(a<=0)return'';let s=`<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(6,22,44,.75)" stroke="${HCOL}" stroke-width="5"/>`;const n=Math.round(60*dens);
 for(let i=0;i<n;i++){const an=rnd(i,1)*6.283,rr=Math.sqrt(rnd(i,2))*(r-26),x=cx+Math.cos(an+GT*.3*(rnd(i,3)-.5))*rr,y=cy+Math.sin(an+GT*.3*(rnd(i,3)-.5))*rr;s+=`<g transform="translate(${R2(x)} ${R2(y)}) rotate(${R2(rnd(i,4)*180)})"><circle cx="-10" r="11" fill="#ff5a6a" stroke="#14070a" stroke-width="3"/><circle cx="10" r="11" fill="#ff5a6a" stroke="#14070a" stroke-width="3"/></g>`}
 return`<g opacity="${R2(a,2)}">${s}${TXT(lab,cx,cy+r+56,36,'#fff',{fw:900})}</g>`};
shot(ps(10)-.05,(t,u)=>{VEST('term');const P=[0,0,0],sw=sn(GT*1.7),c=CAMS([1.3,1.5+.05*sw,2.8],[0,1.62,0],.66,.04*sw);
 put('CIB',...P,{pose:LEVIT(GT,.5,{ex:{shf:[40,60],el:[100,110],sab:[30,20],ain:[50,40],hnod:-6+4*sw,tilt:6*sw}}),m:'pant',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.35,P,c.eye),nomot:1,noshd:1,sweat:1});
 SCN(CEN.sky({a:.85,scroll:[GT*2,0,0]}),c,{far:4000,bloom:.5,dof:1});FX.lite=LIT.alto;
 const hy=cl((GT-T(10,'respiração',0))/.6);FX.vig=.42+.25*hy*(.6+.4*sn(GT*3));FX.grade=`blur(${R2(1.2*hy*(.5+.5*sn(GT*2.4)),2)}px) saturate(${R2(1-.2*hy,2)})`;
 const a=ob(GT,ps(10)+.1,.3),b=ob(GT,T(10,'rarefeito',0)-.3,.3);ui(AIRS(290,330,150,1,'NÍVEL DO MAR',a)+AIRS(790,330,150,.35,'8.000 m',b)+
  (b>0?`<g opacity="${R2(b,2)}">${TXT('~35% do oxigênio por respiração',CX,600,40,'#ffd23f',{fw:900})}</g>`:'')+TAG(CX,1480,'HIPÓXIA: falta de O₂',1,ob(GT,T(10,'difícil',0)-.4,.3)));FX.capy=1720},{lit:'alto',tin:'wr'});
shot(ps(11)-.05,WORK('oxi','OXIGÊNIO + PRESSÃO','SISTEMA DE OXIGÊNIO'),{lit:'lab',tin:'wl'});
shot(T(11,'proteção',0)-.25,(t,u)=>{VEST('oxi');const k=eio(u),P=[BENCH[0]+.4,0,BENCH[2]+1.6],c=CAMS([P[0]+lp(2.4,1.8,k),lp(1.45,1.5,k),P[2]+lp(2.4,1.9,k)],[P[0],1.3,P[2]],.68);
 put('CIB',...P,{pose:POSE(GT,{shf:[40,10],sab:[20,28],el:[90,110],ain:[20,60],hnod:-8}),m:'cool',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.4,P,c.eye),nomot:1});
 SCN(CEN.lab({k:.5,extra:s=>GL3.parts(GLOW(GT,[P[0],1.6,P[2]],40,.6,[.5,1,1],{sz:.03,h:1.5}))}),c,{bloom:.9,dof:.6});FX.lite=LIT.lab;FX.flash=Math.exp(-t*7)*.7;FX.flcol='150,230,255';
 ui(TAG(CX,330,'OXIGÊNIO + PRESSURIZAÇÃO',0,ob(GT,CSH.t0+.15,.3)))},{lit:'lab',tin:'flashB'});
// =====================================================================
//  6) OS VENTOS FORTES (corrente de jato) -> VISOR INTELIGENTE (invencao)
// =====================================================================
shot(ps(12)-.05,(t,u)=>{VEST('oxi');const tw=T(12,'ventos',0)-.1,w=ez(cl((GT-tw)/.4));const P=[0,0,0],ro=w*(28*sn(GT*3.1)+14*sn(GT*7.3)),pi=80+w*12*sn(GT*4.2);
 const c=CAMS([3.2+w*.4*sn(GT*13),1.3+w*.3*sn(GT*17),2.6],[.4,.98,0],.8,w*.06*sn(GT*9));
 put('CIB',P[0]+w*.6*sn(GT*2.3),P[1]+w*.4*sn(GT*3.3),P[2],{pose:FLY(GT,{roll:ro,pitch:pi,ex:w>0?{shf:[60+30*sn(GT*6),150],sab:[50,20]}:{}}),m:w>.2?'fear':'grin',yaw:yawW(Math.atan2(1,0)+w*.4*sn(GT*2),P,c.eye),nomot:1,noshd:1});
 SCN(CEN.sky({a:.8,scroll:[(GT-ps(12))*(60+300*w),0,0],extra:s=>{if(w>0)for(let j=0;j<14;j++){const sd=j*2.1,ph=((GT*1.6+rnd(sd,1))%1),y=(rnd(sd,2)-.5)*4,z=(rnd(sd,3)-.5)*5,x0=14-ph*30;GL3.ribbon([[x0,y,z],[x0+3,y+.2*sn(GT*4+sd),z],[x0+6,y,z]],{mode:0,w:.05,a:w*.7,col:[1,1,1]})}}}),c,{far:4000,bloom:.5});
 FX.lite=LIT.alto;FX.shake=w*7;FX.capy=1720;
 // mini-mapa: rota planejada x rota real (o vento empurra para fora)
 const a=ob(GT,tw,.3);if(a>0){let s=HUDP(600,150,420,300,a)+`<g opacity="${R2(a,2)}">`+HTXT('ROTA',630,198,30,HCOL)+`<path d="M650 400L960 210" stroke="#7ff2ff" stroke-width="5" stroke-dasharray="14 10"/>`;
  let d='M650 400';const pr=cl((GT-tw)/2.5);for(let i=1;i<=24;i++){const v=i/24*pr;d+=`L${R2(650+300*v+60*v*v*(1+.2*sn(i)))} ${R2(400-190*v+90*v*v)}`}s+=`<path d="${d}" stroke="#ff6a5a" stroke-width="7" fill="none" stroke-linecap="round"/>`+HTXT('VENTO: até 180 km/h',630,432,28,'#ffd23f')+'</g>';
  ui(s+UI.boom('VUUUSH!',CX,640,96,tw+.1,'#dff6ff',{dur:1.3,shake:12,rot:-5}))}},{lit:'alto',tin:'wr'});
shot(ps(13)-.05,WORK('visor','VISOR INTELIGENTE','VISOR INTELIGENTE'),{lit:'lab',tin:'wl'});
// visor: altitude, velocidade e direcao aparecem quando sao ditas
shot(T(13,'altitude',0)-.3,(t,u)=>{VEST('vis');const P=[0,0,0],k=eio(u),c=CAMS([lp(.95,.8,k),1.45,lp(2.45,2.1,k)],[0,1.33,.22],.6,0);
 put('CIB',...P,{pose:FLY(GT,{pitch:20,hnod:0,ex:{shf:[30,40],el:[40,40],sab:[20,20]}}),m:'cool',yaw:yawW(Math.atan2(c.eye[0]-P[0],c.eye[2]-P[2])+.25,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.sky({a:.75,scroll:[GT*30,0,GT*90]}),c,{far:4000,bloom:.6,dof:1.1});FX.lite=LIT.alto;
 const a1=ob(GT,T(13,'altitude',0)-.15,.25),a2=ob(GT,T(13,'velocidade',0)-.15,.25),a3=ob(GT,T(13,'direção',0)-.15,.25);let s='';
 s+=HUDP(60,300,440,150,a1)+(a1>0?`<g opacity="${R2(a1,2)}">`+HTXT('ALTITUDE',90,355,30,HCOL)+HTXT(nf(8200+Math.round(30*sn(GT)))+' m',90,425,58)+'</g>':'');
 s+=HUDP(580,300,440,150,a2)+(a2>0?`<g opacity="${R2(a2,2)}">`+HTXT('VELOCIDADE',610,355,30,HCOL)+HTXT(nf(Math.round(118+6*sn(GT*1.3)))+' km/h',610,425,58)+'</g>':'');
 if(a3>0){const hd=42+4*sn(GT*.8);s+=`<g opacity="${R2(a3,2)}">`+HUDP(320,1230,440,330,1)+HTXT('DIREÇÃO',350,1285,30,HCOL)+`<circle cx="540" cy="1420" r="100" fill="none" stroke="${HCOL}" stroke-width="4"/>`+
   ['N','L','S','O'].map((L,i)=>{const an=(i*90-hd)*Math.PI/180;return TXT(L,540+Math.sin(an)*78,1432-Math.cos(an)*78,30,i?'#bdfaff':'#ff6a5a',{fw:900})}).join('')+`<path d="M540 1350L556 1420H524Z" fill="#ffd23f"/>`+HTXT('NE '+nf(Math.round(hd))+'°',680,1435,40,'#fff',{anchor:'start'})+'</g>'}
 ui(s+TAG(CX,1655,'VISOR INTELIGENTE',0,ob(GT,CSH.t0+.1,.3)));FX.capy=1820},{lit:'alto',tin:'zoom'});
// =====================================================================
//  7) A VIAGEM ATE A CASA DA MAE -> A TEMPESTADE
// =====================================================================
shot(ps(14)-.05,(t,u)=>{VEST('vis',{visor:1});const L=CEN.LBC,k=eio(u),P=[L[0]+lp(0,260,k),lp(30,150,k),L[2]+lp(0,-120,k)],c=CAMS([P[0]-lp(4.5,6.5,k),P[1]+lp(1.4,2.2,k),P[2]+lp(4,6.5,k)],[P[0]+1.2,P[1]+.2,P[2]-1],.8);
 put('CIB',...P,{pose:FLY(GT,{roll:-8}),m:'grin',yaw:yawW(Math.atan2(260,-120),P,c.eye),nomot:1,noshd:1});
 SCN(CEN.city({sc:[P[0],0,P[2]],sr:120}),c,{far:3000,dof:.2});FX.lite=LIT.dia;
 const a=ob(GT,T(14,'viagem',0)-.2,.3);ui(HUDP(300,230,480,150,a)+(a>0?`<g opacity="${R2(a,2)}">`+HTXT('CASA DA MÃE',330,285,30,HCOL)+HTXT(nf(Math.round(86-6*k))+' km',330,350,54)+'</g>':''))},{lit:'dia',tin:'wu'});
shot(T(14,'casa',0)-.2,(t,u)=>{VEST('vis');const k=eio(u),P=[0,700,-(GT-ps(14))*90],c=CAMS([P[0]+lp(6.5,4,k),P[1]+lp(2.6,1.4,k),P[2]+lp(8.5,6,k)],[P[0]-1.3,P[1]-1.2,P[2]-3.2],.8,.04);
 put('CIB',...P,{pose:FLY(GT,{roll:lp(10,-6,k)}),m:'happy',yaw:yawW(Math.PI,P,c.eye),nomot:1,noshd:1});
 SCN(CEN.vale({clouds:0,cy:420,scroll:[0,0,P[2]*.2],clear:[P[0]+3,P[1]+1,P[2]+3],pad:30}),c,{far:8000,dof:.15});FX.lite=LIT.dia;ui(HUDP(300,230,480,150,1)+HTXT('CASA DA MÃE',330,285,30,HCOL)+HTXT(nf(Math.round(80-4*u))+' km',330,350,54))},{lit:'dia',tin:'wr'});
// tempestade: cumulonimbos escuros, raios, chuva; ele desvia
const CBS=[[-340,150,-950,.7],[330,150,-1150,.8],[-400,150,-1500,.9],[380,150,-1800,1.0],[-1700,150,-3600,2.4],[950,150,-2900,1.8],[-1050,150,-2700,1.8]];
const STORMK=()=>ez(cl((GT-ps(15)+.2)/1.4));
// raios: instantes (o primeiro em "tempestade") e posicoes nos vaos entre as torres, a frente da camera
const STRK=()=>{const t0=T(15,'tempestade',0)-.05;return[0,1.05,1.9,2.7,3.5,4.3,5.1].map((d,i)=>({t:t0+d,dx:[-70,90,-130,40,120,-40,80][i],dz:[-260,-320,-380,-240,-300,-360,-280][i]}))};
const STRKF=P=>STRK().reduce((m,b)=>Math.max(m,GT>b.t?Math.exp(-(GT-b.t)*5):0),0);
const STRIKE=(P,s)=>{let fl=0;for(const [i,b] of STRK().entries()){const k=GT>b.t?Math.exp(-(GT-b.t)*5)*(1+.6*Math.max(0,sn((GT-b.t)*60))):0;fl=Math.max(fl,k);if(k>.03)BOLT([P[0]+b.dx,P[1]+420,P[2]+b.dz],[P[0]+b.dx*1.2+40,40,P[2]+b.dz-60],i*5+7,Math.min(2.8,k*2.8))}return fl};
const STI=[];CBS.forEach(([x,y,z,s],i)=>{for(let j=0;j<9;j++){const h=j/8,r=(lp(1.25,.75,h)+(j==8?1.1:0))*120*s;STI.push({M:MESH.TRS([x+(rnd(i,j)-.5)*80*s,y+h*900*s,z+(rnd(j,i)-.5)*80*s],[0,(i*7+j)*40,0],[r,r*(j==8?.35:.8),r]),c:[...CEN.mixA([.5,.52,.6],[.86,.87,.92],h),0]})}});
const drawStorm=(st,zoff=0)=>{const m=CEN.O.cl?CEN.O.cl[2]:null;if(!m)return;GL3.setInst(m,STI.map(q=>({M:zoff?mul(T4(0,0,zoff),q.M):q.M,c:q.c})));GL3.draw(m,{mode:0,base:CEN.mixA([1,1,1],[.62,.64,.72],st),out:1.6,rimK:.6,soft:.9})};
shot(ps(15)-.05,(t,u)=>{VEST('vis');const st=STORMK(),P=[0,700,-200-(GT-ps(15))*60],c=CAMS([P[0]+1.2,P[1]+1.3,P[2]+6.5],[P[0]-.3,P[1]+2,P[2]-30],.85);
 put('CIB',...P,{pose:FLY(GT,{roll:6*sn(GT*1.3),ex:GT>T(15,'tempestade',0)?{shf:[30,120],el:[60,30]}:{}}),m:GT>T(15,'tempestade',0)?'fear':'happy',yaw:yawW(Math.PI,P,c.eye),nomot:1,noshd:1});
 let fl=0;
 SCN(CEN.vale({storm:st,extra:s=>{drawStorm(st);fl=STRIKE(P,s);GL3.parts(RAIN(GT,[P[0],P[1],P[2]-14],900,46,st))}}),c,{far:8000,dof:.2});fl=STRKF(P);
 FX.lite=st>.5?LIT.temp:LIT.dia;FX.flash=fl*.32;FX.flcol='220,230,255';FX.shake=fl*10;ui(UI.boom('KRA-KOOOM!',CX,560,100,T(15,'tempestade',0),'#dfe8ff',{dur:1.1,shake:12,rot:-6}))},{lit:'dia',tin:'wl'});
shot(T(15,'desviar',0)-.25,(t,u)=>{VEST('vis');const q=GT-CSH.t0,P=[160*sn(q*1.3),700+20*sn(q*2),-500-q*90],ro=-40*Math.cos(q*1.3),c=CAMS([P[0]-1.2*Math.cos(q*1.3),P[1]+1.3,P[2]+6.5],[P[0]-.3*Math.cos(q*1.3),P[1]+1.2,P[2]-25],.85,ro*.004);
 put('CIB',...P,{pose:FLY(GT,{roll:ro}),m:'focus',yaw:yawW(Math.PI+.8*Math.cos(q*1.3)*0+.35*sn(q*1.3+1.57),P,c.eye),nomot:1,noshd:1});
 const fl=STRKF(P);
 SCN(CEN.vale({storm:1,extra:s=>{drawStorm(1,0);STRIKE(P,s);GL3.parts(RAIN(GT,[P[0],P[1],P[2]-12],1100,46,1))}}),c,{far:8000,dof:.2});
 FX.lite=LIT.temp;FX.flash=fl*.32;FX.flcol='220,230,255';FX.shake=4+fl*8;FX.vig=.5},{lit:'temp',tin:'wr'});
// =====================================================================
//  8) CHEGA, POUSA NO QUINTAL, A MAE NA JANELA, "MAE! OLHA O QUE EU CONSIGO FAZER!"
// =====================================================================
shot(ps(16)-.05,(t,u)=>{VEST('vis');const k=eio(u),P=[lp(-60,-6,k),lp(90,18,k),lp(70,20,k)],tg=[P[0],P[1]+lp(.3,-1.5,k),P[2]],c=CAMS([P[0]+lp(4,7,k),P[1]+lp(2,4.5,k),P[2]+lp(6.5,12,k)],tg,.8);
 put('CIB',...P,{pose:FLY(GT,{pitch:lp(70,40,k),arms:'open'}),m:'grin',yaw:yawW(Math.atan2(54,-50),P,c.eye),nomot:1,noshd:1});
 SCN(CEN.casa({}),c,{far:6000,dof:.2});FX.lite=LIT.ouro;FX.flare=[[880,300,.6,'255,220,160']];
 const a=ob(GT,T(16,'destino',0)-.1,.3);ui(HUDP(320,230,440,150,a)+(a>0?`<g opacity="${R2(a,2)}">`+HTXT('CASA DA MÃE',350,285,30,HCOL)+HTXT('CHEGOU ✓',350,350,52,'#7dff9b')+'</g>':''))},{lit:'ouro',tin:'dipW',tind:.45});
const YD=[0,0,9];
shot(ps(17)-.05,(t,u)=>{VEST('vis');const q=GT-CSH.t0,td=.55,dn=ez(cl(q/td)),P=[YD[0],lp(3,0,dn),YD[2]],c=CAMS([4.6,1.3,15.5],[0,1.1,8.6],.8);const ld=cl((q-td)/.5),bnc=q>td?Math.exp(-(q-td)*6)*sn((q-td)*14):0;
 put('CIB',...P,{pose:q<td?CLIMB(GT,{pitch:-6,ex:{shf:[50,60],sab:[40,40],knee:[30,30],hip:[20,20]}}):POSE(GT,{knee:[lp(55,6,ld),lp(55,6,ld)],hip:[lp(45,4,ld),lp(45,4,ld)],lean:lp(18,0,ld)+bnc*4,shf:[lp(40,8,ld),lp(40,8,ld)],sab:[30,30]}),m:'grin',yaw:yawW(Math.atan2(0,-1),P,c.eye),nomot:1});
 SCN(CEN.casa({extra:s=>GL3.parts(SPARK(GT,CSH.t0+td,[0,.05,9],40,{life:.9,v:2.2,col:[.5,.75,.35],g:.6,sz:.05}))}),c,{dof:.4});FX.lite=LIT.ouro;FX.shake=q>td?6*Math.exp(-(q-td)*8):0},{lit:'ouro',tin:'wd'});
// a mae na janela (camera de fora, na janela dos fundos): surpresa
shot(T(17,'grita',0)-.25,(t,u)=>{const k=eio(u),c=CAMS([-1.4,1.65,lp(9.6,8.8,k)],[-2.8,1.8,4],.55);
 put('MAE',-2.8,.05,3.2,{pose:POSE(GT,{shf:[60,60],sab:[20,20],el:[130,130],ain:[30,30],lean:-6}),m:'shock',yaw:yawW(0,[-2.8,0,3.2],c.eye)+5,nomot:1,noblink:1,noshd:1});
 SCN(CEN.casa({winc:[.22,.17,.15],shc:[-2.8,2.4,4.2],shr:4.5}),c,{ch:CHS.MAE,split:false,dof:.3});FX.lite=LIT.ouro;WINCLIP(CHS.MAE,[-2.8,1.75,4.08],1.45,1.15);FX.capy=1660;
 ui(`<path d="${(()=>{const q=[[-3.4,2.25],[-3.0,2.25],[-3.55,1.3],[-3.95,1.3]].map(([x,y])=>pj(CSH.pl.VP,x,y,4.1));return 'M'+q.map(v=>R2(v[0])+' '+R2(v[1])).join('L')+'Z'})()}" fill="rgba(255,255,255,.18)"/>`)},{lit:'ouro',tin:'wl'});
shot(ps(18)-.02,(t,u)=>{VEST('vis',{visor:0,helmet:0,tank:0,goggles:'up'});const k=eio(u),pb=ez(cl((GT-T(18,'eu',0)+.1)/1.6)),th=lp(-2.386,.185,pb),rr=lp(4.67,8.14,pb),fl=.4*ez(cl(t/.6)),P=[0,fl,9],c=CAMS([rr*Math.sin(th),lp(1.05,4.5,pb),9+rr*Math.cos(th)],[lp(0,-1.2,pb*pb),lp(1.55,2.2,pb),lp(9,6,pb*pb)],lp(.75,.85,pb));
 put('CIB',...P,{pose:POSE(GT,{gr:0,shf:[30,30],sab:[118+6*sn(GT*6),118-6*sn(GT*6)],el:[10,10],hnod:-10,knee:[10,6],hip:[6,2]}),m:'grin',talk:GT<pe(18)?1:0,lip:.5+.5*Math.abs(sn(GT*14)),yaw:yawW(Math.atan2(0,-1),P,c.eye)+8,nomot:1});
 if(pb>0)put('MAE',-2.8,.05,3.2,{pose:POSE(GT,{shf:[60,60],sab:[20,20],el:[130,130],ain:[30,30],lean:-6}),m:'shock',yaw:yawW(0,[-2.8,0,3.2],c.eye)+5,nomot:1,noblink:1,noshd:1});
 SCN(CEN.casa({extra:s=>GL3.parts(GLOW(GT,[0,fl+1,9],40,1,[1,.85,.5],{sz:.03,h:2}))}),c,{dof:.5});FX.lite=LIT.ouro;if(pb>0)WINCLIP(CHS.MAE,[-2.8,1.75,4.08],1.45,1.15);
 ui(UI.boom('MÃE!',CX,520,150,ps(18),'#ffd23f',{dur:1.6,shake:8,rot:-6}));FX.capy=1640},{lit:'ouro',tin:'zoom'});
// =====================================================================
//  9) FINAL INTERATIVO: olhando para a camera, ceu azul, pergunta legivel
// =====================================================================
const PLACES=(a)=>{if(a<=0)return'';const L=[['PRAIA','<path d="M-50 30q25-18 50 0t50 0" stroke="#3aa0ff" stroke-width="10" fill="none"/><circle cx="20" cy="-20" r="26" fill="#ffd23f" stroke="#140a12" stroke-width="5"/>'],
 ['MONTANHA','<path d="M-60 40L-10-40L20 0L35-20L60 40Z" fill="#7d8aa0" stroke="#140a12" stroke-width="6" stroke-linejoin="round"/><path d="M-22-20L-10-40L2-20Z" fill="#fff"/>'],
 ['OUTRO PAÍS','<circle r="44" fill="#3aa0ff" stroke="#140a12" stroke-width="6"/><path d="M-20-30q20 10 10 30t20 20M-40 5q20-5 30 15" stroke="#2fc46a" stroke-width="12" fill="none" stroke-linecap="round"/>'],
 ['ESPAÇO?','<circle r="34" fill="#c69bff" stroke="#140a12" stroke-width="6"/><ellipse rx="56" ry="14" fill="none" stroke="#ffd23f" stroke-width="7" transform="rotate(-18)"/>']];
 return L.map(([n,ic],i)=>{const x=180+i*240,y=600,s=ez(cl(a*1.4-i*.12));return`<g transform="translate(${x} ${y}) scale(${R2(s,3)})"><rect x="-100" y="-100" width="200" height="230" rx="30" fill="rgba(255,255,255,.92)" stroke="#140a12" stroke-width="7"/>${ic}${TXT(n,0,100,30,'#140a12',{nost:1,fw:900})}</g>`}).join('')};
shot(ps(19)-.05,(t,u)=>{VEST('jal',{flap:.5});const k=eio(u),P=[0,0,0],c=CAMS([lp(.2,0,k),lp(1.5,1.6,k),lp(4.4,3.8,k)],[0,1.55,0],.7);
 put('CIB',P[0],P[1]+.12*sn(GT*1.6),P[2],{pose:LEVIT(GT,.35,{ex:{shf:[20,20],sab:[30,30],el:[30,30]}}),m:GT<T(19,'qual',0)?'happy':'grin',look:[0,0],yaw:yawW(Math.atan2(c.eye[0],c.eye[2]),P,c.eye),nomot:1,noshd:1,talk:0});
 SCN(CEN.sky({a:.05,scroll:[GT*6,0,GT*3]}),c,{far:4000,bloom:.5,dof:.9});FX.lite=LIT.alto;
 const a=ob(GT,T(19,'qual',0)-.1,.35);ui((a>0?`<g opacity="${R2(a,2)}">${UI.card(CX,300,'QUAL SERIA O PRIMEIRO LUGAR',50,'#1a8fd0',1)}${UI.card(CX,390,'QUE VOCÊ VISITARIA VOANDO?',50,'#1a8fd0',1)}</g>`:'')+PLACES(ob(GT,T(19,'lugar',0),.5))+
  UI.boom('COMENTA AÍ!',CX,1520,86,T(19,'Comenta',0)-.1,'#ff8a1c',{dur:9,shake:4,rot:-3}));FX.capy=1780},{lit:'alto',tin:'dipW',tind:.35});
