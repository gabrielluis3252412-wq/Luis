// Renderiza os quadros em frames/ (JPEG). Uso: node render.js [processos=4] [fps=60] [escala=2] [inicio] [fim]
// escala 2 = 2160x3840 (4K vertical). Cada quadro e uma funcao pura do tempo, entao os processos se intercalam.
// OUT=pasta node render.js ...  grava em outra pasta (para comparar duas renderizacoes).
const {chromium}=require('playwright'),fs=require('fs');
const NW=+(process.argv[2]||4),FPS=+(process.argv[3]||60),D=+(process.argv[4]||2),A=process.argv[5],B=process.argv[6];
const OUT=process.env.OUT||__dirname+'/frames';fs.mkdirSync(OUT,{recursive:true});
// o Chrome so entrega o quadro depois de terminar todas as etapas de pintura (nada de pedaco faltando sob carga)
const ARGS=['--run-all-compositor-stages-before-draw'];
let N=0,I0=0,done=0,T0=Date.now();
async function work(w){let i=I0+w;while(i<N){const b=await chromium.launch({args:ARGS});const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:D});
 await pg.addInitScript(([d,g])=>{window.RS=d;if(g)window.G3S=+g},[D,process.env.G3S||0]);pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto('file://'+__dirname+'/story.html');await pg.evaluate(()=>document.fonts.ready);const cdp=await pg.context().newCDPSession(pg);
 let n=0;while(i<N&&n<200){const f=`${OUT}/${String(i).padStart(5,'0')}.jpg`;if(!fs.existsSync(f)){await pg.evaluate(t=>F(t),i/FPS);await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0)))));
   const r=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,optimizeForSpeed:true,clip:{x:0,y:0,width:1080,height:1920,scale:D}});fs.writeFileSync(f+'.tmp',Buffer.from(r.data,'base64'));fs.renameSync(f+'.tmp',f);done++;
   if(done%100==0){const el=(Date.now()-T0)/1000;console.log(`${done} quadros em ${el.toFixed(0)} s (${(el/done).toFixed(2)} s/quadro)`)}}
  i+=NW;n++}
 await b.close()}}
(async()=>{const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+__dirname+'/story.html');const T=await pg.evaluate(()=>TOTAL);await b.close();
 N=Math.round(T*FPS);if(A!=null)I0=+A;if(B!=null)N=Math.min(N,+B);console.log('duracao',T,'s ->',Math.round(T*FPS),'quadros a',FPS,'fps; renderizando',I0,'a',N-1);
 await Promise.all([...Array(NW).keys()].map(work));console.log('OK',((Date.now()-T0)/1000).toFixed(0),'s')})();
