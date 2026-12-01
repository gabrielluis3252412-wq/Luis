// laboratorio dos golpes (teste)
const PL={a:.2,b:.6,c:.78,d:1.1};const P0=[0,0,3];
shot(0,(t,u)=>{const seg=Math.floor(t),tt=t-seg;let eye,tg=[0,1.05,3],pose,sw,saya={},yaw;
 const side=[2.9,1.15,3.2],front=[1.6,1.25,1.4],left=[-2.9,1.15,3.2];
 if(seg<4){eye=seg<2?side:front;const ct=seg%2?tt+1:tt;const c=KEN.cut(ct,PL);pose=KEN.body(ct,PL);sw=KEN.spec(c.key,pose);}
 else if(seg<6){eye=seg<5?front:side;const ct=seg%2?tt+1:tt;const c=KEN.cut(ct,{...PL,from:'chudan',top:'kesaTop',hit:'kesaHit',end:'kesaEnd'});pose=KEN.body(ct,PL);sw=KEN.spec(c.key,pose);}
 else if(seg<8){eye=seg<7?left:front;pose=KEN.body(0,PL);const r=KEN.draw(tt,pose);sw=r.spec;saya=r.saya}
 else{eye=seg<9?front:left;pose=KEN.body(0,PL);const r=KEN.noto(tt,pose);sw=r.spec;saya=r.saya}
 setCam(eye,tg,.78);put('CIB',P0[0],0,P0[2],{pose,sword:sw,saya,m:'focus',yaw:yawW(Math.PI,P0,eye),nomot:1});
 ui(TXT(`seg ${seg} t ${tt.toFixed(2)}`,CX,160,50,'#fff'));
 FX.gl={...WLD.scene({tod:'dia'}),cam:{eye,tg,fov:.78},split:CHS.CIB.sp?CHS.CIB.sp[3]:null,post:{bloom:.4}};FX.nocap=1},{lit:'dia'});
