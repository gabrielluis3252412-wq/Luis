// =====================================================================
//  wheel.js — a RODA DE ADAPTACAO em 3D (WebGL, canvas proprio acima do personagem)
//  Inspirada na roda de oito cabos do Mahoraga: aro dourado grosso, cubo central com anel interno,
//  8 raios que atravessam o aro e terminam em cabos com pomo. Gira em passos de 1/8 de volta
//  ("ka-chunk"): antecipacao, giro rapido, passa um pouco e assenta. Cada adaptacao concluida
//  acende um dos cabos (escola = 1, corrida = 2, lutas = 3, final = todos).
// =====================================================================
const WHG={};{const parts=[],rim=[],knob=[];
 parts.push([torus(.62,.052,128,22),I4()],[torus(.205,.03,64,16),I4()],[torus(.43,.016,96,12),I4()],[cyl(.115,.13,.1,48),I4()],[sph(.085,24,.7),T4(0,.05,0)],[torus(.115,.022,48,12),T4(0,.05,0)]);
 for(let i=0;i<8;i++){const a=i/8*6.2832,c=Math.cos(a),s=Math.sin(a),m=r=>mul(T4(c*r,0,s*r),mul(RY(-a),RZ(Math.PI/2)));
  parts.push([cyl(.032,.026,.78,22,0),m(.5)],[sph(.062,20),T4(c*.62,0,s*.62)],[sph(.04,16),T4(c*.43,0,s*.43)]);
  knob.push([merge([[cyl(.036,.03,.16,22,0),m(.94)],[sph(.058,22),T4(c*1.04,0,s*1.04)],[torus(.04,.012,24,10),mul(T4(c*.88,0,s*.88),mul(RY(-a),RZ(Math.PI/2)))]]),i])}
 WHG.body=merge(parts);WHG.knobs=knob}
let WGL=null,WFID=0;
// desenha a roda: cx,cy = centro na tela (cena 1080x1920), R = raio na tela (ate a ponta dos cabos),
// ang = giro (graus), tilt = inclinacao (graus; 0 = de frente, 90 = vista de cima), lit = cabos acesos, glow 0..1
function drawWheel(cv,o){if(!WGL){WGL=mkGL(cv)}const g=WGL.g,RSd=cv.width/1080;
 g.viewport(0,0,cv.width,cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);if(!o||o.op<=0.01)return;
 const sz=o.R*2.5,x0=(o.cx-sz/2)*RSd,y0=(1920-(o.cy+sz/2))*RSd;g.viewport(Math.round(x0),Math.round(y0),Math.round(sz*RSd),Math.round(sz*RSd));
 g.enable(g.DEPTH_TEST);g.enable(g.BLEND);g.depthMask(true);
 const eye=[0,0,5.2],VP=mul(persp(2*Math.atan(1.25/5.2),1,.5,20),lookR(eye,[0,0,0],(o.roll||0)*D2R));
 const M0=mul(RX((o.tilt??30)*D2R),mul(RZ((o.lean||0)*D2R),RY(-(o.ang||0)*D2R)));
 const LPs=new Float32Array([-2.5,3,3,2.5,2,2.5,0,-1,-3,0,4,0,0,0,4]),LCs=new Float32Array([2.4,2.1,1.6,1.4,1.1,.8,1.2,.9,.5,.7,.6,.4,.5,.45,.35]);
 const P=use(WGL,21,{id:'w'+(++WFID),VP,cam:eye,LP:LPs,LC:LCs,ka:o.ka||[.5,.42,.35],kb:[.18,.12,.08],sunD:norm([-.4,.8,.6]),sunC:[.7,.62,.5],fogc:[0,0,0],fogd:0,T:o.T||0}),u=P.u;
 const gl=o.glow||0;g.blendFuncSeparate(g.ONE,g.ONE_MINUS_SRC_ALPHA,g.ONE,g.ONE_MINUS_SRC_ALPHA);
 const dr=(geo,col,em,gg)=>{const b=bufs(WGL,geo);g.bindBuffer(g.ARRAY_BUFFER,b.pb);g.enableVertexAttribArray(P.pl);g.vertexAttribPointer(P.pl,3,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,b.nb);g.enableVertexAttribArray(P.nl);g.vertexAttribPointer(P.nl,3,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,b.ib);
  g.uniformMatrix4fv(u.M,false,M0);g.uniform3fv(u.col,col);g.uniform3fv(u.emis,em);g.uniform3fv(u.pc,[0,0,0]);g.uniform1f(u.spec,1.2);g.uniform1f(u.alpha,o.op??1);g.uniform1f(u.glo,gg);g.drawElements(g.TRIANGLES,b.c,b.big?g.UNSIGNED_INT:g.UNSIGNED_SHORT,0)};
 const gc=o.col||[.86,.58,.2];dr(WHG.body,gc,[.3*gl,.17*gl,.03*gl],.2*gl);
 WHG.knobs.forEach(([geo,i])=>{const on=(o.lit||0)>i?1:0,pul=on*(.75+.25*Math.sin((o.T||0)*4+i));dr(geo,on?[1,.8,.38]:gc,[1.5*pul+.3*gl,.95*pul+.17*gl,.3*pul+.03*gl],.5*pul)})}
// angulo da roda no tempo t para uma lista de "clanks" (cada um = 1/8 de volta)
const wheelAng=(t,clk,base=0)=>{let a=base;for(const c of clk){const d=t-c;if(d<-.1)continue;if(d<0){a+=-5*Math.sin((d+.1)/.1*Math.PI/2);continue}
  if(d<.13){const k=d/.13;a+=45*(k*k*(3-2*k))+6*Math.sin(k*Math.PI);continue}a+=45+5*Math.exp(-(d-.13)*9)*Math.cos((d-.13)*24)}return a};
// brilho do clank (0..1)
const wheelFlash=(t,clk)=>clk.reduce((m,c)=>{const d=t-c;return d<0||d>1.2?m:Math.max(m,Math.exp(-d*3.2))},0);
