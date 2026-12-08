// avalia expressoes JS na pagina do episodio (story.html): node tools/ev.js "proj('st_porch', 9, -14, 1)" ...
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 640, height: 360 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + __dirname + '/../story.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  for (const e of process.argv.slice(2)) console.log(e, '=>', JSON.stringify(await pg.evaluate(e => eval(e), e)));
  await b.close();
})();
