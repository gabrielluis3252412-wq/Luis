// Capas (miniaturas) "SOBREVIVA AO EXAME!": o Itham enorme e apavorado (maos na cabeca, suando e chorando) na frente da
// porta do CONSULTORIO, e o medico saindo pela direita com o chapeu de festa e a lingua de sogra, com o sorriso maniaco.
// Tudo com o proprio motor: o cenario cl_porta (plano A) e os bonecos do motor desenhados com drawShot.
// Texto em Anton com contorno escuro: "SOBREVIVA AO" em branco e "EXAME!" em amarelo, no alto (nunca sobre os rostos e,
// no 16:9, fora do canto de baixo a direita, onde o YouTube poe a duracao).
// NODE_PATH=$(npm root -g) node tools/capa.js -> out/exame-40anos_capa.png (1280x720) e out/exame-40anos_capa_vertical.png
// (1080x1920). SO=long (ou short) gera so uma.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
// cam: camera no cenario (x, y, zoom; pixels do plano 2400x1350); cat/it: [x, y dos pes no plano, escala]; fire: [x, y, altura] na tela
// crop: recorte do quadro 2560x1440 [x, y, w, h]; text: [texto, x, y, tamanho, cor] na saida
const LAYOUTS = {
  long: { out: [1280, 720], crop: [0, 0, 2560, 1440], cam: [1200, 600, 1.0],
    it: [560, 2040, 4.6], doc: [1880, 1640, 3.8],
    text: [['SOBREVIVA AO', 330, 76, 76, '#ffffff'], ['EXAME!', 330, 182, 128, '#ffd83a']] },
  short: { out: [1080, 1920], crop: [875, 0, 810, 1440], cam: [1200, 640, 1.0],
    it: [1060, 1880, 3.6], doc: [1450, 1180, 2.5],
    text: [['SOBREVIVA', 540, 150, 128, '#ffffff'], ['AO', 540, 285, 110, '#ffffff'], ['EXAME!', 540, 440, 175, '#ffd83a']] },
  // capa do Short (1:27): so o Itham apavorado na frente da porta, com a pergunta do gancho
  porta: { out: [1080, 1920], crop: [875, 0, 810, 1440], cam: [1200, 640, 1.0], file: 'exame-40anos_capa_short',
    it: [1280, 1850, 3.5], doc: null,
    text: [['O QUE ACONTECEU', 540, 120, 100, '#ffffff'], ['LÁ DENTRO?', 540, 285, 170, '#ffd83a']] },
};
const SO = process.env.SO;
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  for (const [name, L] of Object.entries(LAYOUTS)) {
    if (SO && SO != name) continue;
    const url = await pg.evaluate(async ([name, L]) => {
      await document.fonts.load('200px Anton');
      CLK = 1.0; INGAP = null;
      const S = { p: 'cl_porta', handheld: 0, cam: L.cam,
        actors: () => [
          ...(!L.doc ? [] : [{ ...P('medico', [0, 0], 0, { dir: -1, ex: 'mania', p: { b: TG(-30, -150, 1), f: TG(40, -110, 1), over: 'f' }, hold: 'lingua', turn: -.35, look: [-.8, .1], q: { hat: 3 },
            A: { sc: [L.doc[0], L.doc[1]], s: L.doc[2], noShadow: 1, noBlink: 1, autoTalk: 0 } }), zw: -10 }]),
          { ...A('itham', [0, 0], pose({ b: TG(-78, -178), f: TG(78, -178), lb: [8, 0], lf: [-8, 0] }, { ex: 'scared', turn: .45, look: [.8, -.1], sweat: 1, mouth: .95, tears: 1, hat: 1 }), { T: 0, sc: [L.it[0], L.it[1]], s: L.it[2], dir: 1, autoTalk: 0, noBlink: 1, noSh: 1 }), zw: -20 }],
        post: () => {} };
      drawShot(S, 0, 0, 1);
      const [ow, oh] = L.out, U = 2, WV = ow * U, HV = oh * U;
      const cv = document.createElement('canvas'); cv.width = WV; cv.height = HV; const c = cv.getContext('2d');
      const [cx, cy, cw, ch] = L.crop, k = CV.width / 2560; c.drawImage(CV, cx * k, cy * k, cw * k, ch * k, 0, 0, WV, HV);
      // vinheta leve para o texto e os rostos saltarem
      const g = c.createRadialGradient(WV / 2, HV * .55, HV * .25, WV / 2, HV * .55, Math.max(WV, HV) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,10,30,.4)'); c.fillStyle = g; c.fillRect(0, 0, WV, HV);
      const txt = (s, x, y, size, col) => { c.save(); c.font = `400 ${size * U}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        if ('letterSpacing' in c) c.letterSpacing = 2 * U + 'px';
        c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30 * U; c.lineWidth = size * .2 * U; c.strokeStyle = '#1a120c'; c.strokeText(s, x * U, y * U); c.shadowBlur = 0;
        c.fillStyle = col; c.fillText(s, x * U, y * U); c.restore() };
      for (const t of L.text) txt(...t);
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = L.file || (name == 'long' ? 'exame-40anos_capa' : 'exame-40anos_capa_vertical');
    fs.writeFileSync(`${D}/out/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
