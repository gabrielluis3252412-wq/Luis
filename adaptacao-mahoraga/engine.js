// =====================================================================
//  engine.js — monta cada quadro: cenario 3D (camera real) + personagens 2D articulados + roda 3D
//  + efeitos. Coordenadas da cena em 1080x1920; o quadro sai em 2160x3840 (deviceScaleFactor 2).
//  Camadas (de tras para frente): G3A cenario | SVA sombras e personagens | WH roda 3D |
//  SVB personagens na frente do protagonista | G3B objetos do cenario na frente | OV brilhos | FXS efeitos | UI
// =====================================================================
const W=1080,H=1920,$=id=>document.getElementById(id);
let GT=0,CSH=null,CAM=null,FX={},CHL=[],VPm=I4(),CAMR=[1,0,0],CAMF=[0,0,-1];
const OFF=0,PH=PHR.map(p=>p[0]),PT=PHR.map(p=>[p[1],p[2]]);
const ps=i=>PT[i-1][0]+OFF,pe=i=>PT[i-1][1]+OFF;
const nrm=x=>x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'');
// tempo de uma palavra da frase i (f = fracao dentro da palavra); k = qual ocorrencia
const wt=(i,w,f=.5,k=0)=>{const q=nrm(w);const L=PWD[i-1]||[];const xs=L.filter(z=>nrm(z[0]).startsWith(q));const x=xs[Math.min(k,xs.length-1)];if(x)return x[1]+(x[2]-x[1])*f+OFF;console.warn('palavra nao achada',i,w);return ps(i)};
const TOTAL=Math.round((pe(PH.length)+3.2)*60)/60;window.TOTAL=TOTAL;window.PHRASES=PH.map((t,i)=>[t,ps(i+1),pe(i+1)]);
const vox=t=>ENV[Math.floor((t-OFF)*24)]||0;
const rnd=(i,a)=>Math.abs(Math.sin(i*a+a)*43758.5453)%1;
const ob=(t,t0,d=.3)=>{const x=(t-t0)/d;if(x<=0)return 0;if(x>=1)return 1;const c=1.7,y=x-1;return 1+(c+1)*y*y*y+c*y*y};
const pop=(t,b)=>{const d=t-b;return d<0?0:1+.3*Math.exp(-d*7)*cs(d*28)};
const ez2=(t,a,b)=>ez((t-a)/(b-a));
const sh1=(t,tm,dk=6)=>{let m=0;tm.forEach(b=>{const d=t-b;if(d>=0)m=Math.max(m,Math.exp(-d*dk))});return m};
// ---------- camera ----------
// keyframes: [t, [ex,ey,ez], [tx,ty,tz], fov(graus), roll(graus)?] — interpolacao suave; 'c' = corte seco
const camK=(t,K,ease=ez)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];if(!b||t<a[0])return{eye:a[1],tg:a[2],fov:a[3],roll:a[4]||0};
 const w=ease((t-a[0])/(b[0]-a[0]));return{eye:a[1].map((v,j)=>lp(v,b[1][j],w)),tg:a[2].map((v,j)=>lp(v,b[2][j],w)),fov:lp(a[3],b[3],w),roll:lp(a[4]||0,b[4]||0,w)}};
const cam=(eye,tg,fov=40,roll=0)=>{CAM={eye,tg,fov,roll}};
// tremor de camera mao-livre (bem leve) somado ao alvo
const hand=(t,k=1)=>[.012*k*sn(t*1.3)+.006*k*sn(t*3.1),.01*k*sn(t*1.7+1)+.005*k*sn(t*2.9),0];
// projecao (depois que CAM foi definido no plano)
const pj=(x,y,z)=>pjV(VPm,x,y,z);
// ---------- personagens ----------
// C(chave, {x,y,z, face:[fx,fz] direcao no mundo | ang graus | yaw direto, pose, ex (rosto), outfit, op, ghost, clipY, nosh})
const C=(key,o)=>{CHL.push({key,...o})};
const yawOf=(p,dir)=>{const v=norm([CAM.eye[0]-p[0],0,CAM.eye[2]-p[2]]);const r=norm([CAMR[0],0,CAMR[2]]);return Math.atan2(dir[0]*r[0]+dir[1]*r[2],dir[0]*v[0]+dir[1]*v[2])/D2R};
const HM=1.62/396; // metros por unidade do personagem
function placeChars(){const out=[];for(const c of CHL){const d=CD[c.key];const y=c.y||0;const p=pj(c.x,y,c.z);if(p[2]<=.05)continue;
  const ku=(c.sc||1)*(d.h||1)*HM*960/(Math.tan(CAM.fov*D2R/2)*p[2]);let yaw=c.yaw;if(yaw==null){const dir=c.dir||[Math.sin((c.ang||0)*D2R),Math.cos((c.ang||0)*D2R)];yaw=yawOf([c.x,y,c.z],dir)}
  out.push({...c,p,ku,yaw:yaw+(c.dyaw||0)})}return out}
// silhueta aproximada do personagem desenhado por ultimo (RIGOUT): capsulas de pernas, pes, bracos, tronco e cabeca, em tela.
// Cada vertice leva a profundidade REAL da junta (posicao 3D do esqueleto no mundo), nao a do pe: com a camera alta olhando
// para baixo, as maos em cima da carteira continuam na frente dela. Puxado 5 cm para a camera (contato mao/mesa).
const silOf=(c,bu)=>{const Q=RIGOUT.Q,hd=RIGOUT.head,k=c.ku,s=(c.sc||1)*(CD[c.key].h||1)*HM,y0=c.y||0;
 const v=norm([CAM.eye[0]-c.x,0,CAM.eye[2]-c.z]),r=norm([CAMR[0],0,CAMR[2]]);
 const W=q=>pj(c.x+(r[0]*q[0]+v[0]*q[2])*s,y0-q[1]*s,c.z+(r[2]*q[0]+v[2]*q[2])*s)[2]-.05,P=q=>[c.p[0]+q[0]*k,c.p[1]+q[1]*k],out=[];
 const cap=(qa,qb,ra,rb)=>{const a=P(qa),b=P(qb),wa=W(qa),wb=W(qb);ra=(ra+4)*k;rb=(rb+4)*k;const th=Math.atan2(b[1]-a[1],b[0]-a[0]),pts=[];
  for(let i=0;i<=8;i++){const t=th-Math.PI/2+i/8*Math.PI;pts.push([b[0]+Math.cos(t)*rb,b[1]+Math.sin(t)*rb,wb])}
  for(let i=0;i<=8;i++){const t=th+Math.PI/2+i/8*Math.PI;pts.push([a[0]+Math.cos(t)*ra,a[1]+Math.sin(t)*ra,wa])}out.push(pts)};
 ['L','R'].forEach(s=>{cap(Q['H'+s],Q['K'+s],17.5*bu,13.5*bu);cap(Q['K'+s],Q['A'+s],13.5*bu,10.5*bu);cap(Q['A'+s],Q['T'+s],11,11);cap(Q['S'+s],Q['E'+s],14.5*bu,13*bu);cap(Q['E'+s],Q['W'+s],11*bu,14*bu)});
 cap(Q.P,Q.N,34*bu,52*bu);cap(Q.N,[hd[0],hd[1],Q.HD[2]],11,hd[2]*1.3);return out};
// cabeca do protagonista na tela (para efeitos presos a ela), calculada da pose atual
const HEADP=()=>{const c=CHL.find(c=>c.hero&&!c.ghost);if(!c)return null;const d=CD[c.key],p=pj(c.x,c.y||0,c.z);if(p[2]<=.05)return null;const ku=(c.sc||1)*(d.h||1)*HM*960/(Math.tan(CAM.fov*D2R/2)*p[2]);
 let yaw=c.yaw;if(yaw==null){const dir=c.dir||[Math.sin((c.ang||0)*D2R),Math.cos((c.ang||0)*D2R)];yaw=yawOf([c.x,c.y||0,c.z],dir)}yaw=(yaw+(c.dyaw||0))*D2R;const J=solve(fillP(c.pose||{})),h=J.HD;
 return[p[0]+(h[0]*cs(yaw)+h[2]*sn(yaw))*ku,p[1]-h[1]*ku,SK.head*ku]};
// sombra no chao (elipse projetada) — circulo de raio r (m) em volta do pe
const shadowSVG=(x,y,z,r,a=.4,sx=1)=>{const P=[[r*sx,0],[-r*sx,0],[0,r],[0,-r]].map(([dx,dz])=>pj(x+dx,y+.005,z+dz));const cx=(P[0][0]+P[1][0])/2,cy=(P[2][1]+P[3][1])/2,rx=Math.abs(P[0][0]-P[1][0])/2,ry=Math.abs(P[2][1]-P[3][1])/2;
 return`<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(Math.max(1,ry))}" fill="url(#shd)" opacity="${a.toFixed(2)}"/>`};
// ---------- luz dos personagens por cenario ----------
const LITS={sala:{amb:[1,.98,.95],rim:'#fff1d6',ri:.55,ld:[-.75,-.6]},est:{amb:[.92,.9,1.02],rim:'#dfe6ff',ri:.7,ld:[.3,-.9]},
 rin:{amb:[.95,.9,.95],rim:'#ffffff',ri:.85,ld:[0,-1]},mente:{amb:[1.02,.92,.8],rim:'#ffcf6a',ri:.9,ld:[0,-1]}};
// ---------- 3D ----------
let GA=null,GB=null,G3S=window.G3S||.75;
const setRes=k=>{for(const id of ['G3A','G3B']){const cv=$(id);const w=Math.round(W*RS*k),h=Math.round(H*RS*k);if(cv.width!=w){cv.width=w;cv.height=h}}};
// objetos na frente dos personagens: grupos (prefixos) mais perto da camera do que o ponto ref
const CEN=new Map();const ctr=o=>{let c=CEN.get(o);if(!c){const p=o.g.p;let a=[1e9,1e9,1e9],b=[-1e9,-1e9,-1e9];for(let i=0;i<p.length;i+=3)for(let j=0;j<3;j++){a[j]=Math.min(a[j],p[i+j]);b[j]=Math.max(b[j],p[i+j])}c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2].map((v,j)=>v+o.m[12+j]);CEN.set(o,c)}return c};
const fgNear=(pre,ref,marg=0)=>o=>pre.some(p=>o.grp.startsWith(p))&&Math.hypot(...sub(ctr(o),CAM.eye))<Math.hypot(...sub(ref,CAM.eye))-marg;
// ---------- planos ----------
const SH=[];const shot=(set,t0,f,o={})=>SH.push({set,t0,f,...o});
const finalize=()=>{SH.forEach((s,i)=>{s.t1=i<SH.length-1?SH[i+1].t0:TOTAL+1})};
// ---------- texto em superficie 3D (folha da prova, placar...) ----------
// mapeia um retangulo local (0..w, 0..h) para o paralelogramo P0 (canto sup. esq.), P1 (sup. dir.), P3 (inf. esq.) projetados
const onPlane=(P0,P1,P3,w,h,inner)=>{const a=pj(...P0),b=pj(...P1),c=pj(...P3);if(a[2]<=.05||b[2]<=.05||c[2]<=.05)return'';return`<g transform="matrix(${((b[0]-a[0])/w).toFixed(5)} ${((b[1]-a[1])/w).toFixed(5)} ${((c[0]-a[0])/h).toFixed(5)} ${((c[1]-a[1])/h).toFixed(5)} ${f1(a[0])} ${f1(a[1])})">${inner}</g>`};
const TX=(s,x,y,sz,c,o={})=>`<text x="${f1(x)}" y="${f1(y)}" font-size="${f1(sz)}" text-anchor="${o.a||'middle'}" fill="${c}" font-family="${o.ff||'Poppins,sans-serif'}" font-weight="${o.fw||900}" ${o.st?`stroke="${o.st}" stroke-width="${f1(sz*(o.sw||.14))}" paint-order="stroke" stroke-linejoin="round"`:''} opacity="${o.op??1}" ${o.tr?`transform="${o.tr}"`:''}>${s}</text>`;
// ---------- efeitos 2D (coordenadas de tela) ----------
const fxs=s=>{FX.fxs=(FX.fxs||'')+s},ui=s=>{FX.ui=(FX.ui||'')+s},fxb=s=>{FX.fxb=(FX.fxb||'')+s};
const glow=(x,y,r,col,a)=>{(FX.gl=FX.gl||[]).push([x,y,r,col,a])};
const GOLD='#ffc23a',GOLD2='#fff0b0';
// linhas de velocidade (estilo anime): radiais em volta de (cx,cy) ou horizontais (dir)
const SPEEDL=(t,a,o={})=>{if(a<=.01)return'';let s='';const n=o.n||34;for(let i=0;i<n;i++){const ph=(t*(o.sp||2.2)+rnd(i,3.1))%1;
 if(o.dir){const y=rnd(i,7.7)*H,L=200+500*rnd(i,2.3),x=((1-ph)*(W+L*2)-L)*(o.dir>0?1:-1)+(o.dir>0?0:W);s+=`<line x1="${f1(x)}" y1="${f1(y)}" x2="${f1(x+L*o.dir)}" y2="${f1(y)}" stroke="${o.col||'#fff'}" stroke-width="${f1(2+5*rnd(i,5.5))}" stroke-linecap="round" opacity="${(a*.55*Math.sin(ph*3.14)).toFixed(2)}"/>`}
 else{const an=rnd(i,12.9)*6.283,r1=(o.r0||380)+ph*700,L=180+260*rnd(i,4.4),cx=o.cx??540,cy=o.cy??900;s+=`<line x1="${f1(cx+cs(an)*r1)}" y1="${f1(cy+sn(an)*r1)}" x2="${f1(cx+cs(an)*(r1+L))}" y2="${f1(cy+sn(an)*(r1+L))}" stroke="${o.col||'#fff'}" stroke-width="${f1(3+7*rnd(i,5.5))}" stroke-linecap="round" opacity="${(a*.6*Math.sin(ph*3.14)).toFixed(2)}"/>`}}return s};
// anel de choque (elipse) a partir do tempo t0
const SHOCK=(x,y,t0,R,col=GOLD,life=.7,ry=.42,w=14)=>{const d=GT-t0;if(d<0||d>life)return'';const k=d/life,e=1-(1-k)*(1-k);return`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(R*(.25+e))}" ry="${f1(R*(.25+e)*ry)}" fill="none" stroke="${col}" stroke-width="${f1(w*(1-k)+1)}" opacity="${(1-k).toFixed(2)}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(R*(.2+e*.8))}" ry="${f1(R*(.2+e*.8)*ry)}" fill="none" stroke="#fff" stroke-width="${f1(w*.35*(1-k))}" opacity="${(.8*(1-k)).toFixed(2)}"/>`};
const STARB=(x,y,t0,s,col=GOLD,life=.3)=>{const d=GT-t0;if(d<0||d>life)return'';const k=d/life,R=s*(70+130*Math.sqrt(k));let p='',q='';for(let i=0;i<16;i++){const a=i/16*6.283+t0*3,r=i%2?R*.42:R*(.8+.45*rnd(i,t0+1));p+=(i?'L':'M')+f1(x+cs(a)*r)+' '+f1(y+sn(a)*r);q+=(i?'L':'M')+f1(x+cs(a)*r*.5)+' '+f1(y+sn(a)*r*.5)}
 return`<path d="${p}Z" fill="#fff" stroke="${INK}" stroke-width="${f1(6*s)}" stroke-linejoin="round" opacity="${(1-k*k).toFixed(2)}"/><path d="${q}Z" fill="${col}" opacity="${(1-k).toFixed(2)}"/>`};
const SPARKS=(x,y,t0,s,col=GOLD,n=14)=>{const d=GT-t0;if(d<0||d>.6)return'';const k=d/.6;let o='';for(let i=0;i<n;i++){const a=rnd(i,t0+2)*6.283,v=s*(300+500*rnd(i,t0+5)),px=x+cs(a)*v*d,py=y+sn(a)*v*d+600*d*d;o+=`<line x1="${f1(px)}" y1="${f1(py)}" x2="${f1(px-cs(a)*36*s)}" y2="${f1(py-sn(a)*36*s)}" stroke="${col}" stroke-width="${f1(5*s*(1-k))}" stroke-linecap="round"/>`}return o};
const SMEAR=(a,b,w,col='#fff',op=.6)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;return`<path d="M${f1(a[0]+nx*w*.2)} ${f1(a[1]+ny*w*.2)}L${f1(b[0]+nx*w)} ${f1(b[1]+ny*w)}L${f1(b[0]+dx/L*w*.5)} ${f1(b[1]+dy/L*w*.5)}L${f1(b[0]-nx*w)} ${f1(b[1]-ny*w)}L${f1(a[0]-nx*w*.2)} ${f1(a[1]-ny*w*.2)}Z" fill="${col}" opacity="${op}"/>`};
const SWEATD=(x,y,s=1,a=1)=>`<path transform="translate(${f1(x)} ${f1(y)}) scale(${s})" d="M0-20Q14 4 0 14Q-14 4 0-20Z" fill="#9ad6ff" stroke="${INK}" stroke-width="3" opacity="${a}"/>`;
// ---------- quadro ----------
let LAST={};
window.F=async gt=>{GT=gt;const sh=SH.find(s=>gt>=s.t0&&gt<s.t1)||SH[SH.length-1];CSH=sh;const t=gt-sh.t0,u=cl(t/(sh.t1-sh.t0));
 const S=SETS[sh.set],asp=W/H;
 // 2 passadas: a 1a so descobre a camera; a 2a roda o plano com a projecao certa (pj) deste quadro
 for(let pass=0;pass<2;pass++){FX={};CHL=[];window.CLK=8.2;sh.f(t,u);VPm=mul(persp(CAM.fov*D2R,asp,S.near,S.far),lookR(CAM.eye,CAM.tg,CAM.roll*D2R));CAMR=[VPm[0],VPm[4],VPm[8]]}
 const cm=CAM;
 // resolucao do cenario (menor = desfoque de profundidade de campo)
 const k3=FX.res||sh.res||G3S;setRes(k3);
 if(!GA){GA=mkGL($('G3A'));GB=mkGL($('G3B'),true,true)}
 const fg=FX.fg||sh.fg||null,o3={T:gt,crowd:FX.crowd??sh.crowd??.3,fg,beam:FX.beam,L:FX.L,ka:FX.ka,kb:FX.kb,sunc:FX.sunc,fogd:FX.fogd,skip:FX.skip||sh.skip};
 drawSet(GA,S,sh.set,VPm,cm.eye,o3);
 if(sh.set=='rin'&&FX.beams==null&&!sh.nobeam)FX.beams=RING.lamps.map(([x,y,z])=>[[x,y,z],[x*.12,RING.P,z*.12],.25,1.9,'255,240,215',.07*(FX.beam??1)]);
 if(sh.set=='sala'&&FX.beams==null)FX.beams=[-2.5,.2,2.9].map(z=>[[-4.6,2.3,z],[-1.2,0,z+.9],.8,1.0,'255,225,160',.07]);
 if(sh.set=='rin'||sh.set=='est'){const lm=sh.set=='rin'?RING.lamps:[[-72,45,-66],[72,45,-66],[-72,45,66],[72,45,66]];lm.forEach(([x,y,z])=>{const p=pj(x,y,z);if(p[2]>0&&p[0]>-200&&p[0]<1280&&p[1]>-200&&p[1]<2100)glow(p[0],p[1],(sh.set=='rin'?2.2:60)*960/Math.tan(CAM.fov*D2R/2)/p[2],'255,245,220',.45)})}
 // personagens
 setLite({...LITS[sh.set],...(FX.lite||{})});
 const L=placeChars().sort((a,b)=>b.p[2]-a.p[2]);let hero=L.find(c=>c.hero&&!c.ghost),back='',front='',shd='',clips='',armsTop='';
 const heroZ=hero?hero.p[2]:-1;let headS=null;const occ=[];
 L.forEach((c,i)=>{if(c.op!=null&&c.op<=0.01)return;
  if(!c.nosh&&!c.ghost)shd+=shadowSVG(c.x,c.sy0??(c.y||0),c.z,(c.shr||.42)*(CD[c.key].build||1),(c.sha||.45)*(c.op??1));
  if(c.ghost)setLite({...LITS[sh.set],...(FX.lite||{}),tint:c.ghost,tk:.75,ri:0});
  const svg=charSVG(c.key,{pose:c.pose,yaw:c.yaw,face:c.ex,outfit:c.outfit,hold:c.hold,hat:c.hat});
  // silhueta de cada personagem para as oclusoes (camada B). "act": a camera esta atras da pessoa e ela aceita oclusao (c.occ)
  if(!c.ghost&&(c.op??1)>.99&&!c.rot&&!c.flipY){const a=(c.ang||0)*D2R,act=!!c.occ&&(cm.eye[0]-c.x)*sn(a)+(cm.eye[2]-c.z)*cs(a)<-.3;occ.push({act,g:c.occ||[],sil:silOf(c,CD[c.key].build||1)})}
  if(c.ghost)setLite({...LITS[sh.set],...(FX.lite||{})});
  let tr=`translate(${f1(c.p[0])} ${f1(c.p[1])}) scale(${c.ku.toFixed(4)}${c.flipY?' -1':''})`;if(c.rot)tr+=` rotate(${f1(c.rot)} 0 ${f1(-(c.rotY??200))})`;
  if(c.hero&&!c.ghost){const h=RIGOUT.head;const a=(c.rot||0)*D2R;headS=[c.p[0]+(h[0]*cs(a)-(h[1]+(c.rotY??200))*sn(a))*c.ku,c.p[1]+((h[0]*sn(a)+(h[1]+(c.rotY??200))*cs(a))-(c.rotY??200))*c.ku,h[2]*c.ku]}
  let g=`<g transform="${tr}" opacity="${(c.op??1).toFixed(3)}">${svg}</g>`;
  if(c.clipY!=null){clips+=`<clipPath id="cp${i}"><rect x="-2000" y="-4000" width="6000" height="${f1(4000+c.clipY)}"/></clipPath>`;g=`<g clip-path="url(#cp${i})">${g}</g>`}
  if(c.armsTop)armsTop+=`<g transform="${tr}" opacity="${(c.op??1).toFixed(3)}">${charSVG(c.key,{pose:c.pose,yaw:c.yaw,face:c.ex,outfit:c.outfit,hold:c.hold,only:'arms'})}</g>`;
  if(hero&&c.p[2]<heroZ-.05&&!c.back)front+=g;else back+=g});
 // cenario na frente dos personagens (camada B): objetos fg do plano + oclusores de cada personagem
 if(fg||occ.some(q=>q.act)){$('G3B').style.display='';drawSet(GB,S,sh.set,VPm,cm.eye,{...o3,lay:'B',occ})}else $('G3B').style.display='none';
 $('SVA').innerHTML=`<defs><radialGradient id="shd"><stop offset="0" stop-color="#05020a" stop-opacity=".85"/><stop offset=".6" stop-color="#05020a" stop-opacity=".45"/><stop offset="1" stop-color="#05020a" stop-opacity="0"/></radialGradient>${clips}</defs>`+(FX.fxb||'')+shd+back;
 $('SVB').innerHTML=`<defs>${clips}</defs>`+front;
 // roda
 window.HEADS=headS;const wh=FX.wheel;let WO=null;
 if(wh&&(headS||wh.cx!=null)){const R=wh.R??headS[2]*1.95,cx=wh.cx??headS[0],cy=wh.cy??(headS[1]-headS[2]*(wh.up??2.05));const pitch=Math.atan2(cm.eye[1]-cm.tg[1],Math.hypot(cm.eye[0]-cm.tg[0],cm.eye[2]-cm.tg[2]))/D2R;
  WO={cx,cy:cy+(wh.bob??1)*sn(gt*2.2)*R*.04,R,ang:wh.ang||0,tilt:wh.tilt??Math.max(8,Math.min(75,26+pitch*.8)),lit:wh.lit||0,glow:wh.glow||0,op:wh.op??1,T:gt,lean:(wh.lean||0)+2*sn(gt*1.3),roll:wh.roll||0};
  if(wh.clk)for(const ck of wh.clk){const dd=gt-ck;if(dd>=0&&dd<.9&&WO.op>.3){const ry=Math.max(.18,Math.sin(WO.tilt*D2R));fxs(SHOCK(cx,WO.cy,ck,R*2.6,'#ffd36a',.8,ry,16)+SHOCK(cx,WO.cy,ck+.08,R*1.7,'#fff3c4',.6,ry,8)+SPARKS(cx,WO.cy,ck,R/110,'#ffd36a',18));FX.shake=Math.max(FX.shake||0,(wh.shk??12)*Math.exp(-dd*8))}}
  FX.WO=WO;const gw=WO.glow,a=WO.op;glow(cx,WO.cy,R*(1.7+.9*gw),'255,170,50',(.1+.32*gw)*a);glow(cx,WO.cy,R*(.9+.5*gw),'255,235,180',(.05+.3*gw)*a)}
 drawWheel($('WH'),WO);
 // efeitos
 $('FXS').innerHTML=armsTop+(FX.fxs||'');$('UI').innerHTML=(FX.ui||'')+(window.LIKE?LIKE(gt):'');
 const c=OVC;c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
 const gl=(x,y,r,col,al)=>{if(al<=0||r<=0)return;const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${Math.min(1,al)})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)};
 (FX.gl||[]).forEach(g=>gl(...g));
 // particulas douradas (x,y centro, R raio, n, alpha, tipo)
 (FX.pf||[]).forEach(([x,y,R,n,col,a,kind,sp=1])=>{for(let i=0;i<n;i++){const ph=(gt*(.25+.35*rnd(i,3.3))*sp+rnd(i,7.7))%1,an=rnd(i,12.9)*6.283+(kind=='orbit'?gt*(.6+rnd(i,2.1)):0);let px,py;
  if(kind=='rise'){px=x+(rnd(i,5.1)-.5)*R*2+10*sn(gt*2+i);py=y+R*(.6-ph*1.8)}else if(kind=='in'){const r=R*(1-ph);px=x+cs(an)*r;py=y+sn(an)*r}else if(kind=='out'){const r=R*ph;px=x+cs(an)*r;py=y+sn(an)*r}else{const r=R*(.55+.45*rnd(i,9.9));px=x+cs(an)*r;py=y+sn(an)*r*.45}
  const s=2+5*rnd(i,4.4),al=a*sn(ph*3.14)*(.6+.4*ab(sn(gt*5+i)));gl(px,py,s*4,col,al*.5);c.fillStyle=`rgba(255,248,225,${al.toFixed(3)})`;c.fillRect(px-s/2,py-s/2,s,s)}});
 // fachos de luz volumetricos (projetados do 3D): [a, b, raio em a, raio em b, cor, alpha]
 (FX.beams||[]).forEach(([A3,B3,r1,r2,col,al])=>{const a=pj(...A3),b=pj(...B3);if(a[2]<=0||b[2]<=0)return;const f=960/Math.tan(CAM.fov*D2R/2),w1=r1*f/a[2],w2=r2*f/b[2],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;
  const q=c.createLinearGradient(a[0],a[1],b[0],b[1]);q.addColorStop(0,`rgba(${col},${al})`);q.addColorStop(.7,`rgba(${col},${al*.35})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.beginPath();c.moveTo(a[0]+nx*w1,a[1]+ny*w1);c.lineTo(b[0]+nx*w2,b[1]+ny*w2);c.lineTo(b[0]-nx*w2,b[1]-ny*w2);c.lineTo(a[0]-nx*w1,a[1]-ny*w1);c.closePath();c.fill();
  c.beginPath();c.moveTo(a[0]+nx*w1*.4,a[1]+ny*w1*.4);c.lineTo(b[0]+nx*w2*.4,b[1]+ny*w2*.4);c.lineTo(b[0]-nx*w2*.4,b[1]-ny*w2*.4);c.lineTo(a[0]-nx*w1*.4,a[1]-ny*w1*.4);c.closePath();c.fill()});
 (FX.flare||[]).forEach(([x,y,a,col='255,200,120'])=>{if(a<=0)return;gl(x,y,160*a,'255,245,225',.8*a);c.save();c.translate(x,y);c.scale(9,.12);gl(0,0,90,col,.9*a);c.restore()});
 c.globalCompositeOperation='source-over';
 if(FX.tint){c.fillStyle=`rgba(${FX.tint})`;c.fillRect(0,0,W,H)}
 // grade de cor + vinheta + grao
 let g2=c.createLinearGradient(0,0,0,H);g2.addColorStop(0,'rgba(30,50,160,.07)');g2.addColorStop(1,'rgba(255,140,60,.05)');c.fillStyle=g2;c.fillRect(0,0,W,H);
 const vg=FX.vig??.42;g2=c.createRadialGradient(W/2,H*.48,H*.25,W/2,H*.48,H*.72);g2.addColorStop(0,'rgba(5,0,15,0)');g2.addColorStop(1,`rgba(4,0,14,${vg})`);c.fillStyle=g2;c.fillRect(0,0,W,H);
 for(let i=0;i<220;i++){const x=rnd(i+gt*97,1.7)*W,y=rnd(i+gt*31,8.3)*H;c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.045)';c.fillRect(x,y,2,2)}
 const fl=Math.min(.38,FX.flash||0);if(fl>0){c.fillStyle=`rgba(${FX.flcol||'255,248,230'},${fl})`;c.fillRect(0,0,W,H)}
 if(FX.black>0){c.fillStyle=`rgba(0,0,0,${cl(FX.black)})`;c.fillRect(0,0,W,H)}
 // tremor (move o palco inteiro, com leve zoom para nao mostrar borda)
 const sk=FX.shake||0,zz=1+(FX.zoom||0)+(sk>0?.02+sk*.0004:0);$('st').style.transform=`translate(${f1(sk*sn(gt*71)+sk*.5*sn(gt*143+2))}px,${f1(sk*sn(gt*59+1)+sk*.5*sn(gt*131))}px) scale(${zz.toFixed(4)}) rotate(${((FX.roll2||0)+(sk>0?sk*.02*sn(gt*37):0)).toFixed(3)}deg)`};
