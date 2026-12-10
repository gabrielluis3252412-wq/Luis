// ===================== PERSONAGENS DO EPISODIO 2 =====================
// Daniel (sobrevivente cansado, jaqueta suja, barba por fazer, mochila sempre nas costas), homens de uniforme (bone,
// sem mascara; radio no ombro, pasta), sobreviventes do flashback, mascara pendurada no pescoco do Ethan e a CRIATURA
// (quatro membros, corpo alongado, pescoco longo, inclina a cabeca).

function drawHair2(c, kind, hx, turn, back) {
  c.strokeStyle = INK; c.lineWidth = 4;
  if (kind == 'daniel' && !back) {   // cabelo escuro bagunçado, mechas para todos os lados
    c.fillStyle = '#2c2119'; c.beginPath(); c.moveTo(hx - 48, -246);
    const pk = [[-46, -282], [-34, -278], [-26, -304], [-12, -292], [0, -310], [12, -294], [24, -306], [32, -286], [44, -290], [50, -258]];
    for (const [x, y] of pk) c.lineTo(hx + x, y);
    c.quadraticCurveTo(hx + 30, -270, hx + 12, -274); c.quadraticCurveTo(hx - 6, -266, hx - 22, -274); c.quadraticCurveTo(hx - 36, -262, hx - 48, -246); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.4; for (const [a, b] of [[-20, -290], [6, -296], [26, -288]]) { c.beginPath(); c.moveTo(hx + a, b); c.lineTo(hx + a + 6, b + 14); c.stroke() }
  }
  if (kind == 'danielBack') { c.fillStyle = '#2c2119'; c.beginPath(); c.moveTo(-52, -248); for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI; c.lineTo(Math.cos(a) * (54 + (i % 2) * 9), -250 + Math.sin(a) * (40 + (i % 2) * 10)) } c.quadraticCurveTo(30, -222, 0, -226); c.quadraticCurveTo(-30, -222, -52, -248); c.fill(); c.stroke() }
  if (kind == 'short' && !back) { c.fillStyle = '#4a3322'; c.beginPath(); c.moveTo(hx - 46, -250); c.quadraticCurveTo(hx - 44, -294, hx, -294); c.quadraticCurveTo(hx + 46, -294, hx + 47, -252); c.quadraticCurveTo(hx + 24, -272, hx, -270); c.quadraticCurveTo(hx - 24, -272, hx - 46, -250); c.fill(); c.stroke() }
  if (kind == 'shortBack') { c.fillStyle = '#4a3322'; c.beginPath(); c.ellipse(0, -252, 50, 36, 0, Math.PI, 0); c.quadraticCurveTo(40, -226, 0, -228); c.quadraticCurveTo(-40, -226, -50, -252); c.fill(); c.stroke() }
  if ((kind == 'cap' || kind == 'capBack') && (!back || kind == 'capBack')) {   // bone escuro do uniforme
    const bk = kind == 'capBack', x0 = bk ? 0 : hx * .55, dir = bk ? 0 : Math.sign(turn || 1) * Math.max(.25, Math.abs(turn));
    c.fillStyle = '#5a4a3a'; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(x0 + s * 45, -250, 8, 13, s * .2, 0, 7); c.fill() }   // cabelo curto nas laterais
    c.fillStyle = '#1f2632'; c.beginPath(); c.moveTo(x0 - 52, -258); c.bezierCurveTo(x0 - 52, -306, x0 + 52, -306, x0 + 52, -258); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#28303e'; c.beginPath(); c.rect(x0 - 52, -266, 104, 9); c.fill(); c.stroke();
    if (!bk) { c.fillStyle = '#171c26'; c.beginPath(); c.ellipse(x0 + dir * 40, -257, 30 + 18 * Math.abs(dir), 7, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#b9b3a2'; c.beginPath(); c.roundRect(x0 + dir * 14 - 8, -290, 16, 14, 3); c.fill() }   // emblema
  }
}

// detalhes do tronco: jaqueta (gola, ziper, bolsos), uniforme (cinto, emblema, radio no ombro), sujeira, mascara no pescoco
function torsoExtra(c, ch, C, p, w, top, bodyH, turn, t) {
  c.save(); c.lineCap = 'round';
  if (C.jacket) {
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = 3; c.beginPath(); c.moveTo(turn * 10, top + 6); c.lineTo(turn * 10 + 2, -bodyH * .2); c.stroke();   // ziper
    c.fillStyle = C.shirt2; c.strokeStyle = INK; c.lineWidth = 3;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(turn * 10, top + 4); c.lineTo(turn * 10 + s * 24, top - 2); c.lineTo(turn * 10 + s * 14, top + 18); c.closePath(); c.fill(); c.stroke() }   // gola
    c.strokeStyle = 'rgba(0,0,0,.3)'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(turn * 10 + s * 22 - 10, top + 50, 20, 16, 3); c.stroke() }   // bolsos
  }
  if (C.uniform) {
    c.fillStyle = '#14171d'; c.fillRect(-w - 4, -bodyH * .2 - 4, 2 * w + 8, 10); c.fillStyle = '#9a927e'; c.fillRect(turn * 8 - 6, -bodyH * .2 - 3, 12, 8);   // cinto e fivela
    c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.roundRect(turn * 8 + s * 18 - 10, top + 24, 20, 18, 3); c.stroke() }   // bolsos do peito
    c.fillStyle = '#c9c3b0'; c.beginPath(); c.roundRect(turn * 8 + 8, top + 18, 22, 6, 2); c.fill();   // plaqueta de nome
    c.fillStyle = '#5e6676'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.arc(w * .75 + turn * 4, top + 14, 8, 0, 7); c.fill(); c.stroke();   // emblema no ombro
    if (C.police) { const bx = turn * 8 - 18, by = top + 34; c.fillStyle = '#e2b94c'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath();   // distintivo dourado (policial da abertura)
      c.moveTo(bx, by - 12); c.lineTo(bx + 10, by - 7); c.lineTo(bx + 8, by + 5); c.lineTo(bx, by + 12); c.lineTo(bx - 8, by + 5); c.lineTo(bx - 10, by - 7); c.closePath(); c.fill(); c.stroke() }
    if (C.radio) {   // radio no ombro com antena e luz
      const rx = -w * .45 + turn * 6, ry = top + 6; c.fillStyle = '#121418'; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.roundRect(rx - 8, ry - 4, 16, 24, 3); c.fill(); c.stroke();
      c.strokeStyle = '#121418'; c.lineWidth = 3; c.beginPath(); c.moveTo(rx + 4, ry - 4); c.lineTo(rx + 5, ry - 20); c.stroke();
      const on = p.radioOn ? (Math.sin(t * 22) > 0 ? 1 : .35) : .25; c.fillStyle = p.radioOn ? `rgba(90,255,120,${on})` : 'rgba(90,160,110,.5)'; c.beginPath(); c.arc(rx, ry + 2, 2.6, 0, 7); c.fill();
      c.strokeStyle = '#121418'; c.lineWidth = 2; c.beginPath(); c.moveTo(rx, ry + 20); c.quadraticCurveTo(rx + 10, ry + 40, rx + 4, ry + 56); c.stroke();
    }
  }
  if (C.dirt) {   // manchas de sujeira (fixas no corpo)
    c.fillStyle = 'rgba(70,50,30,.28)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-w * .7 + hsh(i * 3.3 + 1) * w * 1.4, top + 12 + hsh(i * 5.1) * bodyH * .65, 5 + hsh(i + 7) * 9, 3 + hsh(i + 2) * 5, i, 0, 7); c.fill() }
  }
  if (p.maskNeck > 0) {   // respirador pendurado no pescoco (boca livre para falar)
    const x = turn * 10, y = top + 14; c.globalAlpha = Math.min(1, p.maskNeck * 2);
    c.strokeStyle = '#26272b'; c.lineWidth = 4; c.beginPath(); c.moveTo(x - 26, y - 4); c.quadraticCurveTo(x - 30, y - 22, x - 18, y - 30); c.moveTo(x + 26, y - 4); c.quadraticCurveTo(x + 30, y - 22, x + 18, y - 30); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3; c.fillStyle = '#4b4f57'; c.beginPath(); c.moveTo(x - 24, y - 6); c.quadraticCurveTo(x, y - 14, x + 24, y - 6); c.quadraticCurveTo(x + 20, y + 16, x, y + 17); c.quadraticCurveTo(x - 20, y + 16, x - 24, y - 6); c.fill(); c.stroke();
    for (const s of [-1, 1]) { c.fillStyle = '#c7a43a'; c.beginPath(); c.ellipse(x + s * 22, y + 4, 8, 10, s * .25, 0, 7); c.fill(); c.stroke() }
  }
  c.restore();
}

// rosto: barba por fazer, olheiras, sujeira na bochecha, bigode curto
function faceExtra(c, ch, C, p, hx, ey, eyeD, t) {
  if (p.inf > .7) return;
  c.save();
  if (C.stubble) { c.fillStyle = 'rgba(40,30,25,.42)'; for (let i = 0; i < 46; i++) { const a = -.15 + hsh(i * 1.7) * 3.4, r = 30 + hsh(i * 3.1) * 18; const x = hx + Math.cos(a) * r * .95, y = -222 + Math.sin(a) * r * .8 + 10; if (y < -222) continue; c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill() } }
  if (C.bags) { c.strokeStyle = 'rgba(90,70,90,.45)'; c.lineWidth = 2.4; for (const s of [-1, 1]) { c.beginPath(); c.arc(hx + s * eyeD, ey + 6, 9, .2 * Math.PI, .8 * Math.PI); c.stroke() } }
  if (C.dirt) { c.fillStyle = 'rgba(80,60,40,.25)'; c.beginPath(); c.ellipse(hx - 30, -222, 9, 6, .4, 0, 7); c.fill(); c.beginPath(); c.ellipse(hx + 22, -262, 7, 4, -.3, 0, 7); c.fill() }
  if (C.stache2) { c.fillStyle = '#4a3a2c'; c.strokeStyle = INK; c.lineWidth = 2.5; const mx = hx * 1.05, my = -208; c.beginPath(); c.moveTo(mx - 17, my - 5); c.quadraticCurveTo(mx, my - 14, mx + 17, my - 5); c.quadraticCurveTo(mx, my - 8, mx - 17, my - 5); c.fill(); c.stroke() }
  c.restore();
}

// objetos de mao novos; devolve true se desenhou
function drawProp2(c, kind, t, side) {
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round';
  if (kind == 'folder') { c.save(); c.rotate(side > 0 ? -.15 : .15); c.fillStyle = '#1e2b44'; c.beginPath(); c.roundRect(-26, -30, 52, 64, 4); c.fill(); c.stroke(); c.fillStyle = '#e8e2cf'; c.fillRect(-20, -36, 38, 8); c.restore(); return true }
  if (kind == 'notebook' || kind == 'notebookOpen') { c.save(); c.rotate(side > 0 ? -.3 : .3);
    if (kind == 'notebookOpen') { c.fillStyle = '#efe7d2'; c.beginPath(); c.roundRect(-40, -30, 80, 50, 3); c.fill(); c.stroke(); c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 20); c.stroke(); c.strokeStyle = 'rgba(30,40,110,.5)'; c.lineWidth = 2; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 6, -20 + i * 10); c.lineTo(s * 32, -20 + i * 10); c.stroke() } }
    else { c.fillStyle = '#5a2a22'; c.beginPath(); c.roundRect(-20, -30, 40, 54, 4); c.fill(); c.stroke(); c.strokeStyle = '#2a120e'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, -30); c.lineTo(12, 24); c.stroke() }
    c.restore(); return true }
  if (kind == 'walkie') { c.save(); c.rotate(-.2); c.fillStyle = '#16181c'; c.beginPath(); c.roundRect(-9, -34, 18, 38, 3); c.fill(); c.stroke(); c.strokeStyle = '#16181c'; c.lineWidth = 4; c.beginPath(); c.moveTo(4, -34); c.lineTo(4, -54); c.stroke(); c.restore(); return true }
  if (kind == 'bottles') { for (const dx of [-9, 9]) { c.save(); c.translate(dx, 0); drawProp(c, 'bottle', t, side); c.restore() } return true }
  return false;
}

// a criatura do GWT fica em engine/creature.js
