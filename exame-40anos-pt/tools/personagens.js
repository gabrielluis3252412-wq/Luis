// Folha de referencia dos personagens de "A Revolta dos Animais": os cinco animais (rig6.js), o Itham, o Gustavo, o
// Seu Ze (do supermercado) e o prefeito.
// NODE_PATH=$(npm root -g) node tools/personagens.js [saida.png]   (padrao: docs/personagens.png)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), OUT = process.argv[2] || D + '/docs/personagens.png';
const W = 2560, Hh = 1440;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Montserrat;font-weight:900;src:url(file://${D}/fonts/montserrat900.woff2)}
@font-face{font-family:Anton;src:url(file://${D}/fonts/anton.woff2)}
body{margin:0}</style></head><body><canvas id="c" width="${W}" height="${Hh}"></canvas>
<script>window.TNOW = .3</script>
${['rig', 'rig2', 'rig3', 'rig4', 'rig5', 'rig6'].map(n => `<script src="file://${D}/engine/${n}.js"></script>`).join('\n')}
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
  const ani = (fn, x, y, s, p, t = .3, dir = 1) => { c.save(); c.translate(x, y); c.scale(s * dir, s); fn(c, p, t, {}); c.restore() };
  c.font = '92px Anton'; c.fillStyle = '#fff'; c.fillText('PERSONAGENS', 60, 110);
  txt('A REVOLTA DOS ANIMAIS', 640, 104, 34, '#ffd23f', 'left');
  // linha 1: Maranhao (quatro poses), Julia
  panel(40, 140, 1460, 600, '#f39a3d44'); txt('MARANHÃO', 770, 690, 60, '#fff', 'center', 'Anton', '400'); txt('o gato do Itham · líder da revolta', 770, 726, 24, '#dfe7f2');
  floor(80, 590, 1380);
  ani(drawCat, 230, 590, 2.6, catPose({ mode: 'sit', ex: 'neutral' }));
  ani(drawCat, 560, 590, 2.6, catPose({ mode: 'up', ex: 'angry', pf: [26, -14], fistB: 1, pb: [-4, 10] }));
  ani(drawCat, 880, 590, 2.6, catPose({ mode: 'up', ex: 'furious', red: 1, fistF: 1, fistB: 1, pf: [10, 6], pb: [-6, 6], puff: .6 }), .7);
  ani(drawCat, 1200, 590, 2.4, catPose({ mode: 'walk', k: 1, ph: .2, ex: 'proud' }));
  ani(drawCat, 1390, 590, 2.2, catPose({ mode: 'lie', ex: 'sleep' }));
  txt('sentado', 230, 625, 20); txt('discursando', 560, 625, 20); txt('a revolta (olhos vermelhos)', 880, 625, 20); txt('andando', 1200, 625, 20); txt('na cama nova', 1390, 625, 20);
  panel(1520, 140, 1000, 600, '#5cc35a44'); txt('JÚLIA', 2020, 690, 60, '#fff', 'center', 'Anton', '400'); txt('a cobra do Seu Zé', 2020, 726, 24, '#dfe7f2');
  floor(1560, 590, 920);
  ani(drawSnake, 1720, 590, 2.6, snakePose({ mode: 'coil', ex: 'happy', mouth: .4 }));
  ani(drawSnake, 2100, 590, 2.0, snakePose({ mode: 'slither', ex: 'smug', L: 260 }), .4);
  c.save(); c.fillStyle = '#8e99a8'; c.fillRect(2370, 300, 26, 300); c.strokeStyle = INK; c.lineWidth = 5; c.strokeRect(2370, 300, 26, 300); c.restore();
  ani(drawSnake, 2383, 590, 2.0, snakePose({ mode: 'wrap', ex: 'suspicious', r: 14, z0: 30, z1: 120, sway: -1 }), .5, -1);
  txt('enrolada', 1720, 625, 20); txt('rastejando', 2000, 625, 20); txt('no poste', 2383, 625, 20);
  // linha 2: elefante, onca, papagaio, humanos
  panel(40, 760, 900, 640, '#a7b2c444'); txt('ELEFANTE', 490, 1350, 56, '#fff', 'center', 'Anton', '400'); txt('enorme (3,2 m) · voz grave e lenta', 490, 1384, 22, '#dfe7f2');
  floor(80, 1270, 820);
  ani(drawEle, 400, 1270, .82, elePose({ ex: 'neutral' }));
  hum('itham', 790, 1270, .82, { ex: 'shock', turn: -.3, dir: -1 });
  panel(960, 760, 800, 640, '#f3b33e44'); txt('ONÇA', 1360, 1350, 56, '#fff', 'center', 'Anton', '400'); txt('elegante e ameaçadora', 1360, 1384, 22, '#dfe7f2');
  floor(1000, 1270, 720);
  ani(drawOnca, 1170, 1270, 1.5, oncaPose({ mode: 'walk', k: .6, ph: .1, ex: 'smug' }));
  ani(drawOnca, 1560, 1090, 1.25, oncaPose({ mode: 'leap', ex: 'angry', roar: 1, claws: 1 }));
  panel(1780, 760, 740, 640, '#3cbf4b44'); txt('PAPAGAIO', 2150, 1350, 56, '#fff', 'center', 'Anton', '400'); txt('confiante · dá as ordens erradas', 2150, 1384, 22, '#dfe7f2');
  floor(1820, 1270, 660);
  ani(drawPap, 1920, 1270, 2.6, papPose({ ex: 'excited', mouth: .6 }));
  ani(drawPap, 2150, 1270, 2.6, papPose({ ex: 'proud', point: 1, mouth: .3 }));
  ani(drawPap, 2380, 1150, 2.2, papPose({ mode: 'fly', flap: 1 }), .55);
  window.DONE = 1;
}
sheet().catch(e => { document.title = 'ERR ' + e.message; console.log(e.stack); window.DONE = 1 });
</script></body></html>`;
(async () => {
  const tmp = D + '/.personagens.html'; fs.writeFileSync(tmp, page);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log('console:', m.text()));
  await pg.goto('file://' + tmp); await pg.waitForFunction(() => window.DONE, null, { timeout: 30000 });
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); await pg.screenshot({ path: OUT }); await b.close(); fs.unlinkSync(tmp); console.log('ok', OUT);
})();
