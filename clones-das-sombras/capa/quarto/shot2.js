const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:(+process.env.DSF||2)});
 pg.on('pageerror',e=>console.log('ERR',e.message));pg.on('console',m=>console.log('LOG',m.text()));
 await pg.goto('file://'+__dirname+'/'+(process.argv[2]||'thumb2.html'));await pg.evaluate(()=>document.fonts.ready);await pg.waitForFunction(()=>document.title=='pronto');await pg.waitForTimeout(300);
 await pg.screenshot({path:__dirname+'/'+(process.argv[3]||'thumb2x.png')});await b.close()})();
