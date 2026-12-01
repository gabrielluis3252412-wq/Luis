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
// golpe de cima para baixo: arco da mao + rotacao da lamina (k 0..1)
const SLASH=(k,ex={})=>k<.5?swl('jodan','mid',ez(k*2)*.999,ex):swl('mid','low',eo((k-.5)*2),ex);
// ponta da lamina no mundo (para o arco de fogo): pose resolvida -> coordenadas
const tipW=(pose,sw,pos,yawDeg,camAz)=>{const J=RIG.solve(RIG.fillP(pose)),W0=J.WR,D=sw.D;const tip=vadd(W0,vsc(D,186)),y=(yawDeg*Math.PI/180)+camAz;const c=Math.cos(y),s=Math.sin(y);
 return[pos[0]+(tip[0]*c+tip[2]*s)*.0042,tip[1]*.0042,pos[2]+(tip[2]*c-tip[0]*s)*.0042]};
