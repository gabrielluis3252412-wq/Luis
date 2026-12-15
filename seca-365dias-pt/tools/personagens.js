// Folha de referencia dos personagens de "100 dias no supermercado" (Itham, Gustavo, Seu Ze, Bob, agente, infectado)
// NODE_PATH=$(npm root -g) node tools/personagens.js [saida.png]   (padrao: docs/personagens.png)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), OUT = process.argv[2] || D + '/docs/personagens.png';
const W = 2560, Hh = 1440;
const page = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Montserrat;font-weight:900;src:url(file://${D}/fonts/montserrat900.woff2)}
@font-face{font-family:Anton;src:url(file://${D}/fonts/anton.woff2)}
body{margin:0}</style></head><body><canvas id="c" width="${W}" height="${Hh}"></canvas>
<script>window.TNOW = .3</script>
${['rig', 'rig2', 'rig3', 'rig4'].map(n => `<script src="file://${D}/engine/${n}.js"></script>`).join('\n')}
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
  txt('VOCÊ SOBREVIVERIA 100 DIAS EM UM SUPERMERCADO COM SEU AMIGO APAIXONADO POR VOCÊ?', 640, 104, 30, '#ffd23f', 'left');
  // linha 1: os quatro principais em pose de apresentacao
  const cols = [['itham', '#2fa59655', 'ITHAM', 'protagonista · sarcástico e impaciente'], ['gustavo', '#b97ad855', 'GUSTAVO', 'apaixonado · dramático e teatral'],
                ['seuze', '#3f8f5555', 'SEU ZÉ', 'dono do mercado · rabugento e sensato'], ['bob', '#d9a05b55', 'BOB', 'o cachorro do Itham · leal e desconfiado']];
  const PW = 600, PH = 760, Y = 150;
  cols.forEach(([ch, col, name, sub], i) => {
    const x = 40 + i * (PW + 20); panel(x, Y, PW, PH, col); floor(x + 40, Y + 560, PW - 80);
    if (ch == 'bob') { dog(x + PW / 2 - 10, Y + 560, 2.2, { ex: 'happy', wag: 1, front: .3 }) }
    else hum(ch, x + PW / 2, Y + 560, 1.55, { ex: ch == 'itham' ? 'annoyed' : ch == 'gustavo' ? 'love' : 'stern', turn: .15,
      f: ch == 'gustavo' ? T(40, -150, -1) : ch == 'seuze' ? [20, 30] : [10, 12], b: ch == 'gustavo' ? T(-26, -128, 1) : [-10, -12], tilt: ch == 'gustavo' ? -8 : 0 });
    txt(name, x + PW / 2, Y + 640, 64, '#fff', 'center', 'Anton', '400'); txt(sub, x + PW / 2, Y + 690, 24, '#dfe7f2');
  });
  // linha 2: expressoes (cabecas) e coadjuvantes
  const Y2 = 940, H2 = 470;
  panel(40, Y2, 1660, H2, '#ffffff22'); txt('EXPRESSÕES', 870, Y2 + 52, 34, '#ffd23f');
  const heads = [['itham', 'deadpan', 'olhando p/ câmera'], ['itham', 'shock', 'susto'], ['itham', 'angry', 'bravo'],
                 ['gustavo', 'wink', 'piscadinha'], ['gustavo', 'swoon', 'suspiro'], ['gustavo', 'cry', 'drama'], ['gustavo', 'evil', 'plano'],
                 ['seuze', 'grin', 'gargalhada'], ['seuze', 'angry', 'furioso']];
  heads.forEach(([ch, ex, lab], i) => { const x = 130 + i * 178; c.save(); c.beginPath(); c.rect(x - 89, Y2 + 70, 178, 280); c.clip(); c.translate(x, Y2 + 570); c.scale(1.3, 1.3);
    drawChar(c, ch, Object.assign(P0(), { ex, turn: 0, mouth: ex == 'shock' || ex == 'angry' ? .5 : 0 }), .3, { noShadow: 1 }); c.restore();
    txt(lab, x, Y2 + 400, 20) });
  // Bob: expressoes + coadjuvantes
  panel(1720, Y2, 800, H2, '#ffffff22'); txt('BOB  ·  AGENTE  ·  INFECTADO', 2120, Y2 + 52, 30, '#ffd23f');
  dog(1830, Y2 + 225, .9, { ex: 'alert', bark: 1, wag: .2 }); txt('latindo', 1840, Y2 + 255, 21);
  dog(2030, Y2 + 225, .9, { ex: 'happy', sit: 1, wag: 1 }); txt('sentado', 2030, Y2 + 255, 21);
  dog(1830, Y2 + 425, .9, { ex: 'sleep', lie: 1, wag: 0 }); txt('dormindo', 1840, Y2 + 458, 21);
  dog(2030, Y2 + 425, .9, { ex: 'suspicious', wag: 0 }); txt('desconfiado', 2040, Y2 + 458, 21);
  hum('agente', 2250, Y2 + 440, .95, { ex: 'stern', turn: -.2, mask: 0 }); txt('agente', 2250, Y2 + 462, 21);
  hum('zombie', 2420, Y2 + 440, .95, { ex: 'zombie', turn: -.3, f: [70, 10], b: [60, 10] }); txt('infectado', 2420, Y2 + 462, 21);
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
