// Thumbnail do Episodio 3: "MINHA MAE SABIA!" -- o Ethan grande em primeiro plano, chorando com o gravador da mae na mao,
// e as tres criaturas do GWT no telhado do predio em frente ao hospital, com os olhos brilhando. O fundo e o proprio quadro
// do episodio (bloco 108, cenario hp_roof, as tres ja de pe). Usa o motor do episodio (personagens e criatura).
// NODE_PATH=$(npm root -g) node tools/thumb.js  ->  out/zombie-ep3-pt_thumb.png (1280x720) e docs/thumbnail_ep3.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..'), RAW = process.argv[2] == 'raw', ZB = +(process.argv[3] || 2.0), DXB = +(process.argv[4] || -330), DYB = +(process.argv[5] || 150);
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log(m.text()));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const url = await pg.evaluate(async ([RAW, ZB, DXB, DYB]) => {
    await document.fonts.load('200px Anton');
    const Wt = 2560, Ht = 1440, cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const c = cv.getContext('2d');
    const layer = () => { const k = document.createElement('canvas'); k.width = Wt; k.height = Ht; return [k, k.getContext('2d')] };
    const glowOf = (src, col, blur, a = 1) => { const [k, x] = layer(); x.filter = `blur(${blur}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht); c.save(); c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore() };
    const glow = (x, y, r, col, a) => { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col.replace('A', a)); s.addColorStop(1, col.replace('A', 0)); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) };

    // ---------------- fundo: o quadro do episodio com as tres criaturas no telhado (deslocado para a direita)
    // plano 109 (do pe do hospital, olhando o telhado do predio em frente), com a camera um pouco mais aberta e parada
    { const T = 291.9, B = shotAt(T); CLK = tinv(T); INGAP = null;
      drawShot({ ...B, nocap: 1, handheld: 0, shake: null, cam: () => camOn('hp_exit', 24.0, -8.4, 12, ZB, DXB, DYB), over: (lt, T) => { exitOver('hp_exit')(lt, T); roofEyes('hp_exit', T, 1.2) }, screen: hpScr(.9) }, T - B.t0, T, B.t1 - B.t0) }
    const BS = 1.0, BX = 0, BY = 0, cp = proj('hp_exit', 24.0, -8.03, 12.0), cc = camOn('hp_exit', 24.0, -8.4, 12, ZB, DXB, DYB), kz = Wt / 2400 * cc[2],
      ccx = clamp(cc[0], 1200 / cc[2] + 12, 2400 - 1200 / cc[2] - 12), ccy = clamp(cc[1], 675 / cc[2] + 8, 1350 - 675 / cc[2] - 8), CRX = (cp[0] - ccx) * kz + Wt / 2, CRY = (cp[1] - ccy) * kz + Ht / 2;
    console.log('creature', CRX | 0, CRY | 0, 'cam', ccx.toFixed(1), ccy.toFixed(1), kz.toFixed(4));
    if (RAW) { c.drawImage(CV, 0, 0, Wt, Ht); return [cv.toDataURL('image/jpeg', .9)] }
    c.drawImage(CV, 0, 0, CV.width, CV.height, BX - (BS - 1) * Wt / 2, BY, Wt * BS, Ht * BS);
    if (BX > 0) { c.drawImage(CV, 0, 0, 40, CV.height, 0, BY, BX - (BS - 1) * Wt / 2 + 2, Ht * BS) }
    // noite mais fria e contrastada; luz da lua atras do telhado; olhos brilhando
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#9aa6d0'; c.fillRect(0, 0, Wt, Ht); c.globalCompositeOperation = 'source-over';
    let g = c.createLinearGradient(0, 0, 0, Ht); g.addColorStop(0, 'rgba(10,14,40,.35)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);
    c.globalCompositeOperation = 'screen'; glow(CRX - 120, CRY - 330, 900, 'rgba(110,140,230,A)', .32);
    // olhos das tres criaturas brilhando (cabecas no quadro: esquerda, meio, direita)
    for (const [px, py] of [[951.8, 298.0], [1251.8, 274.5], [1351.2, 297.0]]) { const x = (px - ccx) * kz + Wt / 2, y = (py - ccy) * kz + Ht / 2; glow(x, y, 70, 'rgba(150,220,255,A)', .55); glow(x, y, 22, 'rgba(235,250,255,A)', .95) }
    c.globalCompositeOperation = 'source-over';
    g = c.createRadialGradient(Wt * .6, Ht * .42, Ht * .3, Wt * .55, Ht * .5, Wt * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);

    // ---------------- Ethan em primeiro plano: o MESMO boneco da animacao, chorando, com o gravador da mae na mao
    const [ek, e] = layer(), ES = 6.4, EX = 560, EY = 600 + 232 * ES;
    e.translate(EX, EY); e.scale(ES, ES);
    drawChar(e, 'ethan', Object.assign(P0(), POSE.phone(), { ex: 'scared', hold: 'recorder', tears: .9, look: [1, -.25], turn: .22, pack: 1, blink: 0 }), .3, { noShadow: 1 });
    e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop';
    { const t = e.createLinearGradient(EX - 420, 0, EX + 420, 0); t.addColorStop(0, 'rgba(30,40,90,.22)'); t.addColorStop(.6, 'rgba(0,0,0,0)'); t.addColorStop(1, 'rgba(120,150,255,.12)'); e.fillStyle = t; e.fillRect(0, 0, Wt, Ht) }
    e.globalCompositeOperation = 'source-over';
    glowOf(ek, 'rgba(110,150,255,1)', 34, .9); glowOf(ek, 'rgba(190,210,255,1)', 7, .9); c.drawImage(ek, 0, 0);
    // luz verde do gravador no rosto
    c.globalCompositeOperation = 'screen'; glow(EX + 330, 900, 300, 'rgba(90,255,160,A)', .18); c.globalCompositeOperation = 'source-over';
    // ---------------- seta vermelha apontando as tres criaturas
    { const ax0 = 1140, ay0 = 70, ax1 = CRX - 330, ay1 = CRY - 120; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const arrow = (w, col) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax0, ay0); c.quadraticCurveTo(ax0 + 20, ay1 - 30, ax1 - 60, ay1); c.stroke();
        const a = Math.atan2(ay1 - (ay1 - 30), ax1 - 60 - (ax0 + 20)); c.save(); c.translate(ax1 - 30, ay1 + 2); c.rotate(a); c.beginPath(); c.moveTo(58, 0); c.lineTo(-20, -44 - (w - 26) / 2); c.lineTo(-20, 44 + (w - 26) / 2); c.closePath(); c.fill(); c.restore() };
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; arrow(46, INK); c.shadowBlur = 0; arrow(36, '#fff'); arrow(24, '#e8231c'); c.restore() }
    // ---------------- texto: MINHA MAE SABIA!
    c.save(); c.font = '250px Anton'; c.textBaseline = 'alphabetic';
    const t1 = 'MINHA MÃE ', t2 = 'SABIA!', w1 = c.measureText(t1).width, w2 = c.measureText(t2).width, sc = Math.min(1, 2400 / (w1 + w2));
    c.translate(Wt / 2 + 120, 1370); c.rotate(-.025); c.scale(sc, sc); const x0 = -(w1 + w2) / 2;
    for (const [txt, x, top, bot] of [[t1, x0, '#ffffff', '#dfe6f2'], [t2, x0 + w1, '#fff24a', '#ffb81c']]) {
      c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
      c.strokeStyle = INK; c.lineWidth = 46; c.strokeText(txt, x, 0); c.shadowColor = 'transparent';
      for (let d = 10; d > 0; d -= 2) { c.fillStyle = '#1a1a1f'; c.fillText(txt, x + d * .4, d) }
      const tg = c.createLinearGradient(0, -200, 0, 0); tg.addColorStop(0, top); tg.addColorStop(1, bot); c.fillStyle = tg; c.fillText(txt, x, 0);
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; c.strokeText(txt, x, 0);
    }
    c.restore();
    const o = document.createElement('canvas'); o.width = 1280; o.height = 720; const ox2 = o.getContext('2d'); ox2.imageSmoothingQuality = 'high'; ox2.drawImage(cv, 0, 0, 1280, 720);
    return [o.toDataURL('image/png'), o.toDataURL('image/jpeg', .93), cv.toDataURL('image/jpeg', .9)];
  }, [RAW, ZB, DXB, DYB]);
  fs.mkdirSync(D + '/out', { recursive: true });
  if (RAW) fs.writeFileSync(D + '/out/thumb_raw.jpg', Buffer.from(url[0].split(',')[1], 'base64'));
  else { fs.mkdirSync(D + '/docs', { recursive: true }); fs.writeFileSync(D + '/out/zombie-ep3-pt_thumb.png', Buffer.from(url[0].split(',')[1], 'base64'));
    fs.writeFileSync(D + '/docs/thumbnail_ep3.jpg', Buffer.from(url[1].split(',')[1], 'base64')) }
  await b.close(); console.log('ok');
})();
