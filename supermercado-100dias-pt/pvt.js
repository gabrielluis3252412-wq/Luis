// Previa: node pvt.js out.jpg t1 t2 ... (folha de contato; 'n104.2' = tempo da narracao) | node pvt.js --blocks out.jpg (um quadro por bloco)
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const a = process.argv.slice(2); let out = a[0], ts;
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message, e.stack.split('\n').slice(1,4).join(' | '))); pg.on('console', m => { if (m.type() == 'error' && !/FILE_NOT_FOUND/.test(m.text())) console.log('CONSOLE', m.text()) });
  await pg.goto('file://' + __dirname + '/story.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  if (out == '--blocks') { out = a[1]; const [i0, i1, fr] = [+(a[2] || 1), +(a[3] || 999), +(a[4] || .55)]; const B = await pg.evaluate(() => BLOCKS); ts = await pg.evaluate(([B, i0, i1, fr]) => B.map((x, i) => [i + 1, tinv(x[0] + (x[1] - x[0]) * fr)]).filter(x => x[0] >= i0 && x[0] <= i1), [B, i0, i1, fr]) }
  else if (out == '--gaps') { out = a[1]; const fr = (a[2] || '.2,.55,.9').split(',').map(Number); ts = await pg.evaluate(fr => GS.flatMap(g => fr.map(f => [g.id + ' ' + f, g.s + g.d * f])), fr) }
  else ts = await pg.evaluate(a => a.map(t => [t, t[0] == 'n' ? tinv(+t.slice(1)) : t[0] == 'g' ? (g => g.s + +t.split(':')[2])(GS.find(g => g.id == t.split(':')[1])) : +t]), a.slice(1));   // 'n123.4' = instante da narracao; 'g:g_carro:2.5' = 2,5 s dentro da pausa
  const ims = [];
  for (const [lab, t] of ts) { const d = await pg.evaluate(t => { F(t); return CV.toDataURL('image/jpeg', .8) }, t); ims.push([lab, t, d]) }
  // folha de contato
  const cols = Math.min(4, ims.length), rows = Math.ceil(ims.length / cols);
  const html = `<body style="margin:0;background:#222;width:${cols * 640}px">` + ims.map(([l, t, d]) => `<div style="position:relative;display:inline-block;width:640px;height:360px"><img src="${d}" width=640 height=360><span style="position:absolute;left:6px;top:4px;color:#0ff;font:bold 22px sans-serif;text-shadow:0 0 3px #000">${l} @${(+t).toFixed(2)}</span></div>`).join('') + '</body>';
  await pg.setViewportSize({ width: cols * 640, height: rows * 360 + 4 }); await pg.setContent(html); await pg.screenshot({ path: out, quality: 80, type: 'jpeg' });
  await b.close(); console.log('ok', out, ims.length);
})();
