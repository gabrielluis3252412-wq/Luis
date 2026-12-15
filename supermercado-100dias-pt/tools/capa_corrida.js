// Capas da perseguição, com cenários 2D desenhados só para elas (não são cenários do episódio):
//  - "VENHA CÁ, ITHAM!": o Gustavo correndo atrás do Itham numa rua 2D;
//  - "DIA 1 / DIA 100": à esquerda, a perseguição; à direita, o Gustavo louco prendendo o Itham (barba e olheiras do
//    Dia 100) na cadeira de escritório. As duas cenas ficam no supermercado do episódio (pedido do usuário: nada de rua
//    nem de quarto): o corredor cheio no Dia 1 (plates/mk_aisle2) e o mesmo corredor vazio no Dia 100 (plates/mkv_aisle2).
//    Um painel com `plate` usa o cenário 3D do episódio como fundo (plateBg) no lugar da rua ou do quarto 2D.
// Os bonecos são os do próprio motor (drawChar, walkPose, a cadeira e as cordas do Dia 75), sem mudar o desenho: só a
// pose e a expressão. Texto em Anton com contorno escuro; nunca sobre os rostos nem no canto de baixo à direita.
// NODE_PATH=$(npm root -g) node tools/capa_corrida.js [pasta] [filtro]   (padrão: out/; o filtro escolhe capas pelo nome)
//   -> supermercado-100dias_capa_corrida.png (1280x720) e _capa_corrida_vertical.png (1080x1920)
//   -> supermercado-100dias_capa_dias.png (1280x720) e _capa_dias_vertical.png (1080x1920)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), OUT = path.resolve(process.argv[2] || D + '/out');
// tudo em pixels da saída. Painéis: rect [x, y, w, h]. Rua: chão (y da calçada), ponto dos raios, nuvens [x, y, escala],
// árvores x, altura dos prédios [min, max]; bonecos: pés (x, y) e escala. Quarto: Itham na cadeira e Gustavo.
const LAYOUTS = {
  supermercado_100dias_capa_corrida: { out: [1280, 720], shout: { y: 70, size: 112, x: 640 },
    panels: [{ kind: 'rua', rect: [0, 0, 1280, 720], ground: 560, vanish: [960, 330], clouds: [[130, 150, 1.1], [1115, 125, 1.25], [625, 65, .7]], trees: [190, 575, 990], bh: [210, 340],
      it: [900, 716, 1.97], gu: [478, 712, 1.86] }] },
  supermercado_100dias_capa_corrida_vertical: { out: [1080, 1920], shout: { y: 240, size: 150, x: 540 },
    panels: [{ kind: 'rua', rect: [0, 0, 1080, 1920], ground: 1150, vanish: [640, 760], clouds: [[165, 280, 1.4], [900, 380, 1.2]], trees: [120, 625, 975], bh: [380, 510],
      it: [650, 1880, 3.25], gu: [325, 1255, 2.5] }] },
  supermercado_100dias_capa_dias: { out: [1280, 720], split: 'v',
    panels: [{ kind: 'rua', plate: 'mk_aisle2', cx: 1056, blur: 1.2, sat: 1.2, motion: 1, rect: [0, 0, 652, 720],
        it: [468, 722, 1.72], gu: [168, 716, 1.62], itArms: [[95, -165], [70, -205]], label: ['DIA 1', 30, 62, 96, '#ffffff'] },
      { kind: 'quarto', plate: 'mkv_aisle2', cx: 1056, blur: 1.3, mood: 1, rect: [652, 0, 628, 720], it: [372, 668, 1.78], gu: [118, 712, 1.66], label: ['DIA 100', 600, 62, 96, '#ffd83a', 'right'] }] },
  supermercado_100dias_capa_dias_vertical: { out: [1080, 1920], split: 'h',
    panels: [{ kind: 'rua', plate: 'mk_aisle2', cx: 1056, blur: 1.4, sat: 1.2, motion: 1, rect: [0, 0, 1080, 962],
        it: [795, 968, 2.3], gu: [335, 962, 2.15], label: ['DIA 1', 40, 92, 130, '#ffffff'] },
      { kind: 'quarto', plate: 'mkv_aisle2', cx: 1056, blur: 1.5, mood: 1, rect: [0, 962, 1080, 958], it: [650, 900, 2.35], gu: [300, 950, 2.2], label: ['DIA 100', 40, 92, 130, '#ffd83a'] }] },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 180000 });
  fs.mkdirSync(OUT, { recursive: true });
  for (const [name, L] of Object.entries(LAYOUTS)) { if (process.argv[3] && !name.includes(process.argv[3])) continue;   // [filtro] opcional
    const url = await pg.evaluate(async (L) => {
      await document.fonts.load('200px Anton'); window.TNOW = .3;
      const IMG = {}; for (const P of L.panels) if (P.plate && !IMG[P.plate]) IMG[P.plate] = await new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = 'plates/' + P.plate + '_A.jpg' });
      const U = 2, [ow, oh] = L.out, ink = '#1c1a24', LW = 7;
      const canvas = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')] };
      const R = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(7);
      const blobs = (k, P, fill, lw) => { k.fillStyle = fill; k.strokeStyle = ink; k.lineWidth = lw; for (const [x, y, r] of P) { k.beginPath(); k.arc(x, y, r, 0, 7); k.stroke() } for (const [x, y, r] of P) { k.beginPath(); k.arc(x, y, r - 1, 0, 7); k.fill() } };
      const boxOn = k => (x, y, w, h, col, r = 0) => { k.fillStyle = col; k.strokeStyle = ink; k.lineWidth = LW; k.beginPath(); k.roundRect(x, y, w, h, r); k.fill(); k.stroke() };
      const heart = (c, x, y, s, rot, col = '#ff5d8f') => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = col; c.strokeStyle = ink; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-16, -1, -11, -15, 0, -7); c.bezierCurveTo(11, -15, 16, -1, 0, 10); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -6, 2.2, 0, 7); c.fill(); c.restore() };
      const drop = (c, x, y, s, rot) => { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.fillStyle = '#8fd3ff'; c.strokeStyle = ink; c.lineWidth = 3;
        c.beginPath(); c.moveTo(0, -12); c.quadraticCurveTo(9, 2, 0, 7); c.quadraticCurveTo(-9, 2, 0, -12); c.fill(); c.stroke(); c.restore() };
      const puff = (c, x, y, s, a = 1) => { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(s, s); blobs(c, [[-30, 0, 26], [0, -14, 30], [30, -2, 24], [56, 8, 16], [-54, 8, 16]], '#f4ead8', 5 / s); c.restore() };
      const shadow = (c, x, y, w) => { c.save(); c.fillStyle = 'rgba(20,18,40,.28)'; c.beginPath(); c.ellipse(x, y, w, w * .19, 0, 0, 7); c.fill(); c.restore() };
      const char = (c, ch, p, x, y, s, seed) => { c.save(); c.translate(x, y); c.scale(s, s); drawChar(c, ch, p, .3, { seed, noShadow: 1 }); c.restore() };
      const shoutLines = (c, mx, my, f) => { c.strokeStyle = ink; c.lineCap = 'round'; c.lineWidth = 6.5 * f;
        for (const [a, l] of [[-.55, 34], [0, 42], [.55, 34]]) { c.beginPath(); c.moveTo(mx + Math.cos(a) * 22 * f, my + Math.sin(a) * 22 * f); c.lineTo(mx + Math.cos(a) * (22 + l) * f, my + Math.sin(a) * (22 + l) * f); c.stroke() } };
      EX.chaseLove = { br: [6, -6], mo: 'smile', eyek: 'heart' };   // olhos de coração com sobrancelha decidida
      EX.crazy = { br: [11, -9], mo: 'grin', big: 1, asym: 1, eyek: 'crazy' };   // olhos arregalados, sobrancelha torta, sorriso de dentes
      if (!window._eyeCapa) { window._eyeCapa = eyeShape;   // olho "louco" só da capa: um maior que o outro, pupila pequena e veias
        eyeShape = function (c, x, y, o) { if (o.kind != 'crazy') return window._eyeCapa(c, x, y, o);
          const r = o.side < 0 ? 14 : 10.5; c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); c.ellipse(x, y, r, r * 1.1, 0, 0, 7); c.fill();
          c.save(); c.clip(); c.strokeStyle = 'rgba(225,60,85,.7)'; c.lineWidth = 1.3; for (const a of [.3, 2.6, 3.6, 5.6]) { c.beginPath(); c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + .25) * r * .45, y + Math.sin(a + .25) * r * .45); c.stroke() } c.restore();
          c.beginPath(); c.ellipse(x, y, r, r * 1.1, 0, 0, 7); c.stroke(); c.fillStyle = INK; c.beginPath(); c.arc(x + o.px * 3, y + o.py * 3, o.side < 0 ? 2.6 : 2.2, 0, 7); c.fill() } }

      // ================= fundo: o supermercado do episódio (cenário 3D com contorno) =================
      // recorte da altura inteira do cenário, centrado em cx (px do cenário); desfoque leve para os bonecos saltarem.
      // motion: borrão horizontal e riscos de velocidade (perseguição); mood: Dia 100, tom lilás, luz em cima da cadeira e vinheta
      function plateBg(c, w, h, P) {
        const im = IMG[P.plate], s = h / im.height, sw = w / s, sx = Math.max(0, Math.min(im.width - sw, (P.cx ?? im.width / 2) - sw / 2));
        const [bg, q] = canvas(w, h); q.filter = `blur(${(P.blur || 0) * U}px) saturate(${P.sat || 1})`; q.drawImage(im, sx, 0, sw, im.height, -10, -10, w + 20, h + 20); q.filter = 'none';
        c.drawImage(bg, 0, 0);
        if (P.motion) { for (let j = 1; j <= 12; j++) { c.globalAlpha = .1; c.drawImage(bg, -j * 5, 0) } c.globalAlpha = 1;
          for (let j = 0; j < 18 * w / 2560; j++) { const x0 = -200 + R() * w * .8, y0 = h * .3 + R() * h * .65, len = 400 + 600 * R(), th = 4 + 5 * R(), a = .45 + .3 * R();
            const gg = c.createLinearGradient(x0, 0, x0 + len, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.6, `rgba(255,255,255,${a})`); gg.addColorStop(1, 'rgba(255,255,255,0)');
            c.fillStyle = gg; c.beginPath(); c.ellipse(x0 + len / 2, y0, len / 2, th, 0, 0, 7); c.fill() } }
        if (P.mood) { c.save(); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#eadcf7'; c.fillRect(0, 0, w, h); c.restore();
          const lx = P.it[0] * U; let g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,240,170,.5)'); g.addColorStop(1, 'rgba(255,240,170,.08)'); c.fillStyle = g;
          c.beginPath(); c.moveTo(lx - 60, 0); c.lineTo(lx + 60, 0); c.lineTo(lx + w * .42, h); c.lineTo(lx - w * .42, h); c.closePath(); c.fill();
          g = c.createRadialGradient(w / 2, h * .55, h * .25, w / 2, h * .55, h * .95); g.addColorStop(0, 'rgba(60,10,90,0)'); g.addColorStop(1, 'rgba(60,10,90,.4)'); c.fillStyle = g; c.fillRect(0, 0, w, h) }
      }

      // ================= DIA 1: a rua (ou o corredor do mercado, com plate) =================
      function rua(c, w, h, P) {
        if (P.plate) plateBg(c, w, h, P); else {
        const gy = P.ground * U;
        let g = c.createLinearGradient(0, 0, 0, gy); g.addColorStop(0, '#39b4ff'); g.addColorStop(.7, '#8fd9ff'); g.addColorStop(1, '#d4f4ff'); c.fillStyle = g; c.fillRect(0, 0, w, gy + 10);
        { const [vx, vy] = P.vanish.map(v => v * U); c.save(); c.translate(vx, vy); for (let i = 0; i < 28; i++) { c.rotate(Math.PI * 2 / 28); if (i % 2) { c.fillStyle = 'rgba(255,255,255,.16)'; c.beginPath(); c.moveTo(0, 0); c.lineTo(4000, -440); c.lineTo(4000, 440); c.closePath(); c.fill() } } c.restore() }
        for (const [x, y, s] of P.clouds) { c.save(); c.translate(x * U, y * U); c.scale(s, s); blobs(c, [[-70, 10, 42], [-30, -18, 52], [20, -28, 58], [66, -4, 46], [100, 16, 34], [0, 18, 50], [-100, 22, 30]], '#fff', 7 / s);
          c.fillStyle = 'rgba(160,205,240,.45)'; c.beginPath(); c.ellipse(0, 34, 110, 14, 0, 0, 7); c.fill(); c.restore() }
        const [city, q] = canvas(w, h), box = boxOn(q); q.lineJoin = 'round';
        const hills = gy - 140; q.fillStyle = '#7fd66a'; q.strokeStyle = ink; q.lineWidth = LW; q.beginPath(); q.moveTo(0, gy);
        for (let x = 0; x <= w + 200; x += 360) q.quadraticCurveTo(x + 180, hills - 90 * R(), x + 360, hills + 40 * R()); q.lineTo(w, gy); q.closePath(); q.fill(); q.stroke();
        const COLS = ['#ff8a6b', '#ffd34d', '#6fe0c2', '#b79cff', '#ff9ec8', '#7cc6ff', '#ffb347'];
        let x = -60, i = 0;
        while (x < w) {
          const bw = 300 + 160 * R(), bh = (P.bh[0] + (P.bh[1] - P.bh[0]) * R()) * U, y = gy - bh, col = COLS[i++ % COLS.length];
          box(x, y, bw, bh + 4, col, 6); q.fillStyle = 'rgba(0,0,0,.08)'; q.fillRect(x + bw - 26, y + 4, 22, bh);
          q.fillStyle = '#5b4a6e'; q.fillRect(x - 8, y - 22, bw + 16, 30); q.strokeRect(x - 8, y - 22, bw + 16, 30);
          const cols = Math.max(2, Math.round(bw / 110)), rows = Math.max(1, Math.floor((bh - 230) / 120));
          for (let r = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++) { const wx = x + 34 + c2 * (bw - 68) / cols, wy = y + 40 + r * 120, ww = (bw - 68) / cols - 26;
            box(wx, wy, ww, 78, '#bfe9ff', 6); q.fillStyle = 'rgba(255,255,255,.7)'; q.beginPath(); q.moveTo(wx + 8, wy + 60); q.lineTo(wx + 28, wy + 10); q.lineTo(wx + 44, wy + 10); q.lineTo(wx + 24, wy + 60); q.fill() }
          const ay = gy - 210; q.save(); q.beginPath(); q.rect(x + 14, ay, bw - 28, 54); q.clip(); for (let s = 0; s < bw; s += 44) { q.fillStyle = (s / 44) % 2 ? '#fff' : ['#ff5d6c', '#2f9bff', '#2fbf71', '#ff8a00'][i % 4]; q.fillRect(x + 14 + s, ay, 44, 54) } q.restore();
          q.strokeStyle = ink; q.lineWidth = LW; q.strokeRect(x + 14, ay, bw - 28, 54);
          box(x + bw / 2 - 50, gy - 150, 100, 150, '#7a5236', 4); box(x + 30, gy - 140, bw / 2 - 110, 96, '#bfe9ff', 4);
          x += bw + 70 + 60 * R();
        }
        for (const tx0 of P.trees) { const tx = tx0 * U; box(tx - 16, gy - 230, 32, 232, '#8a5a34', 6);
          blobs(q, [[-70, -260, 80], [40, -280, 90], [-10, -360, 96], [80, -350, 70], [-90, -330, 66]].map(([bx, by, r]) => [tx + bx, gy + by, r]), '#39c46a', LW);
          q.fillStyle = 'rgba(255,255,255,.25)'; q.beginPath(); q.arc(tx - 30, gy - 390, 40, 0, 7); q.fill() }
        box(-20, gy, w + 40, 90, '#e9dcc4'); q.strokeStyle = 'rgba(28,26,36,.25)'; q.lineWidth = 4; for (let s = 0; s < w; s += 160) { q.beginPath(); q.moveTo(s, gy); q.lineTo(s - 40, gy + 90); q.stroke() }
        box(-20, gy + 90, w + 40, 26, '#c9bba3');
        g = q.createLinearGradient(0, gy + 116, 0, h); g.addColorStop(0, '#6d6f80'); g.addColorStop(1, '#575a6b'); q.fillStyle = g; q.fillRect(0, gy + 116, w, h); q.strokeStyle = ink; q.lineWidth = LW; q.beginPath(); q.moveTo(0, gy + 116); q.lineTo(w, gy + 116); q.stroke();
        for (let s = 40; s < w; s += 300) { q.fillStyle = '#ffe066'; q.beginPath(); q.roundRect(s, gy + 116 + (h - gy - 116) * .55, 170, 22, 8); q.fill(); q.strokeStyle = ink; q.lineWidth = 4; q.stroke() }
        // a rua passa com borrão de movimento horizontal
        c.drawImage(city, 0, 0); for (let j = 1; j <= 14; j++) { c.globalAlpha = .1; c.drawImage(city, -j * 5, 0) } c.globalAlpha = 1;
        const streak = (x0, y0, len, th, a) => { const gg = c.createLinearGradient(x0, 0, x0 + len, 0); gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(.6, `rgba(255,255,255,${a})`); gg.addColorStop(1, 'rgba(255,255,255,0)');
          c.fillStyle = gg; c.beginPath(); c.ellipse(x0 + len / 2, y0, len / 2, th, 0, 0, 7); c.fill() };
        for (let j = 0; j < 26 * w / 2560; j++) streak(-200 + R() * w * .8, gy * .35 + R() * (h - gy * .35), 400 + 600 * R(), 5 + 6 * R(), .55 + .35 * R());
        }
        // personagens: o Gustavo (olhos de coração, braços esticados, gritando) atrás do Itham (olhando para trás, suando)
        const run = ph => walkPose(ph, 1, 1);
        const GU = pose({ ...run(.35), b: TG(150, -20), f: TG(128, -110), lean: 22, tilt: -4 }, { ex: 'chaseLove', mouth: 1, turn: .45, look: [1, 0], blink: 0, headY: -2 });
        const arms = P.itArms ? { b: TG(...P.itArms[0]), f: TG(...P.itArms[1]) } : {};   // braços para cima, em pânico (longe da mão do Gustavo)
        const IT = pose({ ...run(1.05), ...arms, lean: 20 }, { ex: 'scared', mouth: .85, turn: -.3, look: [-1, -.15], tilt: 6, blink: 0, sweat: 1 });
        const [gx, gy2, gs] = P.gu.map(v => v * U).map((v, k) => k == 2 ? v / U : v), [ix, iy, is] = P.it.map(v => v * U).map((v, k) => k == 2 ? v / U : v);
        for (const [x0, y0, s, ch, p, sd] of [[gx, gy2, gs, 'gustavo', GU, 11], [ix, iy, is, 'itham', IT, 5]]) {
          const S = s * U; shadow(c, x0, y0 + 8, 62 * S); puff(c, x0 - 95 * S, y0 - 6 * S, S * .9, .95); puff(c, x0 - 150 * S, y0 - 16 * S, S * .6, .8); char(c, ch, p, x0, y0, S, sd) }
        const fg = gs / 1.95 * U, fi = is / 2.05 * U;
        for (const [dx, dy, s, r] of [[-120, -540, 2.2, -.3], [-170, -470, 1.6, .2], [-60, -600, 1.4, .1], [-210, -560, 1.2, -.2]]) heart(c, gx + dx * fg, gy2 + dy * fg, s * fg, r);
        for (const [dx, dy, s, r] of [[190, -560, 1.8, .5], [236, -505, 1.4, .9], [150, -625, 1.2, .2]]) drop(c, ix + dx * fi, iy + dy * fi, s * fi, r);
        shoutLines(c, gx + 150 * fg, gy2 - 372 * fg, fg);
      }

      // ================= DIA 100: o quarto do Gustavo (2D) ou o corredor vazio do mercado (plate) =================
      function quarto(c, w, h, P) {
        if (P.plate) plateBg(c, w, h, P); else {
        const fy = P.floor * U;
        let g = c.createLinearGradient(0, 0, 0, fy); g.addColorStop(0, '#c58df0'); g.addColorStop(1, '#f1b8e8'); c.fillStyle = g; c.fillRect(0, 0, w, fy);
        c.save(); c.globalAlpha = .22; for (let y = 60, r = 0; y < fy; y += 150, r++) for (let x = (r % 2) * 110 + 40; x < w; x += 220) heart(c, x, y, 2.2, 0, '#ffffff'); c.restore();
        // parede de fotos do Itham (as mesmas fotos do quarto do Gustavo no episódio), com fita e um coração no meio
        const fw = 150, fh = 180, cols = Math.floor((w - 120) / (fw + 40)), x0 = (w - cols * (fw + 40) + 40) / 2;
        for (let r = 0; r < 2; r++) for (let k = 0; k < cols; k++) { const x = x0 + k * (fw + 40), y = 120 + r * (fh + 50), rot = (R() - .5) * .16;
          c.save(); c.translate(x + fw / 2, y + fh / 2); c.rotate(rot); c.fillStyle = '#fff'; c.strokeStyle = ink; c.lineWidth = 6; c.beginPath(); c.rect(-fw / 2 - 12, -fh / 2 - 12, fw + 24, fh + 44); c.fill(); c.stroke();
          c.translate(-fw / 2, -fh / 2); ithamPhoto(c, fw, fh, r * cols + k); c.strokeStyle = ink; c.lineWidth = 3; c.strokeRect(0, 0, fw, fh);
          c.fillStyle = 'rgba(255,240,180,.85)'; c.save(); c.translate(fw / 2, -12); c.rotate(-.1); c.fillRect(-34, -12, 68, 24); c.restore(); c.restore() }
        // rodapé e chão de madeira, tapete de coração
        c.fillStyle = '#fff3fb'; c.fillRect(0, fy - 26, w, 26); c.strokeStyle = ink; c.lineWidth = LW; c.strokeRect(-10, fy - 26, w + 20, 26);
        g = c.createLinearGradient(0, fy, 0, h); g.addColorStop(0, '#c98b5a'); g.addColorStop(1, '#a86c43'); c.fillStyle = g; c.fillRect(0, fy, w, h - fy);
        c.strokeStyle = 'rgba(70,40,20,.35)'; c.lineWidth = 4; for (let y = fy + 50, r = 0; y < h; y += 70, r++) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (r % 2) * 180; x < w; x += 360) { c.beginPath(); c.moveTo(x, y - 70); c.lineTo(x, y); c.stroke() } }
        c.save(); c.translate(P.it[0] * U, (P.it[1] + 10) * U); c.scale(1, .32); heart(c, 0, 0, 32 * P.it[2] / 1.8, 0, '#ff7eb0'); c.restore();
        // lâmpada pendurada e luz quente em cima da cadeira (clima de interrogatório, sem escurecer demais)
        const lx = P.it[0] * U, ly = 70; c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(lx, 0); c.lineTo(lx, ly); c.stroke();
        g = c.createRadialGradient(lx, ly + 40, 10, lx, ly + 300, h * .75); g.addColorStop(0, 'rgba(255,240,170,.55)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g;
        c.beginPath(); c.moveTo(lx - 50, ly + 30); c.lineTo(lx + 50, ly + 30); c.lineTo(lx + w * .45, h); c.lineTo(lx - w * .45, h); c.closePath(); c.fill();
        c.fillStyle = '#3a3346'; c.strokeStyle = ink; c.lineWidth = 5; c.beginPath(); c.moveTo(lx - 50, ly + 34); c.quadraticCurveTo(lx, ly - 30, lx + 50, ly + 34); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#fff6b0'; c.beginPath(); c.arc(lx, ly + 44, 18, 0, 7); c.fill(); c.stroke();
        // vinheta roxa leve nas bordas (o lado "louco" da capa)
        g = c.createRadialGradient(w / 2, h * .55, h * .25, w / 2, h * .55, h * .95); g.addColorStop(0, 'rgba(60,10,90,0)'); g.addColorStop(1, 'rgba(60,10,90,.45)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
        }
        // a cadeira de escritório e as cordas do Dia 75 (mesmo desenho do motor), o Itham do Dia 100 e o Gustavo louco
        const [ix, iy, is] = [P.it[0] * U, P.it[1] * U, P.it[2] * U], [gx, gyy, gs] = [P.gu[0] * U, P.gu[1] * U, P.gu[2] * U], cs = is * .958;
        shadow(c, ix, iy + 4, 70 * is); shadow(c, gx, gyy + 6, 58 * gs);
        c.save(); c.translate(ix, iy); c.scale(cs, cs); c.strokeStyle = ink; c.lineWidth = 5; c.lineJoin = 'round';
        c.fillStyle = '#9aa1ab'; c.fillRect(-5, -104, 10, 50); c.strokeRect(-5, -104, 10, 50);
        c.fillStyle = '#2b2f3a'; c.beginPath(); c.roundRect(-50, -182, 100, 86, 22); c.fill(); c.stroke(); c.fillStyle = '#3a4150'; c.beginPath(); c.roundRect(-40, -174, 80, 68, 16); c.fill();
        c.fillStyle = '#2b2f3a'; c.beginPath(); c.roundRect(-54, -60, 108, 18, 8); c.fill(); c.stroke(); c.fillStyle = '#9aa1ab'; c.fillRect(-6, -42, 12, 20); c.strokeRect(-6, -42, 12, 20);
        for (const [lw, col] of [[8, ink], [4, '#6b7280']]) { c.lineWidth = lw; c.strokeStyle = col; for (const a of [-1, -.35, .35, 1]) { c.beginPath(); c.moveTo(0, -24); c.lineTo(a * 56, -9); c.stroke() } }
        c.fillStyle = '#1b1c22'; c.strokeStyle = ink; c.lineWidth = 3; for (const a of [-1, -.35, .35, 1]) { c.beginPath(); c.arc(a * 56, -5, 6, 0, 7); c.fill(); c.stroke() } c.restore();
        const GU = pose({ b: TG(96, -58), f: TG(104, -70), lean: -8, tilt: 10, hold: 'rope' }, { ex: 'crazy', mouth: .25, turn: .4, look: [.6, -.1], blink: 0, bags: 1, headY: -4 });
        const IT = pose({ b: [-6, 6], f: [6, 6], ...CHAIR_SIT }, { ex: 'scared', mouth: .9, turn: -.15, look: [-1, -.1], tilt: 7, blink: 0, tears: 1, beard: 1, bags: 1, sweat: 1, shake: .6 });
        char(c, 'gustavo', GU, gx, gyy, gs, 11);
        char(c, 'itham', IT, ix, iy, is, 5);
        c.save(); c.translate(ix, iy); c.scale(cs, cs);   // cordas por cima (ropesAt do motor) e a ponta puxada pelo Gustavo
        for (const [y, wd] of [[-128, 50], [-106, 52], [-84, 50]]) { c.lineWidth = 8; c.strokeStyle = ink; c.beginPath(); c.ellipse(0, y, wd, 8, 0, 0, Math.PI); c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#4fa3e0'; c.stroke() }
        c.fillStyle = '#b9bcc4'; c.strokeStyle = ink; c.lineWidth = 3; c.beginPath(); c.roundRect(36, -30, 46, 14, 3); c.fill(); c.stroke(); c.restore();
        const ra = [ix - 52 * cs, iy - 106 * cs], rb = [gx + 112 * gs, gyy - 168 * gs];   // da corda até as mãos do Gustavo
        for (const [lw, col] of [[11, ink], [6, '#4fa3e0']]) { c.lineWidth = lw * gs / 1.7; c.strokeStyle = col; c.lineCap = 'round'; c.beginPath(); c.moveTo(...ra); c.quadraticCurveTo((ra[0] + rb[0]) / 2, Math.max(ra[1], rb[1]) + 18 * gs, ...rb); c.stroke() }
        // tracinhos de "louco" na cabeça do Gustavo e coraçõezinhos tortos
        c.strokeStyle = ink; c.lineCap = 'round'; c.lineWidth = 5 * gs / 1.7; const hx = gx + 20 * gs, hy = gyy - 330 * gs;
        for (const a of [-2.5, -2.0, -1.5]) { c.beginPath(); c.moveTo(hx + Math.cos(a) * 70 * gs, hy + Math.sin(a) * 70 * gs); c.lineTo(hx + Math.cos(a) * 95 * gs, hy + Math.sin(a) * 95 * gs); c.stroke() }
        for (const [dx, dy, s, r] of [[-60, -330, 1.6, -.4], [-95, -270, 1.2, .3]]) heart(c, gx + dx * gs, gyy + dy * gs, s * gs, r);
      }

      // ================= montagem =================
      const [cv, c] = canvas(ow * U, oh * U);
      for (const P of L.panels) { const [x, y, w, h] = P.rect.map(v => v * U); const [pc, pk] = canvas(w, h); (P.kind == 'rua' ? rua : quarto)(pk, w, h, P); c.drawImage(pc, x, y) }
      if (L.split) {   // divisória branca com contorno, levemente inclinada
        const p = L.panels[1].rect.map(v => v * U); c.save(); c.lineJoin = 'round';
        const line = L.split == 'v' ? [[p[0] + 14, 0], [p[0] - 14, oh * U]] : [[0, p[1] + 14], [ow * U, p[1] - 14]];
        for (const [lw, col] of [[34, ink], [20, '#ffffff']]) { c.lineWidth = lw; c.strokeStyle = col; c.beginPath(); c.moveTo(...line[0]); c.lineTo(...line[1]); c.stroke() } c.restore();
      }
      const txt = (parts, x, y, size, align = 'center', rot = 0) => { const sz = size * U; c.font = `400 ${sz}px Anton`; c.textBaseline = 'middle'; c.lineJoin = 'round';
        let tw = parts.reduce((a, [s]) => a + c.measureText(s).width, 0), f = Math.min(1, ow * U * .94 / tw); if (f < 1) { c.font = `400 ${sz * f}px Anton`; tw *= f }
        let tx = align == 'center' ? x * U - tw / 2 : align == 'right' ? x * U - tw : x * U;
        c.save(); c.translate(x * U, y * U); c.rotate(rot); c.translate(-x * U, -y * U);
        for (const [s, col] of parts) { c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 24 * U; c.shadowOffsetY = 6 * U; c.lineWidth = sz * f * .17; c.strokeStyle = '#141018'; c.strokeText(s, tx, y * U);
          c.shadowColor = 'transparent'; c.fillStyle = col; c.fillText(s, tx, y * U); tx += c.measureText(s).width }
        c.restore() };
      if (L.shout) txt([['VENHA CÁ, ', '#ffffff'], ['ITHAM!', '#ffd83a']], L.shout.x, L.shout.y, L.shout.size, 'center', -.035);
      for (const P of L.panels) if (P.label) { const [s, x, y, size, col, al] = P.label; txt([[s, col]], P.rect[0] + x, P.rect[1] + y, size, al || 'left', -.03) }
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; const ox = o.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, L);
    const f = name.replace('supermercado_100dias_', 'supermercado-100dias_');
    fs.writeFileSync(`${OUT}/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', `${OUT}/${f}.png`);
  }
  await b.close();
})();
