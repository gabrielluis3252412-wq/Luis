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

    // ---------------- Ethan em primeiro plano (o mesmo personagem: rosto branco redondo, cabelo castanho, camisa azul)
    const [ek, e] = layer(); const R = 330, cx = 560, cy = 560, LWt = 15;
    e.lineJoin = 'round'; e.lineCap = 'round'; e.strokeStyle = INK;
    // corpo: camisa azul com botoes, alcas da mochila e a mascara pendurada no pescoco
    e.fillStyle = '#2f6fd6'; e.lineWidth = LWt; e.beginPath(); e.moveTo(cx - 1.15 * R, Ht + 20); e.bezierCurveTo(cx - 1.1 * R, cy + 1.05 * R, cx - .7 * R, cy + .86 * R, cx, cy + .84 * R); e.bezierCurveTo(cx + .7 * R, cy + .86 * R, cx + 1.1 * R, cy + 1.05 * R, cx + 1.15 * R, Ht + 20); e.closePath(); e.fill();
    let sg = e.createLinearGradient(cx - 1.1 * R, 0, cx + 1.1 * R, 0); sg.addColorStop(0, 'rgba(0,0,0,.35)'); sg.addColorStop(.6, 'rgba(255,255,255,.06)'); sg.addColorStop(1, 'rgba(255,150,60,.25)'); e.fillStyle = sg; e.fill(); e.stroke();
    e.strokeStyle = 'rgba(0,0,0,.3)'; e.lineWidth = 8; e.beginPath(); e.moveTo(cx + 10, cy + .95 * R); e.lineTo(cx + 10, Ht); e.stroke();
    e.fillStyle = '#fff'; for (let i = 0; i < 2; i++) { e.beginPath(); e.arc(cx + 34, cy + 1.12 * R + i * 86, 10, 0, 7); e.fill() }
    e.strokeStyle = INK; e.lineWidth = LWt; for (const s of [-1, 1]) { e.fillStyle = '#3d4a2c'; e.beginPath(); e.moveTo(cx + s * .55 * R, cy + .9 * R); e.lineTo(cx + s * .8 * R, cy + .92 * R); e.lineTo(cx + s * .92 * R, Ht + 20); e.lineTo(cx + s * .64 * R, Ht + 20); e.closePath(); e.fill(); e.stroke() }
    e.fillStyle = '#cfe3ee'; e.beginPath(); e.moveTo(cx - .5 * R, cy + .78 * R); e.quadraticCurveTo(cx, cy + 1.08 * R, cx + .5 * R, cy + .78 * R); e.lineTo(cx + .42 * R, cy + .98 * R); e.quadraticCurveTo(cx, cy + 1.22 * R, cx - .42 * R, cy + .98 * R); e.closePath(); e.fill(); e.lineWidth = 11; e.stroke();
    e.strokeStyle = 'rgba(90,120,140,.6)'; e.lineWidth = 5; for (const dy of [.9, 1.0]) { e.beginPath(); e.moveTo(cx - .4 * R, cy + dy * R); e.quadraticCurveTo(cx, cy + (dy + .2) * R, cx + .4 * R, cy + dy * R); e.stroke() }
    // orelhas
    e.strokeStyle = INK; e.lineWidth = LWt; e.fillStyle = '#f3ece1'; for (const s of [-1, 1]) { e.beginPath(); e.ellipse(cx + s * .98 * R, cy + .08 * R, .15 * R, .2 * R, 0, 0, 7); e.fill(); e.stroke() }
    // cabeca
    const head = () => { e.beginPath(); e.ellipse(cx, cy, R * 1.0, R * .96, 0, 0, 7) };
    head(); e.fillStyle = '#f6f1e7'; e.fill();
    e.save(); head(); e.clip();
    let hg = e.createRadialGradient(cx + .25 * R, cy - .3 * R, R * .2, cx, cy, R * 1.1); hg.addColorStop(0, 'rgba(255,255,255,.35)'); hg.addColorStop(1, 'rgba(120,100,110,.28)'); e.fillStyle = hg; e.fillRect(cx - R, cy - R, 2 * R, 2 * R);
    e.filter = 'blur(40px)'; e.fillStyle = 'rgba(110,105,140,.3)'; e.beginPath(); e.ellipse(cx - .75 * R, cy + .15 * R, .62 * R, 1.1 * R, .1, 0, 7); e.fill(); e.filter = 'none';          // sombra do lado esquerdo
    e.strokeStyle = 'rgba(255,160,70,.75)'; e.lineWidth = 26; e.filter = 'blur(6px)'; e.beginPath(); e.arc(cx, cy, R * .98, -1.2, .9); e.stroke(); e.filter = 'none';   // luz do fogo na borda direita
    e.restore(); head(); e.strokeStyle = INK; e.lineWidth = LWt; e.stroke();
    // cabelo castanho com franja varrida para o lado (as mechas pontudas do personagem)
    const hair = [[-1.02, .02], [-1.12, -.42], [-.95, -.86], [-.55, -1.16], [0, -1.26], [.5, -1.16], [.9, -.9], [1.12, -.52], [1.14, -.14], [1.0, -.1], [.86, -.36], [.74, -.26], [.56, -.5], [.32, -.36], [.1, -.56], [-.16, -.44], [-.4, -.6], [-.62, -.48], [-.82, -.56], [-.9, -.24]];
    e.beginPath(); hair.forEach(([x, y], i) => { const X = cx + x * R, Y = cy + y * R; i ? e.lineTo(X, Y) : e.moveTo(X, Y) }); e.closePath();
    e.fillStyle = '#6e3d20'; e.fill();
    e.save(); e.clip(); e.fillStyle = '#4a2612'; e.beginPath(); e.ellipse(cx - .7 * R, cy - .5 * R, .5 * R, .7 * R, .4, 0, 7); e.fill();
    e.strokeStyle = '#9a5a32'; e.lineWidth = 16; for (const [a, b2] of [[[-.5, -.95], [-.1, -.6]], [[0, -1.02], [.35, -.62]], [[.45, -.95], [.78, -.6]]]) { e.beginPath(); e.moveTo(cx + a[0] * R, cy + a[1] * R); e.quadraticCurveTo(cx + (a[0] + b2[0]) / 2 * R + 20, cy + (a[1] + b2[1]) / 2 * R - 10, cx + b2[0] * R, cy + b2[1] * R); e.stroke() }
    e.restore(); e.strokeStyle = INK; e.lineWidth = LWt; e.stroke();
    // sobrancelhas: uma erguida (medo), a outra franzida (desconfianca)
    e.lineWidth = 20; e.beginPath(); e.moveTo(cx - .64 * R, cy - .14 * R); e.quadraticCurveTo(cx - .44 * R, cy - .4 * R, cx - .14 * R, cy - .3 * R); e.stroke();
    e.beginPath(); e.moveTo(cx + .1 * R, cy - .12 * R); e.quadraticCurveTo(cx + .34 * R, cy - .2 * R, cx + .6 * R, cy - .3 * R); e.stroke();
    // olhos grandes, as pupilas olhando de lado para o grupo
    const eye = (x, y, rx, ry, px) => { e.fillStyle = '#fff'; e.lineWidth = 13; e.beginPath(); e.ellipse(x, y, rx, ry, 0, 0, 7); e.fill(); e.stroke();
      e.save(); e.beginPath(); e.ellipse(x, y, rx, ry, 0, 0, 7); e.clip(); e.fillStyle = 'rgba(150,160,190,.25)'; e.fillRect(x - rx, y - ry, 2 * rx, ry * .5); e.restore();
      e.fillStyle = INK; e.beginPath(); e.arc(x + px * rx, y + .05 * ry, .3 * rx, 0, 7); e.fill(); e.fillStyle = '#fff'; e.beginPath(); e.arc(x + px * rx + .1 * rx, y - .08 * ry, .09 * rx, 0, 7); e.fill() };
    eye(cx - .36 * R, cy + .06 * R, .25 * R, .29 * R, .45); eye(cx + .34 * R, cy + .1 * R, .23 * R, .2 * R, .5);
    e.strokeStyle = 'rgba(60,50,70,.45)'; e.lineWidth = 6; for (const [x, w] of [[-.36, .2], [.34, .18]]) { e.beginPath(); e.moveTo(cx + (x - w) * R, cy + .42 * R); e.quadraticCurveTo(cx + x * R, cy + .48 * R, cx + (x + w) * R, cy + .4 * R); e.stroke() }
    // boca tensa, aberta, mostrando os dentes
    e.strokeStyle = INK; e.lineWidth = 14; const my = cy + .6 * R;
    const mouth = () => { e.beginPath(); e.moveTo(cx - .34 * R, my + .1 * R); e.quadraticCurveTo(cx - .02 * R, my - .1 * R, cx + .3 * R, my + .06 * R); e.quadraticCurveTo(cx + .36 * R, my + .2 * R, cx + .24 * R, my + .23 * R);
      e.quadraticCurveTo(cx, my + .16 * R, cx - .26 * R, my + .26 * R); e.quadraticCurveTo(cx - .38 * R, my + .22 * R, cx - .34 * R, my + .1 * R); e.closePath() };
    mouth(); e.fillStyle = '#fbfaf6'; e.fill(); e.save(); mouth(); e.clip();
    e.fillStyle = '#3a1212'; e.beginPath(); e.moveTo(cx - .4 * R, my + .12 * R); e.quadraticCurveTo(cx, my + .04 * R, cx + .4 * R, my + .1 * R); e.lineTo(cx + .4 * R, my + .15 * R); e.quadraticCurveTo(cx, my + .1 * R, cx - .4 * R, my + .18 * R); e.closePath(); e.fill();
    e.strokeStyle = 'rgba(20,20,24,.7)'; e.lineWidth = 6; for (const x of [-.2, -.08, .04, .16]) { e.beginPath(); e.moveTo(cx + x * R, my - .1 * R); e.lineTo(cx + x * R, my + .3 * R); e.stroke() }
    e.restore(); mouth(); e.strokeStyle = INK; e.lineWidth = 14; e.stroke();
    // gotas de suor
    for (const [x, y, s] of [[.86, -.3, 1], [.74, .02, .7]]) { const X = cx + x * R, Y = cy + y * R, r = 22 * s; e.fillStyle = '#8fd0ff'; e.lineWidth = 7; e.beginPath(); e.moveTo(X, Y - 2.4 * r); e.quadraticCurveTo(X + r * 1.1, Y - .4 * r, X, Y + r); e.quadraticCurveTo(X - r * 1.1, Y - .4 * r, X, Y - 2.4 * r); e.closePath(); e.fill(); e.stroke(); e.fillStyle = '#fff'; e.beginPath(); e.arc(X - .3 * r, Y - .1 * r, .25 * r, 0, 7); e.fill() }
    // brilho laranja em volta do Ethan (separa do fundo) e o Ethan por cima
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
