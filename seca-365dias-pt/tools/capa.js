// Capas (miniaturas) "DIA 1 x 1 ANO DEPOIS", feitas com a propria cena do motor: a mesma rua de Santa Esperanca, com a
// mesma camera, no primeiro dia (c1_rua: arvores verdes, casas coloridas, gente na rua, ceu limpo) e depois de um ano
// sem chuva (c3_rua: arvores secas, janelas tapadas, lixo no chao, tudo alaranjado de calor, sol forte e ar tremendo).
// O Gabriel aparece dos dois lados: sorrindo no Dia 1 e derretendo de calor, suado e abatido, um ano depois. A rua
// continua de um lado para o outro e muda no corte diagonal (borda branca).
// Texto em Anton com contorno escuro: "DIA 1" em branco e "1 ANO DEPOIS" em amarelo, em cima (nunca sobre os rostos e
// fora do canto de baixo a direita, onde o YouTube poe a duracao).
// NODE_PATH=$(npm root -g) node tools/capa.js -> out/seca-365dias_capa.png (1280x720) e
//   out/seca-365dias_capa_vertical.png (1080x1920); copias em docs/capa.jpg e docs/capa_vertical.jpg
// SO=long (ou short) gera so uma.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
// cam: [x, y, z (altura do olhar), zoom, dx, dy] nas duas placas (a camera do c1_rua e a do c3_rua sao a mesma);
// g1/g2: Gabriel do Dia 1 e de um ano depois [x, y]; cut: corte diagonal [x em cima, x embaixo] (fracao da largura);
// sun: sol do lado seco (fracao da tela); text: [texto, x, y, tamanho, cor]
const LAYOUTS = {
  long: { out: [1280, 720], cam: [10, 5.0, 1.7, 1.45, 0, 0], g1: [-6.3, 3.4], g2: [-6.3, 3.4], cut: [.53, .47], sun: [.75, .06], drops: [[758, 345, 1, -.35], [1036, 352, 1.1, .3], [1062, 445, .8, .35]],
    text: [['DIA 1', 320, 92, 118, '#ffffff'], ['1 ANO DEPOIS', 960, 92, 106, '#ffd83a']] },
  short: { out: [1080, 1920], cam: [10, 5.0, 1.7, 1.45, 0, 0], g1: [-6.3, 3.4], g2: [-6.3, 3.4], cut: [.52, .48], sun: [.75, .06], oy: .06, crop: 1.18, drops: [[208, 1262, 1.8, -.35], [704, 1262, 1.9, .3], [742, 1420, 1.4, .35]],
    text: [['DIA 1', 540, 120, 150, '#ffffff'], ['1 ANO DEPOIS', 540, 1080, 130, '#ffd83a']] },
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
      await document.fonts.load('200px Anton'); SHORT = true;   // sem legendas nem fades do episodio
      const [ow, oh] = L.out, U = 2, tm = 1.2;
      const shot = (p, T, actors, post, under) => {   // desenha um lado e devolve uma copia do quadro
        CLK = T; const S = { p, dof: 0, nocap: 1, cam: CAM(p, L.cam, L.cam), actors, post, under };
        INGAP = { id: 'capa', s: 0, d: 2, at: 0 }; drawShot(S, tm, null, 2); INGAP = null;
        const c = document.createElement('canvas'); c.width = CV.width; c.height = CV.height; c.getContext('2d').drawImage(CV, 0, 0); return c;
      };
      const grade = (col, a) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = col; X.globalAlpha = a; X.fillRect(0, 0, W, H); X.restore() };
      // Dia 1: rua viva, Gabriel sorrindo, ceu limpo e cores frescas
      const A = shot('c1_rua', 30, (lt, T) => [...WALKERS('c1_rua', 30, RUA_GENTE),
        GB(L.g1, T, { dir: -1, turn: .55, ex: 'happy', q: { look: [.1, 0], tilt: 5 }, p: POSE.idle(), A: { autoTalk: 0 } })],
        () => grade('rgba(70,170,255,1)', .22));
      // um ano depois: rua abandonada, calor alaranjado, sol estourado, ar tremendo; Gabriel derretendo de calor
      // (o laranja forte e o sol vao so no fundo, antes do boneco, para o rosto nao ficar lavado nem cortado pelos raios;
      // o Gabriel de um ano depois tem barba por fazer e manchas de poeira so nesta capa)
      const G = CHARS.gabriel, keep = { dirt: G.dirt, stubble: G.stubble }; G.dirt = 1; G.stubble = 1;
      const B = shot('c3_rua', 700, (lt, T) => [GB(L.g2, T, { dir: 1, turn: .55, ex: L.ex2 || 'hot', q: { sweat: 1, look: [-.05, .3], tilt: -8 }, p: POSE.idle(), A: { autoTalk: 0 } })],
        () => { grade('rgba(255,120,30,1)', .3); heatFX(CLK, .2) },
        () => { grade('rgba(255,110,20,1)', .62); sunGlare(W * L.sun[0], H * L.sun[1], .8, 260) });
      Object.assign(G, keep);
      const cv = document.createElement('canvas'); cv.width = ow * U; cv.height = oh * U; const c = cv.getContext('2d'), WV = cv.width, HV = cv.height, wide = ow > oh;
      // cada lado mostra o MESMO recorte do meio do quadro (a mesma vista da rua), um ao lado do outro (16:9) ou um em
      // cima do outro (vertical), com folga para o corte diagonal
      const half = (img, k, flt) => {
        const dw = wide ? WV / 2 * 1.12 : WV, dh = wide ? HV : HV / 2 * 1.12, s = Math.max(dw / img.width, dh / img.height) * (L.crop || 1);
        const sw = dw / s, sh = dh / s, sx = clamp((img.width - sw) / 2 + (L.ox || 0) * img.width, 0, img.width - sw), sy = clamp((img.height - sh) / 2 + (L.oy || 0) * img.height, 0, img.height - sh);
        const cx = wide ? WV * (.25 + .5 * k) : WV / 2, cy = wide ? HV / 2 : HV * (.25 + .5 * k);
        c.filter = flt; c.drawImage(img, sx, sy, sw, sh, cx - dw / 2, cy - dh / 2, dw, dh); c.filter = 'none';
      };
      half(A, 0, 'saturate(1.3) contrast(1.06)');   // cores mais vivas no Dia 1
      const P = wide ? [[L.cut[0] * WV, -20], [L.cut[1] * WV, HV + 20]] : [[-20, L.cut[0] * HV], [WV + 20, L.cut[1] * HV]];
      c.save(); c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); if (wide) { c.lineTo(WV + 20, HV + 20); c.lineTo(WV + 20, -20) } else { c.lineTo(WV + 20, HV + 20); c.lineTo(-20, HV + 20) }
      c.closePath(); c.clip(); half(B, 1, 'saturate(1.15) contrast(1.08)'); c.restore();
      c.save(); c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14 * U; c.strokeStyle = '#fff'; c.lineWidth = 9 * U;
      c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); c.stroke(); c.restore();
      const txt = (s, x, y, size, col) => { c.save(); c.font = `400 ${size * U}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        if ('letterSpacing' in c) c.letterSpacing = 2 * U + 'px';
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30 * U; c.lineWidth = size * .2 * U; c.strokeStyle = '#1a120c'; c.strokeText(s, x * U, y * U); c.shadowBlur = 0;
        c.fillStyle = col; c.fillText(s, x * U, y * U); c.restore() };
      const drop = (x, y, k, r) => {   // gota de suor grande, desenhada por cima (a do boneco fica pequena na miniatura)
        c.save(); c.translate(x * U, y * U); c.rotate(r); c.scale(k * U, k * U); c.beginPath(); c.moveTo(0, -24); c.bezierCurveTo(6, -10, 16, 2, 16, 12);
        c.arc(0, 12, 16, 0, Math.PI); c.bezierCurveTo(-16, 2, -6, -10, 0, -24); c.closePath(); c.fillStyle = '#9fd8ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#1a120c'; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-6, 10, 3.5, 6, -.3, 0, 7); c.fill(); c.restore() };
      for (const d of L.drops || []) drop(...d);
      for (const t of L.text) txt(...t);
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; o.getContext('2d').drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = name == 'long' ? 'seca-365dias_capa' : 'seca-365dias_capa_vertical';
    fs.writeFileSync(`${D}/out/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
