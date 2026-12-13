// ===================== CENAS DO EPISODIO: objetos, acessorios, sprites, quadros no cenario, tela dividida, noite =====================
// Entra depois do fx.js e antes dos arquivos de cada parte da historia.

// ---------------- objetos de mao (coordenadas da mao; o boneco tem ~300 u de altura = 1,78 m) ----------------
const _drawProp4 = drawProp2;
drawProp2 = function (c, kind, t, side) {
  if (_drawProp4(c, kind, t, side)) return true;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.lineCap = 'round';
  const smoke = (x, y, k = 1) => { c.save(); for (let i = 0; i < 4; i++) { const u = ((t * .7 + i / 4) % 1); c.globalAlpha = (1 - u) * .55 * k; c.fillStyle = '#8a8a92';
    c.beginPath(); c.arc(x + Math.sin(t * 3 + i * 2) * 8 * u, y - u * 70, 7 + u * 14, 0, 7); c.fill() } c.restore() };
  if (kind == 'toalha') { c.save(); c.fillStyle = '#fbfbf6'; c.beginPath(); for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283, r = 16 + (i % 2) * 7; c.lineTo(Math.cos(an) * r, Math.sin(an) * r * .85) } c.closePath(); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.moveTo(-8, -4); c.lineTo(6, 6); c.stroke(); c.restore(); return true }   // papel-toalha amassado
  if (kind == 'sackR' || kind == 'sackRinv') {   // saco de racao laranja (vazio, amassado); inv = de boca para baixo
    c.save(); if (kind == 'sackRinv') c.rotate(Math.PI);
    c.fillStyle = '#f08a24'; c.beginPath(); c.moveTo(-24, 4); c.lineTo(24, 4); c.lineTo(28, 66); c.quadraticCurveTo(0, 74, -28, 66); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.roundRect(-26, -4, 52, 12, 3); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 38, 13, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#8a5a2b'; for (const [x, y, r] of [[0, 41, 5], [-6, 32, 3], [6, 32, 3], [-9, 38, 2.6], [9, 38, 2.6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill() }
    c.restore(); return true }
  if (kind == 'tray' || kind == 'trayEmpty') {   // bandeja com a torrada queimada de coracao e uma xicara
    c.save(); c.translate(18, -6); c.fillStyle = '#d9dde3'; c.beginPath(); c.ellipse(0, 0, 62, 13, 0, 0, 7); c.fill(); c.stroke();
    if (kind == 'tray') { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-14, -6, 30, 8, 0, 0, 7); c.fill(); c.stroke();
      c.save(); c.translate(-14, -14); c.scale(1, .8); c.fillStyle = '#1d1a1a'; heartPath(c, 20); c.fill(); c.stroke(); c.restore(); smoke(-14, -24);
      c.fillStyle = '#ff7aa8'; c.beginPath(); c.roundRect(24, -26, 18, 20, 4); c.fill(); c.stroke(); c.beginPath(); c.arc(44, -17, 5, -1.4, 1.4); c.stroke() }
    c.restore(); return true }
  if (kind == 'toast') { c.save(); c.translate(0, -18); c.fillStyle = '#1d1a1a'; heartPath(c, 24); c.fill(); c.stroke(); c.fillStyle = '#3a2a22'; c.beginPath(); c.ellipse(-6, -8, 6, 3, -.5, 0, 7); c.fill(); smoke(0, -16); c.restore(); return true }
  if (kind == 'broom') {   // vassoura: cabo comprido, cerdas amarelas embaixo
    c.save(); c.rotate(side > 0 ? -.08 : .08); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(0, -120); c.lineTo(0, 150); c.stroke(); c.strokeStyle = '#c9874a'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#f2c94c'; c.lineWidth = 3.5; c.strokeStyle = INK; c.beginPath(); c.moveTo(-10, 150); c.lineTo(10, 150); c.lineTo(26, 200); c.lineTo(-26, 200); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e04f4f'; c.fillRect(-11, 142, 22, 10); c.strokeRect(-11, 142, 22, 10); c.restore(); return true }
  if (kind == 'broomUp') {   // vassoura erguida (pose de heroi): cerdas para cima
    c.save(); c.rotate(Math.PI + (side > 0 ? .25 : -.25)); return drawProp2(c, 'broom', t, side) && (c.restore(), true) }
  if (kind == 'hammer') { c.save(); c.rotate(-.5); c.fillStyle = '#c9874a'; c.beginPath(); c.roundRect(-5, -10, 10, 60, 3); c.fill(); c.stroke();
    c.fillStyle = '#8a9099'; c.beginPath(); c.roundRect(-20, -22, 40, 16, 3); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'plank') { c.save(); c.rotate(side > 0 ? -.05 : .05); c.fillStyle = '#d9a066'; c.beginPath(); c.roundRect(-90, -10, 180, 20, 3); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(120,70,30,.5)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-70, -2); c.lineTo(60, -2); c.stroke(); c.restore(); return true }
  if (kind == 'rose') { c.save(); c.rotate(-.4); c.strokeStyle = '#2f8f3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 20); c.lineTo(0, -40); c.stroke();
    c.fillStyle = '#e0244a'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -48, 13, 15, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -50, 6, 0, 5); c.stroke(); c.restore(); return true }
  if (kind == 'perfume' || kind == 'perfumeSpray') { c.save(); c.translate(0, -10); c.fillStyle = '#ff8fc0'; c.beginPath(); c.roundRect(-13, -26, 26, 34, 8); c.fill(); c.stroke();
    c.fillStyle = '#ffd166'; c.beginPath(); c.roundRect(-5, -36, 10, 10, 2); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(-5, -14, 3, 8, 0, 0, 7); c.fill();
    if (kind == 'perfumeSpray') for (let i = 0; i < 12; i++) { const u = ((t * 2.5 + i / 12) % 1); c.globalAlpha = (1 - u) * .7; c.fillStyle = '#ffc6de'; c.beginPath(); c.arc(8 + u * 90, -32 - u * 30 + Math.sin(i * 7) * 30 * u, 6 + u * 16, 0, 7); c.fill() }
    c.restore(); return true }
  if (kind == 'flowerP') { c.save(); c.strokeStyle = '#3aa655'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 16); c.lineTo(2, -44); c.stroke(); c.strokeStyle = INK; c.lineWidth = 3;
    c.fillStyle = '#ff7ab6'; for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.beginPath(); c.ellipse(2 + Math.cos(a) * 11, -50 + Math.sin(a) * 11, 8, 6, a, 0, 7); c.fill(); c.stroke() }
    c.fillStyle = '#ffd166'; c.beginPath(); c.arc(2, -50, 7, 0, 7); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'rope') { c.save(); c.fillStyle = '#e9e2cf'; c.strokeStyle = INK; c.lineWidth = 3; for (const r of [24, 17, 10]) { c.beginPath(); c.ellipse(0, 6, r, r * .8, 0, 0, 7); c.stroke() }
    c.strokeStyle = '#4fa3e0'; c.lineWidth = 4; for (const r of [24, 17, 10]) { c.beginPath(); c.ellipse(0, 6, r, r * .8, 0, 0, 7); c.stroke() } c.restore(); return true }
  if (kind == 'screwdriver') { c.save(); c.rotate(-.9); c.fillStyle = '#e04f4f'; c.beginPath(); c.roundRect(-6, -4, 12, 26, 4); c.fill(); c.stroke(); c.strokeStyle = '#9aa1ab'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -32); c.stroke(); c.restore(); return true }
  if (kind == 'guitar') { c.save(); c.rotate(-.55); c.fillStyle = '#ff9f1c'; c.beginPath(); c.ellipse(-8, 12, 26, 20, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.ellipse(-8, -14, 20, 16, 0, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#5a3a1a'; c.beginPath(); c.arc(-8, 4, 7, 0, 7); c.fill(); c.fillStyle = '#c9874a'; c.beginPath(); c.roundRect(-13, -80, 10, 66, 2); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'cereal') { c.save(); c.rotate(side > 0 ? -.12 : .12); c.fillStyle = '#ffcf3a'; c.beginPath(); c.roundRect(-26, -64, 52, 70, 3); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-20, -54, 40, 42, 2); c.fill(); c.save(); c.translate(0, -30); c.fillStyle = '#e8325f'; heartPath(c, 12); c.fill(); c.restore();
    c.fillStyle = '#e8325f'; c.font = '700 11px Caveat'; c.textAlign = 'center'; c.fillText('TE AMO', 0, -14); c.restore(); return true }
  if (kind == 'leaflet') { c.save(); c.rotate(Math.sin(t * 22) * .5); c.fillStyle = '#ffe14d'; c.beginPath(); c.moveTo(-4, -2); c.lineTo(40, -30); c.lineTo(52, 4); c.lineTo(8, 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e03a3a'; c.font = '900 12px Montserrat'; c.save(); c.translate(24, 2); c.rotate(-.55); c.textAlign = 'center'; c.fillText('OFERTA', 0, 0); c.restore(); c.restore(); return true }
  if (kind == 'ring') { c.save(); c.translate(0, -14); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.ellipse(0, 0, 11, 8, 0, 0, 7); c.stroke(); c.strokeStyle = '#d8dde4'; c.lineWidth = 4; c.stroke();
    for (let i = 0; i < 4; i++) sparkleLocal(c, Math.cos(t * 3 + i * 1.6) * 24, -14 + Math.sin(t * 3 + i * 1.6) * 14, 6 * Math.abs(Math.sin(t * 4 + i))); c.restore(); return true }
  if (kind == 'towelP') { c.save(); c.fillStyle = '#fbfbf7'; c.beginPath(); c.moveTo(-12, -10); c.quadraticCurveTo(0, -24, 14, -10); c.lineTo(18, 16); c.quadraticCurveTo(0, 8, -16, 16); c.closePath(); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'peach') { c.save(); c.fillStyle = '#d8dde4'; c.beginPath(); c.roundRect(-14, -34, 28, 36, 3); c.fill(); c.stroke(); c.fillStyle = '#ff9f43'; c.fillRect(-14, -26, 28, 18); c.strokeRect(-14, -26, 28, 18);
    c.fillStyle = '#ffcf9a'; c.beginPath(); c.arc(0, -17, 6, 0, 7); c.fill(); c.restore(); return true }
  if (kind == 'cookieP') { c.save(); c.rotate(-.2); c.fillStyle = '#5a8dee'; c.beginPath(); c.roundRect(-28, -14, 56, 22, 6); c.fill(); c.stroke(); c.fillStyle = '#c98a4b'; for (const x of [-12, 4]) { c.beginPath(); c.arc(x, -3, 7, 0, 7); c.fill(); c.stroke() } c.restore(); return true }
  if (kind == 'cookie') { c.save(); c.fillStyle = '#c98a4b'; c.beginPath(); c.arc(0, -6, 10, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#5a3a1a'; for (const [x, y] of [[-3, -8], [4, -4], [0, -1]]) { c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill() } c.restore(); return true }
  if (kind == 'lantern') { c.save(); const g = c.createRadialGradient(0, -14, 0, 0, -14, 70); g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -14, 70, 0, 7); c.fill();
    c.fillStyle = '#ffd166'; c.beginPath(); c.roundRect(-11, -30, 22, 30, 5); c.fill(); c.stroke(); c.fillStyle = '#fff6c8'; c.fillRect(-7, -25, 14, 18); c.restore(); return true }
  if (kind == 'leash') { c.save(); c.strokeStyle = '#e04f4f'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(30, 60, 70, 70); c.stroke(); c.restore(); return true }
  if (kind == 'radioS') { c.save(); c.fillStyle = '#d9463a'; c.beginPath(); c.roundRect(-24, -26, 48, 30, 5); c.fill(); c.stroke(); c.fillStyle = '#2a2a2e'; c.beginPath(); c.arc(-9, -11, 8, 0, 7); c.fill(); c.strokeStyle = INK; c.beginPath(); c.moveTo(16, -26); c.lineTo(26, -60); c.stroke(); c.restore(); return true }
  return false;
};
function sparkleLocal(c, x, y, s) { if (s < .5) return; c.save(); c.translate(x, y); c.fillStyle = '#fff6b0'; c.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .3 : s, an = i * Math.PI / 4; c.lineTo(Math.cos(an) * r, Math.sin(an) * r) } c.closePath(); c.fill(); c.restore() }

// ---------------- acessorios (campos da pose): shades, rose, bowtie, gel, apronG, beard, bags, messy, blanket ----------------
const _faceExtra4 = faceExtra;
faceExtra = function (c, ch, C, p, hx, ey, eyeD, t) {
  _faceExtra4(c, ch, C, p, hx, ey, eyeD, t);
  c.save(); c.strokeStyle = INK; c.lineCap = 'round'; c.lineJoin = 'round';
  if (p.bags) { c.strokeStyle = `rgba(110,70,120,${.55 * p.bags})`; c.lineWidth = 3; for (const s of [-1, 1]) { c.beginPath(); c.arc(hx + s * eyeD, ey + 6, 11, .3, Math.PI - .3); c.stroke() } c.strokeStyle = INK }
  if (p.beard) {   // barba por fazer: sombra leve e pontinhos dentro do contorno do queixo
    c.save(); c.beginPath(); c.moveTo(hx - 46, -232); c.quadraticCurveTo(hx - 44, -196, hx, -186); c.quadraticCurveTo(hx + 44, -196, hx + 46, -232); c.quadraticCurveTo(hx + 30, -206, hx + 16, -206); c.quadraticCurveTo(hx, -214, hx - 16, -206); c.quadraticCurveTo(hx - 30, -206, hx - 46, -232); c.closePath();
    c.clip(); c.fillStyle = '#6b4a2e'; c.globalAlpha = .3 * Math.min(1, p.beard); c.fill(); c.globalAlpha = Math.min(1, p.beard) * .7;
    for (let i = 0; i < 170; i++) { c.beginPath(); c.arc(hx - 46 + hsh(i * 1.7) * 92, -232 + hsh(i * 3.3 + 1) * 48, 1.3, 0, 7); c.fill() }
    c.restore(); c.globalAlpha = 1 }
  if (p.shades) {   // oculos escuros de estrela de cinema
    c.lineWidth = 3.5; c.fillStyle = '#1b1c22';
    for (const s of [-1, 1]) { c.beginPath(); c.roundRect(hx + s * eyeD - 17, ey - 13, 34, 24, 9); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(hx + s * eyeD - 7, ey - 5, 5, 3, -.5, 0, 7); c.fill(); c.fillStyle = '#1b1c22' }
    c.beginPath(); c.moveTo(hx - eyeD + 17, ey - 4); c.quadraticCurveTo(hx, ey - 10, hx + eyeD - 17, ey - 4); c.stroke() }
  if (p.rose) {   // rosa vermelha na boca
    const mx = hx + 6, my = -208; c.strokeStyle = '#2f8f3a'; c.lineWidth = 5; c.beginPath(); c.moveTo(mx - 20, my + 4); c.lineTo(mx + 46, my - 6); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#e0244a'; c.beginPath(); c.ellipse(mx + 56, my - 10, 13, 15, .4, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.arc(mx + 56, my - 12, 6, 0, 5); c.stroke();
    c.fillStyle = '#3aa655'; c.beginPath(); c.ellipse(mx + 24, my - 6, 8, 4, -.6, 0, 7); c.fill(); c.stroke() }
  if (p.gel) { c.fillStyle = 'rgba(255,255,255,.75)'; for (const [dx, dy, r] of [[-14, -296, 9], [10, -306, 6], [24, -292, 4]]) { c.beginPath(); c.ellipse(hx + dx, dy, r, r * .45, -.5, 0, 7); c.fill() }
    for (let i = 0; i < 3; i++) sparkleLocal(c, hx - 30 + i * 30, -318 - (i % 2) * 10, 7 * Math.abs(Math.sin(t * 3 + i * 2))) }
  if (p.messy) {   // cabelo do Seu Ze em pe (laterais arrepiadas)
    c.fillStyle = '#d4d4d8'; c.lineWidth = 3; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = hx + s * (40 + k * 6), y = -262 + k * 12;
      c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x + s * (18 + k * 4), y - 16 + k * 4); c.lineTo(x + s * 4, y + 2); c.closePath(); c.fill(); c.stroke() } }
  if (p.cheek) { c.fillStyle = `rgba(255,80,120,${.45 * p.cheek})`; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 30, -214, 16, 8, 0, 0, 7); c.fill() } }
  c.restore();
};
const _torsoExtra4 = torsoExtra;
torsoExtra = function (c, ch, C, p, w, top, bodyH, turn, t) {
  _torsoExtra4(c, ch, C, p, w, top, bodyH, turn, t);
  c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
  if (p.apronG) {   // avental rosa de babados com coracao (Gustavo cozinheiro)
    const ax = turn * 8, aw = w * .8; c.fillStyle = '#ff9ec0';
    c.beginPath(); c.moveTo(ax - aw * .6, top + 16); c.lineTo(ax + aw * .6, top + 16); c.lineTo(ax + aw, 2); c.lineTo(ax - aw, 2); c.closePath(); c.fill(); c.stroke();
    c.save(); c.translate(ax, top + bodyH * .5); c.fillStyle = '#e8325f'; heartPath(c, 14); c.fill(); c.stroke(); c.restore();
    c.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) { c.beginPath(); c.arc(ax + i * aw * .28, 4, aw * .15, 0, Math.PI); c.fill(); c.stroke() } }
  if (p.bowtie) {   // gravata borboleta de fita de presente (vermelha com bolinhas)
    const bx = turn * 6, by = top + 8; c.fillStyle = '#e8325f';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + s * 24, by - 13); c.quadraticCurveTo(bx + s * 30, by, bx + s * 24, by + 13); c.closePath(); c.fill(); c.stroke() }
    c.beginPath(); c.arc(bx, by, 6, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#ffd166'; for (const [dx, dy] of [[-14, -3], [15, 2], [-17, 5]]) { c.beginPath(); c.arc(bx + dx, by + dy, 2.4, 0, 7); c.fill() }
    c.strokeStyle = '#ffd166'; c.lineWidth = 3; c.beginPath(); c.moveTo(bx + 4, by + 4); c.quadraticCurveTo(bx + 14, by + 26, bx + 6, by + 34); c.stroke() }
  if (p.blanket) {   // cobertor laranja nos ombros
    c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(-w * 1.15, top + 10); c.quadraticCurveTo(0, top - 18, w * 1.15, top + 10); c.lineTo(w * 1.25, -bodyH * .05); c.lineTo(-w * 1.25, -bodyH * .05); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,220,180,.9)'; c.lineWidth = 3; for (const y of [.35, .6]) { c.beginPath(); c.moveTo(-w * 1.1, top + bodyH * y); c.lineTo(w * 1.1, top + bodyH * y); c.stroke() } }
  c.restore();
};

// ---------------- sprites (objetos renderizados sozinhos no Blender, mesma camera do cenario) ----------------
var SPRITES = { rd_casa: ['car'], rd_av: ['car2', 'amb'], mkb_dpwide: ['rack'], mkv_dpdoor: ['rack2'], mk_exlot: ['crash'] };
// ator que desenha o sprite deslocado (dx, dy em pixels do cenario 2400x1350); sh = [x0, x1, y, largura] sombra no chao (m)
function SPR(n, name, at, dx = 0, dy = 0, o = {}) {
  return { at, z: 0, front: o.front, _spr: 1, draw: () => {
    const im = PL[n].S && PL[n].S[name]; if (!im) return;
    if (o.sh) { const [x0, x1, y, wd] = o.sh, a = proj(n, x0, y - wd / 2), b = proj(n, x1, y + wd / 2), c0 = proj(n, (x0 + x1) / 2, y);
      X.save(); X.translate(dx, 0); X.fillStyle = 'rgba(20,20,40,.32)'; X.beginPath(); X.ellipse(c0[0], c0[1] + 4, Math.abs(b[0] - a[0]) / 2 + 20, Math.max(10, Math.abs(b[1] - a[1]) / 2), 0, 0, 7); X.fill(); X.restore() }
    X.save(); X.globalAlpha = o.a ?? 1; if (o.rot) { const p = proj(n, ...o.rotAt); X.translate(p[0] + dx, p[1] + dy); X.rotate(o.rot * D2R); X.translate(-p[0] - dx, -p[1] - dy) }
    X.drawImage(im, dx, dy, 2400, 1350); X.restore() } };
}
const _loadPlates0 = loadPlates;
loadPlates = async function (names) { await _loadPlates0(names); await loadSprites() };
async function loadSprites() {
  for (const n in PL) { const bn = n.split('~')[0]; if (!SPRITES[bn]) continue; PL[n].S = {};
    for (const sp of SPRITES[bn]) { const im = await IMG('plates/' + bn + '_' + sp + '.png'); PL[n].S[sp] = im && PL[n].grade && PL[n].grade != 'none' ? await bake(im, PL[n].grade, 'image/png') : im } }
}

// ---------------- desenho num retangulo do cenario (foto na parede, tela de TV, lousa, relogio) ----------------
// P0 canto de cima a esquerda, P1 canto de cima a direita, P3 canto de baixo a esquerda (mundo 3D); fn(g, w, h) desenha em 0..w x 0..h
function onQuad(n, P0, P1, P3, w, h, fn) {
  const a = proj(n, ...P0), b = proj(n, ...P1), d = proj(n, ...P3);
  X.save(); X.transform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); fn(X, w, h); X.restore();
}
// mini retrato do Itham (foto da parede do Gustavo): fundo colorido, rosto do Itham com coracoezinhos
function ithamPhoto(g, w, h, k = 0) {
  const bg = ['#8fd3ff', '#ffd166', '#b8f2a6', '#ffb3c8', '#c9b6ff'][k % 5];
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  g.save(); g.translate(w / 2, h * .98); const s = w / 230; g.scale(s, s);
  drawChar(g, 'itham', pose(POSE.idle(), { ex: ['smile', 'happy', 'neutral', 'wink', 'smile'][k % 5], turn: [.2, -.2, .3, 0, -.3][k % 5], blink: 0 }), 0, { seed: 9, noShadow: 1 });
  g.restore();
  if (k % 3 == 0) { g.save(); g.translate(w * .82, h * .16); g.fillStyle = '#e8325f'; heartPath(g, w * .08); g.fill(); g.restore() }
}
function photoBack(g, w, h) { g.fillStyle = '#c99a63'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,60,30,.5)'; g.lineWidth = w * .03; g.strokeRect(w * .12, h * .12, w * .76, h * .76) }
// parede de fotos do quarto do Gustavo (4 x 3, set_casas.py): vira(k, T) = 0 de frente .. 1 de costas
const GQ_PH = { cx: 39.2, y: 4.905, cz: 1.72, w: .30, h: .38, gx: .46, gz: .54 };
function photoWall(n, flip) {
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) {
    const k = r * 4 + c, x = GQ_PH.cx + (c - 1.5) * GQ_PH.gx, z = GQ_PH.cz + (1 - r) * GQ_PH.gz, f = clamp(flip(k)), sx = Math.cos(f * Math.PI);
    const hw = GQ_PH.w / 2 * Math.abs(sx), hh = GQ_PH.h / 2;
    if (hw < .004) continue;
    onQuad(n, [x - hw, GQ_PH.y, z + hh], [x + hw, GQ_PH.y, z + hh], [x - hw, GQ_PH.y, z - hh], 100, 128, (g, w, h) => sx > 0 ? ithamPhoto(g, w, h, k) : photoBack(g, w, h));
  }
}
// TV do quarto do Gustavo: plantao "ALERTA: VIRUS NAS PLANTACOES"
const GQ_TV = { x: 42.45, y: 4.745, z: 1.2, w: 1.1, h: .62 };
function tvAlert(n, T, on = 1) {
  const { x, y, z, w, h } = GQ_TV;
  onQuad(n, [x - w / 2, y, z + h / 2], [x + w / 2, y, z + h / 2], [x - w / 2, y, z - h / 2], 320, 180, (g, W_, H_) => {
    if (on <= 0) { g.fillStyle = '#0d0f14'; g.fillRect(0, 0, W_, H_); return }
    g.fillStyle = '#16365e'; g.fillRect(0, 0, W_, H_);
    g.fillStyle = '#2b5a96'; for (let i = 0; i < 7; i++) g.fillRect(0, 22 + i * 18, W_, 7);
    g.fillStyle = (T * 2 % 1) < .5 ? '#e8322f' : '#b8201e'; g.fillRect(0, 108, W_, 46);
    g.fillStyle = '#fff'; g.font = '900 21px Montserrat'; g.textAlign = 'center'; g.fillText('ALERTA: VÍRUS NAS PLANTAÇÕES', W_ / 2, 139);
    g.fillStyle = '#ffd166'; g.fillRect(0, 154, W_, 26); g.fillStyle = '#16365e'; g.font = '800 15px Montserrat'; g.textAlign = 'left';
    const msg = 'NÃO COMA ARROZ NEM FEIJÃO  •  FIQUE EM CASA  •  ', off = (T * 60) % 420; g.fillText(msg + msg, 8 - off, 173);
    g.fillStyle = '#e8322f'; g.beginPath(); g.roundRect(14, 14, 74, 24, 4); g.fill(); g.fillStyle = '#fff'; g.font = '900 15px Montserrat'; g.fillText('AO VIVO', 22, 32);
    g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(0, 0, W_, H_ / 2);
    if (on < 1) { g.fillStyle = `rgba(10,10,14,${1 - on})`; g.fillRect(0, 0, W_, H_) }
  });
}

// ---------------- noite: escurece tudo e abre buracos de luz (lanternas, lampada) ----------------
const NC = document.createElement('canvas'); NC.width = W; NC.height = H; const NX = NC.getContext('2d');
// L: [{x, y, r, k, cone: [ang, abertura, alcance]}] em coordenadas de TELA (use scr() dentro do over para converter)
function nightFX(a, L = [], col = '10,14,38') {
  NX.globalCompositeOperation = 'source-over'; NX.clearRect(0, 0, W, H); NX.fillStyle = `rgba(${col},${a})`; NX.fillRect(0, 0, W, H);
  NX.globalCompositeOperation = 'destination-out';
  for (const l of L) {
    if (l.cone) { const [an, ap, rg] = l.cone; const g = NX.createRadialGradient(l.x, l.y, 0, l.x, l.y, rg); g.addColorStop(0, `rgba(0,0,0,${l.k ?? .92})`); g.addColorStop(.7, `rgba(0,0,0,${(l.k ?? .92) * .6})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      NX.fillStyle = g; NX.beginPath(); NX.moveTo(l.x, l.y); NX.arc(l.x, l.y, rg, an - ap, an + ap); NX.closePath(); NX.fill() }
    const g = NX.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r); g.addColorStop(0, `rgba(0,0,0,${l.k ?? .92})`); g.addColorStop(1, 'rgba(0,0,0,0)'); NX.fillStyle = g; NX.beginPath(); NX.arc(l.x, l.y, l.r, 0, 7); NX.fill();
  }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(NC, 0, 0);
  X.globalCompositeOperation = 'lighter'; for (const l of L) { if (!l.warm) continue; const g = X.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r * .7); g.addColorStop(0, `rgba(255,190,110,${l.warm})`); g.addColorStop(1, 'rgba(255,190,110,0)'); X.fillStyle = g; X.beginPath(); X.arc(l.x, l.y, l.r * .7, 0, 7); X.fill() }
  X.restore();
}
// ponto do mundo -> tela (usa a transformacao atual do cenario; chamar dentro de under/over)
function scr(n, x, y, z = 0) { const p = proj(n, x, y, z), m = X.getTransform(); return { x: m.a * p[0] + m.c * p[1] + m.e, y: m.b * p[0] + m.d * p[1] + m.f, s: m.a } }

// ---------------- moveis e objetos desenhados (contorno preto, cores chapadas) ----------------
// cadeira de escritorio (vista de frente/3-4): at no chao; desenhada como ator (atras de quem senta)
function CHAIR(n, at, o = {}) {
  const off = o.off || [0, o.back ?? .12];   // posicao usada so para a ordem de desenho (fica atras de quem senta)
  return { at: [at[0] + off[0], at[1] + off[1]], z: 0, _prop: 1, draw: () => {
    const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s * (o.dir || 1), s); outl(5);
    X.fillStyle = '#9aa1ab'; X.fillRect(-5, -104, 10, 50); X.strokeRect(-5, -104, 10, 50);
    X.fillStyle = '#2b2f3a'; X.beginPath(); X.roundRect(-50, -182, 100, 86, 22); X.fill(); X.stroke();   // encosto
    X.fillStyle = '#3a4150'; X.beginPath(); X.roundRect(-40, -174, 80, 68, 16); X.fill();
    X.fillStyle = '#2b2f3a'; X.beginPath(); X.roundRect(-54, -60, 108, 18, 8); X.fill(); X.stroke();   // assento
    X.fillStyle = '#9aa1ab'; X.fillRect(-6, -42, 12, 20); X.strokeRect(-6, -42, 12, 20);   // coluna
    X.lineWidth = 8; X.strokeStyle = INK; for (const a of [-1, -.35, .35, 1]) { X.beginPath(); X.moveTo(0, -24); X.lineTo(a * 56, -9); X.stroke() }
    X.strokeStyle = '#6b7280'; X.lineWidth = 4; for (const a of [-1, -.35, .35, 1]) { X.beginPath(); X.moveTo(0, -24); X.lineTo(a * 56, -9); X.stroke() }
    X.fillStyle = '#1b1c22'; outl(3); for (const a of [-1, -.35, .35, 1]) { X.beginPath(); X.arc(a * 56, -5, 6, 0, 7); X.fill(); X.stroke() }
    X.restore() } };
}
// pose de quem senta na cadeira acima (z 0, coxas na horizontal, canelas para baixo)
const CHAIR_SIT = { sit: 1, lb: [84, -80], lf: [88, -84] };
// cordas e fita prendendo quem esta sentado na CHAIR (desenhar no over, por cima do boneco)
function ropesAt(n, at, k = 1, loose = 0) {
  const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s, s);
  for (const [y, w] of [[-128, 50], [-106, 52], [-84, 50]]) { const yy = y + loose * 12; X.lineWidth = 8; X.strokeStyle = INK; X.beginPath(); X.ellipse(0, yy, w + loose * 14, 8, 0, 0, Math.PI); X.stroke(); X.lineWidth = 4.5; X.strokeStyle = '#4fa3e0'; X.stroke() }
  X.fillStyle = '#b9bcc4'; outl(3); X.beginPath(); X.roundRect(36, -30 + loose * 6, 46, 14, 3); X.fill(); X.stroke();   // fita nos tornozelos
  X.restore();
}
// carrinho de compras (vista de lado, vermelho como os do cenario): at no chao (centro), dir 1 = alca a esquerda; load = itens
function CART(n, at, o = {}) {
  return { at, z: 0, _prop: 1, front: o.front, draw: () => { const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 170;
    X.save(); X.translate(p[0], p[1]); X.scale(s * (o.dir || 1), s); outl(5);
    X.fillStyle = 'rgba(30,30,50,.25)'; X.beginPath(); X.ellipse(0, -2, 92, 12, 0, 0, 7); X.fill();
    if (o.load) { const C = ['#ff9f1c', '#3a86ff', '#2fbf71', '#ffd166']; for (let i = 0; i < o.load; i++) { X.fillStyle = C[i % 4]; X.beginPath(); X.roundRect(-52 + i * 26, -168 - (i % 2) * 14, 30, 44, 5); X.fill(); X.stroke() } }
    X.fillStyle = 'rgba(232,69,46,.18)'; X.beginPath(); X.moveTo(-70, -150); X.lineTo(80, -150); X.lineTo(64, -66); X.lineTo(-52, -66); X.closePath(); X.fill();
    X.lineWidth = 12; X.strokeStyle = INK; const fr = () => { X.beginPath(); X.moveTo(-70, -150); X.lineTo(80, -150); X.lineTo(64, -66); X.lineTo(-52, -66); X.closePath();
      for (let i = 1; i < 6; i++) { const u = i / 6; X.moveTo(lerp(-70, 80, u), -150); X.lineTo(lerp(-52, 64, u), -66) } X.moveTo(-61, -108); X.lineTo(72, -108);
      X.moveTo(-70, -150); X.lineTo(-96, -176); X.lineTo(-110, -176); X.moveTo(-52, -66); X.lineTo(-44, -26); X.lineTo(56, -26); X.lineTo(64, -66) };
    fr(); X.stroke(); X.lineWidth = 6; X.strokeStyle = '#e8452e'; fr(); X.stroke();
    X.fillStyle = '#1b1c22'; outl(3); for (const x of [-40, 50]) { X.beginPath(); X.arc(x, -12, 13, 0, 7); X.fill(); X.stroke() }
    X.restore() } };
}
// escada de abrir (vista de lado): at no chao, h = altura (m)
function LADDER(n, at, h = 2.2) {
  return { at, z: 0, _prop: 1, draw: () => { const a = proj(n, at[0], at[1], 0), b = proj(n, at[0], at[1], h), s = pxm(n, at[0], at[1]);
    X.save(); outl(7); X.strokeStyle = INK; const w = .32 * s;
    for (const sd of [-1, 1]) { X.lineWidth = 12; X.strokeStyle = INK; X.beginPath(); X.moveTo(a[0] + sd * w, a[1]); X.lineTo(b[0] + sd * w * .45, b[1]); X.stroke(); X.lineWidth = 6; X.strokeStyle = '#ffb347'; X.stroke() }
    for (let i = 1; i < 6; i++) { const u = i / 6, y = lerp(a[1], b[1], u), ww = lerp(w, w * .45, u); X.lineWidth = 10; X.strokeStyle = INK; X.beginPath(); X.moveTo(a[0] - ww, y); X.lineTo(a[0] + ww, y); X.stroke(); X.lineWidth = 5; X.strokeStyle = '#ffb347'; X.stroke() }
    X.restore() } };
}
// pilha de latas (piramide) que pode desmoronar: k = 0 em pe .. 1 caida
function canPile(n, at, k = 0, T = 0, rows = 6) {
  return { at, z: 0, _prop: 1, draw: () => { const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 100; X.save(); X.translate(p[0], p[1]); X.scale(s, s); outl(2.5);
    const cols = ['#e8452e', '#ffd166', '#3a86ff', '#2fbf71'];
    let i = 0; for (let r = 0; r < rows; r++) for (let c = 0; c < rows - r; c++) { i++;
      const x0 = (c - (rows - r - 1) / 2) * 13, y0 = -r * 14 - 7, hs = hsh(i * 3.1), fx = (hs - .5) * 160 * k + (x0 > 0 ? 1 : -1) * 40 * k, fy = Math.min(0, y0 + k * 200 * (1 + hs)) - y0;
      const x = x0 + fx, y = Math.min(-5, y0 + fy * k * 1.0) + k * (hsh(i * 7.7) - .3) * 40; X.save(); X.translate(x, y); X.rotate(k * (hs - .5) * 8); X.fillStyle = cols[(r + c) % 4]; X.beginPath(); X.roundRect(-6, -7, 12, 14, 2); X.fill(); X.stroke(); X.fillStyle = '#eee'; X.fillRect(-6, -2, 12, 4); X.restore() }
    X.restore() } };
}
// maos de infectados passando por uma fresta (posicao de tela do cenario, angulo)
function zHands(x, y, s, T, ang = 0, n = 2) {
  X.save(); X.translate(x, y); X.rotate(ang); X.scale(s, s);
  for (let i = 0; i < n; i++) { const ph = T * 6 + i * 2.1, ex = 40 + Math.sin(ph) * 14 + i * 6, dy = (i - (n - 1) / 2) * 34;
    X.lineWidth = 16; X.strokeStyle = INK; X.beginPath(); X.moveTo(-20, dy); X.lineTo(ex, dy + Math.sin(ph * .7) * 8); X.stroke(); X.lineWidth = 10; X.strokeStyle = '#a7c48c'; X.stroke();
    X.fillStyle = '#a7c48c'; outl(3.5); X.save(); X.translate(ex, dy + Math.sin(ph * .7) * 8); X.rotate(Math.sin(ph) * .4);
    X.beginPath(); X.ellipse(8, 0, 13, 11, 0, 0, 7); X.fill(); X.stroke(); for (let f = 0; f < 4; f++) { X.beginPath(); X.moveTo(16, -8 + f * 5.5); X.lineTo(30 + Math.sin(ph * 2 + f) * 4, -10 + f * 6.5); X.stroke() } X.restore() }
  X.restore();
}

// ---------------- cartelas e letreiros de comedia ----------------
// faixa amarela com contorno preto (Anton): "ENQUANTO ISSO..." / "ALGUNS MINUTOS DEPOIS..."
function bannerCard(lt, d, txt, o = {}) {
  const k = backOut(clamp(lt / .3)), out = clamp((lt - (d - .25)) / .25), y = o.y ?? 150;
  if (out >= 1) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1 - out;
  X.font = `400 ${o.size || 62}px Anton`; const tw = X.measureText(txt).width + 80;
  X.translate(W / 2, y); X.rotate(-.025); X.scale(k, k);
  X.fillStyle = o.bg || '#ffd23f'; X.beginPath(); X.roundRect(-tw / 2, -50, tw, 100, 14); X.fill(); outl(8); X.stroke();
  X.fillStyle = INK; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(txt, 0, 4);
  if (o.strike) {   // risca uma palavra e escreve outra em cima, a mao
    const s = clamp((lt - o.strike[2]) / .25), wd = X.measureText(o.strike[0]).width, x0 = -X.measureText(txt).width / 2 + X.measureText(txt.slice(0, txt.indexOf(o.strike[0]))).width;
    X.strokeStyle = '#e8322f'; X.lineWidth = 9; X.beginPath(); X.moveTo(x0 - 6, 8); X.lineTo(x0 - 6 + (wd + 12) * s, -2); X.stroke();
    const s2 = clamp((lt - o.strike[2] - .25) / .2); if (s2 > 0) { X.save(); X.translate(x0 + wd / 2, -74); X.rotate(-.08); X.scale(backOut(s2), backOut(s2)); X.fillStyle = '#e8322f'; X.font = '700 76px Caveat'; X.fillText(o.strike[1], 0, 0); X.restore() } }
  X.restore();
}
// titulo do episodio (entra com estrondo, letras amarelas grossas com contorno preto)
const EP_TITLE = ['VOCÊ SOBREVIVERIA', '100 DIAS', 'EM UM SUPERMERCADO', 'COM SEU AMIGO', 'APAIXONADO POR VOCÊ?'];
function epTitle(lt, a = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a;
  const sizes = [74, 190, 74, 74, 92], ys = [250, 420, 560, 650, 770], cols = ['#ffffff', '#ffd23f', '#ffffff', '#ffffff', '#ff6fa8'];
  EP_TITLE.forEach((t, i) => { const k = clamp((lt - i * .12) / .22); if (k <= 0) return; const sc = 1 + (1 - backOut(k)) * .9;
    X.save(); X.translate(W / 2 + (i == 1 ? Math.sin(lt * 30) * 6 * Math.exp(-lt * 3) : 0), ys[i]); X.rotate(i == 1 ? -.03 : 0); X.scale(sc, sc); X.globalAlpha = a * Math.min(1, k * 2);
    X.font = `400 ${sizes[i]}px Anton`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
    X.lineWidth = sizes[i] * .22; X.strokeStyle = INK; X.strokeText(t, 0, 0); X.fillStyle = cols[i]; X.fillText(t, 0, 0); X.restore() });
  X.restore();
}
// texto de onomatopeia (CRASH!, AU AU!, TOC TOC)
function pop(lt, x, y, txt, o = {}) {
  const k = clamp(lt / .18), out = o.d ? clamp((lt - o.d + .2) / .2) : 0; if (k <= 0 || out >= 1) return;
  X.save(); X.translate(x, y); X.rotate(o.rot ?? -.12); const sc = backOut(k) * (o.s || 1); X.scale(sc, sc); X.globalAlpha = 1 - out;
  X.font = `400 ${o.size || 90}px Anton`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = (o.size || 90) * .2; X.strokeStyle = INK; X.strokeText(txt, 0, 0);
  X.fillStyle = o.col || '#ffd23f'; X.fillText(txt, 0, 0); X.restore();
}

// ---------------- luzes extras dos personagens ----------------
Object.assign(LIT, {
  villain: { tint: '#d9b8ff', amb: .9, rim: ['#b05cff', -1, .6] },
  nightT: { tint: '#b8c2e8', amb: .82, rim: ['#9db8ff', 1, .3] },
  lanternT: { tint: '#ffe2b8', amb: .9, rim: ['#ffc070', 1, .4] },
  dawn: { tint: '#ffe6d2', amb: 1.0, rim: ['#ffb07a', -1, .4] },
  sepia: { tint: '#f2dcc0', amb: .96, rim: ['#ffd9a0', 1, .2] },
});
// luz roxa de vilao + vinheta escura (filme de vilao): desenhar no under/over
function villainFX(a = 1) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const g = X.createRadialGradient(W / 2, H * .62, 60, W / 2, H * .55, W * .7); g.addColorStop(0, `rgba(150,60,255,${.10 * a})`); g.addColorStop(.6, `rgba(70,20,140,${.32 * a})`); g.addColorStop(1, `rgba(20,0,40,${.7 * a})`);
  X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() }
// lembranca (flashback): tom sepia e bordas claras
function sepiaFX(a = 1) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'saturation'; X.fillStyle = `rgba(120,120,120,${.6 * a})`; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgba(255,226,180,${a})`; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  const g = X.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); g.addColorStop(0, 'rgba(255,245,225,0)'); g.addColorStop(1, `rgba(255,245,225,${.75 * a})`); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() }
// notas musicais (assobio)
function notesFX(lt, x, y, k = 1) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 4; i++) { const u = ((lt * .9 + i / 4) % 1), a = Math.sin(u * Math.PI) * k; if (a <= .02) continue;
    const px = x + u * 120 + Math.sin(u * 9 + i) * 18, py = y - u * 150; X.globalAlpha = a; X.fillStyle = INK; X.strokeStyle = INK; X.lineWidth = 5;
    X.beginPath(); X.ellipse(px, py, 11, 8, -.4, 0, 7); X.fill(); X.beginPath(); X.moveTo(px + 9, py - 3); X.lineTo(px + 9, py - 40); X.lineTo(px + 24, py - 32); X.stroke() }
  X.restore() }
// balao de pensamento com um desenho dentro (fn(g, r) desenha centrado em 0,0)
function thought(lt, x, y, r, fn, d = 99) { const a = clamp(lt / .2) * (1 - clamp((lt - d + .2) / .2)); if (a <= 0) return; const s = backOut(clamp(lt / .3));
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.translate(x, y); X.scale(s, s); outl(6); X.fillStyle = '#fff';
  for (const [dx, dy, rr] of [[-r * .9, r * 1.25, r * .1], [-r * .65, r * .95, r * .16]]) { X.beginPath(); X.arc(dx, dy, rr, 0, 7); X.fill(); X.stroke() }
  X.beginPath(); for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283; X.moveTo(Math.cos(an) * r * .85 + r * .22, Math.sin(an) * r * .6); X.arc(Math.cos(an) * r * .85, Math.sin(an) * r * .6, r * .22, 0, 7) } X.fill(); X.stroke();
  X.beginPath(); X.ellipse(0, 0, r * .95, r * .68, 0, 0, 7); X.fill(); fn(X, r); X.restore() }
// prato de arroz e feijao (para o balao)
function riceBeans(g, r) { g.save(); outl(4); g.fillStyle = '#f4f4f4'; g.beginPath(); g.ellipse(0, r * .1, r * .62, r * .3, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#fffdf2'; g.beginPath(); g.ellipse(-r * .2, r * .03, r * .26, r * .14, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#6b3a22'; g.beginPath(); g.ellipse(r * .2, r * .05, r * .24, r * .13, 0, 0, 7); g.fill(); g.stroke();
  for (let i = 0; i < 3; i++) { g.strokeStyle = 'rgba(150,150,150,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-r * .2 + i * r * .2, -r * .15); g.quadraticCurveTo(-r * .1 + i * r * .2, -r * .3, -r * .2 + i * r * .2, -r * .45); g.stroke() }
  g.restore() }
// cartela de noticia (o Seu Ze explicando): quadro de TV com desenho; kind 'campo' (virus nas plantacoes) ou 'graos' (arroz e feijao)
function newsCard(lt, d, kind) { const a = clamp(lt / .2) * (1 - clamp((lt - d + .25) / .25)); if (a <= 0) return; const s = backOut(clamp(lt / .3)) * (1 - .15 * clamp((lt - d + .25) / .25));
  const w = 760, h = 470; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.translate(W * .7, H * .42); X.rotate(-.03); X.scale(s, s); outl(8);
  X.fillStyle = '#2b2f3a'; X.beginPath(); X.roundRect(-w / 2 - 22, -h / 2 - 22, w + 44, h + 44, 26); X.fill(); X.stroke();
  X.save(); X.beginPath(); X.rect(-w / 2, -h / 2, w, h); X.clip();
  if (kind == 'campo') { X.fillStyle = '#9fd4ff'; X.fillRect(-w / 2, -h / 2, w, h); X.fillStyle = '#8ed16f'; X.fillRect(-w / 2, -20, w, h);
    for (let i = 0; i < 9; i++) { X.strokeStyle = '#5aa845'; X.lineWidth = 10; X.beginPath(); X.moveTo(-w / 2 + i * 95, h / 2); X.lineTo(-40 + i * 10, -20); X.stroke() }
    X.fillStyle = '#ffd34d'; X.beginPath(); X.arc(w / 2 - 90, -h / 2 + 80, 46, 0, 7); X.fill();
    for (let i = 0; i < 3; i++) { const x = -200 + i * 200, y = 40 + Math.sin(lt * 3 + i) * 10; X.fillStyle = '#9b5de5'; X.beginPath(); X.arc(x, y, 42, 0, 7); X.fill(); outl(5); X.stroke();
      for (let k = 0; k < 8; k++) { const an = k / 8 * 6.283 + lt; X.beginPath(); X.moveTo(x + Math.cos(an) * 42, y + Math.sin(an) * 42); X.lineTo(x + Math.cos(an) * 62, y + Math.sin(an) * 62); X.stroke(); X.beginPath(); X.arc(x + Math.cos(an) * 64, y + Math.sin(an) * 64, 8, 0, 7); X.fill(); X.stroke() }
      X.fillStyle = '#fff'; for (const ex of [-14, 14]) { X.beginPath(); X.arc(x + ex, y - 6, 9, 0, 7); X.fill(); X.stroke() } X.fillStyle = INK; X.beginPath(); X.arc(x, y + 16, 9, 0, Math.PI); X.fill() } }
  else { X.fillStyle = '#ffe9b8'; X.fillRect(-w / 2, -h / 2, w, h);
    const bag = (x, col, lab, grain) => { X.fillStyle = col; X.beginPath(); X.roundRect(x - 120, -150, 240, 300, 30); X.fill(); outl(6); X.stroke(); X.fillStyle = '#fff'; X.beginPath(); X.roundRect(x - 90, -60, 180, 80, 14); X.fill(); X.stroke();
      X.fillStyle = INK; X.font = '400 54px Anton'; X.textAlign = 'center'; X.fillText(lab, x, 0); for (let i = 0; i < 7; i++) { X.fillStyle = grain; X.beginPath(); X.ellipse(x - 60 + i * 20, 70 + (i % 2) * 14, 9, 6, i, 0, 7); X.fill() } };
    bag(-180, '#4fa3e0', 'ARROZ', '#fffdf2'); bag(180, '#e8452e', 'FEIJÃO', '#5a2d18');
    const k = clamp((lt - .5) / .3); X.strokeStyle = '#e8152e'; X.lineWidth = 34; X.lineCap = 'round'; X.beginPath(); X.moveTo(-300 * k, -170 * k); X.lineTo(300 * k, 170 * k); X.moveTo(300 * k, -170 * k); X.lineTo(-300 * k, 170 * k); X.stroke() }
  X.restore(); X.fillStyle = '#e8152e'; X.beginPath(); X.roundRect(-w / 2 - 10, h / 2 - 30, 330, 66, 10); X.fill(); outl(5); X.stroke(); X.fillStyle = '#fff'; X.font = '400 44px Anton'; X.textAlign = 'left'; X.fillText(kind == 'campo' ? 'URGENTE' : 'NÃO COMA!', -w / 2 + 14, h / 2 + 20);
  X.restore() }
// grade de enrolar da porta da frente (fora do vidro): k = 0 aberta .. 1 fechada
function shutter(n, k) { if (k <= 0) return; const z1 = 3.0, z0 = lerp(z1, 0, k), P = [[-1.6, -.3, z1], [1.6, -.3, z1], [1.6, -.3, z0], [-1.6, -.3, z0]].map(v => proj(n, ...v));
  X.save(); X.beginPath(); P.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fillStyle = 'rgba(150,158,170,.82)'; X.fill(); X.clip();
  const N = Math.ceil((z1 - z0) / .12); for (let i = 0; i <= N; i++) { const z = z0 + i * .12, a = proj(n, -1.6, -.3, z), b = proj(n, 1.6, -.3, z); X.strokeStyle = 'rgba(70,76,90,.9)'; X.lineWidth = 4; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke() }
  X.restore(); X.save(); outl(6); X.beginPath(); P.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.stroke(); X.restore() }
