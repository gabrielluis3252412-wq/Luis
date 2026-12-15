// Folha de referencia dos personagens de "365 dias sem chuva" (Gabriel, Dona Lucia, Seu Ze, Antonio e figurantes)
// NODE_PATH=$(npm root -g) node tools/personagens.js [saida.png]   (padrao: docs/personagens.png)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), OUT = process.argv[2] || D + '/docs/personagens.png';
const W = 2560, Hh = 1440;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Montserrat;font-weight:900;src:url(file://${D}/fonts/montserrat900.woff2)}
@font-face{font-family:Anton;src:url(file://${D}/fonts/anton.woff2)}
body{margin:0}</style></head><body><canvas id="c" width="${W}" height="${Hh}"></canvas>
<script>window.TNOW = .3</script>
${['rig', 'rig2', 'rig3', 'rig4', 'rig5'].map(n => `<script src="file://${D}/engine/${n}.js"></script>`).join('\n')}
<script>
async function sheet() {
  await document.fonts.load('900 40px Montserrat'); await document.fonts.load('40px Anton');
  const c = document.getElementById('c').getContext('2d');
  const bg = c.createLinearGradient(0, 0, 0, ${Hh}); bg.addColorStop(0, '#2b3a55'); bg.addColorStop(1, '#1b2436'); c.fillStyle = bg; c.fillRect(0, 0, ${W}, ${Hh});
  const panel = (x, y, w, h, col) => { c.save(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = g;
    c.beginPath(); c.roundRect(x, y, w, h, 22); c.fill(); c.strokeStyle = 'rgba(255,255,255,.15)'; c.lineWidth = 2; c.stroke(); c.restore() };
  const txt = (s, x, y, sz = 24, col = '#e8eef7', al = 'center', f = 'Montserrat', wt = '900') => { c.save(); c.font = wt + ' ' + sz + 'px ' + f; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); c.restore() };
  const floor = (x, y, w) => { c.save(); c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(x, y, w, 6); c.restore() };
  const hum = (ch, x, y, s, o = {}, t = .3) => { c.save(); c.translate(x, y); if (o.dir == -1) c.scale(-s, s); else c.scale(s, s); drawChar(c, ch, Object.assign(P0(), o), t, {}); c.restore() };
  const dog = (x, y, s, o = {}, t = .3, dir = 1) => { c.save(); c.translate(x, y); c.scale(s * dir, s); drawDog(c, dogPose(o), t, {}); c.restore() };
  c.font = '92px Anton'; c.fillStyle = '#fff'; c.fillText('PERSONAGENS', 60, 110);
  txt('365 DIAS SEM CHUVA — SOBREVIVENDO NO NORDESTE', 640, 104, 34, '#ffd23f', 'left');
  // linha 1: os quatro principais
  const cols = [['gabriel', '#2fa59655', 'GABRIEL', 'protagonista · mesmo visual do Itham', { ex: 'hope', hold: 'baldeAzulCheio', f: [8, 40] }],
                ['lucia', '#e8738a55', 'DONA LÚCIA', 'a mãe · firme e carinhosa', { ex: 'smile', hold: 'pano', f: [26, 8] }],
                ['ze', '#86b7dc55', 'SEU ZÉ', 'o vizinho · exagerado e engraçado', { ex: 'hot', hold: 'papelao', f: T(30, -150, -1) }],
                ['antonio', '#b0683a55', 'ANTÔNIO', 'agricultor de Lagoa Nova · sério', { ex: 'stern', hold: 'enxada', f: [20, 30] }]];
  const PW = 600, PH = 760, Y = 150;
  cols.forEach(([ch, col, name, sub, o], i) => {
    const x = 40 + i * (PW + 20); panel(x, Y, PW, PH, col); floor(x + 40, Y + 560, PW - 80);
    hum(ch, x + PW / 2, Y + 560, 1.55, Object.assign({ turn: .15, b: [-10, -12] }, o));
    txt(name, x + PW / 2, Y + 640, 64, '#fff', 'center', 'Anton', '400'); txt(sub, x + PW / 2, Y + 690, 24, '#dfe7f2');
  });
  // linha 2: expressoes (cabecas) e figurantes
  const Y2 = 940, H2 = 470;
  panel(40, Y2, 1500, H2, '#ffffff22'); txt('EXPRESSÕES', 790, Y2 + 52, 34, '#ffd23f');
  const heads = [['gabriel', 'shock', 'susto'], ['gabriel', 'sad', 'triste'], ['gabriel', 'laugh', 'rindo'], ['lucia', 'worried', 'preocupada'],
                 ['lucia', 'moved', 'emocionada'], ['ze', 'laugh', 'gargalhada'], ['ze', 'angry', 'indignado'], ['antonio', 'worried', 'preocupado']];
  heads.forEach(([ch, ex, lab], i) => { const x = 130 + i * 178; c.save(); c.beginPath(); c.rect(x - 89, Y2 + 70, 178, 280); c.clip(); c.translate(x, Y2 + 570); c.scale(1.3, 1.3);
    drawChar(c, ch, Object.assign(P0(), { ex, turn: 0, mouth: ex == 'shock' || ex == 'angry' ? .5 : 0 }), .3, { noShadow: 1 }); c.restore();
    txt(lab, x, Y2 + 400, 20) });
  panel(1560, Y2, 960, H2, '#ffffff22'); txt('FIGURANTES', 2040, Y2 + 52, 30, '#ffd23f');
  const ext = [['comerciante', 'comerciante'], ['reporter', 'repórter'], ['morador', 'morador'], ['mor2', ''], ['mor3', ''], ['mor4', ''], ['mor7', ''], ['kid1', ''], ['kid2', '']];
  ext.forEach(([ch, lab], i) => { const x = 1620 + i * 102; hum(ch, x, Y2 + 380, .62, { ex: i == 2 ? 'angry' : 'neutral', turn: .2, mouth: i == 2 ? .5 : 0, hold: ['', '', '', 'galaoCheio', 'balde', 'baldeAzul', 'enxada', '', 'copo'][i] || null }); if (lab) txt(lab, x, Y2 + 430, 19) });
  window.DONE = 1;
}
sheet().catch(e => { document.title = 'ERR ' + e.message; console.log(e.stack) });
</script></body></html>`;
(async () => {
  const tmp = D + '/.personagens.html'; fs.writeFileSync(tmp, page);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log('console:', m.text()));
  await pg.goto('file://' + tmp); await pg.waitForFunction(() => window.DONE, null, { timeout: 30000 });
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); await pg.screenshot({ path: OUT }); await b.close(); fs.unlinkSync(tmp); console.log('ok', OUT);
})();
