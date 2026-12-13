// Renderiza os quadros em frames/NNNNN.jpg. Uso: node render.js [workers] [fps] [altura: 1080 | 1440]
// Trecho: T0=166.4 T1=220 OUT=frames_proto node render.js 4 60 1440 (tempo do episodio, em segundos)
// Em partes no mesmo frames/: T1=479.6 node render.js 4 60 1440 e depois ABS=1 T0=479.6 node render.js 4 60 1440
const { chromium } = require('playwright'), fs = require('fs');
const NW = +(process.argv[2] || 4), FPS = +(process.argv[3] || 30), HH = +(process.argv[4] || 1080), DIR = __dirname + '/' + (process.env.OUT || 'frames');
const T0 = +(process.env.T0 || 0), I0 = process.env.ABS ? Math.round(T0 * FPS) : 0;   // ABS=1: o nome do quadro conta desde o inicio do episodio (render em partes)
fs.mkdirSync(DIR, { recursive: true });
async function work(w, N) {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + __dirname + '/story.html?h=' + HH); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  const i0 = Math.floor(N * w / NW), i1 = Math.floor(N * (w + 1) / NW);   // blocos contiguos (cache de cenarios)
  for (let i = i0; i < i1; i++) {
    const f = `${DIR}/${String(I0 + i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue;
    const d = await pg.evaluate(t => { F(t); return CV.toDataURL('image/jpeg', .92) }, T0 + i / FPS);
    fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
    if (i % 300 == 0) console.log('w' + w, i, '/', i1);
  }
  await b.close();
}
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage(); await pg.goto('file://' + __dirname + '/story.html');
  let T = await pg.evaluate(() => DUR); await b.close(); if (process.env.T1) T = Math.min(T, +process.env.T1); T -= T0;
  const N = Math.round(T * FPS), t = Date.now(); console.log('duracao', T, 's ->', N, 'quadros');
  await Promise.all([...Array(NW).keys()].map(w => work(w, N))); console.log('OK', N, (Date.now() - t) / 1000, 's');
})();
