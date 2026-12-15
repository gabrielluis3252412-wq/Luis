// ===================== PERSONAGENS DE "100 DIAS NO SUPERMERCADO" =====================
// Historia nova, personagens novos no mesmo traco: Itham (moletom verde-agua, cabelo castanho bagunçado com franja),
// Gustavo (camisa lilas com gola, lenco amarelo no pescoco, topete alto com mechas douradas, cilios), Seu Ze (careca,
// laterais grisalhas, bigodao, avental verde do mercado, lapis na orelha), o agente do resgate (macacao laranja com
// faixas refletivas, capacete branco) e o cachorro BOB (drawDog). Expressoes novas para a comedia: love (olhos de
// coracao), wink, smug, swoon, annoyed, grin (sorriso com dentes), deadpan. Entra depois do rig3.js.

Object.assign(CHARS, {
  itham:   { shirt: '#2fa596', shirt2: '#24877b', pants: '#2b3447', skin: '#f6f1e8', hair: 'itham', h: 1.78, hoodie: 1, hoodCol: '#2fa596' },
  gustavo: { shirt: '#b97ad8', shirt2: '#9b5fbb', pants: '#efe6d2', skin: '#f8f0e6', hair: 'gustavo', h: 1.76, lashes: 1, kerchief: 1, collar: 1 },
  seuze:   { shirt: '#f1eee6', shirt2: '#d9d4c8', pants: '#4a4038', skin: '#f0e2cf', hair: 'arthur', h: 1.68, bigstache: 1, apron: 1, pencil: 1, belly: 1 },
  agente:  { shirt: '#f0862a', shirt2: '#d06f1c', pants: '#f0862a', skin: '#efe4d6', hair: 'helmet', h: 1.84, reflect: 1 },
  agente2: { shirt: '#f0862a', shirt2: '#d06f1c', pants: '#f0862a', skin: '#e9dccb', hair: 'helmet', h: 1.8, reflect: 1 },
});
Object.assign(HAIR_BACK3, { itham: 'ithamBack', gustavo: 'gustavoBack', helmet: 'helmetBack' });
Object.assign(EX, {
  love:    { br: [-7, -3], mo: 'smile', eyek: 'heart' },
  wink:    { br: [-5, -3], mo: 'smile2', eyek: 'wink' },
  smug:    { br: [4, -4], mo: 'smile2', eye: .5 },
  swoon:   { br: [-9, -2], mo: 'o', eye: 0, eyek: 'closedHappy' },
  annoyed: { br: [5, 1], mo: 'line', eye: .48 },
  deadpan: { br: [1, 1], mo: 'firm', eye: .58 },
  grin:    { br: [-4, -4], mo: 'grin' },
  evil:    { br: [8, -6], mo: 'grin', eye: .7 },
  pout:    { br: [-6, 2], mo: 'pout' },
});

// ---------------- olhos e bocas novos ----------------
const _eyeShape3 = eyeShape;
eyeShape = function (c, x, y, o) {
  if (o.kind == 'heart') {   // coracao rosa com contorno e brilho, pulsando
    const s = 1 + Math.sin((window.TNOW || 0) * 9) * .08;
    c.save(); c.translate(x, y + 1); c.scale(s, s); c.fillStyle = '#ff5d8f'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(0, 10); c.bezierCurveTo(-16, -1, -11, -15, 0, -7); c.bezierCurveTo(11, -15, 16, -1, 0, 10); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(-5, -6, 2.2, 0, 7); c.fill(); c.restore(); return;
  }
  if (o.kind == 'wink') {   // um olho fechado (o da frente da cena), o outro aberto
    if (o.side > 0) { c.strokeStyle = INK; c.lineWidth = 4.2; c.beginPath(); c.arc(x, y + 3, 7, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return }
    return _eyeShape3(c, x, y, { ...o, kind: undefined });
  }
  return _eyeShape3(c, x, y, o);
};
const _drawMouth3 = drawMouth;
drawMouth = function (c, kind, x, y, m, t) {
  if (kind == 'grin') {   // sorriso largo em D com a fileira de dentes (abre um pouco mais falando)
    const h = 13 + m * 9; c.lineWidth = 4; c.strokeStyle = INK; c.fillStyle = '#5a1a26';
    c.beginPath(); c.moveTo(x - 19, y - 4); c.lineTo(x + 19, y - 4); c.quadraticCurveTo(x + 18, y + h, x, y + h); c.quadraticCurveTo(x - 18, y + h, x - 19, y - 4); c.closePath(); c.fill();
    c.save(); c.clip(); c.fillStyle = '#fff'; c.fillRect(x - 20, y - 5, 40, 8); c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 1.6;
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 7, y - 5); c.lineTo(x + i * 7, y + 3); c.stroke() }
    if (h > 15) { c.fillStyle = '#ff8193'; c.beginPath(); c.ellipse(x, y + h - 2, 9, 4, 0, 0, 7); c.fill() } c.restore();
    c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); return;
  }
  if (kind == 'pout') {   // biquinho
    if (m > .05) return _drawMouth3(c, 'o', x, y, m, t);
    c.fillStyle = '#e8728a'; c.strokeStyle = INK; c.lineWidth = 3.2; c.beginPath(); c.ellipse(x + 3, y, 6.5, 5.5, 0, 0, 7); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(x - 1, y); c.lineTo(x + 7, y); c.stroke(); return;
  }
  return _drawMouth3(c, kind, x, y, m, t);
};

// ---------------- cabelos ----------------
const _drawHair3 = drawHair2;
drawHair2 = function (c, kind, hx, turn, back) {
  _drawHair3(c, kind, hx, turn, back);
  c.strokeStyle = INK; c.lineWidth = 4;
  // ---- Itham: castanho-escuro bagunçado, franja caindo para o lado da frente, tufos em cima ----
  if (kind == 'itham' && !back) {
    const HC = '#3b2a20'; c.fillStyle = HC; c.beginPath();
    c.moveTo(hx - 48, -250);
    c.quadraticCurveTo(hx - 54, -284, hx - 30, -294); c.lineTo(hx - 24, -306); c.lineTo(hx - 12, -296); c.lineTo(hx - 2, -310);
    c.lineTo(hx + 10, -297); c.lineTo(hx + 26, -306); c.quadraticCurveTo(hx + 50, -292, hx + 50, -258);
    c.quadraticCurveTo(hx + 42, -262, hx + 36, -250);   // franja: mecha grande caindo na testa
    c.quadraticCurveTo(hx + 28, -270, hx + 6, -266); c.quadraticCurveTo(hx - 6, -276, hx - 20, -268); c.quadraticCurveTo(hx - 34, -266, hx - 48, -250);
    c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 22, -292); c.quadraticCurveTo(hx - 6, -298, hx + 10, -292); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.2; for (const [a, b] of [[-14, -284], [8, -282], [28, -280]]) { c.beginPath(); c.moveTo(hx + a, b); c.lineTo(hx + a + 8, b + 12); c.stroke() }
  }
  if (kind == 'ithamBack') { c.fillStyle = '#3b2a20'; c.beginPath(); c.moveTo(-52, -248); for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; c.lineTo(Math.cos(a) * (53 + (i % 2) * 6), -252 + Math.sin(a) * (40 + (i % 2) * 7)) } c.quadraticCurveTo(34, -224, 0, -228); c.quadraticCurveTo(-34, -224, -52, -248); c.fill(); c.stroke() }
  // ---- Gustavo: topete alto e volumoso que sobe e curva para a frente, castanho-claro com mechas douradas ----
  if (kind == 'gustavo' && !back) {
    const f = Math.sign(turn || 1) * Math.max(.4, Math.abs(turn));   // o topete aponta para onde ele olha
    c.fillStyle = '#9a6a3c'; c.beginPath();
    c.moveTo(hx - 47, -252);
    c.quadraticCurveTo(hx - 52, -286, hx - 26, -298);
    c.bezierCurveTo(hx - 20, -336, hx + f * 40, -350, hx + f * 66, -322);   // a onda do topete
    c.quadraticCurveTo(hx + f * 50, -326, hx + f * 38, -314);
    c.quadraticCurveTo(hx + 52, -298, hx + 49, -256);
    c.quadraticCurveTo(hx + 36, -276, hx + 14, -276); c.quadraticCurveTo(hx - 14, -280, hx - 30, -270); c.quadraticCurveTo(hx - 42, -264, hx - 47, -252);
    c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = '#e9c46a'; c.lineWidth = 5; c.lineCap = 'round';   // mechas douradas
    for (const k of [0, 1, 2]) { c.beginPath(); c.moveTo(hx - 20 + k * 14, -282); c.bezierCurveTo(hx - 14 + k * 12, -318, hx + f * (26 + k * 8), -336 + k * 6, hx + f * (54 - k * 4), -320 + k * 4); c.stroke() }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.moveTo(hx - 47, -252); c.quadraticCurveTo(hx - 52, -286, hx - 26, -298); c.bezierCurveTo(hx - 20, -336, hx + f * 40, -350, hx + f * 66, -322); c.stroke();
  }
  if (kind == 'gustavoBack') { c.fillStyle = '#9a6a3c'; c.beginPath(); c.ellipse(0, -258, 52, 42, 0, Math.PI, 0); c.quadraticCurveTo(44, -228, 0, -230); c.quadraticCurveTo(-44, -228, -52, -258); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, -298, 34, 22, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#e9c46a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-18, -300); c.quadraticCurveTo(0, -312, 18, -300); c.stroke() }
  // ---- agente: capacete branco com faixa laranja e viseira ----
  if ((kind == 'helmet' && !back) || kind == 'helmetBack') {
    const x0 = kind == 'helmetBack' ? 0 : hx * .6;
    c.fillStyle = '#f4f4f2'; c.beginPath(); c.moveTo(x0 - 56, -250); c.bezierCurveTo(x0 - 58, -318, x0 + 58, -318, x0 + 56, -250); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#f0862a'; c.beginPath(); c.rect(x0 - 56, -270, 112, 10); c.fill(); c.stroke();
    c.fillStyle = '#d8d8d4'; c.beginPath(); c.roundRect(x0 - 60, -254, 120, 9, 4); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(x0 - 20, -296, 14, 6, -.4, 0, 7); c.fill();
  }
};

// ---------------- roupas ----------------
const _torsoExtra3 = torsoExtra;
torsoExtra = function (c, ch, C, p, w, top, bodyH, turn, t) {
  _torsoExtra3(c, ch, C, p, w, top, bodyH, turn, t);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (C.collar) {   // gola de camisa aberta, botoes
    c.fillStyle = C.shirt; c.strokeStyle = INK; c.lineWidth = 3;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 6, top + 4); c.lineTo(turn * 6 + s * 20, top - 2); c.lineTo(turn * 6 + s * 14, top + 18); c.closePath(); c.fill(); c.stroke() }
    c.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(turn * 8, top + 34 + i * 15, 2.4, 0, 7); c.fill() }
  }
  if (C.kerchief) {   // lenco amarelo amarrado no pescoco, com as pontas
    c.fillStyle = '#ffd166'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.ellipse(turn * 6, top + 6, 22, 8, 0, 0, 7); c.fill(); c.stroke();
    const kx = turn * 6 + 6;
    c.beginPath(); c.moveTo(kx - 2, top + 10); c.quadraticCurveTo(kx - 12, top + 26, kx - 6, top + 34); c.lineTo(kx + 4, top + 28); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(kx + 2, top + 10); c.quadraticCurveTo(kx + 14, top + 22, kx + 12, top + 32); c.lineTo(kx + 4, top + 26); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(kx, top + 10, 5, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#ef8354'; for (const [a, b] of [[-10, 4], [8, 6], [0, 7]]) { c.beginPath(); c.arc(turn * 6 + a, top + b, 1.8, 0, 7); c.fill() }   // bolinhas
  }
  if (C.apron) {   // avental verde do mercado, bolso com lapis, alca no pescoco, "ZÉ" bordado
    c.fillStyle = '#3f8f55'; c.strokeStyle = INK; c.lineWidth = 3.5;
    const ax = turn * 8, aw = w * .78;
    c.beginPath(); c.moveTo(ax - aw * .62, top + 18); c.lineTo(ax + aw * .62, top + 18); c.lineTo(ax + aw, -bodyH * .22); c.lineTo(ax + aw * .98, 6); c.lineTo(ax - aw * .98, 6); c.lineTo(ax - aw, -bodyH * .22); c.closePath(); c.fill();
    const g = c.createLinearGradient(ax - aw, 0, ax + aw, 0); g.addColorStop(0, 'rgba(0,0,0,.18)'); g.addColorStop(.5, 'rgba(255,255,255,.07)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fill(); c.stroke();
    c.strokeStyle = '#2f6e40'; c.lineWidth = 5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(ax + s * aw * .55, top + 18); c.lineTo(ax + s * 14, top + 2); c.stroke() }
    c.fillStyle = '#367d4a'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.roundRect(ax - 14, -bodyH * .36, 28, 18, 3); c.fill(); c.stroke();
    c.fillStyle = '#f4d35e'; c.font = '900 13px Montserrat'; c.textAlign = 'center'; c.fillText('ZÉ', ax, top + 40);
    c.strokeStyle = '#f2c14e'; c.lineWidth = 4; c.beginPath(); c.moveTo(ax - 6, -bodyH * .36 + 2); c.lineTo(ax - 2, -bodyH * .36 - 14); c.stroke();
  }
  if (C.reflect) {   // macacao com faixas refletivas e ziper
    c.strokeStyle = '#e8eef2'; c.lineWidth = 6; for (const y of [top + bodyH * .42, top + bodyH * .58]) { c.beginPath(); c.moveTo(-w * .98, y); c.lineTo(w * .98, y); c.stroke() }
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(turn * 6, top + 4); c.lineTo(turn * 6, -4); c.stroke();
  }
  c.restore();
};
const _faceExtra3 = faceExtra;
faceExtra = function (c, ch, C, p, hx, ey, eyeD, t) {
  _faceExtra3(c, ch, C, p, hx, ey, eyeD, t);
  const E = EX[p.ex] || EX.neutral, op = (E.eye ?? 1) * (1 - p.blink);
  if (C.lashes && op > .3 && !E.eyek) {   // cilios: tres tracinhos no canto de fora de cada olho
    c.strokeStyle = INK; c.lineWidth = 2.6; c.lineCap = 'round';
    for (const s of [-1, 1]) { const x = hx + s * eyeD, y = ey - 8 * Math.min(1, op);
      for (const k of [0, 1, 2]) { const a = (-60 + k * 22) * s; c.beginPath(); c.moveTo(x + s * (3 + k * 2), y - 1 + k); c.lineTo(x + s * (3 + k * 2) + sn(a + 180 * (s < 0)) * 0 + s * 7, y - 6 + k * 3); c.stroke() } }
  }
  if (C.lashes) { c.fillStyle = 'rgba(255,105,150,.28)'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 30, -217, 12, 6, 0, 0, 7); c.fill() } }   // blush mais forte
  if (C.bigstache) {   // bigodao grisalho e grosso
    const mx = hx * 1.05, my = -211; c.fillStyle = '#cfcfd2'; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(mx - 28, my + 2); c.quadraticCurveTo(mx - 26, my - 14, mx - 8, my - 12); c.quadraticCurveTo(mx, my - 8, mx + 8, my - 12); c.quadraticCurveTo(mx + 26, my - 14, mx + 28, my + 2);
    c.quadraticCurveTo(mx + 16, my - 2, mx + 6, my + 1); c.quadraticCurveTo(mx, my - 3, mx - 6, my + 1); c.quadraticCurveTo(mx - 16, my - 2, mx - 28, my + 2); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.6; for (let i = -3; i <= 3; i++) { if (!i) continue; c.beginPath(); c.moveTo(mx + i * 6, my - 9); c.lineTo(mx + i * 7.5, my - 1); c.stroke() }
  }
  if (C.pencil) { c.save(); c.translate(hx - 46, -258); c.rotate(-.9); c.fillStyle = '#f4c542'; c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.roundRect(-4, -22, 8, 34, 2); c.fill(); c.stroke();
    c.fillStyle = '#f1c9a0'; c.beginPath(); c.moveTo(-4, 12); c.lineTo(4, 12); c.lineTo(0, 22); c.closePath(); c.fill(); c.stroke(); c.restore() }
};

// ===================== BOB, O CACHORRO =====================
// Vira-lata caramelo de porte medio, peito e focinho claros, orelhas caidas marrons, coleira azul com plaquinha.
// Mesmo traco dos personagens: contorno preto, cabeca redonda, olhos expressivos, pernas de palito com patinhas.
// Desenhado de perfil olhando para a direita; pes na origem; altura ~130 u (cerca de 0,8 do joelho de um adulto).
// p: { ph: fase do passo, k: andar 0..1, run: correr 0..1, wag: abanar 0..1, ex: happy|alert|sad|growl|sleep|suspicious|sniff|neutral,
//      bark: 0..1 (boca aberta), sit: 0..1, lie: 0..1, look: [x, y], tiltH: graus, front: 0..1 (rosto para a camera), jump }
function dogPose(o = {}) { return { ph: 0, k: 0, run: 0, wag: .5, ex: 'happy', bark: 0, sit: 0, lie: 0, look: [0, 0], tiltH: 0, front: .25, jump: 0, blink: 0, ...o } }
const DOG = { fur: '#d9a05b', fur2: '#b97f3e', light: '#f6e6c8', ear: '#7a4d27', collar: '#2f6fd6', tag: '#f2c14e' };
function drawDog(c, p, t, o = {}) {
  const run = clamp(p.run || 0), k = clamp(p.k || 0), sit = clamp(p.sit || 0), lie = clamp(p.lie || 0), jump = clamp(p.jump || 0);
  const ph = (p.ph || 0) * Math.PI * 2, ex = p.ex || 'neutral', wag = p.wag ?? .5, bark = clamp(p.bark || 0);
  const stride = k * 16 + run * 30, lift = k * 7 + run * 16;
  const bounce = (Math.abs(Math.sin(ph)) * (3 * k + 9 * run)) * (1 - sit) * (1 - lie), up = bounce + jump * 70, gy = up;   // gy: chao no quadro levantado
  c.save();
  if (!o.noShadow) { c.save(); c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(4, 2, 64 * (1 - jump * .35), 9 * (1 - jump * .3), 0, 0, 7); c.fill(); c.restore() }
  c.translate(0, -up);
  // corpo: centro, inclinacao (sentado empina a frente), ponto local -> mundo
  const bodyY = lerp(lerp(-66, -46, sit), -24, lie) + Math.sin(t * 2.1) * .8, tiltB = -38 * sit * (1 - lie) + (run ? Math.sin(ph * 2) * 3 * run : 0) - jump * 8;
  const W = (x, y) => [x * cs(tiltB) - y * sn(tiltB), bodyY + x * sn(tiltB) + y * cs(tiltB)];
  const paw = (x, y, far) => { c.fillStyle = far ? '#c8a273' : DOG.light; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.ellipse(x + 4, y - 3, 9.5, 5.6, 0, 0, 7); c.fill(); c.stroke() };
  const stick = (pts, far) => { c.strokeStyle = far ? '#34343c' : INK; c.lineWidth = 7.5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.stroke() };
  // perna: lx = posicao no corpo, fase do passo; dianteira/traseira
  const leg = (lx, phase, far, front) => {
    const [ax, ay] = W(lx, 12);
    if (lie > .5) { if (front) { stick([[ax, ay], [ax + 30, gy - 5]], far); paw(ax + 30, gy, far) } return }
    if (jump > .05) { const fx = ax + (front ? 18 : -14), fy = ay + 34; stick([[ax, ay], [ax + (front ? 10 : -16), ay + 20], [fx, fy]], far); paw(fx, fy + 3, far); return }
    if (!front && sit > .05) {   // traseira sentada: coxa dobrada no chao e pata para a frente
      const fx = lerp(ax + Math.sin(ph + phase) * stride, ax + 22, sit), kx = lerp(ax, ax - 6, sit), ky = lerp(ay + 24, gy - 18, sit);
      stick([[ax, ay], [kx, ky], [fx, gy - 4]], far); paw(fx, gy, far); return }
    const s = Math.sin(ph + phase), fx = ax + s * stride, fy = gy - Math.max(0, Math.cos(ph + phase)) * lift;
    const kx = (ax + fx) / 2 + (front ? -3 : 5), ky = (ay + fy) / 2;
    stick([[ax, ay], [kx, ky], [fx, fy - 3]], far); paw(fx, fy, far);
  };
  // rabo (atras de tudo): grosso, curto, curvado para cima, ponta clara
  const wv = Math.sin(t * (7 + wag * 12)) * (4 + wag * 22) * (ex == 'sad' ? .25 : 1);
  const tailUp = ex == 'sad' ? 18 : ex == 'growl' ? -6 : ex == 'sleep' ? 8 : -30, [tx, ty] = W(-46, -8);
  c.save(); c.translate(tx, ty); c.rotate((tiltB * .4 + wv) * D2R); c.lineCap = 'round';
  const tp = () => { c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-24, -4, -26, tailUp) };
  c.strokeStyle = INK; c.lineWidth = 17; tp(); c.stroke(); c.strokeStyle = DOG.fur; c.lineWidth = 9.5; tp(); c.stroke();
  c.strokeStyle = DOG.light; c.lineWidth = 9; c.beginPath(); c.moveTo(-26, tailUp + 7 * Math.sign(-tailUp || 1)); c.lineTo(-26, tailUp); c.stroke(); c.restore();
  // pernas do lado de la (mais escuras)
  leg(-30, Math.PI + .6, true, false); leg(30, .6, true, true);
  // corpo em feijao
  c.save(); c.translate(0, bodyY); c.rotate(tiltB * D2R);
  const bp = () => { c.beginPath(); c.moveTo(-50, 2); c.bezierCurveTo(-52, -24, -14, -27, 16, -25); c.bezierCurveTo(46, -23, 56, -4, 48, 12); c.bezierCurveTo(38, 26, -38, 27, -48, 14); c.closePath() };
  c.fillStyle = DOG.fur; bp(); c.fill();
  c.save(); bp(); c.clip();
  c.fillStyle = DOG.fur2; c.beginPath(); c.ellipse(-14, -26, 26, 11, -.06, 0, 7); c.fill();          // dorso mais escuro
  c.fillStyle = DOG.light; c.beginPath(); c.ellipse(38, 12, 20, 16, 0, 0, 7); c.fill();             // peito claro
  c.beginPath(); c.ellipse(-4, 26, 34, 9, 0, 0, 7); c.fill();                                       // barriga clara
  const g = c.createLinearGradient(0, -28, 0, 26); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); c.fillStyle = g; c.fillRect(-60, -30, 120, 60);
  c.restore();
  c.strokeStyle = INK; c.lineWidth = 4.5; bp(); c.stroke();
  if (sit > .3 && lie < .5) { c.strokeStyle = 'rgba(20,20,24,.55)'; c.lineWidth = 3; c.beginPath(); c.arc(-30, 6, 16, 1.9, 3.6); c.stroke() }   // anca
  c.restore();
  // pernas do lado de ca
  leg(-24, 0, false, false); leg(36, Math.PI, false, true);
  // cabeca no pescoco
  const [nx, ny] = W(40, -16), sniff = ex == 'sniff' ? 20 : 0;
  const hxp = nx + 12 + lie * 6, hyp = ny - lerp(36, 42, sit) + lie * 10 + sniff + (ex == 'sad' ? 8 : 0) + Math.sin(t * 2.1 + .5) * 1.2;
  c.save(); c.translate(hxp, hyp); c.rotate((p.tiltH || 0) * D2R + (ex == 'sniff' ? .4 : 0) + (ex == 'sleep' ? .22 : 0));
  const fr = clamp(p.front ?? .25), earSw = Math.sin(t * 9 + 1) * (k + run) * 9 + (ex == 'alert' ? -16 : ex == 'sad' ? 16 : 0) + (jump * -20);
  // coleira
  c.fillStyle = DOG.collar; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.roundRect(-22, 20, 32, 10, 4); c.fill(); c.stroke();
  c.fillStyle = DOG.tag; c.beginPath(); c.arc(-4, 34, 5.2, 0, 7); c.fill(); c.stroke();
  // orelha do lado de la (aparece atras do cranio)
  c.save(); c.translate(-6 + fr * 12, -24); c.rotate((-14 - earSw * .5) * D2R); c.fillStyle = '#5e3a1d'; c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.ellipse(-10, 6, 9, 16, .9, 0, 7); c.fill(); c.stroke(); c.restore();
  // cranio
  c.fillStyle = DOG.fur; c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.ellipse(0, 0, 33, 30, 0, 0, 7); c.fill();
  const hg = c.createRadialGradient(-10, -14, 4, 0, 0, 34); hg.addColorStop(0, 'rgba(255,255,255,.3)'); hg.addColorStop(.6, 'rgba(255,255,255,0)'); hg.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = hg; c.fill(); c.stroke();
  // topete de pelo
  c.fillStyle = DOG.fur; c.beginPath(); c.moveTo(-8, -28); c.quadraticCurveTo(-4, -42, 4, -36); c.quadraticCurveTo(8, -44, 14, -30); c.fill(); c.lineWidth = 3.4; c.stroke();
  // focinho claro + nariz
  const snX = lerp(26, 12, fr), snY = 8;
  c.lineWidth = 4; c.fillStyle = DOG.light; c.beginPath(); c.ellipse(snX, snY, lerp(18, 20, fr), 13, 0, 0, 7); c.fill(); c.stroke();
  c.fillStyle = INK; c.beginPath(); c.ellipse(snX + lerp(14, 6, fr), snY - 6, 7.5, 5.8, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.arc(snX + lerp(12, 4, fr), snY - 8, 2, 0, 7); c.fill();
  // boca: latido abre, feliz mostra a lingua, rosnado mostra os dentes
  c.strokeStyle = INK; c.lineWidth = 3.2; c.lineCap = 'round';
  if (bark > .05 || ex == 'happy') {
    const oh = 4 + bark * 12 + (ex == 'happy' ? 3 : 0);
    c.fillStyle = '#5a1a26'; c.beginPath(); c.moveTo(snX - 8, snY + 6); c.quadraticCurveTo(snX + 4, snY + 6 + oh * 1.6, snX + 14, snY + 4); c.closePath(); c.fill(); c.stroke();
    if (ex == 'happy' && bark < .3) { c.fillStyle = '#ff7f96'; c.beginPath(); c.ellipse(snX + 2, snY + 14 + oh * .6, 6, 8, 0, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(snX + 2, snY + 10); c.lineTo(snX + 2, snY + 16); c.stroke() }
    else { c.fillStyle = '#ff7f96'; c.beginPath(); c.ellipse(snX + 2, snY + 6 + oh * .9, 5.5, 4.5, 0, 0, 7); c.fill() }
  } else if (ex == 'growl') {
    c.fillStyle = '#fff'; c.beginPath(); c.rect(snX - 8, snY + 5, 20, 6); c.fill(); c.stroke();
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(snX - 4 + i * 6, snY + 5); c.lineTo(snX - 4 + i * 6, snY + 11); c.stroke() }
  } else { c.beginPath(); c.moveTo(snX + 6, snY + 5); c.quadraticCurveTo(snX, snY + 10, snX - 6, snY + 6); c.stroke() }
  // olhos
  const bt = (t * .37 + (o.seed || 0)) % 1, blink = p.blink || (bt < .035 ? 1 : 0);
  const eyeOpen = ex == 'sleep' ? 0 : ex == 'suspicious' ? .45 : 1 - blink, lx = (p.look?.[0] || 0) * 2, ly = (p.look?.[1] || 0) * 2;
  for (const s of [-1, 1]) {
    const x = lerp(10, 0, fr) + s * lerp(10, 14, fr) + 2, y = -8, sz = s < 0 && fr < .3 ? .85 : 1;
    if (eyeOpen < .12) { c.strokeStyle = INK; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x - 6, y + 1); c.quadraticCurveTo(x, y + 5, x + 6, y + 1); c.stroke(); continue }
    c.fillStyle = INK; c.beginPath(); c.ellipse(x + lx, y + ly, 5.8 * sz, 7.8 * eyeOpen * sz, 0, 0, 7); c.fill();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 2 + lx, y - 2.8 * eyeOpen + ly, 2, 0, 7); c.fill();
    if (ex == 'suspicious') { c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 7, y - 4); c.lineTo(x + 7, y - 2); c.stroke() }
  }
  // sobrancelhas
  const BR = { alert: [-4, -7], sad: [-9, 4], growl: [6, -5], suspicious: [5, -2], happy: [-3, -3], sniff: [0, 0], sleep: [2, 2], neutral: [0, 0] }[ex] || [0, 0];
  c.strokeStyle = INK; c.lineWidth = 3.4;
  for (const s of [-1, 1]) { const x = lerp(10, 0, fr) + s * lerp(10, 14, fr) + 2; c.beginPath(); c.moveTo(x - s * 5, -21 + BR[0]); c.lineTo(x + s * 6, -21 + BR[1]); c.stroke() }
  // orelha do lado de ca: cai da parte de tras da cabeca
  c.save(); c.translate(-14 + fr * 8, -20); c.rotate((8 + earSw) * D2R); c.fillStyle = DOG.ear; c.strokeStyle = INK; c.lineWidth = 3.6;
  c.beginPath(); c.moveTo(-4, -6); c.bezierCurveTo(14, -10, 10, 18, 4, 28); c.bezierCurveTo(-2, 36, -16, 30, -14, 18); c.bezierCurveTo(-13, 6, -12, -4, -4, -6); c.fill(); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.ellipse(-4, 10, 4, 10, .1, 0, 7); c.fill(); c.restore();
  c.restore();
  // "z" dormindo e linhas de latido
  if (ex == 'sleep') { c.fillStyle = '#fff'; c.strokeStyle = INK; c.lineWidth = 3; c.font = '900 22px Montserrat'; for (const d of [0, .5]) { const z = (t * .5 + d) % 1; c.globalAlpha = Math.sin(z * Math.PI); c.strokeText('z', hxp + 30 + z * 22, hyp - 34 - z * 34); c.fillText('z', hxp + 30 + z * 22, hyp - 34 - z * 34) } c.globalAlpha = 1 }
  if (bark > .5 && o.barkLines !== false) { c.strokeStyle = 'rgba(20,20,24,.85)'; c.lineWidth = 4; c.lineCap = 'round'; for (const a of [-1, 0, 1]) { c.beginPath(); c.moveTo(hxp + 54, hyp + 2 + a * 12); c.lineTo(hxp + 72, hyp + 2 + a * 22); c.stroke() } }
  c.restore();
}

// ---------------- membros "ocos" (estilo da referencia: braco e perna brancos com contorno preto) ----------------
// limb() desenha uma linha preta grossa; com HOLLOW, desenha o contorno preto e por cima o miolo claro (o mesmo traco
// dos bonecos do canal de referencia). Os zumbis continuam com membros escuros.
var HOLLOW = { on: true, fill: '#f4f2ee', k: 1.3 };
{ const _limb = limb;
  limb = function (c, x, y, a1, a2, L1, L2, w, col) {
    if (!HOLLOW.on || (col && col != INK && col != '#17171c')) return _limb(c, x, y, a1, a2, L1, L2, w, col);
    const r = _limb(c, x, y, a1, a2, L1, L2, w * HOLLOW.k + 4.2, INK);
    _limb(c, x, y, a1, a2, L1, L2, w * HOLLOW.k - .4, HOLLOW.fill); return r;
  } }
