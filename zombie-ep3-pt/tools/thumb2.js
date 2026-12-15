// Capas novas do Episodio 3 ("MINHA MAE ME DISSE ALGO..." na versao mae, "ELES ESCONDEM ALGO!" na versao grupo). O Ethan da animacao (o mesmo boneco do motor) grande a esquerda, com
// medo e desconfiado, e do outro lado:
//   mae (padrao): a mae do Ethan (Margaret) com o gravador, preocupada, e a criatura do GWT enorme logo atras dela, saindo
//     da nevoa com a cabeca por cima do ombro dela;
//   grupo: quatro sobreviventes do episodio (Marcos com a lanterna, Clara, o senhor do abrigo escondendo uma pasta nas
//     costas e o rapaz de capuz) olhando para ele, e a criatura no telhado, observando.
// Fundo: a rua estreita do episodio a noite, luz laranja atras dos personagens e azul da lua, nevoa e poeira. Sem setas.
// NODE_PATH=$(npm root -g) node tools/thumb2.js [mae|grupo]
//   mae   -> out/zombie-ep3-pt_thumb3.png (1280x720, episodio) e out/zombie-ep3-pt_short_thumb3.png (1080x1920, Short e
//            trailer); copias em docs/thumbnail_ep3_v3*.jpg
//   grupo -> out/zombie-ep3-pt_thumb2.png e out/zombie-ep3-pt_short_thumb2.png; copias em docs/thumbnail_ep3_v2*.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
const CAST = process.argv[2] == 'grupo' ? 'grupo' : 'mae', VER = CAST == 'grupo' ? 2 : 3;
const TEXT = CAST == 'grupo' ? {
  long: { lines: [[['ELES ESCONDEM ', 0], ['ALGO!', 1]]], size: 250, y: [1372], max: 2420, cx: 1300 },
  short: { lines: [[['ELES ESCONDEM', 0]], [['ALGO!', 1]]], size: 330, y: [620, 1010], max: 1960, cx: 1080, big: [1, 1.35] },
} : {
  long: { lines: [[['MINHA MÃE ME DISSE ', 0], ['ALGO...', 1]]], size: 250, y: [1345], max: 2300, cx: 1225 },   // termina antes do selo de duracao do YouTube (canto de baixo a direita)
  short: { lines: [[['MINHA MÃE ME DISSE', 0]], [['ALGO...', 1]]], size: 330, y: [600, 1000], max: 1980, cx: 1080, big: [1, 1.35] },
};
const LAYOUTS = CAST == 'grupo' ? {
  long: { W: 2560, H: 1440, out: [1280, 720], plate: { s: 1.25, vx: 1500, vy: 700 },
    ethan: { x: 540, face: 560, s: 6.6 },
    people: { y: 1275, s: 2.15, xs: [1130, 1405, 1680, 1950] },
    roof: { x: 2085, y: 560 }, creature: { x: 2310, s: 1.75 },
    glow: [1500, 930], text: TEXT.long },
  short: { W: 2160, H: 3840, out: [1080, 1920], plate: { s: 3.25, vx: 1250, vy: 1950 },
    ethan: { x: 660, face: 2930, s: 10.5 },
    people: { y: 2600, s: 3.0, xs: [640, 1080, 1520, 1950] },
    roof: { x: 1240, y: 1760, base: 2640 }, creature: { x: 1720, s: 2.6 },
    glow: [1300, 2350], text: TEXT.short },
} : {
  long: { W: 2560, H: 1440, out: [1280, 720], plate: { s: 1.25, vx: 1500, vy: 700 },
    ethan: { x: 540, face: 560, s: 6.6 },
    mom: { x: 1560, y: 1900, s: 4.4 }, beast: { x: 1500, y: 1600, s: 5.6, front: 1 },
    glow: [1450, 900], text: TEXT.long },
  short: { W: 2160, H: 3840, out: [1080, 1920], plate: { s: 3.25, vx: 1250, vy: 1950 },
    ethan: { x: 660, face: 2930, s: 10.5 },
    mom: { x: 1600, y: 3700, s: 6.2 }, beast: { x: 1520, y: 2960, s: 7.0, front: 1 },
    glow: [1400, 2300], text: TEXT.short },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => console.log(m.text()));
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const res = {};
  for (const [name, L] of Object.entries(LAYOUTS)) res[name] = await pg.evaluate(async L => {
    await document.fonts.load('200px Anton');
    const Wt = L.W, Ht = L.H, cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const c = cv.getContext('2d');
    const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'plates/nr_wide_A.jpg' });
    const layer = () => { const k = document.createElement('canvas'); k.width = Wt; k.height = Ht; return [k, k.getContext('2d')] };
    const glowOf = (src, col, blur, a = 1) => { const [k, x] = layer(); x.filter = `blur(${blur}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht); c.save(); c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore() };
    const glow = (x, y, r, col, a) => { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col.replace('A', a)); s.addColorStop(1, col.replace('A', 0)); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) };
    const U = Wt / 2560;   // escala dos detalhes (pinceladas, brilhos) em relacao a capa horizontal

    // ---------------- fundo: a rua estreita do episodio, levemente desfocada (profundidade de campo)
    const pw = 2400 * L.plate.s, ph = 1350 * L.plate.s;   // cenario em pixels do quadro 2400x1350 -> pixels da capa
    const ox = L.plate.vx - 1200 / 2400 * pw, oy = L.plate.vy - 750 / 1350 * ph;   // ponto de fuga do cenario (1200, 750)
    c.filter = `blur(${3 * U}px)`; c.drawImage(img, ox, oy, pw, ph); c.filter = 'none';
    // noite: azul profundo em cima, nevoa, brilho laranja atras do grupo (fogueira/poste) e luz fria da lua
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#7f8bb8'; c.fillRect(0, 0, Wt, Ht); c.globalCompositeOperation = 'source-over';
    let g = c.createLinearGradient(0, 0, 0, Ht * .7); g.addColorStop(0, 'rgba(14,20,52,.72)'); g.addColorStop(.6, 'rgba(60,40,80,.18)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);
    for (let i = 0; i < 12; i++) { const x = hsh(i) * Wt, y = hsh(i + 5) * Ht * .45, r = (160 + hsh(i + 9) * 260) * U; const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, 'rgba(12,12,26,.4)'); s.addColorStop(1, 'rgba(12,12,26,0)'); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) }
    c.globalCompositeOperation = 'screen';
    const [gx, gy] = L.glow;
    glow(gx, gy, 950 * U, 'rgba(255,120,30,A)', .55); glow(gx - 20 * U, gy - 30 * U, 400 * U, 'rgba(255,190,90,A)', .5); glow(gx + 700 * U, gy - 60 * U, 420 * U, 'rgba(255,110,40,A)', .22);
    glow(Wt * .72, Ht * .08, 900 * U, 'rgba(110,140,230,A)', .3);
    c.globalCompositeOperation = 'source-over';
    // nevoa baixa (camadas que separam o grupo do fundo)
    g = c.createLinearGradient(0, gy - 420 * U, 0, gy + 200 * U); g.addColorStop(0, 'rgba(150,120,140,0)'); g.addColorStop(.6, 'rgba(150,110,120,.28)'); g.addColorStop(1, 'rgba(60,40,60,.38)'); c.fillStyle = g; c.fillRect(0, gy - 420 * U, Wt, Ht);

    if (L.people) {
      // ---------------- predio mais perto: a quina do telhado contra o ceu, com a criatura em cima (bem maior que no Ep. 2)
      const RX = L.roof.x, RY = L.roof.y, RB = L.roof.base || Ht;   // RB: onde o predio some na nevoa da rua (capa vertical: o grupo fica na frente dele)
      const [bk, bc] = layer();
      bc.fillStyle = '#1a1c29'; bc.beginPath(); bc.moveTo(RX, Ht); bc.lineTo(RX, RY + 26 * U); bc.lineTo(RX + 12 * U, RY); bc.lineTo(Wt, RY - 30 * U); bc.lineTo(Wt, Ht); bc.closePath(); bc.fill();
      g = bc.createLinearGradient(RX, 0, Wt, 0); g.addColorStop(0, 'rgba(255,140,60,.2)'); g.addColorStop(.3, 'rgba(0,0,0,0)'); bc.fillStyle = g; bc.fill();
      bc.fillStyle = '#2a2d3e'; bc.beginPath(); bc.moveTo(RX - 10 * U, RY + 30 * U); bc.lineTo(RX + 2 * U, RY - 4 * U); bc.lineTo(Wt, RY - 36 * U); bc.lineTo(Wt, RY - 4 * U); bc.lineTo(RX + 6 * U, RY + 30 * U); bc.closePath(); bc.fill();
      bc.strokeStyle = 'rgba(255,170,90,.7)'; bc.lineWidth = 4 * U; bc.beginPath(); bc.moveTo(RX - 8 * U, RY + 30 * U); bc.lineTo(RX + 2 * U, RY - 4 * U); bc.lineTo(Wt, RY - 36 * U); bc.stroke();
      for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) { const x = RX + (110 + j * 230) * U, y = RY + (150 + i * 230) * U; if (x + 120 * U > Wt || y + 150 * U > RB - 60 * U) continue; bc.fillStyle = i == 1 && j == 0 ? 'rgba(255,190,110,.5)' : 'rgba(10,12,20,.8)'; bc.fillRect(x, y, 120 * U, 150 * U) }
      if (RB < Ht) { bc.globalCompositeOperation = 'destination-out'; g = bc.createLinearGradient(0, RB - 200 * U, 0, RB + 260 * U); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); bc.fillStyle = g; bc.fillRect(0, RB - 200 * U, Wt, Ht) }
      c.drawImage(bk, 0, 0);
      if (RB < Ht) { g = c.createLinearGradient(0, RB - 260 * U, 0, RB + 200 * U); g.addColorStop(0, 'rgba(150,110,120,0)'); g.addColorStop(.6, 'rgba(140,105,115,.32)'); g.addColorStop(1, 'rgba(140,105,115,0)'); c.fillStyle = g; c.fillRect(0, RB - 260 * U, Wt, 460 * U) }
      { const [k, x] = layer(), CX = L.creature.x, CRS = L.creature.s;
        x.translate(CX, RY - 14 * U); x.rotate(-.05); x.scale(-CRS, CRS);
        drawCreature(x, crPose({ crouch: .4, neck: .85, face: .8, tiltH: 14, look: [0, .7], eyeGlow: 1, still: 1, noAutoBlink: 1 }), 0, { noShadow: 1 });
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
        const tg = x.createLinearGradient(0, RY - 420 * U, 0, RY); tg.addColorStop(0, 'rgba(70,85,140,.1)'); tg.addColorStop(1, 'rgba(30,30,60,.42)'); x.fillStyle = tg; x.fillRect(0, 0, Wt, Ht);
        glowOf(k, 'rgba(150,185,255,1)', 26 * U, .7); glowOf(k, 'rgba(200,220,255,1)', 5 * U, .8); c.drawImage(k, 0, 0);
      }
      // ---------------- os sobreviventes: serios, olhando de lado para o Ethan; o senhor esconde uma pasta nas costas
      const PY = L.people.y, PS = L.people.s, xs = L.people.xs;
      const people = [
        ['oldman', xs[3], PY - 24 * U, PS * .95, { ex: 'stern', look: [-1, .1], turn: .15, b: { to: [-30, -40] }, holdB: 'folder', f: { to: [18, -30] } }],
        ['shteen', xs[2], PY - 12 * U, PS * .98, { ex: 'suspicious', look: [-1, .1], turn: .08, lean: 5, f: { to: [-6, -62] }, b: { to: [10, -58] } }],
        ['marcos', xs[0], PY + 14 * U, PS * 1.06, { ex: 'stern', look: [-1, 0], turn: .2, hold: 'flashlight', f: { to: [26, -58] }, b: { to: [-24, -36] } }],
        ['clara', xs[1], PY, PS, { ex: 'suspicious', look: [-1, 0], turn: .1, f: { to: [-4, -70] }, b: { to: [8, -66] } }],
      ];
      for (const [ch, x0, y0, s, o] of people) {
        const [k, x] = layer(); x.translate(x0, y0); x.scale(-s, s); drawChar(x, ch, Object.assign(P0(), o), 0, { noShadow: 1 });
        glowOf(k, 'rgba(255,150,60,1)', 9 * U, .95);                              // contraluz quente
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
        const t = x.createLinearGradient(x0 - 160 * U, 0, x0 + 160 * U, 0); t.addColorStop(0, 'rgba(40,50,95,.36)'); t.addColorStop(1, 'rgba(255,140,60,.16)'); x.fillStyle = t; x.fillRect(0, 0, Wt, Ht);
        c.fillStyle = 'rgba(0,0,0,.38)'; c.beginPath(); c.ellipse(x0, y0 + 2 * U, 70 * s, 12 * s, 0, 0, 7); c.fill();
        c.drawImage(k, 0, 0);
      }
    } else {
      // ---------------- a mae do Ethan com o gravador, preocupada; a criatura enorme logo atras dela, saindo da nevoa
      const B = L.beast, M = L.mom;
      { const [k, x] = layer();
        if (B.front) { x.translate(B.x, B.y); x.scale(B.s, B.s); drawCreatureFB(x, crPose({ crouch: .3, tiltH: -8, look: [-.3, .5], eyeGlow: 1 }), 0, false) }   // de frente: curvada atras da mae (capa vertical)
        else { x.translate(B.x, B.y); x.scale(-B.s, B.s); drawCreature(x, crPose({ crouch: .45, neck: .9, face: .85, tiltH: 10, look: [0, .6], eyeGlow: 1, still: 1, noAutoBlink: 1 }), 0, { noShadow: 1 }) }
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
        const tg = x.createLinearGradient(0, B.y - 640 * U, 0, B.y); tg.addColorStop(0, 'rgba(70,85,140,.12)'); tg.addColorStop(1, 'rgba(30,30,60,.55)'); x.fillStyle = tg; x.fillRect(0, 0, Wt, Ht);
        glowOf(k, 'rgba(150,185,255,1)', 30 * U, .75); glowOf(k, 'rgba(200,220,255,1)', 5 * U, .8); c.drawImage(k, 0, 0);
      }
      g = c.createLinearGradient(0, B.y - 200 * U, 0, B.y + 40 * U); g.addColorStop(0, 'rgba(150,110,120,0)'); g.addColorStop(1, 'rgba(130,100,110,.45)'); c.fillStyle = g; c.fillRect(0, B.y - 200 * U, Wt, Ht);
      { const [k, x] = layer(); x.translate(M.x, M.y); x.scale(-M.s, M.s);
        drawChar(x, 'margaret', Object.assign(P0(), POSE.phone(), { ex: 'worried', hold: 'recorder', look: [-.7, .05], turn: .12, tears: .35, blink: 0 }), 0, { noShadow: 1 });
        glowOf(k, 'rgba(8,8,20,1)', 40 * U, .85); glowOf(k, 'rgba(8,8,20,1)', 14 * U, .6);   // sombra que separa a mae do peito claro da criatura
        glowOf(k, 'rgba(255,150,60,1)', 12 * U, 1);
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-atop';
        const t = x.createLinearGradient(M.x - 260 * U, 0, M.x + 260 * U, 0); t.addColorStop(0, 'rgba(40,50,95,.28)'); t.addColorStop(1, 'rgba(255,140,60,.14)'); x.fillStyle = t; x.fillRect(0, 0, Wt, Ht);
        c.drawImage(k, 0, 0);
      }
    }
    // poeira e brasas no ar
    for (let i = 0; i < 60; i++) { const x = hsh(i + 200) * Wt, y = Ht * (.18 + hsh(i + 400) * .62), r = (2 + hsh(i + 7) * 4) * U; c.fillStyle = hsh(i + 11) > .4 ? `rgba(255,${150 + hsh(i) * 80 | 0},60,${.3 + hsh(i + 3) * .5})` : `rgba(220,230,255,${.25 + hsh(i + 3) * .35})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
    g = c.createRadialGradient(Wt * .55, Ht * .45, Math.min(Wt, Ht) * .35, Wt * .55, Ht * .5, Math.max(Wt, Ht) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);

    // ---------------- Ethan em primeiro plano: o MESMO boneco da animacao, grande, com medo e desconfiado, olhando o grupo
    const [ek, e] = layer(), ES = L.ethan.s, EX = L.ethan.x, EY = L.ethan.face + 232 * ES;
    e.translate(EX, EY); e.scale(ES, ES);
    drawChar(e, 'ethan', Object.assign(P0(), POSE.scared(), { ex: 'scared', look: [1, .05], turn: .22, pack: 1, maskNeck: 1, blink: 0 }), 0, { noShadow: 1 });
    e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop';
    { const t = e.createLinearGradient(EX - 420 * U, 0, EX + 440 * U, 0); t.addColorStop(0, 'rgba(40,50,95,.18)'); t.addColorStop(.6, 'rgba(0,0,0,0)'); t.addColorStop(1, 'rgba(255,150,60,.16)'); e.fillStyle = t; e.fillRect(0, 0, Wt, Ht) }
    e.globalCompositeOperation = 'source-over';
    glowOf(ek, 'rgba(255,140,40,1)', 36 * U, 1); glowOf(ek, 'rgba(255,200,90,1)', 8 * U, 1); c.drawImage(ek, 0, 0);

    // ---------------- texto: ELES ESCONDEM ALGO! (ALGO! em amarelo)
    const T = L.text;
    T.lines.forEach((parts, li) => {
      const k = (T.big || [])[li] || 1; c.save(); c.font = `${T.size * k}px Anton`; c.textBaseline = 'alphabetic';
      const ws = parts.map(p => c.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0), sc = Math.min(1, T.max / tot);
      c.translate(T.cx, T.y[li]); c.rotate(-.025); c.scale(sc, sc); let x0 = -tot / 2;
      parts.forEach(([txt, hi], j) => {
        const [top, bot] = hi ? ['#fff24a', '#ffb81c'] : ['#ffffff', '#dfe6f2'];
        c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.8)'; c.shadowBlur = 30 * k; c.shadowOffsetY = 14 * k;
        c.strokeStyle = INK; c.lineWidth = 46 * k; c.strokeText(txt, x0, 0); c.shadowColor = 'transparent';
        for (let d = 10; d > 0; d -= 2) { c.fillStyle = '#1a1a1f'; c.fillText(txt, x0 + d * .4 * k, d * k) }   // relevo
        const tg = c.createLinearGradient(0, -200 * k, 0, 0); tg.addColorStop(0, top); tg.addColorStop(1, bot); c.fillStyle = tg; c.fillText(txt, x0, 0);
        c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 5 * k; c.strokeText(txt, x0, 0); x0 += ws[j];
      });
      c.restore();
    });
    const o = document.createElement('canvas'); o.width = L.out[0]; o.height = L.out[1]; const ox2 = o.getContext('2d'); ox2.imageSmoothingQuality = 'high'; ox2.drawImage(cv, 0, 0, L.out[0], L.out[1]);
    return [o.toDataURL('image/png'), o.toDataURL('image/jpeg', .93)];
  }, L);
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  const put = (f, u) => fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
  put(D + `/out/zombie-ep3-pt_thumb${VER}.png`, res.long[0]); put(D + `/docs/thumbnail_ep3_v${VER}.jpg`, res.long[1]);
  put(D + `/out/zombie-ep3-pt_short_thumb${VER}.png`, res.short[0]); put(D + `/docs/thumbnail_ep3_short_v${VER}.jpg`, res.short[1]);
  await b.close(); console.log('ok');
})();
