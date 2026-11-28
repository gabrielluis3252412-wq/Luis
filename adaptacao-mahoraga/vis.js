// Ferramenta de conferencia dos cenarios: node vis.js set ex ey ez tx ty tz fov [T] ... -> _pv/vis.jpg (grade)
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const a=process.argv.slice(2),views=[];for(let i=0;i<a.length;){views.push({set:a[i],eye:a.slice(i+1,i+4).map(Number),tg:a.slice(i+4,i+7).map(Number),fov:+a[i+7]});i+=8}
 const r=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
 const html=`<html><body style="margin:0;background:#000"><canvas id=c width=540 height=960></canvas><script>${r('lib.js')}\n${r('sets.js')}\nconst G=mkGL(document.getElementById('c'));window.V=v=>{const S=SETS[v.set];const VP=mul(persp(v.fov,540/960,S.near,S.far),lookR(v.eye,v.tg));drawSet(G,S,v.set,VP,v.eye,{T:3,crowd:.6});return document.getElementById('c').toDataURL('image/jpeg',.9)}</script></body></html>`;
 fs.writeFileSync('/tmp/claude-0/vis.html',html);
 const b=await chromium.launch();const pg=await b.newPage({viewport:{width:540,height:960}});pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>console.log('C',m.text()));
 await pg.goto('file:///tmp/claude-0/vis.html');const out=[];for(const v of views){const t=Date.now();out.push(await pg.evaluate(v=>V(v),v));console.log(v.set,Date.now()-t,'ms')}
 await b.close();out.forEach((d,i)=>fs.writeFileSync(`_pv/v${i}.jpg`,Buffer.from(d.split(',')[1],'base64')));
 require('child_process').execSync(`python3 -c "
from PIL import Image
n=${out.length};C=min(n,4);R=(n+C-1)//C
s=Image.new('RGB',(540*C,960*R))
for i in range(n):s.paste(Image.open(f'_pv/v{i}.jpg'),((i%C)*540,(i//C)*960))
s.save('_pv/vis.jpg',quality=85)"`);console.log('_pv/vis.jpg')})();
