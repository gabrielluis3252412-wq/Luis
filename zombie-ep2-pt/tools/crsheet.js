// Folha de referencia da criatura do GWT (7 vistas + comparacao com os personagens)
// NODE_PATH=$(npm root -g) node tools/crsheet.js [saida.png]   (padrao: docs/criatura_gwt_referencia.png)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), OUT = process.argv[2] || D + '/docs/criatura_gwt_referencia.png';
const W = 2560, Hh = 1440;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Montserrat;font-weight:900;src:url(file://${D}/fonts/montserrat900.woff2)}
@font-face{font-family:Anton;src:url(file://${D}/fonts/anton.woff2)}
body{margin:0}</style></head><body><canvas id="c" width="${W}" height="${Hh}"></canvas>
${['rig', 'rig2', 'creature'].map(n => `<script src="file://${D}/engine/${n}.js"></script>`).join('\n')}
<script>
async function sheet() {
  await document.fonts.load('900 40px Montserrat'); await document.fonts.load('40px Anton');
  const c = document.getElementById('c').getContext('2d');
  const bg = c.createLinearGradient(0, 0, 0, ${Hh}); bg.addColorStop(0, '#1c2029'); bg.addColorStop(1, '#14171d'); c.fillStyle = bg; c.fillRect(0, 0, ${W}, ${Hh});
  const panel = (x, y, w, h, title) => { c.save(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#5d6677'); g.addColorStop(1, '#3d4452'); c.fillStyle = g;
    c.beginPath(); c.roundRect(x, y, w, h, 18); c.fill(); c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(x, y + h - 70, w, 70);
    c.font = '900 30px Montserrat'; c.fillStyle = '#fff'; c.fillText(title, x + 24, y + 48); c.restore() };
  const txt = (s, x, y, sz = 24, col = '#cfd6e2', al = 'left') => { c.save(); c.font = '900 ' + sz + 'px Montserrat'; c.fillStyle = col; c.textAlign = al; c.fillText(s, x, y); c.restore() };
  const ground = (x0, x1, y) => { c.save(); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, y + 3); c.lineTo(x1, y + 3); c.stroke(); c.restore() };
  const cr = (x, y, s, p, t = 0, dir = 1, a = 1) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s * dir, s); drawCreature(c, crPose({ noAutoBlink: 1, still: 1, ...p }), t, {}); c.restore() };
  const hum = (ch, x, y, s, o = {}) => { c.save(); c.translate(x, y); c.scale(s, s); drawChar(c, ch, Object.assign(P0(), o), 0, {}); c.restore() };
  // titulo
  c.font = '96px Anton'; c.fillStyle = '#f2f4f7'; c.fillText('CRIATURA DO GWT', 60, 112);
  txt('FOLHA DE REFERÊNCIA  ·  DESIGN DEFINITIVO DA SÉRIE', 60 + c.measureText('CRIATURA DO GWT').width + 40, 108, 34, '#ffd23f');
  // 1. vista lateral com os personagens para escala
  panel(40, 150, 1560, 700, '1. VISTA LATERAL  ·  COMPARAÇÃO COM OS PERSONAGENS');
  const s1 = 1.42, gy = 760; ground(70, 1570, gy);
  hum('ethan', 1280, gy, s1, { turn: -.3 }); hum('daniel', 1450, gy, s1, { turn: -.35, ex: 'worried' });
  cr(560, gy, s1, { neck: .5, crouch: .1 });
  // cotas: altura ~1,5 m, comprimento ~3,3 m
  c.save(); c.strokeStyle = '#ffd23f'; c.fillStyle = '#ffd23f'; c.lineWidth = 3;
  const hTop = gy - 244 * s1, xL = 560 - 250 * s1, xR = 560 + 290 * s1;
  c.beginPath(); c.moveTo(110, gy); c.lineTo(110, hTop); c.moveTo(96, gy); c.lineTo(124, gy); c.moveTo(96, hTop); c.lineTo(124, hTop); c.stroke();
  c.beginPath(); c.moveTo(xL, gy + 40); c.lineTo(xR, gy + 40); c.moveTo(xL, gy + 28); c.lineTo(xL, gy + 52); c.moveTo(xR, gy + 28); c.lineTo(xR, gy + 52); c.stroke(); c.restore();
  txt('1,5 m', 134, (gy + hTop) / 2, 28, '#ffd23f'); txt('≈ 3,3 m do espinho ao focinho', 560, gy + 76, 26, '#ffd23f', 'center');
  txt('Ethan 1,78 m', 1280, gy + 76, 24, '#e6ebf2', 'center'); txt('Daniel 1,80 m', 1460, gy + 76, 24, '#e6ebf2', 'center');
  // 4. cabeca
  panel(1620, 150, 900, 700, '4. CABEÇA  ·  PERFIL, 3/4 E FRENTE');
  const head = (x, y, f, s, tl = 0) => { c.save(); c.translate(x, y); c.scale(s, s); c.translate(38, 0); c.rotate(tl * D2R); c.translate(-38, 0); crHead(c, { look: [0, 0], eyeGlow: 0 }, 0, f, 0); c.restore() };
  head(1700, 450, 0, 2.3); head(2010, 450, .5, 2.3); head(2290, 450, 1, 2.3, 0);
  txt('perfil', 1800, 590, 24, '#e6ebf2', 'center'); txt('3/4', 2100, 590, 24, '#e6ebf2', 'center'); txt('frente', 2378, 590, 24, '#e6ebf2', 'center');
  txt('Cabeça pequena, crânio alongado para trás,', 1650, 700, 24); txt('olhos pretos amendoados com um brilho,', 1650, 734, 24); txt('focinho fino e boca de linha.', 1650, 768, 24);
  // 2 a 7
  const Y = 880, PH = 520, PW = 484, X = i => 40 + i * (PW + 10);
  panel(X(0), Y, PW, PH, '2. FRENTE'); ground(X(0) + 30, X(0) + PW - 30, Y + 410); c.save(); c.translate(X(0) + PW / 2, Y + 410); c.scale(1.05, 1.05); drawCreatureFB(c, { crouch: .1 }, 0, false); c.restore();
  panel(X(1), Y, PW, PH, '3. COSTAS'); ground(X(1) + 30, X(1) + PW - 30, Y + 410); c.save(); c.translate(X(1) + PW / 2, Y + 410); c.scale(1.05, 1.05); drawCreatureFB(c, { crouch: .1 }, 0, true); c.restore();
  panel(X(2), Y, PW, PH, '5. OBSERVANDO');
  c.save(); c.fillStyle = '#2b2f38'; c.fillRect(X(2) + 10, Y + 420, PW - 20, 30); c.fillStyle = '#353a45'; c.fillRect(X(2) + 10, Y + 410, PW - 20, 12); c.restore();
  cr(X(2) + 230, Y + 410, .72, { crouch: .45, neck: .9, face: .75, tiltH: 16, look: [0, .5] });
  panel(X(3), Y, PW, PH, '6. ANDANDO'); ground(X(3) + 20, X(3) + PW - 20, Y + 410);
  cr(X(3) + 212, Y + 410, .7, { k: 1, ph: .35 }, 0, 1, .18); cr(X(3) + 256, Y + 410, .7, { k: 1, ph: .7 });
  panel(X(4), Y, PW, PH, '7. CORRENDO'); ground(X(4) + 20, X(4) + PW - 20, Y + 410);
  cr(X(4) + 200, Y + 410, .7, { run: 1, ph: .3 }, 0, 1, .18); cr(X(4) + 262, Y + 410, .7, { run: 1, ph: .62 });
  const lab = [['Peito e pernas da frente', 'abertas, cotovelos para fora'], ['Ancas fortes, pés compridos,', 'espinho do rabo'], ['Imóvel, cabeça inclinada,', 'olhos fixos nos sobreviventes'], ['Passo lateral, silencioso,', 'os pés plantam no chão'], ['Galope baixo, corpo estica', 'e encolhe, cabeça à frente']];
  lab.forEach(([a, b], i) => { txt(a, X(i) + 24, Y + PH - 40, 21, '#e6ebf2'); txt(b, X(i) + 24, Y + PH - 12, 21, '#e6ebf2') });
  txt('Pele cinza-pálida  ·  olhos pretos  ·  pescoço longo  ·  patas da frente mais longas  ·  patas de trás digitigradas  ·  mesmo traço 2D dos personagens', ${W} / 2, 1428, 23, '#9aa6b8', 'center');
  window.DONE = 1;
}
sheet();
</script></body></html>`;
(async () => {
  const tmp = D + '/.crsheet.html'; fs.writeFileSync(tmp, page);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const pg = await b.newPage({ viewport: { width: W, height: Hh } });
  pg.on('pageerror', e => console.log('ERR', e.message)); await pg.goto('file://' + tmp); await pg.waitForFunction(() => window.DONE, null, { timeout: 30000 });
  fs.mkdirSync(path.dirname(OUT), { recursive: true }); await pg.screenshot({ path: OUT }); await b.close(); fs.unlinkSync(tmp); console.log('ok', OUT);
})();
