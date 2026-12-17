// ===================== A REVOLTA DOS ANIMAIS: os animais e o prefeito (rig6.js) =====================
// Mesmo traco dos bonecos do supermercado: contorno preto grosso, cores chapadas com um degrade leve de volume.
// Unidades: as do boneco humano (285 = 1,75 m). Origem no chao, olhando para a direita (+x). Desenho igual em todas
// as cenas (pedido do usuario):
//   MARANHAO  gato laranja rajado, focinho e peito creme, olhos verdes (vermelhos so na revolta, p.red), coleira azul
//             com sininho. Modos: 'sit' (sentado), 'walk' (quatro patas), 'up' (em pe nas patas de tras, discursando),
//             'lie' (enrolado na cama), 'jump' (no ar).
//   JULIA     cobra verde com barriga amarelo-clara, manchas verde-escuras, cilios e um laco rosa na cabeca.
//             Modos: 'coil' (enrolada, cabeca erguida), 'slither' (rastejando), 'wrap' (enrolada num poste/braco do
//             sofa), 'path' (caminho dado em p.path, para sair do vaso, entrar no ralo...).
//   ELEFANTE  cinza-azulado, enorme (3,2 m), orelhas com o rosa por dentro, presas pequenas, tromba que se mexe.
//   ONCA      onca-pintada amarela com rosetas, olhos verde-amarelados estreitos. Modos: 'walk', 'crouch', 'leap', 'sit'.
//   PAPAGAIO  verde, testa e rosto amarelos, ombro vermelho, ponta das asas azul. Modos: 'perch', 'fly'.
// ANI(n, tipo, [x, y], pose, o): ator desenhado direto no cenario (escala pela distancia, sombra propria, boca pela voz).

// ---------------- utilitarios de desenho ----------------
function spath(c, pts, closed) {   // caminho suave (Catmull-Rom) pelos pontos
  const n = pts.length; if (n < 2) return;
  const P = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
  }
  if (closed) c.closePath();
}
function vol(c, y0, y1, k = .22) {   // volume: claro em cima, escuro embaixo (dentro do clip atual)
  const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,255,255,${k * .7})`); g.addColorStop(.42, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(0,0,0,${k})`);
  c.fillStyle = g; c.fillRect(-4000, y0 - 4, 8000, y1 - y0 + 8);
}
function aBlob(c, pts, fill, lw = 4.5, k = .22, inner) {   // forma fechada com volume e contorno; inner(c) desenha detalhes dentro
  c.beginPath(); spath(c, pts, true); c.fillStyle = fill; c.fill();
  c.save(); c.clip(); if (inner) inner(c);
  if (k) { let y0 = 1e9, y1 = -1e9; for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]) } vol(c, y0, y1, k) }
  c.restore();
  if (lw) { c.beginPath(); spath(c, pts, true); c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke() }
}
function aLimb(c, pts, w, col, lw = 4, cap = 'round') {   // membro: traco grosso com contorno
  c.lineCap = cap; c.lineJoin = 'round';
  c.beginPath(); spath(c, pts, false); c.strokeStyle = INK; c.lineWidth = w + lw * 2; c.stroke();
  c.beginPath(); spath(c, pts, false); c.strokeStyle = col; c.lineWidth = w; c.stroke();
}
function oval(c, x, y, rx, ry, fill, lw = 3.5, rot = 0) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, 7); if (fill) { c.fillStyle = fill; c.fill() } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke() } }
function stroke(c, pts, w = 3, col = INK) { c.beginPath(); spath(c, pts, false); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke() }
// fita de largura variavel (cobra, tromba, rabo): pts [[x,y]], wf(u 0..1) largura; desenhada em pedacos (o que vem depois
// fica por cima: as voltas de cima da cobra cobrem as de baixo). o.order = funcao que da a profundidade de cada pedaco.
function ribbon(c, pts, wf, col, o = {}) {
  const n = pts.length; if (n < 2) return;
  const L = [0]; for (let i = 1; i < n; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[n - 1] || 1, Lt = [], Rt = [], Wd = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1]; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const w = wf(L[i] / tot) / 2; Wd.push(w * 2); Lt.push([pts[i][0] + dy * w, pts[i][1] - dx * w]); Rt.push([pts[i][0] - dy * w, pts[i][1] + dx * w]);
  }
  const K = o.chunk || 5, ch = [];
  for (let a = 0; a < n - 1; a += K) ch.push([a, Math.min(n - 1, a + K)]);
  const order = o.order ? ch.map((r, i) => [o.order((r[0] + r[1]) / 2 / (n - 1), i), r]).sort((x, y) => x[0] - y[0]).map(x => x[1]) : ch;
  for (const [a, b] of order) {
    const a0 = Math.max(0, a - 1);
    c.beginPath(); for (let i = a0; i <= b; i++) i == a0 ? c.moveTo(...Lt[i]) : c.lineTo(...Lt[i]); for (let i = b; i >= a0; i--) c.lineTo(...Rt[i]); c.closePath();
    c.fillStyle = col; c.fill();
    if (o.detail) { c.save(); c.clip(); o.detail(c, a0, b, pts, Wd, L, tot); c.restore() }
    c.strokeStyle = INK; c.lineWidth = o.lw || 4; c.lineJoin = 'round'; c.lineCap = 'round';
    c.beginPath(); for (let i = a; i <= b; i++) i == a ? c.moveTo(...Lt[i]) : c.lineTo(...Lt[i]); c.stroke();
    c.beginPath(); for (let i = a; i <= b; i++) i == a ? c.moveTo(...Rt[i]) : c.lineTo(...Rt[i]); c.stroke();
  }
  if (o.capEnd) { const i = 0; c.beginPath(); c.moveTo(...Lt[i]); c.quadraticCurveTo(pts[0][0] - (pts[1][0] - pts[0][0]) * .8, pts[0][1] - (pts[1][1] - pts[0][1]) * .8, ...Rt[i]); c.fillStyle = col; c.fill(); c.strokeStyle = INK; c.lineWidth = o.lw || 4; c.stroke() }
  return { Lt, Rt, L, tot };
}
// olho de desenho: branco, iris, pupila, brilho; lid = palpebra de cima (0..1), ang = palpebra inclinada (raiva)
function cEye(c, x, y, rx, ry, o = {}) {
  if (lerp(clamp(o.lid || 0), 1, clamp(o.blink || 0)) > .9) {   // fechado: um arco (dormindo/piscando)
    c.save(); c.translate(x, y); c.strokeStyle = INK; c.lineWidth = 3.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-rx * 1.05, ry * .05); c.quadraticCurveTo(0, ry * .6, rx * 1.05, ry * .05); c.stroke(); c.restore(); return;
  }
  c.save(); c.translate(x, y);
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.fillStyle = '#fff'; c.fill();
  c.save(); c.clip();
  const lx = (o.look?.[0] || 0) * rx * .38, ly = (o.look?.[1] || 0) * ry * .3, ir = Math.min(rx, ry) * (o.ir ?? .78);
  c.fillStyle = o.iris || '#7bd35a'; c.beginPath(); c.arc(lx, ly, ir, 0, 7); c.fill();
  c.fillStyle = '#121216';
  if (o.slit) { c.beginPath(); c.ellipse(lx, ly, ir * (o.dil ? .55 : .26), ir * .9, 0, 0, 7); c.fill() } else { c.beginPath(); c.arc(lx, ly, ir * (o.dil ? .62 : .48), 0, 7); c.fill() }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(lx - ir * .35, ly - ir * .4, ir * .26, 0, 7); c.fill(); c.beginPath(); c.arc(lx + ir * .3, ly + ir * .3, ir * .11, 0, 7); c.fill();
  // palpebras (cor do pelo)
  const lid = clamp(o.lid || 0), bl = clamp(o.blink || 0), ang = o.ang || 0, low = clamp(o.low || 0);
  const top = lerp(lid, 1, bl);
  if (top > .01 || ang) {
    c.fillStyle = o.lidCol || '#f39a3d'; c.beginPath();
    const yy = -ry + top * ry * 2.02;
    c.moveTo(-rx - 2, -ry - 4); c.lineTo(rx + 2, -ry - 4); c.lineTo(rx + 2, yy + ang * ry * .9); c.lineTo(-rx - 2, yy - ang * ry * .9); c.closePath(); c.fill();
    c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-rx - 2, yy - ang * ry * .9); c.lineTo(rx + 2, yy + ang * ry * .9); c.stroke();
  }
  if (low > .01) { c.fillStyle = o.lidCol || '#f39a3d'; c.fillRect(-rx - 2, ry - low * ry * 2, rx * 2 + 4, ry * 2) }
  c.restore();
  c.beginPath(); c.ellipse(0, 0, rx, ry, 0, 0, 7); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke();
  c.restore();
}
function glowEye(c, x, y, r, a, col = '255,40,20') {   // brilho vermelho (revolta do Maranhao)
  if (a <= .01) return; c.save(); c.globalCompositeOperation = 'lighter';
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${.85 * a})`); g.addColorStop(.35, `rgba(${col},${.45 * a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
}
// sobrancelha de desenho (traco grosso): ang > 0 = ponta de dentro para baixo (bravo); up = sobe
function brow(c, x, y, w, ang, side, up = 0) { c.save(); c.translate(x, y - up); c.rotate(-ang * side * D2R); c.strokeStyle = INK; c.lineWidth = 4.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(-w / 2, 0); c.quadraticCurveTo(0, -3, w / 2, 0); c.stroke(); c.restore() }
// expressoes dos animais: lid (palpebra), ang (inclinacao), brow [angulo, subida], boca
const AEX = {
  neutral: { lid: .12, ang: 0, br: [0, 0], mo: 'w' }, happy: { lid: .1, ang: 0, br: [-8, 3], mo: 'smile' }, smile: { lid: .12, br: [-6, 2], mo: 'smile' },
  angry: { lid: .28, ang: .55, br: [26, -3], mo: 'frown' }, furious: { lid: .3, ang: .7, br: [32, -4], mo: 'teeth' }, smug: { lid: .5, ang: -.1, br: [10, 0], mo: 'smirk' },
  surprised: { lid: 0, br: [-12, 7], mo: 'o', dil: 1 }, shock: { lid: 0, br: [-14, 9], mo: 'O', dil: 1 }, tired: { lid: .62, ang: -.12, br: [-10, -2], mo: 'w' },
  sleep: { lid: 1, br: [-4, -2], mo: 'w' }, suspicious: { lid: .48, ang: .25, br: [18, -2], mo: 'frown' }, worried: { lid: .1, ang: -.2, br: [-18, 4], mo: 'wavy' },
  proud: { lid: .38, ang: -.05, br: [6, 1], mo: 'smile' }, scared: { lid: 0, br: [-18, 7], mo: 'O', dil: 1 }, sad: { lid: .3, ang: -.3, br: [-20, 3], mo: 'frown' },
  thinking: { lid: .35, ang: .1, br: [12, 2], mo: 'smirk' }, excited: { lid: 0, br: [-10, 6], mo: 'smile', dil: 1 }, dizzy: { lid: 0, br: [-10, 4], mo: 'wavy', dizzy: 1 },
};
const aex = ex => AEX[ex] || AEX.neutral;

// ================================================================ MARANHAO (gato)
const CAT = { fur: '#f39a3d', fur2: '#d97a2a', far: '#cf7428', stripe: '#b8561a', cream: '#fff2dc', cream2: '#efd9b8', pink: '#f7a3b5', nose: '#f2788f', eye: '#8fdc4a', red: '#ff2b1c', collar: '#2f7fe0', bell: '#f6c945' };
function catPose(o = {}) { return { mode: 'sit', ph: 0, k: 0, turn: .35, tilt: 0, ex: 'neutral', mouth: 0, blink: 0, look: [0, 0], red: 0, puff: 0, tail: 0, pf: null, pb: null, fistF: 0, fistB: 0, lean: 0, squash: 0, headY: 0, headX: 0, air: 0, ...o } }
function catHead(c, q, t, R = 29) {
  const tr = clamp(q.turn ?? .35, -1, 1), E = aex(q.ex), fx = tr * R * .34, red = clamp(q.red || 0), m = clamp(q.mouth || 0), pf = 1 + (q.puff || 0) * .12;
  c.save(); c.rotate((q.tilt || 0) * D2R); c.scale(pf, pf);
  // orelhas (atras do cranio)
  const dn = (q.earDown || 0) + (E.ang > .4 ? .3 : 0) + (q.ex == 'scared' ? .5 : 0);
  for (const sx of [-1, 1]) {
    const far = sx * tr < 0, k = far ? .92 : 1;
    c.save(); c.translate(sx * R * .56 + tr * R * .16, -R * .6); c.rotate(sx * (.2 + dn * .8)); c.scale(k, k);
    c.beginPath(); c.moveTo(-R * .34, R * .14); c.quadraticCurveTo(-R * .16, -R * .6, R * .02, -R * .74); c.quadraticCurveTo(R * .2, -R * .42, R * .36, R * .14); c.closePath();
    c.fillStyle = far ? CAT.far : CAT.fur; c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.moveTo(-R * .18, R * .06); c.quadraticCurveTo(-R * .07, -R * .4, R * .02, -R * .5); c.quadraticCurveTo(R * .11, -R * .3, R * .21, R * .06); c.closePath(); c.fillStyle = CAT.pink; c.fill();
    c.strokeStyle = 'rgba(255,240,220,.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-R * .02, R * .02); c.lineTo(-R * .06, -R * .28); c.moveTo(R * .08, R * .02); c.lineTo(R * .07, -R * .26); c.stroke();
    c.restore();
  }
  // cranio com bochechas de pelo
  const hx = tr * R * .05, sk = 1 - Math.abs(tr) * .06;
  const H = [[0, -R * .96], [R * .6, -R * .82], [R * .96, -R * .3], [R * 1.12, R * .16], [R * .94, R * .32], [R * 1.04, R * .5], [R * .62, R * .84], [0, R * .94], [-R * .62, R * .84], [-R * 1.04, R * .5], [-R * .94, R * .32], [-R * 1.12, R * .16], [-R * .96, -R * .3], [-R * .6, -R * .82]].map(p => [p[0] * sk + hx, p[1]]);
  aBlob(c, H, CAT.fur, 4.5, .2, (g) => {
    // listras da testa (o "M") e das bochechas
    g.strokeStyle = CAT.stripe; g.lineWidth = 4; g.lineCap = 'round';
    for (const d of [-1, 0, 1]) { g.beginPath(); g.moveTo(fx * .7 + d * R * .26, -R * .98); g.quadraticCurveTo(fx * .7 + d * R * .24, -R * .78, fx * .7 + d * R * .2, -R * (.58 + Math.abs(d) * .06)); g.stroke() }
    for (const sx of [-1, 1]) for (const dy of [0, .16]) { g.beginPath(); g.moveTo(hx + sx * R * 1.08, R * (.04 + dy)); g.lineTo(hx + sx * R * .78, R * (.1 + dy)); g.stroke() }
    // focinho creme
    g.fillStyle = CAT.cream; g.beginPath(); g.ellipse(fx, R * .44, R * .56, R * .42, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(fx, R * .92, R * .46, R * .3, 0, 0, 7); g.fill();
  });
  // olhos
  const ey = -R * .08, gap = R * .38, eL = fx - gap * (tr > 0 ? 1 - tr * .22 : 1), eR = fx + gap * (tr < 0 ? 1 + tr * .22 : 1);
  const irisC = red > .02 ? `rgb(${Math.round(lerp(143, 255, red))},${Math.round(lerp(220, 43, red))},${Math.round(lerp(74, 28, red))})` : CAT.eye;
  const eo = { look: q.look, iris: irisC, slit: !E.dil, dil: E.dil, lid: E.lid, ang: E.ang, blink: q.blink, lidCol: CAT.fur };
  if (E.dizzy) { for (const x of [eL, eR]) { c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); for (let a = 0; a < 12; a += .3) { const r = a * .75; c.lineTo(x + Math.cos(a + t * 8) * r, ey + Math.sin(a + t * 8) * r) } c.stroke() } }
  else {
    cEye(c, eL, ey, R * .25 * (tr > .3 ? .9 : 1), R * .31, { ...eo, ang: E.ang || 0 });
    cEye(c, eR, ey, R * .25 * (tr < -.3 ? .9 : 1), R * .31, { ...eo, ang: -(E.ang || 0) });
  }
  if (red > .02) { glowEye(c, eL, ey, R * .75, red); glowEye(c, eR, ey, R * .75, red) }
  brow(c, eL, ey - R * .42, R * .3, E.br[0], -1, E.br[1]); brow(c, eR, ey - R * .42, R * .3, E.br[0], 1, E.br[1]);
  // nariz, boca, bigodes
  const ny = R * .22; c.fillStyle = CAT.nose; c.strokeStyle = INK; c.lineWidth = 2.6;
  c.beginPath(); c.moveTo(fx - R * .11, ny - R * .05); c.quadraticCurveTo(fx, ny - R * .09, fx + R * .11, ny - R * .05); c.quadraticCurveTo(fx + R * .02, ny + R * .1, fx, ny + R * .1); c.quadraticCurveTo(fx - R * .02, ny + R * .1, fx - R * .11, ny - R * .05); c.fill(); c.stroke();
  const my = ny + R * .12, mo = m > .06 ? 'open' : E.mo;
  c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round';
  if (mo == 'open' || mo == 'teeth' || mo == 'O' || mo == 'o') {
    const mm = mo == 'open' ? m : mo == 'teeth' ? Math.max(m, .55) : mo == 'O' ? .8 : .45, w = R * (.2 + .1 * mm + (mo == 'teeth' ? .12 : 0)), h = R * (.12 + .48 * mm);
    c.beginPath(); c.moveTo(fx - w, my); c.quadraticCurveTo(fx, my - R * .06, fx + w, my); c.quadraticCurveTo(fx + w * .9, my + h, fx, my + h); c.quadraticCurveTo(fx - w * .9, my + h, fx - w, my); c.closePath();
    c.fillStyle = '#5a1a26'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8193'; c.beginPath(); c.ellipse(fx, my + h, w * .7, h * .45, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(fx + sx * w * .72, my - 2); c.lineTo(fx + sx * w * .5, my - 2); c.lineTo(fx + sx * w * .6, my + R * .16); c.closePath(); c.fill() }
    if (mo == 'teeth') { c.fillRect(fx - w, my - 2, w * 2, R * .08) } c.restore();
    c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  } else {
    c.beginPath(); c.moveTo(fx, ny + R * .1); c.lineTo(fx, my + R * .02); c.stroke();
    const up = mo == 'smile' ? -.12 : mo == 'smirk' ? -.08 : mo == 'frown' ? .1 : mo == 'wavy' ? .04 : -.02;
    c.beginPath(); c.moveTo(fx - R * .24, my + up * R * (mo == 'smirk' ? .2 : 1)); c.quadraticCurveTo(fx - R * .12, my + R * .16 + up * R, fx, my + R * .02); c.quadraticCurveTo(fx + R * .12, my + R * .16 + up * R, fx + R * .24, my + up * R * (mo == 'smirk' ? 1.6 : 1)); c.stroke();
  }
  c.strokeStyle = 'rgba(20,20,24,.85)'; c.lineWidth = 1.8;
  for (const sx of [-1, 1]) for (const k of [-1, 0, 1]) { c.beginPath(); c.moveTo(fx + sx * R * .36, my - R * .02 + k * R * .07); c.quadraticCurveTo(fx + sx * R * .75, my - R * .06 + k * R * .14, fx + sx * R * 1.08, my - R * .02 + k * R * .22); c.stroke() }
  c.restore();
}
function catTail(c, x, y, pts, t, w = 10) {   // rabo rajado
  const P = [[x, y], ...pts];
  ribbon(c, P, u => w * (1 - u * .35), CAT.fur, { lw: 3.6, chunk: 40, detail: (g, a0, b, pp, Wd, L, tot) => {
    g.strokeStyle = CAT.stripe; g.lineWidth = w * 1.4; g.setLineDash([5, 9]); g.lineDashOffset = 0; g.beginPath(); spath(g, pp, false); g.stroke(); g.setLineDash([]) } });
}
function catPaw(c, x, y, fist, far, r = 7.5) {
  oval(c, x, y, r, r * .86, far ? CAT.cream2 : CAT.cream, 3.4);
  if (fist) { c.strokeStyle = INK; c.lineWidth = 2; for (const d of [-.3, .25]) { c.beginPath(); c.moveTo(x + r * d, y - r * .6); c.lineTo(x + r * d, y + r * .1); c.stroke() } }
  else if (!far) { c.fillStyle = CAT.pink; for (const [dx, dy] of [[-.42, -.32], [0, -.5], [.42, -.32]]) { c.beginPath(); c.arc(x + r * dx, y + r * dy, r * .16, 0, 7); c.fill() } c.beginPath(); c.ellipse(x, y + r * .18, r * .32, r * .24, 0, 0, 7); c.fill() }
}
function catArm(c, sh, tg, fist, far) {
  const L = Math.hypot(tg[0], tg[1]) || 1, nx = -tg[1] / L, ny = tg[0] / L, bend = Math.max(0, 30 - L) * .5 + 3;
  const mid = [sh[0] + tg[0] / 2 + nx * bend * (tg[0] >= 0 ? 1 : -1), sh[1] + tg[1] / 2 + ny * bend * (tg[0] >= 0 ? 1 : -1)];
  aLimb(c, [sh, mid, [sh[0] + tg[0], sh[1] + tg[1]]], 11, far ? CAT.far : CAT.fur, 3.8);
  catPaw(c, sh[0] + tg[0], sh[1] + tg[1], fist, far);
}
function drawCat(c, p, t, o = {}) {
  const q = catPose(p), mode = q.mode, br = Math.sin(t * 2.3 + (o.seed || 0)) * 1.2;
  c.save();
  if (!o.noShadow) { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(4, 1, (mode == 'up' ? 30 : 50) * (1 - clamp(q.air / 120) * .4), 7, 0, 0, 7); c.fill(); c.restore() }
  c.translate(0, -(q.air || 0)); c.scale(1 + (q.squash || 0) * .12, 1 - (q.squash || 0) * .12);
  const tw = Math.sin(t * 2.2 + (o.seed || 0)) * 8 + (q.tail || 0);   // balanco do rabo
  if (mode == 'up') {
    // ------- em pe nas patas de tras (discursos e ordens) -------
    const lean = q.lean || 0, k = q.k || 0, ph = (q.ph || 0) * Math.PI * 2;
    const fa = Math.max(0, Math.sin(ph)) * 10 * k, fb = Math.max(0, -Math.sin(ph)) * 10 * k;
    catTail(c, -14, -14, [[-38, -16 + tw * .3], [-50, -44 + tw * .5], [-40 - tw * .6, -74], [-28 - tw, -82]], t, 10);
    c.save(); c.rotate(lean * D2R);
    oval(c, -11, -12 - fb * .6, 11, 13, CAT.far, 3.8); catPaw(c, -12 + Math.sin(ph) * 6 * k, -fb, 0, true, 9);
    if (q.pb !== false) catArm(c, [-11, -54 + br * .3], q.pb || [-8, 20], q.fistB, true);
    const B = [[-20, -6], [-24, -30], [-19, -54], [-4, -66], [12, -64], [22, -50], [23, -26], [17, -6], [0, 0]];
    aBlob(c, B, CAT.fur, 4.5, .22, (g) => {
      g.fillStyle = CAT.cream; g.beginPath(); g.ellipse(7, -30, 12, 22, 0, 0, 7); g.fill();
      g.strokeStyle = CAT.stripe; g.lineWidth = 4; g.lineCap = 'round'; for (const y of [-50, -38, -26]) { g.beginPath(); g.moveTo(-24, y); g.quadraticCurveTo(-14, y - 2, -9, y + 4); g.stroke() }
    });
    oval(c, 11, -12 - fa * .6, 11, 13, CAT.fur, 3.8); catPaw(c, 14 + Math.sin(ph + Math.PI) * 6 * k, -fa, 0, false, 9);
    // coleira e sininho
    c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-14, -62); c.quadraticCurveTo(2, -55, 18, -61); c.stroke();
    c.strokeStyle = CAT.collar; c.lineWidth = 5; c.stroke(); oval(c, 6, -54, 4.6, 4.6, CAT.bell, 2.6);
    c.save(); c.translate(3 + (q.headX || 0), -86 + (q.headY || 0) + br * .4); catHead(c, q, t); c.restore();
    if (q.pf !== false) catArm(c, [13, -54 + br * .3], q.pf || [8, 20], q.fistF, false);
    c.restore();
  } else if (mode == 'sit') {
    // ------- sentado (vista de lado, cabeca 3/4) -------
    catTail(c, -26, -6, [[-44, -2], [-38, 6], [-6, 8], [20 + tw * .4, 4], [30 + tw * .6, -4]], t, 10);
    aLimb(c, [[6, -36], [8, -16], [10, -2]], 10, CAT.far, 3.6); catPaw(c, 12, -3, 0, true, 7.5);
    const B = [[-30, -4], [-35, -24], [-26, -44], [-8, -58], [10, -62], [22, -48], [21, -24], [18, -4], [-6, 2]];
    aBlob(c, B, CAT.fur, 4.5, .22, (g) => {
      g.fillStyle = CAT.cream; g.beginPath(); g.ellipse(13, -34, 11, 22, -.15, 0, 7); g.fill();
      g.strokeStyle = CAT.stripe; g.lineWidth = 4; g.lineCap = 'round'; for (const [x, y] of [[-24, -38], [-30, -24], [-16, -50]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, y - 2, x + 12, y + 5); g.stroke() }
    });
    c.strokeStyle = 'rgba(20,20,24,.5)'; c.lineWidth = 3; c.beginPath(); c.arc(-14, -16, 15, 2.2, 4.0); c.stroke();
    if (q.pf) catArm(c, [16, -40 + br * .3], q.pf, q.fistF, false);
    else { aLimb(c, [[16, -38], [18, -18], [20, -2]], 10, CAT.fur, 3.6); catPaw(c, 23, -3, q.fistF, false, 7.5) }
    c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-2, -58); c.quadraticCurveTo(10, -51, 22, -56); c.stroke(); c.strokeStyle = CAT.collar; c.lineWidth = 5; c.stroke(); oval(c, 13, -50, 4.4, 4.4, CAT.bell, 2.4);
    c.save(); c.translate(10 + (q.headX || 0), -82 + (q.headY || 0) + br * .4); catHead(c, q, t); c.restore();
  } else if (mode == 'lie') {
    // ------- deitado enrolado (cama nova) -------
    catTail(c, -36, -8, [[-46, -2], [-30, 6], [10, 7], [36, 2]], t, 10);
    const B = [[-42, -6], [-38, -26], [-14, -36], [16, -34], [36, -22], [40, -6], [0, 2]];
    aBlob(c, B, CAT.fur, 4.5, .2, (g) => { g.strokeStyle = CAT.stripe; g.lineWidth = 4; g.lineCap = 'round'; for (const x of [-26, -12, 2]) { g.beginPath(); g.moveTo(x, -36); g.quadraticCurveTo(x + 4, -28, x + 2, -20); g.stroke() } });
    catPaw(c, 30, -4, 0, false, 7); catPaw(c, 42, -5, 0, false, 7);
    c.save(); c.translate(30 + (q.headX || 0), -36 + (q.headY || 0) + br * .3); catHead(c, { ...q, tilt: (q.tilt || 0) + 8 }, t, 23); c.restore();
  } else {
    // ------- quatro patas: andar, correr, pular ('walk' / 'jump') -------
    const run = clamp(q.run || 0), k = clamp(q.k || 0), ph = (q.ph || 0) * Math.PI * 2, jump = mode == 'jump' ? 1 : 0;
    const stride = k * 12 + run * 22, lift = k * 7 + run * 14, bounce = Math.abs(Math.sin(ph)) * (2 * k + 6 * run);
    c.translate(0, -bounce);
    const by = -34 + br * .3, tiltB = (q.lean || 0) + (run ? Math.sin(ph * 2) * 3 * run : 0) - jump * 10;
    const W = (x, y) => [x * cs(tiltB) - y * sn(tiltB), by + x * sn(tiltB) + y * cs(tiltB)];
    const leg = (lx, phase, far, front) => {
      const [ax, ay] = W(lx, 10); let fx, fy;
      if (jump) { fx = ax + (front ? 26 : -26); fy = ay + 22 } else { const s = Math.sin(ph + phase); fx = ax + s * stride; fy = bounce - Math.max(0, Math.cos(ph + phase)) * lift }
      aLimb(c, [[ax, ay], [(ax + fx) / 2 + (front ? -3 : 4), (ay + fy) / 2], [fx, fy - 3]], 9, far ? CAT.far : CAT.fur, 3.5); catPaw(c, fx + 2, fy - 3, 0, far, 7);
    };
    catTail(c, ...W(-36, -6), [W(-52, -14 + tw * .2), W(-60 - tw * .3, -40), W(-50 - tw * .6, -62), W(-40 - tw, -66)], t, 9.5);
    leg(-26, Math.PI + .5, true, false); leg(24, .5, true, true);
    const B = [[-42, 0], [-38, -16], [-10, -20], [20, -19], [40, -10], [42, 6], [22, 16], [-20, 16], [-40, 10]].map(p => W(p[0], p[1]));
    aBlob(c, B, CAT.fur, 4.5, .22, (g) => {
      g.fillStyle = CAT.cream; const [bx, byy] = W(4, 15); g.beginPath(); g.ellipse(bx, byy, 30, 8, tiltB * D2R, 0, 7); g.fill();
      g.strokeStyle = CAT.stripe; g.lineWidth = 4; g.lineCap = 'round'; for (const x of [-28, -14, 0, 14]) { const a = W(x, -19), b = W(x + 4, -6); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(a[0] + 5, (a[1] + b[1]) / 2, ...b); g.stroke() }
    });
    leg(-20, 0, false, false); leg(30, Math.PI, false, true);
    const [nx, ny] = W(40, -8);
    c.strokeStyle = INK; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(nx - 10, ny - 10); c.quadraticCurveTo(nx, ny - 2, nx + 10, ny - 8); c.stroke(); c.strokeStyle = CAT.collar; c.lineWidth = 5; c.stroke();
    c.save(); c.translate(nx + 8 + (q.headX || 0), ny - 22 + (q.headY || 0) - jump * 4); catHead(c, { ...q, turn: q.turn ?? .5 }, t, 26); c.restore();
  }
  c.restore();
}

// ================================================================ JULIA (cobra)
const SNK = { body: '#5cc35a', dark: '#3d9b45', belly: '#eef59c', spot: '#2f8038', bow: '#ff6fa8', bow2: '#e04f8d', iris: '#a0662c' };
function snakePose(o = {}) { return { mode: 'coil', ex: 'neutral', mouth: 0, blink: 0, look: [0, 0], tongue: 0, up: 1, sway: 0, len: 1, path: null, turn: .3, ...o } }
function snakePath(q, t) {   // pontos do rabo para a cabeca (unidades), e profundidade de cada trecho (para a ordem)
  const P = [], sw = q.sway ?? 0, up = q.up ?? 1;
  if (q.mode == 'path' && q.path) return { pts: q.path, depth: null };
  if (q.mode == 'slither') {
    const L = q.L || 300, ph = t * (q.speed ?? 6);
    for (let i = 0; i <= 40; i++) { const u = i / 40, x = -L + u * L, a = Math.sin(u * 9 - ph) * (12 + 6 * (1 - u)) * (1 - u * .5); P.push([x, -7 + a * .45 - (u > .82 ? (u - .82) / .18 * 34 * up : 0)]) }
    P.push([P[P.length - 1][0] + 10, P[P.length - 1][1] - 6 * up]);
    return { pts: P, depth: null };
  }
  if (q.mode == 'wrap') {   // helice em volta de um poste (raio r, de z0 a z1 em unidades) e a cabeca para fora
    const r = q.r || 14, z0 = q.z0 ?? 20, z1 = q.z1 ?? 140, turns = q.turns || 2.2, D = [];
    for (let i = 0; i <= 56; i++) { const u = i / 56, a = u * turns * Math.PI * 2 + (q.a0 || 0); P.push([Math.cos(a) * r, -(z0 + (z1 - z0) * u) - Math.sin(a) * r * .35]); D.push(Math.sin(a)) }
    const e = P[P.length - 1]; for (let i = 1; i <= 8; i++) { const u = i / 8; P.push([e[0] + u * (26 + sw * 10), e[1] - u * 10 * up + Math.sin(u * 3) * 4]); D.push(2) }
    return { pts: P, depth: D };
  }
  // coil: voltas no chao (achatadas pela perspectiva) e o pescoco erguido
  const N = 52, turns = 2.1;
  for (let i = 0; i <= N; i++) { const u = i / N, a = -u * turns * Math.PI * 2 + 2.6, r = 46 - 20 * u; P.push([Math.cos(a) * r, -8 - 16 * u - Math.sin(a) * r * .4]) }
  const e = P[P.length - 1], hx = 14 + sw * 14 + Math.sin(t * 1.3) * 3, hy = -26 - 58 * up + Math.sin(t * 1.7) * 2;
  for (let i = 1; i <= 12; i++) { const u = i / 12; P.push([lerp(e[0], hx, u) + Math.sin(u * Math.PI) * (-12 - sw * 6), lerp(e[1], hy, u * u * .4 + u * .6)]) }
  return { pts: P, depth: null };
}
function snakeHead(c, q, t, x, y, ang) {
  const E = aex(q.ex), m = clamp(q.mouth || 0);
  c.save(); c.translate(x, y); c.rotate(ang); if (Math.abs(ang) > Math.PI / 2) c.scale(1, -1); c.scale(1.25, 1.25);
  // laco rosa (atras)
  c.save(); c.translate(-8, -12); c.rotate(-.3);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * 10, -10, s * 13, -2); c.quadraticCurveTo(s * 11, 7, 0, 0); c.fillStyle = SNK.bow; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke() }
  oval(c, 0, 0, 3.6, 3.6, SNK.bow2, 2.4); c.restore();
  // queixo (abre com a fala)
  c.save(); c.translate(-4, 4); c.rotate(m * .38);
  c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(8, 7, 22, 2); c.lineTo(20, -1); c.quadraticCurveTo(6, 1, -10, -2); c.closePath(); c.fillStyle = SNK.belly; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.restore();
  if (m > .05) { c.fillStyle = '#5a1a26'; c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(8, 4 + m * 8, 20, 2); c.lineTo(20, 0); c.closePath(); c.fill() }
  // lingua bifurcada
  const tg = Math.max(q.tongue || 0, (Math.sin(t * 2.6 + 1) > .93 ? 1 : 0));
  if (tg > .05) { const L = 12 + 10 * tg, wv = Math.sin(t * 40) * 2; c.strokeStyle = '#e8384f'; c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, 1); c.lineTo(20 + L, 1 + wv); c.lineTo(24 + L, -3 + wv); c.moveTo(20 + L, 1 + wv); c.lineTo(24 + L, 5 + wv); c.stroke() }
  // cabeca
  const H = [[-14, -2], [-10, -12], [4, -14], [18, -9], [24, -2], [20, 4], [4, 6], [-10, 5]];
  aBlob(c, H, SNK.body, 4, .2, (g) => { g.fillStyle = SNK.dark; for (const [sx, sy] of [[-4, -11], [6, -13], [-9, -6]]) { g.beginPath(); g.ellipse(sx, sy, 3.5, 2.2, 0, 0, 7); g.fill() } });
  c.fillStyle = INK; c.beginPath(); c.arc(21, -5, 1.2, 0, 7); c.fill();
  // olhos grandes com cilios
  for (const [ex, sc] of [[2, .86], [11, 1]]) {
    cEye(c, ex, -12, 6.2 * sc, 7 * sc, { look: q.look, iris: SNK.iris, slit: 0, dil: E.dil, lid: E.lid, ang: E.ang, blink: q.blink, lidCol: SNK.body, ir: .7 });
    if ((q.blink || 0) < .5) { c.strokeStyle = INK; c.lineWidth = 2.2; for (const d of [-.6, 0, .6]) { c.beginPath(); c.moveTo(ex + d * 5 * sc, -18.5 * sc - 0); c.lineTo(ex + d * 7 * sc, -22 * sc); c.stroke() } }
  }
  if (E.br[0]) { brow(c, 2, -21, 7, E.br[0] * .6, -1, E.br[1] * .5); brow(c, 11, -21, 7, E.br[0] * .6, 1, E.br[1] * .5) }
  if (m < .05 && (E.mo == 'smile' || E.mo == 'smirk')) { c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(8, 3); c.quadraticCurveTo(15, 6, 21, 1); c.stroke() }
  c.restore();
}
function drawSnake(c, p, t, o = {}) {
  const q = snakePose(p), { pts, depth } = snakePath(q, t);
  if (!o.noShadow && q.mode != 'wrap') { c.save(); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(q.mode == 'slither' ? -(q.L || 300) / 2 : 0, 0, q.mode == 'slither' ? (q.L || 300) / 2 + 10 : 46, 8, 0, 0, 7); c.fill(); c.restore() }
  let P = pts;
  if (q.len < 1) { const n = Math.max(2, Math.round(P.length * q.len)); P = P.slice(P.length - n) }   // so o pedaco da cabeca (entrando no ralo)
  const n = P.length, W0 = q.w || 19;
  ribbon(c, P, u => W0 * (u < .25 ? .35 + u / .25 * .65 : u > .9 ? .85 : 1) * (q.len < 1 ? 1 : 1), SNK.body, {
    lw: 3.8, chunk: 4, order: depth ? (u, i) => depth[Math.min(depth.length - 1, Math.round(u * (depth.length - 1)))] : null,
    detail: (g, a0, b, pp, Wd, L, tot) => {
      // barriga clara de um lado e manchas no dorso
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); for (let i = a0; i <= b; i++) { const a = pp[Math.max(0, i - 1)], c2 = pp[Math.min(pp.length - 1, i + 1)]; let dx = c2[0] - a[0], dy = c2[1] - a[1]; const d = Math.hypot(dx, dy) || 1; const w = Wd[i] * .34; const X_ = pp[i][0] - dy / d * w, Y_ = pp[i][1] + dx / d * w; i == a0 ? g.moveTo(X_, Y_) : g.lineTo(X_, Y_) }
      g.strokeStyle = SNK.belly; g.lineWidth = W0 * .42; g.stroke();
      g.fillStyle = SNK.spot; for (let i = a0; i <= b; i++) if (Math.round(L[i] / 13) % 2 == 0 && i % 2 == 0) { const a = pp[Math.max(0, i - 1)], c2 = pp[Math.min(pp.length - 1, i + 1)]; let dx = c2[0] - a[0], dy = c2[1] - a[1]; const d = Math.hypot(dx, dy) || 1; g.beginPath(); g.ellipse(pp[i][0] + dy / d * Wd[i] * .18, pp[i][1] - dx / d * Wd[i] * .18, Wd[i] * .2, Wd[i] * .14, Math.atan2(dy, dx), 0, 7); g.fill() }
      g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = W0 * .12; g.beginPath(); for (let i = a0; i <= b; i++) { const a = pp[Math.max(0, i - 1)], c2 = pp[Math.min(pp.length - 1, i + 1)]; let dx = c2[0] - a[0], dy = c2[1] - a[1]; const d = Math.hypot(dx, dy) || 1; const w = Wd[i] * .3; i == a0 ? g.moveTo(pp[i][0] + dy / d * w, pp[i][1] - dx / d * w) : g.lineTo(pp[i][0] + dy / d * w, pp[i][1] - dx / d * w) } g.stroke();
    } });
  const e = P[n - 1], d = P[n - 2]; let ang = Math.atan2(e[1] - d[1], e[0] - d[0]);
  if (q.headAng != null) ang = q.headAng; else { const tgt = q.dirHead ?? (Math.abs(ang) > Math.PI / 2 ? Math.sign(ang || 1) * Math.PI : 0); ang = lerp(ang, tgt, .72) }   // a cabeca tende a ficar na horizontal
  if (!q.noHead) snakeHead(c, q, t, e[0] + 4, e[1] - 4, ang);
}

// ================================================================ ELEFANTE
const ELE = { skin: '#a7b2c4', skin2: '#8f9bb0', far: '#8a96aa', light: '#c6cfdc', ear: '#f2a6b4', tusk: '#fffaf0', nail: '#f3ead8' };
function elePose(o = {}) { return { ph: 0, k: 0, run: 0, ex: 'neutral', mouth: 0, blink: 0, look: [0, 0], trunk: 0, ear: 0, tilt: 0, squish: 0, lean: 0, headY: 0, ...o } }
function drawEle(c, p, t, o = {}) {
  const q = elePose(p), run = clamp(q.run), k = clamp(q.k), ph = (q.ph || 0) * Math.PI * 2, E = aex(q.ex), m = clamp(q.mouth || 0);
  const stride = k * 40 + run * 80, lift = k * 22 + run * 50, bounce = Math.abs(Math.sin(ph)) * (6 * k + 16 * run), br = Math.sin(t * 1.4 + (o.seed || 0)) * 3;
  c.save();
  if (!o.noShadow) { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(10, 2, 270, 26, 0, 0, 7); c.fill(); c.restore() }
  c.scale(1 - (q.squish || 0) * .18, 1 + (q.squish || 0) * .05);
  c.translate(0, -bounce); c.rotate((q.lean || 0) * D2R);
  const leg = (lx, phase, far) => {
    const s = Math.sin(ph + phase), fx = lx + s * stride, fy = bounce - Math.max(0, Math.cos(ph + phase)) * lift, top = -250;
    const col = far ? ELE.far : ELE.skin;
    c.beginPath(); c.moveTo(lx - 40, top); c.lineTo(lx + 40, top); c.quadraticCurveTo(fx + 44, (top + fy) / 2, fx + 40, fy - 8); c.lineTo(fx - 40, fy - 8); c.quadraticCurveTo(fx - 44, (top + fy) / 2, lx - 40, top); c.closePath();
    c.fillStyle = col; c.fill(); c.save(); c.clip(); vol(c, top, fy, .15); c.restore(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
    oval(c, fx, fy - 8, 42, 10, col, 5);
    if (!far) for (const d of [-22, 0, 22]) oval(c, fx + d + 6, fy - 12, 9, 7, ELE.nail, 3);
    c.strokeStyle = 'rgba(20,20,24,.35)'; c.lineWidth = 3; for (const dy of [0, 10]) { c.beginPath(); c.moveTo(fx - 28, (top + fy) / 2 + 30 + dy); c.quadraticCurveTo(fx, (top + fy) / 2 + 36 + dy, fx + 28, (top + fy) / 2 + 30 + dy); c.stroke() }
  };
  // rabo
  const tw = Math.sin(t * 3) * 10;
  stroke(c, [[-250, -330], [-272, -280], [-276 + tw, -220]], 12, INK); stroke(c, [[-250, -330], [-272, -280], [-276 + tw, -220]], 6, ELE.skin2);
  oval(c, -276 + tw, -212, 8, 14, '#55606e', 3);
  leg(-150, Math.PI + .5, true); leg(80, .5, true);
  // corpo
  const B = [[-260, -300], [-230, -420], [-80, -470], [80, -460], [200, -400], [220, -300], [150, -220], [-100, -210], [-240, -240]];
  aBlob(c, B, ELE.skin, 5.5, .2, (g) => { g.fillStyle = ELE.light; g.beginPath(); g.ellipse(-30, -215, 170, 36, 0, 0, 7); g.fill();
    g.strokeStyle = 'rgba(20,20,24,.25)'; g.lineWidth = 3; for (const x of [-180, -150]) { g.beginPath(); g.moveTo(x, -400); g.quadraticCurveTo(x - 14, -330, x, -260); g.stroke() } });
  leg(-120, 0, false); leg(110, Math.PI, false);
  // cabeca, orelha, tromba
  const hx = 210, hy = -400 + br + (q.headY || 0), fl = Math.sin(t * (2 + (q.ear || 0) * 10)) * (6 + (q.ear || 0) * 26);
  c.save(); c.translate(hx, hy); c.rotate((q.tilt || 0) * D2R);
  c.save(); c.translate(-50, -10); c.rotate((fl - 8) * D2R);   // orelha
  const ER = [[0, -90], [-90, -110], [-150, -40], [-140, 70], [-80, 130], [-10, 90], [10, 20]];
  aBlob(c, ER, ELE.skin, 5, .18, (g) => { g.fillStyle = ELE.ear; g.beginPath(); spath(g, ER.map(p => [p[0] * .72 - 8, p[1] * .72 + 6]), true); g.fill() });
  c.restore();
  const HD = [[-60, -100], [20, -128], [96, -96], [120, -20], [100, 50], [40, 80], [-40, 60], [-80, 0]];
  aBlob(c, HD, ELE.skin, 5.5, .2, (g) => { g.strokeStyle = 'rgba(20,20,24,.25)'; g.lineWidth = 3; for (const d of [0, 12]) { g.beginPath(); g.moveTo(-10, -96 + d); g.quadraticCurveTo(30, -104 + d, 70, -92 + d); g.stroke() } });
  // boca (embaixo da tromba) e presas
  if (m > .05) { c.beginPath(); c.moveTo(40, 46); c.quadraticCurveTo(70, 50 + m * 60, 96, 40); c.quadraticCurveTo(80, 30, 40, 46); c.fillStyle = '#5a1a26'; c.fill(); c.save(); c.clip(); oval(c, 70, 50 + m * 50, 24, 12, '#ff8193', 0); c.restore(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke() }
  else { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(44, 50); c.quadraticCurveTo(70, E.mo == 'smile' ? 64 : 56, 92, 42); c.stroke() }
  for (const [dx, k2] of [[66, .9], [86, 1]]) { c.beginPath(); c.moveTo(dx, 40); c.quadraticCurveTo(dx + 30 * k2, 70, dx + 46 * k2, 56); c.quadraticCurveTo(dx + 26 * k2, 52, dx + 12, 30); c.closePath(); c.fillStyle = ELE.tusk; c.fill(); c.strokeStyle = INK; c.lineWidth = 3.6; c.stroke() }
  // tromba: tr = 0 pendurada, 1 erguida (barrito); balanco proprio
  const tr = clamp(q.trunk || 0), sw = Math.sin(t * 1.6) * 10;
  const T0 = [[96, -20], [128, 20], [136, 90 + sw * .3], [128, 160], [140 + sw, 230], [168 + sw, 250]];
  const T1 = [[96, -20], [140, -40], [170, -100], [180, -170], [168, -230], [146 + sw * .4, -250]];
  const TP = T0.map((p, i) => [lerp(p[0], T1[i][0], tr), lerp(p[1], T1[i][1], tr)]);
  ribbon(c, TP, u => 62 - 38 * u, ELE.skin, { lw: 5, chunk: 30, detail: (g, a0, b, pp) => { g.strokeStyle = 'rgba(20,20,24,.3)'; g.lineWidth = 3; const L = TP.length; for (let i = 1; i < L - 1; i++) { const a = pp[i - 1], c2 = pp[i + 1]; let dx = c2[0] - a[0], dy = c2[1] - a[1]; const d = Math.hypot(dx, dy) || 1; for (const s of [-.3, .3]) { const cx = pp[i][0] + dx / d * s * 20, cy = pp[i][1] + dy / d * s * 20; g.beginPath(); g.moveTo(cx - dy / d * 18, cy + dx / d * 18); g.lineTo(cx + dy / d * 18, cy - dx / d * 18); g.stroke() } } } });
  const tp = TP[TP.length - 1]; oval(c, tp[0] + 4, tp[1] + 2, 13, 10, ELE.skin2, 4);
  // olho e sobrancelha
  cEye(c, 46, -40, 13, 15, { look: q.look, iris: '#4a3a30', slit: 0, dil: E.dil, lid: E.lid * .9 + .05, ang: E.ang, blink: q.blink, lidCol: ELE.skin, ir: .62 });
  brow(c, 46, -64, 26, E.br[0], 1, E.br[1]);
  c.restore();
  c.restore();
}

// ================================================================ ONCA
const ONC = { fur: '#f3b33e', fur2: '#d99a2a', far: '#d39528', cream: '#fff1d2', ring: '#2a1d14', ringIn: '#e0952f', eye: '#d6e04a' };
function oncaPose(o = {}) { return { mode: 'walk', ph: 0, k: 0, run: 0, ex: 'neutral', mouth: 0, blink: 0, look: [0, 0], roar: 0, claws: 0, tilt: 0, turn: .5, lean: 0, ...o } }
const ONC_ROS = [[-60, -14], [-36, -20], [-12, -16], [14, -20], [36, -14], [-50, 2], [-24, 0], [2, 2], [26, 0], [-70, -4], [48, -2], [-40, 14], [-10, 14], [18, 14]];
function oncaHead(c, q, t, R = 34) {
  const E = aex(q.ex), m = clamp(Math.max(q.mouth || 0, q.roar || 0)), fx = R * .3;
  for (const sx of [-1, 1]) { c.save(); c.translate(sx * R * .62 + fx * .3, -R * .66); oval(c, 0, 0, R * .26, R * .26, sx > 0 ? ONC.fur : ONC.far, 3.8); oval(c, 0, R * .04, R * .13, R * .13, '#3a2a20', 0); c.restore() }
  const H = [[0, -R * .9], [R * .7, -R * .7], [R * 1.0, -R * .1], [R * .9, R * .5], [R * .4, R * .86], [-R * .4, R * .86], [-R * .9, R * .5], [-R * 1.0, -R * .1], [-R * .7, -R * .7]];
  aBlob(c, H, ONC.fur, 4.5, .2, (g) => {
    g.fillStyle = ONC.cream; g.beginPath(); g.ellipse(fx, R * .48, R * .52, R * .4, 0, 0, 7); g.fill();
    g.fillStyle = ONC.ring; for (const [x, y, r] of [[-R * .5, -R * .55, 3], [-R * .2, -R * .7, 3.4], [R * .15, -R * .72, 3], [R * .5, -R * .5, 3.2], [-R * .78, -R * .1, 2.8], [R * .82, -R * .08, 2.8], [0, -R * .45, 2.4]]) { g.beginPath(); g.arc(x + fx * .4, y, r, 0, 7); g.fill() }
  });
  const ey = -R * .1;
  for (const [x, s] of [[fx - R * .36, -1], [fx + R * .36, 1]]) cEye(c, x, ey, R * .24, R * .2, { look: q.look, iris: ONC.eye, slit: 0, dil: E.dil, lid: Math.max(E.lid, .3), ang: -s * Math.max(E.ang, .3), blink: q.blink, lidCol: ONC.fur, ir: .75 });
  brow(c, fx - R * .36, ey - R * .3, R * .3, Math.max(E.br[0], 18), -1, E.br[1]); brow(c, fx + R * .36, ey - R * .3, R * .3, Math.max(E.br[0], 18), 1, E.br[1]);
  c.fillStyle = '#3a2420'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(fx - R * .14, R * .2); c.lineTo(fx + R * .14, R * .2); c.lineTo(fx, R * .34); c.closePath(); c.fill(); c.stroke();
  const my = R * .4;
  if (m > .06) {
    const w = R * (.3 + .2 * m), h = R * (.2 + .6 * m);
    c.beginPath(); c.moveTo(fx - w, my); c.quadraticCurveTo(fx, my - R * .08, fx + w, my); c.quadraticCurveTo(fx + w, my + h, fx, my + h); c.quadraticCurveTo(fx - w, my + h, fx - w, my); c.closePath();
    c.fillStyle = '#5a1a26'; c.fill(); c.save(); c.clip(); c.fillStyle = '#ff8193'; c.beginPath(); c.ellipse(fx, my + h, w * .7, h * .4, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(fx + sx * w * .78, my - 2); c.lineTo(fx + sx * w * .48, my - 2); c.lineTo(fx + sx * w * .64, my + R * .26); c.closePath(); c.fill(); c.beginPath(); c.moveTo(fx + sx * w * .7, my + h + 2); c.lineTo(fx + sx * w * .44, my + h + 2); c.lineTo(fx + sx * w * .58, my + h - R * .2); c.closePath(); c.fill() }
    c.restore(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke();
  } else { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(fx, R * .34); c.lineTo(fx, my + 2); c.moveTo(fx - R * .22, my + 4); c.quadraticCurveTo(fx, my + R * .12, fx + R * .22, my + 4); c.stroke() }
  c.fillStyle = INK; for (const sx of [-1, 1]) for (const d of [0, 1, 2]) { c.beginPath(); c.arc(fx + sx * R * (.24 + d * .1), my - R * .06 + d * 2, 1.3, 0, 7); c.fill() }
}
function drawOnca(c, p, t, o = {}) {
  const q = oncaPose(p), mode = q.mode, run = clamp(q.run), k = clamp(q.k), ph = (q.ph || 0) * Math.PI * 2, br = Math.sin(t * 2 + (o.seed || 0)) * 1.4;
  const crouch = mode == 'crouch' ? 1 : 0, leap = mode == 'leap' ? 1 : 0, sit = mode == 'sit' ? 1 : 0;
  c.save();
  if (!o.noShadow) { c.save(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(0, 2, 110 * (1 - leap * .3), 12, 0, 0, 7); c.fill(); c.restore() }
  const stride = k * 26 + run * 48, lift = k * 14 + run * 30, bounce = leap ? 0 : Math.abs(Math.sin(ph)) * (3 * k + 10 * run);
  c.translate(0, -bounce - (q.air || 0));
  const by = lerp(-92, -58, crouch) + lerp(0, 22, sit) + br * .4, tiltB = (q.lean || 0) - leap * 14 - sit * 26 + (run ? Math.sin(ph * 2) * 4 * run : 0);
  const sx = leap ? 1.12 : 1;
  const W = (x, y) => { x *= sx; return [x * cs(tiltB) - y * sn(tiltB), by + x * sn(tiltB) + y * cs(tiltB)] };
  const paw = (x, y, far) => { oval(c, x + 4, y - 4, 11, 7, far ? '#e6d3ad' : ONC.cream, 3.4); if (q.claws && !far) { c.strokeStyle = INK; c.lineWidth = 3.6; c.fillStyle = '#fff'; for (const d of [-5, 1, 7]) { c.beginPath(); c.moveTo(x + 10 + d * .4, y - 8 + d); c.quadraticCurveTo(x + 20, y - 6 + d, x + 18, y + 2 + d); c.lineTo(x + 14, y - 2 + d); c.closePath(); c.fill(); c.stroke() } } };
  const leg = (lx, phase, far, front) => {
    const [ax, ay] = W(lx, 18); let fx, fy, kx, ky;
    if (leap) { fx = ax + (front ? 70 : -78); fy = ay + (front ? 14 : 26); kx = ax + (front ? 36 : -30); ky = ay + (front ? 26 : 10) }
    else if (crouch) { const s = Math.sin(ph + phase) * k; fx = ax + (front ? 18 : -6) + s * 14; fy = bounce; kx = ax + (front ? -14 : 28); ky = ay + 18 }
    else if (sit && !front) { fx = ax + 34; fy = bounce - 2; kx = ax - 4; ky = fy - 20 }
    else { const s = Math.sin(ph + phase); fx = ax + s * stride; fy = bounce - Math.max(0, Math.cos(ph + phase)) * lift; kx = (ax + fx) / 2 + (front ? -6 : 10); ky = (ay + fy) / 2 }
    aLimb(c, [[ax, ay], [kx, ky], [fx, fy - 4]], 15, far ? ONC.far : ONC.fur, 3.8); paw(fx, fy, far);
  };
  // rabo
  const tw = Math.sin(t * 2.4) * 12;
  const tb = W(-96, -6), tpts = leap ? [tb, W(-140, -14), W(-190, -20), W(-232, -14 + tw * .3)] : [tb, W(-128, 18), W(-140 - tw * .3, 70), W(-120 - tw, 96)];
  ribbon(c, tpts, u => 14 - 6 * u, ONC.fur, { lw: 3.6, chunk: 40, detail: (g, a0, b, pp) => { g.strokeStyle = ONC.ring; g.lineWidth = 22; g.setLineDash([4, 12]); g.beginPath(); spath(g, pp, false); g.stroke(); g.setLineDash([]) } });
  leg(-70, Math.PI + .5, true, false); leg(60, .5, true, true);
  const B = [[-102, 0], [-94, -26], [-40, -36], [30, -38], [80, -30], [100, -6], [86, 22], [40, 34], [-40, 30], [-96, 20]].map(p2 => W(p2[0], p2[1]));
  aBlob(c, B, ONC.fur, 4.8, .2, (g) => {
    const [bx, byy] = W(0, 30); g.fillStyle = ONC.cream; g.beginPath(); g.ellipse(bx, byy, 74, 13, tiltB * D2R, 0, 7); g.fill();
    for (const [rx, ry] of ONC_ROS) { const [x, y] = W(rx, ry); g.fillStyle = ONC.ringIn; g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); g.strokeStyle = ONC.ring; g.lineWidth = 3.2; g.setLineDash([5, 3]); g.beginPath(); g.arc(x, y, 7.5, 0, 7); g.stroke(); g.setLineDash([]) }
  });
  leg(-62, 0, false, false); leg(70, Math.PI, false, true);
  const [nx, ny] = W(96, -18);
  c.save(); c.translate(nx + 16, ny - 12 + (leap ? 4 : 0) + lerp(0, 18, crouch) - sit * 6); c.rotate(((q.tilt || 0) + (leap ? -6 : 0) + crouch * 8) * D2R); oncaHead(c, q, t); c.restore();
  c.restore();
}

// ================================================================ PAPAGAIO
const PAP = { body: '#3cbf4b', dark: '#2a993a', light: '#7fdc68', head: '#ffd23a', red: '#ec4038', blue: '#2f7fe0', beak: '#f6ead0', beakD: '#3a3438' };
function papPose(o = {}) { return { mode: 'perch', flap: 0, wing: 0, point: 0, ex: 'neutral', mouth: 0, blink: 0, look: [0, 0], tilt: 0, lean: 0, hop: 0, ...o } }
function papWing(c, ang, ext, far) {   // asa presa no ombro: ang em graus (0 = dobrada para baixo), ext = aberta (0..1)
  c.save(); c.rotate(ang * D2R);
  const L = lerp(44, 62, ext), wdt = lerp(16, 26, ext);
  const P = [[-6, -6], [wdt, -2], [wdt * .8, L * .6], [4, L], [-wdt * .5, L * .55]];
  aBlob(c, P, far ? PAP.dark : PAP.body, 4, .18, (g) => {
    g.fillStyle = PAP.red; g.beginPath(); g.ellipse(4, 6, wdt * .7, 10, 0, 0, 7); g.fill();
    g.fillStyle = PAP.blue; g.beginPath(); g.moveTo(-wdt, L * .62); g.lineTo(wdt * 1.2, L * .5); g.lineTo(wdt, L * 1.2); g.lineTo(-wdt, L * 1.2); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(20,20,24,.4)'; g.lineWidth = 2.2; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-wdt * .4 + i * wdt * .35, L * .5); g.lineTo(-wdt * .2 + i * wdt * .3, L * .95); g.stroke() }
  });
  c.restore();
}
function drawPap(c, p, t, o = {}) {
  const q = papPose(p), E = aex(q.ex), m = clamp(q.mouth || 0), fly = q.mode == 'fly';
  const fl = q.flap ? Math.sin(t * 26) : 0, br = Math.sin(t * 3 + (o.seed || 0)) * 1;
  c.save();
  if (!o.noShadow && !fly) { c.save(); c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 1, 22, 5, 0, 0, 7); c.fill(); c.restore() }
  c.translate(0, -(q.hop || 0) - (q.air || 0)); c.rotate(((q.lean || 0) + (fly ? 58 : 0)) * D2R);
  // asa de la (aparece batendo)
  if (q.flap || fly) { c.save(); c.translate(-2, -50); papWing(c, lerp(fly ? -150 : -92, -20, (fl + 1) / 2), 1, true); c.restore() }
  // rabo
  const TL = fly ? [[-6, -10], [-16, 14], [-20, 40], [-10, 42], [-2, 14]] : [[-4, -20], [-20, -14], [-40, -9], [-40, -2], [-10, -5]];
  aBlob(c, TL, PAP.body, 3.8, .15, (g) => { g.fillStyle = PAP.blue; if (fly) { g.fillRect(-30, 24, 40, 30); g.fillStyle = PAP.red; g.fillRect(-30, 34, 40, 20) } else { g.fillRect(-48, -30, 22, 40); g.fillStyle = PAP.red; g.fillRect(-52, -30, 12, 40) } });
  // pes
  if (!fly) for (const d of [-5, 6]) { c.strokeStyle = '#7a7480'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(d, -6); c.lineTo(d, 0); c.moveTo(d - 5, 0); c.lineTo(d + 6, 0); c.stroke() }
  // corpo
  const B = [[-14, -10], [-16, -36], [-6, -54], [10, -56], [18, -36], [14, -10], [0, -2]];
  aBlob(c, B, PAP.body, 4.2, .2, (g) => { g.fillStyle = PAP.light; g.beginPath(); g.ellipse(8, -26, 8, 18, -.1, 0, 7); g.fill() });
  // cabeca
  c.save(); c.translate(6, -64 + br); c.rotate((q.tilt || 0) * D2R); c.scale(1.22, 1.22);
  const H = [[-14, 2], [-14, -10], [-4, -18], [10, -17], [17, -6], [15, 8], [2, 13], [-10, 10]];
  aBlob(c, H, PAP.body, 4.2, .18, (g) => { g.fillStyle = PAP.head; g.beginPath(); g.ellipse(8, -6, 12, 14, 0, 0, 7); g.fill() });
  // bico (de baixo abre na fala)
  c.save(); c.translate(15, 2); c.rotate(m * .5);
  c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(8, 2, 10, 6); c.quadraticCurveTo(4, 8, 0, 6); c.closePath(); c.fillStyle = PAP.beakD; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.8; c.stroke(); c.restore();
  c.beginPath(); c.moveTo(13, -6); c.quadraticCurveTo(26, -8, 27, 4); c.quadraticCurveTo(26, 10, 22, 9); c.quadraticCurveTo(22, 3, 14, 3); c.closePath(); c.fillStyle = PAP.beak; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke();
  oval(c, 8, -6, 7.5, 7.5, '#fff', 1.6);
  cEye(c, 8, -6, 4.6, 5, { look: q.look, iris: '#f5b030', slit: 0, dil: E.dil, lid: E.lid, ang: E.ang, blink: q.blink, lidCol: PAP.head, ir: .8 });
  if (E.br[0]) brow(c, 8, -15, 9, E.br[0] * .7, 1, E.br[1] * .5);
  // topete
  c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = PAP.body; c.beginPath(); c.moveTo(-6, -16); c.quadraticCurveTo(-8, -28, 2, -26); c.quadraticCurveTo(-2, -22, 2, -17); c.closePath(); c.fill(); c.stroke();
  c.restore();
  // asa de ca: dobrada, batendo, ou apontando (point: a asa estica para a frente como um braco)
  c.save(); c.translate(-2, q.point ? -42 : -48);
  if (q.point) { c.scale(1, 1); c.save(); c.rotate(lerp(10, -78, q.point) * D2R); c.scale(.72, 1); papWing(c, 0, q.point * .5, false); c.restore() }
  else if (q.flap || fly) papWing(c, lerp(fly ? -160 : -96, -10, (Math.sin(t * 26 + .4) + 1) / 2), 1, false);
  else papWing(c, 14 + (q.wing || 0), 0, false);
  c.restore();
  c.restore();
}

// ================================================================ o prefeito e os funcionarios (bonecos humanos)
Object.assign(CHARS, {
  prefeito: { shirt: '#2d3e66', shirt2: '#22304f', pants: '#22304f', skin: '#f2e2cf', hair: 'arthur', h: 1.72, tie: 1, stache: 1, belly: 1 },
  func1:    { shirt: '#f3f0e8', shirt2: '#dcd8ce', pants: '#3a3f4f', skin: '#eed8bf', hair: 'short', h: 1.74, tie: 1, glasses: 1 },
  func2:    { shirt: '#9bc4e8', shirt2: '#7fa9d0', pants: '#9bc4e8', skin: '#f3e6d6', hair: 'bun', h: 1.62, dress: 1 },
  func3:    { shirt: '#f2c879', shirt2: '#d8ac5c', pants: '#4a4440', skin: '#e6c9a8', hair: 'curly', h: 1.7, tie: 1 },
});

// ================================================================ ator dos animais no cenario
const ANI_VOZ = { cat: 'maranhao', snake: 'julia', ele: 'elefante', pap: 'papagaio', onca: null };
const ANI_DRAW = { cat: drawCat, snake: drawSnake, ele: drawEle, onca: drawOnca, pap: drawPap };
const ANI_HEAD = { cat: 80, snake: 60, ele: 420, onca: 120, pap: 64 };   // altura da cabeca (unidades), para o zoom das piadas
function ANI(n, kind, at, p, o = {}) {
  const T = o.T, key = o.voz !== undefined ? o.voz : ANI_VOZ[kind], q = { ...p }, sd = o.seed ?? kind.length * 13 + 5;
  if (T != null && key && !INGAP && o.autoTalk !== 0 && spkAt(T) == key) q.mouth = Math.max(q.mouth || 0, lip(T, o.lipk || 1.15));
  if (!o.noBlink && !(kind == 'cat' && q.ex == 'sleep')) q.blink = Math.max(q.blink || 0, blinkAt(CLK + sd, sd));
  const z = o.z ?? (o.sc ? 0 : groundZ(n, at[0], at[1]));
  const a = { ch: null, ani: kind, key, at, z, front: o.front, sc: o.sc, s: o.s, headH: ANI_HEAD[kind] * (o.k || 1) * (q.mode == 'up' ? 1.05 : 1), draw: () => {
    const pr = o.sc || proj(n, at[0], at[1], z), s = (o.s || pxm(n, at[0], at[1]) * 1.75 / 285) * (o.k || 1);
    X.save(); if (o.clipFn) o.clipFn(pr, s); X.translate(pr[0], pr[1]); if (o.rot) X.rotate(o.rot * D2R); X.scale(s * (o.dir || 1), s);
    if (o.alpha != null) X.globalAlpha = o.alpha;
    ANI_DRAW[kind](X, q, CLK, { seed: sd, noShadow: o.noShadow });
    X.restore();
    if (o.after) o.after(pr, s);
  } };
  return a;
}
const MAR_K = .75;   // tamanho do Maranhao em todas as cenas (gato de ~55 cm sentado, ate a ponta das orelhas)
const MAR = (n, at, T, p, o = {}) => ANI(n, 'cat', at, catPose(p), { T, ...o, k: (o.k ?? 1) * MAR_K });
const JUL = (n, at, T, p, o = {}) => ANI(n, 'snake', at, snakePose(p), { T, ...o });
const ELF = (n, at, T, p, o = {}) => ANI(n, 'ele', at, elePose(p), { T, ...o });
const ONC_ = (n, at, T, p, o = {}) => ANI(n, 'onca', at, oncaPose(p), { T, ...o });
const PAPA = (n, at, T, p, o = {}) => ANI(n, 'pap', at, papPose(p), { T, ...o });
