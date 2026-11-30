// Personagens da capa estilo "pôster de anime": Cibito no centro (selo + sorrisão) e dois clones em pose de ninja.
// Sai com fundo transparente para montar por cima do fundo laranja. uso: node capa2.js <saida.png>
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const out=process.argv[2];const dir='/home/user/Luis/clones-das-sombras';
 const b=await chromium.launch({args:['--run-all-compositor-stages-before-draw','--allow-file-access-from-files']});const D=4/3;
 const pg=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:D});await pg.addInitScript(d=>{window.RS=d},D);
 pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto('file://'+dir+'/story.html');await pg.evaluate(()=>document.fonts.ready);
 await pg.evaluate((FACE)=>{window.MOTON=0;const T0=3000;
  const f=(t,u)=>{GT=T0+1.2;FX.still=1;FX.vig=0;
   setCam([0,1.02,2.3],[0,1.0,0],.6);
   // clones dos lados, um pouco atras, em guarda (agachados, prontos para agir), virados para o centro
   const gL={...RIG.PO.guard(GT,1,1),lean:14,knee:[48,30],hip:[40,-8],shf:[70,30],sab:[30,40],el:[110,80]};
   const gR={...RIG.PO.guard(GT,2,1),lean:14,knee:[30,48],hip:[-8,40],shf:[30,70],sab:[40,30],el:[80,110]};
   put('K0',-.78,0,-.45,{pose:gL,yaw:28,m:'angry',still:1,noshd:1,look:[3,0]});
   put('K1',.8,0,-.45,{pose:gR,yaw:-28,m:'smirk',still:1,noshd:1,look:[-3,0]});
   // Cibito na frente: selo do Kage Bunshin e sorrisao
   const s=ACT.seal(GT,0,1,0);put('CIB',0,0,.25,{...s,m:'grin',face:JSON.parse(FACE),still:1,noshd:1,pose:{...s.pose,shf:[24,24],el:[92,92],ain:[30,30],lean:6,tilt:-4}});
  };
  SH.push({plate:null,t0:T0,t1:T0+5,f,lit:'terE'});
  document.documentElement.style.background='transparent';document.body.style.background='transparent';
  for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if(cs.backgroundColor&&cs.backgroundColor!='rgba(0, 0, 0, 0)')el.style.background='transparent'}
 },process.env.FACE||'{}');
 await pg.evaluate(()=>F(3001.2));await pg.waitForTimeout(300);await pg.evaluate(()=>F(3001.2));
 await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,50)))));
 await pg.screenshot({path:out,omitBackground:true,type:'png'});await b.close();console.log('ok',out)})();
