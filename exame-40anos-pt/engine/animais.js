// ===================== A REVOLTA DOS ANIMAIS: base do episodio (elenco, camera, efeitos) =====================
// Entra depois do cena.js e antes das cenas (cena1.js .. cena8.js).
// Animais: rig6.js (MAR gato Maranhao, JUL cobra Julia, ELF elefante, ONC_ onca, PAPA papagaio). Humanos: P(ch, at, T, o).
// Regras do pedido: olhos vermelhos e fogo SO na revolta (cena 2); abertura epica SO na cena 1; nada de linhas de quadrinho
// por cima dos personagens (sem linhas de velocidade nem marcas de susto: vento, poeira e pedras no lugar).

// zooms rapidos das piadas (polish.js): cada cena acrescenta [T da palavra, quem, zoom, opcoes]; sem 'ln' (linhas de velocidade)
var PUNCH_EP = [];

// ---------------- elenco humano ----------------
// P(ch, at, T, o): o.p = pose (POSE.x()), o.ex = expressao, o.turn, o.dir (1 olha para a direita), o.look = [x, y],
//   o.hold / o.holdB = objeto na mao, o.q = campos extras da pose, o.A = opcoes do A().
function P(ch, at, T, o = {}) {
  const q = { ex: o.ex || 'neutral', turn: o.turn ?? .25 };
  if (o.look) q.look = o.look; if (o.hold) q.hold = o.hold; if (o.holdB) q.holdB = o.holdB;
  return A(ch, at, pose(o.p || POSE.idle(), q, o.q || {}), { T, dir: o.dir ?? 1, ...(o.A || {}) });
}
const IT = (at, T, o) => P('itham', at, T, o), GU = (at, T, o) => P('gustavo', at, T, o), ZE = (at, T, o) => P('seuze', at, T, o), PRF = (at, T, o) => P('prefeito', at, T, o);
// camera de um enquadramento a outro: k = [x, y, z (altura no mundo), zoom, dx, dy] (dx/dy em pixels do cenario)
function CAM(n, k0, k1 = k0, e = eio) { return dolly(() => camOn(n, ...k0), () => camOn(n, ...k1), e) }
const MID = (a, b, k = .5) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const SIT = (o = {}) => ({ ...CHAIR_SIT, air: 22, ...o });
// risada (ombros sacodem, olhos fechados, boca aberta)
function riso(lt, k = 1) {
  return { ex: 'laugh', squash: .28 * Math.sin(lt * 21) * k, tilt: (-5 + 3 * Math.sin(lt * 9)) * k, headY: 3.5 * Math.sin(lt * 21) * k, mouth: (.45 + .35 * Math.abs(Math.sin(lt * 15))) * k, lean: -4 * k };
}
const gapD = id => GAPS.find(g => g[2] == id)[1];
// figurantes parados: [ch, x, y, dir, expressao, objeto, pose(t)]
function EXTRAS(n, T, list) {
  return list.map(([ch, x, y, dir, ex, hold, p], i) => A(ch, [x, y], pose(p ? p(CLK + i) : POSE.idle(), { ex: ex || 'neutral', turn: .3 }, hold ? { hold } : {}), { T, dir, autoTalk: 0, seed: 11 + i * 7 }));
}
// figurantes andando/correndo entre dois pontos, ida e volta: [ch, x0, y0, x1, y1, m/s, fase, objeto, corrida, expressao, bracos]
function WALKERS(n, T, list) {
  return list.map(([ch, x0, y0, x1, y1, sp, ph, hold, run, ex, arms], i) => {
    const L = Math.hypot(x1 - x0, y1 - y0), u = ((CLK * sp / L + ph) % 2 + 2) % 2, k = u < 1 ? u : 2 - u, x = lerp(x0, x1, k), y = lerp(y0, y1, k);
    const fw = u < 1, a = fw ? [x0, y0] : [x1, y1], b = fw ? [x1, y1] : [x0, y0];
    return A(ch, [x, y], pose(walkPose(CLK * sp / .98 * (run ? .62 : 1) + i * .37, 1, run || 0), { ex: ex || 'neutral' }, hold ? { hold } : {}, arms || {}), { T, dir: sdir(n, a, b), autoTalk: 0, seed: 23 + i * 5 });
  });
}
const UP = (k = 1) => ({ look: [.2 * k, -.9 * k], headY: -4 * k, tilt: -8 * k });

// ---------------- Gustavo e Itham: gestos de personalidade ----------------
// Gustavo: mao delicada perto do rosto, a outra na cintura; aceno de dedinhos; mao no peito (desmaio); rodopio
const GUP = {
  flirt: (t = 0) => ({ b: TG(-34, -22, -1), f: TG(26 + 3 * Math.sin(t * 3), -150 + 4 * Math.sin(t * 2), 1), tilt: 8 + 2 * Math.sin(t * 1.7), lean: -3 }),
  wave: (t = 0) => ({ b: TG(-34, -22, -1), f: TG(66 + 8 * Math.sin(t * 11), -176 + 5 * Math.sin(t * 11 + 1), -1), tilt: 6 }),
  swoon: (t = 0) => ({ b: TG(-60, -170, 1), f: TG(10, -120, 1), tilt: -10, lean: -8, over: 'f' }),
  hips: () => ({ b: TG(-34, -22, -1), f: TG(34, -22, 1), lean: -2, tilt: 5 }),
  fan: (t = 0) => ({ b: TG(-34, -22, -1), f: TG(48 + 10 * Math.sin(t * 14), -128 + 6 * Math.sin(t * 14), -1), tilt: 7 }),
  clap: (t = 0) => ({ b: TG(18 + 6 * Math.sin(t * 16), -96, -1), f: TG(30 - 6 * Math.sin(t * 16), -100, 1), tilt: 6 }),
};
// Itham irritado: revira os olhos (olhar para cima e cabeca de lado), testa franzida, grito com o dedo apontado
const ROLL = (k = 1) => ({ look: [.3 * k, -1 * k], tilt: -7 * k, headY: -2 * k });

// olhar de um animal para um ponto do mundo: devolve look [x, y] na direcao do ponto (dir = lado em que o animal olha)
function aLook(n, from, to, dir = 1) { const a = proj(n, from[0], from[1], from[2] || 0), b = proj(n, to[0], to[1], to[2] || 0); return [clamp((b[0] - a[0]) / 300, -1, 1) * dir, clamp((b[1] - a[1]) / 300, -1, 1)] }

// ---------------- objetos de mao novos ----------------
const _drawPropA = drawProp2;
drawProp2 = function (c, kind, t, side) {
  if (_drawPropA(c, kind, t, side)) return true;
  c.strokeStyle = INK; c.lineWidth = 3.5; c.lineJoin = 'round'; c.lineCap = 'round';
  if (kind == 'racao') {   // pacote de racao do gato (azul, gato desenhado)
    c.save(); c.rotate(-.15); c.fillStyle = '#2f7fe0'; c.beginPath(); c.roundRect(-22, -66, 44, 70, 6); c.fill(); c.stroke();
    c.fillStyle = '#ffd23f'; c.beginPath(); c.roundRect(-16, -50, 32, 22, 4); c.fill(); c.stroke();
    c.fillStyle = '#f39a3d'; c.beginPath(); c.arc(0, -16, 9, 0, 7); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, -23); c.lineTo(s * 9, -30); c.lineTo(s * 9, -20); c.closePath(); c.fill(); c.stroke() }
    c.fillStyle = '#c96a2c'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(-12 + i * 8, -60, 3, 0, 7); c.fill() } c.restore(); return true;
  }
  if (kind == 'vassoura') {   // vassoura de guerra (morador)
    c.save(); c.rotate(-.35); c.strokeStyle = INK; c.lineWidth = 8; c.beginPath(); c.moveTo(0, 60); c.lineTo(0, -120); c.stroke(); c.strokeStyle = '#c98a4a'; c.lineWidth = 4.5; c.stroke();
    c.fillStyle = '#f2c94c'; c.strokeStyle = INK; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-16, -120); c.lineTo(16, -120); c.lineTo(24, -168); c.lineTo(-24, -168); c.closePath(); c.fill(); c.stroke(); c.restore(); return true;
  }
  if (kind == 'panela') {   // panela de bater (moradora)
    c.save(); c.fillStyle = '#9aa7b8'; c.beginPath(); c.ellipse(0, -10, 26, 18, 0, 0, 7); c.fill(); c.stroke(); c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(20, -14); c.lineTo(52, -28); c.stroke(); c.strokeStyle = '#3a3438'; c.lineWidth = 3.5; c.stroke(); c.restore(); return true;
  }
  if (kind == 'jornal') {   // jornal aberto (Seu Ze no banheiro): folha cinza-clara com manchete e colunas
    c.save(); c.rotate(-.08); c.fillStyle = '#f4f1e8'; c.beginPath(); c.roundRect(-58, -78, 116, 82, 3); c.fill(); c.stroke();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -78); c.lineTo(0, 4); c.stroke();
    c.fillStyle = '#3a3a44'; c.fillRect(-50, -70, 42, 9); c.fillRect(8, -70, 42, 9); c.fillStyle = '#9fb4d6'; c.fillRect(-50, -56, 20, 16);
    c.strokeStyle = '#8a8a94'; c.lineWidth = 2.2; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-26, -52 + i * 9); c.lineTo(-8, -52 + i * 9); c.moveTo(8, -54 + i * 10); c.lineTo(50, -54 + i * 10); c.stroke() }
    c.restore(); return true;
  }
  if (kind == 'leque') {   // leque do Gustavo (roxo com bolinhas)
    c.save(); c.rotate(-.5 + Math.sin(t * 14) * .25); c.fillStyle = '#c86ff0'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 46, -2.6, -.5); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#ffe3f6'; for (let i = 0; i < 5; i++) { const an = -2.4 + i * .45; c.beginPath(); c.arc(Math.cos(an) * 32, Math.sin(an) * 32, 4, 0, 7); c.fill() } c.restore(); return true;
  }
  return false;
};

// ---------------- efeitos: FOGO da revolta (so cena 2) ----------------
// fogo atras de um ponto do mundo: at = [x, y, z], h = altura em metros, k = 0..1 (cresce), t = relogio
function fireFX(n, at, h, k, t) {
  if (k <= .01) return;
  const p = proj(n, at[0], at[1], at[2] || 0), m = pxm(n, at[0], at[1]) * h * k, w = m * .9;
  X.save(); X.translate(p[0], p[1]);
  // brilho no chao e na parede (aditivo)
  X.globalCompositeOperation = 'lighter';
  const g = X.createRadialGradient(0, -m * .4, m * .05, 0, -m * .4, m * 1.3); g.addColorStop(0, `rgba(255,150,40,${.55 * k})`); g.addColorStop(.5, `rgba(255,70,20,${.22 * k})`); g.addColorStop(1, 'rgba(255,40,0,0)');
  X.fillStyle = g; X.fillRect(-m * 1.4, -m * 1.8, m * 2.8, m * 2.2);
  X.globalCompositeOperation = 'source-over';
  // tres camadas de linguas de fogo (vermelho, laranja, amarelo), contorno preto so na de fora (estilo toon)
  const L = [['#e8322f', 1, 1], ['#ff8a1c', .74, 0], ['#ffd23f', .46, 0]];
  for (const [col, s, ol] of L) {
    X.beginPath(); const N = 9;
    X.moveTo(-w * s * .62, 0);
    for (let i = 0; i <= N; i++) {
      const u = i / N, x = (-.62 + 1.24 * u) * w * s, env = Math.sin(u * Math.PI);
      const hh = m * s * (.45 + .55 * env) * (.75 + .25 * noise1(t * 3.2 + i * 1.7, i)) * (i % 2 ? .62 : 1);
      const sway = noise1(t * 2.1 + i, 7 + i) * w * .12;
      if (i % 2 == 0) X.quadraticCurveTo(x - w * s * .1 + sway * .5, -hh * .55, x + sway, -hh);
      else X.quadraticCurveTo(x + sway * .4, -hh * .7, x + w * s * .04, -hh * .82);
    }
    X.lineTo(w * s * .62, 0); X.quadraticCurveTo(0, m * .06 * s, -w * s * .62, 0); X.closePath();
    X.fillStyle = col; X.fill(); if (ol) { X.lineWidth = Math.max(3, m * .012); X.strokeStyle = INK; X.lineJoin = 'round'; X.stroke() }
  }
  // brasas subindo
  for (let i = 0; i < 14; i++) {
    const u = ((t * (.5 + hsh(i) * .5) + hsh(i * 3.1)) % 1), x = (hsh(i * 7.3) - .5) * w * 1.1 + Math.sin(t * 3 + i) * w * .08, y = -m * (.2 + u * 1.25);
    X.globalAlpha = (1 - u) * k; X.fillStyle = i % 3 ? '#ffd23f' : '#ff8a1c'; X.beginPath(); X.arc(x, y, Math.max(2, m * .014) * (1 - u * .5), 0, 7); X.fill();
  }
  X.restore();
}
// a sala ganha a cor do fogo (multiplica vermelho-laranja e clareia em volta do gato); x, y em pixels da tela
function rageLight(k, x = W / 2, y = H * .6) {
  if (k <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgba(255,${Math.round(200 - 60 * k)},${Math.round(170 - 90 * k)},1)`; X.globalAlpha = .55 * k; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'lighter'; X.globalAlpha = 1; const g = X.createRadialGradient(x, y, 20, x, y, W * .55); g.addColorStop(0, `rgba(255,120,30,${.28 * k})`); g.addColorStop(1, 'rgba(255,60,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.restore();
}

// ---------------- efeitos: ABERTURA EPICA (so cena 1) ----------------
// sol enorme entre os dois (em pixels da tela): disco, brilho em aneis e raios que giram devagar
function bigSun(x, y, r, a = 1, t = 0) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter';
  const g = X.createRadialGradient(x, y, r * .2, x, y, r * 3.2); g.addColorStop(0, `rgba(255,250,225,${.95 * a})`); g.addColorStop(.18, `rgba(255,214,140,${.7 * a})`); g.addColorStop(.45, `rgba(255,140,70,${.28 * a})`); g.addColorStop(1, 'rgba(255,90,60,0)');
  X.fillStyle = g; X.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
  for (let i = 0; i < 18; i++) {   // raios
    const an = i / 18 * Math.PI * 2 + t * .08, wd = (.05 + hsh(i) * .05), L = r * (2.6 + hsh(i * 3) * 2.2);
    const rg = X.createRadialGradient(x, y, r * .8, x, y, L); rg.addColorStop(0, `rgba(255,230,170,${.32 * a})`); rg.addColorStop(1, 'rgba(255,170,100,0)');
    X.fillStyle = rg; X.beginPath(); X.moveTo(x, y); X.arc(x, y, L, an - wd, an + wd); X.closePath(); X.fill();
  }
  X.globalCompositeOperation = 'source-over';
  X.fillStyle = `rgba(255,252,236,${a})`; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill();
  X.restore();
}
// pedras e entulho voando (pixels da tela): cada pedra sai de (x0, y0) com velocidade e gira; k = intensidade
const ROCKS = Array.from({ length: 26 }, (_, i) => ({ x: hsh(i * 1.7) * 1920, y: 700 + hsh(i * 2.9) * 420, vx: (hsh(i * 4.1) - .5) * 260, vy: -120 - hsh(i * 5.3) * 340, s: 10 + hsh(i * 6.7) * 36, r: hsh(i * 8.1) * 6, w: (hsh(i * 9.9) - .5) * 4, c: ['#b9a58e', '#9c8a76', '#d8c6a8', '#7d6f62'][i % 4] }));
function rocksFX(t, k = 1, o = {}) {
  if (k <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const sp = o.sp ?? 1, oy = o.oy ?? 0;
  for (let i = 0; i < ROCKS.length; i++) {
    const R = ROCKS[i], tt = (t * sp + hsh(i * 3.3) * 6) % 6, x = R.x + R.vx * tt, y = R.y + oy + R.vy * tt * (o.up ?? 1) + 26 * tt * tt * (o.g ?? 0);
    if (y < -80 || y > 1180 || x < -80 || x > 2000) continue;
    X.save(); X.translate(x, y); X.rotate(R.r + R.w * tt); X.globalAlpha = k * clamp(tt / .3);
    X.beginPath(); for (let j = 0; j < 6; j++) { const an = j / 6 * Math.PI * 2, rr = R.s * (.7 + hsh(i * 11 + j) * .5); X.lineTo(Math.cos(an) * rr, Math.sin(an) * rr * .8) } X.closePath();
    X.fillStyle = R.c; X.fill(); X.lineWidth = 3; X.strokeStyle = INK; X.stroke();
    X.fillStyle = 'rgba(255,255,255,.25)'; X.beginPath(); X.ellipse(-R.s * .2, -R.s * .25, R.s * .3, R.s * .18, -.5, 0, 7); X.fill();
    X.restore();
  }
  X.restore();
}
// nuvens de poeira (pixels da tela): bolhas claras que crescem e somem; y0 = linha do chao
function dustFX(t, k = 1, y0 = H * .8, col = '236,206,170', n = 16) {
  if (k <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) {
    const L = 2.4 + hsh(i) * 1.6, u = ((t + hsh(i * 2.2) * L) % L) / L, x = hsh(i * 5.5) * 2100 - 90 + Math.sin(t * .6 + i) * 40 + (hsh(i * 7) - .5) * 160 * u;
    const y = y0 + (hsh(i * 3.7) - .3) * 140 - u * 120, r = 50 + hsh(i * 4.4) * 90 + u * 120;
    X.globalAlpha = k * .32 * Math.sin(u * Math.PI); const g = X.createRadialGradient(x, y, r * .2, x, y, r); g.addColorStop(0, `rgba(${col},1)`); g.addColorStop(1, `rgba(${col},0)`);
    X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill();
  }
  X.restore();
}
// riscos de vento (atras dos personagens: desenhar no 'under'): finos e translucidos, na direcao 'ang'
function windFX(t, k = 1, ang = 0, n = 22) {
  if (k <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.lineCap = 'round';
  const ca = Math.cos(ang), sa = Math.sin(ang);
  for (let i = 0; i < n; i++) {
    const u = ((t * (1.6 + hsh(i) * 1.2) + hsh(i * 3.3)) % 1), off = (hsh(i * 5.1) - .5) * 1400, len = 120 + hsh(i * 2.7) * 260;
    const cx = W / 2 + (u - .5) * 2600 * ca - off * sa, cy = H / 2 + (u - .5) * 2600 * sa + off * ca;
    X.globalAlpha = k * .35 * Math.sin(u * Math.PI); X.strokeStyle = '#fff6e8'; X.lineWidth = 2 + hsh(i * 7) * 3;
    X.beginPath(); X.moveTo(cx - ca * len / 2, cy - sa * len / 2); X.lineTo(cx + ca * len / 2, cy + sa * len / 2); X.stroke();
  }
  X.restore();
}
// cor de fim de tarde por cima (aquece e escurece as bordas)
function duskFX(a = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'soft-light'; X.fillStyle = `rgba(255,140,80,${.35 * a})`; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'source-over'; const g = X.createRadialGradient(W / 2, H * .45, H * .35, W / 2, H / 2, W * .7); g.addColorStop(0, 'rgba(60,20,40,0)'); g.addColorStop(1, `rgba(60,20,40,${.38 * a})`); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.restore();
}
// rebobinando (VHS): faixas deslocadas, linhas, cor lavada e o simbolo ◀◀
function rewindFX(lt, k = 1) {
  if (k <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < 5; i++) { const y = ((lt * (300 + i * 90) + hsh(i) * H) % (H + 80)) - 40, h = 14 + hsh(i * 3 + Math.floor(lt * 12)) * 40, dx = (hsh(i * 7 + Math.floor(lt * 20)) - .5) * 90 * k;
    X.drawImage(CV, 0, Math.max(0, y), W, h, dx, Math.max(0, y), W, h); X.fillStyle = `rgba(255,255,255,${.12 * k})`; X.fillRect(0, y, W, 3) }
  X.globalCompositeOperation = 'saturation'; X.fillStyle = `rgba(128,128,128,${.55 * k})`; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over';
  X.fillStyle = `rgba(0,0,0,${.12 * k})`; for (let y = 0; y < H; y += 6) X.fillRect(0, y, W, 2);
  X.globalAlpha = k * (Math.floor(lt * 3) % 2 ? .95 : .75); X.fillStyle = '#fff'; X.strokeStyle = INK; X.lineWidth = 5;
  for (const dx of [0, 46]) { X.beginPath(); X.moveTo(150 + dx, 90); X.lineTo(196 + dx, 62); X.lineTo(196 + dx, 118); X.closePath(); X.fill(); X.stroke() }
  X.font = '400 54px Anton'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 10; X.strokeText('REBOBINANDO', 270, 92); X.fillText('REBOBINANDO', 270, 92);
  X.restore();
}
// titulo do episodio
const EP_TIT = ['COMO SOBREVIVER', 'A UMA CIDADE ONDE', 'OS ANIMAIS', 'DECIDEM SE VINGAR', 'DOS HUMANOS?'];
function epTitleA(lt, a = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a;
  const sizes = [86, 86, 200, 96, 104], ys = [235, 330, 500, 665, 785], cols = ['#ffffff', '#ffffff', '#ffd23f', '#ffffff', '#ff8a3d'];
  EP_TIT.forEach((t, i) => { const k = clamp((lt - i * .13) / .22); if (k <= 0) return; const sc = 1 + (1 - backOut(k)) * .9;
    X.save(); X.translate(W / 2 + (i == 2 ? Math.sin(lt * 30) * 6 * Math.exp(-lt * 3) : 0), ys[i]); X.rotate(i == 2 ? -.03 : i == 3 ? .012 : 0); X.scale(sc, sc); X.globalAlpha = a * Math.min(1, k * 2);
    X.font = `400 ${sizes[i]}px Anton`; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
    X.lineWidth = sizes[i] * .22; X.strokeStyle = INK; X.strokeText(t, 0, 0); X.fillStyle = cols[i]; X.fillText(t, 0, 0); X.restore() });
  X.restore();
}
// cartela final: FIM
function fimCard(lt, d) {
  const a = clamp(lt / .4) * (1 - clamp((lt - d + .6) / .6)); if (a <= 0) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.fillStyle = '#1b1530'; X.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) { const x = hsh(i * 3.1) * W, y = hsh(i * 5.7) * H, s = 4 + hsh(i) * 10; sparkle(x, y, s * (.6 + .4 * Math.sin(lt * 3 + i)), a * .8) }
  const k = backOut(clamp((lt - .2) / .45)); X.translate(W / 2, H * .47); X.scale(k, k); X.rotate(-.04);
  X.font = '400 300px Anton'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 60; X.strokeStyle = INK; X.strokeText('FIM', 0, 0); X.fillStyle = '#ffd23f'; X.fillText('FIM', 0, 0);
  // patinhas do Maranhao andando por baixo
  X.rotate(.04); X.fillStyle = '#f39a3d'; X.strokeStyle = INK; X.lineWidth = 4;
  for (let i = 0; i < 6; i++) { const u = clamp((lt - .6 - i * .18) / .15); if (u <= 0) continue; const x = -320 + i * 128, y = 230 + (i % 2) * 34; X.globalAlpha = a * u;
    X.beginPath(); X.ellipse(x, y, 22, 18, 0, 0, 7); X.fill(); X.stroke(); for (const [dx, dy] of [[-20, -26], [-6, -34], [8, -34], [22, -26]]) { X.beginPath(); X.arc(x + dx, y + dy, 8, 0, 7); X.fill(); X.stroke() } }
  X.restore();
}
// Zzz do sono (texto, sobe devagar)
function zzzFX(lt, x, y, k = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.font = '400 60px Anton'; X.textAlign = 'center'; X.lineJoin = 'round';
  for (let i = 0; i < 3; i++) { const u = ((lt * .45 + i / 3) % 1), a = Math.sin(u * Math.PI) * k; if (a <= .02) continue;
    X.globalAlpha = a; X.save(); X.translate(x + u * 90 + Math.sin(u * 6 + i) * 14, y - u * 160); X.scale(.6 + u * .6, .6 + u * .6); X.lineWidth = 10; X.strokeStyle = INK; X.strokeText('Z', 0, 0); X.fillStyle = '#fff'; X.fillText('Z', 0, 0); X.restore() }
  X.restore();
}
// estrelinhas girando em volta de uma cabeca (tontura do elefante): x, y, r em pixels do cenario
function dizzyFX(t, x, y, r, k = 1) {
  if (k <= .01) return; for (let i = 0; i < 5; i++) { const an = t * 4 + i / 5 * Math.PI * 2; sparkle(x + Math.cos(an) * r, y + Math.sin(an) * r * .35, r * .22, k) }
}
// papeis voando (prefeitura): pixels da tela
function papersFX(t, k = 1, n = 18) {
  if (k <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) { const L = 2.2 + hsh(i) * 1.5, u = ((t + hsh(i * 2.3) * L) % L) / L;
    const x = hsh(i * 4.7) * W + Math.sin(t * 2 + i) * 120 + (u - .5) * 300 * (i % 2 ? 1 : -1), y = H * (.95 - u * 1.1) + Math.sin(t * 3 + i * 2) * 30;
    X.save(); X.translate(x, y); X.rotate(t * (1.5 + hsh(i) * 2) + i); X.scale(1, .4 + .6 * Math.abs(Math.sin(t * 3 + i))); X.globalAlpha = k;
    X.fillStyle = '#fbfaf4'; X.fillRect(-28, -36, 56, 72); X.lineWidth = 3; X.strokeStyle = INK; X.strokeRect(-28, -36, 56, 72);
    X.fillStyle = 'rgba(60,70,90,.5)'; for (let j = 0; j < 4; j++) X.fillRect(-18, -24 + j * 14, 36 - (j % 2) * 10, 4); X.restore() }
  X.restore();
}
// chave dourada em cima do sofa (mundo), com brilho; k = 0 some (o gato pegou)
function keyAt(n, at, k = 1, t = 0, glint = 0) {
  if (k <= .01) return; const p = proj(n, at[0], at[1], at[2]), s = pxm(n, at[0], at[1]) / 520;
  X.save(); X.translate(p[0], p[1]); X.scale(s, s); X.rotate(-.25); X.globalAlpha = k; X.lineWidth = 5; X.strokeStyle = INK;
  X.fillStyle = '#f2c94c'; X.beginPath(); X.arc(-40, 0, 20, 0, 7); X.fill(); X.stroke(); X.fillStyle = '#a77a1c'; X.beginPath(); X.arc(-40, 0, 7, 0, 7); X.fill();
  X.fillStyle = '#f2c94c'; X.beginPath(); X.roundRect(-22, -6, 66, 12, 4); X.fill(); X.stroke(); X.beginPath(); X.rect(30, 4, 8, 12); X.rect(14, 4, 8, 9); X.fill(); X.stroke();
  X.restore();
  if (glint > .01) sparkle(p[0] + 10 * s * 6, p[1] - 14 * s * 6, 26 * glint * (.7 + .3 * Math.sin(t * 9)), glint);
}
// portinha do gato (porta da cozinha, x 3.92): balanca depois que o gato passa (t0 = instante da passagem, relogio do episodio)
function catFlap(n, t0) {
  const dt = CLK - t0, ang = dt < 0 ? 0 : Math.sin(dt * 11) * 1.05 * Math.exp(-dt * 2.1);
  const top = .34, L = .28, Y0 = 1.45, Y1 = 1.75, x = 3.9 - Math.sin(ang) * L * .6, z = top - Math.cos(ang) * L;
  const P = [[3.9, Y0, top], [3.9, Y1, top], [x, Y1, z], [x, Y0, z]].map(v => proj(n, ...v));
  X.save(); X.beginPath(); P.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fillStyle = 'rgba(230,236,240,.92)'; X.fill(); X.lineWidth = 3; X.strokeStyle = INK; X.stroke(); X.restore();
}
// luz vermelha "AO VIVO" na camera do tripe (gabinete)
function liveDot(n, at, t) {
  const p = proj(n, at[0], at[1], at[2]), r = Math.max(4, pxm(n, at[0], at[1]) * .03), on = Math.floor(t * 1.6) % 2 == 0;
  X.save(); X.fillStyle = on ? '#ff2b1c' : '#6a1410'; X.beginPath(); X.arc(p[0], p[1], r, 0, 7); X.fill(); X.lineWidth = 2; X.strokeStyle = INK; X.stroke();
  if (on) { X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], r * 5); g.addColorStop(0, 'rgba(255,60,30,.6)'); g.addColorStop(1, 'rgba(255,0,0,0)'); X.fillStyle = g; X.fillRect(p[0] - r * 5, p[1] - r * 5, r * 10, r * 10) }
  X.restore();
}
// imagem da transmissao (telao e camera): o prefeito lendo o caderno, Maranhao em cima da mesa. fn de onQuad: g, w, h
function feedImage(g, w, h, t, o = {}) {
  g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
  const im = PL.gb_feed && PL.gb_feed.A; if (im) g.drawImage(im, 0, 0, w, h); else { g.fillStyle = '#d9c7a0'; g.fillRect(0, 0, w, h) }
  // prefeito (atras da mesa: so o tronco) e Maranhao em pe na mesa, apontando
  const s = h / 520;
  g.save(); g.translate(w * .5, h * .98); g.scale(s, s);
  drawChar(g, 'prefeito', pose(POSE.read(), { ex: o.ex || 'scared', hold: 'notebookOpen', turn: 0, shake: .25, mouth: o.mouth || 0, blink: blinkAt(t, 5) }), t, { noShadow: 1 });
  g.restore();
  g.save(); g.translate(w * .74, h * .86); g.scale(s * 1.25, s * 1.25); drawCat(g, { mode: 'up', ex: 'smug', pf: [18, -30], fistB: 1, tail: 6, mouth: o.mmouth || 0, blink: blinkAt(t + 2, 9), turn: .2, look: [-.6, 0] }, t, { noShadow: 1 }); g.restore();
  // faixa da TV
  g.fillStyle = '#e8152e'; g.fillRect(w * .04, h * .06, w * .2, h * .1); g.fillStyle = '#fff'; g.font = `400 ${h * .075}px Anton`; g.textBaseline = 'middle';
  g.beginPath(); g.arc(w * .065, h * .11, h * .025, 0, 7); g.fill(); g.fillText('AO VIVO', w * .09, h * .113);
  g.fillStyle = 'rgba(20,24,40,.88)'; g.fillRect(0, h * .78, w, h * .14); g.fillStyle = '#ffd23f'; g.fillRect(0, h * .78, w * .3, h * .14);
  g.fillStyle = INK; g.font = `400 ${h * .07}px Anton`; g.fillText('URGENTE', w * .03, h * .855); g.fillStyle = '#fff'; g.fillText('OS ANIMAIS TOMARAM A PREFEITURA', w * .33, h * .855);
  // linhas de TV
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += h / 90) g.fillRect(0, y, w, h / 260);
  g.restore();
}
// conteudo do telao da praca (plano em x -16.9, y 4.5 +- 3.6, z 5 +- 2)
const TEL = { P0: [-16.85, .9, 7.0], P1: [-16.85, 8.1, 7.0], P3: [-16.85, .9, 3.0] };   // visto da praca (olhando para -x), +y fica a direita
function telao(n, t, o = {}) { onQuad(n, TEL.P0, TEL.P1, TEL.P3, 720, 400, (g, w, h) => feedImage(g, w, h, t, o)) }
// cartela "ENQUANTO ISSO..." (bannerCard do motor), com outra cor
const banner = (lt, d, txt, o) => bannerCard(lt, d, txt, o);
