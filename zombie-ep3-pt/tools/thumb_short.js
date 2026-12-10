// Capa vertical do Short do Episodio 3 (1080x1920): "MINHA MAE / SABIA!" no alto, as tres criaturas no telhado com os
// olhos brilhando e o Ethan da animacao grande embaixo, chorando com o gravador. Mesmos elementos da thumbnail (tools/thumb.js).
// Os 20% de baixo ficam livres de texto (o YouTube cobre essa faixa com o titulo).
// NODE_PATH=$(npm root -g) node tools/thumb_short.js  ->  out/zombie-ep3-pt_short_thumb.png e docs/thumbnail_ep3_short.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const url = await pg.evaluate(async () => {
    await document.fonts.load('200px Anton');
    const Wt = 2160, Ht = 3840, cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const c = cv.getContext('2d');
    const layer = () => { const k = document.createElement('canvas'); k.width = Wt; k.height = Ht; return [k, k.getContext('2d')] };
    const glowOf = (src, col, blur, a = 1) => { const [k, x] = layer(); x.filter = `blur(${blur}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht); c.save(); c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore() };
    const glow = (x, y, r, col, a) => { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col.replace('A', a)); s.addColorStop(1, col.replace('A', 0)); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) };

    // ---------------- fundo: o plano 109 (as tres criaturas no telhado do predio em frente ao hospital)
    const ZB = 1.7, DXB = 0, DYB = 120, T = 291.9, B = shotAt(T); CLK = tinv(T); INGAP = null;
    drawShot({ ...B, nocap: 1, handheld: 0, shake: null, cam: () => camOn('hp_exit', 24.0, -8.4, 12, ZB, DXB, DYB), screen: hpScr(.9), over: (lt, T) => { exitOver('hp_exit')(lt, T); roofEyes('hp_exit', T, 1.2) } }, T - B.t0, T, B.t1 - B.t0);
    const cc = camOn('hp_exit', 24.0, -8.4, 12, ZB, DXB, DYB), kz = CV.width / 2400 * cc[2], CW = CV.width, CH = CV.height;
    const ccx = clamp(cc[0], 1200 / cc[2] + 12, 2400 - 1200 / cc[2] - 12), ccy = clamp(cc[1], 675 / cc[2] + 8, 1350 - 675 / cc[2] - 8);
    const scr = (px, py) => [(px - ccx) * kz + CW / 2, (py - ccy) * kz + CH / 2];   // cenario -> quadro do episodio
    const S = 1.55, [cx, cy] = scr(...proj('hp_exit', 24.0, -8.03, 12.0).slice(0, 2)), OX = Wt / 2 + 60 - cx * S, OY = 1740 - cy * S;
    const P = (x, y) => [OX + x * S, OY + y * S];   // quadro do episodio -> capa
    c.fillStyle = '#070912'; c.fillRect(0, 0, Wt, Ht);
    c.drawImage(CV, OX, OY, CW * S, CH * S);
    // emenda: ceu escuro em cima e a fachada que some no escuro embaixo
    let g = c.createLinearGradient(0, OY, 0, OY + 260); g.addColorStop(0, '#070912'); g.addColorStop(1, 'rgba(7,9,18,0)'); c.fillStyle = g; c.fillRect(0, 0, Wt, OY + 260);
    g = c.createLinearGradient(0, OY + CH * S - 500, 0, OY + CH * S); g.addColorStop(0, 'rgba(7,9,18,0)'); g.addColorStop(1, '#070912'); c.fillStyle = g; c.fillRect(0, OY + CH * S - 500, Wt, Ht);
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#9aa6d0'; c.fillRect(0, 0, Wt, Ht); c.globalCompositeOperation = 'source-over';
    const [CX, CY] = P(cx, cy);
    c.globalCompositeOperation = 'screen'; glow(CX - 100, CY - 380, 1100, 'rgba(110,140,230,A)', .32);
    for (const [px, py] of [[951.8, 298.0], [1251.8, 274.5], [1351.2, 297.0]]) { const [x, y] = P(...scr(px, py)); glow(x, y, 80, 'rgba(150,220,255,A)', .55); glow(x, y, 26, 'rgba(235,250,255,A)', .95) }
    c.globalCompositeOperation = 'source-over';
    g = c.createRadialGradient(Wt * .5, Ht * .45, Ht * .25, Wt * .5, Ht * .5, Ht * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);

    // ---------------- Ethan: o mesmo boneco da animacao, bem grande, chorando, com o gravador da mae
    const [ek, e] = layer(), ES = 10.0, EX = 860, EY = 2060 + 293 * ES;
    e.translate(EX, EY); e.scale(ES, ES);
    drawChar(e, 'ethan', Object.assign(P0(), POSE.phone(), { ex: 'scared', hold: 'recorder', tears: .9, look: [.7, -.7], turn: .18, pack: 1, blink: 0 }), .3, { noShadow: 1 });
    e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop';
    { const t = e.createLinearGradient(EX - 700, 0, EX + 700, 0); t.addColorStop(0, 'rgba(30,40,90,.22)'); t.addColorStop(.6, 'rgba(0,0,0,0)'); t.addColorStop(1, 'rgba(120,150,255,.12)'); e.fillStyle = t; e.fillRect(0, 0, Wt, Ht) }
    e.globalCompositeOperation = 'source-over';
    glowOf(ek, 'rgba(110,150,255,1)', 50, .9); glowOf(ek, 'rgba(190,210,255,1)', 10, .9); c.drawImage(ek, 0, 0);
    c.globalCompositeOperation = 'screen'; glow(EX + 480, 3150, 440, 'rgba(90,255,160,A)', .16); c.globalCompositeOperation = 'source-over';

    // ---------------- seta vermelha apontando as criaturas
    { const ax0 = 1900, ax1 = CX + 520, ay0 = CY + 560, ay1 = CY + 130; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const arrow = (w, col) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax0, ay0); c.quadraticCurveTo(ax0 + 40, ay1 + 40, ax1 + 70, ay1); c.stroke();
        const a = Math.atan2(ay1 - (ay1 + 40), ax1 + 70 - (ax0 + 40)); c.save(); c.translate(ax1 + 40, ay1 - 2); c.rotate(a); c.beginPath(); c.moveTo(62, 0); c.lineTo(-24, -50 - (w - 32) / 2); c.lineTo(-24, 50 + (w - 32) / 2); c.closePath(); c.fill(); c.restore() };
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 20; arrow(62, INK); c.shadowBlur = 0; arrow(48, '#fff'); arrow(32, '#e8231c'); c.restore() }

    // ---------------- texto no alto, em duas linhas
    const fit = (txt, wmax) => { c.font = '300px Anton'; const m = c.measureText(txt), sc = wmax / m.width; return { txt, sc, asc: m.actualBoundingBoxAscent * sc, des: m.actualBoundingBoxDescent * sc } };
    const line = (L, y, top, bot) => { c.save(); c.font = '300px Anton'; c.translate(Wt / 2, y); c.rotate(-.03); c.scale(L.sc, L.sc); const txt = L.txt;
      c.textAlign = 'center'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 36; c.shadowOffsetY = 16;
      c.strokeStyle = INK; c.lineWidth = 100 / L.sc; c.strokeText(txt, 0, 0); c.shadowColor = 'transparent';
      for (let d = 12; d > 0; d -= 2) { c.fillStyle = '#1a1a1f'; c.fillText(txt, d * .4, d) }
      const tg = c.createLinearGradient(0, -240, 0, 0); tg.addColorStop(0, top); tg.addColorStop(1, bot); c.fillStyle = tg; c.fillText(txt, 0, 0);
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 6; c.strokeText(txt, 0, 0); c.restore() };
    const L1 = fit('MINHA MÃE', 1900), L2 = fit('SABIA!', 1450), y1 = 150 + L1.asc, y2 = y1 + L1.des + 100 + L2.asc;
    line(L1, y1, '#ffffff', '#dfe6f2'); line(L2, y2, '#fff24a', '#ffb81c');

    const o = document.createElement('canvas'); o.width = 1080; o.height = 1920; const ox2 = o.getContext('2d'); ox2.imageSmoothingQuality = 'high'; ox2.drawImage(cv, 0, 0, 1080, 1920);
    return [o.toDataURL('image/png'), o.toDataURL('image/jpeg', .92)];
  });
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  fs.writeFileSync(D + '/out/zombie-ep3-pt_short_thumb.png', Buffer.from(url[0].split(',')[1], 'base64'));
  fs.writeFileSync(D + '/docs/thumbnail_ep3_short.jpg', Buffer.from(url[1].split(',')[1], 'base64'));
  await b.close(); console.log('ok');
})();
