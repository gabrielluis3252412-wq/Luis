// Objetos de cena e itens segurados pelos personagens
const E = require('./engine');
const { clamp, lerp, ell, circ, rr, lingrad, radgrad, rgba, shade, hash, starPath, heartPath } = E;

function label(ctx, txt, x, y, size, color = '#fff', font = 'MontBlack') {
  ctx.font = `${size}px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = color; ctx.fillText(txt, x, y);
}

// ---------- itens pequenos (coordenadas locais, origem no centro) ----------
const ITEMS = {
  sardine(ctx) {
    ctx.fillStyle = lingrad(ctx, -70, -40, 70, 40, [[0, '#e8eef4'], [1, '#8a98a8']]); rr(ctx, -80, -44, 160, 88, 30); ctx.fill();
    ctx.fillStyle = '#2f6fb8'; rr(ctx, -70, -30, 140, 60, 22); ctx.fill();
    ctx.fillStyle = '#c9d6e3'; ell(ctx, -10, 0, 44, 16); ctx.fill(); ctx.beginPath(); ctx.moveTo(30, 0); ctx.lineTo(52, -16); ctx.lineTo(52, 16); ctx.fill();
    ctx.fillStyle = '#9aa7b5'; circ(ctx, 60, -30, 14); ctx.fill();
  },
  water(ctx) {
    ctx.fillStyle = 'rgba(170,215,255,0.75)'; rr(ctx, -34, -110, 68, 200, 24); ctx.fill();
    ctx.fillStyle = '#2b7bd6'; rr(ctx, -20, -146, 40, 40, 8); ctx.fill();
    ctx.fillStyle = '#3aa0ff'; rr(ctx, -34, -40, 68, 50, 4); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; rr(ctx, -20, -96, 12, 160, 6); ctx.fill();
  },
  choco(ctx) {
    ctx.fillStyle = '#6b3b1f'; rr(ctx, -40, -80, 80, 160, 10); ctx.fill();
    ctx.fillStyle = '#c8202f'; rr(ctx, -42, -20, 84, 100, 8); ctx.fill();
    ctx.strokeStyle = '#4a2612'; ctx.lineWidth = 5; for (let y = -70; y < -20; y += 24) { ctx.beginPath(); ctx.moveTo(-36, y); ctx.lineTo(36, y); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, -80); ctx.lineTo(0, -20); ctx.stroke();
    label(ctx, 'CHOCO', 0, 30, 22, '#ffe7a3');
  },
  chocoBox(ctx) {
    ctx.fillStyle = lingrad(ctx, 0, -90, 0, 90, [[0, '#d63048'], [1, '#8a1626']]); rr(ctx, -130, -90, 260, 180, 16); ctx.fill();
    ctx.fillStyle = '#ffd34d'; rr(ctx, -130, -14, 260, 28, 4); ctx.fill(); rr(ctx, -14, -90, 28, 180, 4); ctx.fill();
    heartPath(ctx, 0, 0, 40); ctx.fillStyle = '#ffd34d'; ctx.fill();
    label(ctx, 'CHOCOLATE', 0, 62, 26, '#fff');
  },
  radio(ctx, t) {
    ctx.fillStyle = lingrad(ctx, 0, -90, 0, 90, [[0, '#f25a4c'], [1, '#c93732']]); rr(ctx, -140, -90, 280, 180, 24); ctx.fill();
    ctx.strokeStyle = '#a7b2bf'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(90, -90); ctx.lineTo(150, -230); ctx.stroke();
    ctx.fillStyle = '#1b2027'; rr(ctx, -120, -64, 140, 128, 16); ctx.fill();
    ctx.fillStyle = '#39414c'; for (let y = -50; y < 60; y += 18) for (let x = -108; x < 10; x += 18) { circ(ctx, x, y, 5); ctx.fill(); }
    ctx.fillStyle = '#e8c34a'; circ(ctx, 80, -20, 30); ctx.fill(); ctx.fillStyle = '#c9c9c9'; circ(ctx, 80, 50, 22); ctx.fill();
    ctx.fillStyle = (Math.floor((t || 0) * 3) % 2) ? '#ff3b3b' : '#5a1a1a'; circ(ctx, 40, -66, 10); ctx.fill();
  },
  mug(ctx, t) {
    ctx.fillStyle = '#e9e1d6'; rr(ctx, -50, -60, 100, 120, 18); ctx.fill();
    ctx.strokeStyle = '#e9e1d6'; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(56, 0, 30, -1.3, 1.3); ctx.stroke();
    ctx.fillStyle = '#6b3b1f'; ell(ctx, 0, -56, 44, 12); ctx.fill();
    ctx.fillStyle = '#d63048'; heartPath(ctx, 0, 10, 22); ctx.fill();
    for (let i = 0; i < 3; i++) { const k = ((t || 0) * 0.7 + i / 3) % 1; ctx.strokeStyle = rgba('#ffffff', 0.5 * (1 - k)); ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-20 + i * 20, -80 - k * 80); ctx.quadraticCurveTo(-4 + i * 20, -110 - k * 80, -20 + i * 20, -140 - k * 80); ctx.stroke(); }
  },
  popcorn(ctx) {
    ctx.fillStyle = '#fff6dc'; for (let i = 0; i < 14; i++) { circ(ctx, -70 + (i * 37) % 140, -90 - (i % 3) * 26, 30); ctx.fill(); }
    ctx.fillStyle = '#e03a3a'; ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(90, -90); ctx.lineTo(70, 100); ctx.lineTo(-70, 100); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 44, -90); ctx.lineTo(-48 + i * 44, -90); ctx.lineTo(-40 + i * 38, 100); ctx.lineTo(-56 + i * 38, 100); ctx.fill(); }
  },
  biscuit(ctx) {
    ctx.fillStyle = '#f0c24a'; rr(ctx, -90, -50, 180, 100, 14); ctx.fill();
    ctx.fillStyle = '#c47b28'; for (let i = 0; i < 3; i++) { circ(ctx, -50 + i * 50, 4, 24); ctx.fill(); }
    label(ctx, 'BISCOITO', 0, -32, 20, '#7a3a10');
  },
  corn(ctx) {
    ctx.fillStyle = lingrad(ctx, -50, 0, 50, 0, [[0, '#c7ced6'], [0.5, '#f4f7fa'], [1, '#9aa5b1']]); rr(ctx, -55, -75, 110, 150, 10); ctx.fill();
    ctx.fillStyle = '#2f9a4a'; rr(ctx, -55, -45, 110, 90, 4); ctx.fill();
    ctx.fillStyle = '#ffd34d'; for (let i = 0; i < 6; i++) { circ(ctx, -30 + (i % 3) * 30, -14 + Math.floor(i / 3) * 28, 12); ctx.fill(); }
  },
  can(ctx) {
    ctx.fillStyle = lingrad(ctx, -40, 0, 40, 0, [[0, '#a9b3bd'], [0.5, '#eef2f6'], [1, '#8792a0']]); rr(ctx, -42, -56, 84, 112, 8); ctx.fill();
    ctx.fillStyle = '#c0392b'; rr(ctx, -42, -30, 84, 60, 2); ctx.fill();
  },
  rod(ctx, t) {
    ctx.strokeStyle = '#7a4a22'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(260, -300); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(260, -300); ctx.lineTo(300, 120 + Math.sin((t || 0) * 3) * 10); ctx.stroke();
  },
  purse(ctx) {
    ctx.strokeStyle = '#3a1a28'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(0, -40, 60, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e8c34a'; rr(ctx, -90, -40, 180, 120, 22); ctx.fill(); ctx.fillStyle = '#b8902a'; rr(ctx, -20, -10, 40, 26, 6); ctx.fill();
  },
  phone(ctx) { ctx.fillStyle = '#1b1b22'; rr(ctx, -40, -76, 80, 152, 14); ctx.fill(); ctx.fillStyle = '#5ab0ff'; rr(ctx, -32, -64, 64, 124, 8); ctx.fill(); },
  pen(ctx) { ctx.fillStyle = '#d23b3b'; ctx.save(); ctx.rotate(-0.6); rr(ctx, -8, -90, 16, 120, 6); ctx.fill(); ctx.fillStyle = '#222'; ctx.beginPath(); ctx.moveTo(-8, 30); ctx.lineTo(8, 30); ctx.lineTo(0, 50); ctx.fill(); ctx.restore(); },
  spoon(ctx) { ctx.fillStyle = '#c9d2db'; ctx.save(); ctx.rotate(-0.5); rr(ctx, -6, -110, 12, 120, 6); ctx.fill(); ell(ctx, 0, -120, 24, 34); ctx.fill(); ctx.restore(); },
  remote(ctx) { ctx.fillStyle = '#222'; rr(ctx, -26, -80, 52, 160, 14); ctx.fill(); ctx.fillStyle = '#d23b3b'; circ(ctx, 0, -50, 9); ctx.fill(); },
  nailfile(ctx) { ctx.fillStyle = '#ff8fb1'; ctx.save(); ctx.rotate(-0.8); rr(ctx, -7, -90, 14, 110, 6); ctx.fill(); ctx.restore(); },
  candle(ctx, t) { ctx.fillStyle = '#f3ead2'; rr(ctx, -16, -60, 32, 90, 6); ctx.fill(); const f = 1 + Math.sin((t || 0) * 20) * 0.12; ctx.fillStyle = '#ffb33b'; ell(ctx, 0, -84, 12 * f, 24 * f); ctx.fill(); },
  blanket(ctx) {},
};

function drawItem(ctx, name, x, y, s, t, rot = 0) {
  const f = ITEMS[name]; if (!f) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); f(ctx, t); ctx.restore();
}

function drawHeld(ctx, item, hx, hy, side, t, st) {
  const sc = { sardine: 0.9, water: 0.8, choco: 0.9, chocoBox: 0.8, radio: 0.75, mug: 0.9, popcorn: 0.9, biscuit: 0.9, corn: 0.9, can: 1, rod: 1, purse: 0.8, phone: 0.8, pen: 1, spoon: 1, remote: 0.9, nailfile: 1, candle: 1 }[item] || 1;
  const off = { water: [0, -40], choco: [0, -50], radio: [0, -70], mug: [0, -40], popcorn: [0, -60], purse: [0, 40], phone: [0, -40], can: [0, -40], corn: [0, -40], biscuit: [0, -30] }[item] || [0, -30];
  drawItem(ctx, item, hx + off[0] * side * 0, hy + off[1], sc * (st && st.face === -1 ? 1 : 1), t, 0);
}

// ---------- objetos de cenario ----------
const FOOD_TYPES = ['can', 'rice', 'beans', 'pasta', 'flour', 'biscuit', 'water', 'choco'];
function foodItem(ctx, type, x, y, k) {
  ctx.save(); ctx.translate(x, y);
  const v = hash(k * 3.3);
  switch (type) {
    case 'can': {
      const col = ['#c0392b', '#2f9a4a', '#e67e22', '#2f6fb8'][Math.floor(v * 4)];
      ctx.fillStyle = lingrad(ctx, -34, 0, 34, 0, [[0, '#9aa5b1'], [0.5, '#eef2f6'], [1, '#7d8794']]); rr(ctx, -34, -92, 68, 92, 6); ctx.fill();
      ctx.fillStyle = col; rr(ctx, -34, -70, 68, 50, 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, -24, -66, 10, 42, 4); ctx.fill();
      break;
    }
    case 'rice': ctx.fillStyle = '#f4f1e8'; rr(ctx, -44, -120, 88, 120, 12); ctx.fill(); ctx.fillStyle = '#2f6fb8'; rr(ctx, -44, -70, 88, 36, 2); ctx.fill(); label(ctx, 'ARROZ', 0, -52, 18, '#fff'); break;
    case 'beans': ctx.fillStyle = '#5a2f1c'; rr(ctx, -40, -110, 80, 110, 12); ctx.fill(); ctx.fillStyle = '#e8c34a'; rr(ctx, -40, -66, 80, 32, 2); ctx.fill(); label(ctx, 'FEIJÃO', 0, -50, 16, '#5a2f1c'); break;
    case 'pasta': ctx.fillStyle = '#ffe08a'; rr(ctx, -30, -130, 60, 130, 10); ctx.fill(); ctx.fillStyle = '#2f6fb8'; rr(ctx, -30, -40, 60, 40, 4); ctx.fill(); ctx.strokeStyle = '#e0b84a'; ctx.lineWidth = 3; for (let i = -20; i < 24; i += 8) { ctx.beginPath(); ctx.moveTo(i, -124); ctx.lineTo(i, -44); ctx.stroke(); } break;
    case 'flour': ctx.fillStyle = '#f7f3ec'; rr(ctx, -46, -116, 92, 116, 18); ctx.fill(); ctx.fillStyle = '#d23b3b'; label(ctx, 'FARINHA', 0, -58, 15, '#d23b3b'); break;
    case 'biscuit': ctx.fillStyle = '#f0c24a'; rr(ctx, -50, -70, 100, 70, 10); ctx.fill(); ctx.fillStyle = '#c47b28'; circ(ctx, -18, -34, 14); ctx.fill(); circ(ctx, 18, -34, 14); ctx.fill(); break;
    case 'water': ctx.fillStyle = 'rgba(160,210,255,0.85)'; rr(ctx, -22, -130, 44, 130, 14); ctx.fill(); ctx.fillStyle = '#2b7bd6'; rr(ctx, -12, -150, 24, 24, 4); ctx.fill(); ctx.fillStyle = '#3aa0ff'; rr(ctx, -22, -76, 44, 30, 2); ctx.fill(); break;
    case 'choco': ctx.fillStyle = lingrad(ctx, 0, -90, 0, 0, [[0, '#d63048'], [1, '#8a1626']]); rr(ctx, -56, -90, 112, 90, 8); ctx.fill(); ctx.fillStyle = '#ffd34d'; rr(ctx, -56, -52, 112, 14, 2); ctx.fill(); heartPath(ctx, 0, -60, 16); ctx.fill(); break;
  }
  ctx.restore();
}

// estante: largura w, altura h, niveis; fill 0..1 (quantidade), types = lista de tipos por nivel
function shelf(ctx, x, y, w, h, levels, fill, types, seed = 1, lit = 0) {
  const wood = '#7a5232';
  ctx.fillStyle = lingrad(ctx, x, y, x + w, y, [[0, shade(wood, -0.35)], [0.5, shade(wood, -0.15)], [1, shade(wood, -0.4)]]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x + 18, y + 18, w - 36, h - 36);
  const lh = (h - 30) / levels;
  for (let l = 0; l < levels; l++) {
    const ly = y + 20 + (l + 1) * lh;
    const type = types[l % types.length];
    const sp = { can: 76, rice: 96, beans: 88, pasta: 68, flour: 100, biscuit: 108, water: 52, choco: 120 }[type] || 80;
    const n = Math.floor((w - 60) / sp);
    for (let i = 0; i < n; i++) {
      const k = seed * 100 + l * 20 + i;
      if (hash(k) > fill) continue;
      foodItem(ctx, type, x + 40 + sp / 2 + i * sp, ly - 6, k);
      if (type === 'can' && hash(k + 7) < fill * 0.8) foodItem(ctx, type, x + 40 + sp / 2 + i * sp, ly - 98, k + 3);
    }
    ctx.fillStyle = lingrad(ctx, 0, ly - 8, 0, ly + 22, [[0, shade(wood, 0.15)], [1, shade(wood, -0.3)]]);
    rr(ctx, x + 6, ly - 8, w - 12, 30, 4); ctx.fill();
  }
  if (lit) { ctx.fillStyle = rgba('#ffd98a', 0.12 * lit); ctx.fillRect(x, y, w, h); }
}

function bed(ctx, x, y, s = 1, t = 0, blanketCol = '#d2584f') {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ell(ctx, 0, 10, 520, 50); ctx.fill();
  ctx.fillStyle = lingrad(ctx, 0, -520, 0, -260, [[0, '#8a5a36'], [1, '#5c3a20']]); rr(ctx, -500, -560, 120, 560, 30); ctx.fill(); // cabeceira
  ctx.fillStyle = '#6b4428'; rr(ctx, -500, -230, 1000, 230, 24); ctx.fill();
  ctx.fillStyle = '#f2efe8'; rr(ctx, -470, -320, 940, 120, 40); ctx.fill(); // colchao
  ctx.fillStyle = '#ffffff'; rr(ctx, -440, -420, 260, 130, 60); ctx.fill(); // travesseiro
  ctx.restore();
}
function blanket(ctx, x, y, s = 1, col = '#d2584f', t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = lingrad(ctx, 0, -360, 0, -180, [[0, shade(col, 0.15)], [1, shade(col, -0.25)]]);
  ctx.beginPath(); ctx.moveTo(-300, -330); ctx.bezierCurveTo(-100, -380 + Math.sin(t * 2) * 6, 200, -350, 480, -330);
  ctx.lineTo(490, -180); ctx.lineTo(-310, -180); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = rgba('#ffffff', 0.35); ctx.lineWidth = 10;
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-260 + i * 130, -330); ctx.lineTo(-240 + i * 130, -185); ctx.stroke(); }
  ctx.restore();
}

function stove(ctx, x, y, s = 1, t = 0, cooking = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = lingrad(ctx, -170, 0, 170, 0, [[0, '#c9cfd6'], [0.5, '#f2f4f6'], [1, '#a9b1ba']]); rr(ctx, -170, -360, 340, 360, 16); ctx.fill();
  ctx.fillStyle = '#2b2f36'; rr(ctx, -150, -250, 300, 200, 12); ctx.fill();
  ctx.fillStyle = 'rgba(255,140,40,0.35)'; rr(ctx, -130, -230, 260, 160, 10); ctx.fill();
  ctx.fillStyle = '#3a3f47'; rr(ctx, -180, -380, 360, 30, 8); ctx.fill();
  for (const bx of [-80, 80]) { ctx.fillStyle = '#1b1e22'; ell(ctx, bx, -380, 60, 14); ctx.fill(); }
  if (cooking) {
    ctx.fillStyle = '#6a7380'; rr(ctx, -150, -480, 150, 100, 16); ctx.fill();
    ctx.fillStyle = '#e8c34a'; ell(ctx, -75, -480, 75, 14); ctx.fill();
    for (let i = 0; i < 4; i++) { const k = (t * 0.6 + i / 4) % 1; ctx.fillStyle = rgba('#ffffff', 0.45 * (1 - k)); circ(ctx, -75 + Math.sin(i * 2 + t) * 30, -500 - k * 200, 30 + k * 40); ctx.fill(); }
    for (const bx of [-80, 80]) { ctx.fillStyle = rgba('#4aa3ff', 0.7); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI; ell(ctx, bx + Math.cos(a) * 50, -384, 8, 12 + Math.sin(t * 20 + i) * 4); ctx.fill(); } }
  }
  ctx.restore();
}

function heater(ctx, x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#d9dde2'; rr(ctx, -110, -300, 220, 300, 20); ctx.fill();
  const glow = 0.75 + Math.sin(t * 3) * 0.1;
  ctx.fillStyle = radgrad(ctx, 0, -170, 10, 140, [[0, rgba('#ffcf6b', glow)], [1, rgba('#ff5a1f', 0.6)]]); rr(ctx, -80, -260, 160, 180, 12); ctx.fill();
  ctx.strokeStyle = '#7a3b1a'; ctx.lineWidth = 6; for (let i = -60; i <= 60; i += 30) { ctx.beginPath(); ctx.moveTo(i, -255); ctx.lineTo(i, -85); ctx.stroke(); }
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = radgrad(ctx, 0, -170, 10, 380, [[0, 'rgba(255,140,60,0.35)'], [1, 'rgba(255,140,60,0)']]); circ(ctx, 0, -170, 380); ctx.fill();
  ctx.restore();
}

function generator(ctx, x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x + Math.sin(t * 40) * 1.5, y); ctx.scale(s, s);
  ctx.fillStyle = '#e1a82a'; rr(ctx, -180, -240, 360, 240, 22); ctx.fill();
  ctx.fillStyle = '#2b2f36'; rr(ctx, -150, -200, 180, 150, 12); ctx.fill();
  ctx.strokeStyle = '#555c66'; ctx.lineWidth = 8; for (let i = -130; i < 20; i += 24) { ctx.beginPath(); ctx.moveTo(i, -190); ctx.lineTo(i, -60); ctx.stroke(); }
  ctx.fillStyle = '#3ad66a'; circ(ctx, 110, -170, 14); ctx.fill();
  ctx.fillStyle = '#1b1e22'; rr(ctx, 60, -120, 90, 60, 8); ctx.fill();
  label(ctx, 'GERADOR', 0, -10, 30, '#3a2a08');
  ctx.restore();
}

function door(ctx, x, y, w, h, col = '#6b4428', open = 0) {
  ctx.fillStyle = '#2a1a10'; rr(ctx, x - 14, y - 14, w + 28, h + 14, 10); ctx.fill();
  ctx.fillStyle = lingrad(ctx, x, y, x + w, y, [[0, shade(col, 0.1)], [1, shade(col, -0.25)]]);
  rr(ctx, x, y, w * (1 - open * 0.7), h, 8); ctx.fill();
  ctx.strokeStyle = shade(col, -0.35); ctx.lineWidth = 8;
  rr(ctx, x + 30, y + 40, w * (1 - open * 0.7) - 60, h * 0.38, 8); ctx.stroke();
  rr(ctx, x + 30, y + h * 0.5, w * (1 - open * 0.7) - 60, h * 0.42, 8); ctx.stroke();
  ctx.fillStyle = '#e8c34a'; circ(ctx, x + w * (1 - open * 0.7) - 40, y + h * 0.5, 16); ctx.fill();
}

function calendar(ctx, x, y, s = 1, marks = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#fff'; rr(ctx, -130, -160, 260, 320, 12); ctx.fill();
  ctx.fillStyle = '#d23b3b'; rr(ctx, -130, -160, 260, 70, 12); ctx.fill();
  label(ctx, 'DIA 1', 0, -124, 34, '#fff');
  ctx.fillStyle = '#ccc';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) { rr(ctx, -110 + c * 45, -70 + r * 52, 36, 40, 4); ctx.fill(); }
  ctx.strokeStyle = '#d23b3b'; ctx.lineWidth = 7;
  for (let i = 0; i < marks; i++) { const r = Math.floor(i / 5), c = i % 5; const bx = -110 + c * 45, by = -70 + r * 52; ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 36, by + 40); ctx.moveTo(bx + 36, by); ctx.lineTo(bx, by + 40); ctx.stroke(); }
  ctx.restore();
}

function tv(ctx, x, y, w, h, drawScreen, t = 0, on = 1) {
  ctx.fillStyle = '#15171b'; rr(ctx, x - 24, y - 24, w + 48, h + 48, 20); ctx.fill();
  ctx.save(); rr(ctx, x, y, w, h, 8); ctx.clip();
  if (on && drawScreen) { ctx.save(); ctx.translate(x, y); drawScreen(ctx, w, h, t); ctx.restore(); }
  else { ctx.fillStyle = '#0b0d10'; ctx.fillRect(x, y, w, h); }
  // brilho e linhas
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w * 0.6, y); ctx.lineTo(x, y + h * 0.7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let yy = y; yy < y + h; yy += 6) ctx.fillRect(x, yy, w, 2);
  ctx.restore();
  if (on) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = radgrad(ctx, x + w / 2, y + h / 2, 10, w, [[0, 'rgba(120,170,255,0.12)'], [1, 'rgba(120,170,255,0)']]); ctx.fillRect(x - w, y - h, w * 3, h * 3); ctx.globalCompositeOperation = 'source-over'; }
}

function hayPile(ctx, x, y, w, h, seed = 1) {
  ctx.fillStyle = lingrad(ctx, 0, y - h, 0, y, [[0, '#f2cf6a'], [1, '#b8862a']]);
  ctx.beginPath(); ctx.moveTo(x - w / 2, y);
  for (let i = 0; i <= 10; i++) { const px = x - w / 2 + (w * i) / 10; const py = y - h * Math.sin((i / 10) * Math.PI) * (0.85 + hash(seed + i) * 0.25); ctx.lineTo(px, py); }
  ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,170,0.8)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  for (let i = 0; i < w / 12; i++) {
    const px = x - w / 2 + hash(seed * 9 + i) * w, py = y - hash(seed * 7 + i) * h * 0.8 * Math.sin(((px - x + w / 2) / w) * Math.PI);
    const a = (hash(seed * 3 + i) - 0.5) * 2;
    ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(a) * 40, py + Math.sin(a) * 20 - 10); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(140,90,20,0.6)'; ctx.lineWidth = 3;
  for (let i = 0; i < w / 18; i++) { const px = x - w / 2 + hash(seed * 5 + i) * w, py = y - hash(seed * 11 + i) * h * 0.6 * Math.sin(((px - x + w / 2) / w) * Math.PI); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 30, py - 14); ctx.stroke(); }
}

// alcapao no chao (perspectiva): open 0..1
function hatch(ctx, x, y, w, open = 0, glow = 0, t = 0) {
  const h = w * 0.42;
  if (open > 0) {
    ctx.fillStyle = '#0d0b0a'; ell(ctx, x, y, w / 2, h / 2); ctx.fill();
    if (glow) {
      ctx.fillStyle = radgrad(ctx, x, y, 10, w / 2, [[0, rgba('#ffd98a', 0.9 * glow)], [1, rgba('#ffb84a', 0.2 * glow)]]); ell(ctx, x, y, w / 2 - 10, h / 2 - 8); ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = lingrad(ctx, 0, y, 0, y - 900, [[0, rgba('#ffd98a', 0.45 * glow)], [1, 'rgba(255,217,138,0)']]);
      ctx.beginPath(); ctx.moveTo(x - w * 0.42, y); ctx.lineTo(x + w * 0.42, y); ctx.lineTo(x + w * 0.75, y - 900); ctx.lineTo(x - w * 0.75, y - 900); ctx.fill(); ctx.restore();
    }
    // degraus da escada
    ctx.strokeStyle = '#8a8f96'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(x - 70, y - h * 0.3); ctx.lineTo(x - 60, y + h * 0.4); ctx.moveTo(x + 70, y - h * 0.3); ctx.lineTo(x + 60, y + h * 0.4); ctx.stroke();
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 66, y - h * 0.2 + i * 28); ctx.lineTo(x + 66, y - h * 0.2 + i * 28); ctx.stroke(); }
    // tampa levantada
    ctx.save(); ctx.translate(x, y - h / 2);
    const lift = open;
    ctx.fillStyle = lingrad(ctx, -w / 2, 0, w / 2, 0, [[0, '#5e6670'], [0.5, '#9aa3ad'], [1, '#4b525b']]);
    ctx.beginPath(); ctx.moveTo(-w / 2, 0); ctx.lineTo(w / 2, 0); ctx.lineTo(w / 2 - 20, -h * 1.9 * lift); ctx.lineTo(-w / 2 + 20, -h * 1.9 * lift); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3a4048'; ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = lingrad(ctx, x - w / 2, y, x + w / 2, y, [[0, '#59616b'], [0.5, '#a6afb9'], [1, '#4b525b']]);
    ell(ctx, x, y, w / 2, h / 2); ctx.fill();
    ctx.strokeStyle = '#3a4048'; ctx.lineWidth = 10; ell(ctx, x, y, w / 2 - 20, h / 2 - 10); ctx.stroke();
    ctx.fillStyle = '#2f343a'; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; circ(ctx, x + Math.cos(a) * (w / 2 - 22), y + Math.sin(a) * (h / 2 - 12), 7); ctx.fill(); }
    // alca
    ctx.strokeStyle = '#2a2e33'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 60, y); ctx.quadraticCurveTo(x, y - 70, x + 60, y); ctx.stroke();
    ctx.strokeStyle = '#c7cdd4'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x - 50, y - 6); ctx.quadraticCurveTo(x, y - 66, x + 50, y - 6); ctx.stroke();
  }
}

// balao de pensamento com conteudo
function thought(ctx, x, y, w, h, alpha, drawIn, fromX, fromY) {
  if (alpha <= 0) return;
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(255,255,255,0.96)';
  if (fromX !== undefined) for (let i = 0; i < 3; i++) { const k = (i + 1) / 4; circ(ctx, lerp(fromX, x, k), lerp(fromY, y + h / 2, k), 18 + i * 12); ctx.fill(); }
  ctx.beginPath();
  const n = 12;
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const px = x + Math.cos(a) * w / 2, py = y + Math.sin(a) * h / 2; ctx.moveTo(px + 70, py); ctx.arc(px, py, 70, 0, Math.PI * 2); }
  ctx.fill(); ell(ctx, x, y, w / 2, h / 2); ctx.fill();
  ctx.save(); ell(ctx, x, y, w / 2 - 10, h / 2 - 10); ctx.clip(); drawIn && drawIn(ctx); ctx.restore();
  ctx.restore();
}

function bulb(ctx, x, y, s, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = radgrad(ctx, 0, 0, 10, 220, [[0, 'rgba(255,230,120,0.7)'], [1, 'rgba(255,230,120,0)']]); circ(ctx, 0, 0, 220); ctx.fill(); ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#ffe14d'; circ(ctx, 0, 0, 80); ctx.fill(); ctx.fillStyle = '#9aa3ad'; rr(ctx, -36, 64, 72, 60, 10); ctx.fill();
  ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 12; ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + (i - 3.5) * 0.35; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 110, Math.sin(a) * 110); ctx.lineTo(Math.cos(a) * (150 + Math.sin(t * 10) * 10), Math.sin(a) * (150 + Math.sin(t * 10) * 10)); ctx.stroke(); }
  ctx.restore();
}

function sparkles(ctx, x, y, r, t, n = 8, col = '#fff6b0') {
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + t * 0.8, k = (Math.sin(t * 5 + i * 1.7) + 1) / 2;
    ctx.fillStyle = col; starPath(ctx, x + Math.cos(a) * r, y + Math.sin(a) * r * 0.8, 26 * k + 6, 8 * k + 2, 4, t); ctx.fill();
  }
}

function hearts(ctx, x, y, t, n = 6) {
  for (let i = 0; i < n; i++) { const k = (t * 0.6 + i / n) % 1; ctx.fillStyle = rgba('#ff3b6b', 1 - k); heartPath(ctx, x + Math.sin(i * 2.3 + t * 2) * 160, y - k * 420, 30 + i % 3 * 8); ctx.fill(); }
}

function popText(ctx, txt, x, y, size, t, col = '#ffe14d', rot = -0.08) {
  const k = E.outBack(clamp(t / 0.35));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ctx.font = `${size}px Anton`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = size * 0.16; ctx.strokeStyle = '#1a1010'; ctx.strokeText(txt, 0, 0);
  ctx.fillStyle = col; ctx.fillText(txt, 0, 0); ctx.restore();
}

module.exports = { drawItem, drawHeld, shelf, foodItem, bed, blanket, stove, heater, generator, door, calendar, tv, hayPile, hatch, thought, bulb, sparkles, hearts, popText, label, ITEMS };
