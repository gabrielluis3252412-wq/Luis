// =====================================================================
//  lib.js — matematica 3D, geometria e o shader dos cenarios (WebGL, renderizado ao vivo a cada quadro)
//  Mesmo motor de iluminacao dos projetos anteriores (5 luzes pontuais + sol + ceu/chao + neblina),
//  com materiais novos: pista de atletismo, plateia, quadro-negro, lona do ringue, ceu, ouro da roda...
// =====================================================================
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],scl=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l)};
const mul=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const I4=()=>new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]),T4=(x,y,z)=>{const m=I4();m[12]=x;m[13]=y;m[14]=z;return m},S4m=(x,y,z)=>{const m=I4();m[0]=x;m[5]=y;m[10]=z;return m};
const RY=a=>{const c=Math.cos(a),s=Math.sin(a),m=I4();m[0]=c;m[2]=-s;m[8]=s;m[10]=c;return m},RX=a=>{const c=Math.cos(a),s=Math.sin(a),m=I4();m[5]=c;m[6]=s;m[9]=-s;m[10]=c;return m},RZ=a=>{const c=Math.cos(a),s=Math.sin(a),m=I4();m[0]=c;m[1]=s;m[4]=-s;m[5]=c;return m};
const persp=(f,a,n,fa)=>{const t=1/Math.tan(f/2),m=new Float32Array(16);m[0]=t/a;m[5]=t;m[10]=(fa+n)/(n-fa);m[11]=-1;m[14]=2*fa*n/(n-fa);return m};
const lookR=(e,t,roll=0)=>{const z=norm(sub(e,t));let up=[Math.sin(roll),Math.cos(roll),0];const x0=norm(cross([0,1,0],z)),y0=cross(z,x0),x=add(scl(x0,Math.cos(roll)),scl(y0,-Math.sin(roll))),y=cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1])};
// projecao de um ponto 3D para a tela (coordenadas da cena 1080x1920) -> [x, y, w (profundidade)]
const pjV=(V,x,y,z)=>{const X=V[0]*x+V[4]*y+V[8]*z+V[12],Y=V[1]*x+V[5]*y+V[9]*z+V[13],w=V[3]*x+V[7]*y+V[11]*z+V[15];return[(X/w*.5+.5)*1080,(1-(Y/w*.5+.5))*1920,w]};
// ---------- geometria ----------
function box(w,h,d){const x=w/2,y=h/2,z=d/2,p=[],n=[],i=[];[[0,0,1,[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]],[0,0,-1,[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]],[1,0,0,[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]],[-1,0,0,[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]],[0,1,0,[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]],[0,-1,0,[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z]]].forEach(f=>{const b=p.length/3;for(let k=3;k<7;k++){p.push(...f[k]);n.push(f[0],f[1],f[2])}i.push(b,b+1,b+2,b,b+2,b+3)});return{p,n,i}}
function cyl(rt,rb,h,s=28,cap=1){const p=[],n=[],i=[],y=h/2,sl=(rb-rt)/h,l=Math.hypot(1,sl);for(let j=0;j<=s;j++){const a=j/s*6.2832,c=Math.cos(a),sn=Math.sin(a);p.push(rt*c,y,rt*sn,rb*c,-y,rb*sn);n.push(c/l,sl/l,sn/l,c/l,sl/l,sn/l);if(j<s){const b=j*2;i.push(b,b+1,b+3,b,b+3,b+2)}}
if(cap)[[y,rt,1],[-y,rb,-1]].forEach(([yy,r,d])=>{const b=p.length/3;p.push(0,yy,0);n.push(0,d,0);for(let j=0;j<=s;j++){const a=j/s*6.2832;p.push(r*Math.cos(a),yy,r*Math.sin(a));n.push(0,d,0);if(j<s)i.push(b,b+1+j,b+2+j)}});return{p,n,i}}
function sph(r,s=16,sy=1){const p=[],n=[],i=[];for(let a=0;a<=s;a++){const th=a/s*Math.PI;for(let b=0;b<=s;b++){const ph=b/s*6.2832,x=Math.sin(th)*Math.cos(ph),y=Math.cos(th),z=Math.sin(th)*Math.sin(ph);p.push(x*r,y*r*sy,z*r);n.push(x,y/sy,z);if(a<s&&b<s){const k=a*(s+1)+b;i.push(k,k+1,k+s+1,k+1,k+s+2,k+s+1)}}}return{p,n,i}}
// toro no plano XZ (eixo Y): raio maior R, raio do tubo r
function torus(R,r,s=48,t=14){const p=[],n=[],i=[];for(let a=0;a<=s;a++){const u=a/s*6.2832;for(let b=0;b<=t;b++){const v=b/t*6.2832,cx=Math.cos(u),sx=Math.sin(u),cv=Math.cos(v),sv=Math.sin(v);p.push((R+r*cv)*cx,r*sv,(R+r*cv)*sx);n.push(cv*cx,sv,cv*sx);if(a<s&&b<t){const k=a*(t+1)+b;i.push(k,k+t+1,k+1,k+1,k+t+1,k+t+2)}}}return{p,n,i}}
const plane=(w,d)=>({p:[-w/2,0,-d/2,w/2,0,-d/2,w/2,0,d/2,-w/2,0,d/2],n:[0,1,0,0,1,0,0,1,0,0,1,0],i:[0,1,2,0,2,3]});
// junta varias geometrias (cada uma com sua matriz) numa so (menos chamadas de desenho)
function merge(list){const p=[],n=[],i=[];for(const [g,m] of list){const b=p.length/3;for(let k=0;k<g.p.length;k+=3){const x=g.p[k],y=g.p[k+1],z=g.p[k+2];p.push(m[0]*x+m[4]*y+m[8]*z+m[12],m[1]*x+m[5]*y+m[9]*z+m[13],m[2]*x+m[6]*y+m[10]*z+m[14]);const a=g.n[k],c=g.n[k+1],d=g.n[k+2];const nn=norm([m[0]*a+m[4]*c+m[8]*d,m[1]*a+m[5]*c+m[9]*d,m[2]*a+m[6]*c+m[10]*d]);n.push(...nn)}g.i.forEach(v=>i.push(v+b))}return{p,n,i}}
// ---------- shader ----------
const VS=`attribute vec3 p,n;uniform mat4 M,VP;varying vec3 wp,wn;void main(){vec4 w=M*vec4(p,1.);wp=w.xyz;wn=mat3(M)*n;gl_Position=VP*w;}`;
const FS=`#extension GL_OES_standard_derivatives : enable
precision highp float;varying vec3 wp,wn;uniform vec3 col,emis,cam,pc,LP[5],LC[5],ka,kb,sunD,sunC,fogc;uniform float fogd,spec,alpha,T,glo;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return nz(p)*.5+nz(p*2.1)*.3+nz(p*4.3)*.2;}
float aal(float d,float w){float f=fwidth(d)*1.2;return 1.-smoothstep(w-f,w+f,abs(d));}
vec3 skyc(vec3 d){float y=d.y;vec3 c=mix(vec3(1.,.55,.32),vec3(.36,.22,.55),smoothstep(-.02,.22,y));c=mix(c,vec3(.06,.07,.22),smoothstep(.2,.7,y));
 c+=vec3(1.,.6,.3)*pow(max(0.,dot(d,normalize(vec3(-.6,.05,-1.)))),18.)*.9;float cl=fbm(d.xz/(d.y+.25)*3.+vec2(T*.01,0.));c=mix(c,c*1.25+vec3(.08,.03,.06),smoothstep(.55,.8,cl)*smoothstep(.02,.25,y)*.6);
 c+=step(.997,h(floor(d.xz/(d.y+.3)*180.)))*smoothstep(.3,.6,y)*.8;return c;}
void main(){vec3 N=normalize(wn),V=normalize(cam-wp),c=col;float sp=spec,al=alpha;vec3 em=emis;
if(mode==3.){float w=sin(wp.x*30.+nz(wp.xz*2.5)*7.)*.5+.5;c=col*(.78+.3*w)*(.92+.14*nz(wp.xy*14.+wp.zz*9.));}
else if(mode==5.){float d=length((wp.xz-pc.xz)/col.xy);gl_FragColor=vec4(0.,0.,0.,alpha*smoothstep(1.,.05,d));return;}
else if(mode==6.){float v=abs(dot(N,V)),g=clamp((wp.y-pc.y)/(pc.x-pc.y),0.,1.);float a=alpha*pow(v,1.7)*(.15+.85*g)*(.85+.15*nz(vec2(wp.y*3.,T*.5)));gl_FragColor=vec4(col*a,0.);return;}
else if(mode==7.){gl_FragColor=vec4(col*emis.x,1.);return;}
else if(mode==11.){ // pista de atletismo (oval: retas de 2*pc.x, raio interno pc.y, 8 raias de 1,22 m)
 float L=pc.x,R0=pc.y;vec2 q=wp.xz;float dx=max(abs(q.x)-L,0.);float d=length(vec2(dx,q.y))-R0;float W=9.76;
 if(d<0.){float s=step(.5,fract((q.x+L)/6.));c=mix(vec3(.16,.46,.17),vec3(.2,.55,.2),s)*(.85+.25*fbm(q*1.3));c=mix(c,vec3(.95),aal(d+.06,.05));sp=.05;}
 else if(d<W){c=vec3(.72,.2,.13)*(.86+.22*fbm(q*9.)+.08*nz(q*60.));float ln=abs(fract(d/1.22+.5)-.5)*1.22;c=mix(c,vec3(.97,.96,.92),aal(ln,.025)*step(.05,d));
  float fx=q.x-pc.z;c=mix(c,vec3(.98),aal(fx,.05)*step(0.,q.y)*step(abs(q.x),L));c=mix(c,vec3(.98),aal(q.x+L*.15,.04)*step(0.,q.y)*step(abs(q.x),L)*.0);sp=.12;}
 else if(d<W+3.5){c=vec3(.62,.18,.12)*(.9+.15*fbm(q*7.));sp=.1;}else{c=vec3(.2,.24,.28)*(.9+.1*nz(q*3.));}}
else if(mode==12.){ // plateia (pc.x = empolgacao, pc.y = angulo da fileira em radianos, pc.z = escuridao, col.x = altura da 1a fileira)
 float al2=dot(wp.xz,vec2(cos(pc.y),sin(pc.y)));vec2 g=vec2(al2/.56,(wp.y-col.x)/.46);vec2 id=floor(g),f=fract(g);float r1=h(id),r2=h(id+7.3),r3=h(id+13.1);
 float jmp=pc.x*max(0.,sin(T*7.+r1*40.))*.18*step(.35,r2);vec2 u=(f-vec2(.5,.1+jmp))*vec2(.56,.46);
 vec3 shirt=r1<.2?vec3(.9,.15,.2):r1<.35?vec3(.15,.35,.9):r1<.5?vec3(.95,.8,.15):r1<.6?vec3(.95,.95,.95):r1<.72?vec3(.2,.7,.35):r1<.85?vec3(.08,.08,.12):vec3(.95,.45,.1);
 vec3 skin=r2<.3?vec3(.95,.75,.6):r2<.6?vec3(.78,.55,.38):r2<.85?vec3(.55,.36,.22):vec3(.35,.22,.14);
 float body=step(length(max(abs(u-vec2(0.,.08))-vec2(.13,.06),0.))-.05,0.);float head=step(length(u-vec2(0.,.27)),.085);
 float arm=pc.x*step(.55,r3)*step(abs(abs(u.x)-.15),.025)*step(.15,u.y)*step(u.y,.38+.06*sin(T*9.+r3*20.));
 vec3 seat=vec3(.1,.11,.16);c=seat;c=mix(c,shirt,max(body,arm*0.));c=mix(c,skin,max(head,arm));
 float fw=fwidth(g.x);vec3 avg=mix(seat,(shirt+skin)*.5,.55);c=mix(c,avg,smoothstep(.12,.35,fw));
 if(pc.x>.0&&r3>.985)em+=vec3(2.5)*step(.7,sin(T*3.+r1*50.));c*=1.-pc.z;sp=0.;}
else if(mode==13.){ // quadro-negro com marcas de giz
 vec2 q=wp.xy;c=vec3(.13,.24,.19)*(.85+.25*fbm(q*3.))+vec3(.25)*smoothstep(.62,.9,fbm(q*1.7+3.))*.35;sp=.05;}
else if(mode==14.){ // lona do ringue (centro em pc.xz)
 vec2 q=wp.xz-pc.xz;float r=length(q);c=col*(.88+.12*fbm(q*6.));float ring=aal(r-1.15,.07)+aal(r-.95,.025);c=mix(c,vec3(.95,.75,.2),ring*.9);
 float a=atan(q.y,q.x);float st=step(r,.8)*step(.55+.25*cos(a*5.+T*0.),r/.8);c=mix(c,vec3(.85,.2,.2),step(r,.8)*.0);c=mix(c,vec3(.95,.8,.3)*.9,step(r,.75)*step(.5*cos(a*5.)+.5,1.-r/.75)*.55);
 c*=.9+.1*nz(q*30.);sp=.15;}
else if(mode==16.){vec2 q=wp.xz*1.6;vec2 f=fract(q);float k=mod(floor(q.x)+floor(q.y),2.);c=mix(col,col*.86,k)*(.92+.1*fbm(wp.xz*4.));float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y));c*=.8+.2*smoothstep(0.,.03,g);sp=.4;}
else if(mode==17.){ // vidraca: ceu azul de manha com nuvens
 vec3 d=normalize(wp-cam);float y=wp.y;vec3 s=mix(vec3(.75,.88,1.),vec3(.35,.6,.95),smoothstep(.8,3.,y));s=mix(s,vec3(1.),smoothstep(.55,.85,fbm(vec2(wp.z*.6+T*.02,y*1.2)))*.6);
 s=mix(s,vec3(.3,.55,.3)*(.8+.3*nz(wp.zy*4.)),smoothstep(1.35,1.1,y+.25*nz(vec2(wp.z*2.,0.))));gl_FragColor=vec4(s*emis.x,1.);return;}
else if(mode==20.){gl_FragColor=vec4(skyc(normalize(wp-cam))*emis.x,1.);return;}
else if(mode==21.){ // ouro gasto (roda de adaptacao)
 c=col*(.82+.28*fbm(wp.xy*vec2(40.,40.)+wp.zz*25.));sp=1.2;}
else if(mode==22.){ // painel de LED (gradiente em movimento, sem texto)
 float x=(pc.y<.5?wp.x:wp.z)*.15-T*.35;vec3 a=.5+.5*cos(6.2832*(x+vec3(0.,.33,.67)));a=mix(a,col,.45);float dots=.75+.25*step(.35,fract(wp.y*40.))*step(.35,fract((pc.y<.5?wp.x:wp.z)*40.));gl_FragColor=vec4(a*dots*emis.x,1.);return;}
else if(mode==23.){ // grade dourada do "espaco mental"
 vec2 q=wp.xz;float gx=abs(fract(q.x)-.5),gz=abs(fract(q.y+T*.3)-.5);float l=max(aal(gx-.5,.02),aal(gz-.5,.02));float fd=exp(-length(q-cam.xz)*.08);gl_FragColor=vec4(vec3(1.,.72,.25)*l*fd*emis.x+vec3(.03,.02,.06),1.);return;}
else if(mode==24.){c=col*(.93+.1*fbm(wp.xy*2.+wp.zz*2.));sp=.05;}
else if(mode==25.){ // lona escura com textura de tecido
 c=col*(.85+.15*nz(wp.xy*vec2(80.,8.)+wp.zz*40.));sp=.25;}
vec3 lin=pow(c,vec3(2.2));vec3 L=mix(kb,ka,N.y*.5+.5)*lin;
for(int i=0;i<5;i++){vec3 d=LP[i]-wp;float r=length(d);vec3 l=d/r;float a=1./(1.+.18*r*r);L+=lin*LC[i]*max(dot(N,l),0.)*a;if(sp>0.)L+=LC[i]*pow(max(dot(N,normalize(l+V)),0.),mode==21.?24.:48.)*sp*a*1.6;}
L+=lin*sunC*max(dot(N,sunD),0.)+em*lin+em*glo;if(sp>0.)L+=sunC*pow(max(dot(N,normalize(sunD+V)),0.),40.)*sp*.6;
if(mode==21.){vec3 R=reflect(-V,N);L+=lin*mix(vec3(.25,.18,.1),vec3(1.,.85,.55),smoothstep(-.3,.8,R.y))*.9;}
L+=pow(1.-max(dot(N,V),0.),3.)*ka*.25;
float vf=1.-abs(N.y);L*=mix(1.,mix(.6,1.,smoothstep(0.,.7,wp.y)),vf*step(mode,20.5));float fd=length(cam-wp);L=mix(L,fogc,1.-exp(-fd*fd*fogd));
L=L/(1.+L*.32)*1.28;float g=dot(L,vec3(.299,.587,.114));L=mix(vec3(g),L,1.22);L=pow(L,vec3(1./2.2));
if(mode==9.){al=alpha*(.5+.8*pow(1.-max(dot(N,V),0.),2.));}
gl_FragColor=vec4(L*al,al);}`;
const UNI=['M','VP','col','emis','cam','pc','LP','LC','ka','kb','sunD','sunC','fogc','fogd','spec','alpha','T','glo'];
// um programa por material (o shader e especializado: "mode" vira constante e os desvios somem na compilacao)
function mkGL(cv,aa=true,st=false){const g=cv.getContext('webgl',{antialias:aa,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,stencil:st});g.getExtension('OES_standard_derivatives');g.getExtension('OES_element_index_uint');return{g,P:{},ca:new Map()}}
function prog(G,m){let P=G.P[m];if(P)return P;const g=G.g;const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw g.getShaderInfoLog(o);return o};
 const src=FS.replace('precision highp float;','precision highp float;const float mode='+m.toFixed(1)+';');const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,VS));g.attachShader(pr,sh(g.FRAGMENT_SHADER,src));g.linkProgram(pr);
 const u={};UNI.forEach(k=>u[k]=g.getUniformLocation(pr,k));P=G.P[m]={pr,u,pl:g.getAttribLocation(pr,'p'),nl:g.getAttribLocation(pr,'n')};return P}
// usa o programa do material e envia os uniformes do quadro (uma vez por programa por quadro)
function use(G,m,FU){const P=prog(G,m),g=G.g;g.useProgram(P.pr);if(P.fid!==FU.id){P.fid=FU.id;const u=P.u;g.uniformMatrix4fv(u.VP,false,FU.VP);g.uniform3fv(u.cam,FU.cam);g.uniform3fv(u.LP,FU.LP);g.uniform3fv(u.LC,FU.LC);g.uniform3fv(u.ka,FU.ka);g.uniform3fv(u.kb,FU.kb);g.uniform3fv(u.sunD,FU.sunD);g.uniform3fv(u.sunC,FU.sunC);g.uniform3fv(u.fogc,FU.fogc);g.uniform1f(u.fogd,FU.fogd);g.uniform1f(u.T,FU.T)}return P}
function bufs(G,m){let r=G.ca.get(m);if(!r){const g=G.g,b=(a,t)=>{const o=g.createBuffer();g.bindBuffer(t,o);g.bufferData(t,a,g.STATIC_DRAW);return o};const big=m.p.length/3>65535;r={pb:b(new Float32Array(m.p),g.ARRAY_BUFFER),nb:b(new Float32Array(m.n),g.ARRAY_BUFFER),ib:b(big?new Uint32Array(m.i):new Uint16Array(m.i),g.ELEMENT_ARRAY_BUFFER),c:m.i.length,big};G.ca.set(m,r)}return r}
