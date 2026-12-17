// Quadro unico em resolucao cheia: node fr.js out.jpg t [crop x y w h]  (altura de saida: H=1440 node fr.js ...)
const { chromium } = require('playwright');
(async () => {
  const [out, t, ...c] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + __dirname + '/story.html?h=' + (process.env.H || 1080)); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const d = await pg.evaluate(t => { F(t); return CV.toDataURL('image/jpeg', .9) }, +t);
  require('fs').writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
  if (c.length) require('child_process').execSync(`ffmpeg -v error -y -i ${out} -vf crop=${c[2]}:${c[3]}:${c[0]}:${c[1]} ${out}.c.jpg && mv ${out}.c.jpg ${out}`);
  await b.close();
})();
