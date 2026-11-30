const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--allow-file-access-from-files']});const pg=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
 await pg.goto('file://'+__dirname+'/capa.html');await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(300);
 await pg.screenshot({path:__dirname+'/capa.png'});await b.close()})();
