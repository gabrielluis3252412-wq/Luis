// Capas (miniaturas) feitas com a propria cena do motor: o jantar romantico, Gustavo tentando o beijo e o Itham em choque.
// Texto em Anton com contorno escuro: "100 DIAS" em amarelo e "COM ELE?!" em branco, em cima (nunca sobre os rostos e
// fora do canto de baixo a direita, onde o YouTube poe a duracao).
// NODE_PATH=$(npm root -g) node tools/capa.js -> out/supermercado-100dias_capa.png (1280x720) e
//   out/supermercado-100dias_capa_vertical.png (1080x1920); copias em docs/capa.jpg e docs/capa_vertical.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
const LAYOUTS = {
  long: { out: [1280, 720], cam: [1.42, 0, -95], crop: null, hearts: [.36, .5, 420], text: { size: [150, 104], y: [92, 200], x: 640 } },
  short: { out: [1080, 1920], cam: [1.02, 30, -10], crop: [.555, 1.0], hearts: [.47, .3, 200], shade: 1340, text: { size: [230, 200], y: [300, 1650], x: 540 } },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  for (const [name, L] of Object.entries(LAYOUTS)) {
    const url = await pg.evaluate(async ([name, L]) => {
      await document.fonts.load('200px Anton'); SHORT = true;   // sem legendas nem fades do episodio
      CLK = 400; const tm = 1.2;
      const S = { p: 'mkj_dinner', dof: 1, lit: 'love', vig: .35, nocap: 1, cam: () => DNCAM(L.cam[0], L.cam[1], L.cam[2]), under: dinnerUnder,
        actors: (lt, T) => dinnerActs(lt, T, { k: 1 }), over: DN_NIGHT,
        post: () => { heartsFX(1.2, W * L.hearts[0], H * L.hearts[1], 1, { n: 12, r: L.hearts[2], side: 1 }); sparkle(W * .5, H * .45, 34, 1) } };
      INGAP = { id: 'capa', s: 0, d: 2, at: 0 }; drawShot(S, tm, null, 2); INGAP = null;
      // texto
      const [ow, oh] = L.out, cv = document.createElement('canvas'); cv.width = ow * 2; cv.height = oh * 2; const c = cv.getContext('2d');
      if (L.crop) {   // vertical: recorte 9:16 do quadro, os dois personagens no meio-baixo, fundo desfocado
        const sw = CV.height * 9 / 16, sx = CV.width * L.crop[0] - sw / 2;
        c.filter = 'blur(26px) brightness(.55)'; c.drawImage(CV, 0, 0, CV.width, CV.height, -cv.height * .45, 0, cv.height * 16 / 9, cv.height); c.filter = 'none';
        const h = cv.width / sw * CV.height; c.drawImage(CV, sx, 0, sw, CV.height, 0, cv.height - h, cv.width, h);
      } else c.drawImage(CV, 0, 0, cv.width, cv.height);
      const U = 2;   // tamanhos e posicoes do texto em pixels da saida
      if (L.shade) { const g = c.createLinearGradient(0, L.shade * U, 0, oh * U); g.addColorStop(0, 'rgba(20,10,30,0)'); g.addColorStop(.35, 'rgba(20,10,30,.85)'); g.addColorStop(1, 'rgba(20,10,30,.95)'); c.fillStyle = g; c.fillRect(0, L.shade * U, ow * U, (oh - L.shade) * U) }   // esconde as pernas embaixo da mesa
      const txt = (s, x, y, size, col) => { c.save(); c.font = `400 ${size * U}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30 * U; c.lineWidth = size * .2 * U; c.strokeStyle = '#141018'; c.strokeText(s, x * U, y * U); c.shadowBlur = 0;
        c.fillStyle = col; c.fillText(s, x * U, y * U); c.restore() };
      txt('100 DIAS', L.text.x, L.text.y[0], L.text.size[0], '#ffd83a'); txt('COM ELE?!', L.text.x, L.text.y[1], L.text.size[1], '#ffffff');
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; o.getContext('2d').drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = name == 'long' ? 'supermercado-100dias_capa' : 'supermercado-100dias_capa_vertical';
    fs.writeFileSync(`${D}/out/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
