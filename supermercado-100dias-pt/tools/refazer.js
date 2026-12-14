// Refaz so os quadros que a camada de polimento (engine/polish.js) muda: os zooms das piadas e os gestos.
// Uso: NODE_PATH=$(npm root -g) node tools/refazer.js [workers] [fps] [altura]   (padrao 4 60 1440)
//      LISTA=1 ... so mostra os trechos (quadros) sem renderizar.
// Os quadros antigos desses trechos sao guardados em frames_v1/ (a versao anterior pode ser remontada) e os novos
// sao gravados por cima em frames/, com a mesma numeracao do episodio inteiro.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), NW = +(process.argv[2] || 4), FPS = +(process.argv[3] || 60), HH = +(process.argv[4] || 1440);
const DIR = ROOT + '/frames', BAK = ROOT + '/frames_v1', ARGS = ['--allow-file-access-from-files', '--disable-web-security'];
async function page() {
  const b = await chromium.launch({ args: ARGS }), pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + ROOT + '/story.html?h=' + HH); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 }); return [b, pg];
}
(async () => {
  let [b, pg] = await page();
  const R = await pg.evaluate(fps => {   // trechos [primeiro, ultimo] em quadros do episodio inteiro
    const r = [];
    for (const p of PUNCH) { puInit(p); r.push([Math.floor(tinv(p.t0) * fps) - 1, Math.ceil(tinv(Math.min(p.t1, p.S.t1)) * fps) + 1]) }
    for (const [t0, t1] of EP_GEST) r.push([Math.floor(tinv(t0) * fps) - 1, Math.ceil(tinv(t1) * fps) + 1]);
    r.sort((a, b) => a[0] - b[0]); const m = [];
    for (const x of r) if (m.length && x[0] <= m[m.length - 1][1] + 1) m[m.length - 1][1] = Math.max(m[m.length - 1][1], x[1]); else m.push(x.slice());
    return m;
  }, FPS);
  await b.close();
  const idx = R.flatMap(([a, z]) => Array.from({ length: z - a + 1 }, (_, i) => a + i));
  console.log(R.length, 'trechos,', idx.length, 'quadros:', R.map(([a, z]) => `${a}-${z}`).join(' '));
  if (process.env.LISTA) return;
  fs.mkdirSync(BAK, { recursive: true });
  for (const i of idx) { const n = String(i).padStart(5, '0') + '.jpg'; if (fs.existsSync(`${DIR}/${n}`) && !fs.existsSync(`${BAK}/${n}`)) fs.copyFileSync(`${DIR}/${n}`, `${BAK}/${n}`) }
  const t = Date.now();
  await Promise.all([...Array(NW).keys()].map(async w => {
    const [b, pg] = await page(), part = idx.slice(Math.floor(idx.length * w / NW), Math.floor(idx.length * (w + 1) / NW));
    for (let j = 0; j < part.length; j++) {
      const i = part[j], d = await pg.evaluate(t => { F(t); return CV.toDataURL('image/jpeg', .92) }, i / FPS);
      fs.writeFileSync(`${DIR}/${String(i).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
      if (j % 300 == 0) console.log('w' + w, j, '/', part.length);
    }
    await b.close();
  }));
  console.log('OK', idx.length, 'quadros em', ((Date.now() - t) / 1000).toFixed(0), 's');
})();
