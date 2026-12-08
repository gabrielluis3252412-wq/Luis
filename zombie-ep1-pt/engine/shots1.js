// ===================== ROTEIRO DE PLANOS, PARTE 1: blocos 1-37 =====================
// Cada plano: S(inicio, {p: cenario, cam, actors(lt,T,u), under, occ, over, screen, ...}); o fim e o inicio do proximo.
const SH = [];
const BT = i => BLOCKS[i - 1][0], BE = i => BLOCKS[i - 1][1];
let MASK_T = 166.4, PACK_T = 182.3;   // Ethan usa mascara depois do bloco 64 e mochila depois do bloco 70
function wtt(word, near) { let best = null; const w = word.toLowerCase(); for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9']/g, '') == w && (!best || Math.abs(x[1] - near) < Math.abs(best[1] - near))) best = x; return best ? best[1] : near }
function S(t0, o) { o.t0 = t0; SH.push(o); return o }
function buildShots() {
  SH.sort((a, b) => a.t0 - b.t0);
  for (let i = 0; i < SH.length; i++) SH[i].t1 = i < SH.length - 1 ? SH[i + 1].t0 : DURA + 1;
  return SH;
}
function litFor(n) {
  if (!n) return 'day';
  if (/^st_(mom|quiet)/.test(n)) return 'night';
  if (/^st_/.test(n)) return 'dusk';
  if (/^ar/.test(n)) return 'lantern';
  if (/^etw/.test(n)) return 'bath';
  if (/^et/.test(n)) return 'duskIn';
  if (/^(cty|apt|sky)/.test(n)) return 'blue';
  if (/^mm/.test(n)) return 'nightIn';
  return 'day';
}
// camera: interpola de a para b ao longo do plano
const dolly = (a, b, e = eio) => (lt, u) => { const A_ = typeof a == 'function' ? a() : a, B_ = typeof b == 'function' ? b() : b; return A_.map((v, i) => lerp(v, B_[i] ?? v, e(u))) };
// centro da camera sobre um ponto do mundo
const camOn = (n, x, y, z, zoom, dx = 0, dy = 0) => { const p = proj(n, x, y, z); return [p[0] + dx, p[1] + dy, zoom] };
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2] || 0, b[2] || 0, t)];
// personagem girado em torno de um ponto (deitado/levantando): w = ponto do mundo que fica fixo, hp = altura do pivo (unidades do boneco)
function pivotA(n, ch, w, p, T, rot, hp, o = {}) {
  const q = proj(n, w[0], w[1], w[2] || 0), s = pxm(n, w[0], w[1]) * 1.75 / 285 * (o.k || 1), hh = hp * s;
  const a = A(ch, [w[0], w[1]], p, { T, ...o }); a.sc = [q[0], q[1] + hh]; a.s = s; a.k = 1; a.rot = rot; a.rotY = hh; return a;
}
// texto "Zzz" flutuando
function zzz(x, y, T, a = 1) { for (let i = 0; i < 3; i++) { const ph = (T * .45 + i / 3) % 1; text('Z', x + ph * 70 + Math.sin(T * 2 + i) * 8, y - ph * 120, { size: 30 + ph * 30, font: 'Anton', w: 400, col: '#dfe8ff', a: a * Math.sin(ph * Math.PI) * .9, stroke: 6 }) } }
// macaneta 2D girando (sobre a porta do cenario)
function knob(x, y, r, ang, glint = 1) {
  X.save(); X.translate(x, y);
  const g = X.createRadialGradient(-r * .3, -r * .3, r * .1, 0, 0, r); g.addColorStop(0, '#f3d79a'); g.addColorStop(.5, '#b8893e'); g.addColorStop(1, '#5a3d14');
  X.fillStyle = '#2a1d10'; X.beginPath(); X.arc(0, 0, r * 1.5, 0, 7); X.fill();
  X.rotate(ang); X.fillStyle = g; X.beginPath(); X.ellipse(0, 0, r, r * .92, 0, 0, 7); X.fill();
  X.strokeStyle = 'rgba(40,25,8,.8)'; X.lineWidth = r * .12; X.beginPath(); X.moveTo(-r * .7, 0); X.lineTo(r * .7, 0); X.stroke();
  X.fillStyle = `rgba(255,250,220,${.6 * glint})`; X.beginPath(); X.ellipse(-r * .35, -r * .4, r * .25, r * .14, -.6, 0, 7); X.fill();
  X.restore();
}
// silhueta de zumbi atras de vidro (janela): desenhada escura e recortada
function behindGlass(n, poly, ch, at, p, T, o = {}) {
  return { at, draw: () => { X.save(); X.beginPath(); poly.forEach((q, i) => { const r = proj(n, q[0], q[1], q[2]); i ? X.lineTo(r[0], r[1]) : X.moveTo(r[0], r[1]) }); X.closePath(); X.clip();
    drawActor(n, { ...A(ch, at, p, { T, ...o }), alpha: o.alpha ?? .85, blur: o.blur ?? 2 }, T, LIT.dark); X.restore() } };
}
const Ec = (T, extra) => pose(POSE.idle(), extra);   // Ethan parado

// ------------------------------------------------------------ 1  gancho: cidade abandonada, zumbi ao longe
S(BT(1), { p: 'cty_hook', fin: .35, cam: dolly([1090, 660, 1.1], [1290, 630, 1.36], eio), shake: lt => .06,   // travelling lateral + avanco
  actors: (lt, T) => { const w = walkTo([26, -.6], [28, -.3], lt, 0, 4.2);
    return [A('zombie', w.p, pose(zwalk(w.ph * 1.2), { turn: .2 }), { T, dir: -1, fog: ['#7d879e', .25] }), A('zombie2', [12, 2.8], pose(zwalk(T * .5), { turn: -.3 }), { T, dir: 1, fog: ['#7d879e', .5] })] },
  over: (lt, T) => { particles('dust', T, { n: 70, col: '200,215,255', a: .7 }); particles('smoke', T, { n: 10, area: [0, 300, 2400, 500], a: .25, size: 160 }) } });
// 2-3  titulo sobre o ceu com a coluna de fumaca
S(BT(2), { p: 'sky_smoke', nocap: 1, cam: dolly([1200, 700, 1.05], [1200, 640, 1.15]), handheld: .3,
  over: (lt, T) => particles('embers', T, { n: 60, area: [0, 200, 2400, 1150] }),
  screen: (lt, T) => { fill('#000', .35); titleCard(T - BT(2), 'EPISÓDIO 1', null);
    if (T >= BT(3) - .1) { const l = T - BT(3) + .1; titleCard(l, null, 'O DIA EM QUE O MUNDO ACABOU', { size: 112 }) } } });
// 4  subúrbio deserto ao por do sol
S(BT(4), { p: 'st_wide', fin: .4, cam: dolly([1180, 690, 1.06], [1230, 660, 1.2]),
  over: (lt, T) => { particles('leaves', T, { n: 26, area: [0, 300, 2400, 900] }); particles('dust', T, { n: 50 }) } });
// 5  zumbi se aproximando, camera baixa
S(BT(5), { p: 'st_low', cam: dolly([1200, 700, 1.08], [1200, 660, 1.2]),
  actors: (lt, T) => { const w = walkTo([13.5, -1.6], [15.2, -1.5], lt, 0, 2.7);
    return [A('zombie', w.p, pose(zwalk(w.ph * 1.3), { turn: .3 }), { T, dir: 1 }), A('zombie3', [6, -2.6], pose(zwalk(T * .45)), { T, dir: 1, fog: ['#7d879e', .4] })] },
  over: (lt, T) => particles('leaves', T, { n: 18, seed: 4 }) });
// 6  Ethan sozinho na rua, olhando em volta
S(BT(6), { p: 'st_mid', cam: (lt, u) => lerp2([1200, 690, 1.1], camOn('st_mid', -7.4, 1.6, 1.1, 1.5), eio(u)),
  actors: (lt, T) => [A('ethan', [-7.4, 1.6], pose(POSE.idle(), { ex: 'worried', turn: .5 * Math.sin(lt * 1.6), look: [Math.sin(lt * 1.6), 0] }), { T, raw: 1 })],
  over: (lt, T) => particles('leaves', T, { n: 14, seed: 9 }) });
// 7  "My name is Ethan Carter"
S(BT(7), { p: 'st_mid', cam: (lt, u) => lerp2(camOn('st_mid', -7.4, 1.6, 1.3, 1.9), camOn('st_mid', -7.4, 1.6, 1.4, 2.2), eio(u)),
  actors: (lt, T) => [A('ethan', [-7.4, 1.6], pose(POSE.idle(), { ex: 'sad', turn: lerp(.4, .1, eout(lt)) }), { T, raw: 1 })],
  screen: lt => lowerThird(lt, 'ETHAN CARTER', 'EPISÓDIO 1 · DIA UM') });
// 8  de costas, olhando a fumaca no horizonte
S(BT(8), { p: 'st_sky', cam: dolly([1150, 720, 1.08], [1220, 640, 1.2]),
  actors: (lt, T) => [A('ethan', [-16.6, -.7], pose(POSE.idle(), { back: 1, turn: 0 }), { T, raw: 1 })],
  over: (lt, T) => { particles('embers', T, { n: 40, area: [800, 100, 1600, 900] }); particles('leaves', T, { n: 10, seed: 3 }) }, fout: .25 });

// ------------------------------------------------------------ 9  6 da tarde: celular
S(BT(9), { p: 'etb_bed', pf: () => 'blur(7px) brightness(.8)', fin: .3, cam: [1200, 675, 1.06], handheld: .2,
  screen: (lt, T) => phoneUI(T, lt, { y: 560 + 20 * (1 - eout(lt / .6)), time: '18:02', clock: '18:02', date: 'Quinta-feira, 9 de outubro', batt: '23%' }) });
// 10  dormiu as duas da tarde: dormindo, luz mudando
S(BT(10), { p: 'etb_wide', cam: dolly([1150, 720, 1.1], [1150, 700, 1.2]),
  pf: lt => `brightness(${lerp(1.25, .95, clamp(lt / 2.3))}) sepia(${lerp(.25, 0, clamp(lt / 2.3))})`,
  actors: (lt, T) => { const n = 'etb_wide', hd = [-.75, 1.88, .75], q = proj(n, ...hd), r = pxm(n, hd[0], hd[1]) * .26;
    const a = pivotA(n, 'ethan', hd, pose(POSE.idle(), { ex: 'sleepy', blink: 1, turn: .3 }), T, -84, 235, { noBlink: 1, raw: 1 });
    a.clip = () => X.ellipse(q[0], q[1], r * 1.1, r * 1.05, 0, 0, 7); return [a] },
  over: (lt, T) => { const q = proj('etb_wide', -.75, 1.88, 1.0); zzz(q[0] + 20, q[1], T) },
  screen: lt => { const k = clamp(lt / 2.6); text(k < .5 ? '14:00' : k < .8 ? '16:00' : '18:00', W - 150, 90, { size: 42, font: 'Anton', w: 400, col: '#ffd9a0', a: .85, stroke: 6 }) } });
// 11  acorda: senta na cama, algo esta errado
S(BT(11), { p: 'etb_bed', cam: dolly([1200, 640, 1.05], [1200, 610, 1.14]),
  actors: (lt, T) => { const up = eio(clamp((T - 26.0) / .9)), hip = [-.6, 1.62, .5];
    const ex = T < 27.0 ? 'sleepy' : 'worried';
    const p = pose(POSE.idle(), { ex, blink: T < 26.0 ? 1 : 0, turn: .25, lb: [3, 0], lf: [-3, 0], b: [-20, -10], f: [20, 10], look: [Math.sin(T * 2.2) * (T > 27.4 ? 1 : 0), 0] });
    if (T > 26.6 && T < 27.5) Object.assign(p, POSE.rub(T * 3));
    return [pivotA('etb_bed', 'ethan', hip, p, T, lerp(-82, 0, up), 120, { noBlink: T < 26, raw: 1 })] },
  occ: () => occlude('etb_bed', [[-1.46, .12, .62], [.26, .12, .62], [.26, 1.5, .62], [-1.46, 1.5, .62]]) });

// ------------------------------------------------------------ 12-14  silencio la fora
S(BT(12), { p: 'st_win', cam: dolly([1200, 700, 1.08], [1250, 690, 1.22]), over: (lt, T) => particles('leaves', T, { n: 22 }),
  screen: () => { X.save(); const g = X.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(.12, 'rgba(0,0,0,0)'); g.addColorStop(.88, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() } });
S(BT(13), { p: 'st_leave', cam: dolly([1150, 680, 1.1], [1260, 680, 1.1]), over: (lt, T) => { particles('leaves', T, { n: 20, seed: 6 }); particles('dust', T, { n: 40 }) } });
S(BT(14), { p: 'st_lawn', cam: dolly([1000, 680, 1.15], [1400, 680, 1.15]), over: (lt, T) => particles('leaves', T, { n: 16, seed: 8 }) });

// ------------------------------------------------------------ 15  banho
S(BT(15), { p: 'etw', cam: dolly([1250, 600, 1.15], [1250, 570, 1.28]),
  actors: (lt, T) => [A('ethan', [.9, .8], pose(POSE.shower(T), { ex: 'sleepy', turn: .15 }), { T, z: .1, raw: 1, alpha: .88, blur: 1.5 })],
  over: (lt, T) => { const a = proj('etw', .9, .8, 2.0), b = proj('etw', .9, .8, .1); particles('water', T, { n: 70, area: [a[0] - 160, a[1], 320, b[1] - a[1]] }); particles('steam', T, { n: 22, area: [a[0] - 500, a[1] - 100, 1000, b[1] - a[1] + 100] }) } });
// 16  se veste
S(BT(16), { p: 'etb_wide', cam: dolly(() => camOn('etb_wide', 1.0, .1, 1.0, 1.5), () => camOn('etb_wide', 1.0, .1, 1.0, 1.6)),
  actors: (lt, T) => [A('ethan', [1.0, .1], pose(lt < .55 ? POSE.dress(lt) : POSE.idle(), { ex: 'neutral', turn: .2, headY: lt < .45 ? 8 : 0 }), { T, raw: 1 })] });
// 17  olha la fora pela persiana
S(BT(17), { p: 'etb_win', cam: dolly([1300, 640, 1.2], [1360, 620, 1.35]),
  actors: (lt, T) => [A('ethan', [1.85, .45], pose(POSE.reach(), { ex: 'worried', turn: .7, f: [110, 40], look: [1, 0] }), { T, dir: 1, raw: 1 })] });
// 18  a energia caiu: interruptor
S(BT(18), { p: 'ete', cam: dolly(() => camOn('ete', .6, 1.6, 1.25, 1.5), () => camOn('ete', .6, 1.6, 1.25, 1.75)),
  actors: (lt, T) => { const fl = Math.floor(lt / .45) % 2;
    return [A('ethan', [.45, 1.5], pose(POSE.idle(), { ex: lt > .9 ? 'confused' : 'neutral', turn: .55, f: lt < 1.1 ? [122 + fl * 10, 40] : [12, 6], look: [1, -.4] }), { T, dir: 1, raw: 1 })] },
  over: (lt) => { if (lt < 1.1 && (lt % .45) < .06) { const q = proj('ete', .85, 1.98, 1.25); text('clique', q[0] + 60, q[1] - 40, { size: 34, font: 'Inter', w: 700, col: '#fff', a: .8, stroke: 5 }) } } });

// ------------------------------------------------------------ 19  sai de casa sem entender nada
S(BT(19), { p: 'st_ethan', cam: dolly(() => camOn('st_ethan', -4.3, -13.2, 1.6, 1.5), () => camOn('st_ethan', -4.3, -12.6, 1.3, 1.6)),
  actors: (lt, T) => { const w = walkTo([-4.3, -13.6], [-4.3, -12.7], lt, 0, .9);
    const p = w.moving ? pose(walkPose(w.ph, w.k), { turn: .2, ex: 'confused' }) : pose(lt < 1.6 ? POSE.idle() : POSE.shrug(), { ex: 'confused', turn: .6 * Math.sin(lt * 2), look: [Math.sin(lt * 2), 0] });
    return [A('ethan', w.p, p, { T, z: .6, raw: 1 })] } });
// 20  vai ate a casa do vizinho Arthur
S(BT(20), { p: 'st_lawn', cam: (lt, u) => { const w = walkTo([-2.5, -10.8], [3.2, -10.8], lt, 0, 3.7); return camOn('st_lawn', w.p[0], w.p[1], 1.0, 1.45) },
  actors: (lt, T) => { const a = [-2.5, -10.8], b = [3.2, -10.8], w = walkTo(a, b, lt, 0, 3.7);
    return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'worried' }), { T, dir: sdir('st_lawn', a, b), raw: 1 })] },
  over: (lt, T) => particles('leaves', T, { n: 12 }) });

// ------------------------------------------------------------ 21-25  na porta do Arthur
const DOOR_A = [[10.12, -14.47, .6], [9.12, -14.47, .6], [9.12, -14.47, 2.7], [10.12, -14.47, 2.7]];
// a porta abre em dois tempos: uma fresta (rangido) por onde o Arthur espia, e so depois de ver o Ethan (pausa g_door) ele
// abre de vez; no bloco 25 ele puxa a porta para o Ethan entrar
const doorAng = T => T < 47.6 ? 0 : T < 49.05 ? lerp(0, 22, eio(clamp((T - 47.6) / 1.3))) : T < 56.9 ? 68 : lerp(68, 84, eio((T - 56.9) / .8));
const gDoorAng = lt => lt < 1.15 ? 22 : lerp(22, 68, eio(clamp((lt - 1.15) / 1.3)));
const ETP = [8.25, -13.7];   // marca do Ethan na varanda do Arthur (piso da varanda, por tras da grade)
const ETP2 = [8.15, -14.0];   // quando a porta range ele da meio passo para o lado: a fresta e o Arthur ficam a vista
// borda livre da porta na tela (onde a mao do Arthur segura, na altura da macaneta)
function doorEdge(ang) {
  const P = DOOR_A.map(v => proj('st_porch', ...v)), x0 = Math.min(P[0][0], P[3][0]), x1 = Math.max(P[1][0], P[2][0]), w = x1 - x0;
  return [x0 + w * Math.cos(ang * D2R), P[1][1] + (P[2][1] - P[1][1]) * (1.5 - .6) / 2.1 - Math.sin(ang * D2R) * .12 * w];
}
// o Arthur fica colado na fresta enquanto ela e estreita (so um olho e os oculos aparecem) e recua quando a porta abre
const arthurAt = ang => [lerp(9.135, 9.2, clamp((ang - 22) / 46)), -14.2];
function porchActors(T, o = {}) {
  const ang = o.ang ?? doorAng(T), P = DOOR_A.map(v => proj('st_porch', ...v)), k = Math.cos(ang * D2R), x0 = Math.min(P[0][0], P[3][0]), x1 = Math.max(P[1][0], P[2][0]);
  const open = [[x0 + (x1 - x0) * k, P[3][1] - 5], [x1 + 5, P[2][1] - 5], [x1 + 5, P[1][1] + 30], [x0 + (x1 - x0) * k, P[0][1] + 30]];
  const aAt = o.aAt || arthurAt(ang);
  let aP = o.aP || pose(POSE.idle(), { ex: 'worried', turn: .25, look: [1, 0] });
  if (o.hold !== false && ang > 2) {   // mao de tras na borda da porta (os dedos aparecem por fora: doorHand)
    const [ex, ey] = doorEdge(ang), q = proj('st_porch', aAt[0], aAt[1], .6), sc = pxm('st_porch', aAt[0], aAt[1]) * 1.75 / 285;
    aP = { ...aP, b: T_((ex - q[0]) / sc + 4, (ey - q[1]) / sc + 95) };
  }
  const ar = A('arthur', aAt, aP, { T, z: .6, dir: 1, talk: o.aTalk, lit: 'duskIn' });
  ar.clip = () => { open.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath() };
  const et = A('ethan', o.eAt || ETP2, o.eP || pose(POSE.idle(), { ex: 'neutral', turn: -.6, look: [-1, 0] }), { T, z: .6, dir: 1, talk: o.eTalk, raw: 1 });   // em cima da varanda, atras da grade
  return [ar, et];
}
// dedos do Arthur dobrados sobre a borda da porta, do lado de fora (ele segura a porta por dentro)
function doorHand(ang, a = 1) {
  if (ang < 2 || a <= 0) return;
  const [ex, ey] = doorEdge(ang), sc = pxm('st_porch', 9.15, -14.4) * 1.75 / 285;
  X.save(); X.globalAlpha = a; X.translate(ex, ey); X.lineWidth = 1.7 * sc; X.strokeStyle = 'rgba(30,22,18,.85)';
  for (let i = 0; i < 4; i++) { const L = [5.2, 6, 5.8, 4.6][i]; X.fillStyle = mixc(CHARS.arthur.skin, '#7a5a44', .22); X.beginPath(); X.ellipse(-L * .55 * sc, (i - 1.5) * 4.6 * sc, L * sc, 2.5 * sc, 0, 0, 7); X.fill(); X.stroke() }
  X.fillStyle = 'rgba(255,240,220,.35)'; for (let i = 0; i < 4; i++) { X.beginPath(); X.ellipse(-4.4 * sc, (i - 1.5) * 4.6 * sc - .8 * sc, 2 * sc, .8 * sc, 0, 0, 7); X.fill() }
  X.restore();
}
const porchDoor = (ang, hand = 1) => { doorSwing('st_porch', DOOR_A, ang, '#120d0a', false); doorHand(ang, hand) };
const porchUnder = (lt, T) => porchDoor(doorAng(T), T < 57.5 ? 1 : 0);
// coluna e grade da varanda do Arthur (mesmas medidas do cenario 3D): quem esta atras delas fica escondido pelas pecas
const PORCH_OCC = [[[7.97, -12.45, .6], [7.97, -12.45, 3.15], .19], [[7.92, -14.5, 1.4], [7.92, -12.5, 1.4], .075],
  ...[...Array(9).keys()].map(k => [[7.92, -14.3 + k * .2, .6], [7.92, -14.3 + k * .2, 1.4], .058])];
function occSeg(n, segs) {
  for (const [a, b, w] of segs) { const p = proj(n, ...a), q = proj(n, ...b), hw = pxm(n, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2) * w / 2;
    let dx = q[0] - p[0], dy = q[1] - p[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L; const nx = -dy * hw, ny = dx * hw;
    X.save(); X.beginPath(); X.moveTo(p[0] + nx - dx * hw * .3, p[1] + ny - dy * hw * .3); X.lineTo(q[0] + nx + dx * hw * .3, q[1] + ny + dy * hw * .3); X.lineTo(q[0] - nx + dx * hw * .3, q[1] - ny + dy * hw * .3); X.lineTo(p[0] - nx - dx * hw * .3, p[1] - ny - dy * hw * .3); X.closePath(); X.clip(); plateImg(n, 'A'); X.restore() }
}
const porchOcc = () => occSeg('st_porch', PORCH_OCC);
S(BT(21), { p: 'st_porch', cam: dolly([800, 700, 1.25], [760, 690, 1.4]), under: porchUnder, occ: porchOcc,
  actors: (lt, T) => { const kn = T > 46.3 && T < 47.3, cr = T > 47.62, st = clamp((T - 47.62) / .25);   // rangido: susto pequeno, olha para a fresta
    const sw2 = walkTo(ETP, ETP2, T, 47.9, 48.65);   // e da meio passo para o lado, sem tirar os olhos da porta
    if (sw2.moving) return porchActors(T, { eAt: sw2.p, eP: pose(walkPose(sw2.ph, sw2.k * .7), { ex: 'worried', turn: .2, look: [-1, -.1] }) });
    return porchActors(T, { eAt: T < 48 ? ETP : ETP2, eP: pose(POSE.idle(), { ex: cr ? 'worried' : 'neutral', turn: cr ? -.75 : -.55, look: [cr ? -1 : -.6, cr ? -.15 : 0],
      b: kn ? T_(-(58 + 14 * Math.max(0, Math.sin((T - 46.3) * 14))), -84) : [-12, -6], f: cr ? [18, 14] : [12, 6],
      lean: cr ? -4 * st : 0, squash: cr ? .25 * Math.max(0, 1 - Math.abs(T - 47.75) / .2) : 0, lb: cr ? [-2, 0] : [3, 0], lf: cr ? [6, 0] : [-3, 0] }) }) },
  over: (lt, T) => { if (T > 46.35 && T < 47.3 && ((T - 46.35) % .28) < .07) { const q = proj('st_porch', 9.7, -14.4, 1.8); text('toc, toc', q[0] + 30, q[1], { size: 34, font: 'Anton', w: 400, col: '#fff', a: .85, stroke: 6 }) } } });
S(BT(22), { p: 'st_porch', cam: dolly(() => camOn('st_porch', 9.2, -14.2, 2.05, 1.9, -90), () => camOn('st_porch', 9.2, -14.2, 2.05, 2.1, -70), eout), under: porchUnder, occ: porchOcc,   // close no Arthur pela fresta, Ethan no ombro
  actors: (lt, T) => porchActors(T, { aTalk: [49.3, 51.1], aP: pose(POSE.talk(T), { ex: 'worried', turn: .25, look: [1, 0] }),
    eP: pose(POSE.idle(), { ex: 'neutral', turn: -.6, look: [-1, 0] }) }) });
S(BT(23), { p: 'st_porch', cam: (lt, u) => lerp2([690, 620, 1.85], [880, 640, 1.7], eio(clamp((lt - 1.2) / 1.2))), under: porchUnder, occ: porchOcc,
  actors: (lt, T) => porchActors(T, { aTalk: [51.5, 52.4], aP: pose(T < 52.5 ? POSE.explain(T) : POSE.idle(), { ex: 'worried', turn: .25, look: [1, .1] }),
    eP: pose(T > 52.9 ? POSE.chin() : POSE.idle(), { ex: T > 52.6 ? 'confused' : 'neutral', turn: -.6, look: [-1, 0], tilt: T > 52.6 ? -6 : 0 }) }) });
S(BT(24), { p: 'st_porch', cam: dolly(() => camOn('st_porch', ...ETP2, 2.0, 1.95, 60), () => camOn('st_porch', ...ETP2, 2.0, 2.1, 50), eout), under: porchUnder, occ: porchOcc,   // contraplano: close no Ethan
  actors: (lt, T) => porchActors(T, { eTalk: [54.8, 55.9], aP: pose(POSE.idle(), { ex: 'worried', turn: .25, look: [1, 0] }),
    eP: pose(T > 54.6 ? POSE.shrug() : POSE.idle(), { ex: 'confused', turn: -.55, look: [-1, 0], tilt: -4 }) }) });
S(BT(25), { p: 'st_porch', cam: dolly([780, 680, 1.3], [720, 670, 1.4]), under: porchUnder, occ: porchOcc,
  actors: (lt, T) => { const back = clamp((T - 57.3) / 1.5), ew = walkTo(ETP2, [9.45, -14.3], T, 57.75, 59.0);   // pelo piso da varanda ate a porta
    return porchActors(T, { aTalk: [56.5, 58.7], aAt: [9.2 + back * .25, -14.2 - back * .6], hold: T < 57.5,   // puxa a porta, solta e recua para dar passagem
      aP: pose(T < 57.5 ? POSE.talk(T) : POSE.talk2(T), { ex: 'scared', turn: T < 57.5 ? .25 : .1, look: [T < 57.5 ? 1 : Math.sin(T * 3), 0] }),
      eAt: ew.p, eP: ew.moving ? pose(walkPose(ew.ph, ew.k), { ex: 'worried' }) : pose(POSE.idle(), { ex: 'worried', turn: -.6, look: [-1, 0] }) }) }, fout: .3 });

// ------------------------------------------------------------ 26  doenca GWT (sala do Arthur, luz de lampiao)
const AR_A = [.9, 1.3], AR_E = [-.9, .9];
function livingDuo(T, o = {}) {
  return [A('arthur', o.aAt || AR_A, o.aP || pose(POSE.explain(T), { ex: 'worried', turn: -.4 }), { T, dir: 1, talk: o.aTalk }),
          A('ethan', o.eAt || AR_E, o.eP || pose(POSE.idle(), { ex: 'worried', turn: .4 }), { T, dir: 1, talk: o.eTalk, raw: 1 })];
}
S(BT(26), { p: 'arl_two', fin: .3, cam: dolly([1200, 700, 1.1], [1200, 660, 1.3]),
  actors: (lt, T) => livingDuo(T, { aTalk: [0, 0] }),
  over: (lt, T) => { const q = proj('arl_two', .3, .7, .95); glowAt(q[0], q[1] - 30, 300, 'rgba(255,170,80,A)', .18 + .03 * Math.sin(T * 9)) },
  screen: (lt, T) => { if (T > 61.3) { const l = T - 61.3, a = clamp(l / .15); const j = l < .5 ? (hsh(Math.floor(l * 30)) - .5) * 24 : 0;
    text('G W T', W / 2 + j, 420, { size: 190, font: 'Anton', w: 400, col: '#ff3b2e', a, ls: 20, shadow: 'rgba(255,0,0,.8)', sb: 50, stroke: 10 });
    text('INFECÇÃO DESCONHECIDA PELO AR', W / 2, 560, { size: 34, font: 'Inter', w: 800, ls: 10, col: '#f3e9e0', a: clamp((l - .3) / .3), stroke: 6 }) } } });
// 27  espalhando pelo mundo
S(BT(27), { p: null, nocap: 0, screen: (lt, T) => mapUI(T, lt, { spread: [[0, 0], [1.9, 150]], title: 'SURTO DE GWT', sub: 'ESPALHANDO-SE PELO MUNDO', counter: 1, zoom: [[0, 1.05], [1.9, .98]] }) });
// 28  humanos e animais
function dog(x, y, s, T, inf) {   // cachorro palito infectado
  X.save(); X.translate(x, y); X.scale(s, s); X.strokeStyle = INK; X.lineCap = 'round'; X.lineWidth = 9;
  const b = Math.sin(T * 7) * 6; X.fillStyle = inf ? '#86a65c' : '#c8a070';
  X.beginPath(); X.ellipse(0, -90, 75, 34, 0, 0, 7); X.fill(); X.stroke();
  for (const [lx, ph] of [[-50, 0], [-30, 1], [40, 2], [58, 3]]) { X.beginPath(); X.moveTo(lx, -70); X.lineTo(lx + Math.sin(T * 7 + ph) * 8, 0); X.stroke() }
  X.beginPath(); X.moveTo(-72, -100); X.quadraticCurveTo(-110, -140 + b, -120, -150); X.stroke();
  X.beginPath(); X.ellipse(92, -128, 40, 32, .2, 0, 7); X.fill(); X.stroke();
  X.beginPath(); X.moveTo(76, -152); X.lineTo(70, -190); X.lineTo(98, -158); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = inf ? '#ffd23a' : '#111'; X.beginPath(); X.arc(104, -134, 6, 0, 7); X.fill();
  X.fillStyle = '#fff'; X.beginPath(); X.moveTo(110, -112); X.lineTo(116, -100); X.lineTo(122, -112); X.fill();
  X.restore();
}
S(BT(28), { p: null, screen: (lt, T) => {
  const bg = X.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1100); bg.addColorStop(0, '#22252c'); bg.addColorStop(1, '#060709'); X.fillStyle = bg; X.fillRect(0, 0, W, H);
  const inf = clamp((lt - .5) / 1.2);
  X.save(); X.translate(W * .32, 820); X.scale(1.9, 1.9); const p = pose(POSE.idle(), { inf, ex: 'scared', shake: inf > .2 ? .6 : 0, turn: .3, tilt: inf * 14 }); drawChar(X, 'ethan', p, T, { seed: 5 }); X.restore();
  dog(W * .68, 800, 1.7, T, inf > .5);
  text('HUMANOS', W * .32, 150, { size: 64, font: 'Anton', w: 400, ls: 8, col: '#f0e6dc', a: clamp(lt / .3), stroke: 8 });
  text('ANIMAIS', W * .68, 150, { size: 64, font: 'Anton', w: 400, ls: 8, col: '#f0e6dc', a: clamp((lt - .7) / .3), stroke: 8 });
  particles('spores', T, { n: 30, a: inf }); } });
// 29  perdem o controle, agressivos
S(BT(29), { p: 'apt_horde', cam: dolly([1200, 640, 1.25], [1200, 600, 1.7], eout), shake: (lt) => lt > 1.6 ? .5 : .1,
  actors: (lt, T) => { const w = walkTo([2.0, -5.2], [3.9, -3.5], lt, 0, 3.8);
    return [A('zombie2', w.p, pose(lt > 1.6 ? POSE.lunge() : zwalk(w.ph * 1.5), { shake: .8 }), { T, dir: 1, k: 1.05 }), A('zombie', [-1.5, -6.8], pose(zwalk(T * .6)), { T, dir: 1, fog: ['#7d879e', .3] })] },
  screen: (lt, T) => { fill('#000', .05 + .05 * Math.sin(T * 8)) } });
// 30  fome incontrolavel
S(BT(30), { p: 'cty_track', cam: (lt, u) => lerp2(camOn('cty_track', 14.2, -1.5, 1.35, 2.0), camOn('cty_track', 14.2, -1.5, 1.45, 2.5), eio(u)),
  actors: (lt, T) => [A('zombie3', [14.2, -1.5], pose(POSE.zombie(T * 2), { turn: .1, tilt: 10 + 8 * Math.sin(T * 1.7), mouth: .6 + .4 * Math.sin(T * 9) }), { T, dir: 1 })],
  screen: (lt, T) => fill('#0a0806', .1) });
// 31  "o pior": transmissao pelo ar
S(BT(31), { p: 'arl_cuA', cam: dolly([1200, 640, 1.08], [1200, 620, 1.2]),
  actors: (lt, T) => [A('arthur', [1.1, 1.5], pose(T < 75.3 ? POSE.pointUp() : POSE.explain(T), { ex: 'worried', turn: -.2 }), { T, dir: 1, talk: [74.2, 77.1] })],
  over: (lt, T) => particles('spores', T, { n: Math.floor(40 * clamp((T - 75.3) / 1.2)), seed: 3 }) });
// 32  cidades bombardeadas
S(BT(32), { p: 'sky_wide', cam: dolly([1200, 680, 1.1], [1200, 640, 1.22]), shake: lt => [.5, 1.6, 2.7].some(t => lt > t && lt < t + .5) ? .7 : 0,
  over: (lt, T) => { explosion(700, 900, lt - .5, 1.3); explosion(1500, 860, lt - 1.6, 1.1); explosion(1100, 940, lt - 2.7, 1.5); particles('embers', T, { n: 50 }) },
  screen: (lt) => { fill('#fff', lt > .5 && lt < .7 ? .4 : 0); fill('#fff', lt > 1.6 && lt < 1.75 ? .3 : 0) } });
// 33  ja era tarde
S(BT(33), { p: 'arl_cuE', cam: dolly([1200, 640, 1.1], [1200, 620, 1.25]),
  actors: (lt, T) => [A('ethan', [-.8, .2], pose(POSE.idle(), { ex: 'shock', turn: .2 }), { T, dir: -1, raw: 1 })] });
// 34  espalhou quase por toda parte
S(BT(34), { p: null, screen: (lt, T) => mapUI(T, lt, { spread: [[0, 150], [2.6, 340]], title: 'PROPAGAÇÃO GLOBAL', sub: 'EM QUASE TODO LUGAR', counter: 1, zoom: [[0, 1], [2.6, 1.1]] }) });
// 35  coracao acelerado
S(BT(35), { p: 'arl_cuE', cam: dolly([1200, 620, 1.3], [1200, 580, 1.7], eout),
  actors: (lt, T) => [A('ethan', [-.8, .2], pose(POSE.chest(), { ex: 'scared', turn: .2, sweat: 1 }), { T, dir: -1, raw: 1, br: 4 })],
  screen: (lt, T) => heartbeat(T, 1) });
// 36  a familia (foto no celular)
S(BT(36), { p: 'arl_two', pf: () => 'blur(8px) brightness(.7)', cam: [1200, 675, 1.06], handheld: .25,
  screen: (lt, T) => phoneUI(T, lt, { y: 560 + 30 * (1 - eout(lt / .5)), photo: {}, time: '6:41' }) });
// 37  eles estao seguros? Arthur sem resposta
S(BT(37), { p: 'arl_two', cam: dolly([1200, 680, 1.25], [1150, 660, 1.35]),
  actors: (lt, T) => livingDuo(T, { eTalk: [90.6, 91.3], eP: pose(T < 91.4 ? POSE.talk2(T) : POSE.idle(), { ex: 'scared', turn: .4 }),
    aP: pose(POSE.idle(), { ex: 'sad', turn: T > 91.9 ? -.4 + .25 * Math.sin((T - 91.9) * 7) : -.4, headY: T > 92.2 ? 6 : 0, look: [0, T > 92.2 ? 1 : 0] }) }) });
