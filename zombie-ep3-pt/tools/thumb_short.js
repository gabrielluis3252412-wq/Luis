// Capa vertical do Short do Episodio 2 (1080x1920): "NAO CONFIE NELES!" no alto, a criatura no telhado, os sobreviventes
// suspeitos e o Ethan da animacao grande no centro. Mesmos elementos da thumbnail do episodio (tools/thumb.js).
// NODE_PATH=$(npm root -g) node tools/thumb_short.js  ->  out/zombie-ep2-pt_short_thumb.png e docs/thumbnail_ep2_short.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + D + '/story.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const url = await pg.evaluate(async () => {
    await document.fonts.load('200px Anton');
    const Wt = 2160, Ht = 3840, cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const c = cv.getContext('2d');
    const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'plates/dsk_city_A.jpg' });
    const layer = () => { const k = document.createElement('canvas'); k.width = Wt; k.height = Ht; return [k, k.getContext('2d')] };
    const glowOf = (src, col, blur, a = 1) => { const [k, x] = layer(); x.filter = `blur(${blur}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht); c.save(); c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore() };
    const glow = (x, y, r, col, a) => { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col.replace('A', a)); s.addColorStop(1, col.replace('A', 0)); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) };

    // ---------------- fundo: o centro da cidade ao anoitecer, recortado na vertical (fundo desfocado)
    const ph = 4100, pw = ph * 2112 / 1188, ox = 1000 - 530 / 1056 * pw, oy = -60;
    c.filter = 'blur(6px)'; c.drawImage(img, ox, oy, pw, ph); c.filter = 'none';
    const P = (x, y) => [ox + x / 1056 * pw, oy + y / 594 * ph];
    let g = c.createLinearGradient(0, 0, 0, Ht * .7); g.addColorStop(0, 'rgba(18,24,58,.78)'); g.addColorStop(.6, 'rgba(70,40,80,.2)'); g.addColorStop(1, 'rgba(255,120,40,0)');
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8590b8'; c.fillRect(0, 0, Wt, Ht); c.globalCompositeOperation = 'source-over';
    c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);
    for (let i = 0; i < 12; i++) { const x = hsh(i) * Wt, y = 100 + hsh(i + 5) * 1600, r = 260 + hsh(i + 9) * 380; const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(14,14,26,.45)'); s.addColorStop(1, 'rgba(14,14,26,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) }
    c.globalCompositeOperation = 'screen';
    glow(1500, 2650, 1300, 'rgba(255,120,30,A)', .55); glow(1500, 2600, 560, 'rgba(255,190,90,A)', .55);
    for (const [x0, a0] of [[760, -.22], [1300, .2]]) { c.save(); c.translate(x0, 2500); c.rotate(a0); const bg = c.createLinearGradient(0, 0, 0, -2600); bg.addColorStop(0, 'rgba(200,225,255,.3)'); bg.addColorStop(1, 'rgba(200,225,255,0)'); c.fillStyle = bg; c.beginPath(); c.moveTo(-16, 0); c.lineTo(-200, -2600); c.lineTo(200, -2600); c.lineTo(16, 0); c.closePath(); c.fill(); c.restore() }
    const BL = [[350, 190, 385, 390], [400, 40, 455, 390], [460, 130, 520, 390], [485, 0, 560, 390], [565, 125, 610, 390], [610, 90, 635, 390], [635, 75, 690, 390]];
    for (let i = 0; i < 50; i++) { const B = BL[i % BL.length], [x, y] = P(lerp(B[0] + 4, B[2] - 4, hsh(i + 30)), lerp(B[1] + 8, B[3] - 30, hsh(i + 60))); glow(x, y, 26, hsh(i + 2) > .45 ? 'rgba(255,214,140,A)' : 'rgba(210,230,255,A)', .5); c.fillStyle = 'rgba(255,236,200,.85)'; c.fillRect(x - 7, y - 10, 14, 20) }
    c.globalCompositeOperation = 'source-over';
    g = c.createLinearGradient(0, 2300, 0, 3200); g.addColorStop(0, 'rgba(120,90,110,0)'); g.addColorStop(1, 'rgba(60,40,60,.5)'); c.fillStyle = g; c.fillRect(0, 2300, Wt, 1540);

    // ---------------- predio da direita com a criatura no telhado, logo abaixo do texto
    const RY = 1810, RX = 1380;
    c.fillStyle = '#1b1d2a'; c.beginPath(); c.moveTo(RX, Ht); c.lineTo(RX, RY + 36); c.lineTo(RX + 16, RY); c.lineTo(Wt, RY - 40); c.lineTo(Wt, Ht); c.closePath(); c.fill();
    g = c.createLinearGradient(RX, 0, Wt, 0); g.addColorStop(0, 'rgba(255,140,60,.22)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fill();
    c.fillStyle = '#2a2d3e'; c.beginPath(); c.moveTo(RX - 14, RY + 42); c.lineTo(RX + 2, RY - 6); c.lineTo(Wt, RY - 48); c.lineTo(Wt, RY - 6); c.lineTo(RX + 8, RY + 42); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,170,90,.7)'; c.lineWidth = 6; c.beginPath(); c.moveTo(RX - 12, RY + 42); c.lineTo(RX + 2, RY - 6); c.lineTo(Wt, RY - 48); c.stroke();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = RX + 170 + j * 320, y = RY + 200 + i * 330; if (i == 0 && j == 1) { c.save(); c.globalCompositeOperation = 'screen'; glow(x + 80, y + 105, 260, 'rgba(255,170,80,A)', .35); c.restore(); c.fillStyle = 'rgba(255,196,120,.7)' } else c.fillStyle = 'rgba(10,12,20,.8)'; c.fillRect(x, y, 160, 210) }
    const CRS = 1.3, CX = 1800;
    { const [k, x] = layer(); x.translate(CX, RY - 14); x.rotate(-.06); x.scale(-CRS, CRS); drawCreature(x, crPose({ crouch: .42, neck: .82, face: .75, tiltH: 16, look: [0, .7], eyeGlow: 1, still: 1, noAutoBlink: 1 }), 0, { noShadow: 1 });
      glowOf(k, 'rgba(160,190,255,1)', 9, .45);
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const tg = x.createLinearGradient(0, RY - 340, 0, RY); tg.addColorStop(0, 'rgba(60,70,110,.08)'); tg.addColorStop(1, 'rgba(40,40,70,.4)'); x.fillStyle = tg; x.fillRect(0, 0, Wt, Ht); c.drawImage(k, 0, 0) }

    // ---------------- os sobreviventes: serios, olhando para o Ethan
    const people = [
      ['surv4', 2010, 2900, 2.35, { ex: 'stern', look: [-1, .1], turn: .15, b: { to: [-30, -40] }, f: { to: [18, -30] } }],
      ['uni1', 1460, 2960, 2.6, { ex: 'stern', look: [-1, 0], turn: .2, hold: 'folder', f: { to: [16, -70] }, b: { to: [-24, -36] } }],
      ['surv1', 1745, 2930, 2.5, { ex: 'suspicious', look: [-1, 0], turn: .1, f: { to: [-6, -62] }, b: { to: [10, -58] } }],
    ];
    for (const [ch, x0, y0, s, o] of people) {
      const [k, x] = layer(); x.translate(x0, y0); x.scale(-s, s); drawChar(x, ch, Object.assign(P0(), o), 0, { noShadow: 1 });
      glowOf(k, 'rgba(255,150,60,1)', 14, .9);
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
      const t = x.createLinearGradient(x0 - 260, 0, x0 + 260, 0); t.addColorStop(0, 'rgba(40,50,95,.42)'); t.addColorStop(1, 'rgba(255,140,60,.18)'); x.fillStyle = t; x.fillRect(0, 0, Wt, Ht);
      c.drawImage(k, 0, 0);
    }
    for (let i = 0; i < 55; i++) { const x = hsh(i + 200) * Wt, y = 1100 + hsh(i + 400) * 2000, r = 3 + hsh(i + 7) * 6; c.fillStyle = `rgba(255,${150 + hsh(i) * 80 | 0},60,${.35 + hsh(i + 3) * .5})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
    g = c.createRadialGradient(Wt * .5, Ht * .5, Ht * .3, Wt * .5, Ht * .5, Ht * .7); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);

    // ---------------- Ethan: o mesmo boneco da animacao, bem grande, com medo, olhando de lado para o grupo
    const [ek, e] = layer(), ES = 11.5, EX = 720, EY = 2480 + 232 * ES;
    e.translate(EX, EY); e.scale(ES, ES);
    drawChar(e, 'ethan', Object.assign(P0(), POSE.defend(), { ex: 'scared', look: [1, .05], turn: .22, pack: 1, maskNeck: 1, blink: 0 }), 0, { noShadow: 1 });
    e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop';
    { const t = e.createLinearGradient(EX - 650, 0, EX + 700, 0); t.addColorStop(0, 'rgba(40,50,95,.16)'); t.addColorStop(.6, 'rgba(0,0,0,0)'); t.addColorStop(1, 'rgba(255,150,60,.16)'); e.fillStyle = t; e.fillRect(0, 0, Wt, Ht) }
    e.globalCompositeOperation = 'source-over';
    glowOf(ek, 'rgba(255,140,40,1)', 56, 1); glowOf(ek, 'rgba(255,200,90,1)', 12, 1); c.drawImage(ek, 0, 0);
    g = c.createLinearGradient(0, 3000, 0, Ht); g.addColorStop(0, 'rgba(8,8,16,0)'); g.addColorStop(1, 'rgba(8,8,16,.55)'); c.fillStyle = g; c.fillRect(0, 3000, Wt, Ht - 3000);

    // ---------------- seta vermelha apontando a criatura
    { const hx = CX - CRS * 222, hy = RY - 18 - CRS * 222, ax0 = 560, ay0 = 1780, ax1 = hx - 150, ay1 = hy + 40; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const arrow = (w, col) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax0, ay0); c.quadraticCurveTo((ax0 + ax1) / 2, ay1 - 160, ax1 - 40, ay1); c.stroke();
        c.save(); c.translate(ax1, ay1); c.rotate(Math.atan2(ay1 - (ay1 - 160), ax1 - (ax0 + ax1) / 2) * .5); c.beginPath(); c.moveTo(60, 0); c.lineTo(-40, -58 - (w - 34) / 2); c.lineTo(-40, 58 + (w - 34) / 2); c.closePath(); c.fill(); c.restore() };
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 20; arrow(62, INK); c.shadowBlur = 0; arrow(48, '#fff'); arrow(32, '#e8231c'); c.restore() }

    // ---------------- texto no alto, em duas linhas
    const fit = (txt, wmax) => { c.font = '300px Anton'; const m = c.measureText(txt), sc = wmax / m.width; return { txt, sc, asc: m.actualBoundingBoxAscent * sc, des: m.actualBoundingBoxDescent * sc } };
    const line = (L, y, top, bot) => { c.save(); c.font = '300px Anton'; c.translate(Wt / 2, y); c.rotate(-.03); c.scale(L.sc, L.sc); const txt = L.txt;
      c.textAlign = 'center'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 36; c.shadowOffsetY = 16;
      c.strokeStyle = INK; c.lineWidth = 100 / L.sc; c.strokeText(txt, 0, 0); c.shadowColor = 'transparent';
      for (let d = 12; d > 0; d -= 2) { c.fillStyle = '#1a1a1f'; c.fillText(txt, d * .4, d) }
      const tg = c.createLinearGradient(0, -240, 0, 0); tg.addColorStop(0, top); tg.addColorStop(1, bot); c.fillStyle = tg; c.fillText(txt, 0, 0);
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 6; c.strokeText(txt, 0, 0); c.restore() };
    const L1 = fit('NÃO CONFIE', 1920), L2 = fit('NELES!', 1500), y1 = 150 + L1.asc, y2 = y1 + L1.des + 100 + L2.asc;
    line(L1, y1, '#ffffff', '#dfe6f2'); line(L2, y2, '#fff24a', '#ffb81c');
    window.__TXT = [y1, y2, L2.des, L1.asc, L2.asc];

    const o = document.createElement('canvas'); o.width = 1080; o.height = 1920; const ox2 = o.getContext('2d'); ox2.imageSmoothingQuality = 'high'; ox2.drawImage(cv, 0, 0, 1080, 1920);
    return [o.toDataURL('image/png'), o.toDataURL('image/jpeg', .92)];
  });
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  fs.writeFileSync(D + '/out/zombie-ep2-pt_short_thumb.png', Buffer.from(url[0].split(',')[1], 'base64'));
  fs.writeFileSync(D + '/docs/thumbnail_ep2_short.jpg', Buffer.from(url[1].split(',')[1], 'base64'));
  await b.close(); console.log('ok');
})();
