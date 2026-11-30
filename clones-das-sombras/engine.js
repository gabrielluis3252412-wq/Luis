// =====================================================================
//  E SE VOCE TIVESSE OS CLONES DAS SOMBRAS NA VIDA REAL?   (16:9, 3840x2160, 60 fps)
//  Motor dos shorts anteriores adaptado para o formato horizontal: personagens 2D (lib.js) sobre
//  cenarios 3D prontos (plates/) ou ambientes desenhados ao vivo (terraco, fachada com ceu animado).
//  Coordenadas da cena em 1920x1080; o quadro sai em 2x (deviceScaleFactor 2 = 4K).
// =====================================================================
const W=1920,H=1080,CX=960,CY=540,$=id=>document.getElementById(id),sn=Math.sin,cs=Math.cos,ab=Math.abs;
const cl=x=>x<0?0:x>1?1:x,ez=x=>{x=cl(x);return x*x*(3-2*x)},lp=(a,b,x)=>a+(b-a)*x,R2=(v,n=1)=>(+v).toFixed(n);
const rnd=(i,a)=>Math.abs(sn(i*a+a)*43758.5453)%1;
const eio=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2},eo=x=>1-Math.pow(1-cl(x),3);
// ---------- roteiro: frases e palavras reais do audio (roteiro.js) ----------
const nrm=x=>x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9 ]/g,'').replace(/\s+/g,' ').trim();
const PN=PHR.map(p=>nrm(p[0]));
const PI=(s,from=0)=>{const q=' '+nrm(s);for(let i=from;i<PN.length;i++)if((' '+PN[i]).includes(q))return i;console.error('FRASE NAO ACHADA: '+s);return 0};
// f = procurar a frase a partir deste indice (frases repetidas na narracao, ex.: 'Quando os clones desaparecem' nos Dias 5 e 6)
const ps=(s,f=0)=>PHR[typeof s=='number'?s:PI(s,f)][1],pe=(s,f=0)=>PHR[typeof s=='number'?s:PI(s,f)][2];
// tempo de uma palavra dentro de uma frase: wt('Cara, o que','acabou',0) -> inicio da palavra
const wt=(s,w,f=.5,n=0)=>{const i=typeof s=='number'?s:PI(s),q=nrm(w);let k=0;for(const x of PWD[i]){if(nrm(x[0]).startsWith(q)){if(k==n)return x[1]+(x[2]-x[1])*f;k++}}console.error('PALAVRA NAO ACHADA: '+w+' em '+PHR[i][0]);return ps(i)};
const TOTAL=Math.round(TOTAL_AUDIO*60)/60;window.TOTAL=TOTAL;
const vox=t=>ENV[Math.floor(t*60)]||0;
const DAY=n=>DIAS.find(d=>d[0]==n);
// ---------- texto ----------
const ST=(sz,c=INK)=>`stroke="${c}" stroke-width="${R2(sz*.16)}" paint-order="stroke" stroke-linejoin="round"`;
const TXT=(s,x,y,sz,c,o={})=>`<text x="0" y="0" transform="translate(${R2(x)} ${R2(y)}) rotate(${o.rot||0}) scale(${R2(o.sc??1,3)})" font-size="${sz}" text-anchor="${o.anchor||'middle'}" fill="${c}" ${o.nost?'':ST(sz,o.sc2||INK)} font-family="Poppins,Arial Black,sans-serif" font-weight="${o.fw||900}" opacity="${R2(o.op??1,3)}" letter-spacing="${o.ls||0}">${s}</text>`;
const S4=S.replace('"7"','"4"'),S5=S.replace('"7"','"5"');
// largura real de um texto na fonte do filme (para etiquetas e baloes do tamanho certo; antes era estimada pelo n. de letras)
const TWC=document.createElement('canvas').getContext('2d'),TWM=new Map();
const twidth=(txt,sz,fw=900)=>{const k=txt+'|'+sz+'|'+fw;let v=TWM.get(k);if(v!=null)return v;TWC.font=`${fw} ${sz}px Poppins`;v=TWC.measureText(String(txt).replace(/&amp;/g,'&').replace(/<[^>]*>/g,'')).width;if(document.fonts.check(`${fw} ${sz}px Poppins`))TWM.set(k,v);return v};
// expressoes extras (mesmo desenho, combinacoes novas)
Object.assign(M,{closed:{lid:.97,br:'f',mo:'l'},strain:{lid:.12,br:'a',mo:'f'},focus:{lid:0,br:'a',mo:'l'},calm:{lid:0,br:'f',mo:'s2'},wow:{lid:0,br:'u',mo:'o'},tired:{lid:.6,br:'d',mo:'f',pd:[0,5]},think:{lid:.25,br:'f',mo:'l',pd:[6,-6]},read:{lid:.35,br:'f',mo:'l',pd:[0,8]},fear:{lid:0,br:'d',mo:'o',big:1}});
// ---------- personagens ----------
const HOOD=`<path d="M-62-250C-92-236-94-176-84-146Q-70-134-58-146C-54-186-58-226-58-246Z" fill="#b5651d" ${S}/><path d="M62-250C92-236 94-176 84-146Q70-134 58-146C54-186 58-226 58-246Z" fill="#b5651d" ${S}/><g transform="translate(0 -18)"><path d="M-72-238C-80-332 80-332 72-238Q0-258-72-238Z" fill="#b5651d" ${S}/><path d="M-60-292L-76-348L-30-318Z" fill="#b5651d" ${S}/><path d="M-58-300L-66-332L-40-316Z" fill="#f0a98a"/><path d="M60-292L76-348L30-318Z" fill="#b5651d" ${S}/><path d="M58-300L66-332L40-316Z" fill="#f0a98a"/><path d="M-16-316L-8-340L0-322L10-344L18-316Z" fill="#3a1f14" ${S4}/><ellipse cy="-284" rx="34" ry="22" fill="#f6c8a0" ${S}/><ellipse cx="-11" cy="-286" rx="4.5" ry="6" fill="#1b1024"/><ellipse cx="11" cy="-286" rx="4.5" ry="6" fill="#1b1024"/>${[-44,-24,-4,16,36].map((x,i)=>`<circle cx="${x}" cy="${-238+(i%2)*4}" r="12" fill="#3a1f14" ${S4}/>`).join('')}</g>${[[-80,-212],[-84,-192],[80,-212],[84,-192]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="10" fill="#3a1f14" ${S4}/>`).join('')}`;
// cordao do moletom + bolso (detalhe de roupa, igual em todos os clones)
const CIB_BX=`<path d="M-14-176L-18-140M14-176L18-140" stroke="#e8d8c0" stroke-width="5" stroke-linecap="round"/><circle cx="-18" cy="-138" r="5" fill="#e8d8c0"/><circle cx="18" cy="-138" r="5" fill="#e8d8c0"/><path d="M-34-120H34L30-96H-30Z" fill="#2a2230" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
const CIBD={sk:'#f6c8a0',hc:'#3a1f14',hs:'short',sh:'#1c1620',pa:'#2a1c18',shoe:'#3a2418',ic:'#111',hat:HOOD,bx:CIB_BX};
const CHD={CIB:{...CIBD,id:1},MAE:{sk:'#c98b5b',hc:'#5a3a2a',hs:'bun',sh:'#7a5cff',pa:'#334',ic:'#333',id:9}};
const CHS={},cw=$('cw'),cw2=$('cw2'),oc=$('O').getContext('2d'),bg=$('BG').getContext('2d');
const RS=window.RS||2,PDIR=window.PDIR||'plates';for(const cv of [$('BG'),$('O')]){cv.width=W*RS;cv.height=H*RS}oc.setTransform(RS,0,0,RS,0,0);bg.setTransform(RS,0,0,RS,0,0);
const mkg=()=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.innerHTML='<g class="bk"></g><g class="in"></g><g class="ex"></g>';cw.appendChild(g);return{g,bk:g.children[0],in:g.children[1],ex:g.children[2],key:''}};
for(const k in CHD)CHS[k]={...mkg(),d:CHD[k],id:CHD[k].id,rk:k=='MAE'?'MAE':k=='AMG'?'AMG':'CIB',outfit:k=='CIB'?RIG.CIBO.casual:null};CHS.AMG={...mkg(),d:null,id:8,rk:'AMG'};
// clones: copias perfeitas do protagonista (mesmo desenho, so outro id interno)
const NK=40;for(let i=0;i<NK;i++)CHS['K'+i]={...mkg(),d:{...CIBD,id:21+i},id:21+i,rk:'CIB',outfit:RIG.CIBO.casual};
['C','C2','C3','C4','C5','C6','C7','C8','C9','C10','C11','C12'].forEach(k=>CHS[k]={...mkg(),d:null,id:99});
const PLS={},PLC={};let CSH=null,GT=0,FR=[],FX={},SHD=[];
const getPl=k=>{if(!PLC[k]){const c=PLATES[k].cam,VP=mul(persp(c.fov,W/H,.1,400),look(c.eye,c.tg));PLC[k]={VP,tf:Math.tan(c.fov/2),cam:c}}return PLC[k]};
// camera ao vivo (ambientes desenhados no canvas): eye, alvo, fov vertical
const setCam=(eye,tg,fov=.6)=>{CSH.pl={VP:mul(persp(fov,W/H,.1,900),look(eye,tg)),tf:Math.tan(fov/2),cam:{eye,tg,fov},live:1}};
const KU=.0046;
// ---- personagens articulados (RIG): humor -> rosto, bracos antigos -> pose, objetos nas maos ----
const MOODF={happy:{e:'n',m:'s'},shock:{e:'w',m:'o',b:'u'},wow:{e:'w',m:'o',b:'u'},awe:{e:'w',m:'s',b:'u'},grin:{e:'n',m:'g'},smirk:{e:'d',m:'k'},cool:{e:'d',m:'k'},
 focus:{e:'d',m:'n',b:'a'},angry:{e:'a',m:'f',b:'a'},closed:{e:'c',m:'n'},calm:{e:'h',m:'s'},sleepy:{e:'l',m:'n'},tired:{e:'l',m:'w',b:'w'},blank:{e:'n',m:'n'},
 think:{e:'n',m:'k',lx:.7,ly:-.6},read:{e:'d',m:'n',ly:.9},worry:{e:'n',m:'w',b:'w'},strain:{e:'a',m:'w',b:'w'},fear:{e:'w',m:'o',b:'w'},hope:{e:'n',m:'s',ly:-.5},
 talk:{e:'n',m:'t'},talkd:{e:'w',m:'t',b:'w'},talka:{e:'a',m:'t',b:'a'},sad:{e:'d',m:'f',b:'w'},dizzy:{e:'s',m:'w'},love:{e:'h',m:'s'},scared:{e:'w',m:'o',b:'w'},chew:{e:'n',m:'t'}};
const KUR=.0031;
// bracos no estilo antigo (graus: negativo = levantado para fora; positivo = para dentro/frente)
const armOld=(a,side)=>{if(a==null)return null;const v=side?a:-a;if(v<-40){const k=cl((-v-40)/120);return{shf:lp(12,26,k),sab:lp(72,150,k),el:lp(14,34,k),ain:0}}/* braco erguido para o lado: para a frente ele cruzava o rosto (cabeca grande) */if(v>25)return{shf:Math.min(95,v*.75),sab:6,el:Math.min(120,35+v*.6),ain:25};return null};
const RIGLIT=L=>({amb:L.amb,rim:'#'+L.rim.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),ri:L.ri,ld:(()=>{const n=Math.hypot(L.d[0],L.d[1])||1;let x=L.d[0]/n,y=L.d[1]/n;
 // luz de cima: inclina um pouco para o lado (|x| >= .35) para bracos e pernas em pe nao ficarem bem na troca de lado do sombreado
 if(Math.abs(x)<.35){x=x>0?.35:-.35;y=(y>0?1:-1)*Math.sqrt(1-x*x)}return[x,y]})()});
function put(k,x,y,z,o={}){const C=CHS[k],t=GT,id=C.id;
 // camada de movimento (anim.js): caminho re-temporizado, passos, respiracao, transicoes suaves
 const A=MREC?null:MOT.at(k);if(A){if(o.px)o={...o,px:[A.pos[0],A.pos[1],o.px[2]]};else{x=A.pos[0];z=A.pos[1]}}
 const P=CSH.pl,p=o.px?[o.px[0],o.px[1],o.px[2]||1]:pj(P.VP,x,y+(o.sit?.22:0),z);if(!o.px&&p[2]<.2)return;
 const ku=(o.ku?o.ku*.98:KUR*(H/2)/(P.tf*p[2])*(PLS[CSH.plate]||1.15))*(o.sc||1);
 let mood=o.m||'happy';const f={...(MOODF[mood]||MOODF.happy)};if(o.face)Object.assign(f,o.face);
 if(o.look){f.lx=o.look[0]/7;f.ly=o.look[1]/7}
 if(o.talk>0){f.talk=o.talk*(o.lip!=null?o.lip:ab(sn(t*13+id*2)));if(f.m!='t')f.m='t'}
 if(o.mry!=null){f.talk=cl(o.mry/16);f.m='t'}
 const bp=3.1+.53*id,bph=((t+id*1.7)%bp)/bp;if(!o.noblink&&(o.blink!=null?o.blink<.5:bph>.962)&&!['c','h','s','x'].includes(f.e))f.e='c';
 if(o.sweat)f.sweat=o.sweat;
 // pose: base (parado / sentado / andando) + bracos
 let pose=o.pose?{...o.pose}:o.sit?RIG.PO.sit(t,id):RIG.PO.stand(t,id);
 const AR=armOld(o.aR,1),AL=armOld(o.aL,0);
 if(AR||AL){const sh={shf:[...(pose.shf||[4,4])],sab:[...(pose.sab||[9,9])],el:[...(pose.el||[12,12])],ain:[...(pose.ain||[0,0])]};[[AL,0],[AR,1]].forEach(([A,i])=>{if(A){sh.shf[i]=A.shf;sh.sab[i]=A.sab;sh.el[i]=A.el;sh.ain[i]=A.ain}});pose={...pose,...sh}}
 if(o.sit&&o.pose){const sp=RIG.PO.sit(t,id);pose={...pose,gr:sp.gr,y:sp.y,hip:sp.hip,knee:sp.knee,hab:sp.hab,lean:(pose.lean||0)+sp.lean}}
 if(o.tilt!=null)pose.tilt=(pose.tilt||0)+o.tilt;if(o.nod)pose.hnod=(pose.hnod||0)+o.nod*3;if(o.hyaw!=null)pose.hyaw=o.hyaw;
 if(o.still){pose.tilt=o.tilt||0}
 const def=o.def||{};let yw=o.yaw!=null?o.yaw:(o.walking&&o.flip?o.flip*72:0);
 if(MREC){MOT.rec(k,x,y,z,o,pose,yw,p,ku);const Sk=RIG.skel(C.rk||'CIB',{pose,yaw:yw,outfit:C.outfit}),sx=p[0]+(o.dx||0),sy=p[1]+(o.dy||0);C.sp=[sx,sy,ku/.674,p[2]];C.hd=[sx+Sk.head[0]*ku,sy+Sk.head[1]*ku,Sk.head[2]*ku];C.Q=Sk.Q;C.ku=ku;return}
 const ox=A?A.dx:0,oy=A?A.dy:0,rot=A?A.rot:(o.rot||0);if(A){pose=MOT.pose(A);yw=A.yaw}
 let svg=RIG.charSVG(C.rk||'CIB',{pose,yaw:yw,face:f,outfit:C.outfit,hold:o.hold,zo:A?A.zo:null,hsg:A?A.hsg:0});const Q=RIG.RIGOUT.Q,HR=RIG.RIGOUT.head;
 if(o.pr)svg+=o.pr(Q,HR,t);
 // objetos antigos desenhados em coordenadas do boneco antigo: presos na cabeca
 if(o.extra){const s=HR[2]/66;svg+=`<g transform="translate(${R2(HR[0])} ${R2(HR[1])}) scale(${R2(s,3)}) translate(0 235)">${o.extra}</g>`}
 C.in.innerHTML=svg;C.ex.innerHTML='';C.bk.innerHTML=o.back||'';
 const bob=A?0:(o.bobv!=null?o.bobv*.5:0);
 C.g.setAttribute('transform',`translate(${R2(p[0]+(o.dx||0)+ox)} ${R2(p[1]+bob+(o.dy||0)+oy)}) scale(${R2(ku*(o.sx||1)*(o.sq?o.sq.sx:1),4)} ${R2(ku*(o.sy||1)*(o.sq?o.sq.sy:1),4)}) rotate(${R2(rot,2)})`);
 C.g.style.display='';C.g.style.opacity=o.op??1;C.z=o.zz??p[2];C.top=o.top;C.k=k;C.hf=o.hf;C.nolit=1;C.sit=o.sit?1:0;C.tint=o.tint;
 const sx=p[0]+(o.dx||0)+ox,sy=p[1]+(o.dy||0)+oy;C.sp=[sx,sy,ku/.674,p[2]];C.hd=[sx+HR[0]*ku,sy+HR[1]*ku,HR[2]*ku];C.Q=Q;C.ku=ku;
 FR.push(C);if(o.shd||(!o.px&&!o.sit&&y<.4&&!o.noshd&&(o.op??1)>.3))SHD.push([sx,sy,ku/.674,o.op??1])}
function sprite(svg,x,y,sc,z,sl='C',rot=0,op=1,top=0){const C=CHS[sl];C.in.innerHTML=svg;C.ex.innerHTML='';C.bk.innerHTML='';C.nolit=1;C.hf=0;C.sp=null;C.tint=0;C.g.setAttribute('transform',`translate(${R2(x)} ${R2(y)}) scale(${R2(sc,4)}) rotate(${R2(rot,2)})`);C.g.style.display='';C.g.style.opacity=op;C.z=z;C.k='C';C.top=top;FR.push(C)}
const sh1=(t,tm,dk=6)=>{let m=0;tm.forEach(b=>{const d=t-b;if(d>=0)m=Math.max(m,Math.exp(-d*dk))});return m};
const pop=(t,b)=>{const d=t-b;return d<0?0:1+.35*Math.exp(-d*7)*cs(d*30)};
const ob=(t,t0,d=.3)=>{const x=(t-t0)/d;if(x<=0)return 0;if(x>=1)return 1;const c=1.9,y=x-1;return 1+(c+1)*y*y*y+c*y*y};
// ciclo de caminhada com pernas, bracos, quique e inclinacao (sem deslizar: avanco = passo)
const walk=(t,s=9,k=1)=>({pose:RIG.PO.walk(t*s,k),walking:1,bobv:-8*(1-ab(cs(t*s)))*k});
const SQ=(t0,k=1)=>{const d=GT-t0;if(d<-.1||d>.7)return{sx:1,sy:1};if(d<0){const a=sn((d+.1)/.1*Math.PI/2);return{sx:1+.05*a*k,sy:1-.07*a*k}}const e=Math.exp(-d*8)*cs(d*24);return{sx:1-.06*e*k,sy:1+.09*e*k}};
const P3=(x,y,z,sc=1)=>{const p=pj(CSH.pl.VP,x,y,z);return[p[0],p[1],KU*(H/2)/(CSH.pl.tf*p[2])*sc*(PLS[CSH.plate]||1.08),p[2]]};
const SWEAT=(x,y,a=1)=>`<path transform="translate(${R2(x)} ${R2(y)})" d="M0-20Q14 4 0 14Q-14 4 0-20Z" fill="#9ad0ff" opacity="${R2(a,2)}" ${S4}/>`;
const fw=s=>{FX.fw=(FX.fw||'')+s},ui=s=>{FX.ui=(FX.ui||'')+s},aw=s=>{FX.aw=(FX.aw||'')+s};
const eyeP=k=>{const h=CHS[k].hd;return h?[h[0],h[1]]:[CX,CY]},headP=k=>{const h=CHS[k].hd;return h?[h[0],h[1]-h[2]*1.05]:[CX,CY]},chestP=k=>{const C=CHS[k];if(!C.Q)return[CX,CY];const N=C.Q.N,P=C.Q.P;return[C.sp[0]+(N[0]*.6+P[0]*.4)*C.ku,C.sp[1]+(N[1]*.6+P[1]*.4)*C.ku]},handP=(k,i)=>{const C=CHS[k];const W=C.Q[i?'WR':'WL'];return[C.sp[0]+W[0]*C.ku,C.sp[1]+W[1]*C.ku]};
// ---------- CAMERA (keyframes [t, zoom, pan x, pan y, roll]) ----------
const camA=K=>{let i=0;while(i<K.length-1&&GT>=K[i+1][0])i++;const a=K[i],b=K[i+1];let v;
 if(!b||GT<a[0]||b[5]==='c')v=a.slice(1,5);else{const w=(b[5]==='l'?(x=>cl(x)):eio)((GT-a[0])/(b[0]-a[0]));v=[1,2,3,4].map(j=>lp(a[j]||0,b[j]||0,w))}
 const z=Math.max(v[0],.012+.034*Math.abs(v[3]||0)),mx=Math.max(0,CX*z-12),my=Math.max(0,CY*z-12);
 FX.cz=z;FX.cpn=[Math.max(-mx,Math.min(mx,v[1])),Math.max(-my,Math.min(my,v[2]))];FX.roll=v[3]||0};
// enquadra um ponto da cena (x,y) com zoom z: devolve o pan que centraliza o ponto
const foc=(x,y,z)=>{const S=1+z*1.06;return[-(x-CX)*S,-(y-CY)*S]};
const camF=(x,y,z,r=0)=>{const f=foc(x,y,z);camA([[0,z,f[0],f[1],r]])};
// ---------- TRANSICOES ----------
const TDUR=.3;
const trans=(gt,sh)=>{const R={dx:0,dy:0,s:1,fl:0,col:'255,255,255',r:0,blk:0,wipe:null};const i=SH.indexOf(sh),nx=SH[i+1];
 const ap=(type,p,io)=>{const e=p*p;
  if(type=='wl'||type=='wr'){const dr=(type=='wl'?-1:1)*(io=='out'?1:-1);R.s=1+.2*e;R.dx=dr*e*260;R.r=dr*e*1.2}
  else if(type=='wu'){const dr=io=='out'?-1:1;R.s=1+.2*e;R.dy=dr*e*200}
  else if(type=='zoom'){R.s=1+.45*e}
  else if(type=='pull'){R.s=1-.12*e}
  else if(type.startsWith('flash')){R.s=1+.05*e;R.fl=Math.min(.42,e*.6);R.col=type=='flashO'?'255,190,110':type=='flashB'?'160,210,255':'255,255,255'}
  else if(type=='dip'){R.blk=Math.max(R.blk,e*.96)}
  else if(type=='smoke'){R.smk=Math.max(R.smk||0,1-p)}};
 const dI=sh.tin=='dip'||sh.tin=='smoke'?.45:TDUR,ti=gt-sh.t0;if(sh.tin&&ti<dI)ap(sh.tin,1-ti/dI,'in');
 const dO=nx&&(nx.tin=='dip'||nx.tin=='smoke')?.45:TDUR;if(nx&&nx.tin&&gt>sh.t1-dO)ap(nx.tin,(gt-(sh.t1-dO))/dO,'out');
 if(sh.tin=='smoke'&&ti<.45)R.smkp=ti/.45;else if(nx&&nx.tin=='smoke'&&gt>sh.t1-.45)R.smkp=(gt-(sh.t1-.45))/.45-1;
 return R};
// ---------- LUZ DOS PERSONAGENS 2D (integracao com o cenario) ----------
const LIT={qto:{amb:[1,.98,1],rim:[255,240,210],d:[-1,-.6],sh:.28,ri:.75},qtoN:{amb:[.62,.6,.86],rim:[255,190,120],d:[-1,-.4],sh:.42,ri:.9},
 coz:{amb:[1,.98,.94],rim:[255,236,200],d:[1,-.7],sh:.26,ri:.8},sal:{amb:[1,.97,.94],rim:[255,236,205],d:[-1,-.6],sh:.27,ri:.75},
 salE:{amb:[1,.86,.78],rim:[255,170,95],d:[-1,-.35],sh:.36,ri:1},salN:{amb:[.6,.6,.84],rim:[255,185,120],d:[.3,-1],sh:.42,ri:.85},
 por:{amb:[.98,.98,1],rim:[255,230,190],d:[-1,-.5],sh:.3,ri:.75},porA:{amb:[.98,.96,.96],rim:[255,214,150],d:[0,-.6],sh:.3,ri:1},
 ter:{amb:[.78,.78,.98],rim:[150,190,255],d:[-1,-.7],sh:.45,ri:1},terE:{amb:[1,.84,.78],rim:[255,160,90],d:[1,-.4],sh:.36,ri:1},
 casa:{amb:[1,1,1],rim:[255,240,200],d:[1,-.8],sh:.3,ri:.6},mind:{amb:[.85,.9,1.05],rim:[140,220,255],d:[0,-1],sh:.2,ri:1},cos:{amb:[.86,.92,1.08],rim:[110,200,255],d:[0,-1],sh:.3,ri:1}};
const litOf=k=>LIT[k]||LIT[k&&k.replace(/[A-Z]$/,'')]||LIT[k&&k.replace(/[A-Z]+$/,'')]||LIT.cos;
document.body.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute"><filter id="lit" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB">
<feColorMatrix id="litA" in="SourceGraphic" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0" result="tint"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="4" result="erb"/><feComponentTransfer in="erb" result="er"><feFuncA type="linear" slope="10" intercept="-8.8"/></feComponentTransfer>
<feOffset id="litO1" in="er" dx="0" dy="0" result="o1"/><feComposite in="er" in2="o1" operator="out" result="rimM"/><feGaussianBlur in="rimM" stdDeviation="1.6" result="rimB"/>
<feFlood id="litR" flood-color="rgb(255,200,120)" flood-opacity=".8"/><feComposite in2="rimB" operator="in" result="rim"/>
<feOffset id="litO2" in="er" dx="0" dy="0" result="o2"/><feComposite in="er" in2="o2" operator="out" result="shM"/><feGaussianBlur in="shM" stdDeviation="9" result="shB"/><feComposite in="shB" in2="er" operator="in" result="shC"/>
<feFlood id="litS" flood-color="rgb(30,10,50)" flood-opacity=".3"/><feComposite in2="shC" operator="in" result="shd"/>
<feMerge><feMergeNode in="tint"/><feMergeNode in="shd"/><feMergeNode in="rim"/></feMerge></filter>
<filter id="litT" color-interpolation-filters="sRGB"><feColorMatrix id="litTA" type="matrix" values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 1 0"/></filter></svg>`);
let LITK='';const setLit=L=>{const k=JSON.stringify(L);if(k==LITK)return;LITK=k;const a=L.amb,n=Math.hypot(L.d[0],L.d[1])||1,dx=L.d[0]/n,dy=L.d[1]/n;
 $('litA').setAttribute('values',`${a[0]} 0 0 0 0 0 ${a[1]} 0 0 0 0 0 ${a[2]} 0 0 0 0 0 1 0`);$('litTA').setAttribute('values',`${a[0]} 0 0 0 0 0 ${a[1]} 0 0 0 0 0 ${a[2]} 0 0 0 0 0 1 0`);
 $('litO1').setAttribute('dx',R2(-dx*7));$('litO1').setAttribute('dy',R2(-dy*7));$('litR').setAttribute('flood-color',`rgb(${L.rim.join()})`);$('litR').setAttribute('flood-opacity',R2(L.ri*.62,2));
 $('litO2').setAttribute('dx',R2(dx*34));$('litO2').setAttribute('dy',R2(dy*34));$('litS').setAttribute('flood-opacity',L.sh)};
const mixLit=(A,B,k)=>({amb:A.amb.map((v,i)=>lp(v,B.amb[i],k)),rim:A.rim.map((v,i)=>Math.round(lp(v,B.rim[i],k))),d:A.d.map((v,i)=>lp(v,B.d[i],k)),sh:lp(A.sh,B.sh,k),ri:lp(A.ri,B.ri,k)});
// ---------- PLANOS ----------
const SH=[];const shot=(plate,t0,f,tin,o={})=>SH.push({plate,t0,f,tin,...o});
const C=CHS;
const finalize=()=>{SH.sort((a,b)=>a.t0-b.t0);SH.forEach((s,i)=>{s.t1=i<SH.length-1?SH[i+1].t0:TOTAL+1})};
let XF={s:1,dx:0,dy:0,cr:1,sr:0};
const zpS=(x,y)=>{const X=(x-CX)*XF.s,Y=(y-CY)*XF.s;return[CX+XF.dx+X*XF.cr-Y*XF.sr,CY+XF.dy+X*XF.sr+Y*XF.cr]};
// ---------- RENDER DE UM QUADRO ----------
const load=(im,src)=>new Promise(r=>{if(im.getAttribute('src')==src)return r();im.onload=()=>{im.decode().catch(()=>{}).then(()=>{im.dataset.ok=1;r()})};im.onerror=()=>{im.dataset.ok='';r()};im.src=src});  // decodificada antes do quadro (troca de cenario nunca sai em branco)
const setOp=(id,a)=>{const e=$(id);if(a<=.002||!e.dataset.ok){e.style.display='none';return}e.style.display='block';e.style.opacity=R2(Math.min(1,a),3)};
const LITM=new Map();
// ---------- CAMERA AUTOMATICA: personagens grandes na tela (como no Mahoraga) ----------
// Para cada plano com cenario, amostra o plano 5 vezes por segundo, mede a caixa dos personagens visiveis e calcula
// zoom e centro para que eles ocupem ~3/4 da altura do quadro. Os valores sao suavizados no tempo (gaussiana de 0,5 s):
// a camera acompanha quem anda e abre aos poucos quando um clone aparece. Closes ja definidos no plano sao mantidos.
const AFR=.74,AMAXS=2.7,AUTO=new Map();
const bbox=()=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,n=0;FR.forEach(C=>{if(C.k=='C'||!C.hd||!C.sp||(+C.g.style.opacity)<.3)return;const h=C.hd;const top=h[1]-h[2]*1.35,bot=C.sit?h[1]+h[2]*4.2:C.sp[1]+h[2]*.2;x0=Math.min(x0,h[0]-h[2]*2.3);x1=Math.max(x1,h[0]+h[2]*2.3);y0=Math.min(y0,top);y1=Math.max(y1,bot);n++});return n?[x0,y0,x1,y1]:null};
const autoSample=sh=>{const dur=Math.min(sh.t1,TOTAL)-sh.t0,n=Math.max(2,Math.ceil(dur*5)),S=[];
 for(let i=0;i<=n;i++){const t=sh.t0+dur*i/n;GT=t;FX={};FR=[];SHD=[];try{sh.f(t-sh.t0,cl((t-sh.t0)/(sh.t1-sh.t0)))}catch(e){}const b=bbox();if(!b){S.push(null);continue}
  const bh=Math.max(60,b[3]-b[1]),bw=Math.max(60,b[2]-b[0]);let s=Math.min(AFR*H/bh,.9*W/bw);s=Math.max(1,Math.min(AMAXS,s));S.push([t,(s-1)/1.06,(b[0]+b[2])/2,(b[1]+b[3])/2])}
 return S};
const autoAt=(sh,t)=>{let S=AUTO.get(sh);if(!S){S=autoSample(sh);AUTO.set(sh,S)}let w=0,z=0,x=0,y=0;S.forEach(s=>{if(!s)return;const k=Math.exp(-((s[0]-t)**2)/(2*.5*.5));w+=k;z+=k*s[1];x+=k*s[2];y+=k*s[3]});return w>1e-3?[z/w,x/w,y/w]:null};
const applyAuto=(sh,gt,u)=>{if(!sh.plate||sh.wide||FX.noauto)return;const A=autoAt(sh,gt);if(!A)return;const zs=FX.cz||0;let z=A[0]*(1+.05*u);if(z<=zs+.02)return;
 const ax=FX.ax!=null?FX.ax:sh.ax!=null?sh.ax:CX,ay=CY+12,S=1+z*1.06;const px=-(A[1]-CX)*S+(ax-CX),py=-(A[2]-CY)*S+(ay-CY);const mx=Math.max(0,CX*z-12),my=Math.max(0,CY*z-12);
 FX.cz=z;FX.cpn=[Math.max(-mx,Math.min(mx,px+6*sn(gt*.4))),Math.max(-my,Math.min(my,py))]};
window.F=async gt=>{GT=gt;const sh=SH.find(s=>gt>=s.t0&&gt<s.t1)||SH[SH.length-1];
 if(sh!=CSH){CSH=sh;sh.pl=sh.plate?getPl(sh.plate):{VP:getPl('qto').VP,tf:Math.tan(.31),cam:{}};
  if(sh.plate){const P=`${PDIR}/${sh.plate}`,al=sh.alt;const L=[];for(const y of 'AB'){L.push(load($('i'+y),`${P}_${y}.png`),load($('i'+y+'b'),`${P}_${y}b.webp`));
    if(al)L.push(load($('i'+y+'x'),`${PDIR}/${al}_${y}.png`),load($('i'+y+'xb'),`${PDIR}/${al}_${y}b.webp`));else{$('i'+y+'x').dataset.ok='';$('i'+y+'xb').dataset.ok=''}}
   await Promise.all(L);$('LA').style.display=$('LB').style.display=''}else{$('LA').style.display=$('LB').style.display='none';if(/ROOFSET/.test(sh.f.toString())&&!TER.ok&&!window.NOTER)await TER.load();if(/MINDSET/.test(sh.f.toString())&&!MIMG.complete)await MIMG.decode().catch(()=>{})}}
 const pre=()=>{const zb=FX.cz||0,pn=FX.cpn||[0,0],Tn=trans(gt,sh),sk=FX.shake||0,z0=(1+zb+(FX.punch||0))*Tn.s-1,
  dx=sk*sn(gt*71)+sk*.5*sn(gt*143+2)+pn[0]+Tn.dx+(FX.still?0:4*sn(gt*.31)+2.5*sn(gt*.77)),dy=sk*sn(gt*59+1)+sk*.5*sn(gt*131)+pn[1]+Tn.dy+(FX.still?0:3*sn(gt*.27+2)),rl=(FX.roll||0)+Tn.r+(FX.still?0:.2*sn(gt*.5));return{zb,Tn,z0,dx,dy,rl}};
 const t=gt-sh.t0,u=cl(t/(sh.t1-sh.t0));
 RIG.setLite(RIGLIT(litOf(sh.lit||sh.plate||'cos')));if(window.MOTON&&!MOT.CACHE.has(sh)){MOT.build(sh);GT=gt}if(sh.plate&&!sh.wide&&!AUTO.has(sh)){AUTO.set(sh,autoSample(sh));GT=gt}for(let pass=0;pass<3;pass++){FX={};FR=[];SHD=[];for(const k in CHS)CHS[k].g.style.display='none';sh.f(t,u);applyAuto(sh,gt,u);const q=pre(),ra=q.rl*Math.PI/180;XF={s:1+q.z0*1.06,dx:q.dx,dy:q.dy,cr:cs(ra),sr:sn(ra)}}
 const {zb,Tn,z0,dx,dy,rl}=pre();
 FR.sort((a,b)=>b.z-a.z).forEach(c=>(c.top?cw2:cw).appendChild(c.g));
 const LI=FX.lit||litOf(sh.lit||sh.plate||'cos');setLit(LI);const sdx=-LI.d[0]*.5;
 $('sg').innerHTML=SHD.map(([x,y,k,o])=>`<ellipse cx="${R2(x+sdx*60*k)}" cy="${R2(y+4*k)}" rx="${R2(95*k)}" ry="${R2(18*k)}" transform="rotate(${R2(sdx*6)} ${R2(x)} ${R2(y)})" fill="rgba(10,0,25,${R2(.38*(LI.sh/.35)*o,2)})"/>`).join('');
 $('sg2').innerHTML=SHD.map(([x,y,k,o])=>`<ellipse cx="${R2(x)}" cy="${R2(y+2*k)}" rx="${R2(58*k)}" ry="${R2(9*k)}" fill="rgba(5,0,15,${R2(.55*o,2)})"/>`).join('');
 $('aw').innerHTML=FX.aw||'';$('fw').innerHTML=FX.fw||'';
 FR.forEach(c=>{const kk=c.sp?c.sp[2]:1,ar=260*420*kk*kk*(XF.s*RS)**2;const lk=CSH.t0+'|'+(c.k||'');if(!LITM.has(lk))LITM.set(lk,window.LITPRE&&lk in window.LITPRE?window.LITPRE[lk]:ar>5e6);let f=c.nolit?'':LITM.get(lk)?'url(#litT)':'url(#lit)';
  if(c.hf)f='brightness(2.6) saturate(.15)';
  else if(c.tint)f+=' '+c.tint;
  else if(c.k!='C'&&CSH.plate&&c.sp&&c.sp[3]>6){const k=cl((c.sp[3]-6)/8);f+=` saturate(${R2(1-.35*k,2)}) brightness(${R2(1-.12*k,2)})`}
  c.g.style.filter=f.trim()||'none'});
 bg.clearRect(0,0,W,H);if(FX.bg)FX.bg(bg);
 const ox=`${R2(dx,2)}px,${R2(dy,2)}px`;
 $('LA').style.transform=`translate(${ox}) scale(${R2(1+z0,5)}) rotate(${R2(rl,3)}deg)`;$('SV').style.transform=$('SV2').style.transform=`translate(${ox}) scale(${R2(1+z0*1.06,5)}) rotate(${R2(rl,3)}deg)`;$('LB').style.transform=`translate(${ox}) scale(${R2(1+z0*1.16,5)}) rotate(${R2(rl,3)}deg)`;
 $('BG').style.transform=FX.bgfix?'none':`translate(${R2(dx*.5,2)}px,${R2(dy*.5,2)}px) scale(${R2(1+z0*.5,4)}) rotate(${R2(rl*.5,3)}deg)`;
 // cenario: profundidade de campo e variante (outra luz do mesmo lugar) trocadas por opacidade
 const dof=FX.dof!=null?FX.dof:(sh.plate?Math.min(3.5,Math.max(0,(zb-.55)*5)):0),db=cl(dof/6),xv=sh.alt?cl(FX.alt??0):0,b3=Math.min(1,db*3);
 for(const y of 'AB'){const full=xv>.999;setOp('i'+y+'b',full?0:b3);setOp('i'+y,full?0:1-db);setOp('i'+y+'xb',xv*b3);setOp('i'+y+'x',xv*(1-db))}
 const bri=FX.dark?`brightness(${R2(1-FX.dark,3)})`:'';
 $('LA').style.filter=bri||'none';$('LB').style.filter=bri||'none';$('SV').style.filter=FX.darkC?`brightness(${R2(1-FX.darkC,3)})`:'none';
 const c=oc;c.clearRect(0,0,W,H);
 c.globalCompositeOperation='lighter';
 const glow=(x,y,r,col,al)=>{if(al<=0||r<=0)return;const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,`rgba(${col},${Math.min(1,al)})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)};
 (FX.gl||[]).forEach(g=>glow(...g));
 (FX.gls||[]).forEach(([x,y,r,col,al])=>{const p=zpS(x,y);glow(p[0],p[1],r*XF.s,col,al)});
 // raios de luz volumetricos (luz da janela, etc): [x,y,angulo,abertura,comprimento,cor,alfa]
 (FX.beams||[]).forEach(([x,y,an,sp,L,col,a])=>{const p=zpS(x,y);for(let i=0;i<7;i++){const q=an+(i-3)/3*sp+.03*sn(gt*.4+i*1.7),w=.025+.03*rnd(i,4.4),l=L*XF.s*(.7+.3*rnd(i,6.6));const g2=c.createRadialGradient(p[0],p[1],0,p[0],p[1],l);g2.addColorStop(0,`rgba(${col},${R2(a*(.5+.5*rnd(i,1.3))*(.8+.2*sn(gt*.7+i)),3)})`);g2.addColorStop(1,`rgba(${col},0)`);c.fillStyle=g2;c.beginPath();c.moveTo(p[0],p[1]);c.arc(p[0],p[1],l,q-w,q+w);c.closePath();c.fill()}});
 // particulas (poeira na luz, faiscas de chakra): [x,y,R,n,cor,alfa,tipo,vel]
 (FX.pf||[]).forEach(([x,y,R,n,col,a,kind,sp=1])=>{const p=zpS(x,y),RR=R*XF.s,tt=gt;for(let i=0;i<n;i++){const ph=(tt*(.08+.12*rnd(i,3.3))*sp+rnd(i,7.7))%1,an=rnd(i,12.9)*6.283+(kind=='orbit'?tt*(.6+rnd(i,2.1))*sp:0);let px,py;
  if(kind=='rise'){px=p[0]+(rnd(i,5.1)-.5)*RR*2+10*sn(tt*2+i);py=p[1]+RR*(.6-ph*1.8)}else if(kind=='dust'){px=p[0]+(rnd(i,5.1)-.5)*RR*2+30*sn(tt*.3+i);py=p[1]+(rnd(i,8.3)-.5)*RR*1.2+20*sn(tt*.21+i*2)}else if(kind=='in'){const r=RR*(1-ph);px=p[0]+cs(an)*r;py=p[1]+sn(an)*r}else if(kind=='out'){const r=RR*ph;px=p[0]+cs(an)*r;py=p[1]+sn(an)*r}else{const r=RR*(.55+.45*rnd(i,9.9));px=p[0]+cs(an)*r;py=p[1]+sn(an)*r*.45}
  const s=(1.5+3.5*rnd(i,4.4))*Math.max(.6,XF.s*.6),al=a*sn(ph*3.14)*(kind=='dust'?.6+.4*sn(tt*1.3+i):.5+.5*ab(sn(tt*5+i)));glow(px,py,s*4,col,al*.45);c.fillStyle=`rgba(255,250,235,${R2(al,3)})`;c.fillRect(px-s/2,py-s/2,s,s)}});
 (FX.flare||[]).forEach(([x,y,a,col='255,210,150'])=>{if(a<=0)return;const p=zpS(x,y);glow(p[0],p[1],180*a,'255,245,225',.7*a);c.save();c.translate(p[0],p[1]);c.scale(9,.12);glow(0,0,110,col,.8*a);c.restore();for(let k=1;k<4;k++){const gx=lp(p[0],CX,k*.5),gy=lp(p[1],CY,k*.5);glow(gx,gy,30+k*25,col,.15*a)}});
 c.globalCompositeOperation='source-over';
 if(FX.tint){c.fillStyle=`rgba(${FX.tint[0]},${FX.tint[1]},${FX.tint[2]},${FX.tint[3]})`;c.fillRect(0,0,W,H)}
 // grade de cor (sombras azuladas, altas luzes quentes) + vinheta
 const gd=FX.grade2||[40,60,200,.1,255,140,70,.06];let gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,`rgba(${gd[0]},${gd[1]},${gd[2]},${gd[3]})`);gr.addColorStop(1,`rgba(${gd[4]},${gd[5]},${gd[6]},${gd[7]})`);c.fillStyle=gr;c.fillRect(0,0,W,H);
 const vg=FX.vig!=null?FX.vig:.45;gr=c.createRadialGradient(CX,CY,H*.35,CX,CY,W*.62);gr.addColorStop(0,'rgba(5,0,20,0)');gr.addColorStop(1,`rgba(4,0,18,${vg})`);c.fillStyle=gr;c.fillRect(0,0,W,H);
 // faixas de cinema (letterbox) nos momentos dramaticos
 if(FX.lbox>0){const h=FX.lbox*92;c.fillStyle='#000';c.fillRect(0,0,W,h);c.fillRect(0,H-h,W,h)}
 for(let i=0;i<300;i++){const x=rnd(i+gt*97,1.7)*W,y=rnd(i+gt*31,8.3)*H;c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(0,0,0,.045)';c.fillRect(x,y,2,2)}
 const fl=Math.min(.42,Math.max(Tn.fl,(FX.flash||0)*.6));if(fl>0){c.fillStyle=`rgba(${(FX.flash||0)*.6>Tn.fl?(FX.flcol||'255,255,255'):Tn.col},${fl})`;c.fillRect(0,0,W,H)}
 const bk=Math.max(FX.black||0,Tn.blk||0);if(bk>0){c.fillStyle=`rgba(${FX.blkcol||'2,2,8'},${cl(bk)})`;c.fillRect(0,0,W,H)}
 if(Tn.smkp!=null)ui(SMOKEWIPE(Tn.smkp));
 $('UI').innerHTML=FX.ui||'';$('st').style.filter=FX.grade||'none'};
