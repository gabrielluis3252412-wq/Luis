// Capas (miniaturas) "OS ANIMAIS QUEREM VINGANCA!": o Maranhao enorme, de olhos vermelhos e punho fechado, com o fogo da
// raiva atras dele, e o Itham apavorado (maos na cabeca) do outro lado, na cozinha do episodio tingida pelo fogo.
// Tudo com o proprio motor: o cenario ca_coz (o plano A), os bonecos do motor (MAR e o rig do Itham) desenhados com
// drawShot; o fogo e a luz da raiva sao os mesmos do episodio (fireFX/rageLight), refeitos em pixels da tela.
// Texto em Anton com contorno escuro: "OS ANIMAIS QUEREM" em branco e "VINGANCA!" em amarelo, no alto (nunca sobre os
// rostos e, no 16:9, fora do canto de baixo a direita, onde o YouTube poe a duracao).
// NODE_PATH=$(npm root -g) node tools/capa.js -> out/revolta-animais_capa.png (1280x720) e
//   out/revolta-animais_capa_vertical.png (1080x1920); copias em docs/capa.jpg e docs/capa_vertical.jpg
// SO=long (ou short) gera so uma.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
// cam: camera no cenario (x, y, zoom; pixels do plano 2400x1350); cat/it: [x, y dos pes no plano, escala]; fire: [x, y, altura] na tela
// crop: recorte do quadro 2560x1440 [x, y, w, h]; text: [texto, x, y, tamanho, cor] na saida
const LAYOUTS = {
  long: { out: [1280, 720], crop: [0, 0, 2560, 1440], cam: [1150, 640, 1.08],
    cat: [1690, 1880, 10.6], it: [560, 1775, 4.4], fire: [1660, 1440, 1450], itz: -5,
    text: [['OS ANIMAIS QUEREM', 330, 78, 74, '#ffffff'], ['VINGANÇA!', 330, 186, 132, '#ffd83a']] },
  short: { out: [1080, 1920], crop: [875, 0, 810, 1440], cam: [1200, 640, 1.08],
    cat: [1265, 1330, 7.8], it: [945, 1835, 3.3], fire: [1300, 1440, 1300], itz: -20,
    text: [['OS ANIMAIS', 540, 150, 120, '#ffffff'], ['QUEREM', 540, 285, 120, '#ffffff'], ['VINGANÇA!', 540, 445, 168, '#ffd83a']] },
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
      CLK = 2.35; INGAP = null;
      function fire(x, y, m, t) {   // o fogo do episodio (fireFX), em pixels da tela
        const w = m * .9; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.translate(x, y);
        X.globalCompositeOperation = 'lighter';
        const g = X.createRadialGradient(0, -m * .4, m * .05, 0, -m * .4, m * 1.3); g.addColorStop(0, 'rgba(255,150,40,.55)'); g.addColorStop(.5, 'rgba(255,70,20,.22)'); g.addColorStop(1, 'rgba(255,40,0,0)');
        X.fillStyle = g; X.fillRect(-m * 1.4, -m * 1.8, m * 2.8, m * 2.2); X.globalCompositeOperation = 'source-over';
        for (const [col, s, ol] of [['#e8322f', 1, 1], ['#ff8a1c', .74, 0], ['#ffd23f', .46, 0]]) {
          X.beginPath(); const N = 9; X.moveTo(-w * s * .62, 0);
          for (let i = 0; i <= N; i++) {
            const u = i / N, xx = (-.62 + 1.24 * u) * w * s, env = Math.sin(u * Math.PI);
            const hh = m * s * (.45 + .55 * env) * (.75 + .25 * noise1(t * 3.2 + i * 1.7, i)) * (i % 2 ? .62 : 1), sway = noise1(t * 2.1 + i, 7 + i) * w * .12;
            if (i % 2 == 0) X.quadraticCurveTo(xx - w * s * .1 + sway * .5, -hh * .55, xx + sway, -hh); else X.quadraticCurveTo(xx + sway * .4, -hh * .7, xx + w * s * .04, -hh * .82);
          }
          X.lineTo(w * s * .62, 0); X.quadraticCurveTo(0, m * .06 * s, -w * s * .62, 0); X.closePath();
          X.fillStyle = col; X.fill(); if (ol) { X.lineWidth = Math.max(3, m * .012); X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke() }
        }
        for (let i = 0; i < 22; i++) { const u = (hsh(i * 3.1) + .2 * i) % 1, xx = (hsh(i * 7.3) - .5) * w * 1.3, yy = -m * (.2 + u * 1.25);
          X.globalAlpha = (1 - u) * .9; X.fillStyle = i % 3 ? '#ffd23f' : '#ff8a1c'; X.beginPath(); X.arc(xx, yy, Math.max(3, m * .016) * (1 - u * .5), 0, 7); X.fill() }
        X.restore();
      }
      const S = { p: 'ca_coz', handheld: 0, cam: L.cam,
        actors: () => [
          { ...MAR('ca_coz', [0, 0], 0, { mode: 'up', ex: 'furious', red: 1, mouth: .85, puff: .6, pf: [40, -70], fistF: 1, pb: [-14, -26], fistB: 1, tail: 14, look: [-.7, .05], turn: -.25, lean: 4 },
            { sc: [L.cat[0], L.cat[1]], s: L.cat[2] / MAR_K, dir: -1, noShadow: 1, noBlink: 1, autoTalk: 0 }), zw: -10 },
          { ...A('itham', [0, 0], pose({ b: TG(-78, -178), f: TG(78, -178), lb: [8, 0], lf: [-8, 0] }, { ex: 'scared', turn: .45, look: [.7, -.1], sweat: 1, mouth: .9 }), { T: 0, sc: [L.it[0], L.it[1]], s: L.it[2], dir: 1, autoTalk: 0, noBlink: 1, noSh: 1 }), zw: L.itz }],
        post: () => { rageLight(.8, W * (L.fire[0] / 2560), H * .7) } };
      // o fogo fica atras do gato: desenha o cenario, o fogo e depois os bonecos por cima (under = antes dos atores)
      S.under = () => fire(L.fire[0] * W / 2560, L.fire[1] * H / 1440, L.fire[2] * H / 1440, 2.35);
      drawShot(S, 0, 0, 1);
      const [ow, oh] = L.out, U = 2, WV = ow * U, HV = oh * U;
      const cv = document.createElement('canvas'); cv.width = WV; cv.height = HV; const c = cv.getContext('2d');
      const [cx, cy, cw, ch] = L.crop, k = CV.width / 2560; c.drawImage(CV, cx * k, cy * k, cw * k, ch * k, 0, 0, WV, HV);
      // vinheta leve para o texto e os rostos saltarem
      const g = c.createRadialGradient(WV / 2, HV * .55, HV * .25, WV / 2, HV * .55, Math.max(WV, HV) * .8); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(20,0,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, WV, HV);
      const txt = (s, x, y, size, col) => { c.save(); c.font = `400 ${size * U}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        if ('letterSpacing' in c) c.letterSpacing = 2 * U + 'px';
        c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 30 * U; c.lineWidth = size * .2 * U; c.strokeStyle = '#1a120c'; c.strokeText(s, x * U, y * U); c.shadowBlur = 0;
        c.fillStyle = col; c.fillText(s, x * U, y * U); c.restore() };
      for (const t of L.text) txt(...t);
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = name == 'long' ? 'revolta-animais_capa' : 'revolta-animais_capa_vertical';
    fs.writeFileSync(`${D}/out/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
