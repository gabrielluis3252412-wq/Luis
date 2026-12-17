// ===================== PERSONAGENS PALITO (rig 2D em canvas) =====================
// Unidades do rig: pes na origem, y para baixo; altura total ~300 u (topo da cabeca em y=-282).
// Angulos em graus no espaco da tela: 0 = para baixo, 90 = para a frente (+x), 180 = para cima.
// O personagem e desenhado olhando para a direita (dir=1); dir=-1 espelha.
const INK = '#141418', LW = 6.5;
const CHARS = {
  ethan:  { shirt: '#2f6fd6', shirt2: '#2559b0', pants: '#1f2533', skin: '#f6f3ec', hair: 'ethan', h: 1.78 },
  arthur: { shirt: '#8b8f96', shirt2: '#6f737a', pants: '#3b352f', skin: '#f2eee6', hair: 'arthur', h: 1.72, glasses: 1, stache: 1 },
  emily:  { shirt: '#e3679a', shirt2: '#c4507f', pants: '#2d3550', skin: '#f6f3ec', hair: 'emily', h: 1.66 },
  noah:   { shirt: '#43a0f0', shirt2: '#2f86d2', pants: '#3a3f4f', skin: '#f6f3ec', hair: 'noah', h: 1.18, kid: 1 },
  lily:   { shirt: '#ff7fbd', shirt2: '#e862a2', pants: '#ff7fbd', skin: '#f6f3ec', hair: 'lily', h: 1.05, kid: 1, dress: 1 },
  margaret: { shirt: '#9a86b8', shirt2: '#7f6c9e', pants: '#585460', skin: '#f2eee6', hair: 'margaret', h: 1.6, glasses: 1, dress: 1 },
  zombie: { shirt: '#6d6a5c', shirt2: '#4f4c40', pants: '#2f2c28', skin: '#8fae62', hair: 'zombie', h: 1.8, zombie: 1 },
  zombie2:{ shirt: '#7a3b34', shirt2: '#5a2a25', pants: '#27303a', skin: '#86a65c', hair: 'zombie2', h: 1.74, zombie: 1 },
  zombie3:{ shirt: '#3e5a6e', shirt2: '#2d4252', pants: '#3a2f25', skin: '#9bb86e', hair: 'zombie3', h: 1.7, zombie: 1 },
  watcher:{ shirt: '#2a2a2e', shirt2: '#1b1b1f', pants: '#18181b', skin: '#d9d6cf', hair: 'none', h: 1.85, gas: 1 },
  // episodio 2
  daniel: { shirt: '#5f6a42', shirt2: '#4a5433', pants: '#3d3b36', skin: '#efe7da', hair: 'daniel', h: 1.8, jacket: 1, dirt: 1, stubble: 1, bags: 1, packCol: '#6b5236', packCol2: '#574229' },
  uni1:   { shirt: '#2e3644', shirt2: '#232a36', pants: '#20242c', skin: '#f2ece2', hair: 'cap', h: 1.84, uniform: 1, radio: 1 },
  uni2:   { shirt: '#2e3644', shirt2: '#232a36', pants: '#20242c', skin: '#ece4d6', hair: 'cap', h: 1.78, uniform: 1, stache2: 1 },
  uni3:   { shirt: '#2e3644', shirt2: '#232a36', pants: '#20242c', skin: '#f4eee4', hair: 'cap', h: 1.81, uniform: 1 },
  surv1:  { shirt: '#c27a34', shirt2: '#a3652a', pants: '#3a3d47', skin: '#f3ede2', hair: 'short', h: 1.76, dirt: 1 },
  surv2:  { shirt: '#4f8a6a', shirt2: '#3f7156', pants: '#33384a', skin: '#f6f0e6', hair: 'emily', h: 1.66 },
  surv3:  { shirt: '#7d6aa6', shirt2: '#66568a', pants: '#4a4652', skin: '#f2ece2', hair: 'margaret', h: 1.6, dress: 1, glasses: 1 },
  surv4:  { shirt: '#6a7fa8', shirt2: '#56688b', pants: '#2e2f33', skin: '#efe8dc', hair: 'arthur', h: 1.74 },
  creature: { shirt: '#bfc2b8', pants: '#bfc2b8', skin: '#bfc2b8', hair: 'none', h: 1.4, creature: 1, noBlink: 1 },
};
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = t => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t), eio = t => { t = clamp(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 };
const eout = t => 1 - Math.pow(1 - clamp(t), 3), ein = t => Math.pow(clamp(t), 3);
const back = t => { t = clamp(t); const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) };   // overshoot
const D2R = Math.PI / 180, sn = a => Math.sin(a * D2R), cs = a => Math.cos(a * D2R);
const hexrgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mixc = (a, b, t) => { const A = hexrgb(a), B = hexrgb(b); return 'rgb(' + A.map((x, i) => Math.round(lerp(x, B[i], t))).join(',') + ')' };
function hsh(n) { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x) }
function noise1(t, s = 0) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hsh(i + s * 57), hsh(i + 1 + s * 57), u) * 2 - 1 }

// ---------------- pose base ----------------
function P0() { return { lean: 0, squash: 0, bob: 0, turn: .25, tilt: 0, headX: 0, headY: 0,
  b: [8, 10], f: [-8, -10], lb: [4, 0], lf: [-4, 0], ex: 'neutral', mouth: 0, blink: 0, look: [0, 0], tears: 0, sweat: 0,
  hold: null, holdB: null, over: null, back: 0, mask: 0, pack: 0, inf: 0, shake: 0, air: 0, sit: 0 } }
function mixPose(A, B, t) {
  const o = { ...A };
  for (const k of ['lean', 'squash', 'bob', 'turn', 'tilt', 'headX', 'headY', 'mouth', 'blink', 'tears', 'sweat', 'mask', 'pack', 'inf', 'shake', 'air', 'sit'])
    if (typeof B[k] == 'number') o[k] = lerp(A[k] || 0, B[k], t);
  for (const k of ['b', 'f', 'lb', 'lf', 'look']) if (B[k]) {
    const a = A[k], b = B[k];
    if (a.to || b.to) { const pa = a.to ? a.to : null, pb = b.to ? b.to : null;
      if (pa && pb) o[k] = { to: [lerp(pa[0], pb[0], t), lerp(pa[1], pb[1], t)], bend: b.bend ?? a.bend };
      else if (k == 'b' || k == 'f') {   // angulos com alvo: mistura em angulos (antes trocava de uma vez no meio)
        const sd = k == 'b' ? -1 : 1, x = armAng(A._ch || B._ch || 'ethan', A, sd), y = armAng(A._ch || B._ch || 'ethan', B, sd);
        o[k] = t <= 0 ? a : t >= 1 ? b : [lerp(x[0], angWrap(y[0], x[0]), t), lerp(x[1], angWrap(y[1], x[1]), t)] }
      else o[k] = t < .5 ? a : b; }
    else o[k] = [lerp(a[0], b[0], t), lerp(a[1], b[1], t)] }
  if (A._walk || B._walk) o._walk = lerp(A._walk || 0, B._walk || 0, t);
  if (t > .5) { for (const k of ['ex', 'hold', 'holdB', 'over', 'back']) if (B[k] !== undefined) o[k] = B[k] }
  return o;
}

// braco em angulos [ombro, cotovelo], mesmo calculo do drawChar: permite misturar uma pose de angulos com uma de alvo (IK)
// sem salto, e e a base da suavizacao de poses no tempo (main.js) e dos gestos espontaneos
function armAng(ch, p, side) {
  const a = side < 0 ? p.b : p.f; if (!a || !a.to) return a;
  const C = CHARS[ch] || {}, Z = !!C.zombie, kid = C.kid, A1 = kid ? 30 : (Z ? 48 : 42), A2 = kid ? 28 : (Z ? 47 : 40);
  const bodyH = kid ? 64 : 92, bodyW = kid ? 30 : 34, turn = clamp(p.turn ?? .25, -1, 1), kk = kid ? .62 : 1;
  const shY = -(bodyH * .84), shX = (bodyW - 6) * (1 - Math.abs(turn) * .35), sx = side * shX + turn * 6;
  return ik(sx, shY, a.to[0] * kk, a.to[1] * kk, A1, A2, a.bend ?? (side > 0 ? -1 : 1));
}
const angWrap = (a, ref) => { let d = a - ref; d -= 360 * Math.round(d / 360); return ref + d };
// ---------------- partes ----------------
function seg(c, x, y, a, L) { return [x + sn(a) * L, y + cs(a) * L] }
function ik(sx, sy, tx, ty, L1, L2, bend) {   // 2 ossos: devolve [a1, a2]
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy); d = Math.min(Math.max(d, Math.abs(L1 - L2) + .5), L1 + L2 - .5);
  const th = Math.atan2(dx, dy) / D2R, al = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) / D2R;
  const a1 = th + (bend || 1) * al; const ex = sx + sn(a1) * L1, ey = sy + cs(a1) * L1; const a = Math.atan2(tx - ex, ty - ey) / D2R;
  let a2 = a - a1; while (a2 > 180) a2 -= 360; while (a2 < -180) a2 += 360; return [a1, a2];
}
function limb(c, x, y, a1, a2, L1, L2, w, col) {
  const [ex, ey] = seg(c, x, y, a1, L1), [hx, hy] = seg(c, ex, ey, a1 + a2, L2);
  c.strokeStyle = col || INK; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(x, y); c.lineTo(ex, ey); c.lineTo(hx, hy); c.stroke(); return [hx, hy, a1 + a2];
}
function blob(c, x, y, rx, ry, k, seed, amp) {   // contorno irregular (zumbi)
  c.beginPath();
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2, r = 1 + amp * noise1(i * .55, seed) + (k ? amp * .6 * Math.sin(a * 3 + seed) : 0);
    const px = x + Math.cos(a) * rx * r, py = y + Math.sin(a) * ry * r; i ? c.lineTo(px, py) : c.moveTo(px, py) } c.closePath();
}
function eyeShape(c, x, y, o) {
  // o: {open, big, px, py, kind}
  const op = clamp(o.open, 0, 1);
  if (o.kind == 'closedHappy') { c.strokeStyle = INK; c.lineWidth = 4.2; c.beginPath(); c.arc(x, y + 3, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return }
  if (o.kind == 'squeeze') { c.strokeStyle = INK; c.lineWidth = 4.2; c.beginPath(); c.moveTo(x - 7, y - 5); c.lineTo(x + 5 * o.side, y); c.lineTo(x - 7, y + 5); c.stroke(); return }
  if (op < .12) { c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 7, y + 1); c.quadraticCurveTo(x, y + 4, x + 7, y + 1); c.stroke(); return }
  if (o.big) {
    c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); c.ellipse(x, y, 10.5, 12.5 * op, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = INK; c.beginPath(); c.arc(x + o.px * 4, y + o.py * 4, 4, 0, 7); c.fill();
  } else {
    c.fillStyle = INK; c.beginPath(); c.ellipse(x + o.px * 2.5, y + o.py * 2, 6.2, 8.6 * op, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + o.px * 2.5 + 2.2, y + o.py * 2 - 3.2 * op, 2.1, 0, 7); c.fill();
  }
}
const EX = { // brow: [inner dy, outer dy] (negativo = sobe), mouth kind, eye mods
  neutral: { br: [0, 0], mo: 'line' }, happy: { br: [-3, -3], mo: 'smile' }, sad: { br: [-7, 3], mo: 'frown', eye: .85 },
  scared: { br: [-9, -1], mo: 'o', big: 1 }, shock: { br: [-12, -10], mo: 'O', big: 1 }, angry: { br: [6, -4], mo: 'grit' },
  worried: { br: [-6, 1], mo: 'wavy' }, sleepy: { br: [2, 2], mo: 'line', eye: .35 }, cry: { br: [-8, 4], mo: 'cry', eye: .6 },
  determined: { br: [4, -2], mo: 'firm' }, relief: { br: [-4, -1], mo: 'smile', eye: 0, eyek: 'closedHappy' }, pain: { br: [6, -2], mo: 'grit', eyek: 'squeeze' },
  whisper: { br: [-6, 0], mo: 'o', big: 0 }, confused: { br: [-6, 4], mo: 'wavy', asym: 1 }, smile: { br: [-2, -1], mo: 'smile2' }, sorrow: { br: [-6, 3], mo: 'line', eye: .7 },
  zombie: { br: [7, -6], mo: 'zombie' }, empty: { br: [0, 0], mo: 'slack', eye: 1 },
  tired: { br: [-3, 3], mo: 'line', eye: .72 }, suspicious: { br: [6, -3], mo: 'firm', eye: .62 }, stern: { br: [7, -2], mo: 'firm', eye: .85 },
};

function drawHair(c, kind, hx, turn, back) {
  c.strokeStyle = INK; c.lineWidth = 4;
  if (kind == 'ethan' && !back) {   // topete curto castanho-escuro
    c.fillStyle = '#3a2618'; c.beginPath();
    c.moveTo(hx - 40, -262); c.quadraticCurveTo(hx - 38, -292, hx - 8, -294); c.quadraticCurveTo(hx + 10, -306, hx + 26, -292);
    c.quadraticCurveTo(hx + 44, -286, hx + 46, -262); c.quadraticCurveTo(hx + 30, -276, hx + 14, -272); c.quadraticCurveTo(hx - 4, -282, hx - 18, -270); c.quadraticCurveTo(hx - 30, -268, hx - 40, -262); c.closePath(); c.fill(); c.stroke();
  }
  if (kind == 'ethanBack') { c.fillStyle = '#3a2618'; c.beginPath(); c.ellipse(0, -255, 50, 36, 0, Math.PI, 0); c.quadraticCurveTo(40, -230, 0, -232); c.quadraticCurveTo(-40, -230, -50, -255); c.fill(); c.stroke() }
  if (kind == 'noah' && !back) {
    c.fillStyle = '#6b4424'; c.beginPath(); c.moveTo(hx - 44, -256); c.quadraticCurveTo(hx - 40, -296, hx, -292); c.quadraticCurveTo(hx + 40, -296, hx + 46, -258); c.quadraticCurveTo(hx + 20, -270, hx, -266); c.quadraticCurveTo(hx - 22, -272, hx - 44, -256); c.fill(); c.stroke();
  }
  if (kind == 'arthur' && !back) { // careca no topo, cabelo grisalho nas laterais
    c.fillStyle = '#c9c9cc';
    for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 44, -244, 11, 20, s * .3, 0, 7); c.fill(); c.stroke() }
  }
  if (kind == 'emily') {
    c.fillStyle = '#5a3420';
    if (back) { c.beginPath(); c.moveTo(hx - 50, -250); c.quadraticCurveTo(hx - 62, -170, hx - 44, -150); c.lineTo(hx + 44, -150); c.quadraticCurveTo(hx + 62, -170, hx + 50, -250); c.closePath(); c.fill(); c.stroke() }
    else { c.beginPath(); c.moveTo(hx - 52, -236); c.quadraticCurveTo(hx - 52, -298, hx + 4, -292); c.quadraticCurveTo(hx + 54, -290, hx + 52, -236); c.quadraticCurveTo(hx + 30, -278, hx - 8, -262); c.quadraticCurveTo(hx - 34, -258, hx - 52, -236); c.fill(); c.stroke() }
  }
  if (kind == 'lily') {
    c.fillStyle = '#7a4a22';
    if (back) { for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 58, -230, 14, 22, s * .4, 0, 7); c.fill(); c.stroke() } }
    else { c.beginPath(); c.moveTo(hx - 48, -244); c.quadraticCurveTo(hx - 44, -294, hx, -292); c.quadraticCurveTo(hx + 46, -294, hx + 48, -244); c.quadraticCurveTo(hx + 10, -276, hx - 48, -244); c.fill(); c.stroke();
      c.fillStyle = '#ff4f9a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(hx + s * 46, -262, 7, 0, 7); c.fill(); c.stroke() } }
  }
  if (kind == 'margaret') {
    c.fillStyle = '#d0cfd4';
    if (back) { c.beginPath(); c.arc(hx, -292, 20, 0, 7); c.fill(); c.stroke() }
    else { c.beginPath(); c.moveTo(hx - 50, -238); c.quadraticCurveTo(hx - 48, -292, hx, -290); c.quadraticCurveTo(hx + 50, -292, hx + 50, -238); c.quadraticCurveTo(hx + 26, -272, hx, -266); c.quadraticCurveTo(hx - 26, -272, hx - 50, -238); c.fill(); c.stroke() }
  }
  drawHair2(c, kind, hx, turn, back);
  if (kind.startsWith('zombie') && !back) {   // tufos ralos e escuros
    c.strokeStyle = '#2a2a22'; c.lineWidth = 3.5;
    const n = kind == 'zombie2' ? 7 : 5;
    for (let i = 0; i < n; i++) { const x = hx - 26 + i * 52 / (n - 1); c.beginPath(); c.moveTo(x, -276); c.lineTo(x + noise1(i, 3) * 8, -296 - hsh(i) * 10); c.stroke() }
  }
}

// mascara de protecao (respirador)
function drawMask(c, hx, turn, k) {
  if (k <= 0) return; c.save(); c.globalAlpha = Math.min(1, k * 1.5);
  const y0 = -214 + (1 - k) * 60;
  c.strokeStyle = INK; c.lineWidth = 3.6;
  c.strokeStyle = '#26272b'; c.lineWidth = 5; c.beginPath(); c.moveTo(hx - 46, y0 - 6); c.quadraticCurveTo(hx - 52, -250, hx - 48, -262); c.stroke(); c.beginPath(); c.moveTo(hx + 46, y0 - 6); c.quadraticCurveTo(hx + 52, -250, hx + 48, -262); c.stroke();
  c.strokeStyle = INK; c.lineWidth = 3.6;
  c.fillStyle = '#4b4f57'; c.beginPath(); c.moveTo(hx - 34, y0 - 12); c.quadraticCurveTo(hx, y0 - 24, hx + 34, y0 - 12); c.quadraticCurveTo(hx + 30, y0 + 24, hx, y0 + 26); c.quadraticCurveTo(hx - 30, y0 + 24, hx - 34, y0 - 12); c.fill(); c.stroke();
  c.fillStyle = '#2d3036'; c.beginPath(); c.ellipse(hx, y0 + 8, 12, 9, 0, 0, 7); c.fill(); c.stroke();
  for (const s of [-1, 1]) { c.fillStyle = '#c7a43a'; c.beginPath(); c.ellipse(hx + s * 32 + turn * 6, y0 + 8, 12, 15, s * .25, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; for (let j = -1; j <= 1; j++) { c.beginPath(); c.moveTo(hx + s * 32 + turn * 6 - 7, y0 + 8 + j * 5); c.lineTo(hx + s * 32 + turn * 6 + 7, y0 + 8 + j * 5); c.stroke() } c.strokeStyle = INK; c.lineWidth = 3.6 }
  c.restore();
}

function drawPack(c, k, turn, C = {}) {  // mochila atras do corpo
  if (k <= 0) return;
  c.save(); c.globalAlpha = Math.min(1, k * 2); c.fillStyle = C.packCol || '#4e5d33'; c.strokeStyle = INK; c.lineWidth = 4;
  const ox = -22 * turn - 6;
  c.beginPath(); c.roundRect(ox - 38, -96, 76, 84, 16); c.fill(); c.stroke();
  c.fillStyle = C.packCol2 || '#3f4c28'; c.beginPath(); c.roundRect(ox - 28, -56, 56, 36, 9); c.fill(); c.stroke();
  c.restore();
}

// ---------------- desenho do personagem ----------------
// ch: chave em CHARS; p: pose; t: tempo (para ruido); o: {seed}
function drawChar(c, ch, p, t, o = {}) {
  const C = CHARS[ch], Z = !!C.zombie, kid = C.kid;
  if (C.creature) return drawCreature(c, p, t, o);
  const sd = o.seed || 0;
  let skin = C.skin;
  if (p.inf > 0 && !Z) skin = mixc('#f2eee6', '#8fae62', clamp(p.inf));
  const turn = clamp(p.turn, -1, 1);
  // proporcoes (criancas: cabeca relativamente maior)
  const L1 = kid ? 30 : 48, L2 = kid ? 30 : 47, A1 = kid ? 30 : (Z ? 48 : 42), A2 = kid ? 28 : (Z ? 47 : 40);
  const hipY = kid ? -60 : -95, bodyH = kid ? 64 : 92, bodyW = kid ? 30 : 34, headR = kid ? 46 : 50;
  // pes no chao: calcula a altura do quadril a partir das pernas
  const leg = a => [sn(a[0]) * L1 + sn(a[0] + a[1]) * L2, cs(a[0]) * L1 + cs(a[0] + a[1]) * L2];
  const kk = kid ? .62 : 1;  // alvos dos bracos sao dados para adulto; criancas escalam
  const fb = leg(p.lb), ff = leg(p.lf);
  const drop = Math.max(fb[1], ff[1]);
  const hy = -drop - p.air;             // y do quadril
  const sq = 1 + p.squash * .12, bob = p.bob;
  c.save();
  c.translate(0, 0);
  // sombra de contato
  if (!o.noShadow) { c.save(); c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(0, 2, (kid ? 38 : 52) * (1 + p.sit * .6), 9, 0, 0, 7); c.fill(); c.restore() }
  else if (!p.sit) {   // contato de cada pe: escurece mais quando o pe esta apoiado
    const hx0 = 12 * (1 - Math.abs(clamp(p.turn, -1, 1)) * .5);
    for (const [ft, x0] of [[fb, -hx0], [ff, hx0]]) { const hgt = Math.max(0, drop - ft[1] + p.air), a = .42 * clamp(1 - hgt / 26);
      if (a > .01) { const R = kid ? 15 : 21; c.save(); c.translate(x0 + ft[0] + 5, 2); c.scale(1, .3); const g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); c.restore() } } }
  const shake = p.shake ? [noise1(t * 30, 1 + sd) * p.shake * 5, noise1(t * 30, 2 + sd) * p.shake * 3] : [0, 0];
  c.translate(shake[0], shake[1]);
  // ----- pernas -----
  const legCol = C.dress ? INK : C.pants;
  const hipX = 12 * (1 - Math.abs(turn) * .5);
  const drawLeg = (a, x) => { const [fx, fy, fa] = limb(c, x, hy + bob * .3, a[0], a[1], L1, L2, kid ? 6 : 7.5, legCol == INK ? INK : '#17171c');
    c.fillStyle = INK; c.beginPath(); c.ellipse(fx + 6, fy + 1, kid ? 9 : 12, kid ? 4.5 : 5.5, 0, 0, 7); c.fill() };
  // corpo transformado (lean)
  const torso = (fn) => { c.save(); c.translate(0, hy + bob); c.rotate(p.lean * D2R); c.scale(1 / Math.sqrt(sq), sq); fn(); c.restore() };
  // braco de tras (atras do corpo)
  const shY = -(bodyH * .84), shX = (bodyW - 6) * (1 - Math.abs(turn) * .35);
  const arm = (a, side, holdItem) => {
    const sx = side * shX + turn * 6;
    if (a && a.to) a = ik(sx, shY, a.to[0] * kk, a.to[1] * kk, A1, A2, a.bend ?? (side > 0 ? -1 : 1));
    const [hx2, hy2, ha] = limb(c, sx, shY, a[0], a[1], A1, A2, Z ? 6 : 6, Z ? '#24261c' : INK);
    if (holdItem) { c.save(); c.translate(hx2, hy2); c.rotate(-(ha) * D2R * 0); drawProp(c, holdItem, t, side); c.restore() }
    if (Z) { c.strokeStyle = '#24261c'; c.lineWidth = 3; for (const d of [-25, 0, 25]) { const [cx2, cy2] = seg(c, hx2, hy2, ha + d, 12); c.beginPath(); c.moveTo(hx2, hy2); c.lineTo(cx2, cy2); c.stroke() } }
    else { c.fillStyle = skin; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.arc(hx2, hy2, kid ? 6 : 7.5, 0, 7); c.fill(); c.stroke() }
  };
  // ordem: perna de tras, braco de tras, mochila, perna da frente, corpo, braco da frente, cabeca
  drawLeg(p.lb, -hipX);
  torso(() => { if (p.over != 'both') arm(p.b, -1, p.holdB); drawPack(c, p.pack, turn, C) });
  drawLeg(p.lf, hipX);
  torso(() => {
    // corpo em "feijao"
    const w = bodyW * (1 - Math.abs(turn) * .12), top = -bodyH, bot = 0;
    c.fillStyle = C.shirt; c.strokeStyle = INK; c.lineWidth = 4.5;
    c.beginPath();
    if (Z) {  // camisa rasgada, ombros desiguais
      c.moveTo(-w + 2, top + 14); c.quadraticCurveTo(-w * .2, top - 6 + 6, w, top + 8);
      c.quadraticCurveTo(w + 8, -bodyH * .4, w - 2, bot - 8);
      for (let i = 0; i <= 6; i++) c.lineTo(w - 2 - i * (2 * w - 4) / 6, bot - 4 + (i % 2 ? 9 : -2));
      c.quadraticCurveTo(-w - 8, -bodyH * .4, -w + 2, top + 14);
    } else if (C.dress) {
      c.moveTo(-w * .8, top + 8); c.quadraticCurveTo(0, top - 6, w * .8, top + 8); c.lineTo(w * 1.25, bot + 6); c.quadraticCurveTo(0, bot + 14, -w * 1.25, bot + 6); c.closePath();
    } else {
      c.moveTo(0, top); c.bezierCurveTo(w * 1.05, top, w * 1.12, top + bodyH * .35, w, top + bodyH * .7); c.bezierCurveTo(w * .95, bot + 4, -w * .95, bot + 4, -w, top + bodyH * .7);
      c.bezierCurveTo(-w * 1.12, top + bodyH * .35, -w * 1.05, top, 0, top);
    }
    c.closePath(); c.fill();
    // sombreamento do volume
    const g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.45, 'rgba(255,255,255,.06)'); g.addColorStop(1, 'rgba(0,0,0,.22)');
    c.fillStyle = g; c.fill();
    if (!C.dress && !Z) { c.save(); c.clip(); c.fillStyle = C.pants; c.fillRect(-w - 10, -bodyH * .2, 2 * w + 20, bodyH * .4); c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-w - 10, -bodyH * .2, 2 * w + 20, 3); c.restore() }
    if (Z) { c.save(); c.clip(); c.fillStyle = 'rgba(60,20,10,.35)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-w * .5 + hsh(i + 3) * w, -bodyH * .7 + hsh(i) * bodyH * .6, 6 + hsh(i + 9) * 8, 4 + hsh(i + 1) * 5, i, 0, 7); c.fill() } c.restore() }
    c.strokeStyle = INK; c.lineWidth = 4.5; c.stroke();
    if (ch == 'arthur') { c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(-w * .8, top + i * bodyH * .16); c.lineTo(w * .8, top + i * bodyH * .16); c.stroke() }
      c.fillStyle = '#e8e4da'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, top + 2); c.lineTo(0, top + 16); c.lineTo(12, top + 2); c.closePath(); c.fill(); c.stroke() }
    if (ch == 'ethan') { c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, top + 4); c.lineTo(0, -bodyH * .22); c.stroke(); c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(4, top + 20 + i * 16, 2.2, 0, 7); c.fill() } }
    torsoExtra(c, ch, C, p, w, top, bodyH, turn, t);
    if (p.pack > 0) { c.strokeStyle = '#2b3319'; c.lineWidth = 7; c.globalAlpha = Math.min(1, p.pack * 2); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * w * .55 + turn * 8, top + 4); c.quadraticCurveTo(s * w * .7 + turn * 8, top + bodyH * .4, s * w * .5 + turn * 8, top + bodyH * .7); c.stroke() } c.globalAlpha = 1 }
    if (!p.over) arm(p.f, 1, p.hold);
    // ----- cabeca -----
    c.save();
    c.translate(p.headX + turn * 4, top + 6 + p.headY);   // pescoco
    c.rotate(p.tilt * D2R);
    c.translate(0, 235 - headR * .92);                     // a cabeca e desenhada com centro em y=-235
    const hx = turn * 20;                    // deslocamento do rosto ao virar
    drawHair(c, C.hair, hx * .4, turn, true);
    // cabeca
    c.fillStyle = skin; c.strokeStyle = INK; c.lineWidth = 4.6;
    if (Z) { blob(c, 0, -235, headR * 1.02, headR * .98, 1, sd + 4, .07); }
    else { c.beginPath(); c.ellipse(0, -235, headR * 1.03, headR, 0, 0, 7) }
    c.fill();
    const hg = c.createRadialGradient(-headR * .35, -235 - headR * .4, headR * .1, 0, -235, headR * 1.05); hg.addColorStop(0, 'rgba(255,255,255,.35)'); hg.addColorStop(.6, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(0,0,0,.16)');
    c.fillStyle = hg; c.fill();
    if (Z || p.inf > .4) { c.save(); c.clip(); c.globalAlpha = Z ? 1 : (p.inf - .4) / .6; c.fillStyle = 'rgba(70,90,40,.55)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(-30 + hsh(i + sd) * 60, -260 + hsh(i + 7 + sd) * 50, 6 + hsh(i + 2) * 9, 4 + hsh(i + 4) * 6, i, 0, 7); c.fill() }
      c.strokeStyle = 'rgba(60,20,40,.5)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-40 + i * 22, -205); c.lineTo(-36 + i * 22 + noise1(i, 2) * 8, -222); c.lineTo(-42 + i * 22, -238); c.stroke() } c.restore() }
    c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke();
    if (C.hair == 'arthur' && !Z) { // calvicie + bigode
    }
    drawHair(c, C.hair, hx * .4, turn, false);
    if (p.back) { drawHair(c, { ethan: 'ethanBack', daniel: 'danielBack', cap: 'capBack', short: 'shortBack', ...(typeof HAIR_BACK3 != 'undefined' ? HAIR_BACK3 : {}) }[C.hair] || C.hair, 0, 0, false); if (p.mask > 0) { c.strokeStyle = '#26272b'; c.lineWidth = 6; c.beginPath(); c.moveTo(-50, -236); c.quadraticCurveTo(0, -226, 50, -236); c.stroke() } c.restore(); return }
    if (C.gas) {   // mascara de gas: capuz escuro, lentes redondas com brilho vermelho, filtro
      c.fillStyle = '#1d1e22'; c.beginPath(); c.ellipse(0, -238, headR * 1.08, headR * 1.05, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#34363c'; c.beginPath(); c.ellipse(hx, -226, headR * .78, headR * .72, 0, 0, 7); c.fill(); c.stroke();
      for (const s of [-1, 1]) { const x = hx + s * 19; c.fillStyle = '#0c0c0e'; c.beginPath(); c.arc(x, -240, 14, 0, 7); c.fill(); c.strokeStyle = '#6b6e76'; c.lineWidth = 4; c.stroke();
        const g = c.createRadialGradient(x, -240, 0, x, -240, 22); g.addColorStop(0, `rgba(255,40,30,${.9 * (p.glowE ?? 1)})`); g.addColorStop(.45, `rgba(255,40,30,${.35 * (p.glowE ?? 1)})`); g.addColorStop(1, 'rgba(255,40,30,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, -240, 22, 0, 7); c.fill() }
      c.fillStyle = '#4a4d55'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.roundRect(hx - 13 + turn * 6, -214, 26, 30, 6); c.fill(); c.stroke();
      c.strokeStyle = '#2a2b30'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(hx - 9 + turn * 6, -206 + i * 8); c.lineTo(hx + 9 + turn * 6, -206 + i * 8); c.stroke() }
      c.restore(); if (p.over) { if (p.over == 'both') arm(p.b, -1, p.holdB); arm(p.f, 1, p.hold) } return }
    // rosto
    const E = EX[Z ? 'zombie' : (p.inf > .7 ? 'empty' : p.ex)] || EX.neutral;
    const ey = -240, eyeD = 17 * (1 - Math.abs(turn) * .25);
    const op = (E.eye ?? 1) * (1 - p.blink);
    if (Z || p.inf > .7) {   // olhos fundos e vazios
      for (const s of [-1, 1]) { const x = hx + s * eyeD; c.fillStyle = 'rgba(30,35,20,.85)'; c.beginPath(); c.ellipse(x, ey, 10, 11, 0, 0, 7); c.fill();
        c.fillStyle = Z ? '#ffd23a' : '#e8f0c8'; c.beginPath(); c.arc(x + p.look[0] * 2, ey + 1, Z ? 3 : 2.6, 0, 7); c.fill();
        if (Z) { const gl = c.createRadialGradient(x, ey, 0, x, ey, 12); gl.addColorStop(0, 'rgba(255,200,60,.5)'); gl.addColorStop(1, 'rgba(255,200,60,0)'); c.fillStyle = gl; c.beginPath(); c.arc(x, ey, 12, 0, 7); c.fill() } }
    } else {
      for (const s of [-1, 1]) eyeShape(c, hx + s * eyeD, ey, { open: op, big: E.big, px: p.look[0], py: p.look[1], kind: E.eyek, side: s });
    }
    // sobrancelhas
    if (!(C.hair == 'margaret' && false)) {
      c.strokeStyle = Z ? '#2b2e1e' : (C.hair == 'arthur' || C.hair == 'margaret' ? '#7d7d82' : INK); c.lineWidth = C.hair == 'arthur' ? 6 : 4.6; c.lineCap = 'round';
      for (const s of [-1, 1]) { const asym = E.asym && s > 0 ? -6 : 0; c.beginPath(); c.moveTo(hx + s * (eyeD - 10), ey - 18 + E.br[0] + asym); c.lineTo(hx + s * (eyeD + 9), ey - 18 + E.br[1] + asym); c.stroke() }
    }
    if (C.glasses && !Z && p.inf < .7) { c.strokeStyle = '#3a3026'; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.arc(hx + s * eyeD, ey, 13, 0, 7); c.stroke() } c.beginPath(); c.moveTo(hx - eyeD + 13, ey); c.lineTo(hx + eyeD - 13, ey); c.stroke() }
    // boca
    const mx = hx * 1.05, my = -208, mo = clamp(p.mouth);
    if (p.mask < .5) drawMouth(c, Z ? 'zombie' : (p.inf > .7 ? 'slack' : E.mo), mx, my, mo, t);
    if (C.stache && p.inf < .9) { c.fillStyle = '#b9b9bd'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(mx - 20, my - 4); c.quadraticCurveTo(mx - 10, my - 16, mx, my - 9); c.quadraticCurveTo(mx + 10, my - 16, mx + 20, my - 4); c.quadraticCurveTo(mx, my - 6, mx - 20, my - 4); c.fill(); c.stroke() }
    // bochechas
    if (!Z && p.inf < .5) { c.fillStyle = 'rgba(255,120,130,.22)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 30, -218, 9, 5, 0, 0, 7); c.fill() } }
    // lagrimas e suor
    if (p.tears > 0) { c.fillStyle = 'rgba(120,190,255,.85)'; for (const s of [-1, 1]) { const ph = (t * 1.3 + (s > 0 ? .5 : 0)) % 1; c.beginPath(); c.ellipse(hx + s * (eyeD + 2), ey + 12 + ph * 30 * p.tears, 3.2, 5, 0, 0, 7); c.fill();
      c.strokeStyle = 'rgba(120,190,255,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx + s * (eyeD + 2), ey + 8); c.lineTo(hx + s * (eyeD + 2), ey + 8 + 22 * p.tears); c.stroke() } }
    if (p.sweat > 0) { c.fillStyle = 'rgba(150,210,255,.9)'; c.strokeStyle = INK; c.lineWidth = 2; const ph = (t * .7) % 1; c.globalAlpha = p.sweat * (1 - ph * .5); c.beginPath(); const sx = hx + 44, sy = -266 + ph * 26; c.moveTo(sx, sy - 9); c.quadraticCurveTo(sx + 7, sy + 2, sx, sy + 4); c.quadraticCurveTo(sx - 7, sy + 2, sx, sy - 9); c.fill(); c.stroke(); c.globalAlpha = 1 }
    faceExtra(c, ch, C, p, hx, ey, eyeD, t);
    drawMask(c, hx, turn, p.mask);
    c.restore();
    if (p.over) { if (p.over == 'both') arm(p.b, -1, p.holdB); arm(p.f, 1, p.hold) }
  });
  c.restore();
}

function drawMouth(c, kind, x, y, m, t) {
  c.strokeStyle = INK; c.lineWidth = 4.2; c.lineCap = 'round'; c.fillStyle = '#6d1f2c';
  const talk = m > .05;
  if (kind == 'zombie') { c.fillStyle = '#2b0f12'; c.beginPath(); c.moveTo(x - 18, y - 2); for (let i = 0; i <= 6; i++) c.lineTo(x - 18 + i * 6, y + (i % 2 ? 6 : -1) + m * 6); c.lineTo(x + 18, y + 10 + m * 8); c.lineTo(x - 18, y + 12 + m * 8); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e8e2c4'; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 13 + i * 8, y + 1); c.lineTo(x - 10 + i * 8, y + 7); c.lineTo(x - 7 + i * 8, y + 1); c.fill() } return }
  if (kind == 'slack') { c.fillStyle = '#2b0f12'; c.beginPath(); c.ellipse(x, y + 4, 9, 6 + m * 8, 0, 0, 7); c.fill(); c.stroke(); return }
  if (talk || kind == 'o' || kind == 'O' || kind == 'cry') {
    const base = kind == 'O' ? 1 : kind == 'o' ? .5 : kind == 'cry' ? .45 : 0;
    const h = 3 + 15 * Math.max(base, m), w = kind == 'smile' || kind == 'smile2' ? 15 : kind == 'O' ? 11 : 12;
    c.beginPath();
    if (kind == 'smile' || kind == 'smile2') { c.moveTo(x - w, y - 2); c.quadraticCurveTo(x, y + h * 1.6, x + w, y - 2); c.closePath() }
    else if (kind == 'frown' || kind == 'cry' || kind == 'sad') { c.ellipse(x, y + 3, w, h * .7, 0, 0, 7) }
    else c.ellipse(x, y + 2, w * (kind == 'grit' ? 1.3 : 1), h * .7, 0, 0, 7);
    c.fill(); c.stroke();
    if (h > 10) { c.fillStyle = '#ff8193'; c.beginPath(); c.ellipse(x, y + 2 + h * .35, w * .55, h * .22, 0, 0, 7); c.fill() }
    return;
  }
  c.beginPath();
  if (kind == 'smile') { c.moveTo(x - 15, y - 4); c.quadraticCurveTo(x, y + 14, x + 15, y - 4); c.fillStyle = '#6d1f2c'; c.closePath(); c.fill(); c.stroke(); return }
  if (kind == 'smile2') c.arc(x, y - 10, 13, .25 * Math.PI, .75 * Math.PI);
  else if (kind == 'frown') c.arc(x, y + 12, 13, 1.25 * Math.PI, 1.75 * Math.PI);
  else if (kind == 'wavy') { c.moveTo(x - 13, y); c.quadraticCurveTo(x - 6, y - 6, x, y); c.quadraticCurveTo(x + 6, y + 6, x + 13, y - 1) }
  else if (kind == 'grit') { c.rect(x - 15, y - 5, 30, 11); c.fillStyle = '#fff'; c.fill(); c.stroke(); c.beginPath(); c.moveTo(x - 15, y); c.lineTo(x + 15, y); for (let i = -1; i <= 1; i++) { c.moveTo(x + i * 7.5, y - 5); c.lineTo(x + i * 7.5, y + 6) } }
  else if (kind == 'firm') { c.moveTo(x - 13, y + 1); c.lineTo(x + 13, y - 1) }
  else { c.moveTo(x - 11, y); c.lineTo(x + 11, y) }
  c.stroke();
}

// ---------------- objetos de mao ----------------
function drawProp(c, kind, t, side) {
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round';
  if (kind == 'phone' || kind == 'phoneOn') {
    c.save(); c.rotate(side > 0 ? -.25 : .25); c.fillStyle = '#1b1c20'; c.beginPath(); c.roundRect(-11, -36, 22, 40, 5); c.fill(); c.stroke();
    c.fillStyle = kind == 'phoneOn' ? '#bfe3ff' : '#2a3140'; c.fillRect(-8, -32, 16, 32);
    if (kind == 'phoneOn') { const g = c.createRadialGradient(0, -16, 0, 0, -16, 60); g.addColorStop(0, 'rgba(180,220,255,.45)'); g.addColorStop(1, 'rgba(180,220,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -16, 60, 0, 7); c.fill() }
    c.restore();
  } else if (kind == 'pot') {   // vaso de flor
    c.fillStyle = '#b5532f'; c.beginPath(); c.moveTo(-20, -18); c.lineTo(20, -18); c.lineTo(14, 16); c.lineTo(-14, 16); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#9a4426'; c.fillRect(-22, -24, 44, 8); c.strokeRect(-22, -24, 44, 8);
    c.fillStyle = '#2f6b2a'; for (const [x, y, r] of [[-12, -38, 12], [6, -46, 14], [16, -32, 10], [-2, -30, 11]]) { c.beginPath(); c.ellipse(x, y, r, r * .7, x * .05, 0, 7); c.fill(); c.stroke() }
    c.fillStyle = '#ff6b8a'; for (const [x, y] of [[-6, -50], [12, -54], [-14, -42]]) { c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); c.stroke() }
  } else if (kind == 'paper' || kind == 'note') {
    c.save(); c.rotate(-.15); c.fillStyle = '#f2ecd9'; c.beginPath(); c.rect(-22, -46, 44, 56); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,40,120,.5)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-15, -36 + i * 9); c.lineTo(10 - (i % 2) * 8, -36 + i * 9); c.stroke() } c.restore();
  } else if (kind == 'mask') {
    c.fillStyle = '#4b4f57'; c.beginPath(); c.ellipse(0, -6, 22, 18, 0, 0, 7); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.fillStyle = '#c7a43a'; c.beginPath(); c.ellipse(s * 20, -2, 9, 11, 0, 0, 7); c.fill(); c.stroke() }
  } else if (kind == 'bag') {
    c.fillStyle = '#3c4a2a'; c.beginPath(); c.roundRect(-26, -10, 52, 34, 8); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-12, -10); c.quadraticCurveTo(0, -28, 12, -10); c.stroke();
  } else if (kind == 'bottle') {
    c.fillStyle = 'rgba(150,200,240,.85)'; c.beginPath(); c.roundRect(-8, -34, 16, 38, 5); c.fill(); c.stroke(); c.fillStyle = '#2a5bd0'; c.fillRect(-5, -40, 10, 7); c.strokeRect(-5, -40, 10, 7); c.fillStyle = '#e8f4ff'; c.fillRect(-8, -20, 16, 8);
  } else if (kind == 'can') {
    c.fillStyle = '#c8372b'; c.beginPath(); c.roundRect(-10, -26, 20, 28, 3); c.fill(); c.stroke(); c.fillStyle = '#eee'; c.fillRect(-10, -16, 20, 7);
  } else if (kind == 'flashlight') {
    c.save(); c.rotate(-1.2); c.fillStyle = '#2a2a2e'; c.beginPath(); c.roundRect(-6, -30, 12, 34, 3); c.fill(); c.stroke(); c.restore();
  } else if (kind == 'towel') {
    c.fillStyle = '#e8785e'; c.beginPath(); c.roundRect(-20, -6, 40, 26, 6); c.fill(); c.stroke();
  } else if (drawProp2(c, kind, t, side)) {
  } else if (kind == 'shirt') {
    c.fillStyle = '#2f6fd6'; c.beginPath(); c.moveTo(-26, -10); c.lineTo(26, -10); c.lineTo(22, 34); c.lineTo(-22, 34); c.closePath(); c.fill(); c.stroke();
  }
}

// ---------------- biblioteca de poses ----------------
// alvos uteis (coordenadas do tronco, quadril na origem): boca (6,-105) rosto (0,-122) topo da cabeca (+-38,-160) peito (6,-50)
const T = (x, y, bend) => ({ to: [x, y], bend });
const T_ = T;   // o mesmo alvo, para usar dentro de funcoes cujo parametro se chama T (tempo)
const POSE = {
  idle:     () => ({ b: [-12, -6], f: [12, 6], lb: [3, 0], lf: [-3, 0] }),
  talk:     ph => ({ b: [-12, -6], f: [28 + 14 * Math.sin(ph * 2.1), 70 + 25 * Math.sin(ph * 3.3)], lb: [3, 0], lf: [-3, 0] }),
  talk2:    ph => ({ b: [-30 + 12 * Math.sin(ph * 1.7), -60 - 20 * Math.sin(ph * 2.9)], f: [30 + 12 * Math.sin(ph * 2.3 + 1), 60 + 20 * Math.sin(ph * 3.1)], lb: [3, 0], lf: [-3, 0] }),
  explain:  ph => ({ b: [-14, -10], f: [55 + 15 * Math.sin(ph * 2), 50 + 25 * Math.sin(ph * 3)], lb: [3, 0], lf: [-3, 0] }),
  point:    () => ({ b: [-12, -6], f: [100, -4], lb: [3, 0], lf: [-3, 0] }),
  pointUp:  () => ({ b: [-12, -6], f: [150, 10], lb: [3, 0], lf: [-3, 0] }),
  shh:      () => ({ over: 'f', b: [-12, -6], f: T(8, -104), lb: [3, 0], lf: [-3, 0] }),
  stop:     () => ({ b: [-12, -6], f: [100, 70], lb: [3, 0], lf: [-3, 0] }),
  handsHead:() => ({ b: T(-40, -158), f: T(40, -158), lb: [6, 0], lf: [-6, 0] }),
  handsFace:() => ({ over: 'both', b: T(-16, -116), f: T(16, -116), lb: [4, 0], lf: [-4, 0] }),
  shrug:    () => ({ b: [-55, -100], f: [55, 100], lb: [3, 0], lf: [-3, 0] }),
  scared:   () => ({ b: T(-46, -40), f: T(46, -40), lb: [8, 0], lf: [-6, 0] }),
  defend:   () => ({ b: T(22, -80), f: T(52, -86), lb: [-18, 0], lf: [22, 0] }),
  hold2:    () => ({ b: T(12, -32), f: T(26, -40), lb: [3, 0], lf: [-3, 0] }),
  read:     () => ({ b: T(18, -58), f: T(40, -62), lb: [3, 0], lf: [-3, 0] }),
  phone:    () => ({ b: [-12, -6], f: T(30, -62), lb: [3, 0], lf: [-3, 0] }),
  phoneEar: () => ({ over: 'f', b: [-12, -6], f: T(48, -122), lb: [3, 0], lf: [-3, 0] }),
  knock:    ph => ({ b: [-12, -6], f: T(74 - 16 * Math.max(0, Math.sin(ph * 14)), -78), lb: [3, 0], lf: [-3, 0] }),
  reach:    () => ({ b: [-14, -6], f: [92, -8], lb: [-10, 0], lf: [20, 0], lean: 12 }),
  grabLow:  () => ({ b: [30, 10], f: [50, 10], lb: [-15, 40], lf: [30, -10], lean: 35 }),
  crouch:   () => ({ b: T(30, -10), f: T(60, -20), lb: [-62, 118], lf: [82, -125], lean: 16 }),
  crouchPeek: () => ({ b: T(36, -30), f: T(70, -46), lb: [-62, 118], lf: [82, -125], lean: 4 }),
  sitWall:  () => ({ b: T(-30, 10), f: T(40, -10), lb: [82, 6], lf: [72, 22], lean: -8, sit: 1 }),
  kneel:    () => ({ b: T(36, -10), f: T(70, -20), lb: [-10, 100], lf: [80, -80], lean: 10 }),
  panting:  () => ({ b: [30, 10], f: [42, 10], lb: [-8, 0], lf: [10, 0], lean: 30 }),
  armsOut:  () => ({ b: [-80, 0], f: [80, 0], lb: [8, 0], lf: [-8, 0] }),
  zombie:   ph => ({ b: [70 + 8 * Math.sin(ph * 1.3), 10 + 10 * Math.sin(ph * 2)], f: [85 + 8 * Math.sin(ph * 1.1 + 1), 5 + 10 * Math.sin(ph * 1.7)], lb: [4, 0], lf: [-6, 0], lean: 14, tilt: 14 + 6 * Math.sin(ph * .9) }),
  lunge:    () => ({ b: [95, -20], f: [105, -15], lb: [-30, 20], lf: [35, -10], lean: 30 }),
  swing0:   () => ({ b: T(-10, -150), f: T(20, -160), lb: [-10, 0], lf: [15, 0], lean: -10 }),
  swing1:   () => ({ b: T(60, -40), f: T(85, -30), lb: [-20, 0], lf: [25, 0], lean: 20 }),
  shower:   ph => ({ b: T(-30 + 6 * Math.sin(ph * 9), -160), f: T(30 + 6 * Math.sin(ph * 9 + 1), -162), lb: [3, 0], lf: [-3, 0], tilt: 6 * Math.sin(ph * 2) }),
  dress:    ph => ({ b: T(-34, -150 + 40 * Math.max(0, Math.sin(ph * 6))), f: T(34, -150 + 40 * Math.max(0, Math.sin(ph * 6))), lb: [3, 0], lf: [-3, 0] }),
  maskOn:   () => ({ over: 'both', b: T(-24, -108), f: T(24, -108), lb: [3, 0], lf: [-3, 0] }),
  stretch:  () => ({ b: [-168, -8], f: [168, 8], lb: [3, 0], lf: [-3, 0] }),
  fist:     () => ({ b: [-12, -6], f: T(10, -44), lb: [6, 0], lf: [-6, 0] }),
  chest:    () => ({ b: [-12, -6], f: T(4, -52), lb: [3, 0], lf: [-3, 0] }),
  hug:      () => ({ b: T(14, -52, -1), f: T(-18, -58, 1), lb: [3, 0], lf: [-3, 0] }),
  door:     () => ({ b: [-12, -6], f: [80, 10], lb: [-5, 0], lf: [8, 0], lean: 6 }),
  push:     () => ({ b: [80, 15], f: [86, 10], lb: [-25, 0], lf: [25, 0], lean: 25 }),
  yawn:     () => ({ over: 'f', b: [-150, -20], f: T(8, -110), lb: [3, 0], lf: [-3, 0] }),
  rub:      ph => ({ over: 'f', b: [-12, -6], f: T(14 + 4 * Math.sin(ph * 12), -126), lb: [3, 0], lf: [-3, 0] }),
  chin:     () => ({ over: 'f', b: T(12, -44, -1), f: T(10, -94, 1), lb: [3, 0], lf: [-3, 0] }),   // cotovelo na frente do peito
};
// ciclo de caminhada/corrida com pe plantado: na fase de apoio o pe recua em velocidade
// constante (igual ao avanco do quadril), entao nao escorrega no chao. ph em ciclos de 0,98 m.
const STRIDE0 = 80;   // passo (unidades do boneco) na caminhada; 285 unidades = 1,75 m
function legTarget(u, S, lift) {   // u: 0..1 no ciclo da perna -> [x, y] do pe relativo ao quadril
  const Lmax = 93.5;
  let x, up = 0;
  if (u < .5) x = S / 2 - S * (u / .5);                       // apoio: pe preso ao chao
  else { const v = (u - .5) / .5, e = v * v * (3 - 2 * v); x = -S / 2 + S * e; up = Math.sin(v * Math.PI) * lift }
  const y = Math.min(Lmax - 1.5, Math.sqrt(Math.max(1, Lmax * Lmax - x * x))) - up;
  return [x, y];
}
function walkPose(ph, k = 1, run = 0) {
  run = clamp(run); k = clamp(k);
  const S0 = STRIDE0 + 50 * run, S = S0 * (.15 + .85 * k);
  const cyc = ph * .98 / (2 * S0 * 1.75 / 285);             // converte metros-de-passo em ciclos reais desta passada
  const u = ((cyc % 1) + 1) % 1, lift = (16 + 30 * run) * (.3 + .7 * k);
  const ff = legTarget(u, S, lift), fb = legTarget((u + .5) % 1, S, lift);
  const lf = ik(0, 0, ff[0], ff[1], 48, 47, 1), lb = ik(0, 0, fb[0], fb[1], 48, 47, 1);
  const a = Math.sin(u * Math.PI * 2);                      // >0: perna da frente adiante -> braco da frente atras
  const sw = (22 + 38 * run) * k, el = 14 + 76 * run;
  return { lf, lb, _walk: k,
    f: [-a * sw + 6 * run, el * (.6 + .4 * Math.max(0, -a))], b: [a * sw + 6 * run, el * (.6 + .4 * Math.max(0, a))],
    // corpo desce no apoio (pes afastados) e sobe na passagem; a cabeca balanca levemente atrasada
    bob: (3 + 4 * run) * k * Math.cos(u * Math.PI * 4), squash: -.08 * k * Math.cos(u * Math.PI * 4),
    lean: (3 + 15 * run) * k + Math.abs(Math.cos(u * Math.PI * 4)) * 1.5 * run + Math.sin(u * Math.PI * 4 - .6) * 1.2 * k,
    turn: .75, tilt: -run * 4 * k + Math.sin(u * Math.PI * 4 - .8) * 2.2 * k, headY: Math.cos(u * Math.PI * 4 - .7) * 1.5 * k };
}
function zwalk(ph, k = 1) {   // passo arrastado e irregular do zumbi
  const w = walkPose(ph, k * .8, 0); const z = POSE.zombie(ph * 4);
  return { ...w, b: z.b, f: z.f, lean: 16 + 6 * Math.sin(ph * 6.28), tilt: z.tilt, lb: [w.lb[0], w.lb[1] - 12], bob: w.bob * 1.6 + 4 * Math.sin(ph * 12.5) };
}
