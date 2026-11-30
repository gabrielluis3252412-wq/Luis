// Exporta a lista de efeitos e deixas de trilha (definidas junto com os planos) para sfx.json
const {chromium}=require('playwright'),fs=require('fs');
(async()=>{const b=await chromium.launch();const pg=await b.newPage();await pg.goto('file://'+__dirname+'/story.html');
 const r=await pg.evaluate(()=>{const st=MOT.footsteps();return{total:TOTAL,sfx:SFX.concat(st).sort((a,b)=>a[0]-b[0]),mus:MUS.slice().sort((a,b)=>a[0]-b[0]),dias:DIAS}});  // passos: do toque de cada pe na animacao
 fs.writeFileSync(__dirname+'/sfx.json',JSON.stringify(r));const n={};r.sfx.forEach(s=>n[s[1]]=(n[s[1]]||0)+1);console.log(r.sfx.length,'efeitos',r.mus.length,'deixas');console.log(JSON.stringify(n));await b.close()})();
