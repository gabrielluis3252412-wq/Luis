// Quarto do filme (cenario qto, com a camada da escrivaninha) e clones fazendo tarefas do dia a dia.
// uso: node room.js <saida.png>
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const out=process.argv[2],MODE=process.argv[3]||'full';const dir='/home/user/Luis/clones-das-sombras';
 const b=await chromium.launch({args:['--run-all-compositor-stages-before-draw','--allow-file-access-from-files']});const D=4/3;
 const pg=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:D});await pg.addInitScript(d=>{window.RS=d},D);
 pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto('file://'+dir+'/story.html');await pg.evaluate(()=>document.fonts.ready);
 await pg.evaluate((MODE)=>{window.MOTON=0;const T0=3000;
  const f=(t,u)=>{GT=T0+1.2;FX.noauto=1;FX.vig=0;FX.still=1;
   // clones: na escrivaninha (notebook), no pufe (lendo), na cama (tablet), no tapete (caixa)
   const NS=MODE=='clones'?{noshd:1}:{};if(MODE!='empty'){
   put('K0',-1.9,0,-1.75,{...ACT.type(GT,0),sit:1,m:'focus',still:1,...NS});
   put('K1',-3.25,0,-2.3,{...ACT.read(GT,1),sit:1,m:'happy',still:1,yaw:25,...NS});
   put('K2',3.0,.3,-1.9,{...ACT.tablet(GT,2),sit:1,m:'grin',still:1,yaw:-20,...NS});
   put('K3',2.05,0,-1.05,{...ACT.carry(GT,3),m:'happy',still:1,yaw:-35,...NS});
   }
   // fumacinha de quem acabou de aparecer
   if(MODE=='full')   [[-3.25,-2.3,1],[3.0,-1.9,2],[2.05,-1.05,3]].forEach(([x,z,i])=>{const q=P3(x,0,z);fw(POOF(q[0]+40*q[2],q[1]-10*q[2],q[2]*.34,GT-.95,i))});
  };
  SH.push({plate:'qto',t0:T0,t1:T0+5,f,lit:'qto'});
 },MODE);
 await pg.evaluate(()=>F(3001.2));await pg.waitForTimeout(500);await pg.evaluate(()=>F(3001.2));
 await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,80)))));
 const cdp=await pg.context().newCDPSession(pg);const r=await cdp.send('Page.captureScreenshot',{format:'png',clip:{x:0,y:0,width:1920,height:1080,scale:D}});
 fs.writeFileSync(out,Buffer.from(r.data,'base64'));await b.close();console.log('ok',out)})();
