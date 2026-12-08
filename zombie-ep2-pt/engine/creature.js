// ===================== A CRIATURA DO GWT: design definitivo da serie =====================
// Mesmo traco dos personagens (contorno INK, cor chapada, sombreado discreto) com a anatomia da folha de referencia:
// corpo alongado e robusto com as costas arqueadas, espinho curto no rabo, pescoco longo, cabeca pequena com olhos
// pretos amendoados, patas da frente longas (cotovelo para tras, dedos longos) e patas de tras digitigradas
// (joelho para a frente, jarrete para tras, pe comprido). Pele cinza-palida com pequenas irregularidades.
// Unidades do rig (285 u = 1,75 m): ~1,5 m ate o alto da cabeca, ~3,3 m do espinho ao focinho. Desenhada olhando para +x.
// p: k anda 0..1 | run corre 0..1 | ph distancia percorrida (em unidades de 0,98 m) | neck 0 recolhido .. 1 esticado
//    crouch 0..1 rente ao chao | rear 0..1 ergue a frente | tiltH inclinacao curiosa da cabeca (graus)
//    face 0 perfil .. 1 cabeca virada para a camera | look [x, y] | breath (amplitude) | eyeGlow | blink | jaw
//    still 0..1 corta os micro-movimentos (fica imovel) | shift -1..1 peso para tras/frente | headX, headY
// Copie este arquivo igual para os proximos episodios: e ele que garante o mesmo desenho em toda a serie.
const CR_SKIN = '#cbc9c4', CR_FAR = '#a6a5a1', CR_OW = 4.4, CR_HS = .86;
const crFrac = x => x - Math.floor(x), crSs = x => { x = clamp(x); return x * x * (3 - 2 * x) };

// capsula conica (subcaminho): circulo (x1,y1,r1) ligado ao circulo (x2,y2,r2) pelas tangentes externas
function crCaps(c, x1, y1, r1, x2, y2, r2) {
  const dx = x2 - x1, dy = y2 - y1, d = Math.max(Math.hypot(dx, dy), .01), a = Math.atan2(dy, dx), f = Math.acos(clamp((r1 - r2) / d, -1, 1));
  c.moveTo(x1 + Math.cos(a + f) * r1, y1 + Math.sin(a + f) * r1);
  c.arc(x1, y1, r1, a + f, a + 2 * Math.PI - f); c.arc(x2, y2, r2, a - f, a + f); c.closePath();
}
const crChain = (c, P) => { for (let i = 0; i + 1 < P.length; i++) crCaps(c, P[i][0], P[i][1], P[i][2], P[i + 1][0], P[i + 1][1], P[i + 1][2]) };
// curva fechada suave (Catmull-Rom) pelos pontos
function crSmooth(c, P) {
  const n = P.length; c.moveTo(P[0][0], P[0][1]);
  for (let i = 0; i < n; i++) { const p0 = P[(i + n - 1) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n];
    c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]) }
  c.closePath();
}
// contorno so por fora: traco largo de todas as partes por baixo e o preenchimento de cada parte por cima
function crInk(c, parts, col, y0, y1, k = 1) {
  parts = parts.map(b => typeof b == 'function' ? [b, col] : b);
  c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = CR_OW * 2;
  for (const [b] of parts) { c.beginPath(); b(); c.stroke() }
  for (const [b, cl] of parts) { c.fillStyle = cl; c.beginPath(); b(); c.fill() }
  if (y1 > y0) {   // volume: luz de cima, sombra embaixo (o mesmo sombreado discreto das roupas)
    const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(255,255,255,${.16 * k})`); g.addColorStop(.45, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(0,0,0,${.26 * k})`);
    c.fillStyle = g; for (const [b] of parts) { c.beginPath(); b(); c.fill() }
  }
}
// olho amendoado preto, com brilho e palpebra
function crEye(c, x, y, rx, ry, rot, bl, lk, glow) {
  if (rx < .6) return;
  c.save(); c.translate(x, y); c.rotate(rot);
  const al = () => { c.beginPath(); c.moveTo(-rx, 0); c.quadraticCurveTo(-rx * .1, -ry * 1.9, rx, 0); c.quadraticCurveTo(rx * .1, ry * 1.6, -rx, 0); c.closePath() };
  if (glow) { const g = c.createRadialGradient(0, 0, 0, 0, 0, rx * 2.4); g.addColorStop(0, `rgba(215,230,255,${.42 * glow})`); g.addColorStop(1, 'rgba(215,230,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx * 2.4, 0, 7); c.fill() }
  al(); c.fillStyle = '#0a0a0d'; c.fill();
  c.save(); al(); c.clip();
  const g2 = c.createLinearGradient(0, -ry, 0, ry); g2.addColorStop(0, 'rgba(70,80,100,.0)'); g2.addColorStop(1, 'rgba(90,100,125,.35)'); c.fillStyle = g2; c.fillRect(-rx, -ry * 2, rx * 2, ry * 4);   // reflexo frio embaixo
  if (bl < .7) { c.fillStyle = 'rgba(255,255,255,.85)'; c.beginPath(); c.ellipse(rx * .22 + lk[0] * rx * .18, -ry * .3 + lk[1] * ry * .15, Math.max(1.6, rx * .16), Math.max(1.2, ry * .2), 0, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.4)'; c.beginPath(); c.arc(-rx * .3, ry * .25, Math.max(.9, rx * .07), 0, 7); c.fill() }
  if (bl > .02) { c.fillStyle = CR_SKIN; c.fillRect(-rx - 2, -ry * 2, rx * 2 + 4, ry * 2.1 * bl + ry * .05); c.strokeStyle = 'rgba(20,20,24,.8)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-rx, -ry * 2 + ry * 2.1 * bl); c.lineTo(rx, -ry * 2 + ry * 2.1 * bl); c.stroke() }
  c.restore();
  al(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke();
  c.restore();
}

// ---- cabeca: perfil (face 0) que gira ate ficar de frente para a camera (face 1); origem no fim do pescoco
const CR_HEAD_S = [[-12, -2], [-18, -26], [12, -44], [52, -32], [80, -17], [96, -4], [86, 8], [52, 14], [16, 13]];
const CR_HEAD_F = [[6, -2], [8, -26], [38, -44], [68, -26], [70, -2], [58, 18], [38, 30], [18, 18], [8, 8]];
function crHead(c, p, t, f, bl) {
  const P = CR_HEAD_S.map((q, i) => [lerp(q[0], CR_HEAD_F[i][0], f), lerp(q[1], CR_HEAD_F[i][1], f)]);
  const lk = p.look || [0, 0], jaw = clamp(p.jaw || 0);
  c.fillStyle = CR_SKIN; c.strokeStyle = INK; c.lineWidth = 4.6; c.lineJoin = 'round';
  c.beginPath(); crSmooth(c, P); c.fill();
  const hg = c.createRadialGradient(lerp(24, 38, f), -30, 4, lerp(36, 38, f), -6, 60); hg.addColorStop(0, 'rgba(255,255,255,.32)'); hg.addColorStop(1, 'rgba(0,0,0,.18)'); c.fillStyle = hg; c.fill();
  c.save(); c.clip();
  // dobras do cranio e a crista do meio (aparece com a cabeca de frente)
  c.strokeStyle = 'rgba(60,60,58,.35)'; c.lineWidth = 2;
  if (f < .9) for (const [a, b] of [[[-4, -30], [26, -38]], [[0, -20], [24, -27]]]) { c.globalAlpha = 1 - f; c.beginPath(); c.moveTo(a[0], a[1]); c.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 4, b[0], b[1]); c.stroke() }
  c.globalAlpha = f; c.beginPath(); c.moveTo(38, -42); c.quadraticCurveTo(39, -30, 38, -18); c.stroke(); c.globalAlpha = 1;
  // manchas pequenas
  c.fillStyle = 'rgba(70,68,64,.28)'; for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(lerp(6 + hsh(i + 40) * 50, 12 + hsh(i + 40) * 52, f), -28 + hsh(i + 50) * 14, 1.6 + hsh(i + 60) * 1.4, 1.1, .4, 0, 7); c.fill() }
  // olhos: o de perto desliza para a esquerda; o de longe surge de tras do focinho
  const fe = crSs((f - .15) / .7);
  crEye(c, lerp(46, 24, f), lerp(-15, -8, f), lerp(17, 13, f), lerp(9, 8.4, f), lerp(.22, .45, f), bl, lk, p.eyeGlow || 0);
  crEye(c, lerp(72, 52, fe), lerp(-15, -8, fe), 13 * fe, 8.4, lerp(-.1, -.45, fe), bl, lk, (p.eyeGlow || 0) * fe);
  // narinas e boca fina
  c.fillStyle = 'rgba(25,25,28,.85)';
  if (f < .6) { c.globalAlpha = 1 - f / .6; c.beginPath(); c.ellipse(88, -6, 2.6, 1.6, .3, 0, 7); c.fill() }
  c.globalAlpha = crSs((f - .4) / .5); for (const x of [33, 43]) { c.beginPath(); c.ellipse(x, 13, 1.8, 2.4, 0, 0, 7); c.fill() } c.globalAlpha = 1;
  c.strokeStyle = 'rgba(25,25,28,.75)'; c.lineWidth = 2.4; c.beginPath();
  c.moveTo(lerp(58, 28, f), lerp(8, 22, f)); c.quadraticCurveTo(lerp(74, 38, f), lerp(12, 24, f) + jaw * 6, lerp(90, 48, f), lerp(4, 22, f)); c.stroke();
  c.restore();
  c.beginPath(); crSmooth(c, P); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke();
}

function drawCreature(c, p, t, o = {}) {
  const k = clamp(p.k ?? 0), run = clamp(p.run || 0), cr = clamp(p.crouch ?? 0), rear = clamp(p.rear || 0), nk0 = clamp(p.neck ?? .5);
  const still = clamp(p.still || 0), mv = Math.max(k, run), mic = (1 - still) * (1 - .7 * mv), f = crSs(p.face || 0);
  const br = Math.sin(t * (1.9 + run * 3)) * 2.4 * (p.breath ?? 1) * (1 - still * .5);
  // marcha: andar em sequencia lateral; correr em galope (tras, tras, frente, frente)
  const D = lerp(210, 520, run), beta = lerp(.66, .4, run), dist = (p.ph || 0) * .98 * 285 / 1.75, cyc = dist / D;
  const half = D * beta / 2 * mv, lift = lerp(26, 50, run) * mv;
  const off = { rf: lerp(.5, 0, run), rn: lerp(0, .1, run), ff: lerp(.75, .5, run), fn: lerp(.25, .6, run) };
  const foot = (o0, base) => { const u = crFrac(cyc + o0); let x, up = 0, sw = 0, st = 1;
    if (u < beta) { st = u / beta; x = half - 2 * half * st } else { sw = (u - beta) / (1 - beta); x = -half + 2 * half * crSs(sw); up = Math.sin(sw * Math.PI) * lift }
    return { x: base + x, y: -up, sw: sw * mv, st, on: u < beta || mv < .01 } };
  const bob = mv * lerp(3, 10, run) * Math.cos(cyc * Math.PI * (run > .5 ? 2 : 4)), flex = run * 20 * Math.sin(cyc * Math.PI * 2);
  // micro-movimentos de quem observa: o peso troca devagar; a cabeca segura e depois vira um pouco, rapido (como um passaro)
  const sacc = s => { const v = t / 1.65 + s * 7.3, i = Math.floor(v), e = crSs((v - i) / .1); return lerp(hsh(i * 3 + s * 11), hsh(i * 3 + 3 + s * 11), e) - .5 };
  const shift = (p.shift || 0) * 12 + mic * 4 * Math.sin(t * .43);
  // corpo: quadril H e ombro S
  const H = [-132 + shift - flex * .5, -170 + cr * 56 + run * 8 + bob], S0 = [52 + shift + flex * .5, -165 + cr * 66 + run * 16 + bob * 1.2];
  const ra = -rear * 24 * D2R, S = [H[0] + (S0[0] - H[0]) * Math.cos(ra) - (S0[1] - H[1]) * Math.sin(ra), H[1] + (S0[0] - H[0]) * Math.sin(ra) + (S0[1] - H[1]) * Math.cos(ra)];
  const L = u => [lerp(H[0], S[0], u), lerp(H[1], S[1], u)], ad = (q, dx, dy) => [q[0] + dx, q[1] + dy];
  // pes: base de cada pata (sem a troca de peso, para os pes ficarem plantados)
  const rbF = -122 - run * 10, fbF = 112 + run * 24;
  const Rf = foot(off.rf, rbF - 10), Rn = foot(off.rn, rbF + 6), Ff = foot(off.ff, fbF - 12), Fn = foot(off.fn, fbF + 4);
  const scap = mv * 7 * Math.max(Fn.on ? Math.sin(Fn.st * Math.PI) : 0, Ff.on ? Math.sin(Ff.st * Math.PI) * .6 : 0);

  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  // sombra: mancha macia sob o corpo e contato de cada pe
  if (!o.noShadow) { c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse((H[0] + S[0]) / 2 + 24, 2, 200, 12, 0, 0, 7); c.fill() }
  for (const F of [Rf, Rn, Ff, Fn]) { const a = .4 * clamp(1 + F.y / 22); if (a > .01) { c.save(); c.translate(F.x + 14, 2); c.scale(1, .28); const g = c.createRadialGradient(0, 0, 0, 0, 0, 30); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 30, 0, 7); c.fill(); c.restore() } }

  // ---- patas: coxa (joelho p/ frente), canela (jarrete p/ tras), pe comprido; braco (cotovelo p/ tras), antebraco longo, dedos compridos
  const rearG = (hx, hy, F, sc) => {
    const push = F.on ? clamp((F.st - .62) / .38) * mv : 1 - crSs(F.sw * 1.6), ma = (24 + 34 * push * mv - cr * 10) * D2R;
    const ball = [F.x, F.y - 6], hock = [ball[0] - Math.sin(ma) * 58 * sc, ball[1] - Math.cos(ma) * 58 * sc];
    const [a1, a2] = ik(hx, hy, hock[0], hock[1], 84 * sc, 84 * sc, 1), kn = seg(c, hx, hy, a1, 84 * sc), hk = seg(c, kn[0], kn[1], a1 + a2, 84 * sc);
    const ta = 30 * Math.sin(F.sw * Math.PI) * D2R, tip = (d, dy) => [ball[0] + Math.cos(ta) * d, ball[1] + 4 + dy + Math.sin(ta) * d];
    return { up: () => crCaps(c, hx, hy, 26 * sc, kn[0], kn[1], 11 * sc), kn, mus: () => { c.moveTo(hx + 20, hy - 16); c.quadraticCurveTo(kn[0] + 24, (hy + kn[1]) / 2, kn[0] + 10, kn[1] - 4) },
      low: [() => crChain(c, [[kn[0], kn[1], 11 * sc], [hk[0], hk[1], 7.5 * sc], [ball[0], ball[1], 6 * sc]]), () => crChain(c, [[ball[0], ball[1], 5.5], [...tip(30, -1), 2.6]]), () => crChain(c, [[ball[0], ball[1] + 1, 5], [...tip(38, 1), 2.4]])] };
  };
  const frontG = (sx, sy, F, sc) => {
    const wr = [F.x - 12, F.y - 15], [a1, a2] = ik(sx, sy, wr[0], wr[1], 92 * sc, 106 * sc, -1), el = seg(c, sx, sy, a1, 92 * sc), w2 = seg(c, el[0], el[1], a1 + a2, 106 * sc);
    const fa = 50 * Math.sin(F.sw * Math.PI) * D2R, pl = [w2[0] + 10, w2[1] + 11], fg = (d, dy) => [pl[0] + Math.cos(fa) * d, pl[1] + dy + Math.sin(fa) * d];
    return { up: () => crCaps(c, sx, sy, 20 * sc, el[0], el[1], 10 * sc), kn: el, mus: () => { c.moveTo(sx - 16, sy - 10); c.quadraticCurveTo(el[0] - 14, (sy + el[1]) / 2, el[0] - 9, el[1] - 2) },
      low: [() => crChain(c, [[el[0], el[1], 10 * sc], [w2[0], w2[1], 6.5 * sc], [pl[0], pl[1], 6 * sc]]), () => crChain(c, [[pl[0], pl[1], 4.4], [...fg(42, -1), 2.2]]),
        () => crChain(c, [[pl[0], pl[1] + 1, 4.2], [...fg(52, 2), 2]]), () => crChain(c, [[pl[0] - 4, pl[1] + 1, 3.8], [pl[0] - 20, pl[1] + 4, 2]])] };
  };
  const rF = rearG(H[0] - 10, H[1] + 4, Rf, .98), fF = frontG(S[0] - 10, S[1] + 6, Ff, .98);
  crInk(c, [rF.up, ...rF.low], CR_FAR, H[1] - 20, 4, .9); crInk(c, [fF.up, ...fF.low], CR_FAR, S[1] - 20, 4, .9);

  // ---- corpo + espinho do rabo + pescoco + raiz das patas de ca (um so contorno)
  const sway = mic * 3 * Math.sin(t * .8) + run * 6 * Math.sin(cyc * Math.PI * 2);
  const body = [ad(H, -44, -20), ad(H, -14, -38), ad(L(.42), 0, -66 - br), ad(S, -14, -46 - scap), ad(S, 24, -34),
    ad(S, 42, 6), ad(S, 6, 56 + br * .3), ad(L(.4), 10, 26 + br * .5), ad(H, 34, 24), ad(H, -4, 36), ad(H, -40, 16)];
  const TT = ad(H, -116, 4 + sway);
  const tail = () => { const a = ad(H, -32, -20), b = ad(H, -32, 10); c.moveTo(a[0], a[1]); c.quadraticCurveTo(H[0] - 74, H[1] - 8 + sway * .5, TT[0], TT[1]); c.quadraticCurveTo(H[0] - 74, H[1] + 12 + sway * .5, b[0], b[1]); c.closePath() };
  const nk = lerp(nk0, .2, run), Q0 = ad(S, 14, -16);
  const N = [S[0] + 112 + nk * 26 + run * 40 + (p.headX || 0) + mic * sacc(.37) * 5, S[1] - 46 - nk * 52 + cr * 28 + run * 34 + (p.headY || 0)];
  const Qc = [(Q0[0] + N[0]) / 2 + 2, (Q0[1] + N[1]) / 2 - 16];
  const nP = u => { const v = 1 - u; return [v * v * Q0[0] + 2 * v * u * Qc[0] + u * u * N[0], v * v * Q0[1] + 2 * v * u * Qc[1] + u * u * N[1]] };
  const neck = () => { const P = []; for (let i = 0; i <= 6; i++) P.push([...nP(i / 6), lerp(29, 13, Math.sqrt(i / 6))]); crChain(c, P) };
  const rN = rearG(H[0] + 6, H[1] + 10, Rn, 1), fN = frontG(S[0] + 4, S[1] + 12, Fn, 1);
  const top = Math.min(H[1] - 40, L(.42)[1] - 66, N[1]) - 6, bot = S[1] + 60, bodyP = () => crSmooth(c, body);
  crInk(c, [rN.up, fN.up, tail, neck, bodyP], CR_SKIN, top, bot);
  // detalhes discretos: musculos das patas, omoplata, costelas, osso do quadril, crista da coluna, manchas
  c.save(); c.beginPath(); bodyP(); c.clip();
  const rg = c.createRadialGradient(L(.4)[0], L(.4)[1] - 50, 6, L(.4)[0], L(.4)[1] - 30, 150); rg.addColorStop(0, 'rgba(255,255,255,.16)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = rg; c.fillRect(H[0] - 80, top, 420, 220);
  c.strokeStyle = 'rgba(50,50,48,.3)'; c.lineWidth = 2.4; for (const u of [rN.mus, fN.mus]) { c.beginPath(); u(); c.stroke() }
  c.strokeStyle = 'rgba(50,50,48,.3)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(S[0] - 42, S[1] - 40 - scap); c.quadraticCurveTo(S[0] - 22, S[1] - 6, S[0] - 4, S[1] + 10); c.stroke();          // omoplata
  for (let i = 0; i < 4; i++) { const x = S[0] - 40 - i * 16, y = S[1] + 4 + i * 2; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 6, y + 22, x + 2, y + 44 - i * 4); c.stroke() }   // costelas
  c.beginPath(); c.arc(H[0] - 2, H[1] - 8, 20, -2.7, -.7); c.stroke();                                                                     // quadril
  c.fillStyle = 'rgba(70,68,64,.28)';
  for (let i = 0; i < 14; i++) { const u = hsh(i + 7), q = L(-.15 + u * 1.25), y = q[1] - 40 + hsh(i + 23) * 70; c.beginPath(); c.ellipse(q[0], y, 1.6 + hsh(i + 3) * 2.2, 1 + hsh(i + 5) * 1.4, hsh(i) * 3, 0, 7); c.fill() }
  c.fillStyle = 'rgba(60,60,56,.32)'; for (let i = 0; i < 7; i++) { const u = .22 + i * .11, q = L(u), y = q[1] - 46 - Math.sin(clamp(u * 1.15) * Math.PI) * 20 - br * .8; c.beginPath(); c.ellipse(q[0], y + 8, 3, 2, 0, 0, 7); c.fill() }   // vertebras
  c.restore();
  c.save(); c.beginPath(); neck(); c.clip(); c.strokeStyle = 'rgba(50,50,48,.26)'; c.lineWidth = 2;   // pregas do pescoco
  for (let i = 0; i < 3; i++) { const [x, y] = nP(.3 + i * .16); c.beginPath(); c.moveTo(x - 8, y + 6); c.quadraticCurveTo(x, y + 15, x + 10, y + 11); c.stroke() }
  c.restore();

  // ---- o resto das patas do lado de ca (joelho/cotovelo para baixo)
  crInk(c, rN.low, CR_SKIN, rN.kn[1] - 10, 4, .9);
  crInk(c, fN.low, CR_SKIN, fN.kn[1] - 10, 4, .9);
  c.strokeStyle = 'rgba(40,40,38,.3)'; c.lineWidth = 2; c.beginPath(); c.arc(rN.kn[0], rN.kn[1], 7, -1.2, 1.2); c.stroke(); c.beginPath(); c.arc(fN.kn[0], fN.kn[1], 7, 1.9, 4.4); c.stroke();

  // ---- cabeca (pequena), com a inclinacao curiosa em torno do proprio centro
  const autoBl = (() => { const v = t / 5.3 + .37, i = Math.floor(v), ph = (v - i) * 5.3 - hsh(i + 91) * 2.5; return ph > 0 && ph < .32 ? Math.sin(ph / .32 * Math.PI) : 0 })();
  const bl = Math.max(clamp(p.blink || 0), autoBl * (p.noAutoBlink ? 0 : 1)), lk = p.look || [0, 0];
  const pitch = 8 - (nk - .5) * 10 + cr * 8 + lk[1] * 8 + run * 12 + mic * sacc(0) * 7 + (p.headR || 0);
  c.save(); c.translate(N[0], N[1]); c.scale(CR_HS, CR_HS); c.rotate(pitch * (1 - f * .7) * D2R);
  const cx = lerp(40, 38, f), cy = lerp(-12, -6, f); c.translate(cx, cy); c.rotate(((p.tiltH || 0) + mic * sacc(.61) * 5 * f) * D2R); c.translate(-cx, -cy);
  crHead(c, p, t, f, bl);
  c.restore();
  c.restore();
}
// pose base da criatura (os micro-movimentos de observacao ja estao no desenho)
function crPose(o = {}) { return { k: 0, ph: 0, tiltH: 0, neck: .5, crouch: .2, rear: 0, look: [0, 0], ...o } }

// ---- vistas de frente e de costas (folha de referencia e planos frontais)
function drawCreatureFB(c, p, t, back) {
  const br = Math.sin(t * 1.9) * 2.4, q = clamp(p.crouch || 0) * 40;
  c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(0, 2, 150, 14, 0, 0, 7); c.fill();
  const limb = (P, col, extra = []) => crInk(c, [() => crChain(c, P), ...extra], col, P[0][1] - 20, 4, .9);
  const hand = (x, s, col, n = 4, L = 22) => crInk(c, [-1, -.35, .3, 1].slice(0, n).map(d => () => crChain(c, [[x, -7, 6], [x + s * (10 + d * L), 2, 2.4]])), col, -14, 4, .5);
  if (!back) {
    // de frente: costas arqueadas atras da cabeca, peito estreito, patas da frente abertas com os cotovelos para fora
    for (const s of [-1, 1]) { limb([[s * 34, -150 + q, 20], [s * 58, -100 + q * .6, 10], [s * 52, -48, 7], [s * 48, -6, 5.5]], CR_FAR); hand(s * 48, s, CR_FAR, 3, 14) }
    const hump = [[-66, -196 + q], [-40, -228 - br + q], [0, -238 - br + q], [40, -228 - br + q], [66, -196 + q], [0, -170 + q]];
    crInk(c, [() => crSmooth(c, hump)], CR_FAR, -238 + q, -170 + q, .8);
    for (const s of [-1, 1]) { limb([[s * 44, -168 + q, 20], [s * 100, -104 + q * .5, 10], [s * 86, -16, 6.5]], CR_SKIN); hand(s * 86, s, CR_SKIN) }
    const chest = [[-50, -186 + q], [0, -198 + q], [50, -186 + q], [42, -132 + q], [0, -102 + q], [-42, -132 + q]];
    crInk(c, [() => crSmooth(c, chest), () => crChain(c, [[0, -180 + q, 26], [0, -200 + q, 15]])], CR_SKIN, -200 + q, -102 + q);
    c.save(); c.beginPath(); crSmooth(c, chest); c.clip(); c.strokeStyle = 'rgba(50,50,48,.3)'; c.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 10, -156 + i * 14 + q); c.quadraticCurveTo(s * 28, -146 + i * 14 + q, s * 40, -128 + i * 11 + q); c.stroke() }
    for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 40, -176 + q, 16, s > 0 ? 1.2 : 1.9, s > 0 ? 2.6 : 3.3); c.stroke() }
    c.restore();
    c.save(); c.translate(-38 * CR_HS, -212 + q); c.scale(CR_HS, CR_HS); c.translate(38, 0); c.rotate((p.tiltH || 0) * D2R); c.translate(-38, 0); crHead(c, { look: [0, 0], ...p }, t, 1, clamp(p.blink || 0)); c.restore();
  } else {
    // de costas: patas da frente mais longe, topo do cranio aparecendo, ancas e pes compridos na frente, espinho do rabo
    for (const s of [-1, 1]) { limb([[s * 44, -164 + q, 18], [s * 100, -98 + q * .5, 10], [s * 84, -16, 6.5]], CR_FAR); hand(s * 84, s, CR_FAR, 3, 16) }
    c.save(); c.translate(0, -226 + q); c.scale(CR_HS, CR_HS);
    c.beginPath(); crSmooth(c, [[-26, 4], [-24, -18], [0, -32], [24, -18], [26, 4], [0, 12]]); c.fillStyle = CR_FAR; c.fill(); c.strokeStyle = INK; c.lineWidth = 4.6; c.stroke();
    c.strokeStyle = 'rgba(50,50,48,.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, 6); c.stroke(); c.restore();
    for (const s of [-1, 1]) limb([[s * 52, -150 + q, 28], [s * 66, -104 + q * .6, 12], [s * 72, -56, 8.5], [s * 64, -8, 6.5]], CR_SKIN, [-.5, .5].map(d => () => crChain(c, [[s * 64, -6, 5.5], [s * (64 + d * 10), 3, 2.6]])));
    const rump = [[-74, -176 + q], [-44, -212 - br + q], [0, -222 - br + q], [44, -212 - br + q], [74, -176 + q], [62, -124 + q], [0, -108 + q], [-62, -124 + q]];
    crInk(c, [() => crSmooth(c, rump)], CR_SKIN, -222 + q, -108 + q);
    c.save(); c.beginPath(); crSmooth(c, rump); c.clip(); c.fillStyle = 'rgba(60,60,56,.38)';
    for (let i = 0; i < 5; i++) { c.beginPath(); c.ellipse(0, -214 + i * 11 + q, 3.6 - i * .3, 2.4, 0, 0, 7); c.fill() }
    c.strokeStyle = 'rgba(50,50,48,.3)'; c.lineWidth = 2.2; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 20, -200 + q); c.quadraticCurveTo(s * 56, -196 + q, s * 64, -150 + q); c.stroke() }
    c.restore();
    // espinho do rabo apontando para a camera (encurtado pela perspectiva)
    const T0 = -160 + q;
    crInk(c, [() => { c.moveTo(-15, T0 - 6); c.quadraticCurveTo(-7, T0 + 10, 0, T0 + 26); c.quadraticCurveTo(7, T0 + 10, 15, T0 - 6); c.quadraticCurveTo(0, T0 - 16, -15, T0 - 6); c.closePath() }], CR_SKIN, T0 - 16, T0 + 26, 1.2);
  }
  c.restore();
}
