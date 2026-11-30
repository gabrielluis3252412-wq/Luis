// Capa do YouTube montada com o proprio motor do filme (terraco 3D a noite, personagens do rig).
// uso: node capa.js <saida.png> [variante]
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const out=process.argv[2],V=process.argv[3]||'a';const dir='/home/user/Luis/clones-das-sombras';
 const b=await chromium.launch({args:['--run-all-compositor-stages-before-draw','--allow-file-access-from-files']});const D=4/3;
 const pg=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:D});await pg.addInitScript(d=>{window.RS=d},D);
 pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()=='error')console.log('CONSOLE',m.text())});
 await pg.goto('file://'+dir+'/story.html');await pg.evaluate(()=>document.fonts.ready);
 await pg.evaluate(V=>{window.MOTON=0;const T0=3000;
  // clones atras e dos lados (fileiras que somem na distancia), cada um com uma cara
  const MO=['grin','wow','smirk','happy','awe','cool','grin','wow','happy','smirk','awe','cool','grin','wow'];
  const POS=[];[[-1.7,-.9],[1.75,-1.0],[-.95,-2.0],[.85,-2.1],[-2.6,-2.2],[2.55,-2.4],[-1.8,-3.3],[0,-3.4],[1.75,-3.4],[-3.3,-3.6],[3.2,-3.8],[-.9,-4.6],[.95,-4.7],[-2.5,-5.0],[2.4,-5.1],[0,-5.9],[-1.6,-6.2],[1.6,-6.3],[-3.4,-6.4],[3.3,-6.6]].forEach((p,i)=>POS.push([p[0],p[1],i]));
  const f=(t,u)=>{GT=T0+1.2;
   setCam([-.78,.86,2.0],[-.36,1.07,-.2],.62);ROOFSET(0,{pa:.6});FX.vig=.35;
   put('CIB',.12,0,0,{...ACT.seal(GT,0,1,0),m:'focus',brow:4,still:1,yaw:-8});
   const e=eyeP('CIB'),p=CHS.CIB.sp;(FX.gls=FX.gls||[]).push([e[0]-25*p[2],e[1],42*p[2],'150,230,255',.26],[e[0]+25*p[2],e[1],42*p[2],'150,230,255',.26]);
   POS.forEach(([x,z,i])=>put('K'+i,x,0,z,{m:MO[i%MO.length],still:1,look:[-x*2,0],aR:i%5==1?-120:undefined,yaw:x*-6}));
   // algumas nuvens de fumaca ainda se abrindo (clones acabando de aparecer)
   {const Q=CHS.CIB.Q,k=CHS.CIB.ku,sp=CHS.CIB.sp,hx=sp[0]+(Q.WL[0]+Q.WR[0])/2*k,hy=sp[1]+(Q.WL[1]+Q.WR[1])/2*k;FX.gls.push([hx,hy-10*k,60*k,'120,210,255',.22])}
  };
  SH.push({plate:null,t0:T0,t1:T0+5,f,lit:'ter'});
 },V);
 await pg.evaluate(()=>F(3001.2));await pg.waitForTimeout(400);await pg.evaluate(()=>F(3001.2));
 await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,50)))));
 const cdp=await pg.context().newCDPSession(pg);const r=await cdp.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1920,height:1080,scale:D}});
 fs.writeFileSync(out,Buffer.from(r.data,'base64'));await b.close();console.log('ok',out)})();
