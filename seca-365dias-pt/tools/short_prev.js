// Previa do Short: folha de contato com quadros em instantes do Short (s). Uso: node tools/short_prev.js saida.jpg 0.5 2.8 ...
// (SH_H e SH_JS como no tools/short.js; mede o tempo por quadro)
const { chromium } = require('playwright'), path = require('path');
const ROOT = path.join(__dirname, '..');
(async () => {
  const [out, ...ts] = process.argv.slice(2), b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERR', e.message, e.stack.split('\n').slice(1, 3).join(' | ')));
  await pg.goto('file://' + ROOT + '/story.html?h=' + (process.env.SH_H || 2400)); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  await pg.addScriptTag({ path: ROOT + '/' + (process.env.SH_JS || 'engine/short.js') });
  const N = await pg.evaluate(() => { SHORT = true; return shPrepare(60) }); console.log('quadros', N, 'dur', (N / 60).toFixed(2));
  const ims = []; const t0 = Date.now();
  for (const t of ts) ims.push([t, await pg.evaluate(k => drawShort(k, 60), Math.round(+t * 60))]);
  console.log('ms/quadro', ((Date.now() - t0) / ts.length).toFixed(0));
  const cols = Math.min(8, ims.length), rows = Math.ceil(ims.length / cols);
  const html = `<body style="margin:0;background:#222;width:${cols * 270}px">` + ims.map(([t, d]) => `<div style="position:relative;display:inline-block;width:270px;height:480px"><img src="${d}" width=270 height=480><span style="position:absolute;left:4px;top:2px;color:#0ff;font:bold 18px sans-serif;text-shadow:0 0 3px #000">${t}</span></div>`).join('') + '</body>';
  await pg.setViewportSize({ width: cols * 270, height: rows * 480 + 4 }); await pg.setContent(html); await pg.screenshot({ path: out, quality: 85, type: 'jpeg' });
  await b.close(); console.log('ok', out);
})();
