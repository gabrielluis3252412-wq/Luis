// =====================================================================
//  GL3 — cenarios 3D ao vivo (WebGL2) em estilo desenho
//  Sombreamento "toon" (2 tons com sombra colorida, brilho de borda), contorno de tinta (casca invertida),
//  sombra do sol (mapa de sombra), neblina de distancia, particulas instanciadas (chamas, brasas, poeira,
//  fumaca, folhas), fitas 3D (rastros, chamas em espiral, sinais nervosos), brilho (bloom) e profundidade
//  de campo. O quadro e desenhado em duas passadas: ATRAS do personagem 2D e NA FRENTE dele (corte pela
//  profundidade do personagem), para ele ficar dentro do cenario (chamas em volta, grama na frente...).
//  Camera e projecao iguais as do motor 2D (persp/look), entao o personagem pisa no lugar certo.
// =====================================================================
const GL3=(()=>{
const GLS=window.GLS||1,cv=document.createElement('canvas');cv.width=Math.round(W*RS*GLS);cv.height=Math.round(H*RS*GLS);
const g=cv.getContext('webgl2',{antialias:false,alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,depth:false,stencil:false});
if(!g)throw new Error('sem WebGL2');
g.getExtension('EXT_color_buffer_float');g.getExtension('OES_texture_float_linear');
const PW=cv.width,PH=cv.height,MS=Math.min(window.MSAA??4,g.getParameter(g.MAX_SAMPLES));
// ---------------- programas ----------------
const HDR=`#version 300 es
precision highp float;precision highp sampler2D;
`;
const COMMON=`
uniform mat4 uVP,uV;uniform vec3 uEye;uniform float uT,uSplit,uSide;
`;
function sh(t,s){const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS)){const L=g.getShaderInfoLog(o);console.error(L+'\n'+s.split('\n').map((l,i)=>(i+1)+': '+l).join('\n'));throw new Error('shader: '+L)}return o}
function prog(vs,fs){const p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,HDR+COMMON+vs));g.attachShader(p,sh(g.FRAGMENT_SHADER,HDR+COMMON+fs));g.linkProgram(p);
 if(!g.getProgramParameter(p,g.LINK_STATUS))throw new Error('link: '+g.getProgramInfoLog(p));const U={};const n=g.getProgramParameter(p,g.ACTIVE_UNIFORMS);
 for(let i=0;i<n;i++){const a=g.getActiveUniform(p,i);U[a.name.replace(/\[0\]$/,'')]=g.getUniformLocation(p,a.name)}return{p,U}}
// corte pela profundidade do personagem: lado 1 = so o que esta atras, 2 = so o que esta na frente
const CUT=`if(uSide>.5){if(uSide<1.5){if(vD<uSplit)discard;}else if(vD>=uSplit)discard;}`;
// ---- objetos (toon) ----
const VS_OBJ=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aUV;
layout(location=3)in vec4 iM0;layout(location=4)in vec4 iM1;layout(location=5)in vec4 iM2;layout(location=6)in vec4 iM3;layout(location=7)in vec4 iC;layout(location=8)in vec4 aV;
uniform mat4 uM;uniform float uOut,uWind,uSway;uniform vec4 uDef;
out vec3 vW,vN,vO;out vec2 vUV;out vec4 vC,vV;out float vD;
void main(){mat4 M=uM*mat4(iM0,iM1,iM2,iM3);vec3 p=aP;
 // deformacao (respiracao dos pulmoes, tremor da pedra, contracao da fibra): uDef = (tipo, k, a, b)
 if(uDef.x==1.){p*=1.+uDef.y*vec3(1.,.55,1.);}
 else if(uDef.x==2.){float s=uDef.y;p.y*=1.-s*.5;p.xz*=1.+s*.25;}
 else if(uDef.x==3.){p-=aN*uDef.y;}
 vec4 w=M*vec4(p,1.);vec3 n=normalize(mat3(M)*aN);
 // vento (grama, folhas): a ponta balanca mais que a base
 if(uSway>0.){float h=clamp(aUV.y,0.,1.);float ph=dot(w.xz,vec2(.31,.23))+iC.a*6.2831;float s=sin(uT*1.7+ph)*.5+sin(uT*2.9+ph*1.7)*.25+uWind*(.9+.35*sin(uT*6.+ph*3.));w.x+=s*uSway*h*h;w.z+=s*uSway*.5*h*h;}
 if(uOut>0.){float d=length(uEye-w.xyz);w.xyz+=n*uOut*d;}
 vW=w.xyz;vN=n;vO=p;vUV=aUV;vC=iC;vV=aV;vD=-(uV*w).z;gl_Position=uVP*w;}`;
const FS_OBJ=`in vec3 vW,vN,vO;in vec2 vUV;in vec4 vC,vV;in float vD;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec3 uBase,uRim,uSunD,uSunC,uAmbT,uAmbB,uFogC,uInk,uEm;uniform vec4 uFog,uMat,uMat2,uPL[4],uPLc[4],uCut;
uniform float uMode,uAlpha,uRimK,uSoft,uOut,uShOn,uNPL;uniform sampler2D uNz,uSh;uniform mat4 uSVP;
float nz(vec2 p){return texture(uNz,p).r;}
vec4 nz4(vec2 p){return texture(uNz,p);}
float tri3(vec3 p,vec3 n,float s,int ch){vec3 w=abs(n);w/=w.x+w.y+w.z;vec4 a=nz4(p.yz*s),b=nz4(p.xz*s),c=nz4(p.xy*s);return dot(vec3(a[ch],b[ch],c[ch]),w);}
float shadow(vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 s=uSVP*vec4(p+n*.04,1.);vec3 q=s.xyz/s.w*.5+.5;if(q.x<0.||q.x>1.||q.y<0.||q.y>1.||q.z>1.)return 1.;
 float sm=0.;vec2 tx=vec2(1.)/vec2(textureSize(uSh,0));for(int i=0;i<2;i++)for(int j=0;j<2;j++){float d=texture(uSh,q.xy+(vec2(i,j)-.5)*tx*1.3).r;sm+=q.z-.0015>d?0.:1.;}return sm*.25;}
void main(){${CUT}
 if(uOut>0.){o0=vec4(uInk*uAlpha,uAlpha);o1=vec4(vD,0.,0.,1.);return;}
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uEye-vW);
 vec3 b=uBase*vC.rgb;float em=0.;vec3 emc=uEm;float rimk=uRimK,soft=uSoft,al=uAlpha;
 int md=int(uMode+.5);
 if(md==1){ // chao: grama, terra da clareira, trilha, marcas de queimado e onda de choque
  vec2 q=vW.xz;float n1=nz(q*.031),n2=nz(q*.13+.3),n3=nz(q*.71);
  vec3 g1=vec3(.36,.56,.22),g2=vec3(.55,.66,.25),g3=vec3(.26,.43,.2);vec3 gc=mix(mix(g3,g1,smoothstep(.3,.6,n1)),g2,smoothstep(.55,.8,n2)*.6);
  float r=length(q-uMat.xy);float dirt=smoothstep(uMat.z+1.2*n2,uMat.z-1.5+n2,r);
  vec3 dc=mix(vec3(.55,.42,.3),vec3(.66,.55,.4),n3);b=mix(gc,dc,dirt)*(.9+.2*n3)*uBase;
  float burn=uMat2.x*smoothstep(uMat2.y,uMat2.y-1.5,length(q-uMat.xy)+n2*1.2);b=mix(b,vec3(.12,.08,.07),burn*.75);
  float rw=uMat2.z;if(rw>0.){float d=abs(r-rw);em+=uMat2.w*smoothstep(.9,0.,d)*(.6+.4*n3);emc=vec3(1.,.75,.45);}
 }else if(md==2){ // pedra: tons frios/quentes, cavidades escuras, musgo no topo, rachadura que brilha
  float a=vV.x,c=vV.y,f=tri3(vO,N,4.,2);
  b=mix(vec3(.5,.52,.58),vec3(.6,.57,.54),smoothstep(.4,.6,a))*(.95+.07*smoothstep(.35,.65,c))*uBase;
  float strata=smoothstep(.035,.0,abs(fract(vO.y*2.3+a*1.2)-.5)-.46)*smoothstep(.3,.6,c);b*=1.-.16*strata;
  float cav=smoothstep(.58,.44,vV.z);b*=1.-.1*cav;
  float moss=smoothstep(.55,.85,N.y)*smoothstep(.45,.65,vV.w);b=mix(b,vec3(.33,.5,.24)*(.8+.3*f),moss*uMat2.x);
  // corte: uCut = plano (normal xyz, d), uMat = (progresso, largura, x0,y0) da rachadura
  if(uMat.x>0.){float d=dot(vO,uCut.xyz)-uCut.w;float wob=(tri3(vO,N,2.2,1)-.5)*.22+(f-.5)*.06;float dd=abs(d+wob);
   vec3 ax=normalize(cross(uCut.xyz,vec3(0.,0.,1.)));float along=length(vO-uCut.xyz*dot(vO,uCut.xyz));float pr=uMat.x;
   float grow=1.-smoothstep(pr*2.6-.3,pr*2.6,length(vO.xy-uMat.zw));float w=uMat.y*(.5+.8*f)*grow;
   float crack=w>1e-4?1.-smoothstep(w*.3,w,dd):0.;b=mix(b,vec3(.05,.03,.03),crack);em+=crack*uMat2.y*(.6+.6*f);emc=vec3(1.,.48,.12);
   float glow=w>1e-4?(1.-smoothstep(0.,w*5.,dd))*grow*uMat2.y:0.;em+=glow*.35;}
 }else if(md==3){ // casca de arvore / madeira
  float s=nz(vec2(vO.x*1.5+vO.z*1.5,vO.y*.12)*3.);b*=.75+.4*s;
 }else if(md==4){ // folhagem: variacao por instancia, luz atravessando
  float s=nz(vW.xz*.4+vW.y*.2);b*=.8+.35*s;soft=.3;
 }else if(md==5){ // bambu: nos, faixas verticais, brilho
  float y=vUV.y*uMat.x;float nd=smoothstep(.06,0.,abs(fract(y)-.5)-.44);b=mix(b*(.85+.25*nz(vec2(vUV.x*3.,y*.3))),b*.55,nd);
 }else if(md==6){ // organico (pulmao, cerebro, alveolo): veias, borda translucida
  float v=nz(vO.xy*2.+vO.z*.7)*.6+nz(vO.yz*5.)*.4;float vein=smoothstep(.04,0.,abs(v-.52));b=mix(b,uMat.rgb,vein*.55);
  float fr=1.-abs(dot(N,V));al=uAlpha*mix(1.,.25+.75*fr,uMat.w);rimk+=.6*fr;soft=.45;
 }else if(md==7){ // vaso sanguineo / tubo com fluxo
  float st=sin(vUV.x*uMat.x-uT*uMat.y)*.5+.5;b=mix(b*.8,b*1.15,st);
 }else if(md==8){ // holograma (corpo em raio-x): borda forte, aditivo
  float fr=pow(clamp(1.-abs(dot(N,V)),0.,1.),1.6);o0=vec4(b*(.15+1.4*fr)*al,0.);o1=vec4(vD,0.,0.,1.);return;
 }else if(md==9){ // fibra muscular: estrias (sarcomeros) que encurtam na contracao
  float k=uMat.x;float s=sin(vO.y*uMat.y*(1.+k*.6)*6.2831)*.5+.5;b=mix(b*.62,b*1.1,smoothstep(.35,.65,s));em+=uMat.z*(.5+.5*s);emc=vec3(1.,.55,.6);
 }else if(md==16){ // chao de cidade: quarteiroes (uMat.x m), ruas (uMat.y m) com faixas, calcadas, pracas
  vec2 q=vW.xz;float B=uMat.x,rw=uMat.y;vec2 m=mod(q,B),id=floor(q/B);float dx=min(m.x,B-m.x),dz=min(m.y,B-m.y),dr=min(dx,dz);
  float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5);float n=nz(q*.05);
  vec3 asf=vec3(.2,.21,.24)*(.9+.2*nz(q*.4)),cal=vec3(.66,.64,.6),pr=vec3(.55,.53,.5)*(.9+.15*n),gr=mix(vec3(.3,.52,.22),vec3(.42,.6,.26),n);
  b=h<.16?gr:pr;b=mix(b,cal,step(dr,rw*.5+3.));b=mix(b,asf,step(dr,rw*.5));
  float lane=(dx<.18&&dz>rw*.5+.5?1.:0.)+(dz<.18&&dx>rw*.5+.5?1.:0.);float dash=step(.5,fract((dx<.18?q.y:q.x)/6.));b=mix(b,vec3(.95,.85,.35),lane*dash);
  float zebra=step(abs(dr-rw*.5-1.5),1.5)*step(.5,fract((dx<dz?q.y:q.x)/1.2))*step(min(dx,dz)<rw*.5?0.:1.,1.);
  b*=uBase;soft=.3;rimk=0.;
 }else if(md==17){ // predio: janelas em grade nas paredes (algumas acesas), telhado, terreo
  float hz=step(.5,abs(N.y));vec2 f=vec2((abs(N.x)>abs(N.z)?vW.z:vW.x)/uMat.x,vW.y/uMat.y);vec2 c=fract(f),ci=floor(f);
  float hw=fract(sin(dot(ci+vC.a*37.,vec2(12.9898,78.233)))*43758.5);
  float win=step(.2,c.x)*step(c.x,.8)*step(.25,c.y)*step(c.y,.82)*step(2.6,vW.y)*(1.-hz);
  vec3 gl=mix(vec3(.3,.45,.62),vec3(.62,.8,.95),smoothstep(.2,.9,c.y))*(.85+.2*hw);
  b=mix(b,gl,win);b=mix(b,b*.55,(1.-hz)*step(vW.y,2.6)*.6);if(hz>.5)b=mix(vec3(.42,.42,.45),vec3(.5,.5,.52),nz(vW.xz*.3));
  em+=win*step(1.-uMat.z,hw)*uMat.w;emc=vec3(1.,.82,.5);soft=.2;
 }else if(md==18){ // terreno visto do alto: plantacoes em retalhos, mata, rio, rocha e neve nas montanhas
  vec2 q=vW.xz;float n=nz(q*.004),n2=nz(q*.013+.7),hh=vW.y;vec2 id=floor(q/uMat.x+vec2(nz(q*.002)*2.));float h=fract(sin(dot(id,vec2(12.9898,78.233)))*43758.5);
  vec3 f1=vec3(.52,.68,.28),f2=vec3(.78,.72,.34),f3=vec3(.38,.56,.24),f4=vec3(.6,.5,.32);vec3 fld=h<.3?f1:h<.55?f2:h<.8?f3:f4;fld*=.9+.15*nz(q*.08);
  vec3 forest=vec3(.18,.36,.2)*(.85+.3*nz(q*.05));b=mix(fld,forest,smoothstep(.52,.6,n2));
  float slope=1.-N.y;b=mix(b,mix(vec3(.45,.42,.4),vec3(.55,.5,.45),nz(q*.02)),smoothstep(.35,.6,slope)+smoothstep(uMat.y,uMat.y+40.,hh));
  b=mix(b,vec3(.95,.97,1.),smoothstep(uMat.z,uMat.z+30.,hh+nz(q*.03)*40.));
  float rv=abs(nz(q*.0016+3.)-.5);b=mix(b,vec3(.3,.5,.72),smoothstep(.012,.006,rv)*step(hh,uMat.y*.5));
  b*=uBase;soft=.45;rimk=0.;
 }else if(md==10){ // so emissivo (sol, lua, luzes)
  o0=vec4(b*uEm.r*al,al);o1=vec4(vD,0.,0.,1.);return;
 }else if(md==11){ // papel / tecido (barraca, papel do shimenawa)
  b*=.9+.15*nz(vUV*vec2(3.,1.));soft=.25;
 }else if(md==13){ // corda torcida (shimenawa)
  float s=sin(vUV.x*uMat.x+vUV.y*6.2831*2.)*.5+.5;b*=.86+.18*smoothstep(.15,.85,s);soft=.3;
 }else if(md==14){ // capilar: azul (chega com CO2) -> vermelho (sai com O2), com fluxo
  float u=clamp(vUV.x/uMat.z,0.,1.);b=mix(vec3(.35,.3,.85),vec3(.95,.18,.2),smoothstep(.2,.8,u));float st=sin(vUV.x*uMat.x-uT*uMat.y)*.5+.5;b*=.85+.25*st;
 }else if(md==15){ // cerebro: sulcos escuros entre os giros, fissura central; brilho = atividade
  float s=smoothstep(.42,.68,vV.x);b=mix(b*.38,b*1.05,s);b*=mix(.35,1.,vV.y);em+=.12*uMat.x*s;emc=vec3(1.,.55,.7);
 }else if(md==12){ // brasa/metal quente (lamina): uMat.x = calor
  float h=uMat.x;b=mix(b,vec3(1.,.5,.15),h*.8);em+=h*1.4;emc=vec3(1.,.6,.25);
 }
 // luz: sol em 2 tons (borda suave), sombra projetada, ambiente de hemisferio com sombra colorida
 float ndl=dot(N,uSunD);float sh=shadow(vW,N);
 float l1=smoothstep(-soft*.25,soft*.25+.02,ndl)*sh;float l2=smoothstep(.55,.7,ndl)*sh;
 vec3 amb=mix(uAmbB,uAmbT,N.y*.5+.5);
 vec3 col=b*(amb+uSunC*(l1*.82+l2*.18));
 // luzes pontuais (chamas, lanterna, fogueira): banda toon
 for(int i=0;i<4;i++){if(float(i)>=uNPL)break;vec3 d=uPL[i].xyz-vW;float r=length(d);vec3 l=d/r;float a=uPLc[i].a/(1.+r*r/(uPL[i].w*uPL[i].w));
  float k=smoothstep(-.1,.25,dot(N,l));col+=b*uPLc[i].rgb*a*(.35+.65*k);rimk+=0.;}
 // borda iluminada (rim) do lado da luz + leve contraluz
 float fr=pow(clamp(1.-dot(N,V),0.,1.),3.);col+=uRim*fr*rimk*(.4+.6*smoothstep(-.3,.4,dot(N,uSunD)+.3));
 col+=emc*em;
 // neblina (perspectiva aerea): distancia + altura
 float fd=max(0.,length(vW-uEye)-uFog.z);float fh=exp(-max(0.,vW.y)*uFog.y);float f=(1.-exp(-fd*uFog.x))*mix(1.,fh,step(.0001,uFog.y));f=min(f,uFog.w);
 col=mix(col,uFogC,f);
 o0=vec4(col*al,al);o1=vec4(vD,0.,0.,1.);}`;
// ---- sombra (so profundidade) ----
const VS_SH=`layout(location=0)in vec3 aP;layout(location=3)in vec4 iM0;layout(location=4)in vec4 iM1;layout(location=5)in vec4 iM2;layout(location=6)in vec4 iM3;
uniform mat4 uM;void main(){gl_Position=uVP*(uM*mat4(iM0,iM1,iM2,iM3)*vec4(aP,1.));}`;
const FS_SH=`out vec4 o;void main(){o=vec4(1.);}`;
// ---- ceu: gradiente, sol/lua, estrelas, nuvens, montanhas em camadas e linha de arvores (nitido em qualquer resolucao) ----
const VS_SKY=`layout(location=0)in vec2 aQ;uniform mat4 uIVP;out vec3 vR;void main(){vec4 a=uIVP*vec4(aQ,1.,1.);vR=a.xyz/a.w-uEye;gl_Position=vec4(aQ,1.,1.);}`;
const FS_SKY=`in vec3 vR;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;
uniform vec3 uZen,uHor,uGnd,uSunD,uSunC,uMoonD,uFogC;uniform vec4 uSky,uMt[4],uMtC[4],uCld,uCldC;uniform float uStars,uNMt;uniform sampler2D uNz,uRdg;
void main(){vec3 r=normalize(vR);float el=asin(clamp(r.y,-1.,1.)),az=atan(r.z,r.x);
 float t=clamp(el/1.2,0.,1.);vec3 c=mix(uHor,uZen,pow(t,.55));c=mix(c,uGnd,smoothstep(0.,-.08,el));
 float sd=dot(r,normalize(uSunD));c+=uSunC*(smoothstep(.9994,.9997,sd)*3.+pow(max(sd,0.),180.)*.9+pow(max(sd,0.),12.)*.18);
 float md=dot(r,normalize(uMoonD));c=mix(c,vec3(1.,.97,.88)*1.25,smoothstep(.99955,.99975,md)*uSky.w);c+=vec3(.6,.7,1.)*pow(max(md,0.),300.)*.5*uSky.w+vec3(.25,.3,.5)*pow(max(md,0.),20.)*.25*uSky.w;
 if(uStars>0.){vec2 sp=vec2(az*90.,el*90.);vec2 ci=floor(sp);float h=fract(sin(dot(ci,vec2(12.9898,78.233)))*43758.5);vec2 fp=fract(sp)-vec2(fract(h*13.),fract(h*29.));
  float st=step(.965,h)*smoothstep(.09,.0,length(fp))*(.6+.4*sin(uSky.x*3.+h*60.));c+=vec3(1.,.95,.85)*st*uStars*smoothstep(.02,.25,el);}
 if(uCld.w>0.){vec2 cp=vec2(az*uCld.x,el*uCld.y*3.)+vec2(uSky.x*uCld.z,0.);float n=texture(uNz,cp*.5).r*.6+texture(uNz,cp*1.3+.3).g*.3+texture(uNz,cp*3.1).b*.1;
  float band=smoothstep(.02,.16,el)*smoothstep(.8,.3,el);float cv=smoothstep(.555,.585,n*(.55+.45*band));float lit=smoothstep(.5,.72,n);
  c=mix(c,mix(uCldC.rgb*.72,uCldC.rgb*1.08,lit),cv*uCld.w);}
 vec4 R=texture(uRdg,vec2(az/6.2831853+.5,.5));
 for(int i=0;i<4;i++){if(float(i)>=uNMt)break;vec4 m=uMt[i];float hh=m.y+m.z*R[i];
  if(el<hh){float k=clamp((hh-el)/max(m.z,.01),0.,1.);vec3 mc=mix(uMtC[i].rgb*1.12,uMtC[i].rgb*.82,smoothstep(0.,.8,k));float rim=smoothstep(.004,.0,hh-el);mc=mix(mc,uMtC[i].rgb*1.35+.08,rim*.5);
   c=mix(mc,uFogC,uMtC[i].a*smoothstep(.0,.35,k));}}
 o0=vec4(c,1.);o1=vec4(1e4,0.,0.,1.);}`;
// ---- particulas instanciadas ----
const VS_PT=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;layout(location=3)in vec4 iX;layout(location=4)in vec4 iV;
out vec2 vQ;out vec4 vC,vX;out float vD;
void main(){vec3 R=vec3(uV[0][0],uV[1][0],uV[2][0]),U=vec3(uV[0][1],uV[1][1],uV[2][1]);float ty=iX.x;vec2 q=aQ;float c=cos(iX.y),s=sin(iX.y);
 vec3 p=iP.xyz;float sz=iP.w;vec3 off;
 if(ty==4.||ty==9.){ // chama/fumaca vertical: base presa, cresce para cima (eixo y do mundo), largura voltada para a camera
  vec3 up=normalize(vec3(iV.x,1.,iV.z));vec3 side=normalize(cross(up,uEye-p));off=side*q.x*sz*iX.z+up*(q.y+1.)*sz;
 }else if(length(iV.xyz)>0.0001&&iV.w>0.){ // riscos (brasas rapidas): esticados na direcao do movimento
  vec3 vd=normalize(iV.xyz);vec3 side=normalize(cross(vd,uEye-p));off=side*q.x*sz+vd*q.y*sz*(1.+iV.w);
 }else{off=(R*(q.x*c-q.y*s)+U*(q.x*s+q.y*c))*sz;off=R*dot(off,R)*iX.z+U*dot(off,U);}
 vec4 w=vec4(p+off,1.);vQ=aQ;vC=iC;vX=iX;vD=-(uV*vec4(p,1.)).z;gl_Position=uVP*w;}`;
const FS_PT=`in vec2 vQ;in vec4 vC,vX;in float vD;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform sampler2D uNz;
void main(){${CUT}int ty=int(vX.x+.5);float r=length(vQ);vec4 c=vC;float a=0.;
 if(ty==0){a=exp(-r*r*4.);}                                         // brilho suave
 else if(ty==1){a=exp(-r*r*14.)+.35*exp(-r*r*3.);}                    // brasa
 else if(ty==2){float n=texture(uNz,vQ*.25+vX.w).r;a=smoothstep(1.,.25,r+(n-.5)*.6)*.85;}   // fumaca/poeira (alfa)
 else if(ty==3){vec2 p=vQ;float l=smoothstep(1.,.92,length(p*vec2(1.6,1.))+.25*abs(p.x)-.1*p.y);float vein=smoothstep(.06,0.,abs(p.x))*.25;c.rgb*=1.-vein;a=l;} // folha
 else if(ty==4){ // lingua de chama: base larga, ponta fina, ondula; nucleo claro -> laranja -> vermelho
  float y=(vQ.y+1.)*.5;float n=texture(uNz,vec2(vQ.x*.35+vX.w,y*.5-c.a*.0+vX.w*3.)).r;float n2=texture(uNz,vec2(vQ.x*.8+vX.w*7.,y*1.2-vX.w)).g;
  float wdt=(1.-y)*(.75+.25*sin(y*3.+vX.w*20.))+.06;float x=abs(vQ.x+(n-.5)*.9*y);float sh=smoothstep(wdt,wdt*.55,x)*smoothstep(1.,.55+.35*n2,y)*smoothstep(0.,.08,y);
  float core=smoothstep(wdt*.45,0.,x)*smoothstep(.6,.0,y);vec3 col=mix(vec3(.85,.12,.03),vec3(1.,.42,.06),smoothstep(.0,.6,sh));col=mix(col,vec3(1.,.8,.4),core*.75);
  o0=vec4(col*sh*c.a*1.3,0.);o1=vec4(vD,0.,0.,1.);return;}
 else if(ty==5){a=smoothstep(1.,.0,r);a*=a;}                          // poeira macia (alfa)
 else if(ty==6){float rr=abs(r-.75);a=smoothstep(.25,.0,rr);}          // anel
 else if(ty==7){a=exp(-vQ.x*vQ.x*30.)*smoothstep(1.,.0,abs(vQ.y));}   // faisca
 else if(ty==8){float d=max(abs(vQ.x),abs(vQ.y));a=smoothstep(1.,.8,d);}  // quadradinho (fragmento pequeno)
 else if(ty==9){float y=(vQ.y+1.)*.5;float n=texture(uNz,vec2(vQ.x*.3+vX.w,y*.4-vX.w*2.)).r;a=smoothstep(1.,.2,abs(vQ.x)+(n-.5)*.5)*smoothstep(1.,.3,y)*smoothstep(0.,.3,y)*.8;} // coluna de fumaca
 if(a<.003)discard;
 // c.a < 0 => mistura aditiva (premultiplicado com alfa 0); senao alfa normal
 if(c.a<0.)o0=vec4(c.rgb*a*-c.a,0.);else o0=vec4(c.rgb*a*c.a,a*c.a);o1=vec4(vD,0.,0.,1.);}`;
// ---- fitas 3D (rastro da espada, espirais de chama, ar da respiracao, sinais nervosos) ----
const VS_RB=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aT;layout(location=2)in vec4 aS;layout(location=3)in vec4 aC;
out vec2 vUV;out vec4 vC;out float vD;
void main(){vec3 side=normalize(cross(aT,uEye-aP));vec3 p=aP+side*aS.x*aS.w;vUV=aS.yz;vC=aC;vD=-(uV*vec4(aP,1.)).z;gl_Position=uVP*vec4(p,1.);}`;
const FS_RB=`in vec2 vUV;in vec4 vC;in float vD;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;uniform sampler2D uNz;uniform float uRM;
void main(){${CUT}float u=vUV.x,v=vUV.y;int m=int(uRM+.5);vec3 col;float a;
 if(m==1){ // chama estilizada (ukiyo-e): faixas nitidas amarelo/laranja/vermelho com bordas recortadas e contorno escuro
  float n=texture(uNz,vec2(u*1.7-uT*1.3,v*.4)).r,n2=texture(uNz,vec2(u*4.2-uT*2.6,v*.9+.4)).g;float e=abs(v*2.-1.)*(1.+.3*sin(u*23.-uT*13.))+(n-.5)*.85+(n2-.5)*.4;
  float tip=smoothstep(0.,.12,vC.a)*1.;float body=smoothstep(1.,.92,e);float mid=smoothstep(.78,.7,e),core=smoothstep(.45,.35,e);
  col=mix(vec3(.55,.05,.03),vec3(.98,.3,.05),mid);col=mix(col,vec3(1.,.66,.18),core);col=mix(col,vec3(1.,.95,.7),smoothstep(.22,.12,e));
  float edge=smoothstep(.92,1.,e)*body;col=mix(col,vec3(.18,.02,.02),edge*.8);a=body*vC.a;o0=vec4(col*a,a*.92);o1=vec4(vD,0.,0.,1.);return;}
 else if(m==2){ // rastro da lamina: arco branco-laranja que some na cauda
  float e=abs(v*2.-1.);a=smoothstep(1.,.2,e)*vC.a*smoothstep(0.,.15,u);col=mix(vC.rgb,vec3(1.,1.,.95),smoothstep(.5,.1,e));o0=vec4(col*a*1.4,0.);o1=vec4(vD,0.,0.,1.);return;}
 else{ // brilho macio aditivo (ar, sinais, energia)
  float e=abs(v*2.-1.);float n=texture(uNz,vec2(u*.6-uT*.5,v*.2)).r;a=exp(-e*e*5.)*vC.a*(.75+.5*n);col=vC.rgb;o0=vec4(col*a,0.);o1=vec4(vD,0.,0.,1.);return;}}`;
// ---- pos: brilho e composicao ----
const VS_Q=`layout(location=0)in vec2 aQ;out vec2 vUV;void main(){vUV=aQ*.5+.5;gl_Position=vec4(aQ,0.,1.);}`;
const FS_BRT=`in vec2 vUV;out vec4 o;uniform sampler2D uTex;uniform float uThr;void main(){vec4 c=texture(uTex,vUV);if(any(isnan(c))||any(isinf(c)))c=vec4(0.);float l=max(c.r,max(c.g,c.b));o=vec4(c.rgb*smoothstep(uThr,uThr+.6,l),1.);}`;
const FS_BLR=`in vec2 vUV;out vec4 o;uniform sampler2D uTex;uniform vec2 uDir;void main(){vec2 d=uDir/vec2(textureSize(uTex,0));vec3 c=texture(uTex,vUV).rgb*.227;
 c+=(texture(uTex,vUV+d*1.385).rgb+texture(uTex,vUV-d*1.385).rgb)*.316;c+=(texture(uTex,vUV+d*3.231).rgb+texture(uTex,vUV-d*3.231).rgb)*.07;o=vec4(c,1.);}`;
const FS_CMP=`in vec2 vUV;out vec4 o;uniform sampler2D uTex,uDep,uB1,uB2,uB3,uBlur,uNz;uniform float uBk,uFocus,uDofK,uHaze,uExp,uSat,uFront;uniform vec3 uLift,uGain;uniform vec4 uHazeR;
void main(){vec2 uv=vUV;
 // ar quente (distorcao) numa regiao da tela
 if(uHaze>0.){vec2 hp=(uv-uHazeR.xy)/uHazeR.zw;float m=smoothstep(1.,.3,length(hp));vec2 dn=texture(uNz,uv*vec2(3.,5.)+vec2(0.,-uT*.6)).rg-.5;uv+=dn*uHaze*m*.012;}
 vec4 c=texture(uTex,uv);if(any(isnan(c))||any(isinf(c)))c=vec4(0.,0.,0.,1.);float d=texture(uDep,uv).r;
 // profundidade de campo: mistura com a versao desfocada conforme a distancia do foco
 if(uDofK>0.){float coc=clamp(abs(1./max(d,.05)-1./uFocus)*uDofK,0.,1.);vec4 bl=texture(uBlur,uv);if(uFront<.5)c=mix(c,vec4(bl.rgb,c.a),coc);}
 vec3 bloom=texture(uB1,uv).rgb*.5+texture(uB2,uv).rgb*.35+texture(uB3,uv).rgb*.3;
 vec3 col=c.rgb+bloom*uBk;col*=uExp;float lu=dot(col,vec3(.299,.587,.114));col=mix(vec3(lu),col,uSat);col=col*uGain+uLift*(1.-clamp(col,0.,1.));
 col=col/(1.+max(vec3(0.),col-1.)*.6);col=clamp(col,0.,1.);
 // passada da frente: cor premultiplicada valida (alfa >= cor); o brilho aditivo vira alfa
 if(uFront>.5){float al=clamp(max(c.a,max(col.r,max(col.g,col.b))),0.,1.);o=vec4(col,al);}else o=vec4(col,1.);}`;
const P={objN:prog(VS_OBJ,FS_OBJ.replace(CUT,'')),obj:prog(VS_OBJ,FS_OBJ),sh:prog(VS_SH,FS_SH),sky:prog(VS_SKY,FS_SKY),pt:prog(VS_PT,FS_PT),rb:prog(VS_RB,FS_RB),brt:prog(VS_Q,FS_BRT),blr:prog(VS_Q,FS_BLR),cmp:prog(VS_Q,FS_CMP)};
// ---------------- textura de ruido (4 canais, repetivel) ----------------
const NZ=(()=>{const N=256,d=new Uint8Array(N*N*4);const hh=(x,y,s)=>{x=((x%N)+N)%N;y=((y%N)+N)%N;const v=Math.sin(x*127.1+y*311.7+s*74.7)*43758.5453;return v-Math.floor(v)};
 const vn=(x,y,f,s)=>{const X=x*f/N,Y=y*f/N,ix=Math.floor(X),iy=Math.floor(Y),fx=X-ix,fy=Y-iy,ux=fx*fx*(3-2*fx),uy=fy*fy*(3-2*fy),P=N/f;const H=(a,b)=>hh(((a%f)+f)%f*P,((b%f)+f)%f*P,s);
  return (H(ix,iy)*(1-ux)+H(ix+1,iy)*ux)*(1-uy)+(H(ix,iy+1)*(1-ux)+H(ix+1,iy+1)*ux)*uy};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const i=(y*N+x)*4;for(let c=0;c<4;c++){let a=0,w=.5,f=4*(c==3?1:c+1),t=0;for(let o=0;o<5;o++){a+=w*vn(x,y,f,c*13+o);t+=w;w*=.5;f*=2}d[i+c]=Math.round(a/t*255)}}
 const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,N,N,0,g.RGBA,g.UNSIGNED_BYTE,d);g.generateMipmap(g.TEXTURE_2D);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);return t})();
const RDG=(()=>{const N=4096,d=new Uint8Array(N*4);const h1=x=>{const v=Math.sin(x*127.1)*43758.5453;return v-Math.floor(v)},n1=x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);return h1(i)*(1-u)+h1(i+1)*u};
 const ridge=(x,s)=>{let a=0,w=.5,f=1;for(let i=0;i<5;i++){const v=n1(x*f+s*13.7+i*7.3);a+=w*(1-Math.abs(v*2-1));w*=.5;f*=2.13}return a};const FQ=[.9,1.6,2.7,6];
 for(let k=0;k<N;k++){const az=(k/N-.5)*Math.PI*2;for(let i=0;i<4;i++)d[k*4+i]=Math.round(Math.min(1,ridge(az*FQ[i]+i*1.9,i))*255)}
 const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.RGBA8,N,1,0,g.RGBA,g.UNSIGNED_BYTE,d);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t})();
// ---------------- alvos de render ----------------
const tex=(w,h,ifmt,fmt,type,filt=g.LINEAR)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,null);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,filt);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,filt);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t};
const rb=(w,h,fmt,s=MS)=>{const r=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,r);g.renderbufferStorageMultisample(g.RENDERBUFFER,s,fmt,w,h);return r};
const fbo=(at)=>{const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);at.forEach(([pt,o,isTex])=>isTex?g.framebufferTexture2D(g.FRAMEBUFFER,pt,g.TEXTURE_2D,o,0):g.framebufferRenderbuffer(g.FRAMEBUFFER,pt,g.RENDERBUFFER,o));
 const st=g.checkFramebufferStatus(g.FRAMEBUFFER);if(st!==g.FRAMEBUFFER_COMPLETE)throw new Error('fbo '+st);return f};
const C0=g.COLOR_ATTACHMENT0,C1=g.COLOR_ATTACHMENT1;
const msC=rb(PW,PH,g.RGBA16F),msD=rb(PW,PH,g.R16F),msZ=rb(PW,PH,g.DEPTH_COMPONENT24);
const FMS=fbo([[C0,msC],[C1,msD],[g.DEPTH_ATTACHMENT,msZ]]);
const tC=tex(PW,PH,g.RGBA16F,g.RGBA,g.HALF_FLOAT),tD=tex(PW,PH,g.R16F,g.RED,g.HALF_FLOAT,g.NEAREST);
const FRC=fbo([[C0,tC,1]]),FRD=fbo([[C0,tD,1]]);
const BL=[2,4,8,16].map(s=>{const w=Math.ceil(PW/s),h=Math.ceil(PH/s),a=tex(w,h,g.RGBA16F,g.RGBA,g.HALF_FLOAT),b=tex(w,h,g.RGBA16F,g.RGBA,g.HALF_FLOAT);return{w,h,a,b,fa:fbo([[C0,a,1]]),fb:fbo([[C0,b,1]])}});
const SHN=2048,tS=(()=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texImage2D(g.TEXTURE_2D,0,g.DEPTH_COMPONENT24,SHN,SHN,0,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null);
 g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.NEAREST);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);return t})();
const FSH=(()=>{const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tS,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);return f})();
// ---------------- malhas ----------------
const QB=(()=>{const v=g.createVertexArray();g.bindVertexArray(v);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);return{v,b}})();
const ID16=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
// m = {p:[x,y,z...], n:[...], uv:[...], i:[...]}; inst = [{M:mat4(16), c:[r,g,b,a]}] (opcional)
function mesh(m,inst){const v=g.createVertexArray();g.bindVertexArray(v);const B=(data,loc,sz)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(data),g.STATIC_DRAW);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,sz,g.FLOAT,false,0,0);(B.last=B.last||[]).push([b,loc,sz]);return b};
 B(m.p,0,3);B(m.n,1,3);if(m.uv)B(m.uv,2,2);else{g.disableVertexAttribArray(2);g.vertexAttrib2f(2,0,0)}if(m.v4)B(m.v4,8,4);else{g.disableVertexAttribArray(8);g.vertexAttrib4f(8,.5,.5,.5,.5)}
 const ib=g.createBuffer();g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);const big=m.p.length/3>65535;g.bufferData(g.ELEMENT_ARRAY_BUFFER,big?new Uint32Array(m.i):new Uint16Array(m.i),g.STATIC_DRAW);
 const o={v,n:m.i.length,it:big?g.UNSIGNED_INT:g.UNSIGNED_SHORT,ni:0,src:m,bufs:B.last,ib0:ib};let r=0,c=[0,0,0];const P=m.p,nv=P.length/3;for(let k=0;k<P.length;k+=3){c[0]+=P[k]/nv;c[1]+=P[k+1]/nv;c[2]+=P[k+2]/nv}
 for(let k=0;k<P.length;k+=3)r=Math.max(r,Math.hypot(P[k]-c[0],P[k+1]-c[1],P[k+2]-c[2]));o.lbs=[...c,r];setInst(o,inst);return o}
// esfera envolvente no mundo: das instancias (centro de cada instancia + raio local x maior escala)
function instBS(o,inst){const L=o.lbs;if(!inst||!inst.length){o.bs=null;return}let c=[0,0,0],n=inst.length;const cs=inst.map(s=>{const M=s.M,sx=Math.hypot(M[0],M[1],M[2]),sy=Math.hypot(M[4],M[5],M[6]),sz=Math.hypot(M[8],M[9],M[10]);const p=[M[0]*L[0]+M[4]*L[1]+M[8]*L[2]+M[12],M[1]*L[0]+M[5]*L[1]+M[9]*L[2]+M[13],M[2]*L[0]+M[6]*L[1]+M[10]*L[2]+M[14]];return[p,L[3]*Math.max(sx,sy,sz)]});
 cs.forEach(([p])=>{c[0]+=p[0]/n;c[1]+=p[1]/n;c[2]+=p[2]/n});let r=0;cs.forEach(([p,rr])=>{r=Math.max(r,Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])+rr)});o.bs=[...c,r]}
function setInst(o,inst){g.bindVertexArray(o.v);instBS(o,inst);if(!inst||!inst.length){for(let k=3;k<8;k++)g.disableVertexAttribArray(k);for(let k=0;k<4;k++)g.vertexAttrib4f(3+k,...ID16.slice(k*4,k*4+4));g.vertexAttrib4f(7,1,1,1,0);o.ni=0;return o}
 const d=new Float32Array(inst.length*20);inst.forEach((s,i)=>{d.set(s.M,i*20);d.set(s.c||[1,1,1,0],i*20+16)});if(!o.ib)o.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,o.ib);g.bufferData(g.ARRAY_BUFFER,d,g.DYNAMIC_DRAW);
 for(let k=0;k<5;k++){g.enableVertexAttribArray(3+k);g.vertexAttribPointer(3+k,4,g.FLOAT,false,80,k*16);g.vertexAttribDivisor(3+k,1)}o.ni=inst.length;return o}
// instancias divididas em blocos espaciais (cada bloco = VAO que reaproveita os vertices da malha base)
function chunks(m,inst,cell=8){const base=mesh(m);const G=new Map();inst.forEach(s=>{const k=Math.floor(s.M[12]/cell)+','+Math.floor(s.M[14]/cell);if(!G.has(k))G.set(k,[]);G.get(k).push(s)});
 return[...G.values()].map(list=>{const v=g.createVertexArray();g.bindVertexArray(v);base.bufs.forEach(([b,loc,sz])=>{g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(loc);g.vertexAttribPointer(loc,sz,g.FLOAT,false,0,0)});if(!m.uv){g.disableVertexAttribArray(2);g.vertexAttrib2f(2,0,0)}if(!m.v4){g.disableVertexAttribArray(8);g.vertexAttrib4f(8,.5,.5,.5,.5)}
  g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,base.ib0);const o={v,n:base.n,it:base.it,ni:0,lbs:base.lbs};setInst(o,list);return o})}
// recorte: fora do campo de visao, ou inteiro do lado errado do personagem nesta passada
let FPL=null;const planes=VP=>{const r=i=>[VP[i],VP[4+i],VP[8+i],VP[12+i]];const R0=r(0),R1=r(1),R2_=r(2),R3=r(3);return[[1,R0],[-1,R0],[1,R1],[-1,R1],[1,R2_],[-1,R2_]].map(([s,R])=>{const p=[R3[0]+s*R[0],R3[1]+s*R[1],R3[2]+s*R[2],R3[3]+s*R[3]];const l=Math.hypot(p[0],p[1],p[2]);return p.map(v=>v/l)})};
function culled(bs,M,side){if(!bs)return false;let c=bs,r=bs[3];if(M&&M!==ID){c=[M[0]*bs[0]+M[4]*bs[1]+M[8]*bs[2]+M[12],M[1]*bs[0]+M[5]*bs[1]+M[9]*bs[2]+M[13],M[2]*bs[0]+M[6]*bs[1]+M[10]*bs[2]+M[14]];r*=Math.max(Math.hypot(M[0],M[1],M[2]),Math.hypot(M[4],M[5],M[6]),Math.hypot(M[8],M[9],M[10]))}
 if(DRAWSH)return false;for(const p of FPL)if(p[0]*c[0]+p[1]*c[1]+p[2]*c[2]+p[3]<-r)return true;
 if(SPL.side){const V=CAM.V,d=-(V[2]*c[0]+V[6]*c[1]+V[10]*c[2]+V[14]);if(SPL.side==2&&d-r>SPL.z)return true;if(SPL.side==1&&d+r<SPL.z)return true}return false}
// particulas: vao com quadrado + buffer dinamico por instancia (16 floats: P, C, X, V)
const PTV=(()=>{const v=g.createVertexArray();g.bindVertexArray(v);g.bindBuffer(g.ARRAY_BUFFER,QB.b);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);
 for(let k=0;k<4;k++){g.enableVertexAttribArray(1+k);g.vertexAttribPointer(1+k,4,g.FLOAT,false,64,k*16);g.vertexAttribDivisor(1+k,1)}return{v,b}})();
const RBV=(()=>{const v=g.createVertexArray();g.bindVertexArray(v);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);
 [[0,3,0],[1,3,12],[2,4,24],[3,4,40]].forEach(([l,s,o])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,s,g.FLOAT,false,56,o)});return{v,b}})();
// ---------------- estado do quadro ----------------
let CAM=null,ENVS=null,SPL={z:0,side:0},SVP=null,SHON=0;
const setU=(p,n,f,...a)=>{const l=p.U[n];if(l!=null)g['uniform'+f](l,...a)};
function camSet(c){const VP=mul(persp(c.fov,W/H,c.near||.05,c.far||600),c.V),inv=invert(VP);CAM={...c,VP,inv};FPL=planes(VP)}
function envU(p){const E=ENVS;setU(p,'uSunD','3fv',norm(E.sunD));setU(p,'uSunC','3fv',E.sunC);setU(p,'uAmbT','3fv',E.ambT);setU(p,'uAmbB','3fv',E.ambB);setU(p,'uFogC','3fv',E.fogC);setU(p,'uFog','4fv',E.fog);
 const L=(E.pl||[]).slice(0,4),pos=new Float32Array(16),col=new Float32Array(16);L.forEach((l,i)=>{pos.set([l[0],l[1],l[2],l[3]],i*4);col.set([l[4],l[5],l[6],l[7]],i*4)});setU(p,'uPL','4fv',pos);setU(p,'uPLc','4fv',col);setU(p,'uNPL','1f',L.length)}
function common(p){g.useProgram(p.p);setU(p,'uVP','Matrix4fv',false,CAM.VP);setU(p,'uV','Matrix4fv',false,CAM.V);setU(p,'uEye','3fv',CAM.eye);setU(p,'uT','1f',GT);setU(p,'uSplit','1f',SPL.z);setU(p,'uSide','1f',SPL.side);
 g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,NZ);setU(p,'uNz','1i',0)}
// desenha um objeto: o = {M (mat4), mode, base, rim, rimK, alpha, soft, em, mat:[4], mat2:[4], cut:[4], out (px de contorno), ink, def:[4], sway, wind, nosh, side:'all'|'back'}
function wsph(bs,M){if(!bs)return null;if(!M||M===ID)return bs;return[M[0]*bs[0]+M[4]*bs[1]+M[8]*bs[2]+M[12],M[1]*bs[0]+M[5]*bs[1]+M[9]*bs[2]+M[13],M[2]*bs[0]+M[6]*bs[1]+M[10]*bs[2]+M[14],bs[3]*Math.max(Math.hypot(M[0],M[1],M[2]),Math.hypot(M[4],M[5],M[6]),Math.hypot(M[8],M[9],M[10]))]}
function draw(m,o={}){if(Array.isArray(m)){m.forEach(q=>draw(q,o));return}const S_=wsph(m.ni?m.bs:m.lbs,m.ni?null:(o.M||ID));
 if(DRAWSH){if(o.nosh||o.alpha<1)return;g.bindVertexArray(m.v);setU(P.sh,'uM','Matrix4fv',false,o.M||ID);if(m.ni)g.drawElementsInstanced(g.TRIANGLES,m.n,m.it,0,m.ni);else g.drawElements(g.TRIANGLES,m.n,m.it,0);return}
 if(S_){for(const p of FPL)if(p[0]*S_[0]+p[1]*S_[1]+p[2]*S_[2]+p[3]<-S_[3])return}
 const isB=o.side=='back';if(isB&&SPL.side==2)return;let cut=0;
 if(SPL.side&&!isB){if(S_){const V=CAM.V,d=-(V[2]*S_[0]+V[6]*S_[1]+V[10]*S_[2]+V[14]);if(SPL.side==2&&d-S_[3]>SPL.z)return;if(SPL.side==1&&d+S_[3]<SPL.z)return;cut=Math.abs(d-SPL.z)<S_[3]}else cut=1}
 const p=cut?P.obj:P.objN;
 common(p);envU(p);setU(p,'uM','Matrix4fv',false,o.M||ID);setU(p,'uMode','1f',o.mode||0);setU(p,'uBase','3fv',o.base||[1,1,1]);setU(p,'uRim','3fv',o.rim||ENVS.rim||[1,.9,.7]);setU(p,'uRimK','1f',o.rimK??.35);
 setU(p,'uAlpha','1f',o.alpha??1);setU(p,'uSoft','1f',o.soft??.12);setU(p,'uEm','3fv',o.em||[0,0,0]);setU(p,'uMat','4fv',o.mat||[0,0,0,0]);setU(p,'uMat2','4fv',o.mat2||[0,0,0,0]);setU(p,'uCut','4fv',o.cut||[1,0,0,0]);
 setU(p,'uDef','4fv',o.def||[0,0,0,0]);setU(p,'uSway','1f',o.sway||0);setU(p,'uWind','1f',o.wind||0);setU(p,'uShOn','1f',SHON&&!o.noshr?1:0);setU(p,'uInk','3fv',o.ink||[.11,.07,.14]);
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tS);setU(p,'uSh','1i',1);if(SVP)setU(p,'uSVP','Matrix4fv',false,SVP);
 const tr=(o.alpha??1)<1||o.mode==8;if(tr&&!SKYD&&CURS&&CURS.sky&&SPL.side!=2){sky(CURS.sky);common(p);envU(p);g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tS);setU(p,'uSh','1i',1)}g.bindVertexArray(m.v);
 g.enable(g.DEPTH_TEST);g.depthMask(!tr);if(tr){g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA)}else g.disable(g.BLEND);
 const dr=()=>{if(m.ni)g.drawElementsInstanced(g.TRIANGLES,m.n,m.it,0,m.ni);else g.drawElements(g.TRIANGLES,m.n,m.it,0)};
 g.enable(g.CULL_FACE);g.cullFace(g.BACK);if(o.two)g.disable(g.CULL_FACE);setU(p,'uOut','1f',0);dr();
 if(o.out>0&&!window.NOOUT){g.enable(g.CULL_FACE);g.cullFace(g.FRONT);setU(p,'uOut','1f',o.out*2*Math.tan(CAM.fov/2)/PH);dr();g.cullFace(g.BACK)}
 g.disable(g.CULL_FACE);g.depthMask(true);if(window.PROFD){const RP=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,RP);const t=performance.now();const k=(o.lab||('modo'+(o.mode||0)))+(m.ni?'i':'');PROFD[k]=(PROFD[k]||0)+t-(PROFD._t||t);PROFD._t=t}}
let DRAWSH=0;const ID=new Float32Array(ID16);
// particulas: lista de [x,y,z,tam, r,g,b,a(<0 aditivo), tipo,rot,aspecto,semente, vx,vy,vz,estica]
function parts(L,o={}){if(DRAWSH||!L||!L.length)return;if(!SKYD&&CURS&&CURS.sky&&SPL.side!=2)sky(CURS.sky);const n=L.length,d=new Float32Array(n*16);L.forEach((q,i)=>d.set(q,i*16));const p=P.pt;common(p);g.bindVertexArray(PTV.v);g.bindBuffer(g.ARRAY_BUFFER,PTV.b);g.bufferData(g.ARRAY_BUFFER,d,g.DYNAMIC_DRAW);
 g.enable(g.DEPTH_TEST);g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.disable(g.CULL_FACE);if(o.side=='back'&&SPL.side==2)return;if(o.side=='back')setU(p,'uSide','1f',0);if(o.nodepth)g.disable(g.DEPTH_TEST);
 g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n);g.depthMask(true)}
// fita: pts = [[x,y,z],...], o = {w (largura ou funcao u->w), col [r,g,b], a (ou funcao u->alfa), mode 1 chama | 2 rastro | 0 brilho}
function ribbon(pts,o={}){if(DRAWSH||pts.length<2)return;if(!SKYD&&CURS&&CURS.sky&&SPL.side!=2)sky(CURS.sky);const n=pts.length,d=new Float32Array(n*2*14);let L=0;const acc=[0];for(let i=1;i<n;i++){L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);acc.push(L)}
 for(let i=0;i<n;i++){const a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],T=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),u=i/(n-1),w=typeof o.w=='function'?o.w(u):(o.w||.1),al=typeof o.a=='function'?o.a(u):(o.a??1),c=o.col||[1,1,1];
  for(let s=0;s<2;s++)d.set([...pts[i],...T,s?1:-1,(o.uL?acc[i]*o.uL:u),s,w,c[0],c[1],c[2],al],(i*2+s)*14)}
 const p=P.rb;common(p);setU(p,'uRM','1f',o.mode||0);g.bindVertexArray(RBV.v);g.bindBuffer(g.ARRAY_BUFFER,RBV.b);g.bufferData(g.ARRAY_BUFFER,d,g.DYNAMIC_DRAW);
 g.enable(g.DEPTH_TEST);g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.disable(g.CULL_FACE);if(o.side=='back'&&SPL.side==2)return;g.drawArrays(g.TRIANGLE_STRIP,0,n*2);g.depthMask(true)}
let SKYD=0,CURS=null;function skyNow(){if(CURS&&CURS.sky&&!SKYD&&SPL.side!=2)sky(CURS.sky)}
function sky(s){if(DRAWSH)return;if(window.PROFD){const RP=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,RP);PROFD._t=performance.now()}const p=P.sky;common(p);setU(p,'uIVP','Matrix4fv',false,CAM.inv);if(SPL.side==2)return;setU(p,'uSide','1f',0);
 for(const k of ['uZen','uHor','uGnd','uSunD','uSunC','uMoonD','uFogC'])setU(p,k,'3fv',s[k.slice(1).toLowerCase()]||[0,0,0]);setU(p,'uSky','4fv',[GT,0,0,s.moon||0]);setU(p,'uStars','1f',s.stars||0);
 const mt=s.mt||[],M1=new Float32Array(16),M2=new Float32Array(16);mt.slice(0,4).forEach((m,i)=>{M1.set(m.slice(0,4),i*4);M2.set(m.slice(4,8),i*4)});setU(p,'uMt','4fv',M1);setU(p,'uMtC','4fv',M2);setU(p,'uNMt','1f',Math.min(4,mt.length));
 setU(p,'uCld','4fv',s.cld||[0,0,0,0]);setU(p,'uCldC','4fv',s.cldc||[1,1,1,1]);g.activeTexture(g.TEXTURE2);g.bindTexture(g.TEXTURE_2D,RDG);setU(p,'uRdg','1i',2);g.bindVertexArray(QB.v);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(false);g.disable(g.BLEND);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.depthMask(true);g.depthFunc(g.LESS);SKYD=1;if(window.PROFD){const RP=new Uint8Array(4);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,RP);const t=performance.now();PROFD.ceu=(PROFD.ceu||0)+t-PROFD._t;PROFD._t=t}}
// ---------------- um quadro: S = {cam:{eye,tg,fov,roll}, env, sky, scene(fn), split (profundidade do personagem ou null), shadow:{c,r,d}, post:{...}} ----------------
function quad(){g.bindVertexArray(QB.v);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
function blurTo(src,L,rad){g.useProgram(P.blr.p);g.bindFramebuffer(g.FRAMEBUFFER,L.fb);g.viewport(0,0,L.w,L.h);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,src);setU(P.blr,'uTex','1i',0);setU(P.blr,'uDir','2f',rad,0);quad();
 g.bindFramebuffer(g.FRAMEBUFFER,L.fa);g.bindTexture(g.TEXTURE_2D,L.b);setU(P.blr,'uDir','2f',0,rad);quad()}
function render(S,side,dst){if(window.PROFD)PROFD._t=performance.now();const PF=window.PROF,RPX=new Uint8Array(4),tk=n=>{if(PF){g.bindFramebuffer(g.READ_FRAMEBUFFER,null);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,RPX);const t=performance.now();PF.push([n+side,t-(PF.t||t)]);PF.t=t}};tk('ini');const c=S.cam;camSet({...c,V:lookR(c.eye,c.tg,c.roll||0)});ENVS=S.env;SPL={z:S.split??0,side:S.split==null?0:side};
 // mapa de sombra do sol (uma vez por quadro, na passada de tras)
 SHON=0;if(S.shadow&&side!=2){const sh=S.shadow,sd=norm(ENVS.sunD),eye=[sh.c[0]+sd[0]*sh.d,sh.c[1]+sd[1]*sh.d,sh.c[2]+sd[2]*sh.d];const Vv=lookR(eye,sh.c,0),Pp=ortho(sh.r,sh.d*2.2);SVP=mul(Pp,Vv);
  g.bindFramebuffer(g.FRAMEBUFFER,FSH);g.viewport(0,0,SHN,SHN);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.enable(g.CULL_FACE);g.cullFace(g.FRONT);
  g.useProgram(P.sh.p);setU(P.sh,'uVP','Matrix4fv',false,SVP);DRAWSH=1;const sv=CAM;S.scene();DRAWSH=0;CAM=sv;g.cullFace(g.BACK);SHON=1;S._svp=SVP;tk('sombra')}
 else if(S.shadow){SHON=1;SVP=S._svp}
 g.bindFramebuffer(g.FRAMEBUFFER,FMS);g.viewport(0,0,PW,PH);g.drawBuffers([C0,C1]);g.depthMask(true);
 g.clearBufferfv(g.COLOR,0,side==2?[0,0,0,0]:(S.clear||[0,0,0,1]));g.clearBufferfv(g.COLOR,1,[1e4,0,0,1]);g.clear(g.DEPTH_BUFFER_BIT);
 SKYD=0;CURS=S;S.scene(side);if(S.sky&&side!=2&&!SKYD)sky(S.sky);tk('cena');
 // resolve MSAA (cor e profundidade separadas)
 g.bindFramebuffer(g.READ_FRAMEBUFFER,FMS);g.readBuffer(C0);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,FRC);g.drawBuffers([C0]);g.blitFramebuffer(0,0,PW,PH,0,0,PW,PH,g.COLOR_BUFFER_BIT,g.NEAREST);
 g.readBuffer(C1);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,FRD);g.blitFramebuffer(0,0,PW,PH,0,0,PW,PH,g.COLOR_BUFFER_BIT,g.NEAREST);g.readBuffer(C0);
 tk('resolve');
 const po=S.post||{};g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);
 g.useProgram(P.brt.p);g.bindFramebuffer(g.FRAMEBUFFER,BL[0].fa);g.viewport(0,0,BL[0].w,BL[0].h);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,tC);setU(P.brt,'uTex','1i',0);setU(P.brt,'uThr','1f',po.thr??.85);quad();
 blurTo(BL[0].a,BL[0],1.);blurTo(BL[0].a,BL[1],1.5);blurTo(BL[1].a,BL[2],2.);blurTo(BL[2].a,BL[3],2.5);
 // versao desfocada para a profundidade de campo (1/4 da resolucao, a partir da imagem inteira)
 let blurT=null;if(po.dof&&side!=2){g.useProgram(P.blr.p);g.bindFramebuffer(g.FRAMEBUFFER,BL[1].fb);g.viewport(0,0,BL[1].w,BL[1].h);g.bindTexture(g.TEXTURE_2D,tC);setU(P.blr,'uTex','1i',0);setU(P.blr,'uDir','2f',2.5,0);quad();
  g.bindFramebuffer(g.FRAMEBUFFER,BL[1].fa);g.bindTexture(g.TEXTURE_2D,BL[1].b);setU(P.blr,'uDir','2f',0,2.5);quad();blurT=BL[1].a}
 tk('bloom');g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,PW,PH);const p=P.cmp;g.useProgram(p.p);setU(p,'uT','1f',GT);
 [[tC,'uTex'],[tD,'uDep'],[BL[0].a,'uB1'],[BL[2].a,'uB2'],[BL[3].a,'uB3'],[blurT||tC,'uBlur'],[NZ,'uNz']].forEach(([t,n],i)=>{g.activeTexture(g.TEXTURE0+i);g.bindTexture(g.TEXTURE_2D,t);setU(p,n,'1i',i)});
 setU(p,'uBk','1f',po.bloom??.6);setU(p,'uFocus','1f',po.focus||5);setU(p,'uDofK','1f',po.dof||0);setU(p,'uHaze','1f',po.haze||0);setU(p,'uHazeR','4fv',po.hazeR||[.5,.5,.5,.5]);setU(p,'uExp','1f',po.exp??1);setU(p,'uSat','1f',po.sat??1);
 setU(p,'uLift','3fv',po.lift||[0,0,0]);setU(p,'uGain','3fv',po.gain||[1,1,1]);setU(p,'uFront','1f',side==2?1:0);
 g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ZERO);quad();g.disable(g.BLEND);
 tk('comp');dst.clearRect(0,0,dst.canvas.width,dst.canvas.height);dst.imageSmoothingQuality='high';dst.drawImage(cv,0,0,dst.canvas.width,dst.canvas.height);tk('copia')}
// ---------------- utilidades de matriz ----------------
function lookR(e,t,roll){const V=look(e,t);if(!roll)return V;const r=RZ(-roll*Math.PI/180);return mul(r,V)}
function ortho(r,d){const n=.1,f=d*2.2,m=new Float32Array(16);m[0]=1/r;m[5]=1/r;m[10]=-2/(f-n);m[14]=-(f+n)/(f-n);m[15]=1;return m}
function invert(m){const a=m,o=new Float32Array(16);const a00=a[0],a01=a[1],a02=a[2],a03=a[3],a10=a[4],a11=a[5],a12=a[6],a13=a[7],a20=a[8],a21=a[9],a22=a[10],a23=a[11],a30=a[12],a31=a[13],a32=a[14],a33=a[15];
 const b00=a00*a11-a01*a10,b01=a00*a12-a02*a10,b02=a00*a13-a03*a10,b03=a01*a12-a02*a11,b04=a01*a13-a03*a11,b05=a02*a13-a03*a12,b06=a20*a31-a21*a30,b07=a20*a32-a22*a30,b08=a20*a33-a23*a30,b09=a21*a32-a22*a31,b10=a21*a33-a23*a31,b11=a22*a33-a23*a32;
 let det=b00*b11-b01*b10+b02*b09+b03*b08-b04*b07+b05*b06;if(!det)return o;det=1/det;
 o[0]=(a11*b11-a12*b10+a13*b09)*det;o[1]=(a02*b10-a01*b11-a03*b09)*det;o[2]=(a31*b05-a32*b04+a33*b03)*det;o[3]=(a22*b04-a21*b05-a23*b03)*det;o[4]=(a12*b08-a10*b11-a13*b07)*det;o[5]=(a00*b11-a02*b08+a03*b07)*det;o[6]=(a32*b02-a30*b05-a33*b01)*det;o[7]=(a20*b05-a22*b02+a23*b01)*det;
 o[8]=(a10*b10-a11*b08+a13*b06)*det;o[9]=(a01*b08-a00*b10-a03*b06)*det;o[10]=(a30*b04-a31*b02+a33*b00)*det;o[11]=(a21*b02-a20*b04-a23*b00)*det;o[12]=(a11*b07-a10*b09-a12*b06)*det;o[13]=(a00*b09-a01*b07+a02*b06)*det;o[14]=(a31*b01-a30*b03-a32*b00)*det;o[15]=(a20*b03-a21*b01+a22*b00)*det;return o}
return{g,cv,mesh,chunks,setInst,draw,parts,ribbon,sky,skyNow,render,NZ,lookR,invert,get CAM(){return CAM},get DRAWSH(){return DRAWSH}}})();
// ---------------- geradores de malha ----------------
const MESH=(()=>{
const icos=(sub=3)=>{const t=(1+Math.sqrt(5))/2;let V=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map(norm);
 let F=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
 for(let s=0;s<sub;s++){const C=new Map(),mid=(a,b)=>{const k=a<b?a+'_'+b:b+'_'+a;if(C.has(k))return C.get(k);const m=norm([(V[a][0]+V[b][0])/2,(V[a][1]+V[b][1])/2,(V[a][2]+V[b][2])/2]);V.push(m);C.set(k,V.length-1);return V.length-1};
  const N=[];F.forEach(([a,b,c])=>{const ab=mid(a,b),bc=mid(b,c),ca=mid(c,a);N.push([a,ab,ca],[b,bc,ab],[c,ca,bc],[ab,bc,ca])});F=N}
 return{p:V.flat(),n:V.flat(),i:F.flat()}};
// normais suaves pela media das faces
const normals=m=>{const n=new Float32Array(m.p.length),p=m.p;for(let k=0;k<m.i.length;k+=3){const a=m.i[k]*3,b=m.i[k+1]*3,c=m.i[k+2]*3;const u=[p[b]-p[a],p[b+1]-p[a+1],p[b+2]-p[a+2]],v=[p[c]-p[a],p[c+1]-p[a+1],p[c+2]-p[a+2]],f=cross(u,v);
 for(const q of [a,b,c]){n[q]+=f[0];n[q+1]+=f[1];n[q+2]+=f[2]}}for(let k=0;k<n.length;k+=3){const l=Math.hypot(n[k],n[k+1],n[k+2])||1;n[k]/=l;n[k+1]/=l;n[k+2]/=l}m.n=Array.from(n);return m};
const displace=(m,fn)=>{const p=m.p.slice();for(let k=0;k<p.length;k+=3){const r=fn(p[k],p[k+1],p[k+2]);p[k]=r[0];p[k+1]=r[1];p[k+2]=r[2]}return normals({p,i:m.i.slice(),uv:m.uv})};
// ruido 3D em JS (para formas: pedra, folhagem, cerebro)
const h3=(x,y,z)=>{const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-Math.floor(v)};
const vn3=(x,y,z)=>{const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z),fx=x-ix,fy=y-iy,fz=z-iz,u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
 const L=(a,b,t)=>a+(b-a)*t;return L(L(L(h3(ix,iy,iz),h3(ix+1,iy,iz),u),L(h3(ix,iy+1,iz),h3(ix+1,iy+1,iz),u),v),L(L(h3(ix,iy,iz+1),h3(ix+1,iy,iz+1),u),L(h3(ix,iy+1,iz+1),h3(ix+1,iy+1,iz+1),u),v),w)};
const fbm3=(x,y,z,o=4)=>{let a=0,w=.5,f=1,t=0;for(let i=0;i<o;i++){a+=w*vn3(x*f,y*f,z*f);t+=w;w*=.5;f*=2.03}return a/t};
const cyl=(rt,rb,h,s=24,cap=1,y0=0)=>{const p=[],n=[],uv=[],i=[],sl=(rb-rt)/h,l=Math.hypot(1,sl);for(let j=0;j<=s;j++){const a=j/s*Math.PI*2,c=Math.cos(a),sn=Math.sin(a);p.push(rt*c,y0+h,rt*sn,rb*c,y0,rb*sn);n.push(c/l,sl/l,sn/l,c/l,sl/l,sn/l);uv.push(j/s,1,j/s,0);if(j<s){const b=j*2;i.push(b,b+2,b+1,b+1,b+2,b+3)}}
 if(cap)[[y0+h,rt,1],[y0,rb,-1]].forEach(([yy,r,d])=>{const b=p.length/3;p.push(0,yy,0);n.push(0,d,0);uv.push(.5,.5);for(let j=0;j<=s;j++){const a=j/s*Math.PI*2;p.push(r*Math.cos(a),yy,r*Math.sin(a));n.push(0,d,0);uv.push(.5,.5);if(j<s)d>0?i.push(b,b+2+j,b+1+j):i.push(b,b+1+j,b+2+j)}});return{p,n,uv,i}};
const box=(w,h,d,y0=0)=>{const x=w/2,z=d/2,p=[],n=[],uv=[],i=[];[[[0,0,1],[-x,0,z],[x,0,z],[x,h,z],[-x,h,z]],[[0,0,-1],[x,0,-z],[-x,0,-z],[-x,h,-z],[x,h,-z]],[[1,0,0],[x,0,z],[x,0,-z],[x,h,-z],[x,h,z]],[[-1,0,0],[-x,0,-z],[-x,0,z],[-x,h,z],[-x,h,-z]],[[0,1,0],[-x,h,z],[x,h,z],[x,h,-z],[-x,h,-z]],[[0,-1,0],[-x,0,-z],[x,0,-z],[x,0,z],[-x,0,z]]].forEach(f=>{const b=p.length/3;for(let k=1;k<5;k++){p.push(f[k][0],f[k][1]+y0,f[k][2]);n.push(...f[0]);uv.push(k==2||k==3?1:0,k>2?1:0)}i.push(b,b+1,b+2,b,b+2,b+3)});return{p,n,uv,i}};
// tubo ao longo de uma curva (pontos [x,y,z]) com raio por ponto
const tube=(pts,rad,s=10,caps=1)=>{const p=[],n=[],uv=[],i=[],N=pts.length;let prevN=null;let L=0;for(let k=0;k<N;k++){const a=pts[Math.max(0,k-1)],b=pts[Math.min(N-1,k+1)],T=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);
  if(k>0)L+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1],pts[k][2]-pts[k-1][2]);let Nn=prevN?norm(cross(cross(T,prevN),T)):norm(cross(T,Math.abs(T[1])<.9?[0,1,0]:[1,0,0]));prevN=Nn;const B=cross(T,Nn),r=typeof rad=='function'?rad(k/(N-1)):rad[k]??rad;
  for(let j=0;j<=s;j++){const an=j/s*Math.PI*2,c=Math.cos(an),sn=Math.sin(an),d=[Nn[0]*c+B[0]*sn,Nn[1]*c+B[1]*sn,Nn[2]*c+B[2]*sn];p.push(pts[k][0]+d[0]*r,pts[k][1]+d[1]*r,pts[k][2]+d[2]*r);n.push(...d);uv.push(L,j/s)}
  if(k<N-1)for(let j=0;j<s;j++){const q=k*(s+1)+j;i.push(q,q+1,q+s+1,q+1,q+s+2,q+s+1)}}
 if(caps)[[0,-1],[N-1,1]].forEach(([k,dd])=>{const a=pts[Math.max(0,k-1)],b=pts[Math.min(N-1,k+1)],T=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]).map(v=>v*dd);const c0=p.length/3;p.push(...pts[k]);n.push(...T);uv.push(L,0);
  for(let j=0;j<s;j++){const q=k*(s+1)+j;dd>0?i.push(c0,q+1,q):i.push(c0,q,q+1)}});return{p,n,uv,i}};
const grid=(w,d,nx,nz,fn)=>{const p=[],n=[],uv=[],i=[];for(let z=0;z<=nz;z++)for(let x=0;x<=nx;x++){const X=-w/2+w*x/nx,Z=-d/2+d*z/nz;p.push(X,fn?fn(X,Z):0,Z);n.push(0,1,0);uv.push(x/nx,z/nz);if(x<nx&&z<nz){const q=z*(nx+1)+x;i.push(q,q+nx+1,q+1,q+1,q+nx+1,q+nx+2)}}return normals({p,n,uv,i})};
// disco radial (chao em volta da camera: mais detalhe perto)
const disc=(R,nr,na,fn)=>{const p=[],uv=[],i=[];for(let r=0;r<=nr;r++){const rr=R*Math.pow(r/nr,1.8);for(let a=0;a<=na;a++){const an=a/na*Math.PI*2,X=Math.cos(an)*rr,Z=Math.sin(an)*rr;p.push(X,fn?fn(X,Z):0,Z);uv.push(a/na,r/nr);if(r<nr&&a<na){const q=r*(na+1)+a;i.push(q,q+1,q+na+1,q+1,q+na+2,q+na+1)}}}return normals({p,uv,i})};
const merge=(L)=>{const o={p:[],n:[],uv:[],i:[]};L.forEach(([m,M])=>{const b=o.p.length/3;for(let k=0;k<m.p.length;k+=3){const x=m.p[k],y=m.p[k+1],z=m.p[k+2];o.p.push(M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]);
  const a=m.n[k],bb=m.n[k+1],c=m.n[k+2];const nn=norm([M[0]*a+M[4]*bb+M[8]*c,M[1]*a+M[5]*bb+M[9]*c,M[2]*a+M[6]*bb+M[10]*c]);o.n.push(...nn)}if(m.uv)o.uv.push(...m.uv);else for(let k=0;k<m.p.length/3;k++)o.uv.push(0,0);m.i.forEach(q=>o.i.push(q+b))});return o};
// matriz: translacao, rotacao (graus, ordem Y*X*Z) e escala
const TRS=(t=[0,0,0],r=[0,0,0],s=[1,1,1])=>{const d=Math.PI/180;let M=mul(T4(...t),mul(RY(r[1]*d),mul(RX(r[0]*d),RZ(r[2]*d))));const S=I4();S[0]=s[0];S[5]=s[1]??s[0];S[10]=s[2]??s[0];return mul(M,S)};
return{icos,normals,displace,fbm3,vn3,cyl,box,tube,grid,disc,merge,TRS}})();
