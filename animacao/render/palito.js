// Bonecos palito 2D. Unidade: centimetros (y para cima negativo no canvas; pe em 0,0).
const E = require('./engine');
const PR = require('./props');
const { createCanvas, clamp, lerp, sstep, ell, circ, rr, heartPath, starPath, noise1 } = E;
const K = '#17131f', PELE = '#fff6ea', BR = 'rgba(255,255,255,0.92)';
const LW = 5.4;

// sob = sobrancelha [angulo(+ = brava), altura]; pal = palpebra; pup = pupila; sor = sorriso; ab = boca aberta em repouso
const X = {
  neutro: { sob: [0, 0], pal: .08, pup: 1, sor: .15, ab: 0 }, feliz: { sob: [-.1, 2], pal: .04, pup: 1.1, sor: .9, ab: .25, bo: 1 },
  triste: { sob: [-.5, 1], pal: .25, pup: 1.05, sor: -.7, ab: 0 }, choro: { sob: [-.6, 2], pal: .2, pup: 1.1, sor: -.9, ab: .3, lag: 1 },
  bravo: { sob: [.45, -2], pal: .2, pup: .85, sor: -.55, ab: .05 }, furioso: { sob: [.62, -3], pal: .18, pup: .6, sor: -.8, ab: .4, verm: 1, veia: 1 },
  suplica: { sob: [-.55, 3], pal: 0, pup: 1.35, sor: -.3, ab: .1, bri: 1 }, choque: { sob: [-.1, 7], pal: -.15, pup: .5, sor: -.1, ab: .8, lar: .7 },
  medo: { sob: [-.5, 5], pal: -.12, pup: .5, sor: -.55, ab: .3, suor: 1, dente: 1 }, deboche: { sob: [.22, 1], pal: .38, pup: .95, sor: .75, ab: .05, ass: 1 },
  nojo: { sob: [.35, 0], pal: .42, pup: .85, sor: -.6, ab: 0, ass: 1 }, riso: { sob: [-.15, 4], olho: 'riso', sor: 1, ab: .75, bo: 1, lagr: 1 },
  pensa: { sob: [.12, 3], pal: .22, pup: .95, sor: -.1, ab: 0, ass: 1, sobAss: 1 }, desconfia: { sob: [.3, 0], pal: .45, pup: .85, sor: -.25, ab: 0, sobAss: 1 },
  ideia: { sob: [-.1, 7], pal: -.1, pup: 1.1, sor: .8, ab: .35, bri: 1 }, estrela: { sob: [-.2, 7], olho: 'estrela', sor: 1, ab: .8, bo: 1, baba: 1 },
  amor: { sob: [-.3, 5], olho: 'cora', sor: 1, ab: .6, bo: 1 }, preguica: { sob: [-.1, 0], pal: .6, pup: .9, sor: .5, ab: .02, bo: 1 },
  sono: { sob: [-.15, 0], olho: 'fecha', sor: .3, ab: .18, bo: 1 }, malvado: { sob: [.55, 0], pal: .3, pup: .8, sor: 1, ab: .4, dente: 1 },
  dor: { sob: [-.5, 2], olho: 'aperta', sor: -.8, ab: .7, dente: 1 }, orgulho: { sob: [-.05, 4], olho: 'riso', sor: .7, ab: .05, bo: 1 },
  serio: { sob: [.25, -1], pal: .15, pup: .95, sor: -.1, ab: 0 }, nervoso: { sob: [-.35, 4], pal: 0, pup: .7, sor: .45, ab: .2, dente: 1, suor: 1 },
  tedio: { sob: [0, 0], pal: .5, pup: .95, sor: -.3, ab: 0 }, sonha: { sob: [-.3, 4], pal: .3, pup: 1.2, sor: .8, ab: .1, bo: 1, bri: 1 },
};
// maos: [x para fora, y para cima] relativo ao ombro
const POSE = {
  baixo: [[13, -44], [13, -44]], cintura: [[11, -30], [11, -30]], bracos: [[43, 16], [43, 16]], festa: [[36, 40], [36, 40]], abraca: [[-15, -17], [-17, -25]],
  suplica: [[-6, 4], [-6, 4]], bate: [[13, -42], [44, 18]], punho: [[17, -26], [37, 28]], cruza: [[-14, -18], [-18, -24]], aponta: [[13, -42], [46, 8]], apontaC: [[17, -26], [34, 38]],
  acena: [[17, -26], [40, 28]], queixo: [[-12, -24], [-6, 7]], ombros: [[38, 2], [38, 2]], segura: [[10, -20], [10, -20]], segR: [[13, -42], [34, -14]], segL: [[34, -14], [13, -42]], duas: [[37, -8], [37, -8]],
  puxa: [[18, -46], [18, -46]], cabeca: [[28, 27], [28, 27]], nuca: [[31, 27], [31, 27]], esfrega: [[-10, -10], [-10, -13]], brinde: [[13, -42], [40, 8]], agarra: [[13, -42], [44, 2]], mexe: [[14, -26], [28, -14]], escreve: [[13, -42], [38, 26]], alto: [[17, -26], [34, 38]], celular: [[11, -30], [20, -20]], cama: [[24, -22], [24, -22]],
};
function osso(ctx, a, b, l1, l2, dir) { // cotovelo por IK
  let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy); const mx = (l1 + l2) * .995; if (d > mx) { b = [a[0] + dx * mx / d, a[1] + dy * mx / d]; dx = b[0] - a[0]; dy = b[1] - a[1]; d = mx; } d = Math.max(d, .1);
  const q = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - q * q));
  return [[a[0] + dx * q / d - dy * h / d * dir, a[1] + dy * q / d + dx * h / d * dir], b];
}
function melhor(a, b, l1, l2, s, alto) { // cotovelo sempre para fora (ou para baixo com a mao erguida)
  const p = osso(null, a, b, l1, l2, 1), q = osso(null, a, b, l1, l2, -1); const v = (r) => alto ? r[0][1] + r[0][0] * s * .3 : r[0][0] * s; return v(p) >= v(q) ? p : q; }
function traco(ctx, pts, w, cor) { ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(...pts[0]); if (pts.length === 3) { const [a, b, c] = pts; const m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; ctx.lineTo(...m(a, b, .72)); ctx.quadraticCurveTo(...b, ...m(b, c, .28)); ctx.lineTo(...c); } else for (const p of pts.slice(1)) ctx.lineTo(...p); ctx.stroke(); }
function forma(ctx, cor, w = 2.6) { ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = w; ctx.lineJoin = 'round'; ctx.stroke(); }
function poli(ctx, p) { ctx.beginPath(); p.forEach((q, i) => i ? ctx.lineTo(...q) : ctx.moveTo(...q)); ctx.closePath(); }

// item com contorno preto (sprite em cache)
const spr = {};
const ITS = { sardine: .24, water: .22, choco: .2, chocoBox: .27, radio: .25, mug: .2, popcorn: .24, biscuit: .22, corn: .26, can: .25, purse: .24, phone: .2, pen: .26, spoon: .27, remote: .2, nailfile: .24, rod: .34, candle: .2, mic: .19, brush: .25 };
const ITOFF = { water: -6, choco: -10, radio: -8, mug: -2, popcorn: -6, purse: 14, phone: -8, can: -6, corn: -10, chocoBox: -8, biscuit: -6, sardine: -4, mic: -12 };
function item(ctx, n, x, y, t, rot = 0, sc = 1) {
  if (!spr[n]) { const z = 640, a = createCanvas(z, z), c = a.getContext('2d'); c.translate(z / 2, z / 2); if (n === 'mic') { c.fillStyle = '#3a3f55'; rr(c, -16, -20, 32, 120, 12); c.fill(); c.fillStyle = '#d8dee9'; circ(c, 0, -50, 42); c.fill(); c.fillStyle = '#e8483e'; rr(c, -34, -10, 68, 40, 8); c.fill(); } else PR.drawItem(c, n, 0, 0, 1, .4);
    const o = createCanvas(z, z), d = o.getContext('2d'); for (let i = 0; i < 20; i++) d.drawImage(a, Math.cos(i * .314) * 10, Math.sin(i * .314) * 10); d.globalCompositeOperation = 'source-in'; d.fillStyle = K; d.fillRect(0, 0, z, z); d.globalCompositeOperation = 'source-over'; d.drawImage(a, 0, 0); spr[n] = o; }
  const s = (ITS[n] || .25) * sc; ctx.save(); ctx.translate(x, y + (ITOFF[n] || 0)); ctx.rotate(rot); ctx.scale(s, s); ctx.drawImage(spr[n], -320, -320); ctx.restore();
  if (n === 'mug') for (let i = 0; i < 3; i++) { const k = (t * .7 + i / 3) % 1; ctx.strokeStyle = `rgba(255,255,255,${.6 * (1 - k)})`; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(x - 5 + i * 5, y - 20 - k * 18); ctx.quadraticCurveTo(x - 1 + i * 5, y - 27 - k * 18, x - 5 + i * 5, y - 33 - k * 18); ctx.stroke(); }
}

const R0 = 27; // raio da cabeca
function cabelo(ctx, id, roupa, atras, fx, t, vento) {
  if (id === 'julia') {
    const c = '#c23a5e', sw = Math.sin(t * 2.2) * 1.5 + vento * 5;
    if (atras) { ctx.beginPath(); ctx.moveTo(-26, -12); ctx.bezierCurveTo(-44, 0, -34 + sw, 24, -42 + sw, 46); ctx.quadraticCurveTo(-26 + sw, 50, -16 + sw, 40); ctx.lineTo(16 + sw, 40); ctx.quadraticCurveTo(28 + sw, 50, 42 + sw, 46); ctx.bezierCurveTo(34 + sw, 24, 44, 0, 26, -12); ctx.closePath(); forma(ctx, c); }
    else { ctx.beginPath(); ctx.moveTo(-29, 4); ctx.bezierCurveTo(-36, -40, 36, -42, 29, 4); ctx.bezierCurveTo(26, -10, 18 + fx, -17, 6 + fx, -19); ctx.bezierCurveTo(-4 + fx, -10, -22, -10, -29, 4); ctx.closePath(); forma(ctx, c); if (roupa === 'inverno') { traco(ctx, [[-28, -4], [-20, -30], [0, -36]], 3, '#ffd9ea'); traco(ctx, [[28, -4], [20, -30], [0, -36]], 3, '#ffd9ea'); for (const s of [-1, 1]) { ell(ctx, s * 29, -1, 7, 10); forma(ctx, '#ff8fc0'); } } else { const bx = 15, by = -33; for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + s * 8, by - 12, bx + s * 15, by - 7); ctx.lineTo(bx + s * 14, by + 7); ctx.quadraticCurveTo(bx + s * 7, by + 7, bx, by); forma(ctx, '#ffd34d', 2.2); } circ(ctx, bx, by, 3.4); forma(ctx, '#ff9f2e', 2); } }
  } else if (id === 'luis') {
    if (!atras) { poli(ctx, [[-29, -2], [-31, -22], [-22, -26], [-22, -40], [-9, -34], [2, -48], [9, -36], [25, -42], [22, -27], [31, -22], [28, -2], [22, -12], [8 + fx, -16], [-6 + fx, -13], [-21, -13]]); forma(ctx, '#ffc53a'); if (roupa === 'inverno') { ctx.beginPath(); ctx.moveTo(-29, -8); ctx.quadraticCurveTo(0, -24, 29, -8); ctx.lineTo(29, -15); ctx.quadraticCurveTo(0, -31, -29, -15); ctx.closePath(); forma(ctx, '#2fae5a', 2.2); } else { for (const s of [-1, 1]) { rr(ctx, s * 11 - 9 + fx * .6, -29, 18, 11, 4); forma(ctx, '#232038', 2); } traco(ctx, [[-3 + fx * .6, -24], [3 + fx * .6, -24]], 2.4, K); } }
  } else if (id === 'reporter') {
    if (!atras) { ctx.beginPath(); ctx.moveTo(-28.5, 0); ctx.bezierCurveTo(-34, -40, 34, -42, 28.5, 0); ctx.bezierCurveTo(24, -14, 14, -17, -8, -20); ctx.bezierCurveTo(-18, -16, -24, -12, -28.5, 0); ctx.closePath(); forma(ctx, '#7b8296'); }
  } else if (id === 'itham') {
    const c = '#6b3d24';
    if (!atras) {
      if (roupa === 'casa') { poli(ctx, [[-29, 0], [-31, -20], [-20, -29], [-17, -41], [-6, -34], [3, -46], [9, -35], [21, -38], [21, -28], [31, -19], [29, 0], [24, -11], [14 + fx, -9], [7 + fx, -16], [-2 + fx, -9], [-10 + fx, -16], [-20, -8]]); forma(ctx, c); return; }
      poli(ctx, [[-28, 0], [-27, -14], [-14, -17], [27, -14], [28, 0], [22, -7], [13 + fx, -5], [6 + fx, -12], [-3 + fx, -5], [-11 + fx, -12], [-20, -5]]); forma(ctx, c);
      if (roupa === 'inverno') { ctx.beginPath(); ctx.moveTo(-30, -14); ctx.bezierCurveTo(-30, -48, 30, -48, 30, -14); ctx.closePath(); forma(ctx, '#e8403a'); circ(ctx, 0 + vento * 3, -43, 8); forma(ctx, '#fff'); rr(ctx, -33, -22, 66, 12, 6); forma(ctx, '#ffffff'); ctx.strokeStyle = '#c9d3e6'; ctx.lineWidth = 1.8; for (let i = -3; i < 4; i++) { ctx.beginPath(); ctx.moveTo(i * 8.5, -20); ctx.lineTo(i * 8.5, -12); ctx.stroke(); } }
      else if (roupa === 'chef') { ctx.beginPath(); ctx.moveTo(-24, -20); ctx.bezierCurveTo(-48, -40, -26, -62, -13, -52); ctx.bezierCurveTo(-8, -68, 12, -68, 14, -52); ctx.bezierCurveTo(30, -62, 46, -40, 24, -20); ctx.closePath(); forma(ctx, '#ffffff'); rr(ctx, -27, -25, 54, 13, 4); forma(ctx, '#f0f4ff'); }
      else { const b = Math.sin(t * 2) * 3; ctx.beginPath(); ctx.moveTo(-30, -14); ctx.bezierCurveTo(-26, -44, 4, -54, 30, -42); ctx.quadraticCurveTo(46, -34, 47, -8 + b); ctx.quadraticCurveTo(38, -24, 28, -24); ctx.lineTo(30, -14); ctx.closePath(); forma(ctx, '#4f7df0'); ctx.fillStyle = '#ffd34d'; for (const [x, y, r] of [[-12, -30, 4], [6, -38, 4], [20, -28, 3.5], [33, -30, 3.5]]) { starPath(ctx, x, y, r, r * .45); ctx.fill(); } circ(ctx, 47, -5 + b, 6.5); forma(ctx, '#fff'); rr(ctx, -33, -21, 66, 10, 5); forma(ctx, '#ffffff'); }
    }
  }
}
function rosto(ctx, st, e, m, t, sem) {
  const fx = (st.turn || 0) * 9, lk = st.look || [0, 0]; const bl = ((t + sem * 1.7) % 3.4) < .12 && !e.olho ? 1 : 0;
  if (e.verm) { const g = ctx.createLinearGradient(0, -30, 0, 26); g.addColorStop(0, 'rgba(255,60,50,.62)'); g.addColorStop(1, 'rgba(255,90,60,.05)'); ctx.fillStyle = g; circ(ctx, 0, 0, R0 - 1.6); ctx.fill(); }
  if (e.frio) { ctx.fillStyle = 'rgba(110,170,255,.32)'; circ(ctx, 0, 0, R0 - 1.6); ctx.fill(); }
  if (e.bo || st.id === 'julia') { ctx.fillStyle = 'rgba(255,110,120,.42)'; for (const s of [-1, 1]) { ell(ctx, fx + s * 17, 8, 5.2, 3.4); ctx.fill(); } }
  for (const s of [-1, 1]) {
    const x = fx + s * 10.4, y = -2.5, ry = 10.4, rx = 8.4;
    if (e.olho === 'riso') traco(ctx, [[x - 7, y + 3], [x, y - 7], [x + 7, y + 3]], 3.1, K);
    else if (e.olho === 'fecha') { ctx.strokeStyle = K; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 1, 6.6, .25, Math.PI - .25); ctx.stroke(); }
    else if (e.olho === 'aperta') traco(ctx, [[x - s * 6, y - 5], [x + s * -(-5), y], [x - s * 6, y + 5]], 3.1, K);
    else {
      ell(ctx, x, y, rx, ry); forma(ctx, '#ffffff', 2.5); ctx.save(); ell(ctx, x, y, rx - 1, ry - 1); ctx.clip();
      const px = x + lk[0] * 4 + fx * .16, py = y - lk[1] * 5;
      if (e.olho === 'estrela') { ctx.fillStyle = '#ffb81f'; starPath(ctx, x, y, 9.5 + Math.sin(t * 12), 4.6); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, x - 2, y - 3, 1.8); ctx.fill(); }
      else if (e.olho === 'cora') { ctx.fillStyle = '#ff3f62'; heartPath(ctx, x, y + 3.4, 9.6 + Math.sin(t * 12)); ctx.fill(); }
      else { ctx.fillStyle = K; ell(ctx, px, py, 4.9 * e.pup, 5.7 * e.pup); ctx.fill(); ctx.fillStyle = '#fff'; circ(ctx, px - 1.6, py - 2.1, 1.7 * (e.bri ? 1.5 : 1)); ctx.fill(); if (e.bri) { circ(ctx, px + 2, py + 2.4, 1.3); ctx.fill(); } }
      const pal = bl ? 1 : e.pal || 0; if (pal > 0) { ctx.fillStyle = st.id === 'julia' ? '#c98ae0' : '#e9d3bd'; ctx.beginPath(); const yy = y - ry + pal * 2 * ry; const k = (e.sob[0] || 0) * 5 * s; ctx.rect(x - 12, y - 14, 24, 0); ctx.moveTo(x - 12, y - 16); ctx.lineTo(x + 12, y - 16); ctx.lineTo(x + 12, yy - k * -1 * -1); ctx.lineTo(x - 12, yy + k); ctx.closePath(); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(x - 12, yy + k); ctx.lineTo(x + 12, yy - k); ctx.stroke(); }
      ctx.restore(); ell(ctx, x, y, rx, ry); ctx.strokeStyle = K; ctx.lineWidth = 2.5; ctx.stroke();
    }
    if (st.id === 'julia') for (const a of [-.2, .25, .7]) traco(ctx, [[x + s * 7.6 * Math.cos(a), y - 8 * Math.sin(a) - 2], [x + s * 12.5 * Math.cos(a), y - 13 * Math.sin(a) - 3]], 1.9, K);
    if (st.id === 'reporter') { rr(ctx, x - 11, y - 11, 22, 21, 7); ctx.strokeStyle = '#33284a'; ctx.lineWidth = 2.6; ctx.stroke(); }
    const by = y - 15.5 - e.sob[1] - (e.sobAss && s > 0 ? 4 : 0), a = e.sob[0] * s; ctx.save(); ctx.translate(x, by); ctx.rotate(-a * -1 * -1); traco(ctx, [[-7, .8], [0, -1.2], [7, .8]], st.id === 'julia' ? 2.6 : 4, st.id === 'luis' ? '#a8741a' : st.id === 'reporter' ? '#5c6275' : '#3a2016'); ctx.restore();
  }
  // boca
  const ab = clamp(Math.max(e.ab * (m > .02 ? .5 : 1), m)), mx = fx * 1.1 + (e.ass ? 3 : 0), my = 14.6, lg = (e.lar || 1) * (8.8 + e.sor * 2.4 * Math.sign(e.sor)) * (m > .02 ? .92 + .14 * Math.sin(t * 23) : 1), c = e.sor * 5.4;
  const y0 = my - c * .5 - (e.ass ? 1.4 : 0), y1 = my - c * .5 + (e.ass ? 1.4 : 0);
  if (ab < .07) { ctx.strokeStyle = st.id === 'julia' ? '#c21f4a' : K; ctx.lineWidth = st.id === 'julia' ? 3.6 : 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(mx - lg, y1); ctx.quadraticCurveTo(mx, my + c * 1.25, mx + lg, y0); ctx.stroke(); }
  else {
    const h = 3 + ab * 13; const topo = my + c * .35 - h * .28, fun = topo + h; const path = () => { ctx.beginPath(); ctx.moveTo(mx - lg, y1 - h * .1); ctx.quadraticCurveTo(mx, topo + (e.sor > 0 ? 1.5 : -h * .45), mx + lg, y0 - h * .1); ctx.bezierCurveTo(mx + lg * .95, fun + (e.sor > 0 ? 1 : -1), mx - lg * .95, fun + (e.sor > 0 ? 1 : -1), mx - lg, y1 - h * .1); ctx.closePath(); };
    path(); ctx.fillStyle = '#5a1224'; ctx.fill(); ctx.save(); path(); ctx.clip(); ctx.fillStyle = '#ff6f7f'; ell(ctx, mx, fun + 1, lg * .72, h * .38); ctx.fill(); ctx.fillStyle = '#fff'; if (e.dente) { ctx.fillRect(mx - lg, topo - 6, lg * 2, 6 + h * .34); ctx.fillRect(mx - lg, fun - h * .3, lg * 2, h * .4); ctx.strokeStyle = 'rgba(23,19,31,.35)'; ctx.lineWidth = .9; for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(mx + i * 4.4, topo - 6); ctx.lineTo(mx + i * 4.4, fun); ctx.stroke(); } } else ctx.fillRect(mx - lg * .85, topo - 7, lg * 1.7, 7 + h * .2); ctx.restore(); path(); ctx.strokeStyle = st.id === 'julia' ? '#c21f4a' : K; ctx.lineWidth = 2.7; ctx.stroke();
    if (e.baba) { ctx.fillStyle = '#9fdcff'; const q = (Math.sin(t * 3) + 1) * 4; ell(ctx, mx + lg * .75, my + 8 + q, 2.2, 5 + q); ctx.fill(); }
  }
  if (st.id === 'luis') { ctx.beginPath(); ctx.moveTo(fx - 4, 24.5); ctx.lineTo(fx + 4, 24.5); ctx.lineTo(fx, 32); ctx.closePath(); forma(ctx, '#a8741a', 2); }
  if (e.lag || e.lagr) for (const s of [-1, 1]) { const k = (t * 1.3 + (s > 0 ? .5 : 0)) % 1; ctx.fillStyle = '#6fc8ff'; if (e.lag) { ctx.globalAlpha = .85; rr(ctx, fx + s * 11 - 2.6, 6, 5.2, 17, 2.6); ctx.fill(); ctx.globalAlpha = 1; } const X0 = fx + s * (15 + k * (e.lagr ? 16 : 3)), Y0 = 6 + k * k * 24 - (e.lagr ? Math.sin(k * 3.1) * 12 : 0); ell(ctx, X0, Y0, 2.6, 3.8); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 1.2; ctx.stroke(); }
  if (e.suor) for (let i = 0; i < 2; i++) { const k = (t * .8 + i * .5) % 1; ctx.globalAlpha = 1 - k; ctx.beginPath(); const x = 24 - i * 46, y = -16 + k * 22; ctx.moveTo(x, y - 6); ctx.quadraticCurveTo(x + 5, y + 3, x, y + 4); ctx.quadraticCurveTo(x - 5, y + 3, x, y - 6); forma(ctx, '#7fd0ff', 1.4); ctx.globalAlpha = 1; }
  if (e.veia) { ctx.strokeStyle = '#d4182c'; ctx.lineWidth = 2.6; const p = 1 + Math.sin(t * 14) * .15; ctx.save(); ctx.translate(18, -17); ctx.scale(p, p); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(2, 7); ctx.quadraticCurveTo(2.4, 2.4, 7, 2); ctx.stroke(); } ctx.restore(); }
  if (e.gelo || st.gelo) { ctx.fillStyle = '#c9efff'; for (const [x, l] of [[-4, 9], [2, 13]]) { poli(ctx, [[fx + x - 2.4, 5], [fx + x + 2.4, 5], [fx + x, 5 + l]]); ctx.fill(); ctx.strokeStyle = K; ctx.lineWidth = 1.1; ctx.stroke(); } }
}

// desenha em ctx ja transformado (origem no pe, 1 unidade = 1 cm)
function boneco(ctx, st, t, boca, vento = 0) {
  const e = Object.assign({}, X[st.expr] || X.neutro, st.rostoX || {}), id = st.id, sem = { itham: 0, julia: 1.3, luis: 2.4, reporter: 3.1 }[id] || 0, act = st.act || 'parado', m = st.mudo ? 0 : boca, roupa = st.roupa || (id === 'itham' ? 'inverno' : 'casa');
  if (st.frio) e.frio = 1; if (st.mascara) e.olho = 'fecha';
  const vel = st.vel || 6, f = t * vel, tr = st.treme ? Math.sin(t * 58) * 1.1 : 0;
  let hip = [0, -62], nk = [0, -110], bob = Math.sin(t * 2.4 + sem) * 1.1; const pes = [[-10, 0], [10, 0]]; let jd = [1, -1], semP = false;
  const and = act === 'anda' || act === 'corre';
  if (and) { const A = act === 'corre' ? 30 : 20, L = act === 'corre' ? 17 : 9; [0, Math.PI].forEach((ph, i) => { pes[i] = [Math.sin(f + ph) * A, -Math.max(0, Math.cos(f + ph)) * L]; }); bob = -Math.abs(Math.sin(f)) * (act === 'corre' ? 7 : 4); jd = [1, 1]; nk = [act === 'corre' ? 10 : 3, -110]; }
  else if (act === 'senta') { hip = [0, -10]; nk = [-3, -58]; pes[0] = [40, -2]; pes[1] = [48, 0]; jd = [-1, -1]; }
  else if (act === 'cadeira') { hip = [0, -42]; nk = [0, -90]; pes[0] = [-9, 0]; pes[1] = [11, 0]; jd = [1, -1]; }
  else if (act === 'ajoelha') { hip = [0, -34]; nk = [10, -78]; pes[0] = [-26, 0]; pes[1] = [22, 0]; jd = [1, 1]; }
  else if (act === 'puxa') { hip = [-8, -40]; nk = [-20 + Math.sin(t * 9) * 3, -82]; pes[0] = [-26, 0]; pes[1] = [20, 0]; jd = [1, -1]; }
  else if (act === 'escala') { const s = Math.sin(f); pes[0] = [-11, -20 - s * 13]; pes[1] = [11, -20 + s * 13]; bob = 0; jd = [1, -1]; hip = [0, -62]; }
  else if (act === 'cama') { hip = [0, -10]; nk = [0, -58]; semP = true; }
  nk = [nk[0], nk[1] + bob]; const inc = st.inclina || 0;
  ctx.save(); ctx.translate(tr, 0); if (st.face === -1) ctx.scale(-1, 1); if (st.rot) ctx.rotate(st.rot); if (inc) { ctx.translate(...hip); ctx.rotate(inc); ctx.translate(-hip[0], -hip[1]); }
  if (st.estica) ctx.scale(1 / Math.sqrt(st.estica), st.estica);
  // maos
  const P = POSE[st.pose || 'baixo'], om = [nk[0], nk[1] + 7], mao = [], cot = [], w = st.mexe || {};
  [['L', -1, 0], ['R', 1, 1]].forEach(([n, s, i]) => {
    let [hx, hy] = (st.bracos && st.bracos[n]) || P[i]; const wg = w[n]; if (wg) { hx += Math.sin(t * wg[2]) * wg[0]; hy += Math.cos(t * wg[2]) * wg[1]; }
    if (and && !st.pose) { hx = 4 + Math.sin(f + (i ? 0 : Math.PI)) * 26 * s; hy = -36 + Math.abs(Math.sin(f)) * 8; } if (act === 'escala' && !st.pose) { hx = 32; hy = 16 + Math.sin(f) * 16 * s; }
    if (act === 'puxa' && !st.bracos) { hx = i ? 38 : 60; hy = -46; }
    const [c, b] = melhor(om, [om[0] + hx * s, om[1] - hy], 25, 25, s, hy > 12); cot.push(c); mao.push(b);
  });
  const pn = pes.map((p, i) => osso(ctx, hip, p, 31.6, 31.6, jd[i]));
  const calc = roupa === 'inverno' ? { itham: '#8a4b2a', julia: '#ff8fc0', luis: '#2b7a45' }[id] : { itham: roupa === 'casa' ? '#e8403a' : '#ff9ec4', julia: '#d4245c', luis: '#ffffff', reporter: '#2a2540' }[id];
  const linhas = (lw, cor) => { if (!semP) pn.forEach((q) => traco(ctx, [hip, q[0], q[1]], lw, cor)); traco(ctx, [[nk[0], nk[1] - 4], hip], lw, cor); mao.forEach((q, i) => traco(ctx, [om, cot[i], q], lw, cor)); };
  const cab = [nk[0] + (st.cab ? st.cab[0] : 0), nk[1] - 27 + (st.cab ? st.cab[1] : 0)], rc = (st.tomba || 0) + Math.sin(t * 1.9 + sem) * .02 + (m > .05 ? Math.sin(t * 9) * .035 * m : 0);
  const cabeca = (fn) => { ctx.save(); ctx.translate(...cab); ctx.rotate(rc); ctx.translate(0, 4); const q = 1 + m * .035; ctx.scale(1 / q, q); ctx.translate(0, -4); fn(); ctx.restore(); };
  // brilho branco em volta
  linhas(LW + 3.8, BR); cabeca(() => { ctx.fillStyle = BR; circ(ctx, 0, 0, R0 + 3.2); ctx.fill(); });
  cabeca(() => cabelo(ctx, id, roupa, true, 0, t, vento));
  linhas(LW, K);
  if (!semP) pn.forEach((q, i) => { const d = and ? 1 : i ? 1 : -1; ell(ctx, q[1][0] + d * 3.4, q[1][1] - 3, 8.6, 5.2); forma(ctx, calc, 2.4); if (roupa === 'pijama' || roupa === 'chef') { ctx.fillStyle = K; circ(ctx, q[1][0] + d * 7, q[1][1] - 4.4, 1.1); ctx.fill(); } });
  // roupa do tronco
  if (id === 'julia') { const c = roupa === 'inverno' ? '#8a4fd0' : '#ff4f86'; const sv = Math.sin(t * 2) * 1.5 + (and ? Math.sin(f * 2) * 3 : 0); ctx.beginPath(); ctx.moveTo(nk[0] - 7, nk[1] + 5); ctx.lineTo(nk[0] + 7, nk[1] + 5); ctx.lineTo(hip[0] + 5, hip[1] - 16); ctx.quadraticCurveTo(hip[0] + 14, hip[1], hip[0] + 21 + sv, hip[1] + 18); ctx.quadraticCurveTo(hip[0], hip[1] + 25, hip[0] - 21 + sv, hip[1] + 18); ctx.quadraticCurveTo(hip[0] - 14, hip[1], hip[0] - 5, hip[1] - 16); ctx.closePath(); forma(ctx, c); }
  if (id === 'luis') { poli(ctx, [[nk[0] - 9, nk[1] + 5], [nk[0] + 9, nk[1] + 5], [hip[0] + 11, hip[1] - 4], [hip[0] + 3, hip[1] - 4], [nk[0], nk[1] + 14], [hip[0] - 3, hip[1] - 4], [hip[0] - 11, hip[1] - 4]]); forma(ctx, '#7a4526'); ctx.strokeStyle = '#ffc53a'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(nk[0], nk[1] + 5, 7, .2, 2.95); ctx.stroke(); }
  if (id === 'reporter') { poli(ctx, [[nk[0] - 13, nk[1] + 5], [nk[0] + 13, nk[1] + 5], [hip[0] + 13, hip[1] + 2], [hip[0] - 13, hip[1] + 2]]); forma(ctx, '#2f4fb0'); poli(ctx, [[nk[0] - 7, nk[1] + 5], [nk[0] + 7, nk[1] + 5], [nk[0], nk[1] + 22]]); forma(ctx, '#ffffff', 2); poli(ctx, [[nk[0] - 3, nk[1] + 7], [nk[0] + 3, nk[1] + 7], [nk[0] + 4, nk[1] + 22], [nk[0], nk[1] + 28], [nk[0] - 4, nk[1] + 22]]); forma(ctx, '#e8403a', 1.8); }
  if (id === 'itham' && (roupa === 'pijama' || roupa === 'chef')) { const c = roupa === 'chef' ? '#ffffff' : '#7fa6ff'; poli(ctx, [[nk[0] - 9, nk[1] + 5], [nk[0] + 9, nk[1] + 5], [hip[0] + 11, hip[1] - 2], [hip[0] - 11, hip[1] - 2]]); forma(ctx, c); ctx.fillStyle = K; for (const k of [.35, .6, .82]) { circ(ctx, lerp(nk[0], hip[0], k), lerp(nk[1], hip[1], k), 1.5); ctx.fill(); } }
  mao.forEach((q, i) => traco(ctx, [om, cot[i], q], LW, K));
  if (roupa === 'inverno' && id !== 'reporter') { const c = { itham: '#ffc02e', julia: '#ff8fc0', luis: '#2fae5a' }[id]; const v = vento * 26 + Math.sin(t * 7) * (3 + vento * 5); ctx.beginPath(); ctx.moveTo(nk[0] - 8, nk[1] + 1); ctx.quadraticCurveTo(nk[0] - 18 - v * .7, nk[1] + 12, nk[0] - 16 - v, nk[1] + 30 - vento * 18); ctx.lineTo(nk[0] - 6 - v, nk[1] + 32 - vento * 16); ctx.quadraticCurveTo(nk[0] - 6 - v * .6, nk[1] + 14, nk[0] + 2, nk[1] + 6); ctx.closePath(); forma(ctx, c, 2.3); rr(ctx, nk[0] - 14, nk[1] - 4, 28, 11, 5.5); forma(ctx, c, 2.3); }
  cabeca(() => { circ(ctx, 0, 0, R0); forma(ctx, id === 'julia' ? '#fff1e6' : PELE, 3.6); const g = ctx.createRadialGradient(-9, -10, 6, 0, 0, R0); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(.65, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(190,140,130,.32)'); ctx.fillStyle = g; circ(ctx, 0, 0, R0 - 1.7); ctx.fill(); rosto(ctx, st, e, m, t, sem); cabelo(ctx, id, roupa, false, (st.turn || 0) * 7, t, vento); if (st.mascara) { rr(ctx, -30, -12, 60, 19, 8); forma(ctx, '#6f4ad6'); ctx.fillStyle = '#fff'; ctx.font = '11px MontBlack'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('SONECA', 0, -2); } });
  // itens e maos
  const lu = roupa === 'inverno' ? { itham: '#4f7df0', julia: '#ffd9ea', luis: '#1f7a40' }[id] : PELE;
  mao.forEach((q, i) => { const n = i ? 'R' : 'L', h = st.item && st.item[n]; if (h) { ctx.save(); if (st.face === -1) { ctx.translate(q[0], 0); ctx.scale(-1, 1); ctx.translate(-q[0], 0); } item(ctx, h, q[0], q[1], t, 0, st.itemS || 1); ctx.restore(); } });
  mao.forEach((q) => { circ(ctx, q[0], q[1], 5.4); forma(ctx, lu, 2.4); });
  ctx.restore();
}
module.exports = { boneco, item, X, POSE, K, forma, traco, poli };
