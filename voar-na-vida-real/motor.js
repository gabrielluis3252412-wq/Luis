// =====================================================================
//  E SE VOCE USASSE AS RESPIRACOES DE DEMON SLAYER NA VIDA REAL?   (Short vertical 9:16, 1440x2560, 60 fps)
//  Motor: personagem 2D articulado (rigpack.js, o mesmo Cibito) dentro de cenarios 3D desenhados ao vivo
//  (gl3d.js), com camadas atras/na frente do personagem, efeitos 2D, textos e legendas presos as palavras.
//  Coordenadas da cena em 1080x1920; o quadro sai em RS x (RS = 4/3 -> 1440x2560).
// =====================================================================
const W=1080,H=1920,CX=540,CY=960,$=id=>document.getElementById(id),sn=Math.sin,cs=Math.cos,ab=Math.abs;
const RS=window.RS||1;
const cl=x=>x<0?0:x>1?1:x,ez=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,x)=>a+(b-a)*x,R2=(v,n=1)=>(+v).toFixed(n);
const rnd=(i,a)=>Math.abs(sn(i*a+a)*43758.5453)%1;
const eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3),ei=x=>Math.pow(cl(x),3),eo2=x=>1-Math.pow(1-cl(x),2);
const smo=(t,a,b)=>ez((t-a)/(b-a)),win=(t,a,b,f=.25)=>Math.min(smo(t,a,a+f),1-smo(t,b-f,b));
// ---------- matematica 3D (mesmas convencoes dos projetos anteriores) ----------
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vsc=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],vlp=(a,b,k)=>[lp(a[0],b[0],k),lp(a[1],b[1],k),lp(a[2],b[2],k)];
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const I4=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),T4=(x,y,z)=>{const m=I4();m[12]=x;m[13]=y;m[14]=z;return m};
const RY=a=>{const c=Math.cos(a),s=Math.sin(a),m=I4();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},RX=a=>{const c=Math.cos(a),s=Math.sin(a),m=I4();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},RZ=a=>{const c=Math.cos(a),s=Math.sin(a),m=I4();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m};
const persp=(f,a,n,fa)=>{const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m};
const look=(e,t)=>{const z=norm(sub(e,t)),x=norm(cross([0,1,0],z)),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
const pj=(V,x,y,z)=>{const X=V[0]*x+V[4]*y+V[8]*z+V[12],Y=V[1]*x+V[5]*y+V[9]*z+V[13],w=V[3]*x+V[7]*y+V[11]*z+V[15];return[(X/w*.5+.5)*W,(1-(Y/w*.5+.5))*H,w]};
// ---------- roteiro: frases e palavras reais da narracao (roteiro.js) ----------
const nrm=x=>x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
const PN=PHR.map(p=>nrm(p[0]));
const PI=(s,from=0)=>{const q=' '+nrm(s);for(let i=from;i<PN.length;i++)if((' '+PN[i]).includes(q))return i;console.error('FRASE NAO ACHADA: '+s);return 0};
const ps=(s,f=0)=>PHR[typeof s=='number'?s:PI(s,f)][1],pe=(s,f=0)=>PHR[typeof s=='number'?s:PI(s,f)][2];
// tempo de uma palavra: wt('frase','palavra',fracao 0..1,ocorrencia)
const wt=(s,w,f=.5,n=0)=>{const i=typeof s=='number'?s:PI(s),q=nrm(w);let k=0;for(const x of PWD[i]){if(nrm(x[0]).startsWith(q)){if(k==n)return x[1]+(x[2]-x[1])*f;k++}}console.error('PALAVRA NAO ACHADA: '+w+' em '+PHR[i][0]);return ps(i)};
const TOTAL=Math.round(TOTAL_AUDIO*60)/60;window.TOTAL=TOTAL;
const vox=t=>ENV[Math.floor(t*60)]||0;
// ---------- texto ----------
const ST=(sz,c=INK)=>`stroke="${c}" stroke-width="${R2(sz*.16)}" paint-order="stroke" stroke-linejoin="round"`;
const TXT=(s,x,y,sz,c,o={})=>`<text x="0" y="0" transform="translate(${R2(x)} ${R2(y)}) rotate(${o.rot||0}) scale(${R2(o.sc??1,3)})" font-size="${sz}" text-anchor="${o.anchor||'middle'}" fill="${c}" ${o.nost?'':ST(sz,o.sc2||INK)} font-family="Poppins,Arial Black,sans-serif" font-weight="${o.fw||900}" opacity="${R2(o.op??1,3)}" letter-spacing="${o.ls||0}"${o.filter?` filter="${o.filter}"`:''}>${s}</text>`;
const TWC=document.createElement('canvas').getContext('2d'),TWM=new Map();
const twidth=(txt,sz,fw=900)=>{const k=txt+'|'+sz+'|'+fw;let v=TWM.get(k);if(v!=null)return v;TWC.font=`${fw} ${sz}px Poppins`;v=TWC.measureText(String(txt).replace(/&amp;/g,'&').replace(/<[^>]*>/g,'')).width;if(document.fonts.check(`${fw} ${sz}px Poppins`))TWM.set(k,v);return v};
// ---------- personagem (rig do Cibito) ----------
const MOODF={happy:{e:'n',m:'s'},shock:{e:'w',m:'o',b:'u'},wow:{e:'w',m:'o',b:'u'},awe:{e:'w',m:'s',b:'u'},grin:{e:'n',m:'g'},smirk:{e:'d',m:'k'},cool:{e:'d',m:'k'},
 focus:{e:'d',m:'n',b:'a'},angry:{e:'a',m:'f',b:'a'},closed:{e:'c',m:'n'},calm:{e:'h',m:'s'},sleepy:{e:'l',m:'n'},tired:{e:'l',m:'w',b:'w'},blank:{e:'n',m:'n'},
 think:{e:'n',m:'k',lx:.7,ly:-.6},read:{e:'d',m:'n',ly:.9},worry:{e:'n',m:'w',b:'w'},strain:{e:'a',m:'w',b:'w'},fear:{e:'w',m:'o',b:'w'},hope:{e:'n',m:'s',ly:-.5},
 talk:{e:'n',m:'t'},sad:{e:'d',m:'f',b:'w'},dizzy:{e:'s',m:'w',b:'w'},pant:{e:'a',m:'o',b:'w'},fire:{e:'g',m:'n',b:'a'},fireS:{e:'g',m:'k',b:'a'},hurt:{e:'x',m:'w',b:'w'},closedF:{e:'c',m:'n',b:'a'}};
const CIBD={id:1};
const CHS={},cw=$('cw'),cw2=$('cw2'),oc=$('O').getContext('2d'),bg=$('BG').getContext('2d');
for(const cv of [$('BG'),$('O'),$('G1'),$('G2')]){cv.width=Math.round(W*RS);cv.height=Math.round(H*RS)}oc.setTransform(RS,0,0,RS,0,0);bg.setTransform(RS,0,0,RS,0,0);
const g1=$('G1').getContext('2d'),g2=$('G2').getContext('2d');
const mkg=()=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<g class="bk"></g><g class="in"></g><g class="ex"></g>';cw.appendChild(g);return{g,bk:g.children[0],in:g.children[1],ex:g.children[2],key:''}};
CHS.CIB={...mkg(),d:CIBD,id:1,rk:'CIB',outfit:RIG.CIBO.casual};
for(let i=0;i<4;i++)CHS['K'+i]={...mkg(),d:{id:21+i},id:21+i,rk:'CIB',outfit:RIG.CIBO.casual};   // "voce" imaginado (eco/fantasma do golpe)
['C','C2','C3','C4','C5','C6'].forEach(k=>CHS[k]={...mkg(),d:null,id:99});
// 1 unidade do boneco = KUR*1.15 m (Cibito ~1,6 m). Mesmas formulas do motor anterior (anim.js depende delas).
const KUR=.0042/1.15,PLS={};
let CSH=null,GT=0,FR=[],FX={},SHD=[];const SFX=[],MUS=[];
const getPl=()=>({VP:mul(persp(.8,W/H,.1,900),look([0,1.6,6],[0,1,0])),tf:Math.tan(.4),cam:{eye:[0,1.6,6],tg:[0,1,0],fov:.8}});
// camera 3D ao vivo: olho, alvo, fov vertical (rad), giro (graus)
const setCam=(eye,tg,fov=.75,roll=0)=>{CSH.pl={VP:mul(persp(fov,W/H,.05,600),GL3.lookR(eye,tg,roll)),tf:Math.tan(fov/2),cam:{eye,tg,fov,roll},live:1};return CSH.pl};
const armOld=(a,side)=>{if(a==null)return null;const v=side?a:-a;if(v<-40){const k=cl((-v-40)/120);return{shf:lp(12,26,k),sab:lp(72,150,k),el:lp(14,34,k),ain:0}}if(v>25)return{shf:Math.min(95,v*.75),sab:6,el:Math.min(120,35+v*.6),ain:25};return null};
function put(k,x,y,z,o={}){const C=CHS[k],t=GT,id=C.id;
 const A=MREC?null:MOT.at(k);if(A&&!o.nomot){if(o.px)o={...o,px:[A.pos[0],A.pos[1],o.px[2]]};else{x=A.pos[0];z=A.pos[1]}}
 const P=CSH.pl,p=o.px?[o.px[0],o.px[1],o.px[2]||1]:pj(P.VP,x,y,z);if(!o.px&&p[2]<.2)return;
 const ku=(o.ku?o.ku*.98:KUR*(H/2)/(P.tf*p[2])*(PLS[CSH.plate]||1.15))*(o.sc||1);
 let mood=o.m||'happy';const f={...(MOODF[mood]||MOODF.happy)};if(o.face)Object.assign(f,o.face);
 if(o.look){f.lx=o.look[0]/7;f.ly=o.look[1]/7}
 if(o.talk>0){f.talk=o.talk*(o.lip!=null?o.lip:ab(sn(t*13+id*2)));if(f.m!='t')f.m='t'}
 const bp=3.1+.53*id,bph=((t+id*1.7)%bp)/bp;if(!o.noblink&&(o.blink!=null?o.blink<.5:bph>.962)&&!['c','h','s','x','g'].includes(f.e))f.e='c';
 if(o.sweat)f.sweat=o.sweat;
 let pose=o.pose?{...o.pose}:RIG.PO.stand(t,id);
 const AR=armOld(o.aR,1),AL=armOld(o.aL,0);
 if(AR||AL){const sh={shf:[...(pose.shf||[4,4])],sab:[...(pose.sab||[9,9])],el:[...(pose.el||[12,12])],ain:[...(pose.ain||[0,0])]};[[AL,0],[AR,1]].forEach(([A,i])=>{if(A){sh.shf[i]=A.shf;sh.sab[i]=A.sab;sh.el[i]=A.el;sh.ain[i]=A.ain}});pose={...pose,...sh}}
 if(o.tilt!=null)pose.tilt=(pose.tilt||0)+o.tilt;if(o.hyaw!=null)pose.hyaw=o.hyaw;
 const def=o.def||{};let yw=o.yaw!=null?o.yaw:(o.walking&&o.flip?o.flip*72:0);
 if(MREC){MOT.rec(k,x,y,z,o,pose,yw,p,ku);const Sk=RIG.skel(C.rk||'CIB',{pose,yaw:yw,outfit:C.outfit}),sx=p[0]+(o.dx||0),sy=p[1]+(o.dy||0);C.sp=[sx,sy,ku/.674,p[2]];C.hd=[sx+Sk.head[0]*ku,sy+Sk.head[1]*ku,Sk.head[2]*ku];C.Q=Sk.Q;C.ku=ku;return}
 const ox=A&&!o.nomot?A.dx:0,oy=A&&!o.nomot?A.dy:0,rot=A&&!o.nomot?A.rot:(o.rot||0);if(A&&!o.nomot){pose=MOT.pose(A);yw=A.yaw;if(o.keepArms){for(const q of ['shf','sab','el','ain'])if(o.pose&&o.pose[q])pose[q]=o.pose[q]}}
 // espada nas maos: os bracos seguem a katana (cinematica inversa) depois da camada de movimento
 C.sw=null;if(o.sword){const s=typeof o.sword=='function'?o.sword(pose):o.sword;if(s){const r=KAT.hold(pose,s);pose=r.pose;C.sw=r.sw;C.swl=s.layer||'front'}}
 let svg=RIG.charSVG(C.rk||'CIB',{pose,yaw:yw,face:f,outfit:C.outfit,hold:o.hold,zo:A&&!o.nomot&&!o.sword?A.zo:null,hsg:A&&!o.nomot?A.hsg:0});const Q=RIG.RIGOUT.Q,HR=RIG.RIGOUT.head;
 // bainha: atras do corpo, ou por cima da lamina quando ela esta entrando/saindo (a parte de dentro fica escondida)
 const sv=o.saya?KAT.saya(Q,yw,pose,o.saya):'',ks=C.sw?KAT.svg(Q,yw,pose,C.sw):'';
 if(C.sw&&C.sw.sheath)svg=svg+ks+sv;else{svg=o.saya&&o.saya.front?svg+sv:sv+svg;if(ks)svg=(C.swl=='back'||(C.swl!='front!'&&RIGOUT_SW.behind))?ks+svg:svg+ks}
 if(o.pr)svg=(o.prBack?o.prBack(Q,HR,t,pose,yw):'')+svg+o.pr(Q,HR,t,pose,yw);else if(o.prBack)svg=o.prBack(Q,HR,t,pose,yw)+svg;
 C.in.innerHTML=svg;C.ex.innerHTML='';C.bk.innerHTML=o.back||'';
 C.g.setAttribute('transform',`translate(${R2(p[0]+(o.dx||0)+ox)} ${R2(p[1]+(o.dy||0)+oy)}) scale(${R2(ku*(o.sx||1),4)} ${R2(ku*(o.sy||1),4)}) rotate(${R2(rot,2)})`);
 C.g.style.display='';C.g.style.opacity=o.op??1;C.z=o.zz??p[2];C.top=o.top;C.k=k;C.filter=o.filter||'';
 const sx=p[0]+(o.dx||0)+ox,sy=p[1]+(o.dy||0)+oy;C.sp=[sx,sy,ku/.674,p[2]];C.hd=[sx+HR[0]*ku,sy+HR[1]*ku,HR[2]*ku];C.Q=Q;C.ku=ku;C.pose=pose;C.yaw=yw;
 FR.push(C);if(o.shd||(!o.px&&!o.noshd&&y<.4&&(o.op??1)>.3))SHD.push([sx,sy,ku/.674,o.op??1,o.shdk??1])}
function sprite(svg,x,y,sc,z,sl='C',rot=0,op=1,top=0){const C=CHS[sl];C.in.innerHTML=svg;C.ex.innerHTML='';C.bk.innerHTML='';C.sp=null;C.filter='';C.g.setAttribute('transform',`translate(${R2(x)} ${R2(y)}) scale(${R2(sc,4)}) rotate(${R2(rot,2)})`);C.g.style.display='';C.g.style.opacity=op;C.z=z;C.k='C';C.top=top;FR.push(C)}
// pontos do personagem na tela
const HDK=k=>{const C=CHS[k];return C&&C.hd?C.hd:null};
const jointS=(k,j)=>{const C=CHS[k];if(!C.Q)return[CX,CY];const q=C.Q[j];return[C.sp[0]+q[0]*C.ku,C.sp[1]+q[1]*C.ku]};
const eyeP=k=>{const h=CHS[k].hd;return h?[h[0],h[1]]:[CX,CY]};
// ponto 3D -> tela (com a camera do plano)
const P3=(x,y,z)=>{const p=pj(CSH.pl.VP,x,y,z);return[p[0],p[1],(H/2)/(CSH.pl.tf*p[2]),p[2]]};
const sh1=(t,tm,dk=6)=>{let m=0;tm.forEach(b=>{const d=t-b;if(d>=0)m=Math.max(m,Math.exp(-d*dk))});return m};
const ob=(t,t0,d=.3)=>{const x=(t-t0)/d;if(x<=0)return 0;if(x>=1)return 1;const c=1.9,y=x-1;return 1+(c+1)*y*y*y+c*y*y};
const fw=s=>{FX.fw=(FX.fw||'')+s},ui=s=>{FX.ui=(FX.ui||'')+s},aw=s=>{FX.aw=(FX.aw||'')+s};
// ---------- camera 2D (cenas desenhadas no canvas/SVG): zoom, pan, giro ----------
const camA=K=>{let i=0;while(i<K.length-1&&GT>=K[i+1][0])i++;const a=K[i],b=K[i+1];let v;
 if(!b||GT<a[0]||b[5]==='c')v=a.slice(1,5);else{const w=(b[5]==='l'?(x=>cl(x)):eio)((GT-a[0])/(b[0]-a[0]));v=[1,2,3,4].map(j=>lp(a[j]||0,b[j]||0,w))}
 FX.cz=v[0];FX.cpn=[v[1],v[2]];FX.roll=v[3]||0};
// keyframes genericos: K = [[t, v...], ...] -> valores interpolados (eio)
const kf=(K,t=GT,e=eio)=>{let i=0;while(i<K.length-1&&t>=K[i+1][0])i++;const a=K[i],b=K[i+1];if(!b||t<=a[0])return a.slice(1);const w=e((t-a[0])/(b[0]-a[0]));return a.slice(1).map((v,j)=>Array.isArray(v)?v.map((q,m)=>lp(q,b[j+1][m],w)):lp(v,b[j+1],w))};
// ---------- transicoes ----------
const TDUR=.28;
const trans=(gt,sh)=>{const R={dx:0,dy:0,s:1,fl:0,col:'255,255,255',r:0,blk:0};const i=SH.indexOf(sh),nx=SH[i+1];
 const ap=(type,p,io)=>{const e=p*p;
  if(type=='wl'||type=='wr'){const dr=(type=='wl'?-1:1)*(io=='out'?1:-1);R.s=1+.2*e;R.dx=dr*e*150;R.r=dr*e*1.2;R.mb=e}
  else if(type=='wu'||type=='wd'){const dr=(type=='wu'?-1:1)*(io=='out'?1:-1);R.s=1+.15*e;R.dy=dr*e*220;R.mb=e}
  else if(type=='zoom'){R.s=1+.5*e;R.fl=Math.max(R.fl,e*.25)}
  else if(type.startsWith('flash')){R.s=1+.04*e;R.fl=Math.min(.5,e*.7);R.col=type=='flashO'?'255,170,80':type=='flashB'?'150,215,255':type=='flashR'?'255,80,60':'255,255,255'}
  else if(type=='dip'){R.blk=Math.max(R.blk,e*.97)}
  else if(type=='dipW'){R.fl=Math.max(R.fl,e*.9);R.col='255,250,240'}};
 const dI=sh.tin=='dip'||sh.tin=='dipW'?(sh.tind||.4):TDUR,ti=gt-sh.t0;if(sh.tin&&ti<dI)ap(sh.tin,1-ti/dI,'in');
 const dO=nx&&(nx.tin=='dip'||nx.tin=='dipW')?(nx.tind||.4):TDUR;if(nx&&nx.tin&&gt>sh.t1-dO)ap(nx.tin,(gt-(sh.t1-dO))/dO,'out');
 return R};
// ---------- luz dos personagens 2D (integracao com o cenario) ----------
const LIT={dia:{amb:[1,.99,.97],rim:[255,244,215],ld:[-.7,-.7],ri:.7},manha:{amb:[1,.97,.93],rim:[255,236,200],ld:[-.8,-.6],ri:.8},
 tarde:{amb:[1,.88,.78],rim:[255,176,96],ld:[.9,-.45],ri:1},noite:{amb:[.6,.64,.88],rim:[150,190,255],ld:[-.6,-.8],ri:.9},
 fogo:{amb:[.62,.56,.66],rim:[255,150,60],ld:[.4,-.9],ri:1.15},acampa:{amb:[.75,.66,.66],rim:[255,170,90],ld:[.8,-.6],ri:1},
 bambu:{amb:[.92,1,.93],rim:[225,255,200],ld:[-.5,-.86],ri:.75},holo:{amb:[.78,.9,1.05],rim:[110,220,255],ld:[0,-1],ri:1},tinta:{amb:[1,.97,.9],rim:[255,250,235],ld:[-.6,-.8],ri:.4},
 sonho:{amb:[.9,.85,1.05],rim:[255,190,120],ld:[.3,-.95],ri:1.1}};
const RIGLIT=L=>({amb:L.amb,rim:'#'+L.rim.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),ri:L.ri,ld:(()=>{let [x,y]=L.ld;const n=Math.hypot(x,y)||1;x/=n;y/=n;if(Math.abs(x)<.35){x=x>0?.35:-.35;y=(y>0?1:-1)*Math.sqrt(1-x*x)}return[x,y]})(),tint:L.tint||null,tk:L.tk||0});
const mixLit=(A,B,k)=>({amb:A.amb.map((v,i)=>lp(v,B.amb[i],k)),rim:A.rim.map((v,i)=>Math.round(lp(v,B.rim[i],k))),ld:A.ld.map((v,i)=>lp(v,B.ld[i],k)),ri:lp(A.ri,B.ri,k)});
// ---------- planos ----------
const SH=[];const shot=(t0,f,o={})=>SH.push({t0,f,...o});
const finalize=()=>{SH.sort((a,b)=>a.t0-b.t0);SH.forEach((s,i)=>{s.t1=i<SH.length-1?SH[i+1].t0:TOTAL+1})};
let XF={s:1,dx:0,dy:0,cr:1,sr:0};
const zpS=(x,y)=>{const X=(x-CX)*XF.s,Y=(y-CY)*XF.s;return[CX+XF.dx+X*XF.cr-Y*XF.sr,CY+XF.dy+X*XF.sr+Y*XF.cr]};
// ---------- legendas (palavra falada em destaque, 2 a 4 palavras por vez) ----------
const CAPG=(()=>{const G=[];PWD.forEach((ws,i)=>{let cur=[];ws.forEach((w,j)=>{cur.push(w);const end=/[,.!?:…]$/.test(w[0])||cur.length>=(w[0].length>9?2:3);if(end||j==ws.length-1){G.push({i,w:cur.slice(),t0:cur[0][1],t1:cur[cur.length-1][2]});cur=[]}})});
 for(let k=0;k<G.length;k++){const nx=G[k+1];G[k].t1e=nx&&nx.t0-G[k].t1<.6?nx.t0:G[k].t1+.35}return G})();
const CAPS=(y=1390,o={})=>{const g=CAPG.find(c=>GT>=c.t0-.04&&GT<c.t1e);if(!g)return'';const sz=o.sz||66;const txt=g.w.map(w=>w[0].replace(/\.\.\.|…/g,'…').toUpperCase());
 const ws=txt.map(s=>twidth(s,sz)+s.length*1),sp=sz*.42,tot=ws.reduce((a,b)=>a+b,0)+sp*(ws.length-1);let x=CX-tot/2;const k=ob(GT,g.t0-.04,.18);let s='';
 txt.forEach((w,j)=>{const on=GT>=g.w[j][1]-.03,cur=on&&(j==txt.length-1||GT<g.w[j+1][1]-.03);const col=cur?(o.hi||'#ffd23f'):on?'#ffffff':'rgba(255,255,255,.9)';
  // a palavra falada cresce 8%, mas nunca a ponto de encostar nas vizinhas (palavras longas crescem menos)
  const sc=Math.min(1.08,1+2*(sp-8)/ws[j]);
  s+=`<text x="${R2(x)}" y="${R2(y)}" font-size="${sz}" font-family="Poppins" font-weight="900" fill="${col}" stroke="#120a14" stroke-width="${R2(sz*.2)}" paint-order="stroke" stroke-linejoin="round" letter-spacing="1"${cur?` transform="translate(${R2(x+ws[j]/2)} ${R2(y-sz*.35)}) scale(${R2(sc,3)}) translate(${R2(-x-ws[j]/2)} ${R2(-y+sz*.35)})"`:''}>${w}</text>`;x+=ws[j]+sp});
 const fit=Math.min(1,960/tot);return`<g opacity="${R2(cl(k)*(o.op??1),3)}" transform="translate(${CX} ${y}) scale(${R2((.85+.15*k)*fit,3)}) translate(${-CX} ${-y})">${s}</g>`};
// ---------- RENDER DE UM QUADRO ----------
const setOp=(id,a)=>{const e=$(id);e.style.display=a<=.002?'none':'block';e.style.opacity=R2(Math.min(1,a),3)};
let FONTOK=0;window.F=async gt=>{if(!FONTOK){FONTOK=1;await Promise.all(['800','900'].map(w=>document.fonts.load(w+' 60px Poppins')));TWM.clear()}GT=gt;const sh=SH.find(s=>gt>=s.t0&&gt<s.t1)||SH[SH.length-1];
 if(sh!=CSH){CSH=sh;sh.pl=getPl();if(sh.load)await sh.load()}
 const t=gt-sh.t0,u=cl(t/(sh.t1-sh.t0));
 RIG.setLite(RIGLIT(LIT[sh.lit||'dia']));
 if(window.MOTON&&!MOT.CACHE.has(sh)){MOT.build(sh);GT=gt}
 FX={};FR=[];SHD=[];for(const k in CHS)CHS[k].g.style.display='none';
 sh.f(t,u);
 if(FX.lite)RIG.setLite(RIGLIT(FX.lite));
 // ---- cenario 3D ao vivo: passada de tras (G1) e da frente (G2) ----
 if(FX.gl){const S=FX.gl;GL3.render(S,1,g1);$('G1').style.display='block';if(S.split!=null&&S.front!==false){GL3.render(S,2,g2);$('G2').style.display='block'}else $('G2').style.display='none'}
 else{$('G1').style.display='none';$('G2').style.display='none'}
 // ---- personagens: se a luz mudou durante o quadro (FX.lite), redesenha ----
 if(FX.lite&&FX.relit)FX.relit();
 const Tn=trans(gt,sh),sk=FX.shake||0,zb=FX.cz||0,pn=FX.cpn||[0,0];
 const z0=(1+zb+(FX.punch||0))*Tn.s-1,dx=sk*sn(gt*71)+sk*.5*sn(gt*143+2)+pn[0]+Tn.dx,dy=sk*sn(gt*59+1)+sk*.5*sn(gt*131)+pn[1]+Tn.dy,rl=(FX.roll||0)+Tn.r+(sk?.06*sk*sn(gt*37):0);
 const ra=rl*Math.PI/180;
 // escala minima para o quadro deslocado/girado cobrir a tela inteira (sem faixa preta nas bordas)
 let sc=1+z0;for(const qx of[-1,1])for(const qy of[-1,1]){const vx=qx*CX-dx,vy=qy*CY-dy,px=vx*cs(ra)+vy*sn(ra),py=-vx*sn(ra)+vy*cs(ra);sc=Math.max(sc,ab(px)/CX,ab(py)/CY)}
 XF={s:sc,dx,dy,cr:cs(ra),sr:sn(ra)};
 FR.sort((a,b)=>b.z-a.z).forEach(c=>(c.top?cw2:cw).appendChild(c.g));
 FR.forEach(c=>{c.g.style.filter=c.filter||'none'});
 const LI=FX.lite||LIT[sh.lit||'dia'],sdx=-LI.ld[0]*.5;
 $('sg').innerHTML=FX.noshd?'':SHD.map(([x,y,k,o,kk])=>`<ellipse cx="${R2(x+sdx*50*k)}" cy="${R2(y+3*k)}" rx="${R2(92*k)}" ry="${R2(16*k)}" fill="rgba(10,0,25,${R2(.34*o*kk,2)})" filter="url(#blr)"/><ellipse cx="${R2(x)}" cy="${R2(y+2*k)}" rx="${R2(56*k)}" ry="${R2(8*k)}" fill="rgba(5,0,15,${R2(.5*o*kk,2)})" filter="url(#blr2)"/>`).join('');
 $('aw').innerHTML=FX.aw||'';$('fw').innerHTML=FX.fw||'';
 bg.setTransform(RS,0,0,RS,0,0);bg.clearRect(0,0,W,H);if(FX.bg){$('BG').style.display='block';FX.bg(bg)}else $('BG').style.display='none';
 const tf=`translate(${R2(dx,2)}px,${R2(dy,2)}px) scale(${R2(sc,5)}) rotate(${R2(rl,3)}deg)`;
 for(const id of ['G1','G2','SV','SV2'])$(id).style.transform=tf;$('BG').style.transform=FX.bgfix?'none':tf;
 // ---- sobreposicao: brilhos, particulas 2D, raios, grade de cor, vinheta, grao, flash ----
 const c=oc;c.setTransform(RS,0,0,RS,0,0);c.clearRect(0,0,W,H);c.globalCompositeOperation='lighter';
 const glow=(x,y,r,col,al)=>{if(al<=0||r<=0)return;const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${Math.min(1,al)})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)};
 (FX.gl2||[]).forEach(g=>glow(...g));
 (FX.gls||[]).forEach(([x,y,r,col,al])=>{const p=zpS(x,y);glow(p[0],p[1],r*XF.s,col,al)});
 (FX.beams||[]).forEach(([x,y,an,sp,L,col,a])=>{const p=zpS(x,y);for(let i=0;i<7;i++){const q=an+(i-3)/3*sp+.03*sn(gt*.4+i*1.7),w=.025+.03*rnd(i,4.4),l=L*XF.s*(.7+.3*rnd(i,6.6));const g2c=c.createRadialGradient(p[0],p[1],0,p[0],p[1],l);g2c.addColorStop(0,`rgba(${col},${R2(a*(.5+.5*rnd(i,1.3))*(.8+.2*sn(gt*.7+i)),3)})`);g2c.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g2c;c.beginPath();c.moveTo(p[0],p[1]);c.arc(p[0],p[1],l,q-w,q+w);c.closePath();c.fill()}});
 (FX.flare||[]).forEach(([x,y,a,col='255,210,150'])=>{if(a<=0)return;const p=zpS(x,y);glow(p[0],p[1],200*a,'255,245,225',.6*a);c.save();c.translate(p[0],p[1]);c.scale(7,.1);glow(0,0,120,col,.7*a);c.restore();for(let k=1;k<4;k++){const gx=lp(p[0],CX,k*.5),gy=lp(p[1],CY,k*.5);glow(gx,gy,26+k*22,col,.13*a)}});
 c.globalCompositeOperation='source-over';
 if(FX.over)FX.over(c);
 if(FX.tint){c.fillStyle=`rgba(${FX.tint[0]},${FX.tint[1]},${FX.tint[2]},${FX.tint[3]})`;c.fillRect(0,0,W,H)}
 const gd=FX.grade2||[30,40,120,.08,255,140,70,.05];let gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(${gd[0]},${gd[1]},${gd[2]},${gd[3]})`);gr.addColorStop(1,`rgba(${gd[4]},${gd[5]},${gd[6]},${gd[7]})`);c.fillStyle=gr;c.fillRect(0,0,W,H);
 const vg=FX.vig!=null?FX.vig:.42;gr=c.createRadialGradient(CX,CY*.95,W*.42,CX,CY,H*.62);gr.addColorStop(0,'rgba(5,0,15,0)');gr.addColorStop(1,`rgba(4,0,14,${vg})`);c.fillStyle=gr;c.fillRect(0,0,W,H);
 if(FX.lbox>0){const h=FX.lbox*150;c.fillStyle='#000';c.fillRect(0,0,W,h);c.fillRect(0,H-h,W,h)}
 for(let i=0;i<320;i++){const x=rnd(i+gt*97,1.7)*W,y=rnd(i+gt*31,8.3)*H;c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.045)';c.fillRect(x,y,2,2)}
 const fl=Math.min(.55,Math.max(Tn.fl,(FX.flash||0)*.6));if(fl>0){c.fillStyle=`rgba(${(FX.flash||0)*.6>Tn.fl?(FX.flcol||'255,255,255'):Tn.col},${fl})`;c.fillRect(0,0,W,H)}
 const bk=Math.max(FX.black||0,Tn.blk||0);if(bk>0){c.fillStyle=`rgba(${FX.blkcol||'2,2,8'},${cl(bk)})`;c.fillRect(0,0,W,H)}
 $('UI').innerHTML=(FX.ui||'')+(FX.nocap?'':CAPS(FX.capy||1395,{op:FX.capop??1}));$('st').style.filter=FX.grade||'none'};
