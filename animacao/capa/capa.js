// Capa do episodio, 100% desenhada em 2D. Uso: node capa/capa.js [saida.jpg]
const fs = require('fs'), path = require('path');
const E = require('../render/engine');
const { createCanvas, ell, circ, rr, heartPath, hash, lerp, lingrad, radgrad } = E;
const W = 2560, H = 1440, K = '#17131f', PELE = '#fff4e6';
const cv = createCanvas(W, H), g = cv.getContext('2d');
const cam = () => { const c = createCanvas(W, H); return [c, c.getContext('2d')]; };
const fecha = (c, cor, lw = 13) => { c.lineJoin = c.lineCap = 'round'; c.fillStyle = cor; c.fill(); if (lw) { c.strokeStyle = K; c.lineWidth = lw; c.stroke(); } };
const linha = (c, pts, w, cor = K) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); if (pts.length === 3) c.quadraticCurveTo(...pts[1], ...pts[2]); else if (pts.length === 4) c.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]); else c.lineTo(...pts[1]); c.stroke(); };
const membro = (c, pts, w, cor = K) => { c.lineJoin = c.lineCap = 'round'; c.strokeStyle = cor; c.lineWidth = w; c.beginPath(); c.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) c.arcTo(...pts[i], ...pts[i + 1], 46); c.lineTo(...pts[pts.length - 1]); c.stroke(); };
const poli = (c, p) => { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); };

// recorta o personagem com contorno branco e sombra
function adesivo(fn, borda, cor, brilho) {
  const [a, c] = cam(); fn(c); const [b, d] = cam();
  for (let i = 0; i < 48; i++) d.drawImage(a, Math.cos(i * Math.PI / 24) * borda, Math.sin(i * Math.PI / 24) * borda);
  d.globalCompositeOperation = 'source-in'; d.fillStyle = cor; d.fillRect(0, 0, W, H);
  g.save(); g.shadowColor = brilho; g.shadowBlur = 70; g.drawImage(b, 0, 0); g.restore(); g.drawImage(a, 0, 0);
}

// ---------------- fundo ----------------
g.fillStyle = lingrad(g, 0, 0, 0, 1050, [[0, '#0c1550'], [.55, '#2b4fc0'], [1, '#86b9ff']]); g.fillRect(0, 0, W, H);
g.save(); g.translate(640, 700); for (let i = 0; i < 22; i++) { g.rotate(Math.PI / 11); g.fillStyle = 'rgba(150,200,255,.13)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-150, -1900); g.lineTo(150, -1900); g.fill(); } g.restore();
g.fillStyle = radgrad(g, 640, 700, 0, 900, [[0, 'rgba(170,220,255,.75)'], [1, 'rgba(120,180,255,0)']]); g.fillRect(0, 0, W, H);
for (const [x, h, l, c, n] of [[60, 470, 420, '#4a6bd0', '#dcebff'], [1240, 520, 460, '#4a6bd0', '#dcebff'], [560, 330, 430, '#5b80e0', '#e8f2ff']]) {
  poli(g, [[x - l, 1000], [x, 1000 - h], [x + l, 1000]]); g.fillStyle = c; g.fill();
  poli(g, [[x, 1000 - h], [x + l * .3, 1000 - h * .7], [x + l * .12, 1000 - h * .74], [x, 1000 - h * .62], [x - l * .13, 1000 - h * .73], [x - l * .3, 1000 - h * .7]]); g.fillStyle = n; g.fill(); }
const pinheiro = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); rr(g, -20, -60, 40, 80, 8); fecha(g, '#5a3324', 9);
  for (const [t, l, b] of [[-190, 135, -40], [-280, 108, -140], [-365, 78, -235]]) { g.beginPath(); g.moveTo(0, t - 30); g.quadraticCurveTo(l * .5, b - 60, l, b); g.quadraticCurveTo(0, b + 34, -l, b); g.quadraticCurveTo(-l * .5, b - 60, 0, t - 30); fecha(g, '#146b78', 9);
    g.beginPath(); g.moveTo(0, t - 24); g.quadraticCurveTo(l * .34, t + 30, l * .5, t + 62); g.quadraticCurveTo(l * .2, t + 44, l * .1, t + 70); g.quadraticCurveTo(-l * .1, t + 40, -l * .24, t + 66); g.quadraticCurveTo(-l * .36, t + 44, -l * .5, t + 62); g.quadraticCurveTo(-l * .34, t + 30, 0, t - 24); g.fillStyle = '#f4f9ff'; g.fill(); } g.restore(); };
pinheiro(150, 1040, 1.5); pinheiro(1180, 1000, 1.05); pinheiro(1335, 1040, 1.4);
// casa
g.fillStyle = '#1c7f86'; g.fillRect(1450, 0, W - 1450, 1180);
for (let y = 60; y < 1180; y += 92) { g.fillStyle = 'rgba(8,40,60,.45)'; g.fillRect(1450, y, W, 9); g.fillStyle = 'rgba(255,255,255,.10)'; g.fillRect(1450, y + 9, W, 7); }
g.fillStyle = lingrad(g, 1450, 0, 1620, 0, [[0, 'rgba(5,20,60,.55)'], [1, 'rgba(5,20,60,0)']]); g.fillRect(1450, 0, 200, 1180);
rr(g, 1424, -30, 58, 1230, 10); fecha(g, '#f3f7ff', 11);
// vao da porta com luz quente
rr(g, 1560, 120, 880, 1130, 26); fecha(g, '#ffffff', 13);
g.save(); rr(g, 1618, 178, 764, 1100, 12); g.clip(); g.fillStyle = radgrad(g, 1990, 560, 40, 800, [[0, '#fff3a0'], [.4, '#ffc02e'], [1, '#ff6a1f']]); g.fillRect(1600, 150, 900, 1200);
g.translate(1990, 560); for (let i = 0; i < 20; i++) { g.rotate(Math.PI / 10); g.fillStyle = 'rgba(255,255,255,.22)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-95, -1300); g.lineTo(95, -1300); g.fill(); } g.restore();
rr(g, 1618, 178, 764, 1100, 12); g.strokeStyle = K; g.lineWidth = 11; g.stroke();
// beiral com neve e gelo
g.beginPath(); g.moveTo(1390, -20); g.lineTo(1390, 62); let bx = 1390; for (let i = 0; bx < W; i++) { const l = 70 + hash(i) * 60; g.quadraticCurveTo(bx + l / 2, 62 + 34 + hash(i + 9) * 46, bx + l, 62); bx += l; } g.lineTo(W + 20, -20); g.closePath(); fecha(g, lingrad(g, 0, 0, 0, 100, [[0, '#ffffff'], [1, '#b9d6ff']]), 11);
for (const [x, l] of [[1500, 92], [1590, 60], [2470, 100], [2400, 66]]) { poli(g, [[x - 17, 84], [x + 17, 84], [x, 84 + l]]); fecha(g, '#bfe6ff', 8); }
// chao
g.beginPath(); g.moveTo(-20, 1035); g.bezierCurveTo(400, 960, 900, 1070, 1420, 1050); g.bezierCurveTo(1800, 1180, 2200, 1190, W + 20, 1130); g.lineTo(W + 20, H + 20); g.lineTo(-20, H + 20); g.closePath(); g.fillStyle = lingrad(g, 0, 1000, 0, H, [[0, '#ffffff'], [1, '#9cc2ff']]); g.fill(); g.strokeStyle = K; g.lineWidth = 11; g.stroke();
g.save(); g.clip(); g.fillStyle = radgrad(g, 2000, 1130, 60, 1150, [[0, 'rgba(255,205,70,1)'], [.45, 'rgba(255,220,120,.75)'], [1, 'rgba(255,235,170,0)']]); g.fillRect(0, 1000, W, 440); g.restore();

g.fillStyle = radgrad(g, W / 2, H / 2, 900, 1560, [[0, 'rgba(8,8,50,0)'], [1, 'rgba(8,8,50,.45)']]); g.fillRect(0, 0, W, H);
// neve atras
const neve = (n, s0, r0, r1, a) => { for (let i = 0; i < n; i++) { const x = hash(i + s0) * W, y = hash(i * 3.1 + s0) * H, r = lerp(r0, r1, hash(i * 7.7 + s0)); if (x > 1600 && x < 2400 && y > 170 && y < 1150) continue; g.fillStyle = `rgba(255,255,255,${a})`; ell(g, x, y, r * 1.35, r, -.5); g.fill(); } };
neve(170, 4, 4, 13, .9);

// ---------------- Julia ----------------
function julia(c) {
  const X0 = 2010, Y0 = 520;
  // cabelo atras
  c.save(); c.translate(X0, Y0); c.rotate(.13); c.scale(8.7, 8.7);
  c.beginPath(); c.moveTo(-26, -12); c.bezierCurveTo(-46, 2, -30, 28, -46, 52); c.quadraticCurveTo(-30, 60, -16, 48); c.lineTo(16, 48); c.quadraticCurveTo(30, 62, 48, 50); c.bezierCurveTo(32, 26, 46, 0, 26, -12); c.closePath(); fecha(c, '#c22a5a', 1.7);
  for (const s of [-1, 1]) { linha(c, [[s * 31, 14], [s * 28, 32], [s * 36, 46]], 1.3, '#8d1741'); } c.restore();
  // corpo e vestido
  membro(c, [[1975, 740], [1985, 1060]], 52);
  c.beginPath(); c.moveTo(1925, 800); c.lineTo(2030, 796); c.quadraticCurveTo(2040, 960, 2075, 1040); c.quadraticCurveTo(2160, 1160, 2215, 1270); c.quadraticCurveTo(2000, 1330, 1800, 1280); c.quadraticCurveTo(1870, 1130, 1912, 1030); c.quadraticCurveTo(1930, 930, 1925, 800); c.closePath(); fecha(c, lingrad(c, 1800, 0, 2200, 0, [[0, '#ff6d9e'], [1, '#e8296a']]));
  // braco na barriga
  membro(c, [[2020, 815], [2230, 930], [2035, 1010]], 46); circ(c, 2030, 1010, 44); fecha(c, PELE);
  // braco apontando
  membro(c, [[1950, 815], [1740, 900], [1500, 770]], 46);
  c.save(); c.translate(1490, 765); c.rotate(.46); rr(c, -118, -20, 110, 36, 18); fecha(c, PELE); circ(c, 0, 0, 50); fecha(c, PELE); rr(c, -112, -13, 90, 22, 11); c.fillStyle = PELE; c.fill(); for (const y of [10, 28]) linha(c, [[-34, y], [-20, y + 8], [-4, y + 3]], 8); c.restore();
  // cabeca
  c.save(); c.translate(X0, Y0); c.rotate(.13); c.scale(8.7, 8.7);
  circ(c, 0, 0, 27); fecha(c, radgrad(c, -8, -9, 3, 29, [[0, '#ffffff'], [.6, '#fff1e4'], [1, '#f4c5ac']]), 1.8);
  c.fillStyle = 'rgba(255,80,110,.55)'; for (const s of [-1, 1]) { ell(c, -2 + s * 18.5, 6, 5, 3.4); c.fill(); }
  // olhos gargalhando
  for (const s of [-1, 1]) { const x = -2 + s * 10.8, y = -3; c.beginPath(); c.moveTo(x - 8.4, y + 2.5); c.quadraticCurveTo(x, y - 15, x + 8.4, y + 2.5); c.quadraticCurveTo(x, y - 7, x - 8.4, y + 2.5); c.closePath(); c.fillStyle = '#b86fe6'; c.fill(); linha(c, [[x - 8, y + 2.5], [x, y - 10.5], [x + 8, y + 2.5]], 2.7); for (const [a, b] of [[7.6, 1.5], [6, -1.8], [3.7, -3.6]]) linha(c, [[x + s * a, y + b], [x + s * (a + 4.2), y + b - 3.4]], 1.5); linha(c, [[x - 7, y - 11 - s], [x, y - 16], [x + 7, y - 11 + s]], 2, '#6a1636'); }
  // boca enorme
  const boca = () => { c.beginPath(); c.moveTo(-17, 5.6); c.quadraticCurveTo(-2, 9.2, 13, 5.6); c.bezierCurveTo(15.5, 25, -19.5, 25, -17, 5.6); c.closePath(); }; boca(); c.fillStyle = '#5a0d22'; c.fill(); c.save(); boca(); c.clip(); c.fillStyle = '#ff6f86'; ell(c, -2, 21.5, 10, 6); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-18, 4); c.quadraticCurveTo(-2, 8, 14, 4); c.lineTo(13, 9.6); c.quadraticCurveTo(-2, 13.2, -17, 9.6); c.fill(); c.restore(); boca(); c.strokeStyle = '#d5164a'; c.lineWidth = 2.4; c.lineJoin = 'round'; c.stroke();
  // franja e laco
  c.beginPath(); c.moveTo(-29, 4); c.bezierCurveTo(-37, -41, 37, -43, 29, 4); c.bezierCurveTo(26, -12, 16, -19, 6, -21); c.bezierCurveTo(-6, -13, -22, -13, -29, 4); c.closePath(); fecha(c, lingrad(c, 0, -34, 0, 4, [[0, '#ea4a7c'], [1, '#b8214f']]), 1.8); linha(c, [[-20, -19], [-10, -29], [4, -29]], 2, 'rgba(255,190,210,.75)');
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(13, -31); c.quadraticCurveTo(13 + s * 9, -46, 13 + s * 18, -39); c.lineTo(13 + s * 17, -22); c.quadraticCurveTo(13 + s * 9, -21, 13, -31); fecha(c, '#ffd034', 1.6); } circ(c, 13, -31, 4.2); fecha(c, '#ff9422', 1.5);
  // lagrimas de riso
  for (const [x, y, r] of [[-28, -4, .9], [25, -6, -.9], [-33, -13, 1.2], [31, -14, -1.2]]) { c.save(); c.translate(x, y); c.rotate(r + Math.PI * (x < 0 ? -.32 : .32)); c.beginPath(); c.moveTo(0, -4.6); c.quadraticCurveTo(4, 1, 0, 3.2); c.quadraticCurveTo(-4, 1, 0, -4.6); fecha(c, '#66ccff', 1); c.restore(); }
  c.restore();
}
adesivo(julia, 15, '#ffffff', 'rgba(255,240,170,.95)');

// ---------------- Itham ----------------
// chifre: curva central com raio que afina, estrias e brilho
function chifre(c, p, r0, cor) {
  const B = (t) => { const u = 1 - t; return [0, 1].map((k) => u * u * u * p[0][k] + 3 * u * u * t * p[1][k] + 3 * u * t * t * p[2][k] + t * t * t * p[3][k]); }, N = 40, e = [], d = [], C = [];
  for (let i = 0; i <= N; i++) { const t = i / N, a = B(t), b = B(Math.min(1, t + .01)), z = B(Math.max(0, t - .01)), dx = b[0] - z[0], dy = b[1] - z[1], l = Math.hypot(dx, dy), r = r0 * Math.pow(1 - t, .62) + 3; e.push([a[0] - dy / l * r, a[1] + dx / l * r]); d.unshift([a[0] + dy / l * r, a[1] - dx / l * r]); C.push([a, [-dy / l, dx / l], r]); }
  const f = () => poli(c, e.concat(d)); f(); fecha(c, lingrad(c, ...p[0], ...p[3], cor), 15); c.save(); f(); c.clip();
  for (let i = 3; i < N * .72; i += 4) { const [a, n, r] = C[i], [q] = C[Math.min(N, i + 2)]; linha(c, [[a[0] - n[0] * r, a[1] - n[1] * r], [q[0], q[1]], [a[0] + n[0] * r, a[1] + n[1] * r]], 6, 'rgba(110,60,20,.55)'); }
  c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = r0 * .28; c.lineCap = 'round'; c.beginPath(); C.slice(4, 30).forEach(([a, n, r], i) => { const s = p[3][0] < p[0][0] ? 1 : 1, q = [a[0] - r * .42 * s, a[1] - r * .1]; i ? c.lineTo(...q) : c.moveTo(...q); }); c.stroke(); c.restore();
}
const IX = 690, IY = 800, IS = 10.4, IR = -.07;
function itham(c) {
  // pernas abertas no chao, corpo caido
  membro(c, [[745, 1285], [470, 1190], [300, 1345]], 52); membro(c, [[745, 1285], [1010, 1180], [1190, 1335]], 52);
  for (const [x, r, s] of [[262, -.25, -1], [1232, .25, 1]]) { ell(c, x, 1338, 92, 56, r); fecha(c, '#8d4a26'); ell(c, x - 20 * s, 1318, 34, 14, r); c.fillStyle = 'rgba(255,255,255,.25)'; c.fill(); }
  membro(c, [[715, 1040], [745, 1285]], 56);
  // bracos: maos apoiadas na neve
  membro(c, [[718, 1095], [560, 1130], [545, 1335]], 50); membro(c, [[718, 1095], [905, 1130], [935, 1330]], 50);
  // cachecol
  c.beginPath(); c.moveTo(640, 1070); c.quadraticCurveTo(570, 1120, 600, 1250); c.lineTo(700, 1240); c.quadraticCurveTo(690, 1150, 740, 1090); c.closePath(); fecha(c, '#ffb81f'); for (const x of [612, 645, 678]) linha(c, [[x, 1246], [x + 2, 1276]], 12, '#ffb81f');
  rr(c, 570, 1035, 300, 88, 44); fecha(c, '#ffc737');
  for (const [x, y] of [[540, 1345], [940, 1340]]) { circ(c, x, y, 50); fecha(c, '#4a78f0'); }
  // chifres (dois pares)
  c.save(); c.translate(IX, IY); c.rotate(IR);
  const M = ['#a8672c', '#f1c67c', '#fff3cf'], cr = [[0, M[0]], [.35, M[1]], [1, M[2]]];
  for (const s of [-1, 1]) chifre(c, [[s * 105, -290], [s * 150, -440], [s * 330, -430], [s * 215, -640]], 47, cr);
  for (const s of [-1, 1]) chifre(c, [[s * 235, -190], [s * 470, -235], [s * 560, -390], [s * 420, -560]], 72, cr);
  c.restore();
  c.save(); c.translate(IX, IY); c.rotate(IR); c.scale(IS, IS);
  // cabeca
  circ(c, 0, 0, 27); fecha(c, radgrad(c, -8, -9, 3, 29, [[0, '#ffffff'], [.55, '#f6f2ff'], [1, '#9dc0f5']]), 1.6);
  c.fillStyle = 'rgba(255,90,100,.5)'; for (const s of [-1, 1]) { ell(c, 1 + s * 20, 9, 4.6, 3.4); c.fill(); }
  // rios de lagrimas
  for (const s of [-1, 1]) { const x = 1 + s * 11.5; c.beginPath(); c.moveTo(x - 6, 4); c.bezierCurveTo(x - 7 + s * 2, 12, x - 5 + s * 4, 18, x - 6 + s * 4, 25.5); c.lineTo(x + 5.5 + s * 2.4, 25 - 1.5); c.bezierCurveTo(x + 6 + s * 3, 16, x + 7, 12, x + 6, 4); c.closePath(); c.save(); circ(c, 0, 0, 27); c.clip(); c.beginPath(); c.moveTo(x - 5.6, 3); c.lineTo(x + 5.6, 3); c.quadraticCurveTo(x + 5 + s * 3, 16, x + 5 + s * 1, 30); c.lineTo(x - 5 + s * 1, 30); c.quadraticCurveTo(x - 5 + s * 3, 16, x - 5.6, 3); c.closePath(); fecha(c, '#57c1ff', 1.1); linha(c, [[x - 2, 7], [x - 1.4 + s * 2, 16], [x - 1.6 + s * 1, 24]], 1.7, 'rgba(255,255,255,.85)'); c.restore(); }
  // olhos enormes cheios de agua
  for (const s of [-1, 1]) { const x = 1 + s * 11, y = -1.5; ell(c, x, y, 9.6, 11); fecha(c, '#ffffff', 1.6); c.save(); ell(c, x, y, 8.9, 10.3); c.clip(); c.fillStyle = K; ell(c, x + 1.9, y - 1.4, 6.5, 7.7); c.fill(); c.fillStyle = '#5a3320'; ell(c, x + 1.9, y + 1.8, 4.6, 3.8); c.fill(); c.fillStyle = '#6fd0ff'; c.beginPath(); c.moveTo(x - 10, y + 6.4); c.quadraticCurveTo(x - 4, y + 4, x, y + 6.4); c.quadraticCurveTo(x + 5, y + 8.6, x + 10, y + 5.6); c.lineTo(x + 10, y + 12); c.lineTo(x - 10, y + 12); c.fill(); c.fillStyle = '#fff'; circ(c, x - .8, y - 5, 2.8); c.fill(); circ(c, x + 4.6, y + .4, 1.5); c.fill(); circ(c, x - .4, y + 2.4, 1); c.fill(); c.restore(); ell(c, x, y, 9.6, 11); c.strokeStyle = K; c.lineWidth = 1.6; c.stroke();
  }
  
  // boca de choro tremida
  const boca = () => { c.beginPath(); c.moveTo(-10.5, 22.4); c.bezierCurveTo(-9.5, 10, 11.5, 10, 12.5, 22.4); c.quadraticCurveTo(9.4, 20.6, 6.8, 22.4); c.quadraticCurveTo(4, 24.4, 1, 22.4); c.quadraticCurveTo(-2, 20.4, -4.8, 22.4); c.quadraticCurveTo(-7.6, 24.4, -10.5, 22.4); c.closePath(); }; boca(); c.fillStyle = '#5a0d22'; c.fill(); c.save(); boca(); c.clip(); c.fillStyle = '#ff6f86'; ell(c, 1, 23.6, 7, 4); c.fill(); c.fillStyle = '#fff'; c.fillRect(-7, 11, 16, 4.5); c.restore(); boca(); c.strokeStyle = K; c.lineWidth = 1.7; c.stroke();
  // cabelo e gorro
  poli(c, [[-28, 0], [-28, -14], [28, -14], [28.5, 0], [25.5, -8], [21, -13], [1, -14], [-20, -13], [-24.5, -8]]); fecha(c, '#6b3d24', 1.5);
  
  c.beginPath(); c.moveTo(-30, -17); c.bezierCurveTo(-30, -49, 30, -49, 30, -17); c.closePath(); fecha(c, lingrad(c, 0, -42, 0, -16, [[0, '#ff5a4a'], [1, '#cf2430']]), 1.7); linha(c, [[-20, -28], [-14, -37], [-4, -39]], 2.2, 'rgba(255,200,190,.7)');
  circ(c, 0, -44, 7.4); fecha(c, '#ffffff', 1.6); c.fillStyle = '#c9dcff'; ell(c, 1.6, -41.6, 4, 2.6, -.5); c.fill();
  rr(c, -33.5, -25, 67, 11.5, 5.7); fecha(c, '#ffffff', 1.7); for (let i = -4; i < 5; i++) linha(c, [[i * 6.9, -22.6], [i * 6.9, -16.2]], 1.1, '#b9cbea');
  for (const s of [-1, 1]) linha(c, [[1 + s * 5.5, -18.4], [1 + s * 12, -17], [1 + s * 20, -10.6]], 3.6, '#2c150c');
  c.restore();
}
// poca de lagrimas
ell(g, 740, 1372, 640, 62); g.fillStyle = 'rgba(40,70,170,.28)'; g.fill(); ell(g, 740, 1376, 560, 48); g.fillStyle = '#6fcbff'; g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.stroke(); ell(g, 620, 1366, 180, 11); g.fillStyle = 'rgba(255,255,255,.55)'; g.fill();
adesivo(itham, 16, '#ffffff', 'rgba(20,40,130,.9)');
// lagrimas em jato para os lados
const gota = (x, y, r, s) => { g.save(); g.translate(x, y); g.rotate(r); g.scale(s, s); g.beginPath(); g.moveTo(0, -46); g.bezierCurveTo(12, -18, 30, -4, 30, 14); g.arc(0, 14, 30, 0, Math.PI); g.bezierCurveTo(-30, -4, -12, -18, 0, -46); g.closePath(); fecha(g, '#57c1ff', 10); g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, -10, 12, 6, 12, .3); g.fill(); g.restore(); };
for (const [x, y, r, s] of [[352, 880, 1.0, 1.05], [262, 950, .7, .8], [215, 1080, .25, .95], [330, 1075, .4, .6], [1032, 850, -1.0, 1.05], [1125, 925, -.7, .8], [1172, 1055, -.25, .95], [1060, 1050, -.4, .6]]) gota(x, y, r, s);

// ---------------- letras ----------------
function letras(t, x, y, tam, rot, topo, base, borda, fonte = 'Anton') {
  g.save(); g.translate(x, y); g.rotate(rot); g.font = `${tam}px ${fonte}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
  g.save(); g.translate(0, tam * .06); g.strokeStyle = K; g.lineWidth = borda * 2.1; g.strokeText(t, 0, 0); g.restore();
  g.strokeStyle = '#ffffff'; g.lineWidth = borda * 2.1; g.strokeText(t, 0, 0); g.strokeStyle = K; g.lineWidth = borda * 1.35; g.strokeText(t, 0, 0);
  g.fillStyle = lingrad(g, 0, -tam * .86, 0, 0, [[0, topo], [1, base]]); g.fillText(t, 0, 0); g.restore();
}
letras('HA', 1505, 330, 200, -.2, '#ff8fb0', '#ff1f5a', 24); letras('HA', 1415, 575, 160, -.1, '#ff8fb0', '#ff1f5a', 20); letras('HA!', 2432, 560, 138, .16, '#ff8fb0', '#ff1f5a', 19);
letras('TRAÍDO!', 1785, 1380, 318, -.045, '#fff27a', '#ff9d00', 33);

// neve na frente e moldura escura
for (const [x, y, r] of [[90, 190, 30], [310, 90, 20], [1290, 120, 26], [60, 700, 22], [1330, 900, 24], [2500, 640, 26], [1010, 90, 16], [2490, 1010, 18], [120, 1290, 20]]) { g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, x, y, r * 1.3, r, -.5); g.fill(); }
const out = process.argv[2] || path.join(__dirname, 'capa-neve-2k.jpg'); fs.writeFileSync(out, out.endsWith('png') ? cv.toBuffer('image/png') : cv.toBuffer('image/jpeg', 93)); console.log(out, fs.statSync(out).size);
