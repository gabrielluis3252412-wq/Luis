// Capa do Episodio 3 "NAO ESTAMOS SOZINHOS..." (versao melhorada da capa da mae com a criatura, tools/thumb2.js).
// Os mesmos personagens do motor: o Ethan igual ao da animacao, grande a esquerda, com medo; a mae (Margaret) maior, de
// frente, chorando, com medo e urgencia, olhando para o filho; e a criatura do GWT de frente (drawCreatureFB, sem mudar a
// anatomia), curvada logo atras dela, com o corpo na sombra, a silhueta recortada por luz fria e os olhos com brilho.
// Fundo: a rua estreita do episodio mais desfocada e escura (menos detalhe), luz laranja atras da criatura, luz azul da lua
// e nevoa entre a criatura e a mae (profundidade). Texto em duas linhas: NAO ESTAMOS (branco) e SOZINHOS... (amarelo).
// A mae e a criatura sao posicionadas pelo rosto: um desenho de teste mede onde ficam os olhos e o desenho final encaixa.
// NODE_PATH=$(npm root -g) node tools/thumb_mae.js
//   -> out/zombie-ep3-pt_thumb_mae.png (1280x720, episodio) e out/zombie-ep3-pt_short_thumb_mae.png (1080x1920, Short e
//      trailer); copias em docs/thumbnail_ep3_mae.jpg e docs/thumbnail_ep3_short_mae.jpg
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const D = path.resolve(__dirname, '..');
// medidas no tamanho de trabalho (o dobro da saida): mom.face e beast.eyes sao onde ficam os olhos
const LAYOUTS = {
  long: { W: 2560, H: 1440, out: [1280, 720], plate: { s: 1.25, vx: 1500, vy: 700 },
    ethan: { x: 540, face: 560, s: 6.6 },
    mom: { face: [1590, 630], s: 5.1 }, beast: { eyes: [2000, 410], s: 5.9, tilt: 14, rot: -.1 },
    glow: [1700, 700], moon: [2300, 60],
    text: { lines: [[['NÃO ESTAMOS', 0]], [['SOZINHOS...', 1]]], size: [190, 300], at: [[460, 1092], [460, 1404]], align: ['left', 'left'], max: [1e9, 2140] } },   // comeca no peito do Ethan (cobre o braco dobrado) e para antes do selo de duracao
  short: { W: 2160, H: 3840, out: [1080, 1920], plate: { s: 3.25, vx: 1250, vy: 1950 },
    ethan: { x: 660, face: 2930, s: 10.5 },
    mom: { face: [1500, 1930], s: 7.0 }, beast: { eyes: [1500, 1170], s: 7.2, tilt: -12, rot: 0 },
    glow: [1560, 1500], moon: [1900, 200],
    text: { lines: [[['NÃO ESTAMOS', 0]], [['SOZINHOS...', 1]]], size: [290, 330], at: [[1080, 520], [1080, 860]], align: ['center', 'center'], max: [1980, 1980] } },
};
(async () => {
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  pg.on('pageerror', e => console.log('ERR', e.message)); pg.on('console', m => { if (!/Failed to load/.test(m.text())) console.log(m.text()) });
  await pg.goto('file://' + D + '/story.html?h=1440'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const res = {};
  for (const [name, L] of Object.entries(LAYOUTS)) res[name] = await pg.evaluate(async ([name, L]) => {
    await document.fonts.load('200px Anton');
    const Wt = L.W, Ht = L.H, cv = document.createElement('canvas'); cv.width = Wt; cv.height = Ht; const c = cv.getContext('2d');
    const img = await new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'plates/nr_wide_A.jpg' });
    const layer = () => { const k = document.createElement('canvas'); k.width = Wt; k.height = Ht; return [k, k.getContext('2d')] };
    const glowOf = (src, col, blur, a = 1) => { const [k, x] = layer(); x.filter = `blur(${blur}px)`; x.drawImage(src, 0, 0); x.filter = 'none'; x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht); c.save(); c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore() };
    const glow = (x, y, r, col, a) => { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, col.replace('A', a)); s.addColorStop(1, col.replace('A', 0)); c.fillStyle = s; c.fillRect(x - r, y - r, 2 * r, 2 * r) };
    // borda iluminada da silhueta do lado de onde vem a luz (dx, dy aponta para a luz), so por dentro do desenho
    const rimOf = (src, dx, dy, col, blur) => {
      const [k, x] = layer(); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'destination-out'; x.drawImage(src, -dx, -dy);
      x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, Wt, Ht);
      const [k2, x2] = layer(); x2.filter = `blur(${blur}px)`; x2.drawImage(k, 0, 0); x2.filter = 'none'; x2.globalCompositeOperation = 'destination-in'; x2.drawImage(src, 0, 0);
      return k2;
    };
    const U = Wt / 2560;   // escala dos detalhes em relacao a capa horizontal

    // ---------------- ganchos no motor (so nesta pagina): rosto da mae e olhos da criatura
    let FACE = null, EYES = null, MOMFX = false;
    if (!window.__thumbMae) {
      window.__thumbMae = 1;
      const fe0 = faceExtra;
      faceExtra = function (cx, ch, C, p, hx, ey, eyeD, t) {
        fe0(cx, ch, C, p, hx, ey, eyeD, t);
        if (ch != 'margaret' || !window.__momHook) return;
        window.__momHook(cx, p, hx, ey, eyeD);
      };
      const ce0 = crEye;
      crEye = function (cx, x, y, rx, ...a) { if (window.__eyeHook) window.__eyeHook(cx, x, y, rx); return ce0(cx, x, y, rx, ...a) };
    }
    window.__eyeHook = (cx, x, y, rx) => { if (!EYES) return; const m = cx.getTransform(), q = m.transformPoint(new DOMPoint(x, y)); EYES.push([q.x, q.y, rx * Math.hypot(m.a, m.b)]) };
    window.__momHook = (cx, p, hx, ey, eyeD) => {
      const m = cx.getTransform(), q = m.transformPoint(new DOMPoint(hx, ey)); FACE = [q.x, q.y, Math.hypot(m.a, m.b)];
      if (!MOMFX) return;
      cx.save(); cx.lineCap = 'round'; cx.lineJoin = 'round';
      // olhos marejados: linha de agua embaixo e brilho na pupila
      for (const s of [-1, 1]) {
        const x = hx + s * eyeD, px = x + p.look[0] * 4, py = ey + p.look[1] * 4;
        cx.strokeStyle = 'rgba(110,185,255,.95)'; cx.lineWidth = 2.4; cx.beginPath(); cx.ellipse(x, ey, 8.6, 10.4, 0, .18 * Math.PI, .82 * Math.PI); cx.stroke();
        cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(px + 1.5, py - 1.7, 1.5, 0, 7); cx.fill();
        cx.strokeStyle = 'rgba(255,255,255,.6)'; cx.lineWidth = 1.8; cx.beginPath(); cx.arc(x, ey, 10, -2.35, -1.75); cx.stroke();   // reflexo na lente
      }
      // boca de choro, aberta e tremida (medo e urgencia), por cima da linha da boca do motor
      const mx = hx * 1.05, my = -208;
      cx.fillStyle = '#6d1f2c'; cx.strokeStyle = INK; cx.lineWidth = 4;
      cx.beginPath(); cx.moveTo(mx - 14, my + 7); cx.quadraticCurveTo(mx - 9, my - 7, mx, my - 6); cx.quadraticCurveTo(mx + 9, my - 7, mx + 14, my + 7);
      cx.quadraticCurveTo(mx, my + 13, mx - 14, my + 7); cx.closePath(); cx.fill(); cx.stroke();
      cx.save(); cx.clip(); cx.fillStyle = '#ff8193'; cx.beginPath(); cx.ellipse(mx, my + 10, 8, 4, 0, 0, 7); cx.fill();
      cx.fillStyle = '#fff'; cx.fillRect(mx - 9, my - 8, 18, 3.4); cx.restore();   // dentes de cima
      // lagrimas grandes e brilhantes escorrendo pelas bochechas
      for (const s of [-1, 1]) {
        const x0 = hx + s * (eyeD + 3), y0 = ey + 11, x1 = x0 + s * 4, y1 = ey + 40;
        cx.fillStyle = 'rgba(140,205,255,.97)'; cx.strokeStyle = 'rgba(30,60,110,.85)'; cx.lineWidth = 1.5;
        cx.beginPath(); cx.moveTo(x0 - 2.6, y0); cx.quadraticCurveTo(x0 - 2.4 + s * 2, (y0 + y1) / 2, x1 - 1.8, y1); cx.lineTo(x1 + 1.8, y1); cx.quadraticCurveTo(x0 + 2.4 + s * 2, (y0 + y1) / 2, x0 + 2.6, y0); cx.closePath(); cx.fill(); cx.stroke();
        const dx = x1 + s * 1, dy = y1 + 7;   // gota na ponta
        cx.beginPath(); cx.moveTo(dx, dy - 10); cx.quadraticCurveTo(dx + 5.4, dy - 2, dx + 5, dy + 1.5); cx.arc(dx, dy + 1.5, 5, 0, Math.PI); cx.quadraticCurveTo(dx - 5.4, dy - 2, dx, dy - 10); cx.closePath(); cx.fill(); cx.stroke();
        cx.fillStyle = 'rgba(255,255,255,.9)'; cx.beginPath(); cx.ellipse(dx - 1.6, dy - .5, 1.3, 2, -.3, 0, 7); cx.fill();
        cx.strokeStyle = 'rgba(255,255,255,.75)'; cx.lineWidth = 1.2; cx.beginPath(); cx.moveTo(x0 - .8, y0 + 3); cx.quadraticCurveTo(x0 - .6 + s * 1.6, (y0 + y1) / 2, x1 - .6, y1 - 3); cx.stroke();
      }
      cx.restore();
    };
    EX.momFear = { br: [-12, 2], mo: 'none', big: 1 };   // sobrancelhas de tristeza e medo, olhos arregalados (a boca vem do gancho)

    const momPose = () => Object.assign(P0(), POSE.phone(), { ex: 'momFear', hold: 'recorder', look: [-.55, .1], turn: .04, tears: 0, blink: 0 });
    const crP = () => crPose({ crouch: .3, tiltH: L.beast.tilt, look: [-.15, .7], eyeGlow: 1, jaw: 0 });   // boca reta: fria, sem emocao
    // desenho de teste: onde ficam os olhos em relacao a origem (pes)
    const probe = (fn) => { const [k, x] = layer(); x.translate(Wt / 2, Ht / 2); fn(x); return k };
    MOMFX = false; FACE = null; probe(x => { x.scale(-L.mom.s, L.mom.s); drawChar(x, 'margaret', momPose(), 0, { noShadow: 1 }) });
    const momOff = [FACE[0] - Wt / 2, FACE[1] - Ht / 2], momK = FACE[2];
    EYES = []; probe(x => { x.rotate(L.beast.rot); x.scale(-L.beast.s, L.beast.s); drawCreatureFB(x, crP(), 0, false) });
    const bm = [(EYES[0][0] + EYES[1][0]) / 2 - Wt / 2, (EYES[0][1] + EYES[1][1]) / 2 - Ht / 2]; EYES = null;

    // ---------------- fundo: a rua estreita do episodio, mais desfocada e escura (menos detalhe, mais profundidade)
    const pw = 2400 * L.plate.s, ph = 1350 * L.plate.s;
    const ox = L.plate.vx - 1200 / 2400 * pw, oy = L.plate.vy - 750 / 1350 * ph;
    c.filter = `blur(${6 * U}px)`; c.drawImage(img, ox, oy, pw, ph); c.filter = 'none';
    c.globalCompositeOperation = 'multiply'; c.fillStyle = '#66719c'; c.fillRect(0, 0, Wt, Ht); c.globalCompositeOperation = 'source-over';
    let g = c.createLinearGradient(0, 0, 0, Ht); g.addColorStop(0, 'rgba(10,14,40,.78)'); g.addColorStop(.55, 'rgba(40,30,62,.25)'); g.addColorStop(1, 'rgba(8,8,20,.55)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);
    c.globalCompositeOperation = 'screen';
    const [gx, gy] = L.glow, [mx0, my0] = L.moon;
    glow(gx, gy, 1000 * U, 'rgba(255,115,30,A)', .5); glow(gx, gy + 60 * U, 480 * U, 'rgba(255,175,80,A)', .42);   // luz laranja atras da criatura
    glow(mx0, my0, 1100 * U, 'rgba(90,130,235,A)', .42);   // lua
    c.globalCompositeOperation = 'source-over';
    // nevoa baixa
    g = c.createLinearGradient(0, Ht * .55, 0, Ht); g.addColorStop(0, 'rgba(140,120,150,0)'); g.addColorStop(1, 'rgba(90,75,100,.35)'); c.fillStyle = g; c.fillRect(0, Ht * .55, Wt, Ht * .45);

    // ---------------- a criatura de frente, curvada atras da mae: corpo na sombra, rosto iluminado, borda fria
    const ET = L.beast.eyes, BS = L.beast.s;
    const [bk, bx] = layer(); bx.translate(ET[0] - bm[0], ET[1] - bm[1]); bx.rotate(L.beast.rot); bx.scale(-BS, BS);   // rot: a criatura se inclina para a mae
    EYES = []; drawCreatureFB(bx, crP(), 0, false); const beastEyes = EYES; EYES = null;
    { const id = bx.getImageData(0, 0, Wt, Ht), a = id.data; for (let i = 3; i < a.length; i += 4) if (a[i] < 90) a[i] = 0; bx.putImageData(id, 0, 0) }   // tira a sombra de chao do motor (ficaria com borda de luz)
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalCompositeOperation = 'source-atop';
    { const y0 = ET[1] + 26 * BS, y1 = ET[1] + 240 * BS; g = bx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(14,16,40,0)'); g.addColorStop(.22, 'rgba(14,16,40,.55)'); g.addColorStop(1, 'rgba(8,8,22,.84)'); bx.fillStyle = g; bx.fillRect(0, 0, Wt, Ht);
      g = bx.createRadialGradient(ET[0], ET[1] - 10 * BS, 0, ET[0], ET[1], 90 * BS); g.addColorStop(0, 'rgba(225,235,255,.24)'); g.addColorStop(1, 'rgba(225,235,255,0)'); bx.fillStyle = g; bx.fillRect(0, 0, Wt, Ht);
      g = bx.createLinearGradient(0, 0, Wt, 0); g.addColorStop(0, 'rgba(40,60,140,.12)'); g.addColorStop(1, 'rgba(40,60,140,.18)'); bx.fillStyle = g; bx.fillRect(0, 0, Wt, Ht) }
    bx.globalCompositeOperation = 'screen';
    bx.drawImage(rimOf(bk, 9 * U, -12 * U, 'rgba(170,205,255,.85)', 3 * U), 0, 0);   // luz da lua por cima, a direita
    bx.drawImage(rimOf(bk, -8 * U, 6 * U, 'rgba(255,140,60,.55)', 3 * U), 0, 0);    // luz laranja de baixo, a esquerda
    bx.globalCompositeOperation = 'source-over';
    glowOf(bk, 'rgba(255,150,70,1)', 46 * U, .55); glowOf(bk, 'rgba(150,185,255,1)', 14 * U, .6);   // silhueta recortada contra o fundo
    c.drawImage(bk, 0, 0);
    // nevoa entre a criatura e a mae (a criatura fica mais longe)
    { const [fx, fy] = L.mom.face; g = c.createRadialGradient(fx, fy + 420 * U * L.mom.s / 4.8, 0, fx, fy + 420 * U * L.mom.s / 4.8, 900 * U * L.mom.s / 4.8); g.addColorStop(0, 'rgba(120,110,150,.32)'); g.addColorStop(1, 'rgba(120,110,150,0)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht) }

    // ---------------- a mae: de frente, chorando, com medo, olhando para o Ethan
    const MF = L.mom.face, MS = L.mom.s;
    const [mk, mxx] = layer(); mxx.translate(MF[0] - momOff[0], MF[1] - momOff[1]); mxx.scale(-MS, MS);
    MOMFX = true; drawChar(mxx, 'margaret', momPose(), 0, { noShadow: 1 }); MOMFX = false;
    mxx.setTransform(1, 0, 0, 1, 0, 0); mxx.globalCompositeOperation = 'source-atop';
    { g = mxx.createLinearGradient(0, MF[1] + 60 * MS, 0, MF[1] + 260 * MS); g.addColorStop(0, 'rgba(14,16,40,0)'); g.addColorStop(1, 'rgba(14,16,40,.45)'); mxx.fillStyle = g; mxx.fillRect(0, 0, Wt, Ht);   // corpo mais escuro, rosto em destaque
      g = mxx.createLinearGradient(MF[0] - 70 * MS, 0, MF[0] + 70 * MS, 0); g.addColorStop(0, 'rgba(40,55,110,.16)'); g.addColorStop(.5, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(255,140,60,.12)'); mxx.fillStyle = g; mxx.fillRect(0, 0, Wt, Ht) }
    mxx.globalCompositeOperation = 'screen'; mxx.drawImage(rimOf(mk, 7 * U, -4 * U, 'rgba(255,160,80,.75)', 2.5 * U), 0, 0); mxx.globalCompositeOperation = 'source-over';
    glowOf(mk, 'rgba(6,6,18,1)', 36 * U, .8); glowOf(mk, 'rgba(6,6,18,1)', 12 * U, .7);   // sombra que separa a mae da criatura
    glowOf(mk, 'rgba(255,150,60,1)', 10 * U, .9);
    c.drawImage(mk, 0, 0);

    // poeira e brasas no ar (poucas)
    for (let i = 0; i < 34; i++) { const x = hsh(i + 200) * Wt, y = Ht * (.12 + hsh(i + 400) * .6), r = (2 + hsh(i + 7) * 3.5) * U; c.fillStyle = hsh(i + 11) > .45 ? `rgba(255,${150 + hsh(i) * 80 | 0},60,${.3 + hsh(i + 3) * .45})` : `rgba(220,230,255,${.22 + hsh(i + 3) * .3})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
    g = c.createRadialGradient(Wt * .5, Ht * .42, Math.min(Wt, Ht) * .3, Wt * .5, Ht * .5, Math.max(Wt, Ht) * .72); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.66)'); c.fillStyle = g; c.fillRect(0, 0, Wt, Ht);

    // ---------------- Ethan em primeiro plano: o MESMO boneco e a mesma luz das capas anteriores
    const [ek, e] = layer(), ES = L.ethan.s, EXX = L.ethan.x, EY = L.ethan.face + 232 * ES;
    e.translate(EXX, EY); e.scale(ES, ES);
    drawChar(e, 'ethan', Object.assign(P0(), POSE.scared(), { ex: 'scared', look: [1, .05], turn: .22, pack: 1, maskNeck: 1, blink: 0 }), 0, { noShadow: 1 });
    e.setTransform(1, 0, 0, 1, 0, 0); e.globalCompositeOperation = 'source-atop';
    { const t = e.createLinearGradient(EXX - 420 * U, 0, EXX + 440 * U, 0); t.addColorStop(0, 'rgba(40,50,95,.18)'); t.addColorStop(.6, 'rgba(0,0,0,0)'); t.addColorStop(1, 'rgba(255,150,60,.16)'); e.fillStyle = t; e.fillRect(0, 0, Wt, Ht) }
    e.globalCompositeOperation = 'source-over';
    glowOf(ek, 'rgba(255,140,40,1)', 36 * U, 1); glowOf(ek, 'rgba(255,200,90,1)', 8 * U, 1); c.drawImage(ek, 0, 0);

    // ---------------- texto: NAO ESTAMOS (branco) / SOZINHOS... (amarelo)
    const T = L.text, info = [];
    T.lines.forEach((parts, li) => {
      const S = T.size[li]; c.save(); c.font = `${S}px Anton`; c.textBaseline = 'alphabetic';
      const ws = parts.map(p => c.measureText(p[0]).width), tot = ws.reduce((a, b) => a + b, 0), sc = Math.min(1, T.max[li] / tot);
      const [ax, ay] = T.at[li], al = T.align[li]; c.translate(ax, ay); c.rotate(-.02); c.scale(sc, sc);
      let x0 = al == 'left' ? 0 : al == 'right' ? -tot : -tot / 2;
      info.push({ li, w: Math.round(tot * sc), cap: Math.round(c.measureText('E').actualBoundingBoxAscent * sc), sc: +sc.toFixed(3) });
      parts.forEach(([txt, hi], j) => {
        const [top, bot] = hi ? ['#fff35a', '#ffb51a'] : ['#ffffff', '#dde4f0'];
        c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.75)'; c.shadowBlur = S * .1; c.shadowOffsetY = S * .045;
        c.strokeStyle = INK; c.lineWidth = S * .19; c.strokeText(txt, x0, 0); c.shadowColor = 'transparent';
        for (let d = S * .03; d > 0; d -= S * .01) { c.fillStyle = '#17171c'; c.fillText(txt, x0 + d * .4, d) }   // relevo discreto
        const tg = c.createLinearGradient(0, -S * .75, 0, 0); tg.addColorStop(0, top); tg.addColorStop(1, bot); c.fillStyle = tg; c.fillText(txt, x0, 0);
        c.strokeStyle = 'rgba(0,0,0,.5)'; c.lineWidth = S * .018; c.strokeText(txt, x0, 0); x0 += ws[j];
      });
      c.restore();
    });
    console.log(name, 'texto', JSON.stringify(info), 'mae', JSON.stringify([Math.round(momOff[0]), Math.round(momOff[1]), +momK.toFixed(2)]), 'olhos', JSON.stringify(beastEyes.map(q => q.map(Math.round))));
    const o = document.createElement('canvas'); o.width = L.out[0]; o.height = L.out[1]; const ox2 = o.getContext('2d'); ox2.imageSmoothingQuality = 'high'; ox2.drawImage(cv, 0, 0, L.out[0], L.out[1]);
    return [o.toDataURL('image/png'), o.toDataURL('image/jpeg', .93)];
  }, [name, L]);
  fs.mkdirSync(D + '/out', { recursive: true }); fs.mkdirSync(D + '/docs', { recursive: true });
  const put = (f, u) => fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
  put(D + '/out/zombie-ep3-pt_thumb_mae.png', res.long[0]); put(D + '/docs/thumbnail_ep3_mae.jpg', res.long[1]);
  put(D + '/out/zombie-ep3-pt_short_thumb_mae.png', res.short[0]); put(D + '/docs/thumbnail_ep3_short_mae.jpg', res.short[1]);
  await b.close(); console.log('ok');
})();
