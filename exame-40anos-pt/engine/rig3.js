// ===================== PERSONAGENS DO EPISODIO 3 =====================
// Marcos (uns 45 anos: gorro escuro, barba cheia grisalha, colete acolchoado sobre camisa xadrez, lanterna), Clara (uns 35:
// rabo de cavalo ruivo-escuro, jaqueta mostarda, lenco azul-petroleo no pescoco) e os sobreviventes do abrigo (um idoso de
// cardigan, uma mulher de coque, um menino e um rapaz de capuz que vigia a janela). Objetos novos: lanterna, mapa, gravador
// e cartao de memoria. Entra depois do rig2.js e amplia as funcoes de cabelo, tronco, rosto e objetos sem mexer nelas.

Object.assign(CHARS, {
  marcos: { shirt: '#4d3d30', shirt2: '#3d3026', pants: '#2f3138', skin: '#ecdcc8', hair: 'beanie', h: 1.82, vest: 1, beard: 1, dirt: 1 },
  clara:  { shirt: '#c9982c', shirt2: '#a97d1f', pants: '#353b4e', skin: '#f4e9dc', hair: 'ponytail', h: 1.68, scarf: 1, mjacket: 1 },
  oldman: { shirt: '#8a7f6e', shirt2: '#73695a', pants: '#3b3a40', skin: '#efe4d6', hair: 'arthur', h: 1.68, stache2: 1, glasses: 1, cardigan: 1 },
  shwoman:{ shirt: '#5b7c8f', shirt2: '#4a6878', pants: '#3a3a44', skin: '#f2e6d8', hair: 'bun', h: 1.64 },
  shboy:  { shirt: '#d0943a', shirt2: '#b37b2c', pants: '#3a4150', skin: '#f4ebde', hair: 'curly', h: 1.1, kid: 1 },
  shteen: { shirt: '#5c6470', shirt2: '#4b525c', pants: '#2b2e35', skin: '#efe6da', hair: 'hood', h: 1.7, hoodie: 1 },
});

const HAIR_BACK3 = { beanie: 'beanieBack', ponytail: 'ponytailBack', bun: 'bunBack', curly: 'curlyBack', hood: 'hoodBack' };

const _drawHair2 = drawHair2;
drawHair2 = function (c, kind, hx, turn, back) {
  _drawHair2(c, kind, hx, turn, back);
  c.strokeStyle = INK; c.lineWidth = 4;
  // ---- Marcos: gorro de trico escuro, barra dobrada, cabelo grisalho nas temporas ----
  if (kind == 'beanie' || kind == 'beanieBack') {
    if (back && kind == 'beanie') return;
    const x0 = kind == 'beanieBack' ? 0 : hx * .7;
    c.fillStyle = '#5a554f'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x0 + s * 47, -246, 8, 14, s * .2, 0, 7); c.fill() }
    c.fillStyle = '#2d3542'; c.beginPath(); c.moveTo(x0 - 54, -256); c.bezierCurveTo(x0 - 56, -318, x0 + 56, -318, x0 + 54, -256); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2.2;   // nervuras do trico
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(x0 + i * 12, -262); c.quadraticCurveTo(x0 + i * 9, -296, x0 + i * 5, -312); c.stroke() }
    c.restore();
    c.fillStyle = '#38414f'; c.beginPath(); c.roundRect(x0 - 56, -272, 112, 18, 7); c.fill(); c.stroke();   // barra dobrada
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; for (let i = -5; i <= 5; i++) { c.beginPath(); c.moveTo(x0 + i * 10, -270); c.lineTo(x0 + i * 10, -256); c.stroke() }
    return;
  }
  // ---- Clara: cabelo ruivo-escuro preso em rabo de cavalo, mechas soltas na frente ----
  if (kind == 'ponytail') {
    const HC = '#5e2f1d';
    if (back) {   // o rabo aparece do lado de tras da cabeca quando ela vira
      const s = -(Math.sign(turn) || 1), k = .35 + Math.abs(turn) * .65;
      c.fillStyle = HC; c.beginPath(); c.moveTo(s * 34 * k, -276); c.quadraticCurveTo(s * 74 * k + s * 10, -262, s * 66 * k + s * 8, -214);
      c.quadraticCurveTo(s * 62 * k + s * 4, -186, s * 50 * k, -178); c.quadraticCurveTo(s * 52 * k, -214, s * 30 * k, -250); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.ellipse(s * 40 * k, -264, 7, 9, 0, 0, 7); c.fillStyle = '#2f6d70'; c.fill(); c.stroke();
      return;
    }
    c.fillStyle = HC; c.beginPath(); c.moveTo(hx - 50, -240); c.quadraticCurveTo(hx - 50, -296, hx + 2, -294); c.quadraticCurveTo(hx + 52, -294, hx + 50, -240);
    c.quadraticCurveTo(hx + 40, -270, hx + 14, -276); c.quadraticCurveTo(hx - 2, -266, hx - 6, -278); c.quadraticCurveTo(hx - 36, -270, hx - 50, -240); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.2; for (const a of [-26, 18, 32]) { c.beginPath(); c.moveTo(hx + a, -290); c.quadraticCurveTo(hx + a * .8, -280, hx + a * 1.1, -272); c.stroke() }
    c.strokeStyle = HC; c.lineWidth = 3.4; c.beginPath(); c.moveTo(hx + 46, -258); c.quadraticCurveTo(hx + 54, -236, hx + 47, -220); c.stroke();   // mecha solta
    return;
  }
  if (kind == 'ponytailBack') {
    c.fillStyle = '#5e2f1d'; c.beginPath(); c.ellipse(0, -256, 51, 40, 0, Math.PI, 0); c.quadraticCurveTo(44, -232, 0, -236); c.quadraticCurveTo(-44, -232, -51, -256); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-10, -262); c.quadraticCurveTo(-16, -214, -4, -176); c.quadraticCurveTo(8, -200, 12, -262); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#2f6d70'; c.beginPath(); c.ellipse(0, -258, 11, 6, 0, 0, 7); c.fill(); c.stroke();
    return;
  }
  // ---- mulher do abrigo: coque castanho ----
  if (kind == 'bun' || kind == 'bunBack') {
    const x0 = kind == 'bunBack' ? 0 : hx; c.fillStyle = '#3e2a1e';
    if (back && kind == 'bun') { c.beginPath(); c.arc(-(Math.sign(turn) || 1) * 18, -294, 19, 0, 7); c.fill(); c.stroke(); return }
    if (kind == 'bunBack') { c.beginPath(); c.arc(0, -292, 20, 0, 7); c.fill(); c.stroke() }
    c.beginPath(); c.moveTo(x0 - 50, -240); c.quadraticCurveTo(x0 - 48, -292, x0, -290); c.quadraticCurveTo(x0 + 50, -292, x0 + 50, -240); c.quadraticCurveTo(x0 + 24, -270, x0, -268); c.quadraticCurveTo(x0 - 24, -270, x0 - 50, -240); c.fill(); c.stroke();
    return;
  }
  // ---- menino do abrigo: cachos escuros ----
  if (kind == 'curly' || kind == 'curlyBack') {
    if (back && kind == 'curly') return;
    const x0 = kind == 'curlyBack' ? 0 : hx; c.fillStyle = '#231a14';
    for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * .9 / 8), r = 44; c.beginPath(); c.arc(x0 + Math.cos(a) * r, -246 + Math.sin(a) * r * .95, 15, 0, 7); c.fill(); c.stroke() }
    c.beginPath(); c.ellipse(x0, -276, 40, 18, 0, 0, 7); c.fill();
    return;
  }
  // ---- rapaz de vigia: capuz do moletom levantado ----
  if (kind == 'hood' || kind == 'hoodBack') {
    const HC = '#5c6470';
    if (back && kind == 'hood') { c.fillStyle = HC; c.beginPath(); c.ellipse(-turn * 8, -240, 62, 62, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(-turn * 8, -238, 54, 54, 0, 0, 7); c.fill(); return }
    if (kind == 'hoodBack') { c.fillStyle = HC; c.beginPath(); c.ellipse(0, -240, 60, 62, 0, 0, 7); c.fill(); c.stroke(); return }
    c.fillStyle = '#2a211b'; c.beginPath(); c.moveTo(hx - 44, -258); c.lineTo(hx - 30, -282); c.lineTo(hx - 12, -270); c.lineTo(hx + 4, -286); c.lineTo(hx + 18, -270); c.lineTo(hx + 36, -280); c.lineTo(hx + 46, -256); c.quadraticCurveTo(hx, -268, hx - 44, -258); c.fill(); c.stroke();
    c.strokeStyle = HC; c.lineWidth = 10; c.beginPath(); c.arc(hx * .5, -238, 56, Math.PI * 1.08, Math.PI * 1.92); c.stroke();   // borda do capuz
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(hx * .5, -238, 61, Math.PI * 1.08, Math.PI * 1.92); c.stroke();
    return;
  }
};

const _torsoExtra2 = torsoExtra;
torsoExtra = function (c, ch, C, p, w, top, bodyH, turn, t) {
  _torsoExtra2(c, ch, C, p, w, top, bodyH, turn, t);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (C.vest) {   // colete acolchoado: gomos horizontais, ziper, gola da camisa xadrez aparecendo
    c.strokeStyle = 'rgba(0,0,0,.32)'; c.lineWidth = 2.6;
    for (let i = 1; i <= 4; i++) { const y = top + i * bodyH * .15; c.beginPath(); c.moveTo(-w * .92, y); c.quadraticCurveTo(0, y + 5, w * .92, y); c.stroke() }
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2; for (let i = 1; i <= 4; i++) { const y = top + i * bodyH * .15 - 5; c.beginPath(); c.moveTo(-w * .8, y); c.quadraticCurveTo(0, y + 4, w * .8, y); c.stroke() }
    c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(turn * 9, top + 8); c.lineTo(turn * 9 + 1, -bodyH * .2); c.stroke();
    c.fillStyle = '#8a3b2e'; c.strokeStyle = INK; c.lineWidth = 2.8;   // gola xadrez
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 9, top + 6); c.lineTo(turn * 9 + s * 20, top - 1); c.lineTo(turn * 9 + s * 11, top + 15); c.closePath(); c.fill(); c.stroke() }
    c.strokeStyle = 'rgba(30,20,15,.5)'; c.lineWidth = 1.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 9 + s * 6, top + 2); c.lineTo(turn * 9 + s * 14, top + 10); c.stroke() }
  }
  if (C.mjacket) {   // jaqueta mostarda aberta: lapelas, camiseta escura por baixo, botoes
    c.fillStyle = '#2b2f3a'; c.beginPath(); c.moveTo(turn * 9 - 12, top + 4); c.lineTo(turn * 9 + 12, top + 4); c.lineTo(turn * 9 + 9, -bodyH * .22); c.lineTo(turn * 9 - 9, -bodyH * .22); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 2.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 9 + s * 12, top + 4); c.lineTo(turn * 9 + s * 9, -bodyH * .22); c.stroke() }
    c.strokeStyle = 'rgba(0,0,0,.28)'; c.lineWidth = 2.4; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(turn * 9 + s * 24 - 9, top + 52, 18, 14, 3); c.stroke() }
  }
  if (C.scarf) {   // lenco enrolado no pescoco com as pontas caindo
    const x = turn * 10, y = top + 4; c.fillStyle = '#2f6d70'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - 30, y - 6); c.quadraticCurveTo(x, y + 6, x + 30, y - 6); c.quadraticCurveTo(x + 32, y + 12, x, y + 16); c.quadraticCurveTo(x - 32, y + 12, x - 30, y - 6); c.fill(); c.stroke();
    const sw2 = Math.sin(t * 1.8) * 2; c.beginPath(); c.moveTo(x + 6 + turn * 6, y + 10); c.quadraticCurveTo(x + 16 + sw2, y + 30, x + 12 + sw2, y + 48); c.lineTo(x + 2 + sw2, y + 46); c.quadraticCurveTo(x + 6, y + 28, x - 2 + turn * 6, y + 12); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 20, y + 2); c.quadraticCurveTo(x, y + 9, x + 20, y + 2); c.stroke();
  }
  if (C.cardigan) {   // cardigan: abertura central e botoes
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(turn * 9, top + 10); c.lineTo(turn * 9, -bodyH * .2); c.stroke();
    c.fillStyle = '#e9e2d2'; c.beginPath(); c.moveTo(turn * 9 - 10, top + 2); c.lineTo(turn * 9, top + 14); c.lineTo(turn * 9 + 10, top + 2); c.closePath(); c.fill();
    c.fillStyle = '#4a4036'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(turn * 9 + 5, top + 26 + i * 15, 2.4, 0, 7); c.fill() }
  }
  if (C.hoodie) {   // bolso canguru e cordoes
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.6; c.beginPath(); c.roundRect(turn * 8 - 22, top + 46, 44, 22, 6); c.stroke();
    c.strokeStyle = '#d9d6cf'; c.lineWidth = 2.2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 9 + s * 8, top + 6); c.lineTo(turn * 9 + s * 9, top + 30); c.stroke() }
  }
  c.restore();
};

const _faceExtra2 = faceExtra;
faceExtra = function (c, ch, C, p, hx, ey, eyeD, t) {
  _faceExtra2(c, ch, C, p, hx, ey, eyeD, t);
  if (C.beard && p.inf < .7) {   // barba cheia castanho-escura com fios grisalhos; a boca continua visivel por cima
    const mx = hx * 1.05, my = -208, BC = '#3b2d24';
    c.save(); c.fillStyle = BC; c.strokeStyle = INK; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(hx - 49, -238); c.quadraticCurveTo(hx - 50, -196, hx - 24, -178); c.quadraticCurveTo(hx, -166, hx + 24, -178); c.quadraticCurveTo(hx + 50, -196, hx + 49, -238);
    c.quadraticCurveTo(hx + 42, -214, hx + 22, -216); c.quadraticCurveTo(mx, -228, hx - 22, -216); c.quadraticCurveTo(hx - 42, -214, hx - 49, -238); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(mx - 22, my - 3); c.quadraticCurveTo(mx, my - 15, mx + 22, my - 3); c.quadraticCurveTo(mx, my - 7, mx - 22, my - 3); c.fill(); c.stroke();   // bigode
    c.strokeStyle = 'rgba(205,200,190,.55)'; c.lineWidth = 1.6;
    for (let i = 0; i < 14; i++) { const a = hsh(i * 2.3) * 80 - 40, r = hsh(i * 4.1); c.beginPath(); c.moveTo(hx + a, -196 + r * 14); c.lineTo(hx + a + 2, -186 + r * 12); c.stroke() }
    c.restore();
    const E = EX[p.ex] || EX.neutral; if (p.mask < .5) { c.save(); c.translate(0, 1); drawMouth(c, E.mo, mx, my + 2, clamp(p.mouth) * .85, t); c.restore() }
  }
};

const _drawProp2 = drawProp2;
drawProp2 = function (c, kind, t, side) {
  if (_drawProp2(c, kind, t, side)) return true;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round';
  if (kind == 'flashlight' || kind == 'flashlightOn') {   // lanterna apontada para a frente
    c.save(); c.rotate(-.12); c.fillStyle = '#26282d'; c.beginPath(); c.roundRect(-14, -7, 34, 14, 4); c.fill(); c.stroke();
    c.fillStyle = '#3a3d44'; c.beginPath(); c.moveTo(20, -9); c.lineTo(32, -12); c.lineTo(32, 12); c.lineTo(20, 9); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = kind == 'flashlightOn' ? '#fff6d8' : '#8a8f96'; c.beginPath(); c.ellipse(33, 0, 4, 11, 0, 0, 7); c.fill(); c.stroke();
    if (kind == 'flashlightOn') { const g = c.createRadialGradient(34, 0, 0, 34, 0, 30); g.addColorStop(0, 'rgba(255,245,210,.8)'); g.addColorStop(1, 'rgba(255,245,210,0)'); c.fillStyle = g; c.beginPath(); c.arc(34, 0, 30, 0, 7); c.fill() }
    c.restore(); return true }
  if (kind == 'map' || kind == 'mapOpen') {   // mapa de papel dobrado (aberto: rua desenhada e a marca do hospital)
    c.save(); c.rotate(side > 0 ? -.18 : .18);
    if (kind == 'mapOpen') { c.fillStyle = '#e6dcc0'; c.beginPath(); c.roundRect(-46, -34, 92, 60, 3); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (const x of [-15, 15]) { c.beginPath(); c.moveTo(x, -34); c.lineTo(x, 26); c.stroke() }
      c.strokeStyle = 'rgba(70,70,80,.55)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-40, 10); c.lineTo(-6, 4); c.lineTo(10, -16); c.lineTo(38, -20); c.moveTo(-30, -26); c.lineTo(-20, 22); c.stroke();
      c.strokeStyle = '#2a5fae'; c.lineWidth = 3; c.setLineDash([5, 4]); c.beginPath(); c.moveTo(-36, 12); c.quadraticCurveTo(0, 6, 28, -16); c.stroke(); c.setLineDash([]);
      c.strokeStyle = '#b8402e'; c.lineWidth = 3; c.beginPath(); c.arc(30, -18, 7, 0, 7); c.stroke() }
    else { c.fillStyle = '#e6dcc0'; c.beginPath(); c.roundRect(-18, -26, 36, 46, 3); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -26); c.lineTo(0, 20); c.stroke() }
    c.restore(); return true }
  if (kind == 'recorder') {   // gravador de voz portatil: corpo prateado, grade do alto-falante, luz verde quando toca
    c.save(); c.rotate(side > 0 ? -.2 : .2); c.fillStyle = '#9aa0a6'; c.beginPath(); c.roundRect(-12, -34, 24, 46, 5); c.fill(); c.stroke();
    c.fillStyle = '#2a2d33'; c.beginPath(); c.roundRect(-8, -28, 16, 12, 2); c.fill();
    c.fillStyle = '#4a4e55'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.beginPath(); c.arc(-5 + i * 5, -4 + j * 5, 1.4, 0, 7); c.fill() }
    c.fillStyle = Math.sin(t * 6) > -.3 ? '#5dff8a' : '#2d6b3e'; c.beginPath(); c.arc(7, -31, 2.2, 0, 7); c.fill();
    c.restore(); return true }
  if (kind == 'card') { c.save(); c.rotate(-.2); c.fillStyle = '#1d2a4a'; c.beginPath(); c.moveTo(-9, -12); c.lineTo(5, -12); c.lineTo(9, -8); c.lineTo(9, 12); c.lineTo(-9, 12); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#d9b44a'; c.fillRect(-6, -9, 10, 4); c.restore(); return true }
  if (kind == 'candle') { c.save(); c.fillStyle = '#efe6cf'; c.beginPath(); c.roundRect(-5, -26, 10, 26, 2); c.fill(); c.stroke(); const f = 1 + Math.sin(t * 17) * .15 + noise1(t * 9, 4) * .12; const g = c.createRadialGradient(0, -34, 0, 0, -34, 26); g.addColorStop(0, 'rgba(255,200,110,.75)'); g.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, -34, 26, 0, 7); c.fill(); c.fillStyle = '#ffd77a'; c.beginPath(); c.ellipse(0, -33, 3.4, 7 * f, 0, 0, 7); c.fill(); c.restore(); return true }
  return false;
};
