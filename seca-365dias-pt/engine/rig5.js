// ===================== PERSONAGENS DE "365 DIAS SEM CHUVA" =====================
// Mesmo traco do supermercado (cabeca redonda branca, membros brancos com contorno preto, rig4.js). Entra depois do rig4.js.
//   GABRIEL (24): o mesmo desenho do Itham (pedido do usuario: "use o personagem igual o do Itham") - moletom verde-agua,
//                 cabelo castanho bagunçado com franja.
//   DONA LUCIA (52): vestido rosa com florzinhas, coque escuro com fios grisalhos, brincos dourados.
//   SEU ZE (62): o vizinho - chapeu de palha com fita vermelha, camisa de botao azul-clara, barriga, costeletas e barba
//                rala brancas, bigode branco fino. (Outro personagem: nada do avental nem do bigodao do Seu Ze do mercado.)
//   ANTONIO (48): o agricultor de Lagoa Nova - chapeu de couro de vaqueiro (aba da frente dobrada para cima, estrela),
//                 camisa de manga comprida cor de terra, lenco vermelho no pescoco, bigode escuro.
//   Figurantes: comerciante (careca, oculos, avental azul), reporter (terno), moradores (mor1..mor8), criancas (kid1, kid2).
// Props de mao novos: papelao, balde, baldeCheio, galao, copo, caneca, foto, martelo, enxada, trouxa, radio, ventilador,
// colher, pano, bacia.

Object.assign(CHARS, {
  gabriel:  { ...CHARS.itham },
  lucia:    { shirt: '#e8738a', shirt2: '#c95a72', pants: '#e8738a', skin: '#f3e6d6', hair: 'lucia', h: 1.62, dress: 1, flowers: 1, earring: 1 },
  ze:       { shirt: '#86b7dc', shirt2: '#6b9cc2', pants: '#bba37a', skin: '#f0dcc4', hair: 'palha', h: 1.68, collar: 1, belly: 1, wstache: 1, wstubble: 1, pocket: 1 },
  antonio:  { shirt: '#b0683a', shirt2: '#93532a', pants: '#3e4f6e', skin: '#ecd2b4', hair: 'couro', h: 1.8, kerchief: 1, kerchiefCol: '#d8423a', stache2: 1, sleeves: 1 },
  comerciante: { shirt: '#f3f0e8', shirt2: '#dcd8ce', pants: '#4a4440', skin: '#f2e2cf', hair: 'arthur', h: 1.7, glasses: 1, stache: 1, apron: 1, apronCol: '#2f6fa8', apronTxt: '', belly: 1 },
  reporter: { shirt: '#2d3e66', shirt2: '#22304f', pants: '#22304f', skin: '#f4e8da', hair: 'short', h: 1.78, tie: 1 },
  morador:  { shirt: '#e3a33a', shirt2: '#c68a28', pants: '#3a4150', skin: '#eed8bf', hair: 'boné', h: 1.76 },
  mor1:     { shirt: '#5aa36a', shirt2: '#478a56', pants: '#3a3f4f', skin: '#f2e2cf', hair: 'short', h: 1.74 },
  mor2:     { shirt: '#d9604c', shirt2: '#bb4c3a', pants: '#d9604c', skin: '#f0dcc4', hair: 'bun', h: 1.62, dress: 1 },
  mor3:     { shirt: '#7b6bc2', shirt2: '#6455a6', pants: '#2f3a4a', skin: '#eacfb0', hair: 'palhaS', h: 1.72, stache2: 1 },
  mor4:     { shirt: '#f2d16b', shirt2: '#d6b650', pants: '#f2d16b', skin: '#f3e6d6', hair: 'emily', h: 1.64, dress: 1 },
  mor5:     { shirt: '#4c8fc4', shirt2: '#3b77a8', pants: '#5a4a3a', skin: '#ecd2b4', hair: 'arthur', h: 1.66, stache: 1, glasses: 1 },
  mor6:     { shirt: '#c97bb5', shirt2: '#ad629a', pants: '#c97bb5', skin: '#f0dcc4', hair: 'margaret', h: 1.58, dress: 1 },
  mor7:     { shirt: '#e98a3c', shirt2: '#cc722c', pants: '#34495e', skin: '#e6c9a8', hair: 'couroS', h: 1.78, stache2: 1 },
  mor8:     { shirt: '#9fc96b', shirt2: '#86ae55', pants: '#3a3f4f', skin: '#f2e2cf', hair: 'boné', h: 1.7 },
  kid1:     { shirt: '#ff7fbd', shirt2: '#e862a2', pants: '#ff7fbd', skin: '#f3e6d6', hair: 'lily', h: 1.05, kid: 1, dress: 1 },
  kid2:     { shirt: '#43a0f0', shirt2: '#2f86d2', pants: '#3a3f4f', skin: '#eacfb0', hair: 'curly', h: 1.15, kid: 1 },
});
Object.assign(HAIR_BACK3, { lucia: 'luciaBack', palha: 'palhaBack', palhaS: 'palhaBack', couro: 'couroBack', couroS: 'couroBack', 'boné': 'boneBack' });
Object.assign(EX, {
  laugh:  { br: [-6, -4], mo: 'grin', eye: 0, eyek: 'closedHappy' },     // gargalhada de olhos fechados
  hot:    { br: [-5, 2], mo: 'o', eye: .55 },                           // derretendo de calor
  moved:  { br: [-8, 3], mo: 'smile2', eye: .8 },                       // emocionado
  hope:   { br: [-6, -4], mo: 'smile2' },
});

// ---------------- chapeus e cabelos ----------------
const _drawHair5 = drawHair2;
drawHair2 = function (c, kind, hx, turn, back) {
  _drawHair5(c, kind, hx, turn, back);
  c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = 'round';
  // ---- Dona Lucia: cabelo escuro repartido, preso num coque atras; fios grisalhos ----
  if (kind == 'lucia' || kind == 'luciaBack') {
    const HC = '#3a2a22', x0 = kind == 'luciaBack' ? 0 : hx;
    if (kind == 'lucia' && back) { c.fillStyle = HC; c.beginPath(); c.arc(x0 - (Math.sign(turn) || 1) * 30, -278, 22, 0, 7); c.fill(); c.stroke(); return }
    if (kind == 'luciaBack') { c.fillStyle = HC; c.beginPath(); c.ellipse(0, -256, 52, 42, 0, Math.PI, 0); c.quadraticCurveTo(44, -226, 0, -230); c.quadraticCurveTo(-44, -226, -52, -256); c.fill(); c.stroke();
      c.beginPath(); c.arc(0, -276, 24, 0, 7); c.fill(); c.stroke(); c.strokeStyle = '#b9b4b0'; c.lineWidth = 2.6; c.beginPath(); c.arc(0, -276, 13, 3.6, 5.6); c.stroke(); return }
    c.fillStyle = HC; c.beginPath(); c.moveTo(x0 - 52, -232); c.quadraticCurveTo(x0 - 54, -292, x0 - 2, -292); c.quadraticCurveTo(x0 + 54, -292, x0 + 52, -232);
    c.quadraticCurveTo(x0 + 40, -268, x0 + 4, -272); c.lineTo(x0, -282); c.lineTo(x0 - 4, -272); c.quadraticCurveTo(x0 - 40, -268, x0 - 52, -232); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = '#c9c4c0'; c.lineWidth = 2.4; for (const [a, b] of [[-30, -278], [22, -280], [-14, -287]]) { c.beginPath(); c.moveTo(x0 + a, b); c.quadraticCurveTo(x0 + a * 1.25, b + 10, x0 + a * 1.5, b + 26); c.stroke() }
    return;
  }
  // ---- chapeu de palha (Seu Ze; palhaS = figurante): aba larga, copa com amassado, fita vermelha, trama ----
  if (kind == 'palha' || kind == 'palhaS' || kind == 'palhaBack') {
    const bk = kind == 'palhaBack', x0 = bk ? 0 : hx * .7, band = kind == 'palhaS' ? '#4a3a2c' : '#c8382f';
    if (back && !bk) {   // costeletas brancas por baixo do chapeu (atras da cabeca nao ha nada a desenhar)
      return;
    }
    if (!bk && kind == 'palha') { c.fillStyle = '#e9e6e0'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(hx + s * 46, -246, 9, 17, s * .25, 0, 7); c.fill(); c.stroke() } }
    const STRAW = '#e7c66d', STRAW2 = '#c9a24a';
    c.fillStyle = STRAW; c.beginPath(); c.ellipse(x0, -266, 88, 19, (turn || 0) * -.04, 0, 7); c.fill(); c.stroke();          // aba
    c.save(); c.beginPath(); c.ellipse(x0, -266, 88, 19, 0, 0, 7); c.clip(); c.strokeStyle = STRAW2; c.lineWidth = 2;
    for (let i = -4; i <= 4; i++) { c.beginPath(); c.ellipse(x0, -266, 88 - Math.abs(i) * 2, 19, 0, .1 + i * .02, 3); c.stroke() } c.restore();
    c.fillStyle = STRAW; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath();                                                 // copa
    c.moveTo(x0 - 50, -270); c.bezierCurveTo(x0 - 54, -318, x0 - 30, -330, x0 - 6, -322); c.quadraticCurveTo(x0 + 4, -316, x0 + 12, -324);
    c.bezierCurveTo(x0 + 34, -330, x0 + 54, -316, x0 + 50, -270); c.quadraticCurveTo(x0, -262, x0 - 50, -270); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.strokeStyle = STRAW2; c.lineWidth = 2.2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(x0 - 50, -282 - i * 8); c.lineTo(x0 + 50, -280 - i * 8); c.stroke() }
    c.fillStyle = band; c.fillRect(x0 - 56, -286, 112, 13); c.restore();
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(x0 - 51, -286); c.quadraticCurveTo(x0, -282, x0 + 51, -286); c.moveTo(x0 - 50, -273); c.quadraticCurveTo(x0, -268, x0 + 50, -273); c.stroke();
    return;
  }
  // ---- chapeu de couro de vaqueiro (Antonio; couroS = figurante): copa redonda, aba da frente dobrada para cima em meia-lua
  //      com costura e estrela ----
  if (kind == 'couro' || kind == 'couroS' || kind == 'couroBack') {
    if (back && kind != 'couroBack') return;
    const bk = kind == 'couroBack', x0 = bk ? 0 : hx * .6, L = '#8a5a2b', L2 = '#6e4520', ST = '#e2b77a';
    c.fillStyle = L2; c.beginPath(); c.ellipse(x0, -262, 80, 15, 0, 0, 7); c.fill(); c.stroke();                                 // aba
    c.fillStyle = L; c.beginPath(); c.moveTo(x0 - 48, -266); c.bezierCurveTo(x0 - 50, -322, x0 + 50, -322, x0 + 48, -266); c.closePath(); c.fill(); c.stroke();   // copa
    if (bk) { c.strokeStyle = ST; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x0 - 40, -276); c.quadraticCurveTo(x0, -270, x0 + 40, -276); c.stroke(); c.setLineDash([]); return }
    // meia-lua da frente
    c.fillStyle = L; c.strokeStyle = INK; c.lineWidth = 4; c.beginPath();
    c.moveTo(x0 - 74, -262); c.bezierCurveTo(x0 - 70, -330, x0 + 70, -330, x0 + 74, -262); c.quadraticCurveTo(x0, -250, x0 - 74, -262); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, -320, 0, -256); g.addColorStop(0, 'rgba(255,255,255,.14)'); g.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = g; c.fill(); c.stroke();
    c.strokeStyle = ST; c.lineWidth = 2.2; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(x0 - 62, -264); c.bezierCurveTo(x0 - 58, -318, x0 + 58, -318, x0 + 62, -264); c.stroke(); c.setLineDash([]);
    c.fillStyle = ST; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath();                                                       // estrela
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; c.lineTo(x0 + Math.cos(a) * r, -290 + Math.sin(a) * r) } c.closePath(); c.fill(); c.stroke();
    return;
  }
  // ---- bone (figurantes) ----
  if (kind == 'boné' || kind == 'boneBack') {
    if (back && kind == 'boné') return;
    const bk = kind == 'boneBack', x0 = bk ? 0 : hx * .6, f = Math.sign(turn || 1);
    c.fillStyle = '#d8423a'; c.beginPath(); c.moveTo(x0 - 50, -258); c.bezierCurveTo(x0 - 50, -310, x0 + 50, -310, x0 + 50, -258); c.closePath(); c.fill(); c.stroke();
    if (!bk) { c.beginPath(); c.moveTo(x0 + f * 20, -262); c.quadraticCurveTo(x0 + f * 70, -262, x0 + f * 84, -252); c.quadraticCurveTo(x0 + f * 50, -246, x0 + f * 10, -252); c.closePath(); c.fill(); c.stroke() }
    c.fillStyle = '#fff'; c.beginPath(); c.arc(x0, -300, 5, 0, 7); c.fill(); c.stroke(); return;
  }
};

// ---------------- roupas ----------------
const _torsoExtra5 = torsoExtra;
torsoExtra = function (c, ch, C, p, w, top, bodyH, turn, t) {
  // o avental do rig4 escreve "ZE": o comerciante usa outra cor e sem texto
  if (C.apron && C.apronCol) {
    const C2 = { ...C, apron: 0 }; _torsoExtra5(c, ch, C2, p, w, top, bodyH, turn, t);
    c.save(); c.fillStyle = C.apronCol; c.strokeStyle = INK; c.lineWidth = 3.5; const ax = turn * 8, aw = w * .78;
    c.beginPath(); c.moveTo(ax - aw * .62, top + 18); c.lineTo(ax + aw * .62, top + 18); c.lineTo(ax + aw, -bodyH * .22); c.lineTo(ax + aw * .98, 6); c.lineTo(ax - aw * .98, 6); c.lineTo(ax - aw, -bodyH * .22); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(ax - 14, -bodyH * .36, 28, 18, 3); c.stroke(); c.restore();
  } else if (C.kerchief && C.kerchiefCol) {   // lenco de outra cor (Antonio: vermelho)
    _torsoExtra5(c, ch, { ...C, kerchief: 0 }, p, w, top, bodyH, turn, t);
    c.save(); c.fillStyle = C.kerchiefCol; c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.moveTo(turn * 6 - 24, top + 2); c.quadraticCurveTo(turn * 6, top + 12, turn * 6 + 24, top + 2); c.lineTo(turn * 6 + 4, top + 30); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.75)'; for (const [a, b] of [[-10, 8], [8, 8], [0, 18]]) { c.beginPath(); c.arc(turn * 6 + a, top + b, 1.8, 0, 7); c.fill() } c.restore();
  } else _torsoExtra5(c, ch, C, p, w, top, bodyH, turn, t);
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  if (C.flowers) {   // florzinhas brancas e amarelas no vestido
    c.save(); c.beginPath(); c.rect(-w * 1.3, top, w * 2.6, bodyH + 10); c.clip();
    for (let i = 0; i < 14; i++) { const x = (hsh(i * 3.3) - .5) * w * 2.1 + turn * 6, y = top + 14 + hsh(i * 7.1) * (bodyH - 6); c.fillStyle = i % 3 ? '#fff4f0' : '#ffd166';
      for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; c.beginPath(); c.arc(x + Math.cos(a) * 3.4, y + Math.sin(a) * 3.4, 2.6, 0, 7); c.fill() } c.fillStyle = '#e0a020'; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill() }
    c.restore();
    c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(turn * 6 - 16, top + 4); c.quadraticCurveTo(turn * 6, top + 22, turn * 6 + 16, top + 4); c.stroke();   // decote
  }
  if (C.pocket) { c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.6; c.beginPath(); c.roundRect(turn * 8 - 24, top + 26, 16, 16, 2); c.stroke() }
  if (C.belly) { c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 3; c.beginPath(); c.arc(turn * 6, -bodyH * .34, w * .62, .35, 2.8); c.stroke() }
  if (C.sleeves) { c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 2.4; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-w * .85, top + 20 + i * 17); c.lineTo(w * .85, top + 20 + i * 17); c.stroke() }
    for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * w * .36 + turn * 6, top + 10); c.lineTo(i * w * .36 + turn * 6, -bodyH * .22); c.stroke() } }   // xadrez discreto
  if (C.tie) { c.fillStyle = '#c8382f'; c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(turn * 6 - 6, top + 6); c.lineTo(turn * 6 + 6, top + 6); c.lineTo(turn * 6 + 8, top + 50); c.lineTo(turn * 6, top + 60); c.lineTo(turn * 6 - 8, top + 50); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#fff'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 6, top + 4); c.lineTo(turn * 6 + s * 16, top); c.lineTo(turn * 6 + s * 10, top + 14); c.closePath(); c.fill(); c.stroke() } }
  c.restore();
};
const _faceExtra5 = faceExtra;
faceExtra = function (c, ch, C, p, hx, ey, eyeD, t) {
  _faceExtra5(c, ch, C, p, hx, ey, eyeD, t);
  if (C.wstubble) { c.fillStyle = 'rgba(150,150,155,.5)'; for (let i = 0; i < 52; i++) { const a = -.1 + hsh(i * 1.7) * 3.3, r = 30 + hsh(i * 3.1) * 18; const x = hx + Math.cos(a) * r * .95, y = -222 + Math.sin(a) * r * .8 + 10; if (y < -220) continue; c.beginPath(); c.arc(x, y, 1.4, 0, 7); c.fill() } }
  if (C.wstache) {   // bigode branco fino, pontas caidas
    const mx = hx * 1.05, my = -209; c.fillStyle = '#f2f0ec'; c.strokeStyle = INK; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(mx - 22, my + 6); c.quadraticCurveTo(mx - 16, my - 9, mx, my - 6); c.quadraticCurveTo(mx + 16, my - 9, mx + 22, my + 6); c.quadraticCurveTo(mx + 12, my - 1, mx, my); c.quadraticCurveTo(mx - 12, my - 1, mx - 22, my + 6); c.closePath(); c.fill(); c.stroke();
  }
  if (C.earring && !p.back) { c.fillStyle = '#f2c14e'; c.strokeStyle = INK; c.lineWidth = 2; const s = (p.turn || 0) >= 0 ? -1 : 1; c.beginPath(); c.arc(hx * .4 + s * 49, -214, 4.2, 0, 7); c.fill(); c.stroke() }
};

// ---------------- objetos de mao ----------------
const _drawProp5 = drawProp2;
drawProp2 = function (c, kind, t, side) {
  if (_drawProp5(c, kind, t, side)) return true;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.lineCap = 'round';
  if (kind == 'papelao') {   // pedaco de papelao usado de leque (abana: o motor gira a mao)
    c.save(); c.rotate(-.3 + Math.sin(t * 14) * .35); c.fillStyle = '#c9965a'; c.beginPath(); c.roundRect(-8, -62, 52, 60, 3); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(90,60,30,.55)'; c.lineWidth = 2; for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(-6 + i * 8.5, -60); c.lineTo(-6 + i * 8.5, -4); c.stroke() } c.restore(); return true }
  if (kind == 'balde' || kind == 'baldeCheio' || kind == 'baldeAzul' || kind == 'baldeAzulCheio') {   // balde pendurado pela alca (mao em 0,0)
    const col = kind.startsWith('baldeAzul') ? '#3d8fd6' : '#e8a13a', cheio = kind.endsWith('Cheio');
    c.save(); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.moveTo(-24, 34); c.quadraticCurveTo(0, -6, 24, 34); c.stroke();
    c.fillStyle = col; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-28, 30); c.lineTo(28, 30); c.lineTo(22, 84); c.quadraticCurveTo(0, 90, -22, 84); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(0, 30, 28, 7, 0, 0, 7); c.fillStyle = cheio ? '#7cc4f0' : '#6b4a2a'; c.fill(); c.stroke();
    if (cheio) { c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.ellipse(-8, 29, 8, 2, 0, 0, 7); c.fill() }
    c.restore(); return true }
  if (kind == 'galao' || kind == 'galaoCheio') {   // galao de 20 L (azul translucido) pela alca de cima
    c.save(); c.fillStyle = kind == 'galao' ? '#9cc9e8' : '#5aa7dc'; c.beginPath(); c.roundRect(-26, 4, 52, 70, 8); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(-12, -6, 24, 14, 4); c.fill(); c.stroke(); c.fillStyle = '#f2f2f2'; c.beginPath(); c.roundRect(-8, -16, 16, 10, 2); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-18, 12, 6, 52); c.restore(); return true }
  if (kind == 'copo') { c.save(); c.fillStyle = 'rgba(200,230,250,.85)'; c.beginPath(); c.moveTo(-9, -26); c.lineTo(9, -26); c.lineTo(7, 4); c.lineTo(-7, 4); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7cc4f0'; c.fillRect(-7, -14, 14, 16); c.restore(); return true }
  if (kind == 'caneca' || kind == 'canecaCafe') { c.save(); c.fillStyle = '#e8e2d4'; c.beginPath(); c.roundRect(-12, -26, 24, 28, 4); c.fill(); c.stroke(); c.beginPath(); c.arc(14, -12, 7, -1.4, 1.4); c.stroke();
    if (kind == 'canecaCafe') { c.fillStyle = '#4a2c1a'; c.beginPath(); c.ellipse(0, -25, 10, 3, 0, 0, 7); c.fill(); for (let i = 0; i < 2; i++) { const u = (t * .6 + i * .5) % 1; c.globalAlpha = (1 - u) * .6; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(-3 + i * 6, -30 - u * 30); c.quadraticCurveTo(4 + i * 6, -40 - u * 30, -2 + i * 6, -50 - u * 30); c.stroke() } c.globalAlpha = 1 }
    c.restore(); return true }
  if (kind == 'foto') {   // fotografia antiga (a familia com o pai, num dia de chuva)
    c.save(); c.rotate(-.12); c.fillStyle = '#f4ecd8'; c.beginPath(); c.roundRect(-30, -58, 60, 48, 2); c.fill(); c.stroke(); fotoFamilia(c, -25, -53, 50, 36); c.restore(); return true }
  if (kind == 'martelo') { c.save(); c.rotate(side > 0 ? -.5 : .5); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 26); c.lineTo(0, -40); c.stroke(); c.strokeStyle = '#b07a44'; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#8b9097'; c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.roundRect(-20, -52, 40, 15, 3); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'enxada') { c.save(); c.rotate(side > 0 ? -.25 : .25); c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 110); c.lineTo(0, -120); c.stroke(); c.strokeStyle = '#b07a44'; c.lineWidth = 5; c.stroke();
    c.fillStyle = '#8b9097'; c.lineWidth = 3; c.strokeStyle = INK; c.beginPath(); c.moveTo(-4, 100); c.lineTo(34, 104); c.lineTo(36, 132); c.lineTo(-2, 124); c.closePath(); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'trouxa') {   // trouxa de pano amarrada (roupas) pendurada
    c.save(); c.fillStyle = '#d65a4a'; c.beginPath(); c.ellipse(0, 40, 34, 30, 0, 0, 7); c.fill(); c.stroke(); c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(-20 + (i % 3) * 20, 24 + Math.floor(i / 3) * 16, 2.6, 0, 7); c.fill() }
    c.fillStyle = '#d65a4a'; c.beginPath(); c.moveTo(-8, 12); c.lineTo(-18, -4); c.lineTo(0, 6); c.lineTo(18, -4); c.lineTo(8, 12); c.closePath(); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'radio') { c.save(); c.fillStyle = '#7b4a2a'; c.beginPath(); c.roundRect(-34, -40, 68, 40, 6); c.fill(); c.stroke(); c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(-14, -20, 12, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#f2c14e'; c.beginPath(); c.roundRect(4, -30, 24, 10, 2); c.fill(); c.stroke(); c.beginPath(); c.moveTo(24, -40); c.lineTo(40, -70); c.stroke(); c.restore(); return true }
  if (kind == 'ventilador') {   // ventilador velho desmontado no colo
    c.save(); c.fillStyle = '#5b9bd5'; c.beginPath(); c.arc(0, -40, 34, 0, 7); c.fill(); c.stroke(); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; c.beginPath(); c.moveTo(0, -40); c.lineTo(Math.cos(a) * 32, -40 + Math.sin(a) * 32); c.stroke() }
    c.fillStyle = '#e8e2d4'; c.strokeStyle = INK; c.lineWidth = 3; for (let i = 0; i < 3; i++) { const a = i / 3 * 6.283 + .3; c.beginPath(); c.ellipse(Math.cos(a) * 16, -40 + Math.sin(a) * 16, 13, 7, a, 0, 7); c.fill(); c.stroke() }
    c.fillStyle = '#3d4a5a'; c.beginPath(); c.arc(0, -40, 7, 0, 7); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'chave') { c.save(); c.rotate(-.6); c.fillStyle = '#9aa1a9'; c.beginPath(); c.roundRect(-4, -40, 8, 44, 2); c.fill(); c.stroke(); c.beginPath(); c.arc(0, -44, 9, 0, 7); c.fill(); c.stroke(); c.restore(); return true }   // chave de fenda
  if (kind == 'colher') { c.save(); c.rotate(-.4); c.strokeStyle = INK; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 10); c.lineTo(0, -46); c.stroke(); c.strokeStyle = '#b07a44'; c.lineWidth = 3; c.stroke(); c.fillStyle = '#b07a44'; c.strokeStyle = INK; c.beginPath(); c.ellipse(0, -52, 8, 12, 0, 0, 7); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'pano') { c.save(); c.fillStyle = '#f4f2ee'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(16, -4); c.lineTo(20, 38); c.lineTo(-10, 42); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#e57373'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(-12, 12); c.lineTo(18, 8); c.moveTo(-11, 22); c.lineTo(19, 18); c.stroke(); c.restore(); return true }
  if (kind == 'bacia') { c.save(); c.translate(30, -10); c.fillStyle = '#4fae8a'; c.beginPath(); c.moveTo(-50, 0); c.lineTo(50, 0); c.lineTo(36, 26); c.lineTo(-36, 26); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7cc4f0'; c.beginPath(); c.ellipse(0, 0, 50, 8, 0, 0, 7); c.fill(); c.stroke(); c.restore(); return true }
  if (kind == 'bolsa') { c.save(); c.fillStyle = '#7a5230'; c.beginPath(); c.roundRect(-26, 26, 52, 46, 8); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-14, 28); c.quadraticCurveTo(0, -4, 14, 28); c.stroke(); c.restore(); return true }
  return false;
};

// fotografia da familia: pai, mae e Gabriel menino, sorrindo debaixo de um guarda-chuva amarelo num dia de chuva
function fotoFamilia(g, x, y, w, h) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sk = g.createLinearGradient(0, y, 0, y + h); sk.addColorStop(0, '#8a9aa8'); sk.addColorStop(1, '#b9c3c4'); g.fillStyle = sk; g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = w / 120; for (let i = 0; i < 18; i++) { const a = x + hsh(i * 1.3) * w, b = y + hsh(i * 2.9) * h; g.beginPath(); g.moveTo(a, b); g.lineTo(a - w * .02, b + h * .12); g.stroke() }   // chuva
  g.fillStyle = '#f2c14e'; g.strokeStyle = '#2a2220'; g.lineWidth = w / 70; g.beginPath(); g.moveTo(x + w * .14, y + h * .44); g.quadraticCurveTo(x + w * .5, y + h * .02, x + w * .86, y + h * .44); g.closePath(); g.fill(); g.stroke();
  const pp = (cx, hr, col) => { g.fillStyle = '#f6efe2'; g.beginPath(); g.arc(cx, y + h * .58, hr, 0, 7); g.fill(); g.stroke(); g.fillStyle = col; g.beginPath(); g.ellipse(cx, y + h * .58 + hr * 2.6, hr * 1.1, hr * 1.5, 0, 0, 7); g.fill(); g.stroke();
    g.strokeStyle = '#2a2220'; g.beginPath(); g.arc(cx, y + h * .6, hr * .45, .3, 2.8); g.stroke() };
  pp(x + w * .3, w * .075, '#4c7fb5'); pp(x + w * .7, w * .07, '#e8738a'); pp(x + w * .5, w * .055, '#2fa596');
  g.fillStyle = 'rgba(120,90,40,.18)'; g.fillRect(x, y, w, h); g.restore();
}
