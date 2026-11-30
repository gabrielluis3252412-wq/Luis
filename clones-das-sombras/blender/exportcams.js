// Exporta as cameras dos cenarios (PLATES em sets.js) para blender/cams.json: o Blender usa exatamente a mesma
// projecao que o motor usa para colocar os personagens (mesma posicao, alvo e campo de visao vertical).
const fs=require('fs'),vm=require('vm'),r=f=>fs.readFileSync(__dirname+'/../'+f,'utf8');
const ctx={console,Math,Float32Array,Array,Object,JSON,W:1920,H:1080,document:{getElementById:()=>({})},window:{}};vm.createContext(ctx);
vm.runInContext('const INK="#1b1024",S="";\n'+r('lib.js')+'\n'+r('sets.js')+'\n;this.__P=PLATES;this.__S=SETS;',ctx);
const out={};for(const [k,p] of Object.entries(ctx.__P))out[k]={set:p.set,eye:[...p.cam.eye],tg:[...p.cam.tg],fov:p.cam.fov};
fs.writeFileSync(__dirname+'/cams.json',JSON.stringify(out,null,1));console.log(Object.keys(out).length,'cameras:',Object.keys(out).join(' '));
