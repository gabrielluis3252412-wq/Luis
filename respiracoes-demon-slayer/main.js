// =====================================================================
//  PLANOS NA CLAREIRA (gancho, respiracao rapida, tontura, tentativa, "falta alguma coisa", noite final, fim)
//  Cada plano e preso as palavras da narracao: T(frase,'palavra') = instante em que a palavra e dita.
// =====================================================================
const T=wt;
const yawW=(head,pos,eye)=>{const ca=Math.atan2(eye[0]-pos[0],eye[2]-pos[2]);let d=(head-ca)*180/Math.PI;return((d%360)+540)%360-180};
const toRock=p=>Math.atan2(-p[0],-p[2]);
const CAMS=(eye,tg,fov=.8,roll=0)=>{setCam(eye,tg,fov,roll);return{eye,tg,fov,roll}};
// cenario da clareira com a camera do plano (chamar depois de put: usa a profundidade do Cibito para o corte)
const CLR=(c,o={})=>{const sp=CHS.CIB.sp,vis=CHS.CIB.g.style.display!='none'&&sp;FX.gl={...WLD.scene(o),cam:c,split:o.split===false||!vis?null:sp[3],post:{bloom:.5,thr:.92,dof:o.dof??.7,focus:o.focus||(vis?sp[3]:6),...(o.post||{})}}};
// folhas voando com o vento
const LEAVES=(t,C,n,w=1,o={})=>{const L=[];for(let i=0;i<n;i++){const sd=i*3.3+(o.s||0);const per=4+3*rnd(sd,1),ph=(t/per+rnd(sd,2))%1;const x=C[0]-7+ph*14*w+.6*sn(t*1.3+sd),y=.3+rnd(sd,3)*3.2+.4*sn(t*2+sd)-ph*.8,z=C[2]+(rnd(sd,4)-.5)*8;
 const c=rnd(sd,5)<.5?[.95,.38,.14]:rnd(sd,5)<.8?[.98,.62,.18]:[.85,.75,.25];L.push(FOGO.PT(x,y,z,.07+.04*rnd(sd,6),c,.95,3,t*3+sd,1.6))}return L};
// poeira dourada no ar (luz do sol)
const MOTES=(t,C,n,o={})=>{const L=[];for(let i=0;i<n;i++){const sd=i*2.7+5;L.push(FOGO.PT(C[0]+(rnd(sd,1)-.5)*6+.3*sn(t*.4+sd),.3+rnd(sd,2)*3+.2*sn(t*.5+sd*2),C[2]+(rnd(sd,3)-.5)*6,.012+.012*rnd(sd,4),o.col||[1,.92,.7],-(o.a||.7)*(.4+.6*Math.abs(sn(t*1.5+sd))),0))}return L};
// tracinhos de respiracao saindo da boca (estilo quadrinho)
const PUFF=(k,t,ph,a=1)=>{const h=CHS.CIB.hd;if(!h||a<=0)return'';const r=h[2],mx=h[0]+r*.2,my=h[1]+r*.55;let s='';const ex=Math.max(0,-Math.sin(ph));
 for(let i=0;i<3;i++){const u=((ph/(2*Math.PI))*1+i*.33)%1,dx=r*(.3+1.6*u),dy=r*(.1*sn(i*2+t*9))-r*.25*u;s+=`<path d="M${R2(mx+dx)} ${R2(my+dy-10)}q${R2(r*.25)} ${R2(r*.12)} ${R2(r*.5)} 0" stroke="#fff" stroke-width="${R2(r*.07)}" fill="none" stroke-linecap="round" opacity="${R2(a*ex*(1-u),2)}"/>`}
 s+=`<ellipse cx="${R2(mx+r*.9)}" cy="${R2(my-r*.05)}" rx="${R2(r*.45*ex)}" ry="${R2(r*.28*ex)}" fill="rgba(255,255,255,${R2(.35*a*ex,2)})" filter="url(#blr)"/>`;return s};
// ar entrando pelo nariz (calmo): fios ciano em espiral
const AIRIN=(t,a,o={})=>{const h=CHS.CIB.hd;if(!h||a<=0)return'';const r=h[2],nx=h[0]+r*(o.dx||.05),ny=h[1]+r*.35;let s='';for(let i=0;i<5;i++){const ph=(t*.35+i/5)%1,R0=r*(2.2-1.9*ph),an=i*1.26+t*.8;
  const p0=[nx+Math.cos(an)*R0,ny+Math.sin(an)*R0*.7],p1=[nx+Math.cos(an+.7)*R0*.55,ny+Math.sin(an+.7)*R0*.4];s+=`<path d="M${R2(p0[0])} ${R2(p0[1])}Q${R2(p1[0])} ${R2(p1[1])} ${R2(nx)} ${R2(ny)}" stroke="rgba(170,240,255,${R2(a*(1-ph)*.8,2)})" stroke-width="${R2(r*.05)}" fill="none" stroke-linecap="round" filter="url(#gw)"/>`}return s};
// ---------- espada: pontos-chave (G = mao direita, D = direcao da lamina), interpolados ----------
const SW={chudan:{G:[10,212,80],D:[0,.55,.84],hintR:[60,20,40,10],hintL:[50,15,50,15]},
 jodan:{G:[8,440,40],D:[0,.55,-.84],hintR:[170,20,30,0],hintL:[160,15,40,0]},
 ver:{G:[40,252,58],D:[.14,1,.1],hintR:[70,25,90,0],hintL:[60,20,95,0]},
 mid:{G:[8,320,128],D:[0,.25,.97],hintR:[115,10,10,0],hintL:[105,10,20,0]},
 low:{G:[4,186,112],D:[0,-.55,.84],hintR:[55,10,10,0],hintL:[45,10,20,0]},
 rest:{G:[30,150,40],D:[.1,-.7,.7],two:false,left:[4,10,14,0],hintR:[20,15,25,10]}};
const swl=(a,b,k,ex={})=>{const A=SW[a],B=SW[b];return{G:vlp(A.G,B.G,k),D:norm(vlp(A.D,B.D,k)),hintR:vlp(A.hintR,B.hintR,k),hintL:A.hintL&&B.hintL?vlp(A.hintL,B.hintL,k):undefined,two:k<.5?A.two:B.two,left:A.left||B.left,...ex}};
// guarda (kamae chudan) parada, com respiracao: corpo do KEN fora de qualquer golpe
const KAMAE=t=>KEN.body(t,{a:1e9,b:1e9+1,c:1e9+2,d:1e9+3});
// golpe de cima para baixo: arco da mao + rotacao da lamina (k 0..1)
const SLASH=(k,ex={})=>k<.5?swl('jodan','mid',ez(k*2)*.999,ex):swl('mid','low',eo((k-.5)*2),ex);
// ponta da lamina no mundo (para o arco de fogo): pose resolvida -> coordenadas
const tipW=(pose,sw,pos,yawDeg,camAz)=>{const J=RIG.solve(RIG.fillP(pose)),W0=J.WR,D=sw.D;const tip=vadd(W0,vsc(D,186)),y=(yawDeg*Math.PI/180)+camAz;const c=Math.cos(y),s=Math.sin(y);
 return[pos[0]+(tip[0]*c+tip[2]*s)*.0042,tip[1]*.0042,pos[2]+(tip[2]*c-tip[0]*s)*.0042]};
// =====================================================================
//  A) GANCHO (0 - 6 s)
// =====================================================================
const PA=[.6,0,3.5];
shot(0,(t,u)=>{// guindaste do chao ate revelar a pedra; Cibito de costas (3/4) com a katana na cintura
 const k=eio(cl(t/2.6)),k2=ez(cl((t-1.8)/Math.max(1,t/Math.max(u,1e-3)-1.8))),c=CAMS([lp(1.9,1.35,k)-.25*k2,lp(.32,1.45,k)-.05*k2,lp(6.9,6.4,k)-1*k2],[lp(.5,0,k),lp(.9,1.95,k)-.15*k2,lp(3,0,k)],.78);
 put('CIB',PA[0],0,PA[2],{pose:{...STANCE.idle(GT,1),hnod:-4},saya:{sheathed:1,front:1},m:'focus',yaw:-148,nomot:1});
 CLR(c,{tod:'dia',wind:.5,extra:s=>{GL3.parts([...LEAVES(GT,[0,0,2],26,1),...MOTES(GT,[0,0,2.5],60)])}});
 FX.lbox=.6*(1-k);FX.flare=[[250,300,.5]]},{lit:'dia'});
shot(T(0,'Respiração',0)-.08,(t,u)=>{// close: ele puxa o ar fundo; titulo no terco de baixo
 const c=CAMS([1.45,1.5,2.15],[.58,1.47,3.5],.62);const br=6*ez((t-.05)/1.6);
 put('CIB',PA[0],0,PA[2],{pose:{...STANCE.idle(GT,1),br,lean:-2*ez((t-.05)/1.6),hnod:-3},saya:{sheathed:1},m:t<1.75?'closedF':'focus',yaw:18,nomot:1});
 CLR(c,{tod:'dia',wind:.4,dof:1.4,extra:s=>{GL3.parts(MOTES(GT,PA,50))}});
 fw(AIRIN(GT,cl((t-.1)/.3)*(1-cl((t-1.95)/.3))));
 ui(UI.title('RESPIRAÇÃO DA','CONCENTRAÇÃO TOTAL',1560,T(0,'Respiração',0),T(0,'Concentração',0)));FX.nocap=1},{lit:'dia',tin:'flash'});
shot(T(0,'para',0)-.05,(t,u)=>{// a pedra: linha de corte "ao meio"
 const k=eio(t/1.2),c=CAMS([lp(-1.5,-1.2,k),1.05,lp(6.4,5.9,k)],[.25,1.85,0],.82);
 put('CIB',PA[0],0,PA[2],{pose:STANCE.idle(GT,1),saya:{sheathed:1,front:1},m:'focus',yaw:-150,nomot:1});
 CLR(c,{tod:'dia',wind:.4,dof:.5,focus:6});
 const tm=T(0,'meio',0)-.15,kk=ez((GT-tm)/.35);if(kk>0){const a=P3(.15,3.35,.5),b=P3(-.1,-.05,1.5);const x=lp(a[0],b[0],kk),y=lp(a[1],b[1],kk);
  ui(`<path d="M${R2(a[0])} ${R2(a[1])}L${R2(x)} ${R2(y)}" stroke="#fff" stroke-width="10" stroke-dasharray="34 22" stroke-linecap="round" filter="url(#gw)"/>`+UI.card(CX,1250,'AO MEIO?',62,'#e8452a',ob(GT,tm+.1,.3)))}},{lit:'dia',tin:'wl'});
shot(T(0,'com',0)-.1,(t,u)=>{// saca a katana (nukitsuke): a mao esquerda segura a bainha, a lamina desliza para fora e varre na horizontal; guarda apontando para a pedra
 const c=CAMS([PA[0]-2.9,1.22,PA[2]+.3],[PA[0]-.1,1.14,PA[2]-.25],.72);const t0=T(0,'com',0)-.05,q=cl((GT-t0)/.5),j=ez((GT-t0-.5)/.35);
 const pose=KAMAE(GT);const r=KEN.draw(q,pose);let sw=r.spec;
 // depois do corte a mao esquerda sai da bainha e desliza ate o cabo (sem saltos): as duas maos fecham a guarda
 if(j>0){const ch=KEN.spec('chudan',pose),e=ez(j),G=vlp(r.spec.G,ch.G,e),D=norm(vlp(r.spec.D,ch.D,e));
  sw={...ch,G,D,E:undefined,two:j>=1,leftT:vlp(r.spec.leftT,sub(G,vsc(D,40)),e),hintR:r.spec.hintR.map((v,i)=>lp(v,ch.hintR[i],e)),hintL:r.spec.hintL.map((v,i)=>lp(v,ch.hintL[i],e))}}
 put('CIB',PA[0],0,PA[2],{pose,sword:sw,saya:r.saya,m:'focus',yaw:yawW(toRock(PA),PA,c.eye),nomot:1});
 CLR(c,{tod:'dia',wind:.4});
 const h=CHS.CIB.hd,gl=q>.6&&q<.82?Math.sin(Math.PI*(q-.6)/.22):0;FX.flare=[[h?h[0]-h[2]*1.4:CX,h?h[1]+h[2]*2.6:980,gl,'200,230,255']];
 ui(UI.boom('?',200,520,220,T(0,'katana',0)+.15,'#ffd23f',{dur:1,shake:2,rot:-8}))},{lit:'dia',tin:'flash'});
// =====================================================================
//  B) RESPIRAR CADA VEZ MAIS RAPIDO -> TONTURA (6 - 13,2 s)
// =====================================================================
const PB=[2.3,0,2.9];
shot(ps(1)-.02,(t,u)=>{const tA=ps(1),tB=ps(3);const P=PANT(GT,T(1,'respira',0),tB,.7,3.6);const br=4+3.5*P.s*(.4+.6*P.k);
 const k=eio(t/(tB-tA)),c=CAMS([lp(4.4,3.7,k),1.32,lp(6.3,5.2,k)],[2.25,1.25,2.9],.72);const fz=cl((GT-T(1,'deixar',0))/.3);
 const pose={...KAMAE(GT),br,hnod:-2+3*P.s*P.k,lean:1+2*P.s*P.k,side:0};
 const flex=fz>0&&GT<ps(2);
 put('CIB',PB[0],0,PB[2],{pose,sword:(sp=>({...sp,G:vadd(sp.G,[0,7*P.s*P.k,0])}))(KEN.spec('chudan',pose)),saya:{},m:P.k>.15?'pant':'focus',yaw:18,nomot:1,sweat:P.k>.5?1:0});
 CLR(c,{tod:'dia',wind:.4,dof:1});
 fw(PUFF(1,GT,P.ph,cl(P.k*3)));
 const rate=Math.round(lp(14,62,P.k));ui(UI.breathWave(80,250,560,110,P.ph,lp(1,4.2,P.k),'RESPIRAÇÕES/MIN',String(rate),cl((GT-T(1,'respira',0))/.3),P.k>.6?'#ff7a5a':'#7fe3ff'));
 ui(UI.bar(80,430,320,ez(fz)*.95+.05*sn(GT*30)*fz,'FORÇA?','#ffd23f',fz));},{lit:'dia',tin:'wr'});
shot(ps(2)-.05,(t,u)=>{// tontura: olhos em espiral, cabeca balanca, mundo gira, visao dupla
 const P=PANT(GT,T(1,'respira',0),ps(3),.7,3.6),dz=cl((GT-T(2,'tontura',0)+.35)/.5);const br=4+3.5*P.s;
 const c=CAMS([3.3,1.42,4.55],[2.28,1.38,2.9],.55,dz*6*sn(GT*2.2));
 const sway=dz*(6*sn(GT*2.3)),pose={...KAMAE(GT),br,side:sway,lean:3+2*dz*sn(GT*1.7),tilt:dz*8*sn(GT*2.1+1)};
 put('CIB',PB[0],0,PB[2],{pose,sword:KEN.spec(KEN.mix('chudan','gedan',ez(dz)),pose),saya:{},m:dz>.3?'dizzy':'pant',yaw:12,nomot:1,sweat:1});
 CLR(c,{tod:'dia',wind:.4,dof:1.6,post:{sat:lp(1,.75,dz)}});
 fw(PUFF(1,GT,P.ph,1-dz));const h=CHS.CIB.hd;if(h&&dz>0)fw(UI.stars(h[0],h[1]-h[2]*1.25,h[2]*1.5,GT,dz));
 FX.vig=.42+.3*dz*(.5+.5*sn(GT*5));FX.punch=.02*dz*sn(GT*2.2);
 // visao dupla: copia fantasma deslocada do quadro inteiro (so o personagem)
 if(dz>0){const sp=CHS.CIB;FX.gls=[[h[0],h[1],h[2]*3,'255,255,255',.08*dz]]}
 ui(UI.boom('TONTURA!',CX,1560,120,T(2,'tontura',0),'#c6a5ff',{dur:1.4,shake:4,rot:-4}));FX.capy=1740},{lit:'dia',tin:'zoom'});
// =====================================================================
//  E) A ESPADA SO BATE NA PEDRA (27 - 30 s)
// =====================================================================
const PE=[1.15,0,2.7];
shot(ps(6)-.04,(t,u)=>{const tb=T(6,'bate',.2),pl={a:ps(6)+.15,b:tb-.38,c:tb,d:tb+.3},rb=cl((GT-tb)/.6);
 // passo (fumikomi) em direcao a pedra; golpe men; no impacto a lamina bate, da um tranco para cima e treme
 const st=KEN.step(GT,pl)*.35,dn=Math.hypot(PE[0],PE[2]),pos=[PE[0]-PE[0]/dn*st,0,PE[2]-PE[2]/dn*st];
 const c=CAMS([3.9,1.3,.1],[1.0,1.25,2.35],.84,rb>0?3*Math.exp(-rb*4)*sn(GT*60):0);
 let pose=KEN.body(GT,pl),key=KEN.cut(GT,pl).key;
 if(rb>0){const kb=Math.exp(-rb*6)*sn(rb*45);key=KEN.mix('men','chudan',ez(rb)*.6);key={...key,th:key.th+25*Math.exp(-rb*5)+8*kb,phi:key.phi+6*kb};pose={...pose,lean:pose.lean-5*Math.exp(-rb*4),hnod:pose.hnod-4*Math.exp(-rb*4)}}
 put('CIB',pos[0],0,pos[2],{pose,sword:{...KEN.spec(key,pose),glow:0},saya:{},m:rb>0?(rb<.6?'hurt':'worry'):(GT>pl.b-.1?'angry':'focus'),yaw:yawW(toRock(pos),pos,c.eye),nomot:1});
 CLR(c,{tod:'dia',wind:.3,rock:{shake:rb>0?.25*Math.exp(-rb*6):0},extra:s=>{if(rb>0){const L=[];for(let i=0;i<28;i++){const sd=i*1.9,q=rb*1.6;const v=[(rnd(sd,1)-.5)*4,1+3*rnd(sd,2),(rnd(sd,3)-.2)*4];L.push(FOGO.PT(.55+v[0]*q*.4,1.65+v[1]*q*.4-4.9*q*q*.16,1.2+v[2]*q*.4,.03,[1,.85,.4],-(1-cl(q))*1.6,7,0,1,0,v,1.2))}GL3.parts(L)}}});
 if(rb>0){const h=CHS.CIB.hd;fw(`<g opacity="${R2(1-rb,2)}">${[0,1,2].map(i=>`<path d="M${R2(h[0]-h[2]*1.6-i*14)} ${R2(h[1]+i*30)}l-30 10m30 30l-34 6" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`).join('')}</g>`)}
 ui(UI.boom('CLANG!',CX,560,150,tb,'#ffffff',{dur:1.2,shake:9,rot:-8}));FX.flash=rb>0?.42*Math.exp(-rb*10):0},{lit:'dia',tin:'wr'});
// =====================================================================
//  G2) "MAS AINDA FALTA ALGUMA COISA..." (fim de tarde)
// =====================================================================
const PG=[1.6,0,3.6];
shot(ps(11)-.06,(t,u)=>{const k=eio(t/1.8),c=CAMS([lp(3.3,3.0,k),lp(.55,.65,k),lp(7.6,7.0,k)],[.8,lp(2.0,2.2,k),.8],.8);
 put('CIB',PG[0],0,PG[2],{pose:{...STANCE.idle(GT,1),hnod:-8,tilt:5},sword:{...SW.rest},saya:{},m:'think',yaw:yawW(toRock(PG),PG,c.eye),nomot:1,look:[-3,-6]});
 CLR(c,{tod:'tarde',wind:.5,extra:s=>{GL3.parts([...LEAVES(GT,[0,0,3],22,.8),...MOTES(GT,[0,0,3],50,{col:[1,.8,.5]})])}});
 const a=ob(GT,ps(11)+.25,.3);if(a>0){const y=330,xs=[CX-210,CX,CX+210],lab=['🫁','残心','?'];xs.forEach((x,i)=>{const ok=i<2,col=ok?'#35d07f':'#ff5a4a';ui(`<g transform="translate(${x} ${y}) scale(${R2(a*(i==2?1+.08*sn(GT*8):1),3)})"><rect x="-90" y="-90" width="180" height="180" rx="34" fill="rgba(10,8,25,.8)" stroke="${col}" stroke-width="9"/>${i==0?LUNGICON(0,0,1):i==1?TXT('残心',0,22,64,'#fff',{nost:1}):TXT('?',0,40,120,'#ff5a4a')}</g>`)})}
 FX.capy=1500},{lit:'tarde',tin:'dip',tind:.3});
const LUNGICON=(x,y,s,col='#ff8fa0')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8-50V-10M-8-10L-30 4M8-50V-10M8-10L30 4" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-14-24C-40-34-62 0-58 34C-55 54-30 58-14 44Z" fill="${col}" stroke="${INK}" stroke-width="6"/><path d="M14-24C40-34 62 0 58 34C55 54 30 58 14 44Z" fill="${col}" stroke="${INK}" stroke-width="6"/></g>`;
// =====================================================================
//  K) NOITE: CHEGA DIANTE DA PEDRA -> RESPIRACAO DAS CHAMAS -> GOLPE -> A PEDRA SE PARTE
// =====================================================================
const PK=[.15,0,3.05],PK2=[.15,0,4.6];
const PLF=(k,t,C=PK)=>k>0?[[C[0],1.1,C[2],3.4,1,.55,.2,1.8*k*(.85+.15*sn(t*13))],[C[0]+1.8*Math.cos(t*.6),.7,C[2]+1.8*Math.sin(t*.6),2.6,1,.42,.12,1.3*k],[C[0]-2*Math.cos(t*.6+1),.7,C[2]-2*Math.sin(t*.6+1),2.6,1,.42,.12,1.3*k],[.3,1.7,1.5,3,1,.5,.18,.45*k]]:[];
// orbita em volta de C: a = 0 -> camera na frente dele (lado da pedra); pi/2 -> lado +x; pi -> atras dele
const ORB=(C,a,R,h)=>[C[0]+Math.sin(a)*R,h,C[2]-Math.cos(a)*R];
const FIREFLY=(t,C,n)=>{const L=[];for(let i=0;i<n;i++){const sd=i*4.1+2;L.push(FOGO.PT(C[0]+(rnd(sd,1)-.5)*14+.5*sn(t*.3+sd),.4+rnd(sd,2)*2.5+.3*sn(t*.6+sd),C[2]+(rnd(sd,3)-.5)*12+.4*sn(t*.4+sd*1.3),.03,[.8,1,.5],-.9*Math.max(0,sn(t*1.3+sd*3)),0))}return L};
// K1: caminha ate a pedra (passos com pes plantados pela camada de movimento)
shot(ps(16)-.04,(t,u)=>{const a=ps(16),b=ps(17)-.1,k=cl((GT-a)/(b-a-.3));const pos=[lp(1.35,PK2[0],ez(k)),0,lp(8.7,PK2[2],ez(k))];
 const c=CAMS([lp(2.5,1.5,u),lp(.9,1.2,u),lp(13,10.8,u)],[lp(.9,.3,u),1.75,lp(4,1.5,u)],.78);
 put('CIB',pos[0],0,pos[2],{walking:k<1?1:0,flip:0,yaw:yawW(toRock(pos),pos,c.eye),m:'focus',saya:{sheathed:1}});
 CLR(c,{tod:'noite',wind:.5,dof:.4,extra:s=>{GL3.parts([...LEAVES(GT,[0,0,4],14,.6),...FIREFLY(GT,[0,0,3],40)])}});FX.lbox=.5},{lit:'noite',tin:'dip',tind:.5});
// K2: respiracao calma, mente concentrada (olhos fechados, katana vertical), vento comecando
const SWV=(k,pose,ex={})=>KEN.spec('ver',pose,{glow:k,fire:Math.max(0,k*1.3-.3),heat:k*.85,...ex});
shot(ps(17)-.1,(t,u)=>{const k=eio(u);const eye=ORB(PK2,lp(.5,.22,k),lp(2.5,2.05,k),lp(1.5,1.42,k)),c=CAMS(eye,[PK2[0],1.33,PK2[2]],.62);
 const br=3*sn(GT*1.3),pz={...KAMAE(GT),br,hnod:3};put('CIB',PK2[0],0,PK2[2],{pose:pz,sword:SWV(0,pz),saya:{},m:'closedF',yaw:yawW(toRock(PK2),PK2,c.eye),nomot:1});
 CLR(c,{tod:'noite',wind:lp(.4,1.2,u),dof:1.3,extra:s=>{GL3.parts([...LEAVES(GT,[0,0,4],30,1.3),...FIREFLY(GT,[0,0,4],30)])}});
 fw(AIRIN(GT,ez(t/.6)*.9,{dx:.05}));FX.vig=.5},{lit:'noite',tin:'dip',tind:.3});
// K3: a katana comeca a brilhar (close na lamina, rosto atras) -> o campo de chamas acende
shot(ps(18)-.05,(t,u)=>{const tg=T(18,'brilhar',0),kg=cl((GT-tg+.2)/2.2),tc=T(18,'Chamas',0),kf=cl((GT-tc+.25)/.9);
 const pull=ez((GT-tc+.15)/1.1),eye=ORB(PK2,lp(.1,.9,pull),lp(2.05,4.3,pull),lp(1.55,1.5,pull)),c=CAMS(eye,[PK2[0]-lp(.2,0,pull),lp(1.42,1.25,pull),PK2[2]],lp(.62,.78,pull));
 const pz={...KAMAE(GT),br:2*sn(GT*1.2),hnod:3};put('CIB',PK2[0],0,PK2[2],{pose:pz,sword:SWV(kg,pz),saya:{},m:'closedF',yaw:yawW(toRock(PK2),PK2,c.eye),nomot:1});
 FX.lite=mixLit(LIT.noite,LIT.fogo,kg);
 CLR(c,{tod:'noite',wind:1.3,pl:PLF(Math.max(kg*.5,kf),GT,PK2),rock:{burn:kf*.6,burnR:5.5},dof:lp(1.6,.6,pull),extra:s=>{GL3.parts([...FOGO.field(GT-tc,PK2,kf,{wave:cl((GT-tc+.2)/1.2),eye}),...FOGO.embers(GT,PK2,1.2+3.5*kf,40+120*kf,Math.max(kg*.6,kf),{h:3.5}),...LEAVES(GT,[0,0,4],20,1.4)]);if(pull>.6)FOGO.swirls(GT,PK2,kf*.8*cl((pull-.6)/.4),{n:5,eye})}});
 FX.gl.post.bloom=.6+.4*kg;FX.gl.post.haze=kf*.7;FX.gl.post.hazeR=[.5,.55,.6,.45];
 const h=CHS.CIB.hd;if(h)FX.gls=[[h[0],h[1]+h[2]*.4,h[2]*2.5,'255,140,50',.18*kg]];FX.vig=.55},{lit:'noite',tin:'flashO'});
// K4: ABSOLUT CINEMA (so musica): orbita revelando o campo de chamas, passa por tras dele, mergulha no rosto, olhos se abrem
shot(T(18,'Chamas',0)+.15,(t,u)=>{const t0=T(18,'Chamas',0)+.15,te=ps(19)-.05,D=te-t0;const q=GT-t0;
 const tOpen=t0+D*.55,tHold=t0+D*.74,tRaise=t0+D*.87;
 const k1=eio(q/(D*.42)),k2=eio((q-D*.4)/(D*.32)),k3=eio((q-D*.87)/(D*.13));
 const an=lp(.9,2.3,k1)+lp(0,2*Math.PI-2.15,k2)+.9*k3,R=lp(lp(4.4,6.2,k1),1.6,k2)+1.2*k3,hy=lp(lp(1.4,3.2,Math.sin(Math.PI*cl(k1+k2*.5))),1.52,k2)+.5*k3;
 const eye=ORB(PK2,an,R,hy),tg=[PK2[0],lp(1.05,1.5,k2)-.2*k3,PK2[2]],c=CAMS(eye,tg,lp(.8,.56,k2)+.22*k3,lp(0,-4,k1*(1-k2)));
 const op=cl((GT-tOpen)/.5),raise=cl((GT-tRaise)/(te-tRaise));
 const pz={...KAMAE(GT),br:2*sn(GT*1.1),lean:lp(2,-1,ez(raise)),hnod:lp(3,-2,op)},sw=raise>0?KEN.spec(KEN.mix('ver','furi',ez(raise)),pz,{glow:1,fire:1,heat:.9}):SWV(1,pz);
 put('CIB',PK2[0],0,PK2[2],{pose:pz,sword:sw,saya:{},m:op<.15?'closedF':op<.6?'focus':'fire',yaw:yawW(toRock(PK2),PK2,c.eye),nomot:1,face:op>0&&op<.6?{lid:1-op}:undefined});
 FX.lite={...LIT.fogo,ri:1.3};
 const hold=GT>tHold&&GT<tRaise?1:0;const tf=hold?tHold-t0:q;   // na pausa dramatica as chamas quase param
 CLR(c,{tod:'noite',wind:1.6,pl:PLF(1,GT,PK2),rock:{burn:.8,burnR:6},dof:lp(.5,1.4,k2),extra:s=>{GL3.parts([...FOGO.field(tf+.15+(hold?(GT-tHold)*.08:0),PK2,1,{eye,hs:1.15}),...FOGO.embers(tf,PK2,5,220,1,{h:5}),...FOGO.smoke(tf,PK2,26,.8)]);FOGO.swirls(tf,PK2,1,{n:7,eye})}});
 FX.gl.post.bloom=1;FX.gl.post.haze=.8;FX.gl.post.hazeR=[.5,.6,.7,.5];
 const h=CHS.CIB.hd;if(h){FX.gls=[[h[0],h[1]+h[2]*.3,h[2]*2.2,'255,130,40',.2+.1*op]];if(op>.6){FX.gls.push([h[0]-h[2]*.28,h[1]-h[2]*.05,h[2]*.5,'255,190,80',.35*op],[h[0]+h[2]*.28,h[1]-h[2]*.05,h[2]*.5,'255,190,80',.35*op])}}
 FX.vig=.6;FX.lbox=.45*k2;FX.nocap=1;if(hold)FX.flash=.12*Math.exp(-(GT-tHold)*8)},{lit:'fogo'});
// K5: "Voce desfere o golpe...": avanco rapido ate a pedra + golpe em camera lenta, arco de fogo seguindo a ponta da lamina
const DASH=(t0,gt=GT)=>vlp(PK2,PK,ez(cl((gt-t0)/.5)));
const PLK5=t0=>({a:t0-2,b:t0,c:t0+.61,d:t0+1.15,from:'furi',top:'furi',hit:'men',end:'kiri',shime:5});
shot(ps(19)-.05,(t,u)=>{const t0=ps(19)-.05,pl=PLK5(t0),pos=DASH(t0);const c=CAMS([pos[0]+4.6,.75,pos[2]-.6],[pos[0]-.3,1.35,pos[2]-.4],.8,-3);
 const pose={...KEN.body(GT,pl),hnod:KEN.body(GT,pl).hnod+4},sw=KEN.spec(KEN.cut(GT,pl).key,pose,{glow:1,fire:1,heat:1});
 put('CIB',pos[0],0,pos[2],{pose,sword:sw,saya:{},m:'fireS',yaw:yawW(toRock(pos),pos,c.eye),nomot:1});
 // rastro: ponta da lamina nos ultimos instantes (posicao e pose de cada instante)
 const pts=[];for(let j=16;j>=0;j--){const gt=GT-j*.022,pj=DASH(t0,gt),yw=yawW(toRock(pj),pj,c.eye),cz=Math.atan2(c.eye[0]-pj[0],c.eye[2]-pj[2]);const bj=KEN.body(gt,pl),r=KAT.hold(bj,KEN.spec(KEN.cut(gt,pl).key,bj));pts.push(tipW(r.pose,r.sw,pj,yw,cz))}
 const kfade=1-cl((GT-t0-1.2)/.5);
 CLR(c,{tod:'noite',wind:1.4,pl:PLF(kfade,GT,pos),rock:{burn:.8,burnR:6},extra:s=>{GL3.parts([...FOGO.field(GT,PK2,kfade*.9,{eye:c.eye}),...FOGO.embers(GT,pos,5,160,kfade,{h:5})]);FOGO.arc(pts,1,{w:.7});FOGO.swirls(GT,pos,kfade*.7,{n:5,eye:c.eye})}});
 FX.gl.post.bloom=1.1;FX.lite={...LIT.fogo,ri:1.3};FX.lbox=.45;FX.vig=.55},{lit:'fogo',tin:'flashO'});
// K6: a pedra treme (poeira caindo, pedrinhas pulando)
shot(ps(20)-.08,(t,u)=>{const t0=ps(20),q=cl((GT-t0+.05)/1.2);const c=CAMS([-2.4,.55,7.8],[0,1.6,0],.78);
 const pz=KEN.body(GT,PLK5(ps(19)-.05));put('CIB',PK[0],0,PK[2],{pose:pz,sword:KEN.spec('kiri',pz,{glow:.5,heat:.6}),saya:{},m:'fire',yaw:yawW(toRock(PK),PK,c.eye),nomot:1});
 CLR(c,{tod:'noite',wind:.5,pl:PLF(.35,GT),rock:{shake:.6+.5*q,burn:.8,burnR:6,crack:.04,cx:0,cy:2.6,glow:1},extra:s=>{const L=[];for(let i=0;i<40;i++){const sd=i*2.3,ph=(GT*.8+rnd(sd,1))%1;L.push(FOGO.PT((rnd(sd,2)-.5)*3,3-ph*3,(rnd(sd,3)-.2)*2+.5,.03+.03*rnd(sd,4),[.7,.62,.55],.6*(1-ph),5))}
  GL3.parts([...L,...FOGO.embers(GT,PK,4,60,.4,{h:4})])}});
 FX.shake=4+4*q;FX.lite={...LIT.fogo,ri:1};FX.lbox=.45},{lit:'fogo',tin:'wd'});
// K7: close na rachadura brilhante que se espalha; camera desce seguindo a fenda
shot(ps(21)-.08,(t,u)=>{const t0=ps(21)-.08,q=cl((GT-t0)/1.9);const ty=lp(2.75,.75,eio(q)),cp=WLD.crackPt(ty),cx=cp[0];const c=CAMS([cp[0]+.75,ty+.22,cp[2]+1.55],[cp[0],ty,cp[2]],.62,-4);
 CLR(c,{tod:'noite',wind:.3,norope:1,pl:[[cx+.5,ty,cp[2]+1,2.2,1,.5,.18,.35]],split:false,rock:{shake:.15,crack:lp(.05,1.25,ez(q)),cw:.055,cx:0,cy:2.9,glow:1.4},dof:.8,focus:1.6,extra:s=>{const L=[];for(let i=0;i<24;i++){const sd=i*3.1,ph=(GT*1.1+rnd(sd,1))%1;L.push(FOGO.PT(cx+(rnd(sd,2)-.5)*.3,ty+.6-ph*1.4,cp[2]+.08+rnd(sd,3)*.1,.012,[1,.6,.2],-(1-ph)*1.4,1,0,1,0,[0,-1,0],1))}GL3.parts(L)}});
 FX.gl.post.bloom=1.2;FX.vig=.62;FX.lbox=.45},{lit:'fogo',tin:'dip',tind:.2});
// K8: "E entao..." de costas para a pedra, guarda a katana devagar (silencio) -> clique
shot(ps(22)-.1,(t,u)=>{const t0=ps(22)-.1,tn=ps(23)-.4,q=cl((GT-t0)/(tn-t0));const c=CAMS([PK[0]+.9,1.25,PK[2]+3.3],[PK[0],1.3,PK[2]-1],.62);
 const pose={...KAMAE(GT),lean:1},r=KEN.noto(q,pose,{heat:.3*(1-q)}),done=q>=1;
 put('CIB',PK[0],0,PK[2],{pose,sword:r.spec,saya:r.saya,m:'closedF',yaw:yawW(toRock(PK)+Math.PI,PK,c.eye),nomot:1});
 CLR(c,{tod:'noite',wind:.2,pl:PLF(.15,GT),rock:{crack:1.25,cw:.06,cx:0,cy:2.9,glow:1.2,burn:.8,burnR:6},dof:1.2,extra:s=>GL3.parts(FOGO.embers(GT,PK,3,30,.4,{h:3}))});
 FX.lbox=.5;FX.vig=.6;FX.lite={...LIT.noite,rim:[255,170,90]};FX.capy=1700},{lit:'noite',tin:'dip',tind:.2});
// K9: CRAAAACK! a pedra se parte: metades se afastam, fragmentos, poeira, onda de choque, clarao
shot(ps(23)-.06,(t,u)=>{const t0=ps(23)-.03,q=GT-t0,k=ez(cl(q/1.6));const c=CAMS([-1.9+q*.25,.9,8.6-q*.4],[0,1.5,0],.86,4*Math.exp(-q*3)*sn(q*50));
 put('CIB',PK[0],0,PK[2],{pose:{...STANCE.idle(GT,1),lean:1},saya:{sheathed:1},m:'smirk',yaw:yawW(toRock(PK)+Math.PI,PK,c.eye),nomot:1});
 CLR(c,{tod:'noite',wind:1.5,pl:[[0,1.5,.8,5,1,.55,.25,2.5*Math.exp(-q*2.5)]],rock:{split:{k:k,glow:Math.exp(-q*.8),dist:.75,rot:.22},burn:.9,burnR:6,ring:2+q*14,ringA:1.6*Math.exp(-q*2)},extra:s=>{FOGO.debris(GT,t0,70,{c:[0,1.6,0],pow:1.1});GL3.parts([...FOGO.dust(GT,t0,{n:90,pow:1.2}),...FOGO.embers(GT,[0,0,0],3,120,Math.exp(-q*.7),{h:5})])}});
 FX.shake=26*Math.exp(-q*3);FX.flash=Math.exp(-q*7)*.85;FX.flcol='255,220,170';FX.gl.post.bloom=1.2;FX.lbox=.45;
 ui(UI.boom('CRAAAACK!',CX,520,150,t0,'#ffd23f',{dur:1,shake:14,rot:-7}));FX.nocap=GT<t0+.9},{lit:'noite'});
// K10: revelacao: as duas metades no chao, poeira assentando, ele de costas, calmo
shot(ps(24)-.04,(t,u)=>{const q=GT-ps(23);const k=eio(u),c=CAMS([lp(.6,1.6,k),lp(1.2,2.1,k),lp(9.2,10.6,k)],[0,1.3,0],.85);
 put('CIB',PK[0],0,PK[2],{pose:STANCE.idle(GT,1),saya:{sheathed:1},m:'calm',yaw:yawW(toRock(PK)+Math.PI,PK,c.eye),nomot:1});
 CLR(c,{tod:'noite',wind:.5,pl:[[0,1.4,.8,4,1,.5,.2,.8]],rock:{split:{k:1,glow:Math.exp(-q*.8),dist:.75,rot:.22},burn:.9,burnR:6},extra:s=>{FOGO.debris(GT,ps(23)-.03,70,{c:[0,1.6,0],pow:1.1});GL3.parts([...FOGO.dust(GT,ps(23)-.03,{n:90,pow:1.2,a:.7}),...FOGO.embers(GT,[0,0,0],4,90,.6,{h:5}),...FIREFLY(GT,[0,0,3],20)])}});
 FX.lbox=.45*(1-k);FX.vig=.5},{lit:'noite',tin:'flashO'});
// =====================================================================
//  L) FINAL: "Agora me conta: qual Respiracao voce tentaria desbloquear?"
// =====================================================================
shot(ps(25)-.06,(t,u)=>{const q=GT-ps(25);const turn=ez(q/.7);const c=CAMS([PK[0]+.15,1.45,PK[2]+3.1],[PK[0],1.32,PK[2]-.6],.66);
 const pt=cl((GT-T(25,'qual',0))/.4);
 put('CIB',PK[0],0,PK[2],{pose:{...STANCE.idle(GT,1),shf:[4,lp(4,80,pt)],sab:[10,lp(10,20,pt)],el:[14,lp(14,10,pt)]},saya:{sheathed:1},m:q>.4?'grin':'calm',yaw:yawW(lp(toRock(PK)+Math.PI*.35,toRock(PK)+Math.PI,turn),PK,c.eye),talk:GT<pe(25)?vox(GT)*1.2:0,nomot:1});
 CLR(c,{tod:'noite',wind:.4,pl:[[0,1.4,.8,4,1,.5,.2,.6]],rock:{split:{k:1,glow:.3,dist:.75,rot:.22},burn:.9,burnR:6},dof:1.4,extra:s=>{FOGO.debris(GT,ps(23)-.03,70,{c:[0,1.6,0],pow:1.1});GL3.parts([...FOGO.embers(GT,[0,0,0],4,70,.5,{h:5}),...FIREFLY(GT,[0,0,3],30)])}});
 // cartoes das respiracoes
 const opts=[['💧','ÁGUA','#3d8bff'],['🔥','CHAMAS','#ff6a1a'],['⚡','TROVÃO','#ffc61a'],['🌪','VENTO','#3fd3a0']];
 opts.forEach(([ic,nm,col],i)=>{const tt=T(25,'Respiração',0)+.12*i,a=ob(GT,tt,.35);if(a<=0)return;const x=CX+(i%2?1:-1)*235,y=1050+Math.floor(i/2)*190;ui(`<g transform="translate(${x} ${y}) scale(${R2(a,3)})"><rect x="-210" y="-72" width="420" height="144" rx="40" fill="${col}" stroke="#140a12" stroke-width="8"/>${ELEM(i,-140,0)}${TXT(nm,40,20,58,'#fff')}</g>`)});
 const cm=ob(GT,T(25,'desbloquear',0),.4);if(cm>0){ui(UI.card(CX,1470,'COMENTA AQUI!',64,'#140a12',cm,{tc:'#ffd23f'}));const by=1600+14*sn(GT*6);ui(`<g opacity="${R2(cm,2)}" transform="translate(${CX} ${R2(by)})"><path d="M0-40V30M-34 0L0 34L34 0" stroke="#140a12" stroke-width="30" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M0-40V30M-34 0L0 34L34 0" stroke="#ffd23f" stroke-width="16" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`)}FX.capy=300;FX.vig=.5},{lit:'noite',tin:'wu'});
// icones desenhados (agua, chama, raio, vento)
const ELEM=(i,x,y)=>{const g=[`<path d="M0-40C18-14 30 4 30 18A30 30 0 0 1-30 18C-30 4-18-14 0-40Z" fill="#cfe9ff" stroke="#140a12" stroke-width="6"/>`,
 `<path d="M0-44C16-20 34-8 30 16A30 30 0 0 1-30 16C-34-4-18-10-10-24C-6-12 0-8 4-6C8-20 4-32 0-44Z" fill="#ffe08a" stroke="#140a12" stroke-width="6"/>`,
 `<path d="M8-46L-22 6H0L-10 46L24-10H2Z" fill="#fff4a8" stroke="#140a12" stroke-width="6" stroke-linejoin="round"/>`,
 `<path d="M-34-16H18A12 12 0 1 0 6-28M-34 2H30A14 14 0 1 1 16 16M-24 20H4" fill="none" stroke="#e8fff6" stroke-width="9" stroke-linecap="round"/>`][i];return`<g transform="translate(${x} ${y})">${g}</g>`};
