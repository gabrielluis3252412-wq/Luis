// Renderiza o trailer vertical (1080x1920) em frames_trailer/NNNNN.jpg. Uso: node tools/trailer.js [workers] [fps]
// Previa de alguns instantes do trailer: node tools/trailer.js --pv pasta t1 t2 ... (grava pasta/tr_T.jpg)
// Depois: /opt/zv/bin/python tools/trailer_audio.py e o ffmpeg do LEIA-ME.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), PV = process.argv[2] == '--pv';
const NW = PV ? 1 : +(process.argv[2] || 4), FPS = PV ? 60 : +(process.argv[3] || 60), DIR = PV ? process.argv[3] : ROOT + '/frames_trailer';
fs.mkdirSync(DIR, { recursive: true });
async function open() {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + ROOT + '/story.html?h=1920'); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  await pg.addScriptTag({ path: ROOT + '/engine/trailer.js' });
  const N = await pg.evaluate(fps => trPrepare(fps), FPS);
  return [b, pg, N];
}
async function work(w) {
  const [b, pg, N] = await open(), i0 = Math.floor(N * w / NW), i1 = Math.floor(N * (w + 1) / NW);
  for (let i = i0; i < i1; i++) {
    const f = `${DIR}/${String(i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue;
    const d = await pg.evaluate(([k, fps]) => drawTrailer(k, fps), [i, FPS]);
    fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
    if (i % 300 == 0) console.log('w' + w, i, '/', i1);
  }
  await b.close(); return N;
}
async function preview() {
  const [b, pg, N] = await open(); console.log('DUR', (N / FPS).toFixed(2), 's');
  for (const t of process.argv.slice(4)) {
    const d = await pg.evaluate(([k, fps]) => drawTrailer(k, fps), [Math.round(+t * FPS), FPS]);
    fs.writeFileSync(`${DIR}/tr_${t}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close();
}
if (PV) preview();
else (async () => { const t = Date.now(); const r = await Promise.all([...Array(NW).keys()].map(work)); console.log('OK', r[0], 'quadros', (Date.now() - t) / 1000, 's') })();
