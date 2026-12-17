// ===================== 40 ANOS E UMA MISSAO IMPOSSIVEL: elenco, objetos e efeitos do episodio =====================
// Entra depois do animais.js (que traz P(), IT(), CAM(), riso() etc.) e antes das cenas (cena1.js .. cena5.js).
// Mesmo traco do supermercado/revolta: cabeca redonda branca, membros brancos de contorno preto, cores chapadas.
//   ITHAM        o mesmo de sempre (moletom verde-agua).
//   SEU SOGRO    uns 65 anos: cabelo grisalho penteado para tras com entradas, bigode grisalho, oculos, camisa polo laranja,
//                barriga. Chapeu de festa na cozinha.
//   DR. TJM RABEI cabelo preto lambido com risca, oculos, jaleco branco aberto sobre camisa azul e gravata, estetoscopio;
//                sorriso grande demais (expressao 'mania'). Oculos escuros no carro (pose.shades).
//   FEIRANTE     bone vermelho, avental verde, bigode.   MOTORISTA  quepe escuro, camisa azul-clara, gravata, bigode.
//   Figurantes: paciente da sala de espera (senhor de cardigan), recepcionista.

SPRITES.lb_pool = ['bus']; SPRITES.fc_ext = ['bus2'];

Object.assign(CHARS, {
  sogro:     { shirt: '#ee8a3a', shirt2: '#d0722a', pants: '#6b5a48', skin: '#f0dcc4', hair: 'sogro', h: 1.7, stache: 1, glasses: 1, belly: 1, collar: 1 },
  medico:    { shirt: '#9fc6e8', shirt2: '#86b0d6', pants: '#33394a', skin: '#f3e6d6', hair: 'medico', h: 1.8, coat: 1, steth: 1, tie: 1, glasses: 1 },
  feirante:  { shirt: '#f2d16b', shirt2: '#d6b650', pants: '#4a4440', skin: '#e6c9a8', hair: 'boné', h: 1.74, apron: 1, apronCol: '#2f9e5a', apronTxt: '', stache2: 1, belly: 1 },
  motorista: { shirt: '#8fb8de', shirt2: '#79a2c8', pants: '#2f3a4a', skin: '#eed8bf', hair: 'cap', h: 1.76, tie: 1, stache: 1, belly: 1 },
  paciente:  { shirt: '#8a7f6e', shirt2: '#73695a', pants: '#3b3a40', skin: '#efe4d6', hair: 'arthur', h: 1.66, stache2: 1, glasses: 1, cardigan: 1 },
  recep:     { shirt: '#f08fb0', shirt2: '#d67596', pants: '#f08fb0', skin: '#f3e6d6', hair: 'bun', h: 1.62, dress: 1 },
});
Object.assign(HAIR_BACK3, { sogro: 'sogroBack', medico: 'medicoBack' });
Object.assign(EX, {
  mania:  { br: [-10, -8], mo: 'grin', big: 1 },            // o medico animado demais: olhos arregalados e sorriso de dentes
  horror: { br: [-12, -8], mo: 'O', big: 1, eye: 1.1 },     // pavor
  smirk:  { br: [3, -5], mo: 'smile2', eye: .6, asym: 1 },  // deboche do sogro
  dazed:  { br: [-4, 4], mo: 'wavy', eye: .45 },            // zonzo, traumatizado
});

// ---------------- cabelos novos ----------------
const _drawHairX = drawHair2;
drawHair2 = function (c, kind, hx, turn, back) {
  _drawHairX(c, kind, hx, turn, back);
  c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round';
  // ---- sogro: grisalho, penteado para tras com entradas, laterais cheias ----
  if (kind == 'sogro' || kind == 'sogroBack') {
    const G = '#c9c9cc', G2 = '#a9a9ae';
    if (kind == 'sogroBack') { c.fillStyle = G; c.beginPath(); c.ellipse(0, -258, 52, 38, 0, Math.PI, 0); c.quadraticCurveTo(46, -222, 0, -226); c.quadraticCurveTo(-46, -222, -52, -258); c.fill(); c.stroke(); return }
    if (back) return;
    c.fillStyle = G; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 45, -248, 12, 22, s * .25, 0, 7); c.fill(); c.stroke() }
    c.beginPath(); c.moveTo(hx - 46, -262); c.quadraticCurveTo(hx - 44, -296, hx - 6, -294); c.quadraticCurveTo(hx + 40, -298, hx + 48, -262);
    c.quadraticCurveTo(hx + 30, -284, hx + 12, -280); c.quadraticCurveTo(hx, -270, hx - 14, -280); c.quadraticCurveTo(hx - 32, -282, hx - 46, -262); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = G2; c.lineWidth = 2.4; for (const a of [-24, -6, 14, 30]) { c.beginPath(); c.moveTo(hx + a, -283); c.quadraticCurveTo(hx + a * .8, -292, hx + a * .5 - 6, -294); c.stroke() }
    return;
  }
  // ---- medico: preto, lambido, risca do lado, brilho ----
  if (kind == 'medico' || kind == 'medicoBack') {
    const HC = '#1c1d24';
    if (kind == 'medicoBack') { c.fillStyle = HC; c.beginPath(); c.ellipse(0, -258, 52, 38, 0, Math.PI, 0); c.quadraticCurveTo(44, -226, 0, -232); c.quadraticCurveTo(-44, -226, -52, -258); c.fill(); c.stroke(); return }
    if (back) return;
    c.fillStyle = HC; c.beginPath(); c.moveTo(hx - 50, -244); c.quadraticCurveTo(hx - 54, -300, hx - 4, -298); c.quadraticCurveTo(hx + 52, -298, hx + 50, -246);
    c.quadraticCurveTo(hx + 44, -268, hx + 22, -276); c.quadraticCurveTo(hx - 10, -286, hx - 26, -270); c.quadraticCurveTo(hx - 38, -262, hx - 50, -244); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(hx - 30, -288); c.quadraticCurveTo(hx - 6, -294, hx + 18, -290); c.stroke();   // brilho do gel
    c.strokeStyle = '#3a3c48'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(hx - 18, -296); c.quadraticCurveTo(hx - 22, -284, hx - 26, -272); c.stroke();               // risca
    return;
  }
};

// ---------------- roupa: jaleco, estetoscopio ----------------
const _torsoExtraX = torsoExtra;
torsoExtra = function (c, ch, C, p, w, top, bodyH, turn, t) {
  _torsoExtraX(c, ch, C, p, w, top, bodyH, turn, t);
  if (!C.coat) return;
  c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 3.6;
  const cx = turn * 6, W2 = w + 6;
  for (const s of [-1, 1]) {   // as duas abas do jaleco (abertas no meio para mostrar a camisa e a gravata)
    c.fillStyle = '#f8fafc'; c.beginPath(); c.moveTo(cx + s * 13, top + 2); c.lineTo(cx + s * W2, top + 4); c.lineTo(cx + s * (W2 + 6), 34); c.lineTo(cx + s * 15, 34); c.lineTo(cx + s * 11, top + 46); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#e4eaf0'; c.beginPath(); c.moveTo(cx + s * 13, top + 2); c.lineTo(cx + s * 30, top + 4); c.lineTo(cx + s * 16, top + 40); c.closePath(); c.fill(); c.stroke();   // lapela
  }
  c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.4; c.beginPath(); c.roundRect(cx - W2 + 6, -bodyH * .3, 18, 16, 2); c.stroke();   // bolso com caneta
  c.fillStyle = '#2f6fe0'; c.fillRect(cx - W2 + 10, -bodyH * .3 - 9, 4, 12);
  if (C.steth) {   // estetoscopio no pescoco
    c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(cx - 16, top + 4); c.quadraticCurveTo(cx - 22, top + 34, cx - 6, top + 50); c.moveTo(cx + 16, top + 4); c.quadraticCurveTo(cx + 24, top + 30, cx + 20, top + 58); c.stroke();
    c.strokeStyle = '#6b7280'; c.lineWidth = 3.4; c.stroke();
    c.fillStyle = '#c9ced6'; c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.arc(cx + 20, top + 62, 7, 0, 7); c.fill(); c.stroke();
  }
  c.restore();
};

// ---------------- rosto: chapeu de festa e oculos escuros (campos da pose: hat = 1..3, shades = 1) ----------------
const HAT_C = [['#ff5fa2', '#ffd23f'], ['#3fa9f5', '#ffffff'], ['#7ed957', '#ff8a3d']];
const _faceExtraX = faceExtra;
faceExtra = function (c, ch, C, p, hx, ey, eyeD, t) {
  _faceExtraX(c, ch, C, p, hx, ey, eyeD, t);
  if (p.shades) {
    c.save(); c.fillStyle = '#111318'; c.strokeStyle = INK; c.lineWidth = 3;
    for (const s of [-1, 1]) { c.beginPath(); c.roundRect(hx + s * eyeD - 15, ey - 10, 30, 20, 7); c.fill(); c.stroke() }
    c.beginPath(); c.moveTo(hx - eyeD + 15, ey - 4); c.lineTo(hx + eyeD - 15, ey - 4); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(hx + s * eyeD - 9, ey - 6); c.lineTo(hx + s * eyeD - 2, ey - 6); c.lineTo(hx + s * eyeD - 8, ey + 4); c.closePath(); c.fill() }
    c.restore();
  }
  if (p.hat) {
    const [a, b] = HAT_C[(p.hat - 1) % 3]; c.save(); c.translate(hx * .5 + 4, -280); c.rotate(-.18 + (p.hatTilt || 0));
    c.fillStyle = a; c.strokeStyle = INK; c.lineWidth = 3.6; c.beginPath(); c.moveTo(-26, 2); c.lineTo(26, 2); c.lineTo(3, -84); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.fillStyle = b; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-40, -8 - i * 22); c.lineTo(40, -22 - i * 22); c.lineTo(40, -12 - i * 22); c.lineTo(-40, 2 - i * 22); c.closePath(); c.fill() } c.restore();
    c.beginPath(); c.moveTo(-26, 2); c.lineTo(26, 2); c.lineTo(3, -84); c.closePath(); c.stroke();
    c.fillStyle = b; c.beginPath(); c.arc(3, -86, 9, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(40,40,40,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-22, 2); c.quadraticCurveTo(-30, 30, -38, 52); c.stroke();   // elastico
    c.restore();
  }
};

// ---------------- objetos de mao ----------------
const _drawPropX = drawProp2;
drawProp2 = function (c, kind, t, side) {
  if (_drawPropX(c, kind, t, side)) return true;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.lineCap = 'round';
  if (kind == 'fone' || kind == 'foneK') {   // fone do telefone fixo (vermelho no consultorio, amarelo na cozinha), em pe junto da orelha
    c.save(); c.rotate(side > 0 ? -.35 : .35); c.fillStyle = kind == 'fone' ? '#e8453a' : '#ffd23f';
    c.beginPath(); c.roundRect(-7, -44, 14, 62, 6); c.fill(); c.stroke();
    for (const y of [-46, 18]) { c.beginPath(); c.ellipse(5, y, 14, 9, 0, 0, 7); c.fill(); c.stroke() }
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 9; i++) c.arc(0, 30 + i * 7, 4, 0, Math.PI * 1.6); c.stroke();   // fio enrolado
    c.restore(); return true;
  }
  if (kind == 'pao3') {   // tres paes franceses no braco
    c.save(); c.rotate(-.4); for (let i = 0; i < 3; i++) { c.save(); c.translate(-6 + i * 9, -10 - i * 7); c.rotate(i * .18 - .2);
      c.fillStyle = '#e0a458'; c.beginPath(); c.ellipse(0, 0, 36, 12, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#f6d9a0'; c.lineWidth = 2.4; for (const x of [-16, -2, 12]) { c.beginPath(); c.moveTo(x - 4, -6); c.lineTo(x + 6, 3); c.stroke() } c.strokeStyle = INK; c.lineWidth = 3.5; c.restore() }
    c.restore(); return true;
  }
  if (kind == 'tablet') {   // tablet virado para quem olha: a ficha do Itham
    c.save(); c.rotate(side > 0 ? -.1 : .1); c.fillStyle = '#20232c'; c.beginPath(); c.roundRect(-46, -74, 92, 66, 8); c.fill(); c.stroke();
    fichaItham(c, -40, -68, 80, 54); c.restore(); return true;
  }
  if (kind == 'lingua') {   // lingua de sogra: tubo e a fita que desenrola e enrola
    const k = .5 + .5 * Math.sin(t * 9); c.save(); c.rotate(side > 0 ? -.2 : .2);
    c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-4, -10, 24, 9, 3); c.fill(); c.stroke();
    c.lineWidth = 9; c.strokeStyle = INK; const L = 20 + 70 * k; c.beginPath(); c.moveTo(20, -6); c.lineTo(20 + L, -6 - 4 * k); if (k < .7) c.arc(20 + L, -14 + 4 * k, 8 * (1 - k) + 2, Math.PI / 2, -Math.PI); c.stroke();
    c.lineWidth = 5.5; c.strokeStyle = '#ff5fa2'; c.stroke(); c.restore(); return true;
  }
  if (kind == 'prancheta' || kind == 'consulta') {   // prancheta do medico / papel da consulta marcada
    c.save(); c.rotate(side > 0 ? -.12 : .12);
    if (kind == 'prancheta') { c.fillStyle = '#b98a52'; c.beginPath(); c.roundRect(-26, -68, 52, 70, 4); c.fill(); c.stroke(); c.fillStyle = '#9aa3ad'; c.fillRect(-10, -72, 20, 9); c.strokeRect(-10, -72, 20, 9) }
    c.fillStyle = '#ffffff'; c.beginPath(); c.rect(-21, -62, 42, 58); c.fill(); c.stroke();
    if (kind == 'consulta') { c.fillStyle = '#2f6fe0'; c.fillRect(-21, -62, 42, 12); c.fillStyle = '#fff'; c.font = '700 8px Inter'; c.textAlign = 'center'; c.fillText('CONSULTA', 0, -53);
      c.save(); c.translate(2, -24); c.rotate(-.3); c.strokeStyle = '#e8322f'; c.lineWidth = 2.4; c.strokeRect(-17, -7, 34, 14); c.fillStyle = '#e8322f'; c.font = '700 8px Inter'; c.fillText('MARCADA', 0, 3); c.restore() }
    else { c.strokeStyle = 'rgba(40,40,120,.5)'; c.lineWidth = 2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-15, -50 + i * 9); c.lineTo(12 - (i % 2) * 8, -50 + i * 9); c.stroke() } }
    c.restore(); return true;
  }
  if (kind == 'revista') {   // revista aberta (o sogro na sala de espera)
    c.save(); c.rotate(-.06); c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-56, -70, 112, 72, 3); c.fill(); c.stroke();
    c.fillStyle = '#ff7f50'; c.fillRect(-50, -64, 44, 30); c.fillStyle = '#4fa3e0'; c.fillRect(6, -64, 44, 14);
    c.strokeStyle = '#9a9aa4'; c.lineWidth = 2.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-50, -26 + i * 7); c.lineTo(-8, -26 + i * 7); c.moveTo(6, -44 + i * 9); c.lineTo(50, -44 + i * 9); c.stroke() }
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -70); c.lineTo(0, 2); c.stroke(); c.restore(); return true;
  }
  if (kind == 'marcador') { c.save(); c.rotate(-.6); c.fillStyle = '#2f6fe0'; c.beginPath(); c.roundRect(-4, -34, 8, 36, 3); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(-4, -34, 8, 8); c.restore(); return true }
  return false;
};

// ficha do Itham (tablet do medico): foto, nome, 40 ANOS, EXAME: HOJE. g = contexto, x/y/w/h em unidades locais
function fichaItham(g, x, y, w, h, big = 0) {
  g.save(); g.fillStyle = '#eaf4ff'; g.fillRect(x, y, w, h);
  g.fillStyle = '#2f6fe0'; g.fillRect(x, y, w, h * .2); g.fillStyle = '#fff'; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.font = `700 ${h * .13}px Inter`; g.fillText('SISTEMA', x + w * .05, y + h * .1);
  const px = x + w * .06, py = y + h * .28, pw = w * .3, ph = h * .62;   // foto
  g.fillStyle = '#8fd3ff'; g.fillRect(px, py, pw, ph); g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  g.fillStyle = '#2fa596'; g.beginPath(); g.ellipse(px + pw / 2, py + ph * 1.05, pw * .5, ph * .4, 0, 0, 7); g.fill();
  g.fillStyle = '#f6f1e8'; g.strokeStyle = INK; g.lineWidth = Math.max(1, w * .012); g.beginPath(); g.arc(px + pw / 2, py + ph * .45, pw * .3, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#5a3a24'; g.beginPath(); g.ellipse(px + pw / 2, py + ph * .27, pw * .3, ph * .12, 0, Math.PI, 0); g.fill();
  g.fillStyle = INK; for (const s of [-1, 1]) { g.beginPath(); g.arc(px + pw / 2 + s * pw * .1, py + ph * .45, pw * .035, 0, 7); g.fill() }
  g.strokeStyle = INK; g.beginPath(); g.arc(px + pw / 2, py + ph * .55, pw * .08, .2, Math.PI - .2); g.stroke(); g.restore();
  g.strokeStyle = INK; g.lineWidth = Math.max(1, w * .012); g.strokeRect(px, py, pw, ph);
  g.fillStyle = '#1b2a44'; g.font = `700 ${h * .14}px Inter`; g.fillText('ITHAM', x + w * .42, y + h * .36);
  g.fillStyle = '#e8322f'; g.font = `400 ${h * .2}px Anton`; g.fillText('40 ANOS', x + w * .42, y + h * .58);
  g.fillStyle = '#1b2a44'; g.font = `700 ${h * .11}px Inter`; g.fillText('EXAME: HOJE', x + w * .42, y + h * .8);
  if (big) { g.fillStyle = '#2fbf71'; g.beginPath(); g.arc(x + w * .92, y + h * .1, h * .05, 0, 7); g.fill() }
  g.restore();
}
// close do tablet na tela inteira (por cima do plano, coordenadas da tela 1920x1080)
function tabletCard(lt, d, x = W * .5, y = H * .52, s = 1) {
  const a = clamp(lt / .15) * (1 - clamp((lt - d + .2) / .2)); if (a <= 0) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.translate(x, y); X.rotate(-.04); const k = backOut(clamp(lt / .3)) * s; X.scale(k, k);
  X.fillStyle = 'rgba(0,0,0,.25)'; X.beginPath(); X.roundRect(-350, -220, 720, 460, 40); X.fill();
  X.fillStyle = '#20232c'; X.beginPath(); X.roundRect(-370, -240, 720, 460, 40); X.fill(); outl(10); X.stroke();
  fichaItham(X, -340, -210, 660, 400, 1); outl(6); X.strokeRect(-340, -210, 660, 400);
  X.restore();
}

// ---------------- objetos de cena (2D, presos ao mundo 3D) ----------------
const S_ = (n, x, y) => pxm(n, x, y) / 170;   // escala do desenho em unidades de 1 m = 170
// bolo de aniversario com as velas "4" e "0" (at = ponto do tampo da mesa, z = altura)
function CAKE(n, at, z = .76, o = {}) {
  return { at: [at[0], at[1] + (o.back ?? .05)], z: 0, _prop: 1, draw: () => { const p = proj(n, at[0], at[1], z), s = S_(n, at[0], at[1]);
    X.save(); X.translate(p[0], p[1]); X.scale(s, s); outl(4);
    X.fillStyle = '#ffffff'; X.beginPath(); X.ellipse(0, 0, 52, 13, 0, 0, 7); X.fill(); X.stroke();               // prato
    X.fillStyle = '#ff9ec7'; X.beginPath(); X.moveTo(-38, -4); X.lineTo(-38, -42); X.ellipse(0, -42, 38, 10, 0, Math.PI, 0); X.lineTo(38, -4); X.ellipse(0, -4, 38, 10, 0, 0, Math.PI); X.closePath(); X.fill(); X.stroke();
    X.fillStyle = '#fff4fa'; X.beginPath(); X.ellipse(0, -42, 38, 10, 0, 0, 7); X.fill(); X.stroke();
    X.fillStyle = '#fff4fa'; for (let i = -3; i <= 3; i++) { X.beginPath(); X.ellipse(i * 11, -36 + Math.abs(i) * .6, 5, 8, 0, 0, 7); X.fill() }   // cobertura escorrendo
    X.fillStyle = '#e8322f'; for (let i = 0; i < 6; i++) { X.beginPath(); X.arc(-28 + i * 11, -22 + (i % 2) * 6, 3, 0, 7); X.fill() }
    for (const [dx, ch] of [[-11, '4'], [11, '0']]) { X.save(); X.translate(dx, -48); X.font = '400 34px Anton'; X.textAlign = 'center'; X.textBaseline = 'alphabetic'; X.lineWidth = 6; X.strokeStyle = INK; X.strokeText(ch, 0, 0); X.fillStyle = '#ffd23f'; X.fillText(ch, 0, 0);
      if (!o.out) { const f = 1 + .15 * Math.sin(CLK * 23 + dx); X.fillStyle = '#ff9f1c'; X.beginPath(); X.ellipse(0, -36, 4.5 * f, 8 * f, 0, 0, 7); X.fill(); X.fillStyle = '#fff3a0'; X.beginPath(); X.ellipse(0, -34, 2, 4, 0, 0, 7); X.fill() }
      else { X.strokeStyle = 'rgba(120,120,120,.6)'; X.lineWidth = 2; X.beginPath(); X.moveTo(0, -30); X.quadraticCurveTo(6, -44, 0, -56); X.stroke() }
      X.restore() }
    X.restore() } };
}
// baloes presos por barbante num ponto (anc = [x, y, z]); balancam
const BAL_C = ['#ff5fa2', '#ffd23f', '#3fa9f5', '#7ed957', '#b97ad8'];
function BALLOONS(n, anc, list, o = {}) {
  return { at: [anc[0], anc[1] + (o.back ?? .02)], z: 0, _prop: 1, draw: () => { const a = proj(n, ...anc), s = S_(n, anc[0], anc[1]);
    list.forEach(([dx, h, ci], i) => { const sw = Math.sin(CLK * 1.3 + i * 1.7) * 6 + (o.wind || 0) * 18 * Math.sin(CLK * 7 + i);
      const bx = a[0] + (dx * 170 + sw) * s, by = a[1] - h * 170 * s; X.save(); outl(3);
      X.strokeStyle = 'rgba(40,40,40,.7)'; X.lineWidth = 2 * s + .6; X.beginPath(); X.moveTo(a[0], a[1]); X.quadraticCurveTo((a[0] + bx) / 2 + 10 * s, (a[1] + by) / 2, bx, by + 26 * s); X.stroke();
      X.translate(bx, by); X.scale(s, s); X.fillStyle = BAL_C[ci % 5]; outl(3.5); X.beginPath(); X.ellipse(0, 0, 21, 26, 0, 0, 7); X.fill(); X.stroke();
      X.beginPath(); X.moveTo(-4, 26); X.lineTo(4, 26); X.lineTo(0, 31); X.closePath(); X.fill(); X.stroke();
      X.fillStyle = 'rgba(255,255,255,.55)'; X.beginPath(); X.ellipse(-8, -9, 5, 8, -.4, 0, 7); X.fill(); X.restore() }) } };
}
// faixa "FELIZ 40 ANOS!" com bandeirinhas na parede do fundo da cozinha (fica entre a porta-janela e o teto)
function festaWall(n) {
  onQuad(n, [.45, 4.93, 2.8], [2.95, 4.93, 2.8], [.45, 4.93, 2.38], 1000, 168, (g, w, h) => {
    g.save(); g.lineJoin = 'round'; g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 8; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 20); g.fill(); g.stroke();
    g.font = '400 104px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 14; g.strokeText('FELIZ 40 ANOS!', w / 2, h / 2 + 4); g.fillStyle = '#ff5fa2'; g.fillText('FELIZ 40 ANOS!', w / 2, h / 2 + 4);
    g.restore() });
  for (const [x0, x1, N] of [[-3.9, -.4, 9], [3.05, 3.9, 3]]) onQuad(n, [x0, 4.93, 2.86], [x1, 4.93, 2.86], [x0, 4.93, 2.56], (x1 - x0) * 400, 120, (g, w, h) => {   // varal de bandeirinhas
    g.save(); g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 8); g.quadraticCurveTo(w / 2, 56, w, 8); g.stroke();
    for (let i = 0; i < N; i++) { const u = (i + .5) / N, x = u * w, y = 8 + 48 * 2 * u * (1 - u) * .98; g.fillStyle = BAL_C[(i + (x0 > 0 ? 2 : 0)) % 5]; g.beginPath(); g.moveTo(x - 24, y); g.lineTo(x + 24, y); g.lineTo(x, y + 50); g.closePath(); g.fill(); g.stroke() }
    g.restore() });
}
// telefone fixo da cozinha em cima da mesa (amarelo). ring: 0..1 (pula e treme); off: fone fora do gancho
function PHONEK(n, at, z = .76, o = {}) {
  return { at: [at[0], at[1] + .03], z: 0, _prop: 1, draw: () => { const r = o.ring || 0, jy = r > 0 ? -Math.abs(Math.sin(CLK * 30)) * 10 * r : 0, jx = r > 0 ? Math.sin(CLK * 47) * 4 * r : 0;
    const p = proj(n, at[0], at[1], z), s = S_(n, at[0], at[1]); X.save(); X.translate(p[0] + jx * s, p[1] + jy * s); X.scale(s, s); outl(3.5);
    X.fillStyle = '#ffd23f'; X.beginPath(); X.moveTo(-22, 0); X.lineTo(22, 0); X.lineTo(17, -20); X.lineTo(-17, -20); X.closePath(); X.fill(); X.stroke();
    X.fillStyle = '#fff'; X.beginPath(); X.arc(0, -10, 6, 0, 7); X.fill(); X.stroke();
    if (!o.off) { X.fillStyle = '#ffd23f'; X.beginPath(); X.roundRect(-26, -30, 52, 10, 5); X.fill(); X.stroke(); for (const s2 of [-1, 1]) { X.beginPath(); X.ellipse(s2 * 22, -26, 8, 6, 0, 0, 7); X.fill(); X.stroke() } }
    X.restore();
    if (r > 0) { const a = .5 + .5 * Math.sin(CLK * 12); X.save(); X.strokeStyle = `rgba(30,30,30,${.8 * r})`; X.lineWidth = 4 * s + 1; for (const s2 of [-1, 1]) for (let i = 1; i <= 2; i++) { X.beginPath(); X.arc(p[0], p[1] - 14 * s, (24 + i * 12 + a * 6) * s, s2 > 0 ? -.7 : Math.PI - .5, s2 > 0 ? .5 : Math.PI + .7); X.stroke() } X.restore() }
  } };
}
// bicicleta vista de lado (at = chao entre as rodas, dir 1 = frente para a direita); spin = fase das rodas
function BIKE(n, at, o = {}) {
  return { at: [at[0], at[1] + (o.back ?? .04)], z: o.z ?? 0, _prop: 1, draw: () => { const p = proj(n, at[0], at[1], o.z ?? 0), s = S_(n, at[0], at[1]) * (o.k || 1);
    X.save(); X.translate(p[0], p[1]); if (o.rot) X.rotate(o.rot * D2R); X.scale(s * (o.dir || 1), s); if (o.alpha != null) X.globalAlpha = o.alpha;
    X.fillStyle = 'rgba(20,20,40,.25)'; X.beginPath(); X.ellipse(0, 0, 100, 10, 0, 0, 7); X.fill();
    const R = 34, A = [-58, -R], B = [58, -R], sp = o.spin || 0;
    for (const [x, y] of [A, B]) { X.lineWidth = 9; X.strokeStyle = INK; X.beginPath(); X.arc(x, y, R, 0, 7); X.stroke(); X.lineWidth = 4; X.strokeStyle = '#3a3d46'; X.stroke();
      X.lineWidth = 1.6; X.strokeStyle = '#9aa1ab'; for (let i = 0; i < 6; i++) { const a = sp + i * Math.PI / 3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R); X.stroke() } }
    const crank = [0, -R + 2], seat = [-22, -100], head = [44, -96];
    const fr = () => { X.beginPath(); X.moveTo(A[0], A[1]); X.lineTo(crank[0], crank[1]); X.lineTo(seat[0] + 4, seat[1] + 8); X.closePath(); X.moveTo(crank[0], crank[1]); X.lineTo(head[0] - 2, head[1] + 10); X.lineTo(seat[0] + 4, seat[1] + 8); X.moveTo(head[0], head[1]); X.lineTo(B[0], B[1]) };
    X.lineWidth = 11; X.strokeStyle = INK; X.lineJoin = 'round'; fr(); X.stroke(); X.lineWidth = 6; X.strokeStyle = o.col || '#e8452e'; fr(); X.stroke();
    outl(4); X.fillStyle = '#1b1c22'; X.beginPath(); X.roundRect(seat[0] - 16, seat[1] - 4, 32, 9, 4); X.fill(); X.stroke();
    X.lineWidth = 7; X.strokeStyle = INK; X.beginPath(); X.moveTo(head[0], head[1]); X.lineTo(head[0] - 14, head[1] - 12); X.stroke();
    X.fillStyle = '#9fd8ff'; outl(3); X.beginPath(); X.roundRect(28, -64, 30, 22, 4); X.fill(); X.stroke();   // cestinha
    X.restore() } };
}
// pose de quem pedala (o boneco fica em 'at' da bicicleta): ph = fase do pedal
function rideQ(ph, o = {}) {
  const r = 18, cx = 16, cy = 76, la = [cx + Math.cos(ph) * r, cy + Math.sin(ph) * r], lb2 = [cx - Math.cos(ph) * r, cy - Math.sin(ph) * r];
  const seatH = 100 + 37;   // quadril na altura do selim (unidades do boneco)
  return { lf: ik(0, 0, la[0], la[1], 48, 47, 1), lb: ik(0, 0, lb2[0], lb2[1], 48, 47, 1), air: seatH - Math.max(la[1], lb2[1]), lean: o.lean ?? 18, f: TG(92, -44, -1), b: TG(86, -40, -1), _walk: 0, ...o.q };
}
// carrinho de supermercado visto de tras (lb_top: descendo a ladeira, longe da camera)
function CARTB(n, at, z, o = {}) {
  return { at, z, _prop: 1, front: o.front, draw: () => { const p = proj(n, at[0], at[1], z), s = S_(n, at[0], at[1]) * (o.k || 1);
    X.save(); X.translate(p[0], p[1]); if (o.rot) X.rotate(o.rot * D2R); X.scale(s, s);
    X.fillStyle = 'rgba(20,20,40,.3)'; X.beginPath(); X.ellipse(0, 0, 60, 10, 0, 0, 7); X.fill();
    const fr = () => { X.beginPath(); X.rect(-46, -150, 92, 84); for (let i = 1; i < 5; i++) { X.moveTo(-46 + i * 18.4, -150); X.lineTo(-46 + i * 18.4, -66) } X.moveTo(-46, -108); X.lineTo(46, -108);
      X.moveTo(-52, -172); X.lineTo(52, -172); X.moveTo(-46, -150); X.lineTo(-52, -172); X.moveTo(46, -150); X.lineTo(52, -172); X.moveTo(-40, -66); X.lineTo(-36, -18); X.moveTo(40, -66); X.lineTo(36, -18) };
    X.lineWidth = 11; X.strokeStyle = INK; fr(); X.stroke(); X.lineWidth = 5.5; X.strokeStyle = '#e8452e'; fr(); X.stroke();
    X.fillStyle = '#1b1c22'; outl(3); for (const x of [-36, 36]) { X.beginPath(); X.ellipse(x, -10, 8, 11, 0, 0, 7); X.fill(); X.stroke() }
    X.restore() } };
}
// carrinho de lado inclinado (lb_side, lb_truck): reusa o CART do supermercado com rotacao
function CARTR(n, at, z, o = {}) {
  const c0 = CART(n, at, o); return { ...c0, z, draw: () => { const p = proj(n, at[0], at[1], z), q = proj(n, at[0], at[1], 0);
    X.save(); X.translate(0, p[1] - q[1]); if (o.rot) { X.translate(p[0], q[1]); X.rotate(o.rot * D2R); X.translate(-p[0], -q[1]) } c0.draw(); X.restore() } };
}

// ---------------- melancias (banca da feira, fe_side / fe_wide): 2D, caem, rolam e estouram ----------------
// a banca: mesa em (303.8, 4.6), tampo z .87, comprida em y (2.4 m). tK = instante do esbarrao (relogio da narracao)
const MEL = Array.from({ length: 9 }, (_, i) => ({ y: 4.6 - .85 + (i % 5) * .42, row: i < 5 ? 0 : 1, vx: -.6 - hsh(i * 3.7) * 1.8, vy: (hsh(i * 5.1) - .5) * 1.6, bur: hsh(i * 7.3) > .55, sp: (hsh(i * 2.2) - .5) * 9 }));
function melonDraw(x, y, r, rot = 0, burst = 0) {
  X.save(); X.translate(x, y); X.rotate(rot); outl(Math.max(2, r * .09));
  if (burst > 0) {   // estourada: casca aberta, polpa vermelha, sementes e respingos
    const k = clamp(burst); X.fillStyle = '#3f9a3c'; for (const s of [-1, 1]) { X.save(); X.rotate(s * .5 * k); X.translate(s * r * .7 * k, r * .2 * k); X.beginPath(); X.arc(0, 0, r, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); X.closePath(); X.fill(); X.stroke(); X.fillStyle = '#ff5a6a'; X.beginPath(); X.arc(0, 0, r * .8, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); X.closePath(); X.fill(); X.fillStyle = '#3f9a3c'; X.restore() }
    X.fillStyle = '#ff5a6a'; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + .3, d = r * (1.2 + 1.6 * k) * (.7 + hsh(i) * .6); X.beginPath(); X.ellipse(Math.cos(a) * d, Math.sin(a) * d * .5 - r * .3 * k, r * .22 * (1 - k * .4), r * .14, a, 0, 7); X.fill() }
    X.fillStyle = INK; for (let i = 0; i < 7; i++) { const a = i * 1.3, d = r * (.9 + 1.2 * k); X.beginPath(); X.ellipse(Math.cos(a) * d, Math.sin(a) * d * .5 - r * .4 * k, r * .06, r * .1, a, 0, 7); X.fill() }
  } else {
    X.fillStyle = '#4fb04a'; X.beginPath(); X.ellipse(0, 0, r * 1.25, r, 0, 0, 7); X.fill(); X.save(); X.clip(); X.strokeStyle = '#2e7d32'; X.lineWidth = r * .18;
    for (let i = -2; i <= 2; i++) { X.beginPath(); X.ellipse(i * r * .45, 0, r * .25, r * 1.1, 0, 0, 7); X.stroke() } X.restore();
    outl(Math.max(2, r * .09)); X.beginPath(); X.ellipse(0, 0, r * 1.25, r, 0, 0, 7); X.stroke(); X.fillStyle = 'rgba(255,255,255,.35)'; X.beginPath(); X.ellipse(-r * .4, -r * .45, r * .35, r * .18, -.3, 0, 7); X.fill();
  }
  X.restore();
}
// estado de cada melancia no instante dt depois do esbarrao (mundo: x, y, z); kick = empurrao do Itham
function melonAt(m, dt) {
  const x0 = 303.8 - .1 + m.row * .25, z0 = .87 + .2 + m.row * .36; if (dt <= 0) return { x: x0, y: m.y, z: z0, rot: 0, b: 0 };
  const t = dt, g = 9.8, vz = 1.2 + m.row; let z = z0 + vz * t - g * t * t / 2, x = x0 + m.vx * t, y = m.y + m.vy * t;
  const tg = (vz + Math.sqrt(vz * vz + 2 * g * (z0 - .2))) / g;   // bate no chao
  let b = 0; if (t > tg) { const u = t - tg; if (m.bur) { b = clamp(u / .25) + .001; z = .2; x = x0 + m.vx * tg; y = m.y + m.vy * tg } else { z = .2 + Math.abs(Math.sin(u * 7)) * .3 * Math.exp(-u * 3); x = x0 + m.vx * tg + m.vx * .6 * u; y = m.y + m.vy * tg + m.vy * .5 * u } }
  return { x, y, z, rot: m.sp * t, b };
}
function melonsFX(n, T, tK, o = {}) {   // desenhar como ator (ordem por profundidade): devolve a lista de atores
  return MEL.map((m, i) => { const st = melonAt(m, T - tK); return { at: [st.x, st.y], z: 0, _prop: 1, draw: () => { const p = proj(n, st.x, st.y, st.z), r = .17 * pxm(n, st.x, st.y);
    if (st.z < .3 && !st.b) { const q = proj(n, st.x, st.y, 0); X.fillStyle = 'rgba(20,20,40,.25)'; X.beginPath(); X.ellipse(q[0], q[1], r * 1.2, r * .3, 0, 0, 7); X.fill() }
    melonDraw(p[0], p[1], r, st.rot, st.b) } } });
}

// ---------------- quadro branco do consultorio (cs_quadro / cs_wide): 3 passos que aparecem (k 0..3) ----------------
function boardSteps(n, k, t = 0) {
  const X2 = 20; onQuad(n, [X2 - 3.1, 4.925, 1.975], [X2 - 1.5, 4.925, 1.975], [X2 - 3.1, 4.925, 1.025], 800, 475, (g, w, h) => {
    g.save(); g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.fillStyle = '#2f6fe0'; g.font = '400 64px Anton'; g.textAlign = 'center'; g.fillText('O EXAME EM 3 PASSOS', w / 2, 62);
    const L = [['1', 'CONVERSA', '#2f6fe0'], ['2', 'EXAME', '#e8a12f'], ['3', 'PRONTO!', '#2fbf71']];
    L.forEach(([num, txt, col], i) => { const a = clamp(k - i); if (a <= 0) return; const y = 150 + i * 105; g.globalAlpha = a;
      g.fillStyle = col; g.beginPath(); g.arc(90, y, 38, 0, 7); g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); g.fillStyle = '#fff'; g.font = '400 52px Anton'; g.fillText(num, 90, y + 2);
      g.fillStyle = '#1b2a44'; g.textAlign = 'left'; g.font = '400 70px Anton'; g.fillText(txt, 150, y + 2); g.textAlign = 'center';
      if (i < 2) { g.strokeStyle = '#9aa3ad'; g.lineWidth = 5; g.beginPath(); g.moveTo(90, y + 44); g.lineTo(90, y + 62); g.stroke() }
      if (i == 2) { g.strokeStyle = '#2fbf71'; g.lineWidth = 12; g.beginPath(); g.moveTo(520, y - 6); g.lineTo(552, y + 26); g.lineTo(620, y - 40); g.stroke() } });
    g.restore() });
}

// ---------------- porta do consultorio (cl_porta / cl_espera): treme com os gritos ----------------
// recorta a porta (com a placa) do proprio cenario e redesenha deslocada; k 0..1 = forca
const DOORQ = { x: 3.2, y: 5.94, w: .64, z0: 0, z1: 2.3 };
function doorShake(n, k, t = CLK) {
  if (k <= .01) return; const im = PL[n].A; if (!im) return; const sx = im.width / 2400, sy = im.height / 1350;
  const a = proj(n, DOORQ.x - DOORQ.w, DOORQ.y, DOORQ.z1), b = proj(n, DOORQ.x + DOORQ.w, DOORQ.y, DOORQ.z0);
  const x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
  const jx = (noise1(t * 40, 11) * 9 + Math.sin(t * 61) * 4) * k * (w / 300), jy = noise1(t * 37, 12) * 4 * k * (w / 300), r = noise1(t * 30, 13) * .012 * k;
  X.save(); X.fillStyle = 'rgba(20,16,12,.55)'; X.fillRect(x0 + w * .08, y0 + h * .02, w * .84, h * .97);   // vao escuro atras da porta que pula
  X.translate(x0 + w / 2, y0 + h); X.rotate(r); X.translate(-(x0 + w / 2) + jx, -(y0 + h) + jy);
  X.drawImage(im, x0 * sx, y0 * sy, w * sx, h * sy, x0, y0, w, h); X.restore();
  // poeira caindo do batente
  X.save(); X.fillStyle = `rgba(230,226,215,${.8 * k})`; for (let i = 0; i < 10; i++) { const u = ((t * 1.5 + hsh(i * 3.3)) % 1), px = x0 + w * (.1 + .8 * hsh(i * 7.7)), py = y0 - 6 + u * h * .5; X.beginPath(); X.arc(px, py, (2 + hsh(i) * 3) * (w / 300), 0, 7); X.fill() } X.restore();
}
// quadro torto na parede do corredor (cartaz do Novembro Azul): ang em graus
function posterTilt(n, ang) {
  if (Math.abs(ang) < .2) return; const im = PL[n].A; if (!im) return; const sx = im.width / 2400, sy = im.height / 1350;
  const a = proj(n, 1.15 - .42, 5.95, 2.12), b = proj(n, 1.15 + .42, 5.95, .98), x0 = Math.min(a[0], b[0]), y0 = Math.min(a[1], b[1]), w = Math.abs(b[0] - a[0]), h = Math.abs(b[1] - a[1]);
  X.save(); X.fillStyle = '#bfe8dc'; X.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);   // parede atras (cor da parede da clinica)
  X.translate(x0 + w / 2, y0); X.rotate(ang * D2R); X.translate(-(x0 + w / 2), -y0); X.drawImage(im, x0 * sx, y0 * sy, w * sx, h * sy, x0, y0, w, h); X.restore();
}
// porta abrindo (cl_porta): folha de madeira girando para dentro, vao escuro, a luz do consultorio
function doorOpen(n, ang) {
  if (ang <= .5) return; const P = [[DOORQ.x - .47, 5.97, 0], [DOORQ.x + .47, 5.97, 0], [DOORQ.x + .47, 5.97, 2.1], [DOORQ.x - .47, 5.97, 2.1]].map(v => proj(n, ...v));
  X.save(); X.fillStyle = '#3c4a5a'; X.beginPath(); P.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill();
  const g = X.createLinearGradient(P[0][0], 0, P[1][0], 0); g.addColorStop(0, 'rgba(220,235,255,.25)'); g.addColorStop(1, 'rgba(220,235,255,.05)'); X.fillStyle = g; X.fill();
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), L = .94, hx = DOORQ.x - .47;   // dobradica a esquerda, abre para dentro (+y)
  const Q = [[hx, 5.97, 0], [hx + L * c, 5.97 + L * s, 0], [hx + L * c, 5.97 + L * s, 2.1], [hx, 5.97, 2.1]].map(v => proj(n, ...v));
  X.fillStyle = '#d9a46c'; outl(5); X.beginPath(); Q.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill(); X.stroke(); X.restore();
}

// ---------------- portas do bau (tk_in, tk_door, lb_truck) ----------------
// k = 0 fechadas .. 1 abertas (cada folha gira para fora); luz = clarao que entra
function truckDoors(n, k, glow = 0, o = {}) {
  const XT = o.x ?? 800, Y = o.y ?? -2.96, w = o.w ?? .87, z0 = o.z0 ?? 0, z1 = o.z1 ?? 2.25, out = o.out ?? -1;
  for (const s of [-1, 1]) { const hx = XT + s * w, ang = k * 100 * D2R, ex = hx - s * w * Math.cos(ang), ey = Y + out * w * Math.sin(ang);
    const Q = [[hx, Y, z0], [ex, ey, z0], [ex, ey, z1], [hx, Y, z1]].map(v => proj(n, ...v));
    X.save(); X.fillStyle = o.col || '#b98a5a'; outl(5); X.beginPath(); Q.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill(); X.stroke();
    X.strokeStyle = 'rgba(60,40,20,.35)'; X.lineWidth = 3; for (let i = 1; i < 4; i++) { const u = i / 4; X.beginPath(); X.moveTo(lerp(Q[0][0], Q[3][0], u), lerp(Q[0][1], Q[3][1], u)); X.lineTo(lerp(Q[1][0], Q[2][0], u), lerp(Q[1][1], Q[2][1], u)); X.stroke() }
    X.restore() }
  if (k < .05 && glow > 0) {   // fresta de luz entre as portas
    const a = proj(n, XT, Y, z0 + .05), b = proj(n, XT, Y, z1 - .05); X.save(); X.globalCompositeOperation = 'lighter'; X.strokeStyle = `rgba(255,240,200,${.8 * glow})`; X.lineWidth = 6; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); X.restore() }
}
function lightFlood(k, x = W / 2, y = H * .45) {   // clarao de luz quando a porta abre (tela)
  if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter';
  const g = X.createRadialGradient(x, y, 0, x, y, W * .7); g.addColorStop(0, `rgba(255,245,210,${.9 * k})`); g.addColorStop(.5, `rgba(255,235,190,${.35 * k})`); g.addColorStop(1, 'rgba(255,235,190,0)');
  X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
}

// ---------------- confete e serpentina (tela inteira ou num ponto) ----------------
const CONF = Array.from({ length: 70 }, (_, i) => ({ x: hsh(i * 1.3), vx: (hsh(i * 2.7) - .5), vy: hsh(i * 4.1), c: BAL_C[i % 5], r: hsh(i * 5.9) * 6.28, w: 8 + hsh(i * 6.6) * 10 }));
function confettiFX(lt, k = 1, cx = W / 2, cy = H * .45) {
  if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  for (const [i, p] of CONF.entries()) { const t = lt * (.8 + p.vy * .5); const x = cx + p.vx * W * 1.3 * (1 - Math.exp(-t * 2.5)) + Math.sin(t * 3 + i) * 30, y = cy - 420 * (1 - Math.exp(-t * 4)) * (.5 + p.vy) + t * t * 160 + (p.x - .5) * 80;
    if (y > H + 30) continue; X.save(); X.translate(x, y); X.rotate(p.r + t * 6); X.scale(1, Math.cos(t * 9 + i)); X.globalAlpha = k; X.fillStyle = p.c; X.fillRect(-p.w / 2, -p.w * .3, p.w, p.w * .6); X.restore() }
  X.restore();
}
// passarinho no parapeito (cl_espera / cl_porta: a janela da sala de espera), pia e pula
function birdAt(x, y, s, t, look = 1) {
  X.save(); X.translate(x, y - Math.abs(Math.sin(t * 4)) * (Math.sin(t * 1.3) > .6 ? 8 : 0) * s); X.scale(s * look, s); outl(3);
  X.fillStyle = '#ffb347'; X.beginPath(); X.ellipse(0, -14, 15, 12, 0, 0, 7); X.fill(); X.stroke();
  X.beginPath(); X.arc(10, -26, 8, 0, 7); X.fill(); X.stroke();
  X.fillStyle = '#e8732f'; X.beginPath(); X.moveTo(17, -27); X.lineTo(26, -24); X.lineTo(17, -21); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = INK; X.beginPath(); X.arc(12, -28, 1.8, 0, 7); X.fill();
  X.strokeStyle = INK; X.lineWidth = 2.5; X.beginPath(); X.moveTo(-2, -3); X.lineTo(-3, 3); X.moveTo(4, -3); X.lineTo(5, 3); X.stroke();
  X.restore();
}
// linhas de velocidade atras de quem corre (no cenario: pontos de tela) - so no fundo, nunca por cima do rosto
function dashLines(x, y, s, dir = 1, k = 1, t = CLK) {
  X.save(); X.strokeStyle = `rgba(255,255,255,${.75 * k})`; X.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const yy = y + (i - 2.5) * 22 * s, ph = ((t * 3 + hsh(i * 3.1)) % 1), L = (70 + hsh(i) * 90) * s; X.lineWidth = (5 - i % 3) * s;
    X.beginPath(); X.moveTo(x - dir * (40 + ph * 60) * s, yy); X.lineTo(x - dir * (40 + ph * 60) * s - dir * L, yy); X.stroke() }
  X.restore();
}

// ---------------- titulo do episodio e cartela final ----------------
const EP_TIT40 = ['40 ANOS', 'E UMA MISSÃO IMPOSSÍVEL:', 'SOBREVIVA AO EXAME!'];
function epTitle40(lt, a = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a;
  const sizes = [230, 84, 118], ys = [330, 520, 660], cols = ['#ffd23f', '#ffffff', '#5fd0ff'];
  EP_TIT40.forEach((t, i) => { const k = clamp((lt - i * .16) / .22); if (k <= 0) return; const sc = 1 + (1 - backOut(k)) * .9;
    X.save(); X.translate(W / 2 + (i == 0 ? Math.sin(lt * 30) * 6 * Math.exp(-lt * 3) : 0), ys[i]); X.rotate(i == 0 ? -.035 : i == 2 ? .015 : 0); X.scale(sc, sc); X.globalAlpha = a * Math.min(1, k * 2);
    X.font = `400 ${sizes[i]}px Anton`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
    X.lineWidth = sizes[i] * .2; X.strokeStyle = INK; X.strokeText(t, 0, 0); X.fillStyle = cols[i]; X.fillText(t, 0, 0); X.restore() });
  // chapeuzinho de festa em cima do "40"
  const k = clamp((lt - .1) / .25); if (k > 0) { X.save(); X.translate(W / 2 - 205, 150); X.rotate(-.4); X.scale(1.5 * backOut(k), 1.5 * backOut(k));
    X.fillStyle = '#ff5fa2'; outl(4); X.beginPath(); X.moveTo(-26, 2); X.lineTo(26, 2); X.lineTo(3, -84); X.closePath(); X.fill(); X.stroke(); X.fillStyle = '#ffd23f'; X.beginPath(); X.arc(3, -86, 9, 0, 7); X.fill(); X.stroke(); X.restore() }
  X.restore();
}
function fimCard40(lt, d) {
  const a = clamp(lt / .35); X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = `rgba(16,24,52,${.82 * a})`; X.fillRect(0, 0, W, H);
  const k1 = backOut(clamp((lt - .15) / .35)), k2 = backOut(clamp((lt - .55) / .35)), k3 = backOut(clamp((lt - 1.0) / .35));
  X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  if (k1 > 0) { X.save(); X.translate(W / 2, 300); X.rotate(-.03); X.scale(k1, k1); X.font = '400 150px Anton'; X.lineWidth = 30; X.strokeStyle = INK; X.strokeText('TEMPORADA 2', 0, 0); X.fillStyle = '#ffd23f'; X.fillText('TEMPORADA 2', 0, 0); X.restore() }
  if (k2 > 0) { X.save(); X.translate(W / 2, 520); X.scale(k2, k2); X.font = '400 96px Anton'; X.lineWidth = 20; X.strokeStyle = INK; X.strokeText('SOBREVIVENDO AO SOGRO', 0, 0); X.fillStyle = '#fff'; X.fillText('SOBREVIVENDO AO SOGRO', 0, 0);
    X.font = '400 96px Anton'; X.strokeText('NO CONSULTÓRIO', 0, 110); X.fillStyle = '#5fd0ff'; X.fillText('NO CONSULTÓRIO', 0, 110); X.restore() }
  if (k3 > 0) { X.save(); X.globalAlpha = clamp((lt - 1.0) / .3) * (.75 + .25 * Math.sin(lt * 5)); X.font = '700 46px Inter'; X.fillStyle = '#fff'; X.fillText('EM BREVE...', W / 2, 860); X.restore() }
  X.restore();
}

// bicicleta vista de frente/de tras (anda na direcao da camera): roda fina, guidao largo
function BIKEF(n, at, o = {}) {
  return { at: [at[0], at[1] + (o.back ?? .02)], z: 0, _prop: 1, draw: () => { const p = proj(n, at[0], at[1], 0), s = S_(n, at[0], at[1]) * (o.k || 1);
    X.save(); X.translate(p[0] + (o.tilt || 0) * 0, p[1]); X.rotate((o.tilt || 0) * D2R); X.scale(s, s);
    X.fillStyle = 'rgba(20,20,40,.25)'; X.beginPath(); X.ellipse(0, 0, 40, 9, 0, 0, 7); X.fill();
    X.lineWidth = 10; X.strokeStyle = INK; X.beginPath(); X.ellipse(0, -34, 7, 34, 0, 0, 7); X.stroke(); X.lineWidth = 4; X.strokeStyle = '#3a3d46'; X.stroke();
    X.lineWidth = 10; X.strokeStyle = INK; X.beginPath(); X.moveTo(0, -34); X.lineTo(0, -96); X.moveTo(-42, -104); X.quadraticCurveTo(0, -92, 42, -104); X.stroke();
    X.lineWidth = 5; X.strokeStyle = o.col || '#e8452e'; X.beginPath(); X.moveTo(0, -34); X.lineTo(0, -96); X.stroke(); X.strokeStyle = '#9aa1ab'; X.beginPath(); X.moveTo(-42, -104); X.quadraticCurveTo(0, -92, 42, -104); X.stroke();
    X.fillStyle = '#9fd8ff'; outl(3); X.beginPath(); X.roundRect(-18, -92, 36, 24, 4); X.fill(); X.stroke();
    X.fillStyle = '#fff6b0'; X.beginPath(); X.arc(0, -78, 6, 0, 7); X.fill(); X.stroke();
    X.restore() } };
}
// pose de quem pedala de frente (joelhos sobem alternados, maos no guidao)
function rideFQ(ph, o = {}) {
  const a = 70 + 14 * Math.sin(ph), b = 70 - 14 * Math.sin(ph);
  return { lf: ik(0, 0, 6, a, 48, 47, 1), lb: ik(0, 0, -6, b, 48, 47, 1), air: 104 - Math.max(a, b) + 8, f: TG(42, -10, -1), b: TG(-42, -10, 1), lean: 6, turn: 0, _walk: 0, ...o.q };
}

// porta numa parede lateral (normal em x) abrindo para dentro da sala (+x): cs_porta. hinge = y da dobradica, y1 = y do outro lado
function doorX(n, x, hinge, y1, ang, h = 2.1, col = '#d9a46c', hole = '#bfe8dc') {
  if (ang <= .5) return; const P_ = [[x, hinge, 0], [x, y1, 0], [x, y1, h], [x, hinge, h]].map(v => proj(n, ...v));
  X.save(); X.fillStyle = hole; X.beginPath(); P_.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill();
  const L = Math.abs(y1 - hinge), sg = Math.sign(y1 - hinge), c = Math.cos(ang * D2R), s = Math.sin(ang * D2R);
  const Q = [[x, hinge, 0], [x + L * s, hinge + sg * L * c, 0], [x + L * s, hinge + sg * L * c, h], [x, hinge, h]].map(v => proj(n, ...v));
  X.fillStyle = col; outl(5); X.beginPath(); Q.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill(); X.stroke(); X.restore();
}
// recorte do vao da porta do consultorio (para quem esta do lado de dentro): so a parte nao coberta pela folha
function doorClip(n, ang) {
  return () => { const c = Math.cos(ang * D2R), hx = DOORQ.x - .47, x1 = hx + .94 * c; const P_ = [[x1, 5.97, 0], [DOORQ.x + .47, 5.97, 0], [DOORQ.x + .47, 5.97, 2.1], [x1, 5.97, 2.1]].map(v => proj(n, ...v));
    P_.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath() };
}
