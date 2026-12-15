// Capas (miniaturas) "DIA 1 x 1 ANO DEPOIS" em 2D: o mesmo rio do sertao cheio no primeiro dia e seco um ano depois,
// com o Gabriel e o Seu Ze na beira. O fundo e desenhado aqui em 2D (cores chapadas e contorno escuro, como o resto
// do episodio); os bonecos sao os do motor (drawChar), sem outro desenho.
//   Dia 1: ceu azul com nuvens, morros verdes, arvores, o rio azul com ondinhas, peixe pulando, o barco boiando, capim
//   e flores; o Gabriel feliz e o Seu Ze rindo de bracos abertos.
//   1 ano depois: ceu laranja, sol estourado, ar tremendo, morros secos, arvores sem folha e mandacaru, o leito do rio
//   rachado com o barco encalhado e um esqueleto de peixe; os dois tristes, suados, o Seu Ze chorando.
// Os dois lados ficam separados por um corte diagonal branco (na vertical, um em cima do outro).
// Texto em Anton com contorno escuro: "DIA 1" em branco e "1 ANO DEPOIS" em amarelo, em cima (nunca sobre os rostos e
// fora do canto de baixo a direita, onde o YouTube poe a duracao).
// NODE_PATH=$(npm root -g) node tools/capa.js -> out/seca-365dias_capa.png (1280x720) e
//   out/seca-365dias_capa_vertical.png (1080x1920); copias em docs/capa.jpg e docs/capa_vertical.jpg
// SO=long (ou short) gera so uma.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
// boxes: [x, y, w, h] de cada cena em pixels da saida (cheio, seco); cut: corte [inicio, fim] (fracao da largura no
// 16:9, da altura na vertical); cast: [personagem, x (fracao da cena), rosto (fracao da cena), escala, lado] por cena;
// boat: [x, y do barco, x, y do peixe] em cada cena; sun: sol [x, y (fracao da cena), raio]; text: [texto, x, y, tamanho, cor]
const LAYOUTS = {
  long: { out: [1280, 720], wide: 1, boxes: [[0, 0, 1280, 720], [0, 0, 1280, 720]], cut: [.53, .47],
    cast: [[['gabriel', .155, .69, 1.5, 1], ['ze', .375, .7, 1.5, -1]], [['gabriel', .64, .69, 1.5, 1], ['ze', .86, .7, 1.5, -1]]],
    boat: [[.27, .5, .07, .47], [.715, .51, .56, .555]], sun: [.97, .3, 62],
    text: [['DIA 1', 320, 92, 118, '#ffffff'], ['1 ANO DEPOIS', 960, 92, 106, '#ffd83a']] },
  short: { out: [1080, 1920], wide: 0, boxes: [[0, 0, 1080, 1018], [0, 902, 1080, 1018]], cut: [.52, .48],
    cast: [[['gabriel', .3, .7, 1.95, 1], ['ze', .71, .71, 1.95, -1]], [['gabriel', .29, .7, 1.75, 1], ['ze', .72, .71, 1.75, -1]]],
    boat: [[.5, .5, .12, .47], [.5, .49, .13, .53]], sun: [.84, .2, 40],
    text: [['DIA 1', 540, 120, 150, '#ffffff'], ['1 ANO DEPOIS', 540, 1052, 130, '#ffd83a']] },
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
      const [ow, oh] = L.out, U = 2, WV = ow * U, HV = oh * U;
      const cv = document.createElement('canvas'); cv.width = WV; cv.height = HV; const c = cv.getContext('2d');
      const INKC = '#2a1c14';
      const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
      const poly = (pts, fill, lw, stroke = INKC) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); if (fill) { c.fillStyle = fill; c.fill() } if (lw) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.stroke() } };
      const blob = (x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INKC; c.stroke() } };
      function crack(x0, y0, w, h, n, col, lw) {   // rachaduras: caminhos tortos, achatados pela perspectiva
        const R = rng(4242 + n); c.save(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
        for (let i = 0; i < n; i++) { let x = x0 + R() * w, y = y0 + R() * h, a = R() * Math.PI * 2; const sc = .5 + (y - y0) / h; c.beginPath(); c.moveTo(x, y);
          for (let j = 0; j < 5; j++) { a += (R() - .5) * 1.4; x += Math.cos(a) * 26 * sc * lw / 2; y += Math.sin(a) * 11 * sc * lw / 2; c.lineTo(x, y) } c.stroke() }
        c.restore() }
      function drop(x, y, k, r) {   // gota de suor grande, desenhada por cima (a do boneco fica pequena na miniatura)
        c.save(); c.translate(x, y); c.rotate(r); c.scale(k, k); c.beginPath(); c.moveTo(0, -24); c.bezierCurveTo(6, -10, 16, 2, 16, 12);
        c.arc(0, 12, 16, 0, Math.PI); c.bezierCurveTo(-16, 2, -6, -10, 0, -24); c.closePath(); c.fillStyle = '#9fd8ff'; c.fill(); c.lineWidth = 4; c.strokeStyle = INKC; c.stroke();
        c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(-6, 10, 3.5, 6, -.3, 0, 7); c.fill(); c.restore() }

      // ---------------- uma cena (cheia ou seca) dentro de uma caixa ----------------
      function scene(bx, by, w, h, dry, cast, BT) {
        const k = h / 720, lw = 3.4 * k, X = f => f * w, Y = f => f * h, R = rng(dry ? 911 : 337);
        c.save(); c.beginPath(); c.rect(bx, by, w, h); c.clip(); c.translate(bx, by);
        const wave = (y0, a, f, ph) => x => y0 + a * Math.sin(x / w * Math.PI * 2 * f + ph);
        const yT = wave(Y(.42), 6 * k, 1.1, .6), yB = wave(Y(.6), 10 * k, .9, 2.1);   // margens do rio
        // ceu
        let g = c.createLinearGradient(0, 0, 0, Y(.42));
        if (dry) { g.addColorStop(0, '#ff7a1e'); g.addColorStop(.6, '#ffb24d'); g.addColorStop(1, '#ffe0a0') } else { g.addColorStop(0, '#4aa8ff'); g.addColorStop(1, '#d4f0ff') }
        c.fillStyle = g; c.fillRect(0, 0, w, Y(.45));
        if (dry) {   // sol estourado com raios
          const sx = X(L.sun[0]), sy = Y(L.sun[1]);
          c.save(); c.globalCompositeOperation = 'screen';
          for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2 + .2; c.fillStyle = 'rgba(255,240,180,.22)'; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(a - .07) * 900 * k, sy + Math.sin(a - .07) * 900 * k); c.lineTo(sx + Math.cos(a + .07) * 900 * k, sy + Math.sin(a + .07) * 900 * k); c.fill() }
          const sg = c.createRadialGradient(sx, sy, 0, sx, sy, 260 * k); sg.addColorStop(0, 'rgba(255,255,230,1)'); sg.addColorStop(.25, 'rgba(255,240,160,.9)'); sg.addColorStop(1, 'rgba(255,170,60,0)');
          c.fillStyle = sg; c.fillRect(sx - 260 * k, sy - 260 * k, 520 * k, 520 * k); c.restore();
          blob(sx, sy, L.sun[2] * k, '#fff6c8', lw);
        } else for (const [cx, cy, s] of [[.08, .2, 1], [.3, .1, .8], [.6, .27, .9], [.78, .12, 1.1], [.95, .3, .7]]) {   // nuvens
          const x = X(cx), y = Y(cy), r = 34 * k * s; c.beginPath(); c.arc(x - r, y + r * .25, r * .8, 0, 7); c.arc(x, y - r * .2, r, 0, 7); c.arc(x + r * 1.05, y + r * .2, r * .75, 0, 7);
          c.rect(x - r * 1.8, y + r * .2, r * 3.6, r * .8); c.fillStyle = '#ffffff'; c.fill(); c.fillStyle = 'rgba(150,200,255,.45)'; c.fillRect(x - r * 1.8, y + r * .72, r * 3.6, r * .28) }
        // morros (dois planos)
        for (const [y0, a, f, ph, col] of [[Y(.31), 26 * k, 1.6, 0, dry ? '#d9a06a' : '#9fd88c'], [Y(.36), 20 * k, 2.3, 1.7, dry ? '#c4834e' : '#6cc05a']]) {
          const pts = [[0, h]]; for (let x = 0; x <= w; x += w / 60) pts.push([x, y0 + a * Math.sin(x / w * Math.PI * 2 * f + ph) + a * .5 * Math.sin(x / w * Math.PI * 7 * f + ph)]); pts.push([w, h]);
          poly(pts, col, lw * .8) }
        // margem do fundo (faixa entre os morros e o rio)
        { const pts = []; for (let x = 0; x <= w; x += w / 60) pts.push([x, Y(.395)]); for (let x = w; x >= 0; x -= w / 60) pts.push([x, yT(x) + 4 * k]); poly(pts, dry ? '#e2b47a' : '#7fcf63', 0) }
        // arvores (verdes ou secas) e mandacaru na margem do fundo
        const tree = (x, y, s) => { c.fillStyle = '#8a5a34'; c.fillRect(x - 5 * k * s, y - 40 * k * s, 10 * k * s, 40 * k * s); c.lineWidth = lw * .7; c.strokeStyle = INKC; c.strokeRect(x - 5 * k * s, y - 40 * k * s, 10 * k * s, 40 * k * s);
          c.beginPath(); c.arc(x - 16 * k * s, y - 44 * k * s, 18 * k * s, 0, 7); c.arc(x + 15 * k * s, y - 46 * k * s, 19 * k * s, 0, 7); c.arc(x, y - 62 * k * s, 22 * k * s, 0, 7); c.fillStyle = '#4fae47'; c.fill(); c.lineWidth = lw * .7; c.stroke() };
        const dead = (x, y, s) => { const br = (x0, y0, a, l, d) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l; c.lineWidth = (d + 1) * 2.4 * k * s + lw * .5; c.strokeStyle = INKC; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
            c.lineWidth = (d + 1) * 2.4 * k * s; c.strokeStyle = '#7a5236'; c.stroke(); if (d > 0) { br(x1, y1, a - .5 + (R() - .5) * .3, l * .7, d - 1); br(x1, y1, a + .45 + (R() - .5) * .3, l * .68, d - 1) } };
          c.lineCap = 'round'; br(x, y, -Math.PI / 2, 26 * k * s, 3); c.lineCap = 'butt' };
        const cactus = (x, y, s) => { const seg = (x0, y0, x1, y1, r) => { c.lineCap = 'round'; c.lineWidth = r * 2 + lw; c.strokeStyle = INKC; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.lineWidth = r * 2; c.strokeStyle = '#6aa85a'; c.stroke(); c.lineCap = 'butt' };
          const r = 6 * k * s; seg(x, y, x, y - 58 * k * s, r); seg(x - 16 * k * s, y - 22 * k * s, x - 16 * k * s, y - 44 * k * s, r * .8); seg(x - 16 * k * s, y - 22 * k * s, x, y - 22 * k * s, r * .8);
          seg(x + 15 * k * s, y - 30 * k * s, x + 15 * k * s, y - 50 * k * s, r * .8); seg(x + 15 * k * s, y - 30 * k * s, x, y - 30 * k * s, r * .8) };
        for (const [fx, s] of [[.05, .9], [.2, 1.1], [.46, .8], [.58, 1], [.73, .85], [.93, 1.05]]) { const x = X(fx), y = Y(.405); dry ? (fx == .46 || fx == .73 ? cactus(x, y, s) : dead(x, y, s)) : tree(x, y, s) }
        // o rio: agua (cheio) ou leito rachado (seco)
        const band = []; for (let x = -10; x <= w + 10; x += w / 80) band.push([x, yT(x)]); for (let x = w + 10; x >= -10; x -= w / 80) band.push([x, yB(x)]);
        const fishX = X(BT[2]), fishY = Y(BT[3]);
        if (dry) {
          poly(band, '#c98c55', lw);
          c.save(); poly(band, null, 0); c.clip();
          g = c.createLinearGradient(0, Y(.42), 0, Y(.6)); g.addColorStop(0, 'rgba(120,70,30,.25)'); g.addColorStop(1, 'rgba(255,220,160,.15)'); c.fillStyle = g; c.fillRect(0, Y(.38), w, Y(.26));
          crack(X(0), Y(.42), w, Y(.2), 70, '#7d4f2a', 2.2 * k); c.restore();
          // esqueleto de peixe no leito
          const fy = fishY, fs = k * 1.1;
          c.save(); c.translate(fishX, fy); c.rotate(-.08); c.strokeStyle = INKC; c.lineCap = 'round'; c.lineWidth = 7 * fs; c.beginPath(); c.moveTo(-34 * fs, 0); c.lineTo(30 * fs, 0); c.stroke(); c.strokeStyle = '#f6efe2'; c.lineWidth = 3.5 * fs; c.stroke();
          for (let i = 0; i < 5; i++) { const x = -22 * fs + i * 10 * fs; for (const sgn of [-1, 1]) { c.strokeStyle = INKC; c.lineWidth = 6 * fs; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + 4 * fs, sgn * 9 * fs, x - 2 * fs, sgn * 15 * fs); c.stroke(); c.strokeStyle = '#f6efe2'; c.lineWidth = 2.6 * fs; c.stroke() } }
          c.beginPath(); c.moveTo(30 * fs, 0); c.lineTo(48 * fs, -13 * fs); c.lineTo(52 * fs, 6 * fs); c.closePath(); c.fillStyle = '#f6efe2'; c.fill(); c.lineWidth = 3 * fs; c.strokeStyle = INKC; c.stroke();
          c.beginPath(); c.moveTo(-34 * fs, 0); c.lineTo(-48 * fs, -11 * fs); c.lineTo(-48 * fs, 11 * fs); c.closePath(); c.fillStyle = '#f6efe2'; c.fill(); c.stroke(); blob(44 * fs, -3 * fs, 2.5 * fs, INKC, 0); c.restore();
        } else {
          g = c.createLinearGradient(0, Y(.42), 0, Y(.6)); g.addColorStop(0, '#2f8fe6'); g.addColorStop(1, '#5fc0ff'); poly(band, g, lw);
          c.save(); poly(band, null, 0); c.clip(); c.lineCap = 'round';
          for (let i = 0; i < 60; i++) { const x = R() * w, y = Y(.43) + R() * Y(.16), l = (14 + R() * 26) * k; c.strokeStyle = `rgba(255,255,255,${.35 + R() * .4})`; c.lineWidth = 2.6 * k; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - 5 * k, x + l / 2, y); c.stroke() }
          for (let i = 0; i < 14; i++) { const x = R() * w, y = Y(.44) + R() * Y(.14); blob(x, y, 2.6 * k, 'rgba(255,255,255,.9)', 0) }
          c.restore();
          // peixe pulando
          const py = fishY, ps = k * 1.15;
          c.save(); c.translate(fishX, py); c.rotate(-.55); c.beginPath(); c.ellipse(0, 0, 22 * ps, 9 * ps, 0, 0, 7); c.fillStyle = '#9fb7c9'; c.fill(); c.lineWidth = 3 * ps; c.strokeStyle = INKC; c.stroke();
          c.beginPath(); c.moveTo(-20 * ps, 0); c.lineTo(-34 * ps, -10 * ps); c.lineTo(-34 * ps, 10 * ps); c.closePath(); c.fillStyle = '#86a3b8'; c.fill(); c.stroke(); blob(12 * ps, -2 * ps, 2.4 * ps, INKC, 0); c.restore();
          for (const [dx, dy] of [[-30, 18], [-18, 26], [-40, 28], [6, 24]]) blob(fishX + dx * k, py + dy * k, 3.5 * k, '#e8f7ff', 1.6 * k);
        }
        // o barco: boiando (cheio) ou encalhado e torto (seco)
        { const bx0 = X(BT[0]), by0 = Y(BT[1]), s = k * 1.05, rot = dry ? .16 : 0;
          c.save(); c.translate(bx0, by0); c.rotate(rot);
          if (dry) { c.fillStyle = 'rgba(80,40,10,.3)'; c.beginPath(); c.ellipse(6 * s, 14 * s, 74 * s, 10 * s, 0, 0, 7); c.fill() }
          poly([[-70 * s, -18 * s], [70 * s, -18 * s], [50 * s, 12 * s], [-52 * s, 12 * s]], dry ? '#9a6a44' : '#b9733d', 3.4 * k);
          poly([[-70 * s, -18 * s], [70 * s, -18 * s], [66 * s, -10 * s], [-66 * s, -10 * s]], dry ? '#c79a6a' : '#e0a060', 2.4 * k);
          c.strokeStyle = INKC; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(-58 * s, 0); c.lineTo(58 * s, 0); c.stroke();
          if (dry) { c.lineWidth = 2.2 * k; c.beginPath(); c.moveTo(-20 * s, -10 * s); c.lineTo(-12 * s, 4 * s); c.lineTo(-18 * s, 11 * s); c.stroke() }   // rachado
          c.restore();
          if (!dry) { c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2.6 * k; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(bx0 + d * 66 * s, by0 + 14 * s); c.lineTo(bx0 + d * 92 * s, by0 + 16 * s); c.stroke() } } }
        // margem da frente
        { const pts = []; for (let x = -10; x <= w + 10; x += w / 80) pts.push([x, yB(x)]); pts.push([w + 10, h + 10], [-10, h + 10]);
          g = c.createLinearGradient(0, Y(.6), 0, h); if (dry) { g.addColorStop(0, '#e8b877'); g.addColorStop(1, '#d6995a') } else { g.addColorStop(0, '#93d872'); g.addColorStop(1, '#62b84f') }
          poly(pts, g, lw);
          if (dry) { c.save(); poly(pts, null, 0); c.clip(); crack(0, Y(.62), w, Y(.4), 90, '#a8703e', 2.6 * k); c.restore() }
          // capim (verde ou seco), flores e taboas na beira; pedras no seco
          c.lineCap = 'round';
          for (let i = 0; i < 70; i++) { const x = R() * w, y = Y(.63) + R() * Y(.37), s = (.7 + R() * .6) * k; c.strokeStyle = dry ? '#b5874f' : '#3f9a3c'; c.lineWidth = 3 * s;
            for (const a of [-.5, 0, .5]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * 14 * s + (dry ? 6 * s : 0), y - Math.cos(a) * (dry ? 10 : 16) * s); c.stroke() } }
          if (!dry) { for (let i = 0; i < 22; i++) { const x = R() * w, y = Y(.66) + R() * Y(.3); blob(x, y, 4.5 * k, ['#ffd83a', '#ffffff', '#ff8fb8'][i % 3], 1.6 * k); blob(x, y, 1.6 * k, '#e08a1e', 0) }
            for (let i = 0; i < 16; i++) { const x = R() * w, y = yB(x) + 4 * k; c.strokeStyle = '#3f8a34'; c.lineWidth = 3 * k; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3 * k, y - 34 * k); c.stroke(); c.save(); c.translate(x + 3 * k, y - 36 * k); c.beginPath(); c.ellipse(0, 0, 4 * k, 9 * k, 0, 0, 7); c.fillStyle = '#7a4a26'; c.fill(); c.lineWidth = 1.6 * k; c.strokeStyle = INKC; c.stroke(); c.restore() } }
          else for (let i = 0; i < 9; i++) { const x = R() * w, y = Y(.68) + R() * Y(.3); c.beginPath(); c.ellipse(x, y, 12 * k, 7 * k, 0, 0, 7); c.fillStyle = '#b89070'; c.fill(); c.lineWidth = 2 * k; c.strokeStyle = INKC; c.stroke() }
          c.lineCap = 'butt' }
        // clima: calor alaranjado e ar tremendo (seco)
        if (dry) { c.save(); c.globalCompositeOperation = 'soft-light'; c.fillStyle = 'rgba(255,110,20,.55)'; c.fillRect(0, 0, w, h); c.restore();
          c.save(); c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 3 * k; c.lineCap = 'round';
          for (let i = 0; i < 9; i++) { const x0 = R() * w, y0 = Y(.2) + R() * Y(.3); c.beginPath(); for (let t = 0; t <= 1; t += .05) { const x = x0 + t * 90 * k, y = y0 + Math.sin(t * 12) * 4 * k; t ? c.lineTo(x, y) : c.moveTo(x, y) } c.stroke() } c.restore() }
        // os bonecos do motor (de frente), com um toque da luz da cena; felizes no cheio, tristes e suados no seco
        for (const [ch, fx, fy, sc, dir] of cast) {
          const s = sc * k, x = X(fx), face = Y(fy), ze = ch == 'ze', sad = dry;
          const lay = document.createElement('canvas'); lay.width = w; lay.height = h; const l = lay.getContext('2d');
          const p = Object.assign(P0(), ze && !sad ? POSE.armsOut() : POSE.idle(), {
            ex: sad ? (ze ? 'cry' : 'sad') : (ze ? 'laugh' : 'happy'), turn: .28, tilt: sad ? (ze ? 6 : -7) : (ze ? -4 : 5),
            look: sad ? [0, .35] : [0, 0], blink: 0, sweat: sad ? 1 : 0, tears: sad && ze ? .9 : 0, mouth: 0 });
          l.translate(x, face + 232 * s); l.scale(s * dir, s); drawChar(l, ch, p, 0, { noShadow: 1 }); l.setTransform(1, 0, 0, 1, 0, 0);
          if (dry) { l.globalCompositeOperation = 'source-atop'; l.fillStyle = 'rgba(255,140,40,.14)'; l.fillRect(0, 0, w, h) }
          c.save(); c.shadowColor = 'rgba(0,0,0,.35)'; c.shadowBlur = 18 * k; c.drawImage(lay, 0, 0); c.restore();
          if (sad) for (const [dx, dy, ds, r] of [[-56, -52, 1, -.35], [54, -60, 1.1, .3], [60, -12, .8, .35]]) drop(x + dx * s, face + dy * s, ds * s * .55, r);
        }
        c.restore();
      }

      // ---------------- os dois lados e o corte ----------------
      const bxs = L.boxes.map(bb => bb.map(v => v * U));
      scene(...bxs[0], false, L.cast[0], L.boat[0]);
      const P = L.wide ? [[L.cut[0] * WV, -20], [L.cut[1] * WV, HV + 20]] : [[-20, L.cut[0] * HV], [WV + 20, L.cut[1] * HV]];
      c.save(); c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); if (L.wide) { c.lineTo(WV + 20, HV + 20); c.lineTo(WV + 20, -20) } else { c.lineTo(WV + 20, HV + 20); c.lineTo(-20, HV + 20) }
      c.closePath(); c.clip(); scene(...bxs[1], true, L.cast[1], L.boat[1]); c.restore();
      c.save(); c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.5)'; c.shadowBlur = 14 * U; c.strokeStyle = '#fff'; c.lineWidth = 9 * U;
      c.beginPath(); c.moveTo(...P[0]); c.lineTo(...P[1]); c.stroke(); c.restore();
      const txt = (s, x, y, size, col) => { c.save(); c.font = `400 ${size * U}px Anton`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        if ('letterSpacing' in c) c.letterSpacing = 2 * U + 'px';
        c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 30 * U; c.lineWidth = size * .2 * U; c.strokeStyle = '#1a120c'; c.strokeText(s, x * U, y * U); c.shadowBlur = 0;
        c.fillStyle = col; c.fillText(s, x * U, y * U); c.restore() };
      for (const t of L.text) txt(...t);
      const o = document.createElement('canvas'); o.width = ow; o.height = oh; o.getContext('2d').drawImage(cv, 0, 0, ow, oh);
      return o.toDataURL('image/png');
    }, [name, L]);
    const f = name == 'long' ? 'seca-365dias_capa' : 'seca-365dias_capa_vertical';
    fs.writeFileSync(`${D}/out/${f}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log('ok', f);
  }
  await b.close();
})();
