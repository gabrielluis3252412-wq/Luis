// Thumbnail do Episodio 2: "NAO CONFIE NELES!" — Ethan grande em primeiro plano, sobreviventes suspeitos na rua ao
// anoitecer e a criatura do GWT observando de um telhado. Usa o motor do episodio (personagens e criatura) e o cenario
// dsk_city. NODE_PATH=$(npm root -g) node tools/thumb.js  ->  out/zombie-ep2-pt_thumb.png (1280x720) e docs/thumbnail_ep2.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log(m.text()));
  await pg.goto('file://' + D + '/story.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const url = await pg.evaluate(async () => {
    await document.fonts.load('200px Anton');
    const Wt = 2560, Ht = 1440, cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const c = cv.getContext('2d');
    const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'plates/dsk_city_A.jpg' });
    const layer = () => { const k = document.createElement('canvas'); k.width = Wt; k.height = Ht; return [k, k.getContext('2d')] };
    const glowOf = (src, col, blur, a = 1) => { const [k, x] = layer(); x.filter = `blur(${blur}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht); c.save(); c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore() };

    // ---------------- fundo: rua ao anoitecer com o centro ao fundo (profundidade de campo: fundo levemente desfocado)
    const S = 1.3, ox = -260, oy = -170, pw = Wt * S, ph = Ht * S;
    c.filter = 'blur(3px)'; c.drawImage(img, ox, oy, pw, ph); c.filter = 'none';
    const P = (x, y) => [ox + x / 1056 * pw, oy + y / 594 * ph];   // coordenadas da previa 1056x594 do cenario
    // ceu dramatico: azul profundo em cima, brilho laranja atras dos predios
    let g = c.createLinearGradient(0, 0, 0, Ht * .75); g.addColorStop(0, 'rgba(18,24,58,.7)'); g.addColorStop(.55, 'rgba(70,40,80,.2)'); g.addColorStop(1, 'rgba(255,120,40,.0)');
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#8590b8'; c.fillRect(0, 0, Wt, Ht); c.globalCompositeOperation = 'source-over';
    c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);
    // fumaca escura no ceu
    for (let i = 0; i < 14; i++) { const x = 300 + hsh(i) * 2200, y = 60 + hsh(i + 5) * 420, r = 160 + hsh(i + 9) * 260; const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(14,14,26,.45)'); s.addColorStop(1, 'rgba(14,14,26,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) }
    // incendio/brilho quente na base do centro (luz de fundo dos sobreviventes)
    c.globalCompositeOperation = 'screen';
    const glow = (x, y, r, col, a) => { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col.replace('A', a)); s.addColorStop(1, col.replace('A', 0)); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) };
    glow(1500, 960, 900, 'rgba(255,120,30,A)', .55); glow(1480, 930, 380, 'rgba(255,190,90,A)', .55); glow(2150, 880, 420, 'rgba(255,110,40,A)', .3);
    // holofotes do centro cortando o ceu (as luzes do fim do episodio)
    for (const [x0, a0] of [[1250, -.28], [1640, .22]]) { c.save(); c.translate(x0, 860); c.rotate(a0); const bg = c.createLinearGradient(0, 0, 0, -1100); bg.addColorStop(0, 'rgba(200,225,255,.32)'); bg.addColorStop(1, 'rgba(200,225,255,0)'); c.fillStyle = bg; c.beginPath(); c.moveTo(-10, 0); c.lineTo(-120, -1100); c.lineTo(120, -1100); c.lineTo(10, 0); c.closePath(); c.fill(); c.restore() }
    // janelas acesas nos predios do centro
    const BL = [[350, 190, 385, 390], [400, 40, 455, 390], [460, 130, 520, 390], [485, 0, 560, 390], [565, 125, 610, 390], [610, 90, 635, 390], [635, 75, 690, 390]];
    for (let i = 0; i < 46; i++) { const B = BL[i % BL.length], [x, y] = P(lerp(B[0] + 4, B[2] - 4, hsh(i + 30)), lerp(B[1] + 8, B[3] - 30, hsh(i + 60))); glow(x, y, 14, hsh(i + 2) > .45 ? 'rgba(255,214,140,A)' : 'rgba(210,230,255,A)', .5); c.fillStyle = 'rgba(255,236,200,.85)'; c.fillRect(x - 4, y - 6, 8, 11) }
    c.globalCompositeOperation = 'source-over';
    // nevoa baixa e vinheta
    g = c.createLinearGradient(0, 800, 0, 1200); g.addColorStop(0, 'rgba(120,90,110,0)'); g.addColorStop(1, 'rgba(60,40,60,.45)'); c.fillStyle = g; c.fillRect(0, 800, Wt, 640);

    // ---------------- predio mais perto a direita: a quina do telhado recortada contra o ceu, com a criatura em cima
    const RY = 360, RX = 1985;
    c.fillStyle = '#1b1d2a'; c.beginPath(); c.moveTo(RX, Ht); c.lineTo(RX, RY + 26); c.lineTo(RX + 12, RY); c.lineTo(Wt, RY - 30); c.lineTo(Wt, Ht); c.closePath(); c.fill();
    g = c.createLinearGradient(RX, 0, Wt, 0); g.addColorStop(0, 'rgba(255,140,60,.22)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fill();
    c.fillStyle = '#2a2d3e'; c.beginPath(); c.moveTo(RX - 10, RY + 30); c.lineTo(RX + 2, RY - 4); c.lineTo(Wt, RY - 36); c.lineTo(Wt, RY - 4); c.lineTo(RX + 6, RY + 30); c.closePath(); c.fill();   // parapeito
    c.strokeStyle = 'rgba(255,170,90,.7)'; c.lineWidth = 4; c.beginPath(); c.moveTo(RX - 8, RY + 30); c.lineTo(RX + 2, RY - 4); c.lineTo(Wt, RY - 36); c.stroke();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = RX + 110 + j * 230, y = RY + 150 + i * 230; c.fillStyle = i == 1 && j == 0 ? 'rgba(255,190,110,.55)' : 'rgba(10,12,20,.8)'; c.fillRect(x, y, 120, 150) }
    const CRS = .95;
    { const [k, x] = layer(); x.translate(2270, RY - 12); x.rotate(-.06); x.scale(-CRS, CRS); drawCreature(x, crPose({ crouch: .42, neck: .82, face: .75, tiltH: 16, look: [0, .7], eyeGlow: 1, still: 1, noAutoBlink: 1 }), 0, { noShadow: 1 });
      glowOf(k, 'rgba(160,190,255,1)', 6, .45);
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop'; const tg = x.createLinearGradient(0, RY - 260, 0, RY); tg.addColorStop(0, 'rgba(60,70,110,.08)'); tg.addColorStop(1, 'rgba(40,40,70,.4)'); x.fillStyle = tg; x.fillRect(0, 0, Wt, Ht); c.drawImage(k, 0, 0) }
    const rx = 2270, ry = RY;
    // ---------------- os sobreviventes: serios, olhando para o Ethan, um esconde o caderno nas costas
    const people = [
      ['surv4', 1830, 1050, 1.22, { ex: 'stern', look: [-1, .1], turn: .15, b: { to: [-30, -40] }, holdB: 'notebook', f: { to: [18, -30] } }],
      ['surv3', 1640, 1040, 1.2, { ex: 'suspicious', look: [-1, 0], turn: .1, lean: 7, f: { to: [-4, -70] }, b: { to: [8, -66] } }],
      ['uni1', 1230, 1086, 1.36, { ex: 'stern', look: [-1, 0], turn: .2, hold: 'folder', f: { to: [16, -70] }, b: { to: [-24, -36] } }],
      ['surv1', 1440, 1070, 1.3, { ex: 'suspicious', look: [-1, 0], turn: .1, f: { to: [-6, -62] }, b: { to: [10, -58] } }],
    ];
    for (const [ch, x0, y0, s, o] of people) {
      const [k, x] = layer(); x.translate(x0, y0); x.scale(-s, s); drawChar(x, ch, Object.assign(P0(), o), 0, { noShadow: 1 });
      glowOf(k, 'rgba(255,150,60,1)', 9, .9);                                 // contraluz quente do incendio
      x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
      const t = x.createLinearGradient(x0 - 150, 0, x0 + 150, 0); t.addColorStop(0, 'rgba(40,50,95,.42)'); t.addColorStop(1, 'rgba(255,140,60,.18)'); x.fillStyle = t; x.fillRect(0, 0, Wt, Ht);
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(x0, y0 + 2, 70 * s, 12 * s, 0, 0, 7); c.fill();
      c.drawImage(k, 0, 0);
    }
    // brasas no ar
    for (let i = 0; i < 40; i++) { const x = 700 + hsh(i + 200) * 1700, y = 300 + hsh(i + 400) * 900, r = 2 + hsh(i + 7) * 4; c.fillStyle = `rgba(255,${150 + hsh(i) * 80 | 0},60,${.35 + hsh(i + 3) * .5})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
    // vinheta
    g = c.createRadialGradient(Wt * .55, Ht * .45, Ht * .35, Wt * .55, Ht * .5, Wt * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.62)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);

    // ---------------- Ethan em primeiro plano: o MESMO boneco da animacao (drawChar do motor), so que bem grande
    // (mochila e mascara pendurada no pescoco, como no episodio 2), com medo e olhando de lado para o grupo
    const [ek, e] = layer(), ES = 6.6, EX = 540, EY = 560 + 232 * ES;
    e.translate(EX, EY); e.scale(ES, ES);
    drawChar(e, 'ethan', Object.assign(P0(), POSE.scared(), { ex: 'scared', look: [1, .05], turn: .22, pack: 1, maskNeck: 1, blink: 0 }), 0, { noShadow: 1 });
    e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop';
    { const t = e.createLinearGradient(EX - 400, 0, EX + 420, 0); t.addColorStop(0, 'rgba(40,50,95,.16)'); t.addColorStop(.6, 'rgba(0,0,0,0)'); t.addColorStop(1, 'rgba(255,150,60,.16)'); e.fillStyle = t; e.fillRect(0, 0, Wt, Ht) }
    e.globalCompositeOperation = 'source-over';
    glowOf(ek, 'rgba(255,140,40,1)', 36, 1); glowOf(ek, 'rgba(255,200,90,1)', 8, 1); c.drawImage(ek, 0, 0);

    // ---------------- seta vermelha apontando a criatura
    { const ax0 = 1700, ay0 = 70, ax1 = rx - 400, ay1 = ry - 190; c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
      const arrow = (w, col) => { c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(ax0, ay0); c.quadraticCurveTo(ax0 - 40, ay1 - 40, ax1 + 70, ay1 + 10); c.stroke();
        const a = Math.atan2(ay1 + 10 - (ay1 - 40), ax1 + 70 - (ax0 - 40)); c.save(); c.translate(ax1 + 40, ay1 + 12); c.rotate(a + Math.PI); c.beginPath(); c.moveTo(-58, 0); c.lineTo(20, -44 - (w - 26) / 2); c.lineTo(20, 44 + (w - 26) / 2); c.closePath(); c.fill(); c.restore() };
      c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 16; arrow(46, INK); c.shadowBlur = 0; arrow(36, '#fff'); arrow(24, '#e8231c'); c.restore() }

    // ---------------- texto: NAO CONFIE NELES!
    c.save(); c.font = '250px Anton'; c.textBaseline = 'alphabetic';
    const t1 = 'NÃO CONFIE ', t2 = 'NELES!', w1 = c.measureText(t1).width, w2 = c.measureText(t2).width, sc = Math.min(1, 2400 / (w1 + w2));
    c.translate(Wt / 2, 1370); c.rotate(-.025); c.scale(sc, sc); const x0 = -(w1 + w2) / 2;
    for (const [txt, x, top, bot] of [[t1, x0, '#ffffff', '#dfe6f2'], [t2, x0 + w1, '#fff24a', '#ffb81c']]) {
      c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30; c.shadowOffsetY = 14;
      c.strokeStyle = INK; c.lineWidth = 46; c.strokeText(txt, x, 0); c.shadowColor = 'transparent';
      for (let d = 10; d > 0; d -= 2) { c.fillStyle = '#1a1a1f'; c.fillText(txt, x + d * .4, d) }   // relevo
      const tg = c.createLinearGradient(0, -200, 0, 0); tg.addColorStop(0, top); tg.addColorStop(1, bot); c.fillStyle = tg; c.fillText(txt, x, 0);
      c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5; c.strokeText(txt, x, 0);
    }
    c.restore();
    // reduz para 1280x720 com boa qualidade
    const o = document.createElement('canvas'); o.width = 1280; o.height = 720; const ox2 = o.getContext('2d'); ox2.imageSmoothingQuality = 'high'; ox2.drawImage(cv, 0, 0, 1280, 720);
    return [o.toDataURL('image/png'), o.toDataURL('image/jpeg', .93)];
  });
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  fs.writeFileSync(D + '/out/zombie-ep2-pt_thumb.png', Buffer.from(url[0].split(',')[1], 'base64'));
  fs.writeFileSync(D + '/docs/thumbnail_ep2.jpg', Buffer.from(url[1].split(',')[1], 'base64'));
  await b.close(); console.log('ok');
})();
