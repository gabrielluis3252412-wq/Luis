// teste: planos abertos da clareira
[['dia',[3,2.2,15],[0,1.8,0]],['tarde',[-5,1.6,12],[0,2,0]],['noite',[2,1.4,10],[0,2.2,0]],['dia',[0,1.2,7.5],[0,2.6,0]]].forEach(([tod,eye,tg],i)=>shot(i,(t,u)=>{setCam(eye,tg,.8);
 put('CIB',.3,0,3.2,{pose:{...RIG.PO.stand(t,1),...STANCE.idle(t)},saya:{sheathed:1},m:'focus',yaw:200,nomot:1});
 FX.gl={...WLD.scene({tod}),cam:{eye,tg,fov:.8},split:CHS.CIB.sp?CHS.CIB.sp[3]:null,post:{bloom:.5,dof:.8,focus:8}};FX.nocap=1},{lit:tod}));
finalize();
