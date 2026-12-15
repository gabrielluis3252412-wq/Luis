// Capas (miniaturas) feitas com a propria cena do motor: o acude seco com o barco encalhado, o sol forte, o Gabriel
// suando e preocupado e o Seu Ze em choque, com as maos na cabeca.
// Texto em Anton com contorno escuro: "365 DIAS" em amarelo e "SEM CHUVA" em branco, em cima (nunca sobre os rostos e
// fora do canto de baixo a direita, onde o YouTube poe a duracao).
// NODE_PATH=$(npm root -g) node tools/capa.js -> out/seca-365dias_capa.png (1280x720) e
//   out/seca-365dias_capa_vertical.png (1080x1920); copias em docs/capa.jpg e docs/capa_vertical.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
// cam: [x, y, z (altura do olhar), zoom, dx, dy] no c2_acudechao; sun: posicao do sol (fracao da tela)
const LAYOUTS = {
  long: { out: [1280, 720], cam: [1501.95, -1.25, 1.42, 2.75, -170, 0], crop: null, sun: [.03, .05], text: { size: [128, 96], y: [86, 192], x: 360 } },
  short: { out: [1080, 1920], cam: [1501.7, -1.25, 1.5, 1.9, 0, 0], crop: [.5, 1.0], sun: [.37, .06], shade: 1500, text: { size: [210, 160], y: [290, 1690], x: 540 } },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  for (const [name, L] of Object.entries(LAYOUTS)) {
    const url = await pg.evaluate(async ([name, L]) => {
      await document.fonts.load('200px Anton'); SHORT = true;   // sem legendas nem fades do episodio
      CLK = 214; const tm = 1.2, T = 214;
      const S = { p: 'c2_acudechao', dof: 0, nocap: 1, cam: CAM('c2_acudechao', L.cam, L.cam),
        actors: (lt) => [GB(GAC, T, { dir: 1, turn: .45, ex: 'worried', q: { sweat: 1, look: [.15, -.55], tilt: -6 }, p: POSE.chin(), A: { autoTalk: 0 } }),
          ZE(ZAC, T, { dir: -1, turn: .35, ex: 'shock', q: { sweat: 1, look: [-.2, -.1] }, p: POSE.handsFace(), A: { autoTalk: 0 } })],
        post: () => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = 'rgba(255,120,30,.55)'; X.fillRect(0, 0, W, H); X.restore();   // calor: tudo mais quente
          sunGlare(W * L.sun[0], H * L.sun[1], .75, 240); heatFX(CLK, .35) } };
      INGAP = { id: 'capa', s: 0, d: 2, at: 0 }; drawShot(S, tm, null, 2); INGAP = null;
      const [ow, oh] = L.out, cv = document.createElement('canvas'); cv.width = ow * 2; cv.height = oh * 2; const c = cv.getContext('2d');
      if (L.crop) {   // vertical: recorte 9:16 do quadro, os dois no meio, fundo desfocado em cima e embaixo
        const sw = CV.height * 9 / 16, sx = CV.width * L.crop[0] - sw / 2;
        c.filter = 'blur(26px) brightness(.6)'; c.drawImage(CV, 0, 0, CV.width, CV.height, -cv.height * .45, 0, cv.height * 16 / 9, cv.height); c.filter = 'none';
        const h = cv.width / sw * CV.height; c.drawImage(CV, sx, 0, sw, CV.height, 0, (cv.height - h) / 2, cv.width, h);
      } else c.drawImage(CV, 0, 0, cv.width, cv.height);
      const U = 2;   // tamanhos e posicoes do texto em pixels da saida
      if (L.shade) { const g = c.createLinearGradient(0, L.shade * U, 0, oh * U); g.addColorStop(0, 'rgba(40,20,10,0)'); g.addColorStop(.4, 'rgba(40,20,10,.8)'); g.addColorStop(1, 'rgba(40,20,10,.92)'); c.fillStyle = g; c.fillRect(0, L.shade * U, ow * U, (oh - L.shade) * U) }
      const txt = (s, x, y, size, col) => { c.save(); c.font = `400 ${size * U}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30 * U; c.lineWidth = size * .2 * U; c.strokeStyle = '#1a120c'; c.strokeText(s, x * U, y * U); c.shadowBlur = 0;
        c.fillStyle = col; c.fillText(s, x * U, y * U); c.restore() };
      txt('365 DIAS', L.text.x, L.text.y[0], L.text.size[0], '#ffd83a'); txt('SEM CHUVA', L.text.x, L.text.y[1], L.text.size[1], '#ffffff');
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; o.getContext('2d').drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = name == 'long' ? 'seca-365dias_capa' : 'seca-365dias_capa_vertical';
    fs.writeFileSync(`${D}/out/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
