// Monta story.html (animacao) e plates.html (cenarios 3D). Uso: node build.js
const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const S='const INK="#1b1024",S=`stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"`;\n';
const FONT=`@font-face{font-family:Poppins;font-weight:800;src:url(fonts/poppins-800.woff)}@font-face{font-family:Poppins;font-weight:900;src:url(fonts/poppins-900.woff)}`;
const DEFS=`<defs><filter id="blr"><feGaussianBlur stdDeviation="7"/></filter><filter id="blr2"><feGaussianBlur stdDeviation="2.5"/></filter>
<radialGradient id="smk"><stop offset="0" stop-color="#ffffff"/><stop offset=".55" stop-color="#eef0f8"/><stop offset="1" stop-color="#c8cce0"/></radialGradient>
<radialGradient id="smk2"><stop offset="0" stop-color="#ffffff" stop-opacity=".9"/><stop offset=".7" stop-color="#dfe3f2" stop-opacity=".5"/><stop offset="1" stop-color="#c8cce0" stop-opacity="0"/></radialGradient>
<linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#cfe6ff" stop-opacity=".35"/><stop offset=".45" stop-color="#ffffff" stop-opacity=".08"/><stop offset=".55" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#9cc4ff" stop-opacity=".18"/></linearGradient></defs>`;
const IMGS=y=>`<img id="i${y}b"><img id="i${y}"><img id="i${y}xb"><img id="i${y}x">`;
const head=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONT}html,body{margin:0;background:#000;overflow:hidden}#st{position:absolute;left:0;top:0;width:1920px;height:1080px;overflow:hidden;background:#05071a}.pl{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:960px 540px}.pl img{position:absolute;left:0;top:0;width:1920px;height:1080px;display:none}svg,canvas{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:960px 540px}#UI,#O,#BG{transform:none}#aw{mix-blend-mode:screen}*{animation:none!important}</style></head><body><div id="st"><canvas id="BG" width="1920" height="1080"></canvas><div class="pl" id="LA">${IMGS('A')}</div><svg id="SV" viewBox="0 0 1920 1080">${DEFS}<g id="sg" filter="url(#blr)"></g><g id="sg2" filter="url(#blr2)"></g><g id="aw"></g><g id="cw"></g></svg><div class="pl" id="LB">${IMGS('B')}</div><svg id="SV2" viewBox="0 0 1920 1080"><g id="cw2"></g><g id="fw"></g></svg><canvas id="O" width="1920" height="1080"></canvas><svg id="UI" viewBox="0 0 1920 1080"></svg></div><script>`;
const JS=['lib.js','rigpack.js','sets.js','roteiro.js','env.js','engine.js','anim.js','fx.js','ter3d.js','cenas.js','main.js','main2.js','main3.js','main4.js','fim.js'];
const CODE=S+JS.filter(f=>fs.existsSync(__dirname+'/'+f)).map(r).join('\n');
// confere a sintaxe antes de gravar (o render em andamento recarrega story.html: nunca gravar uma versao quebrada)
try{new Function(CODE)}catch(e){console.error('ERRO DE SINTAXE, story.html NAO foi gravado:',e.message);process.exit(1)}
fs.writeFileSync(__dirname+'/story.html.tmp',head+CODE+'\n</script></body></html>');fs.renameSync(__dirname+'/story.html.tmp',__dirname+'/story.html');
const p='<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;background:#000}canvas{width:300px}</style></head><body><canvas id="A"></canvas><canvas id="B"></canvas><script>';
fs.writeFileSync(__dirname+'/plates.html',p+S+r('lib.js')+'\n'+r('sets.js')+'\n'+r('plates_main.js')+'\n</script></body></html>');
console.log('story.html e plates.html montados');
