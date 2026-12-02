// Monta story.html (a animacao inteira num arquivo). Uso: node build.js
const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const S='const INK="#1b1024",S=`stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;\n';
const FONT=`@font-face{font-family:Poppins;font-weight:800;src:url(fonts/poppins-800.woff)}@font-face{font-family:Poppins;font-weight:900;src:url(fonts/poppins-900.woff)}`;
const DEFS=`<defs><filter id="blr" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter><filter id="blr2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5"/></filter>
<filter id="gw" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="gw2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<linearGradient id="blade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f8ff"/><stop offset=".45" stop-color="#c9d3e2"/><stop offset=".55" stop-color="#8d9bb0"/><stop offset="1" stop-color="#dfe6f2"/></linearGradient>
<linearGradient id="og" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffab2e"/><stop offset="1" stop-color="#ff5a14"/></linearGradient>
<filter id="ink" x="-15%" y="-15%" width="130%" height="130%"><feTurbulence type="fractalNoise" baseFrequency="1.3" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="ink2" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="9" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="sil" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .08 0 0 0 0 .06 0 0 0 0 .05 0 0 0 1 0" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="2" result="n"/><feDisplacementMap in="b" in2="n" scale="2.5" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="holo" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".1 .25 .05 0 .02 .25 .55 .15 0 .2 .3 .6 .2 0 .45 0 0 0 .85 0" result="c"/><feGaussianBlur in="c" stdDeviation="5" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="c"/></feMerge></filter>
<linearGradient id="cy" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9fdff"/><stop offset="1" stop-color="#6fd8ff"/></linearGradient></defs>`;
const L=`position:absolute;left:0;top:0;width:1080px;height:1920px;transform-origin:540px 960px`;
const head=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONT}html,body{margin:0;background:#000;overflow:hidden}#st{position:absolute;left:0;top:0;width:1080px;height:1920px;overflow:hidden;background:#06040c}svg,canvas{${L}}#UI,#O{transform:none}*{animation:none!important}</style></head><body><div id="st">
<canvas id="BG"></canvas><canvas id="G1"></canvas><svg id="SV" viewBox="0 0 1080 1920">${DEFS}<g id="sg"></g><g id="aw"></g><g id="cw"></g></svg><canvas id="G2"></canvas><svg id="SV2" viewBox="0 0 1080 1920"><g id="cw2"></g><g id="fw"></g></svg><canvas id="O"></canvas><svg id="UI" viewBox="0 0 1080 1920"></svg></div><script>`;
const JS=process.env.LAB?['roteiro.js','kanji.js','rigpack.js','motor.js','gl3d.js','anim.js','mundo.js','fogo.js','corpo.js','tinta.js','props.js','lab_main.js','lab.js','fim.js']:['roteiro.js','kanji.js','rigpack.js','motor.js','gl3d.js','anim.js','mundo.js','fogo.js','corpo.js','tinta.js','props.js','main.js','ciencia.js','fim.js'];
const CODE=S+JS.filter(f=>fs.existsSync(__dirname+'/'+f)).map(r).join('\n');
try{new Function(CODE)}catch(e){console.error('ERRO DE SINTAXE, story.html NAO foi gravado:',e.message);process.exit(1)}
const OUTF=process.env.LAB?'/lab.html':'/story.html';fs.writeFileSync(__dirname+OUTF+'.tmp',head+CODE+'\n</script></body></html>');fs.renameSync(__dirname+OUTF+'.tmp',__dirname+OUTF);
console.log('story.html montado');
