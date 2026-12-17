// Renderiza o Short vertical (1080x1920) em frames_short/NNNNN.jpg. Uso: node tools/short.js [workers] [fps]
// SH_JS=engine/kwai.js SH_DIR=frames_kwai: a versao do Kwai (o mesmo motor com outra lista de edicao).
// SH_H=2400 (padrao): altura do quadro do episodio desenhado por baixo; acima de 1920 sobra resolucao para os zooms da edicao.
// Depois: python3 tools/short_audio.py e o ffmpeg do LEIA-ME.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), NW = +(process.argv[2] || 4), FPS = +(process.argv[3] || 60), DIR = ROOT + '/' + (process.env.SH_DIR || 'frames_short'), JS = ROOT + '/' + (process.env.SH_JS || 'engine/short.js');
fs.mkdirSync(DIR, { recursive: true });
async function open() {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + ROOT + '/story.html?h=' + (process.env.SH_H || 2400)); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  await pg.addScriptTag({ path: JS });
  const N = await pg.evaluate(fps => { SHORT = true; return shPrepare(fps) }, FPS);
  return [b, pg, N];
}
async function work(w) {
  const [b, pg, N] = await open(), i0 = Math.floor(N * w / NW), i1 = Math.floor(N * (w + 1) / NW);
  for (let i = i0; i < i1; i++) {
    const f = `${DIR}/${String(i).padStart(5, '0')}.jpg`; if (fs.existsSync(f)) continue;
    const d = await pg.evaluate(([k, fps]) => drawShort(k, fps), [i, FPS]);
    fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64'));
    if (i % 300 == 0) console.log('w' + w, i, '/', i1);
  }
  await b.close(); return N;
}
(async () => { const t = Date.now(); const r = await Promise.all([...Array(NW).keys()].map(work)); console.log('OK', r[0], 'quadros', (Date.now() - t) / 1000, 's') })();
