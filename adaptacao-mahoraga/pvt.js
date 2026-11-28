// Previa de quadros: node pvt.js [--hd] [--big] 1.5 12 30  -> _pv/pvt.jpg (tempos em segundos)
// --hd = 2160x3840 (4K, igual ao video) | --big = miniaturas maiores (540x960)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const a=process.argv.slice(2),hd=a.includes('--hd'),big=a.includes('--big'),ts=a.filter(x=>!x.startsWith('--')).map(Number),D=hd?2:1;
 const b=await chromium.launch({args:['--run-all-compositor-stages-before-draw']});const pg=await b.newPage({viewport:{width:1080,height:1920},deviceScaleFactor:D});
 await pg.addInitScript(d=>{window.RS=d},D);pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>{if(m.type()=='error'||m.type()=='warning')console.log('CONSOLE',m.text())});
 await pg.goto('file://'+__dirname+'/story.html');await pg.evaluate(()=>document.fonts.ready);
 const cdp=await pg.context().newCDPSession(pg);fs.mkdirSync(__dirname+'/_pv',{recursive:true});
 for(const t of ts){const t0=Date.now();await pg.evaluate(t=>F(t),t);await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,0)))));const t1=Date.now();
  const r=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:88,optimizeForSpeed:true,clip:{x:0,y:0,width:1080,height:1920,scale:D}});fs.writeFileSync(`${__dirname}/_pv/${t.toFixed(2)}.jpg`,Buffer.from(r.data,'base64'));console.log(t.toFixed(2),'quadro',t1-t0,'ms, captura',Date.now()-t1,'ms')}
 await b.close();
 const {execSync}=require('child_process');const L=ts.map(t=>`_pv/${t.toFixed(2)}.jpg`).join(' ');const w=big?540:360,h=big?960:640;
 execSync(`python3 -c "
import sys
from PIL import Image
f=sys.argv[1:];n=len(f);C=min(n,${big?4:6});R=(n+C-1)//C
s=Image.new('RGB',(${w}*C,${h}*R))
for i,p in enumerate(f):s.paste(Image.open(p).resize((${w},${h})),((i%C)*${w},(i//C)*${h}))
s.save('_pv/'+'${process.env.PVO||'pvt'}'+'.jpg',quality=88)" ${L}`,{cwd:__dirname});console.log('ok')})();
