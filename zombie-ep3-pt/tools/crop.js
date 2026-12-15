// recortes ampliados de varios instantes (conferir maos, portas, contato): node tools/crop.js out.jpg fx fy fw fh t1 t2 ...
// fx fy fw fh: recorte em fracoes da tela (0..1); t: tempo do episodio, ou 'n123.4' = instante da narracao
const { chromium } = require('playwright');
(async () => {
  const [out, fx, fy, fw, fh, ...ts] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 640, height: 360 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + __dirname + '/../story.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const ims = [];
  for (const t of ts) ims.push([t, await pg.evaluate(([t, fx, fy, fw, fh]) => { const tt = t[0] == 'n' ? tinv(+t.slice(1)) : +t; F(tt);
    const c = document.createElement('canvas'), w = CV.width * fw, h = CV.height * fh; c.width = 480; c.height = Math.round(480 * h / w);
    c.getContext('2d').drawImage(CV, CV.width * fx, CV.height * fy, w, h, 0, 0, c.width, c.height); return [tt, c.toDataURL('image/jpeg', .85), c.height] }, [t, +fx, +fy, +fw, +fh])]);
  const cols = Math.min(5, ims.length), rows = Math.ceil(ims.length / cols), ch = ims[0][1][2];
  const html = `<body style="margin:0;background:#222;width:${cols * 480}px">` + ims.map(([l, [t, d]]) => `<div style="position:relative;display:inline-block;width:480px;height:${ch}px"><img src="${d}" width=480 height=${ch}><span style="position:absolute;left:4px;top:2px;color:#0ff;font:bold 16px sans-serif;text-shadow:0 0 3px #000">${l} @${t.toFixed(2)}</span></div>`).join('') + '</body>';
  await pg.setViewportSize({ width: cols * 480, height: rows * ch + 4 }); await pg.setContent(html); await pg.screenshot({ path: out, quality: 85, type: 'jpeg' });
  await b.close(); console.log('ok', out, ims.length);
})();
