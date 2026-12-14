// Capa "VENHA CÁ, ITHAM!": o Gustavo correndo atrás do Itham numa rua 2D desenhada só para a capa (não é cenário do
// episódio). Os dois bonecos são os do próprio motor (drawChar), sem mudar o desenho: só a pose e a expressão.
// Texto em Anton com contorno escuro, "ITHAM!" em amarelo; nunca sobre os rostos nem no canto de baixo à direita.
// NODE_PATH=$(npm root -g) node tools/capa_corrida.js [pasta]
//   -> supermercado-100dias_capa_corrida.png (1280x720) e _capa_corrida_vertical.png (1080x1920); padrão: out/
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), OUT = path.resolve(process.argv[2] || D + '/out');
// posições em pixels da saída: pés (x, y), escala do boneco, direção
const LAYOUTS = {
  long: { out: [1280, 720], it: [900, 716, 1.97], gu: [478, 712, 1.86], ground: 560, text: { y: 70, size: 112, x: 640 }, vanish: [960, 330] },
  vert: { out: [1080, 1920], it: [650, 1880, 3.25], gu: [325, 1255, 2.5], ground: 1150, text: { y: 240, size: 150, x: 540 }, vanish: [640, 760] },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log('page:', m.text()));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, L] of Object.entries(LAYOUTS)) {
    const url = await pg.evaluate(async ([name, L]) => {
      await document.fonts.load('200px Anton'); window.TNOW = .3;
      const U = 2, [ow, oh] = L.out, Wd = ow * U, Hd = oh * U;
      const mk = () => { const cv = document.createElement('canvas'); cv.width = Wd; cv.height = Hd; return [cv, cv.getContext('2d')] };
      const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
      const gy = L.ground * U;   // linha do chão (fim da calçada do fundo)
      // ---------------- céu, sol e nuvens ----------------
      const [sky, k] = mk();
      let g = k.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#39b4ff'); g.addColorStop(.7, '#8fd9ff'); g.addColorStop(1, '#d4f4ff'); k.fillStyle = g; k.fillRect(0, 0, Wd, gy + 10);
      { const [vx, vy] = L.vanish.map(v => v * U); k.save(); k.translate(vx, vy); for (let i = 0; i < 28; i++) { k.rotate(Math.PI * 2 / 28); k.fillStyle = i % 2 ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,0)'; k.beginPath(); k.moveTo(0, 0); k.lineTo(Wd * 2, -Wd * .11); k.lineTo(Wd * 2, Wd * .11); k.closePath(); k.fill() } k.restore() }
      const cloud = (x, y, s) => { k.save(); k.translate(x, y); k.scale(s, s); const P = [[-70, 10, 42], [-30, -18, 52], [20, -28, 58], [66, -4, 46], [100, 16, 34], [0, 18, 50], [-100, 22, 30]];
        k.fillStyle = '#fff'; k.strokeStyle = '#1c1a24'; k.lineWidth = 7 / s;
        for (const [cx, cy, r] of P) { k.beginPath(); k.arc(cx, cy, r, 0, 7); k.stroke() } for (const [cx, cy, r] of P) { k.beginPath(); k.arc(cx, cy, r - 1, 0, 7); k.fill() }
        k.fillStyle = 'rgba(160,205,240,.45)'; k.beginPath(); k.ellipse(0, 34, 110, 14, 0, 0, 7); k.fill(); k.restore() };
      if (name == 'long') { cloud(260, 300, 1.1); cloud(2230, 250, 1.25); cloud(1250, 130, .7) } else { cloud(330, 560, 1.4); cloud(1800, 760, 1.2) }
      // ---------------- rua: prédios coloridos, árvores e postes (vão com borrão de movimento) ----------------
      const [city, q] = mk(); q.lineJoin = 'round'; const ink = '#1c1a24', LW = 7;
      const box = (x, y, w, h, col, r = 0) => { q.fillStyle = col; q.strokeStyle = ink; q.lineWidth = LW; q.beginPath(); q.roundRect(x, y, w, h, r); q.fill(); q.stroke() };
      const hills = gy - 140; q.fillStyle = '#7fd66a'; q.strokeStyle = ink; q.lineWidth = LW; q.beginPath(); q.moveTo(0, gy);
      for (let x = 0; x <= Wd + 200; x += 360) q.quadraticCurveTo(x + 180, hills - 90 * R(), x + 360, hills + 40 * R()); q.lineTo(Wd, gy); q.closePath(); q.fill(); q.stroke();
      const COLS = ['#ff8a6b', '#ffd34d', '#6fe0c2', '#b79cff', '#ff9ec8', '#7cc6ff', '#ffb347'];
      let x = -60, i = 0;
      while (x < Wd) {
        const w = 300 + 160 * R(), h = (name == 'long' ? 420 : 760) + 260 * R(), y = gy - h, col = COLS[i++ % COLS.length];
        box(x, y, w, h + 4, col, 6);
        q.fillStyle = 'rgba(0,0,0,.08)'; q.fillRect(x + w - 26, y + 4, 22, h);   // lado na sombra
        q.fillStyle = '#5b4a6e'; q.fillRect(x - 8, y - 22, w + 16, 30); q.strokeRect(x - 8, y - 22, w + 16, 30);   // platibanda
        const cols = Math.max(2, Math.round(w / 110)), rows = Math.max(2, Math.floor((h - 230) / 120));
        for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++) { const wx = x + 34 + c2 * (w - 68) / cols, wy = y + 40 + r * 120, ww = (w - 68) / cols - 26;
          box(wx, wy, ww, 78, '#bfe9ff', 6); q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.moveTo(wx + 8, wy + 60); q.lineTo(wx + 28, wy + 10); q.lineTo(wx + 44, wy + 10); q.lineTo(wx + 24, wy + 60); q.fill() }
        // toldo listrado e porta de loja
        const ay = gy - 210; q.save(); q.beginPath(); q.rect(x + 14, ay, w - 28, 54); q.clip(); for (let s = 0; s < w; s += 44) { q.fillStyle = (s / 44) % 2 ? '#fff' : ['#ff5d6c', '#2f9bff', '#2fbf71', '#ff8a00'][i % 4]; q.fillRect(x + 14 + s, ay, 44, 54) } q.restore();
        q.strokeStyle = ink; q.lineWidth = LW; q.strokeRect(x + 14, ay, w - 28, 54);
        box(x + w / 2 - 50, gy - 150, 100, 150, '#7a5236', 4); box(x + 30, gy - 140, w / 2 - 110, 96, '#bfe9ff', 4);
        x += w + 70 + 60 * R();
      }
      for (const tx of name == 'long' ? [380, 1150, 1980] : [240, 1250, 1950]) {   // árvores
        box(tx - 16, gy - 230, 32, 232, '#8a5a34', 6); q.fillStyle = '#39c46a'; q.strokeStyle = ink; q.lineWidth = LW;
        const B = [[-70, -260, 80], [40, -280, 90], [-10, -360, 96], [80, -350, 70], [-90, -330, 66]]; for (const [bx, by, r] of B) { q.beginPath(); q.arc(tx + bx, gy + by, r, 0, 7); q.stroke() } for (const [bx, by, r] of B) { q.beginPath(); q.arc(tx + bx, gy + by, r - 2, 0, 7); q.fill() }
        q.fillStyle = 'rgba(255,255,255,.25)'; q.beginPath(); q.arc(tx - 30, gy - 390, 40, 0, 7); q.fill() }
      // calçada e rua
      box(-20, gy, Wd + 40, 90, '#e9dcc4'); q.strokeStyle = 'rgba(28,26,36,.25)'; q.lineWidth = 4; for (let s = 0; s < Wd; s += 160) { q.beginPath(); q.moveTo(s, gy); q.lineTo(s - 40, gy + 90); q.stroke() }
      box(-20, gy + 90, Wd + 40, 26, '#c9bba3');
      g = q.createLinearGradient(0, gy + 116, 0, Hd); g.addColorStop(0, '#6d6f80'); g.addColorStop(1, '#575a6b'); q.fillStyle = g; q.fillRect(0, gy + 116, Wd, Hd); q.strokeStyle = ink; q.lineWidth = LW; q.beginPath(); q.moveTo(0, gy + 116); q.lineTo(Wd, gy + 116); q.stroke();
      q.fillStyle = '#ffe066'; for (let s = 40; s < Wd; s += 300) { q.beginPath(); q.roundRect(s, gy + 116 + (Hd - gy - 116) * .55, 170, 22, 8); q.fill(); q.strokeStyle = ink; q.lineWidth = 4; q.stroke() }
      // ---------------- composição: céu + rua com borrão de movimento horizontal ----------------
      const [cv, c] = mk(); c.drawImage(sky, 0, 0);
      const N = 14; c.globalAlpha = 1; c.drawImage(city, 0, 0); for (let j = 1; j <= N; j++) { c.globalAlpha = .9 / N * 1.6; c.drawImage(city, -j * 5, 0) } c.globalAlpha = 1;
      // linhas de velocidade atrás dos dois
      const streak = (x0, y0, len, th, a) => { const gg = c.createLinearGradient(x0, 0, x0 + len, 0); gg.addColorStop(0, `rgba(255,255,255,0)`); gg.addColorStop(.6, `rgba(255,255,255,${a})`); gg.addColorStop(1, `rgba(255,255,255,0)`);
        c.fillStyle = gg; c.beginPath(); c.ellipse(x0 + len / 2, y0, len / 2, th, 0, 0, 7); c.fill() };
      for (let j = 0; j < 26; j++) streak(-200 + R() * Wd * .8, gy * .35 + R() * (Hd - gy * .35), 400 + 600 * R(), 5 + 6 * R(), .55 + .35 * R());
      // ---------------- personagens ----------------
      const run = (ph) => walkPose(ph, 1, 1);
      EX.chaseLove = { br: [6, -6], mo: 'smile', eyek: 'heart' };   // olhos de coração com sobrancelha decidida
      const GU = pose({ ...run(.35), b: TG(150, -20), f: TG(128, -110), lean: 22, tilt: -4 }, { ex: 'chaseLove', mouth: 1, turn: .45, look: [1, 0], blink: 0, headY: -2 });
      const IT = pose({ ...run(1.05), lean: 20 }, { ex: 'scared', mouth: .85, turn: -.3, look: [-1, -.15], tilt: 6, blink: 0, sweat: 1 });
      const puff = (x, y, s, a = 1) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); c.fillStyle = '#f4ead8'; c.strokeStyle = ink; c.lineWidth = 5 / s;
        const P = [[-30, 0, 26], [0, -14, 30], [30, -2, 24], [56, 8, 16], [-54, 8, 16]]; for (const [px, py, r] of P) { c.beginPath(); c.arc(px, py, r, 0, 7); c.stroke() } for (const [px, py, r] of P) { c.beginPath(); c.arc(px, py, r - 1, 0, 7); c.fill() } c.restore() };
      const actor = (ch, p, [x, y, s], seed) => { x *= U; y *= U; s *= U;
        c.save(); c.fillStyle = 'rgba(20,18,40,.28)'; c.beginPath(); c.ellipse(x, y + 4 * U, 62 * s, 12 * s, 0, 0, 7); c.fill(); c.restore();
        puff(x - 95 * s, y - 6 * s, s * .9, .95); puff(x - 150 * s, y - 16 * s, s * .6, .8);
        c.save(); c.translate(x, y); c.scale(s, s); drawChar(c, ch, p, .3, { seed, noShadow: 1 }); c.restore() };
      actor('gustavo', GU, L.gu, 11);
      actor('itham', IT, L.it, 5);
      // coraçõezinhos saindo do Gustavo e gotas de suor voando do Itham
      const heart = (x, y, s, rot) => { c.save(); c.translate(x * U, y * U); c.rotate(rot); c.scale(s * U, s * U); c.fillStyle = '#ff5d8f'; c.strokeStyle = ink; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-16, -1, -11, -15, 0, -7); c.bezierCurveTo(11, -15, 16, -1, 0, 10); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -6, 2.2, 0, 7); c.fill(); c.restore() };
      const drop = (x, y, s, rot) => { c.save(); c.translate(x * U, y * U); c.rotate(rot); c.scale(s * U, s * U); c.fillStyle = '#8fd3ff'; c.strokeStyle = ink; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(9, 2, 0, 7); c.quadraticCurveTo(-9, 2, 0, -12); c.fill(); c.stroke(); c.restore() };
      const [gx, gyy, gs] = L.gu, [ix, iy, is] = L.it;
      for (const [dx, dy, s, r] of [[-120, -540, 2.2, -.3], [-170, -470, 1.6, .2], [-60, -600, 1.4, .1], [-210, -560, 1.2, -.2]]) heart(gx + dx * gs / 1.95, gyy + dy * gs / 1.95, s * gs / 1.95, r);
      for (const [dx, dy, s, r] of [[190, -560, 1.8, .5], [236, -505, 1.4, .9], [150, -625, 1.2, .2]]) drop(ix + dx * is / 2.05, iy + dy * is / 2.05, s * is / 2.05, r);
      // tracinhos de grito saindo da boca do Gustavo
      { const f = gs / 1.95, mx = gx + 150 * f, my = gyy - 372 * f; c.strokeStyle = ink; c.lineCap = 'round'; c.lineWidth = 6.5 * U * f;
        for (const [a, l] of [[-.55, 34], [0, 42], [.55, 34]]) { c.beginPath(); c.moveTo((mx + Math.cos(a) * 22 * f) * U, (my + Math.sin(a) * 22 * f) * U); c.lineTo((mx + Math.cos(a) * (22 + l) * f) * U, (my + Math.sin(a) * (22 + l) * f) * U); c.stroke() } }
      // ---------------- texto ----------------
      const T = L.text, sz = T.size * U; c.font = `400 ${sz}px Anton`; c.textBaseline = 'middle'; c.lineJoin = 'round';
      const parts = [['VENHA CÁ, ', '#ffffff'], ['ITHAM!', '#ffd83a']], tw = parts.reduce((a, [s]) => a + c.measureText(s).width, 0);
      if (tw > Wd * .94) { const f = Wd * .94 / tw; c.font = `400 ${sz * f}px Anton` }
      const tw2 = parts.reduce((a, [s]) => a + c.measureText(s).width, 0); let tx = T.x * U - tw2 / 2;
      c.save(); c.translate(T.x * U, T.y * U); c.rotate(-.035); c.translate(-T.x * U, -T.y * U);
      for (const [s, col] of parts) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24 * U; c.shadowOffsetY = 6 * U; c.lineWidth = sz * .17; c.strokeStyle = '#141018'; c.strokeText(s, tx, T.y * U);
        c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, tx, T.y * U); tx += c.measureText(s).width }
      c.restore();
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = name == 'long' ? 'supermercado-100dias_capa_corrida' : 'supermercado-100dias_capa_corrida_vertical';
    fs.writeFileSync(`${OUT}/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', `${OUT}/${f}.png`);
  }
  await b.close();
})();
