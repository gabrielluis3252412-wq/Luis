// Monta story.html (animacao). Uso: node build.js
const fs=require('fs'),r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const FONT=`@font-face{font-family:Poppins;font-weight:800;src:url(fonts/poppins-800.woff)}@font-face{font-family:Poppins;font-weight:900;src:url(fonts/poppins-900.woff)}`;
const L='position:absolute;left:0;top:0;width:1080px;height:1920px';
const head=`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${FONT}html,body{margin:0;background:#000;overflow:hidden}#st{${L};overflow:hidden;background:#000;transform-origin:540px 960px}canvas,svg{${L}}*{animation:none!important}</style></head><body><div id="st">
<canvas id="G3A"></canvas><svg id="SVA" viewBox="0 0 1080 1920"></svg><canvas id="WH"></canvas><svg id="SVB" viewBox="0 0 1080 1920"></svg><canvas id="G3B"></canvas><canvas id="OV"></canvas><svg id="FXS" viewBox="0 0 1080 1920"></svg><svg id="UI" viewBox="0 0 1080 1920"></svg></div><script>
const RS=window.RS||1;for(const id of ['WH','OV']){const c=document.getElementById(id);c.width=1080*RS;c.height=1920*RS}const OVC=document.getElementById('OV').getContext('2d');OVC.setTransform(RS,0,0,RS,0,0);
`;
const JS=['lib.js','rig.js','sets.js','wheel.js','roteiro.js','env.js','engine.js','main.js','sfxlist.js'];
fs.writeFileSync(__dirname+'/story.html',head+JS.filter(f=>fs.existsSync(__dirname+'/'+f)).map(r).join('\n')+'\n</script></body></html>');
console.log('story.html montado');
