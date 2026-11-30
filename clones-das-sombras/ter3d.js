// =====================================================================
//  TERRACO 3D (WebGL): a camera dos planos do terraco e ao vivo, entao o cenario e desenhado a cada quadro:
//  - cidade: panorama do Cycles (plates/ter_<n|e|d>_cid.png) amostrado pela direcao de cada pixel (sem distorcao);
//  - piso, parapeito e fachada da torre: geometria 3D; ladrilhos/janelas procedurais em resolucao total,
//    iluminados pelos mapas de luz do Cycles (ter_*_piso.png vista de cima, ter_*_mur.png face interna).
//  As tres luzes (noite hr 0, fim de tarde hr .5, dia hr .8) se misturam conforme a hora do plano.
//  Linhas finas procedurais (juntas, bordas, janelas) sao suavizadas pelo tamanho do pixel (fwidth): com a camera girando,
//  degraus secos (step) cintilavam de um quadro para o outro.
// =====================================================================
const TER={R:9,Ro:9.3,H:.7,G:-90,S:19.0,LAT:[-62,38]};
TER.bulbs=(()=>{const P=[],n=12;for(let i=0;i<n;i++){const a=i/n*6.283185307+.13;P.push([Math.cos(a)*(TER.R-.15),Math.sin(a)*(TER.R-.15)])}
 const B=[],spans=[];for(let i=0;i<n;i++){const [x0,z0]=P[i],[x1,z1]=P[(i+1)%n],sp=[[x0,2.3,z0]];for(let k=1;k<8;k++){const s=k/8;const b=[x0+(x1-x0)*s,2.3-.45*Math.sin(Math.PI*s),z0+(z1-z0)*s];B.push(b);sp.push(b)}sp.push([x1,2.3,z1]);spans.push(sp)}
 return{posts:P,B,spans}})();
TER.load=()=>{if(TER.p)return TER.p;
 const cv=document.createElement('canvas');cv.width=W*RS;cv.height=H*RS;const g=cv.getContext('webgl2',{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:true,alpha:true});TER.cv=cv;TER.g=g;
 const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))console.error('TER shader',g.getShaderInfoLog(o));return o};
 const prog=(vs,fs)=>{const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,vs));g.attachShader(p,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))console.error('TER link',g.getProgramInfoLog(p));return p};
 const COMMON=`#version 300 es
precision highp float;
uniform sampler2D P0,P1,P2,F0,F1,F2,M0,M1,M2;uniform vec3 Wt;uniform float hr;
vec3 s2l(vec3 c){return pow(c,vec3(2.2));}vec3 l2s(vec3 c){return pow(clamp(c,0.,1.),vec3(1./2.2));}
vec3 tm(vec3 x){x*=1.;return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}
vec4 tri(sampler2D a,sampler2D b,sampler2D c,vec2 uv){return Wt.x*texture(a,uv)+Wt.y*texture(b,uv)+Wt.z*texture(c,uv);}
`;
 // cidade (tela inteira)
 TER.pc=prog(`#version 300 es
in vec2 q;out vec2 nd;void main(){nd=q;gl_Position=vec4(q,.9999,1.);}`,COMMON+`
in vec2 nd;out vec4 o;uniform mat4 IV;uniform vec3 eye;
void main(){vec4 w=IV*vec4(nd,1.,1.);vec3 d=normalize(w.xyz/w.w-eye);
 float lon=atan(d.x,-d.z),lat=degrees(asin(clamp(d.y,-1.,1.)));
 float v=(38.-lat)/100.;if(v<0.||v>1.){o=vec4(0);return;}
 vec2 uv=vec2(.5+lon/6.2831853,v);
 vec4 a=texture(P0,uv),b=texture(P1,uv),c=texture(P2,uv);
 o=vec4(Wt.x*a.rgb*a.a+Wt.y*b.rgb*b.a+Wt.z*c.rgb*c.a,Wt.x*a.a+Wt.y*b.a+Wt.z*c.a);}`);
 // terraco (piso, parapeito, torre)
 TER.pg=prog(`#version 300 es
in vec3 p;uniform mat4 VP;out vec3 wp;void main(){wp=p;gl_Position=VP*vec4(p,1.);}`,COMMON+`
in vec3 wp;out vec4 o;uniform int kind;uniform vec3 eye;uniform float expo;uniform vec3 amb;uniform float win;
void main(){vec3 col;
 if(kind==0||kind==2){ // piso (ladrilhos de concreto) e capa do parapeito
  vec2 t=vec2(wp.x/${TER.S.toFixed(1)}+.5,wp.z/${TER.S.toFixed(1)}+.5);vec3 L=s2l(tri(F0,F1,F2,t).rgb)*2.;
  vec3 alb;
  if(kind==0){vec2 g=wp.xz/.6;vec2 id=floor(g),f=fract(g);vec2 dd=min(f,1.-f);float e=min(dd.x,dd.y);float aa=fwidth(e)*1.2;
   float gr=1.-smoothstep(.018,.018+aa,e);float h=h21(id);float n=fbm(wp.xz*2.3);float st=smoothstep(.55,.8,fbm(wp.xz*.35+7.));
   alb=mix(vec3(.5,.49,.5),vec3(.56,.55,.56),step(.5,h))*(1.-.1*smoothstep(.4,.6,st));alb=mix(alb,vec3(.3,.27,.33),gr);}
  else alb=vec3(.62,.6,.57)*(.9+.2*fbm(wp.xz*4.));
  L=mix(L,floor(L*3.+.5)/3.,.75);
  if(kind==2){float r=length(wp.xz);float e=min(abs(r-${TER.R.toFixed(2)}),abs(r-${TER.Ro.toFixed(2)}));float fw=fwidth(e);alb*=mix(.18,1.,smoothstep(.012-fw,.03+fw,e));}
  col=s2l(alb)*L;}
 else if(kind==1){ // face interna do parapeito
  float lon=atan(wp.x,-wp.z);float lat=degrees(atan((wp.y-.35)/${TER.R.toFixed(1)}));vec2 t=vec2(.5+lon/6.2831853,(4.-lat)/8.);
  vec3 L=s2l(tri(M0,M1,M2,t).rgb)*2.;float n=fbm(vec2(lon*40.,wp.y*6.));
  vec3 alb=vec3(.58,.56,.54)*(.94+.12*n);float jx=lon*${(TER.R*2*Math.PI/1.2).toFixed(2)}/6.2831853,jw=fwidth(jx),jd=abs(fract(jx-.4925)-.5);float j=(1.-smoothstep(.0075-jw,.0075+jw,jd))*min(1.,.0075/max(jw,1e-5));alb*=1.-.6*j;
  float yw=fwidth(wp.y);alb*=mix(.18,1.,smoothstep(-yw,.025+yw,abs(wp.y-${TER.H.toFixed(2)})))*mix(.25,1.,smoothstep(-yw,.02+yw,wp.y));
  L=mix(L,floor(L*3.+.5)/3.,.75);col=s2l(alb)*L;}
 else { // fachada da torre (por fora) com janelas
  float lon=atan(wp.x,-wp.z);float u=lon*${TER.Ro.toFixed(2)}/2.6,v=(wp.y-.4)/3.2;vec2 id=floor(vec2(u,v)),f=fract(vec2(u,v));
  vec2 w2=fwidth(vec2(u,v));float fy=fwidth(wp.y);
  float m=(1.-smoothstep(.3-w2.x,.3+w2.x,abs(f.x-.5)))*(1.-smoothstep(.3-w2.y,.3+w2.y,abs(f.y-.45)))*(1.-smoothstep(-1.-fy,-1.+fy,wp.y));float on=step(h21(id+3.),.45);
  float far=smoothstep(.3,.6,max(w2.x,w2.y));m=mix(m,.36*(1.-smoothstep(-1.-fy,-1.+fy,wp.y)),far);on=mix(on,.45,far);  // janelas menores que ~2 px: viram a media (sem cintilar)
  vec3 alb=vec3(.5,.48,.46)*(.85+.3*fbm(vec2(lon*30.,wp.y*.3)));
  col=s2l(mix(alb,vec3(.06,.08,.12),m))*amb+m*on*win*vec3(1.,.72,.4);}
 o=vec4(l2s(tm(col*expo)),1.);}`);
 // malhas
 const mk=(arr)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(arr),g.STATIC_DRAW);return{b,n:arr.length/3}};
 const N=160,disk=[],ring=(r0,y0,r1,y1)=>{const a=[];for(let i=0;i<N;i++){const t0=i/N*6.2831853,t1=(i+1)/N*6.2831853;const P=(r,y,t)=>[Math.cos(t)*r,y,Math.sin(t)*r];
  const A=P(r0,y0,t0),B=P(r0,y0,t1),C=P(r1,y1,t1),D=P(r1,y1,t0);a.push(...A,...B,...C,...A,...C,...D)}return a};
 for(let i=0;i<N;i++){const t0=i/N*6.2831853,t1=(i+1)/N*6.2831853;disk.push(0,0,0,Math.cos(t0)*TER.R,0,Math.sin(t0)*TER.R,Math.cos(t1)*TER.R,0,Math.sin(t1)*TER.R)}
 TER.m={disk:mk(disk),inner:mk(ring(TER.R,0,TER.R,TER.H)),cap:mk(ring(TER.R,TER.H,TER.Ro,TER.H)),outer:mk(ring(TER.Ro,TER.H,TER.Ro,TER.G))};
 const fq=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,fq);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);TER.fq=fq;
 // texturas
 const tex=(img,unit)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+unit);g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,img);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,unit<3?g.REPEAT:g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
 const names=[];['cid','piso','mur'].forEach(k=>['n','e','d'].forEach(v=>names.push(`${PDIR}/ter_${v}_${k}.png`)));
 TER.p=Promise.all(names.map(src=>new Promise(r=>{const im=new Image();im.onload=()=>r(im);im.onerror=()=>{console.error('TER sem imagem',src);r(null)};im.src=src}))).then(ims=>{if(ims.every(Boolean)){ims.forEach((im,i)=>tex(im,i));TER.ok=1}});
 return TER.p};
const inv4=m=>{const a=m,o=new Float32Array(16);const b00=a[0]*a[5]-a[1]*a[4],b01=a[0]*a[6]-a[2]*a[4],b02=a[0]*a[7]-a[3]*a[4],b03=a[1]*a[6]-a[2]*a[5],b04=a[1]*a[7]-a[3]*a[5],b05=a[2]*a[7]-a[3]*a[6],
 b06=a[8]*a[13]-a[9]*a[12],b07=a[8]*a[14]-a[10]*a[12],b08=a[8]*a[15]-a[11]*a[12],b09=a[9]*a[14]-a[10]*a[13],b10=a[9]*a[15]-a[11]*a[13],b11=a[10]*a[15]-a[11]*a[14];
 const d=1/(b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06);
 o[0]=(a[5]*b11-a[6]*b10+a[7]*b09)*d;o[1]=(a[2]*b10-a[1]*b11-a[3]*b09)*d;o[2]=(a[13]*b05-a[14]*b04+a[15]*b03)*d;o[3]=(a[10]*b04-a[9]*b05-a[11]*b03)*d;
 o[4]=(a[6]*b08-a[4]*b11-a[7]*b07)*d;o[5]=(a[0]*b11-a[2]*b08+a[3]*b07)*d;o[6]=(a[14]*b02-a[12]*b05-a[15]*b01)*d;o[7]=(a[8]*b05-a[10]*b02+a[11]*b01)*d;
 o[8]=(a[4]*b10-a[5]*b08+a[7]*b06)*d;o[9]=(a[1]*b08-a[0]*b10-a[3]*b06)*d;o[10]=(a[12]*b04-a[13]*b02+a[15]*b00)*d;o[11]=(a[9]*b02-a[8]*b04-a[11]*b00)*d;
 o[12]=(a[5]*b07-a[4]*b09-a[6]*b06)*d;o[13]=(a[0]*b09-a[1]*b07+a[2]*b06)*d;o[14]=(a[13]*b01-a[12]*b03-a[14]*b00)*d;o[15]=(a[8]*b03-a[9]*b01+a[10]*b00)*d;return o};
const terW=hr=>{hr=cl(hr);if(hr<=.5){const k=ez(hr/.5);return[1-k,k,0]}const k=ez(Math.min(1,(hr-.5)/.3));return[0,1-k,k]};
// desenha o terraco 3D no canvas 2D do fundo (depois do ceu)
const TER3D=(c,hr)=>{if(!TER.ok)return;const g=TER.g,P=CSH.pl,cam=P.cam,Wt=terW(hr);
 if(TER.cv.width!=W*RS){TER.cv.width=W*RS;TER.cv.height=H*RS}
 g.viewport(0,0,TER.cv.width,TER.cv.height);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
 const setT=p=>{const U=['P0','P1','P2','F0','F1','F2','M0','M1','M2'];U.forEach((n,i)=>{const l=g.getUniformLocation(p,n);if(l)g.uniform1i(l,i)});
  g.uniform3fv(g.getUniformLocation(p,'Wt'),Wt);const l=g.getUniformLocation(p,'hr');if(l)g.uniform1f(l,hr)};
 // cidade
 g.disable(g.DEPTH_TEST);g.useProgram(TER.pc);setT(TER.pc);g.uniformMatrix4fv(g.getUniformLocation(TER.pc,'IV'),false,inv4(P.VP));g.uniform3fv(g.getUniformLocation(TER.pc,'eye'),cam.eye);
 g.bindBuffer(g.ARRAY_BUFFER,TER.fq);const lq=g.getAttribLocation(TER.pc,'q');g.enableVertexAttribArray(lq);g.vertexAttribPointer(lq,2,g.FLOAT,false,0,0);
 g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.drawArrays(g.TRIANGLES,0,3);g.disableVertexAttribArray(lq);
 // terraco
 g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.disable(g.BLEND);g.useProgram(TER.pg);setT(TER.pg);g.uniformMatrix4fv(g.getUniformLocation(TER.pg,'VP'),false,P.VP);g.uniform3fv(g.getUniformLocation(TER.pg,'eye'),cam.eye);
 const night=Wt[0],ev=Wt[1],day=Wt[2];g.uniform1f(g.getUniformLocation(TER.pg,'expo'),1.0);
 g.uniform3fv(g.getUniformLocation(TER.pg,'amb'),[.05*night+.35*ev+.7*day,.06*night+.25*ev+.72*day,.12*night+.25*ev+.78*day]);g.uniform1f(g.getUniformLocation(TER.pg,'win'),1.6*night+.7*ev);
 const la=g.getAttribLocation(TER.pg,'p');g.enableVertexAttribArray(la);
 [['disk',0],['inner',1],['cap',2],['outer',3]].forEach(([k,kind])=>{const m=TER.m[k];g.bindBuffer(g.ARRAY_BUFFER,m.b);g.vertexAttribPointer(la,3,g.FLOAT,false,0,0);g.uniform1i(g.getUniformLocation(TER.pg,'kind'),kind);g.drawArrays(g.TRIANGLES,0,m.n)});
 g.disableVertexAttribArray(la);
 c.save();c.setTransform(1,0,0,1,0,0);c.drawImage(TER.cv,0,0);c.restore();
 // varal de luzes: fios, postes e lampadinhas com brilho
 const on=night+.55*ev,VP=P.VP;
 c.save();c.lineCap='round';
 TER.bulbs.posts.forEach(([x,z])=>{const a=pj(VP,x,0,z),b=pj(VP,x,2.35,z);if(a[2]<.3||b[2]<.3)return;c.strokeStyle=`rgba(20,18,26,.9)`;c.lineWidth=Math.max(1,30/a[2]);c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()});
 TER.bulbs.spans.forEach(sp=>{const q=sp.map(p=>pj(VP,...p));if(q.some(p=>p[2]<.3))return;c.strokeStyle='rgba(15,12,20,.85)';c.lineWidth=Math.max(.8,7/q[0][2]);c.beginPath();q.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke()});
 c.globalCompositeOperation='lighter';
 TER.bulbs.B.forEach((b,i)=>{const p=pj(VP,...b);if(p[2]<.3)return;const s=Math.min(60,360/p[2]),tw=.85+.15*Math.sin(GT*2.3+i*1.7);
  if(on>.02){const gr=c.createRadialGradient(p[0],p[1],0,p[0],p[1],s);gr.addColorStop(0,`rgba(255,200,120,${R2(.55*on*tw,3)})`);gr.addColorStop(.25,`rgba(255,160,80,${R2(.18*on*tw,3)})`);gr.addColorStop(1,'rgba(255,150,70,0)');c.fillStyle=gr;c.fillRect(p[0]-s,p[1]-s,2*s,2*s)}
  c.fillStyle=`rgba(255,${R2(lp(235,245,on),0)},${R2(lp(225,200,on),0)},${R2(.55+.45*on,2)})`;const r=Math.max(1.2,s*.06);c.beginPath();c.arc(p[0],p[1],r,0,6.283);c.fill()});
 c.restore()};
