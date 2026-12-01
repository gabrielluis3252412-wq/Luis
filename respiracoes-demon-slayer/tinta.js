// =====================================================================
//  TINTA (sumi-e), FISICA (holograma), SONHO e INTERFACE
//  - papel de arroz com fibras, montanhas em aguada, sol vermelho, samurais em silhueta de tinta (o mesmo rig,
//    pintado de preto), caligrafia tracada pincelada a pincelada (KanjiVG), circulo enso, linhas de foco;
//  - holograma azul da fisica (energia = 1/2 m v^2, cadeia de transferencia do chao ate a ponta da lamina);
//  - espaco do "sonho" (desbloqueio) e elementos de interface (titulo, medidores, onda da respiracao...).
// =====================================================================
const TINTA=(()=>{const R=(i,a)=>rnd(i,a);let PAPER=null;
// ---------- papel (gerado uma vez) ----------
function paper(){if(PAPER)return PAPER;const w=Math.round(W*RS),h=Math.round(H*RS),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
 const id=x.createImageData(w,h),d=id.data;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;const n=(R(i*.37+j*1.13,1.7)-.5)*10+(R(Math.floor(i/3)+Math.floor(j/9)*97,3.1)-.5)*6;const v=Math.sin(i*.013+j*.002)*3;
  d[k]=238+n+v;d[k+1]=228+n+v;d[k+2]=206+n*.8+v;d[k+3]=255}x.putImageData(id,0,0);
 // fibras
 x.globalAlpha=.07;x.strokeStyle='#8a7a5a';x.lineWidth=RS;for(let i=0;i<900;i++){const px=R(i,4.4)*w,py=R(i,5.5)*h,a=R(i,6.6)*6.28,l=(8+R(i,7.7)*30)*RS;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a+.5)*l*.5,py+Math.sin(a+.5)*l*.5,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
 x.globalAlpha=1;const g=x.createRadialGradient(w/2,h/2,h*.25,w/2,h/2,h*.75);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(90,60,20,.28)');x.fillStyle=g;x.fillRect(0,0,w,h);PAPER=c;return c}
// ---------- aguada de montanhas (camadas) ----------
function mountains(c,t,o={}){const L=o.layers||[[1180,.55,'#2b2a30',140,.5],[1300,.42,'#3d3b44',110,.35],[1420,.3,'#5a5660',80,.22]];
 L.forEach(([base,amp,col,fq,al],li)=>{c.save();c.globalAlpha=al*(o.a??1);c.filter=`blur(${R2(2+li*2.5)}px)`;c.beginPath();c.moveTo(-50,H+50);for(let x=-50;x<=W+50;x+=12){const n=Math.sin(x/fq+li*2.1)*.5+Math.sin(x/(fq*.37)+li)*.3+Math.sin(x/(fq*.13)+li*5)*.12;c.lineTo(x+(o.dx||0)*(li+1),base-(amp*260)*(n+.6))}
  c.lineTo(W+50,H+50);c.closePath();const g=c.createLinearGradient(0,base-300,0,base+300);g.addColorStop(0,col);g.addColorStop(1,'rgba(60,55,60,0)');c.fillStyle=g;c.fill();c.restore()})}
function sun(c,x,y,r,a=1){c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#e8452a');g.addColorStop(.92,'#d8341c');g.addColorStop(1,'rgba(200,40,20,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill();c.restore()}
// pinceladas de nevoa
function mist(c,t,y,a){c.save();c.globalAlpha=a;c.filter='blur(14px)';c.fillStyle='#f4ecdc';for(let i=0;i<5;i++){const x=((t*20+i*260)%(W+400))-200;c.beginPath();c.ellipse(x,y+i*18,260,26,0,0,Math.PI*2);c.fill()}c.restore()}
// ---------- caligrafia: tracos do KanjiVG (caixa 109x109) desenhados com pincel ----------
// k = progresso 0..1 do desenho do caractere; cada traco tem duracao proporcional ao comprimento
const KL=new Map();const plen=d=>{let v=KL.get(d);if(v==null){const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',d);v=p.getTotalLength();KL.set(d,v)}return v};
function kanji(ch,x,y,size,k,o={}){const S=KANJI[ch];if(!S)return'';const lens=S.map(plen),tot=lens.reduce((a,b)=>a+b,0);let acc=0,s='';const sc=size/109,col=o.col||'#16110e';
 S.forEach((d,i)=>{const a=acc/tot,b=(acc+lens[i])/tot;acc+=lens[i];const q=cl((k-a)/Math.max(1e-3,b-a));if(q<=0)return;const L=lens[i],dash=`stroke-dasharray="${R2(L,2)} ${R2(L+5,2)}" stroke-dashoffset="${R2(L*(1-q),2)}"`;
  s+=`<path d="${d}" fill="none" stroke="${col}" stroke-width="${o.w||8.5}" stroke-linecap="round" stroke-linejoin="round" ${dash} opacity=".95"/>`+
     `<path d="${d}" fill="none" stroke="${col}" stroke-width="${(o.w||8.5)*1.35}" stroke-linecap="round" ${dash} opacity=".25"/>`});
 return`<g transform="translate(${R2(x-size/2)} ${R2(y-size/2)}) scale(${R2(sc,4)})" filter="${o.nf?'':'url(#ink)'}">${s}</g>`}
// enso (circulo zen) pincelado
function enso(x,y,r,k,o={}){if(k<=0)return'';const a0=-1.9,a1=a0+Math.PI*1.86*cl(k);let s='';for(let j=0;j<3;j++){const w=(o.w||22)*(1-j*.28),pts=[];for(let i=0;i<=60;i++){const a=lp(a0,a1,i/60),rr=r*(1+.02*sn(a*3+j));pts.push([x+Math.cos(a)*rr,y+Math.sin(a)*rr])}
  s+=`<path d="M${pts.map(p=>R2(p[0])+' '+R2(p[1])).join('L')}" fill="none" stroke="${o.col||'#16110e'}" stroke-width="${R2(w)}" stroke-linecap="round" opacity="${R2(.85-j*.25,2)}"/>`}return`<g filter="url(#ink)">${s}</g>`}
// linhas de foco (manga) convergindo para um ponto
function focus(x,y,k,o={}){if(k<=0)return'';let s='';const n=o.n||70;for(let i=0;i<n;i++){const a=i/n*Math.PI*2+R(i,1.3)*.06,r0=(o.r0||160)+R(i,2.2)*120,r1=1500,w=(2+R(i,3.3)*9)*k;
  const p0=[x+Math.cos(a)*r0,y+Math.sin(a)*r0],p1=[x+Math.cos(a-.012)*r1,y+Math.sin(a-.012)*r1],p2=[x+Math.cos(a+.012)*r1,y+Math.sin(a+.012)*r1];s+=`<path d="M${R2(p0[0])} ${R2(p0[1])}L${R2(p1[0])} ${R2(p1[1])}L${R2(p2[0])} ${R2(p2[1])}Z" fill="${o.col||'#16110e'}" opacity="${R2(.85*k,2)}"/>`}return s}
// ---------- holograma (fisica): fundo azul com grade ----------
function holoBG(c,t,o={}){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#03122a');g.addColorStop(.6,'#061f3f');g.addColorStop(1,'#020a18');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.save();c.strokeStyle='rgba(80,190,255,.10)';c.lineWidth=1.2;const s=60,ox=(t*12)%s;for(let x=-s;x<W+s;x+=s){c.beginPath();c.moveTo(x+ox,0);c.lineTo(x+ox,H);c.stroke()}for(let y=0;y<H;y+=s){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
 c.strokeStyle='rgba(80,190,255,.22)';for(let x=-s*5;x<W+s*5;x+=s*5){c.beginPath();c.moveTo(x+ox,0);c.lineTo(x+ox,H);c.stroke()}c.restore();
 // perspectiva do chao
 c.save();c.strokeStyle='rgba(90,200,255,.18)';const hy=o.hy||1380;for(let i=-12;i<=12;i++){c.beginPath();c.moveTo(CX+i*30,hy);c.lineTo(CX+i*260,H);c.stroke()}for(let k=0;k<8;k++){const y=hy+Math.pow(k/8,1.8)*(H-hy);c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}c.restore()}
// ---------- sonho (desbloqueio): nebulosa quente ----------
function dreamBG(c,t,k=1){const g=c.createRadialGradient(CX,CY*.9,50,CX,CY,H*.75);g.addColorStop(0,'#3a1840');g.addColorStop(.5,'#1a0b2e');g.addColorStop(1,'#07040f');c.fillStyle=g;c.fillRect(0,0,W,H);
 c.save();c.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const a=t*.15+i*.7,x=CX+Math.cos(a)*260*(1+i%3*.3),y=CY+Math.sin(a*1.3)*420;const r=300+120*(i%4);const q=c.createRadialGradient(x,y,0,x,y,r);const col=i%3==0?'255,120,40':i%3==1?'120,80,255':'255,60,120';q.addColorStop(0,`rgba(${col},${R2(.12*k,3)})`);q.addColorStop(1,`rgba(${col},0)`);c.fillStyle=q;c.fillRect(x-r,y-r,2*r,2*r)}
 for(let i=0;i<160;i++){const x=R(i,1.1)*W,y=(R(i,2.2)*H-t*(20+40*R(i,3.3)))%H,yy=y<0?y+H:y;c.fillStyle=`rgba(255,${180+Math.round(R(i,4)*70)},150,${R2(.5*k*(.4+.6*Math.abs(sn(t*2+i))),2)})`;c.fillRect(x,yy,2+2*R(i,5),2+2*R(i,5))}c.restore()}
return{paper,mountains,sun,mist,kanji,enso,focus,holoBG,dreamBG}})();
// =====================================================================
//  INTERFACE (SVG): titulo, onda da respiracao, barra de forca, estrelas da tontura, medidores, legendas 3D
// =====================================================================
const UI=(()=>{
const OUT='#140a12';
// titulo flamejante em 2 linhas: entra palavra por palavra
function title(l1,l2,y,t1,t2,o={}){const a=ob(GT,t1,.35),b=ob(GT,t2,.4);if(a<=0)return'';const sh=(o.sh||0)*sn(GT*60);const sz2=o.sz2||112,sz1=o.sz1||58;
 const w2=twidth(l2,sz2);const sc2=Math.min(1,(W-90)/w2);
 return`<g transform="translate(${CX+sh} ${y})">`+TXT(l1,0,0,sz1,'#ffffff',{sc:a,sc2:OUT,ls:2})+
  (b>0?`<g transform="translate(0 ${R2(sz2*.95)}) scale(${R2(b*sc2,3)})"><text x="0" y="0" text-anchor="middle" font-family="Poppins" font-weight="900" font-size="${sz2}" fill="none" stroke="${OUT}" stroke-width="${R2(sz2*.26)}" stroke-linejoin="round" letter-spacing="-1">${l2}</text><text x="0" y="0" text-anchor="middle" font-family="Poppins" font-weight="900" font-size="${sz2}" fill="url(#og)" stroke="#fff4c8" stroke-width="2.5" letter-spacing="-1">${l2}</text></g>`:'')+'</g>'}
// onda da respiracao (frequencia crescente): faixa com o desenho da onda e contador
function breathWave(x,y,w,h,ph,f,lab,val,a=1,col='#7fe3ff'){if(a<=0)return'';let d='';for(let i=0;i<=120;i++){const u=i/120;const v=Math.sin(ph-(1-u)*f*6.283*1.2);d+=(i?'L':'M')+R2(x+u*w)+' '+R2(y+h/2-v*h*.38)}
 return`<g opacity="${R2(a,2)}"><rect x="${x-14}" y="${y-56}" width="${w+28}" height="${h+70}" rx="22" fill="rgba(8,10,30,.72)" stroke="${OUT}" stroke-width="6"/>`+TXT(lab,x,y-14,32,'#fff',{anchor:'start',fw:800})+TXT(val,x+w,y-14,38,col,{anchor:'end'})+
  `<path d="${d}" fill="none" stroke="${col}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>`}
function bar(x,y,w,val,lab,col,a=1){if(a<=0)return'';return`<g opacity="${R2(a,2)}">${TXT(lab,x,y-16,34,'#fff',{anchor:'start',fw:900})}<rect x="${x}" y="${y}" width="${w}" height="38" rx="19" fill="rgba(255,255,255,.14)" stroke="${OUT}" stroke-width="6"/><rect x="${x}" y="${y}" width="${R2(Math.max(38,w*cl(val)))}" height="38" rx="19" fill="${col}" stroke="${OUT}" stroke-width="6"/></g>`}
// estrelinhas girando em volta da cabeca (tontura)
function stars(hx,hy,r,t,a=1){let s='';for(let i=0;i<5;i++){const an=t*4.2+i/5*Math.PI*2,x=hx+Math.cos(an)*r,y=hy+Math.sin(an)*r*.32,z=Math.sin(an);const sc=(.75+.25*z)*r/150;
  s+=`<g transform="translate(${R2(x)} ${R2(y)}) scale(${R2(sc,3)}) rotate(${R2(t*200+i*40)})" opacity="${R2(a*(.65+.35*z),2)}"><path d="M0-30L9-9L30-8L13 6L19 28L0 15L-19 28L-13 6L-30-8L-9-9Z" fill="#ffd23f" stroke="${OUT}" stroke-width="5" stroke-linejoin="round"/></g>`}return s}
// medidor semicircular (pH): faixa normal verde, alcalose vermelha a direita
function gauge(x,y,r,val,lab,o={}){const a=o.a??1;if(a<=0)return'';const ang=v=>Math.PI*(1+v);const arc=(v0,v1,col,w)=>{const p0=[x+Math.cos(ang(v0))*r,y+Math.sin(ang(v0))*r],p1=[x+Math.cos(ang(v1))*r,y+Math.sin(ang(v1))*r];return`<path d="M${R2(p0[0])} ${R2(p0[1])}A${r} ${r} 0 0 1 ${R2(p1[0])} ${R2(p1[1])}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="butt"/>`};
 const v=cl(val),na=ang(v);return`<g opacity="${R2(a,2)}"><rect x="${x-r-40}" y="${y-r-90}" width="${2*r+80}" height="${r+170}" rx="26" fill="rgba(8,10,30,.75)" stroke="${OUT}" stroke-width="6"/>`+TXT(lab,x,y-r-40,38,'#fff')+
  arc(0,1,'rgba(255,255,255,.15)',34)+arc(.35,.6,'#35d07f',34)+arc(.6,1,'#ff5a4a',34)+arc(0,.35,'#5aa0ff',34)+
  `<path d="M${x} ${y}L${R2(x+Math.cos(na)*(r-6))} ${R2(y+Math.sin(na)*(r-6))}" stroke="#fff" stroke-width="10" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="16" fill="#fff" stroke="${OUT}" stroke-width="5"/>`+
  (o.lo?TXT(o.lo,x-r+10,y+52,30,'#9ec6ff',{fw:800}):'')+(o.hi?TXT(o.hi,x+r-10,y+52,30,'#ffb0a8',{fw:800}):'')+(o.mid?TXT(o.mid,x,y+56,40,o.midc||'#fff'):'')+'</g>'}
// rotulo preso a um ponto 3D (com linha)
function tag3(x,y,z,txt,col,o={}){const p=P3(x,y,z),a=o.a??1;if(a<=0||p[3]<.1)return'';const dx=o.dx??0,dy=o.dy??-90,sz=o.sz||44,w=twidth(txt,sz)+40;
 const tx=Math.max(w/2+20,Math.min(W-w/2-20,p[0]+dx)),ty=p[1]+dy;return`<g opacity="${R2(a,2)}"><path d="M${R2(p[0])} ${R2(p[1])}L${R2(tx)} ${R2(ty+sz*.45)}" stroke="#fff" stroke-width="4"/><circle cx="${R2(p[0])}" cy="${R2(p[1])}" r="8" fill="#fff" stroke="${OUT}" stroke-width="3"/>`+
  `<rect x="${R2(tx-w/2)}" y="${R2(ty-sz*.9)}" width="${R2(w)}" height="${R2(sz*1.4)}" rx="${R2(sz*.4)}" fill="${col}" stroke="${OUT}" stroke-width="5"/>`+TXT(txt,tx,ty+sz*.1,sz,'#fff',{nost:1})+'</g>'}
// cartao com texto (centro x,y)
function card(x,y,txt,sz,col,a=1,o={}){if(a<=0)return'';const w=twidth(txt,sz)+(o.pad||50),h=sz*1.55;return`<g opacity="${R2(cl(a),2)}" transform="translate(${R2(x)} ${R2(y)}) scale(${R2(o.sc??1,3)}) rotate(${o.rot||0})"><rect x="${R2(-w/2)}" y="${R2(-h/2)}" width="${R2(w)}" height="${R2(h)}" rx="${R2(h*.3)}" fill="${col}" stroke="${OUT}" stroke-width="7"/>`+TXT(txt,0,sz*.36,sz,o.tc||'#fff',{nost:1})+'</g>'}
// onomatopeia de quadrinho
function boom(txt,x,y,sz,t0,col='#ffd23f',o={}){const k=ob(GT,t0,.18);if(k<=0||GT>t0+(o.dur||1.1))return'';const f=1-cl((GT-t0-(o.dur||1.1)+.25)/.25);const j=(o.shake??6)*Math.exp(-(GT-t0)*5);
 return`<g transform="translate(${R2(x+j*sn(GT*80))} ${R2(y+j*sn(GT*67))}) rotate(${o.rot||-6}) scale(${R2(k,3)})" opacity="${R2(f,2)}"><text x="0" y="0" text-anchor="middle" font-family="Poppins" font-weight="900" font-size="${sz}" fill="none" stroke="${OUT}" stroke-width="${R2(sz*.28)}" stroke-linejoin="round">${txt}</text><text x="0" y="0" text-anchor="middle" font-family="Poppins" font-weight="900" font-size="${sz}" fill="${col}" stroke="#fff" stroke-width="3">${txt}</text></g>`}
return{title,breathWave,bar,stars,gauge,tag3,card,boom}})();
