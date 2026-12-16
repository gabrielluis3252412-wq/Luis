// ===================== TELAS GRAFICAS: celular, bilhete, mapa, foto de familia, titulos =====================
function rrect(x, y, w, h, r) { X.beginPath(); X.roundRect(x, y, w, h, r) }

// celular em close (mao palito segurando) -- o fundo e o cenario desfocado, desenhado antes
// o: {x,y,s,rot, msgs:[{t0, txt, from}], ring, vib, photo, unknown, time}
function phoneUI(T, lt, o) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const s = o.s || 1, x = o.x ?? W / 2, y = o.y ?? 560;
  let vx = 0, vr = 0; if (o.vib && lt > o.vib[0] && lt < o.vib[1]) { vx = Math.sin(lt * 90) * 6; vr = Math.sin(lt * 70) * .02 }
  X.translate(x + vx, y); X.rotate((o.rot || -.04) + vr); X.scale(s, s);
  // braco e mao
  X.strokeStyle = INK; X.lineWidth = 20; X.lineCap = 'round'; X.beginPath(); X.moveTo(160, 700); X.lineTo(60, 330); X.stroke();
  // luz da tela no ambiente
  if (o.on !== false) { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(0, 0, 50, 0, 0, 700); g.addColorStop(0, 'rgba(120,170,255,.22)'); g.addColorStop(1, 'rgba(120,170,255,0)'); X.fillStyle = g; X.fillRect(-900, -700, 1800, 1400); X.restore() }
  X.fillStyle = '#111215'; X.strokeStyle = INK; X.lineWidth = 8; rrect(-200, -400, 400, 800, 54); X.fill(); X.stroke();
  X.fillStyle = '#2a2c33'; rrect(-190, -390, 380, 780, 46); X.fill();
  const on = o.on !== false ? clamp(lt / .25) : 0;
  X.save(); rrect(-182, -382, 364, 764, 40); X.clip();
  const bg = X.createLinearGradient(0, -382, 0, 382); bg.addColorStop(0, '#1d2b4a'); bg.addColorStop(1, '#0c1222'); X.fillStyle = bg; X.globalAlpha = on; X.fillRect(-182, -382, 364, 764);
  if (o.photo) drawFamilyPhoto(T, -170, -300, 340, 420, o.photo);
  X.fillStyle = '#fff'; X.font = '700 26px Inter'; X.textAlign = 'left'; X.fillText(o.time || '6:02', -150, -345); X.textAlign = 'right'; X.fillText('▮▮▯  ' + (o.batt || '23%'), 160, -345);
  X.font = '200 92px Inter'; X.textAlign = 'center'; if (!o.photo && !o.ring && !o.chat) X.fillText(o.clock || o.time || '6:02', 0, -230);
  if (o.chat) chatUI(T, lt, o.chat);
  if (o.date && !o.photo) { X.font = '500 26px Inter'; X.fillText(o.date, 0, -165) }
  // mensagens (notificacao em balao)
  (o.msgs || []).forEach((m, i) => {
    const a = clamp((lt - m.t0) / .3); if (a <= 0) return;
    const yy = -110 + i * 220 + (1 - eout(a)) * 40;
    X.globalAlpha = a; X.fillStyle = 'rgba(245,245,250,.95)'; rrect(-165, yy, 330, m.h || 190, 26); X.fill();
    X.fillStyle = m.red ? '#d62d2d' : '#555'; X.font = '800 20px Inter'; X.textAlign = 'left'; X.fillText(m.from || 'MENSAGEM', -140, yy + 34);
    X.fillStyle = '#111'; X.font = '700 24px Inter';
    const n = m.type ? Math.floor(clamp((lt - m.t0) / m.type) * m.txt.length) : m.txt.length;
    wrap(m.txt.slice(0, n), -140, yy + 72, 290, 31);
  });
  if (o.ring && lt > o.ring[0]) {   // tela de chamada
    const k = clamp((lt - o.ring[0]) / .3); X.globalAlpha = k; X.fillStyle = 'rgba(10,14,25,.92)'; X.fillRect(-182, -382, 364, 764);
    X.fillStyle = '#fff'; X.font = '600 30px Inter'; X.textAlign = 'center'; X.fillText('Chamada recebida', 0, -220); X.font = '800 40px Inter'; X.fillText(o.caller || 'DESCONHECIDO', 0, -160);
    const p = (lt * 1.6) % 1; X.strokeStyle = `rgba(80,220,120,${1 - p})`; X.lineWidth = 6; X.beginPath(); X.arc(0, 200, 50 + p * 60, 0, 7); X.stroke();
    X.fillStyle = '#2fbf5a'; X.beginPath(); X.arc(0, 200, 48, 0, 7); X.fill(); X.fillStyle = '#fff'; X.font = '800 40px Inter'; X.fillText('✆', 0, 214);
  }
  X.restore();
  X.globalAlpha = 1;
  // polegar sobre a borda
  X.fillStyle = '#f6f3ec'; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.ellipse(196, 120, 34, 48, -.3, 0, 7); X.fill(); X.stroke();
  X.beginPath(); X.ellipse(-205, 60, 26, 40, .2, 0, 7); X.fill(); X.stroke();
  X.restore();
}
function wrap(s, x, y, w, lh) {
  const ws = s.split(' '); let line = '', yy = y;
  for (const wd of ws) { const t = line ? line + ' ' + wd : wd; if (X.measureText(t).width > w && line) { X.fillText(line, x, yy); line = wd; yy += lh } else line = t }
  if (line) X.fillText(line, x, yy); return yy;
}
// foto da familia (personagens desenhados num fundo de parque)
function drawFamilyPhoto(T, x, y, w, h, o = {}) {
  X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip();
  const g = X.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#8cc4ff'); g.addColorStop(.6, '#cfe9ff'); g.addColorStop(.61, '#6fae4a'); g.addColorStop(1, '#4d8a32'); X.fillStyle = g; X.fillRect(x, y, w, h);
  X.fillStyle = 'rgba(255,255,255,.8)'; for (const [cx, cy, r] of [[.2, .15, 26], [.32, .13, 20], [.75, .22, 22]]) { X.beginPath(); X.arc(x + cx * w, y + cy * h, r * w / 340, 0, 7); X.fill() }
  const fam = o.who || [['margaret', .16, .78, -1, 'smile'], ['emily', .4, .78, 1, 'happy'], ['ethan', .62, .78, -1, 'happy'], ['noah', .52, .86, 1, 'smile'], ['lily', .82, .86, -1, 'happy']];
  for (const [ch, fx, fy, d, ex] of fam) { X.save(); X.translate(x + fx * w, y + fy * h); const k = w / 340 * .62; X.scale(k * d, k);
    const p = { ...P0(), ...POSE.idle(), ex, turn: .1, b: [-25, -10], f: [25, 10] }; if (ch == 'ethan') p.f = [70, 70]; drawChar(X, ch, p, T, { seed: 3 }); X.restore() }
  X.restore();
}

// bilhete da Emily em close (texto manuscrito aparecendo junto com a narracao)
function noteUI(T, lt, o) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const flip = o.flip ? clamp((lt - o.flip) / .5) : 0;   // vira o papel
  X.translate(W / 2 + (o.dx || 0), 560 + (o.dy || 0)); X.rotate(o.rot ?? -.03); const sx = Math.cos(flip * Math.PI); X.scale(Math.max(.02, Math.abs(sx)) * (o.s || 1), o.s || 1);
  X.shadowColor = 'rgba(0,0,0,.5)'; X.shadowBlur = 40; X.shadowOffsetY = 18;
  X.fillStyle = '#efe6cf'; X.beginPath(); X.moveTo(-430, -330); X.lineTo(420, -340); X.lineTo(432, 330); X.lineTo(-424, 340); X.closePath(); X.fill(); X.shadowColor = 'transparent';
  const pg = X.createLinearGradient(-430, -340, 430, 340); pg.addColorStop(0, 'rgba(255,255,255,.25)'); pg.addColorStop(1, 'rgba(120,90,40,.18)'); X.fillStyle = pg; X.fill();
  X.strokeStyle = 'rgba(160,140,100,.35)'; X.lineWidth = 2; for (let i = 0; i < 10; i++) { X.beginPath(); X.moveTo(-400, -240 + i * 58); X.lineTo(400, -240 + i * 58); X.stroke() }
  X.strokeStyle = 'rgba(120,100,70,.25)'; X.lineWidth = 3; X.beginPath(); X.moveTo(-430, -20); X.lineTo(430, -30); X.stroke();   // dobra
  X.fillStyle = '#1e2a6a'; X.font = '600 54px Caveat'; X.textAlign = 'left';
  const lines = sx >= 0 ? o.lines : o.back;
  let y = -250;
  for (const L of lines || []) { const n = L.t0 == null ? L.s.length : Math.floor(clamp((lt - L.t0) / (L.d || 1)) * L.s.length);
    if (L.big) { X.font = '700 74px Caveat'; X.fillStyle = L.col || '#a3161a' }
    X.save();
    X.fillText(L.s.slice(0, n), sx < 0 ? -380 : -380, y + 6); X.restore(); y += L.big ? 96 : 58; X.font = '600 54px Caveat'; X.fillStyle = '#1e2a6a' }
  if (o.heart && lt > o.heart) { const k = back(clamp((lt - o.heart) / .4)); X.save(); X.translate(300, 230); X.scale(k, k); X.fillStyle = '#e23a5a'; X.beginPath(); X.moveTo(0, 20); X.bezierCurveTo(-60, -20, -30, -70, 0, -38); X.bezierCurveTo(30, -70, 60, -20, 0, 20); X.fill(); X.restore() }
  // polegares
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f6f3ec'; X.strokeStyle = INK; X.lineWidth = 6;
  for (const s of [-1, 1]) { X.beginPath(); X.ellipse(W / 2 + s * 455, 820, 34, 50, s * .4, 0, 7); X.fill(); X.stroke(); X.lineWidth = 20; X.beginPath(); X.moveTo(W / 2 + s * 470, 870); X.lineTo(W / 2 + s * 560, 1100); X.stroke(); X.lineWidth = 6 }
  X.restore();
}

// mapa-mundi pontilhado com a infeccao se espalhando
const LAND = [
 [[-168,65],[-140,70],[-95,72],[-80,62],[-60,55],[-55,48],[-70,43],[-75,35],[-81,25],[-97,26],[-105,20],[-90,15],[-83,9],[-78,8],[-95,16],[-106,23],[-117,32],[-124,40],[-125,49],[-135,58],[-150,60],[-165,60]],
 [[-50,60],[-40,65],[-20,72],[-25,82],[-60,82],[-72,77],[-55,68]],
 [[-80,8],[-60,10],[-50,0],[-35,-6],[-40,-22],[-48,-28],[-58,-38],[-65,-55],[-72,-50],[-73,-38],[-71,-18],[-80,-5]],
 [[-10,36],[-9,43],[-2,44],[-5,48],[0,50],[5,54],[8,57],[5,62],[15,69],[28,71],[40,68],[40,55],[30,46],[28,41],[22,37],[12,38],[3,43],[-5,36]],
 [[-17,15],[-10,28],[-5,35],[10,37],[32,31],[35,28],[43,12],[51,11],[40,-3],[40,-15],[35,-25],[20,-35],[17,-29],[12,-17],[13,-5],[8,4],[-8,5],[-15,10]],
 [[28,41],[40,55],[40,68],[60,70],[80,73],[110,77],[140,72],[170,68],[180,65],[160,58],[140,52],[135,43],[122,40],[122,30],[110,20],[106,10],[100,13],[98,7],[92,22],[80,15],[77,8],[72,20],[66,25],[57,25],[52,30],[48,30],[44,38],[36,36]],
 [[36,30],[43,13],[52,16],[58,22],[52,25],[48,29]],
 [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[140,-38],[132,-32],[115,-34]],
 [[130,31],[135,34],[141,38],[142,45],[140,41],[134,35]], [[-6,50],[1,51],[0,53],[-3,58],[-6,56]],
 [[95,5],[105,-6],[120,-9],[140,-8],[130,0],[118,5]], [[44,-25],[50,-15],[48,-13],[43,-20]],
];
function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if (((yi > y) != (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) c = !c } return c }
let DOTS = null;
function mapUI(T, lt, o) {
  if (!DOTS) { DOTS = []; for (let la = 78; la > -56; la -= 3.2) for (let lo = -170; lo < 180; lo += 3.2) if (LAND.some(P => inPoly(lo, la, P))) DOTS.push([lo, la]) }
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const bg = X.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1100); bg.addColorStop(0, '#0e1a2a'); bg.addColorStop(1, '#03060c'); X.fillStyle = bg; X.fillRect(0, 0, W, H);
  X.strokeStyle = 'rgba(80,140,200,.08)'; X.lineWidth = 1; for (let i = 0; i < 20; i++) { X.beginPath(); X.moveTo(0, i * 60); X.lineTo(W, i * 60); X.stroke(); X.beginPath(); X.moveTo(i * 100, 0); X.lineTo(i * 100, H); X.stroke() }
  const z = o.zoom ? key(lt, o.zoom) : 1, cx = o.cx ? key(lt, o.cx) : 0;
  const mx = lo => W / 2 + (lo - cx) * 5.0 * z, my = la => H / 2 + 40 - la * 6.2 * z;
  const [ox, oy] = o.origin || [-84, 39]; const R = (o.spread ? key(lt, o.spread) : 0);
  for (const [lo, la] of DOTS) {
    const d = Math.hypot(lo - ox, (la - oy) * 1.3) + hsh(lo * 3 + la) * 25; const inf = d < R;
    const x = mx(lo), y = my(la); if (x < -10 || x > W + 10) continue;
    X.fillStyle = inf ? `rgba(${200 + 55 * Math.sin(T * 6 + lo) | 0},40,40,.95)` : 'rgba(90,170,220,.55)';
    X.beginPath(); X.arc(x, y, (inf ? 4.6 : 3.6) * z, 0, 7); X.fill();
    if (inf && d > R - 18) { X.fillStyle = 'rgba(255,80,60,.25)'; X.beginPath(); X.arc(x, y, 11 * z, 0, 7); X.fill() }
  }
  if (R > 0) { const p = (T * .8) % 1; X.strokeStyle = `rgba(255,70,60,${.8 * (1 - p)})`; X.lineWidth = 4; X.beginPath(); X.arc(mx(ox), my(oy), (20 + 80 * p) * z, 0, 7); X.stroke() }
  if (o.title) text(o.title, W / 2, 110, { size: 58, font: 'Anton', w: 400, ls: 6, col: '#ff4a3d', a: clamp(lt / .4) });
  if (o.sub) text(o.sub, W / 2, 175, { size: 30, font: 'Inter', w: 700, ls: 8, col: '#c9d6e6', a: clamp((lt - .3) / .4) });
  if (o.counter) { const pct = Math.floor(clamp(R / 330) * 100); text('INFECTADOS: ' + pct + '%', W - 70, H - 90, { size: 40, font: 'Anton', w: 400, align: 'right', col: '#ff5a4a', ls: 3 }) }
  X.restore();
}

// cartela de titulo / nome / fim
function titleCard(lt, top, big, o = {}) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const a = clamp(lt / .35) * (o.out ? clamp((o.out - lt) / .35) : 1);
  if (top) text(top, W / 2, H / 2 - (big ? 130 : 80) + (o.dy || 0), { size: 40, font: 'Inter', w: 800, ls: 14, col: '#d8d0c4', a });
  if (big) { const k = .92 + .08 * eout(lt / 1.2); X.translate(W / 2, H / 2 + 20 + (o.dy || 0)); X.scale(k, k);
    text(big, 0, 0, { size: o.size || 120, font: 'Anton', w: 400, ls: 4, col: o.col || '#f2ece0', a, shadow: 'rgba(255,60,30,.55)', sb: 40 }) }
  X.restore();
}
function lowerThird(lt, name, sub) {
  if (SHORT) return;   // no Short a identificacao e redesenhada no quadro vertical
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); const a = clamp(lt / .3), w = 520 * eout(lt / .5);
  X.globalAlpha = a; X.fillStyle = 'rgba(0,0,0,.55)'; X.fillRect(110, 760, w, 120); X.fillStyle = '#e8452e'; X.fillRect(110, 760, 10, 120);
  X.restore(); text(name, 145, 800, { size: 54, font: 'Anton', w: 400, align: 'left', ls: 3, a }); text(sub, 147, 852, { size: 24, font: 'Inter', w: 700, align: 'left', ls: 6, col: '#ffb4a6', a });
}
