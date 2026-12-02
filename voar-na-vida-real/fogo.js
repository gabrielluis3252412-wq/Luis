// =====================================================================
//  FOGO E IMPACTO: campo de chamas em volta do personagem (linguas de chama em aneis que giram),
//  espirais de chama (fitas estilizadas, inspiradas nas ondas/chamas das gravuras ukiyo-e), brasas,
//  fumaca, ar quente; arco de fogo do golpe; fragmentos, poeira e onda de choque da pedra.
//  Tudo deterministico (funcao do tempo): sai igual em qualquer processo de render.
// =====================================================================
const FOGO=(()=>{
const R=(i,a)=>rnd(i,a);
// part(x,y,z,tam,cor[3],alfa(<0 aditivo),tipo,rot,aspecto,semente,vel[3],estica)
const PT=(x,y,z,s,c,a,ty,rot=0,asp=1,sd=0,v=[0,0,0],st=0)=>[x,y,z,s,c[0],c[1],c[2],a,ty,rot,asp,sd,v[0],v[1],v[2],st];
// ---------- campo de chamas: k = intensidade 0..1, C = centro, om = giro (rad/s) ----------
function field(t,C,k,o={}){const L=[];if(k<=0)return L;const E=o.eye;const om=o.om??.55,nR=o.rings||[[2.1,46,.9],[3.1,64,1.25],[4.3,80,1.55],[5.6,70,1.2]];
 nR.forEach(([r0,n,hm],ri)=>{for(let i=0;i<n;i++){const sd=ri*131+i;const life=.7+.7*R(sd,1.3),ph=(((t/life+R(sd,2.1))%1)+1)%1,cyc=Math.floor(t/life+R(sd,2.1));
  const an=i/n*Math.PI*2+R(sd+cyc,3.7)*.12+t*om*(ri%2?1:.8),r=r0+(R(sd+cyc,4.9)-.5)*.6;
  // a chama cresce do chao em ondas (a frente da onda percorre o anel quando o campo acende)
  const wave=o.wave!=null?cl((o.wave*Math.PI*2-((an-t*om)%(Math.PI*2)+Math.PI*2)%(Math.PI*2))/1.2+1):1;
  const x=C[0]+Math.cos(an)*r,z=C[2]+Math.sin(an)*r,lean=(o.lean||0)+.25*sn(t*2+sd);
  // chamas entre a camera e o personagem ficam mais baixas (nao cobrem o rosto)
  let fr=1;if(E){const a=norm([E[0]-C[0],0,E[2]-C[2]]),b=[Math.cos(an),0,Math.sin(an)];fr=lp(1,o.front??.42,smoothstep(.2,.85,a[0]*b[0]+a[2]*b[2]))}
  const h=(.45+.75*R(sd+cyc,6.1))*hm*k*Math.sin(Math.PI*ph)**.6*wave*(o.hs||1)*fr;if(h<.04)continue;
  L.push(PT(x,0,z,h,[1,1,1],(o.a||.3)*(.6+.4*k),4,0,.34+.2*R(sd,7.3),R(sd+cyc,8.8)+t*.35,[-sn(an)*lean*.6+Math.cos(an)*.15,0,Math.cos(an)*lean*.6+Math.sin(an)*.15]))}});
 return L}
// espirais de chama: tracos curtos que sobem girando em volta do personagem (pontas afinadas, bordas recortadas)
function swirls(t,C,k,o={}){if(k<=0)return;const n=o.n||8;for(let j=0;j<n;j++){const sd=j*1.37+(o.seed||0);const per=(1.4+.9*R(sd,1))/(o.sp||1),ph=(t/per+R(sd,2))%1;
  const len=.3+.2*R(sd,3),u0=ph*(1+len)-len,turns=1.05+.45*R(sd,4),base=R(sd,5)*Math.PI*2+t*(o.om||1.15)*(R(sd,6)<.5?1:1.3);
  const rA=(o.r0||1.95)*(.82+.32*R(sd,7)),rB=(o.r1||.75)*(.8+.4*R(sd,8));const pts=[];
  for(let s=0;s<=26;s++){const u=u0+len*s/26;if(u<0||u>1)continue;const an=base+u*Math.PI*2*turns,r=lp(rA,rB,u)+.08*sn(u*11+t*4+j),y=(o.y0||.1)+u*(o.hh||3.2);pts.push([C[0]+Math.cos(an)*r,y,C[2]+Math.sin(an)*r])}
  if(pts.length<3)continue;let fade=Math.min(1,k*1.4)*(1-.55*Math.max(0,u0));
  // traco entre a camera e o personagem: mais fino e transparente (nao esconde o rosto)
  if(o.eye){const md=pts[pts.length>>1],a=[o.eye[0]-C[0],o.eye[2]-C[2]],b=[md[0]-C[0],md[2]-C[2]];if(a[0]*b[0]+a[1]*b[1]>0&&md[1]>.9)fade*=.35}
  GL3.ribbon(pts,{mode:1,w:q=>(o.w||.24)*k*Math.sin(Math.PI*q)**.75*(1-.45*Math.max(0,u0)),a:q=>fade*(o.a||.95),col:[1,.5,.1]})}}
const smoothstep=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)};
// brasas subindo com turbulencia (aditivas, esticadas na direcao do movimento)
function embers(t,C,R0,n,k,o={}){const L=[];if(k<=0)return L;for(let i=0;i<n;i++){const sd=i*7.31+(o.seed||0);const life=1.6+1.8*R(sd,1.1),ph=(t/life+R(sd,2.2))%1,cyc=Math.floor(t/life+R(sd,2.2));
  const an=R(sd+cyc,3.3)*Math.PI*2,r=Math.sqrt(R(sd+cyc,4.4))*R0,h=ph*(o.h||4.5);const sw=.35*sn(t*1.7+sd)+.25*sn(t*3.1+sd*2);
  const x=C[0]+Math.cos(an+ph*1.5*(o.spin||1))*r+sw*ph,z=C[2]+Math.sin(an+ph*1.5*(o.spin||1))*r+.2*sn(t*2.3+sd),y=(o.y0||.1)+h;
  const al=k*Math.sin(Math.PI*ph)*(.6+.4*sn(t*9+sd));const c=R(sd,5.5)<.3?[1,.85,.4]:[1,.45+.2*R(sd,6.6),.12];
  L.push(PT(x,y,z,(o.s||.035)*(.6+.8*R(sd,7.7)),c,-al*1.4,1,0,1,0,[sw*.3,1,0],1.8))}return L}
// fumaca escura acima das chamas (alfa)
function smoke(t,C,n,k,o={}){const L=[];if(k<=0)return L;for(let i=0;i<n;i++){const sd=i*3.7+11;const life=3+2*R(sd,1),ph=(t/life+R(sd,2))%1,cyc=Math.floor(t/life+R(sd,2));const an=R(sd+cyc,3)*6.283,r=(o.r||3.5)*(.6+.5*R(sd+cyc,4));
  L.push(PT(C[0]+Math.cos(an)*r,(o.y0||1.5)+ph*(o.h||5),C[2]+Math.sin(an)*r,(.8+1.6*ph)*(o.s||1),o.col||[.12,.08,.1],.35*k*Math.sin(Math.PI*ph),2,R(sd,5)*6,1,R(sd,6)))}return L}
// arco de fogo do golpe: pontos da ponta da lamina no tempo (calculados por quem chama) -> fita grossa
function arc(pts,k,o={}){if(pts.length<2||k<=0)return;GL3.ribbon(pts,{mode:1,w:u=>(o.w||.55)*k*Math.sin(Math.PI*Math.min(1,u*1.05))**.7,a:u=>k*Math.min(1,u*3),col:[1,.5,.1]});
 GL3.ribbon(pts,{mode:2,w:u=>(o.w||.55)*.45*k,a:u=>k*u,col:[1,.75,.35]})}
// ---------- fragmentos da pedra: balistica com quique no chao ----------
const chunkMesh=()=>MESH.displace(MESH.icos(1),(x,y,z)=>{const r=1+.35*(MESH.fbm3(x*2.5,y*2.5,z*2.5,2)-.5);return[x*r,y*r*.8,z*r]});
let CHK=null;
function debris(t,t0,n,o={}){if(!CHK){CHK=GL3.mesh(chunkMesh());}const inst=[];const dt=t-t0;if(dt<0)return;const ctr=o.c||[0,1.6,0],N=o.n||norm([.97,.12,.2]);
 for(let i=0;i<n;i++){const sd=i*5.17+(o.seed||0);// nascem ao longo da linha do corte, voam para os lados (perpendicular ao corte) e para cima
  const along=(R(sd,1)-.5)*2.6,side=R(sd,2)<.5?-1:1;const p0=[ctr[0]+N[2]*along*.2,ctr[1]+along*.9,ctr[2]-N[0]*along*.2];
  const sp=(2+4*R(sd,3))*(o.pow||1);const v=[N[0]*side*sp+(R(sd,4)-.5)*2,1.5+3.5*R(sd,5),N[2]*side*sp+(R(sd,6)-.5)*3];
  // quique: tempo ate o chao, depois amortece
  let x=p0[0],y=p0[1],z=p0[2],vx=v[0],vy=v[1],vz=v[2],tt=dt,rest=.32;const sz=.05+.16*R(sd,7)**2;
  for(let b=0;b<4&&tt>0;b++){const tg=(vy+Math.sqrt(Math.max(0,vy*vy+2*9.8*(y-sz))))/9.8;if(tt<tg){x+=vx*tt;z+=vz*tt;y+=vy*tt-4.9*tt*tt;tt=0;break}x+=vx*tg;z+=vz*tg;y=sz;vy=-(vy-9.8*tg)*rest;vx*=.55;vz*=.55;tt-=tg}
  if(tt>0){x+=vx*Math.min(tt,.3)*.5;z+=vz*Math.min(tt,.3)*.5;y=sz}
  const rot=[dt*(200+300*R(sd,8))*(R(sd,9)-.5),dt*(150+250*R(sd,10)),0];inst.push({M:MESH.TRS([x,y,z],rot,[sz*(1+.5*R(sd,11)),sz,sz*(1+.4*R(sd,12))]),c:[.95,.93,.9,0]})}
 GL3.setInst(CHK,inst);GL3.draw(CHK,{mode:2,base:[.9,.9,.92],out:2.2,mat2:[0,0,0,0],rimK:.3})}
// poeira do impacto: nuvem que se espalha rente ao chao + coluna
function dust(t,t0,o={}){const L=[];const dt=t-t0;if(dt<0)return L;const C=o.c||[0,0,0],n=o.n||80,k=Math.exp(-dt*.35)*(o.k||1);
 for(let i=0;i<n;i++){const sd=i*2.91+3;const an=R(sd,1)*6.283,sp=(1.4+2.2*R(sd,2))*(o.pow||1),r=(o.r0||1.6)+sp*(1-Math.exp(-dt*1.6))/1.6,h=.2+R(sd,3)*1.1*(1-Math.exp(-dt*1.2));
  const c=o.col||[.62,.55,.48];L.push(PT(C[0]+Math.cos(an)*r,h,C[2]+Math.sin(an)*r,(.35+.7*R(sd,4))*(1+dt*.6),c,.32*k*(o.a||1)*cl(dt*6),2,R(sd,5)*6,1,R(sd,6)))}return L}
return{field,swirls,embers,smoke,arc,debris,dust,PT}})();
