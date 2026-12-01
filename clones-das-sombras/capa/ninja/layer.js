// Camadas de personagens para a capa "E SE VOCE FOSSE UM NINJA?", desenhadas com o rig do filme.
// Fundo transparente (sem a camada de luz uniforme), 2560x1440. Tambem grava a posicao da cabeca/olhos.
// uso: node layer.js <camada> <saida.png>   camadas: hero | clones | sil
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const [layer,out]=process.argv.slice(2);const dir='/home/user/Luis/clones-das-sombras';
 const b=await chromium.launch({args:['--run-all-compositor-stages-before-draw','--allow-file-access-from-files']});const D=4/3;
 const pg=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:D});await pg.addInitScript(d=>{window.RS=d},D);
 pg.on('pageerror',e=>console.log('ERR',e.message));
 await pg.goto('file://'+dir+'/story.html');await pg.evaluate(()=>document.fonts.ready);
 const info=await pg.evaluate(([layer,FACE,process_dx,process_dy])=>{window.MOTON=0;const T0=3000;let INFO={};
  const f=(t,u)=>{GT=T0+1.2;FX.still=1;FX.vig=0;
   if(layer=='hero'){
    // heroi: camera baixa (olha de baixo para cima), selo dos clones, inclinado para a frente
    setCam([0,.72,1.72],[0,1.3,0],.62);
    const s=ACT.seal(GT,0,1,0);
    put('CIB',0,0,0,{...s,m:'focus',face:JSON.parse(FACE),still:1,noshd:1,yaw:-6,dx:+(process_dx),dy:+(process_dy),
     pose:{...s.pose,shf:[8,8],el:[104,104],ain:[36,36],lean:8,tilt:-3,hnod:-4,hip:[6,-4],knee:[10,4]}});
    const C=CHS.CIB;INFO={hd:C.hd,sp:C.sp,eye:eyeP('CIB'),ku:C.ku};
   }
   if(layer=='clones'){
    setCam([0,1.0,3.4],[0,1.0,0],.62);
    // clones em acao, atras do heroi: em guarda, saltando, agachado aterrissando, correndo
    const g=RIG.PO.guard(GT,1,1);
    put('K0',1.55,0,-1.1,{pose:{...g,lean:12,knee:[44,28],hip:[38,-6]},yaw:-30,m:'smirk',still:1,noshd:1,look:[-4,0]});
    put('K2',2.55,0,-2.4,{pose:{...RIG.PO.stand(GT,3),lean:30,hip:[80,20],knee:[110,100],shf:[60,-40],sab:[20,30],el:[30,20]},yaw:-55,m:'angry',still:1,noshd:1});
   }
   if(layer=='clone3'){
    setCam([0,1.0,3.4],[0,1.0,0],.62);
    // clone aterrissando agachado (vai para baixo, a esquerda)
    put('K3',0,0,-.35,{pose:{...RIG.PO.stand(GT,4),lean:26,hip:[84,24],knee:[112,96],shf:[70,-30],sab:[24,40],el:[40,20]},yaw:55,m:'grin',still:1,noshd:1});
   }
   if(layer=='sil'){
    // silhuetas de ninjas saltando entre os telhados (vao virar preto no compositor)
    setCam([0,1.0,6],[0,1.4,0],.62);
    const J=(k,x,y,z,yw,a)=>put(k,x,0,z,{pose:{...RIG.PO.stand(GT,a),gr:0,y:y,lean:20,hip:[70,-30],knee:[90,20],shf:[-40,-60],sab:[30,30],el:[20,20]},yaw:yw,m:'focus',still:1,noshd:1});
    J('K4',-1.2,420,-6,80,1);J('K5',1.9,520,-8,80,2);J('K6',3.3,300,-7,70,3);
   }
  };
  SH.push({plate:null,t0:T0,t1:T0+5,f,lit:'terE'});
  document.documentElement.style.background='transparent';document.body.style.background='transparent';
  for(const el of document.querySelectorAll('body *')){const cs=getComputedStyle(el);if(cs.backgroundColor&&cs.backgroundColor!='rgba(0, 0, 0, 0)')el.style.background='transparent'}
  F(T0+1.2);return INFO},[layer,process.env.FACE||'{}',+(process.env.DX||0),+(process.env.DY||0)]);
 await pg.waitForTimeout(300);const info2=await pg.evaluate(()=>{F(3001.2);const C=CHS.CIB;return C&&C.hd?{hd:C.hd,sp:C.sp,eye:eyeP('CIB'),ku:C.ku,RS}:{}});
 await pg.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(r,50)))));
 await pg.screenshot({path:out+'.raw.png',omitBackground:true,type:'png'});await b.close();
 fs.writeFileSync(out+'.json',JSON.stringify(layer=='hero'?info2:{}));
 console.log('ok',out,JSON.stringify(layer=='hero'?info2:{}))})();
