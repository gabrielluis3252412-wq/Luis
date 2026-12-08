// ===================== ROTEIRO DE PLANOS, PARTE 1: blocos 1-44 (abertura, casa da mae, ruas, posto, Daniel) =====================
// Cada plano: S(inicio, {p: cenario, cam, actors(lt,T,u), under, occ, over, screen, ...}); o fim e o inicio do proximo.
// Tempo T = tempo da voz (portugues nativo, sem conversao). GAT(id) = instante de uma pausa: plano que comeca ali nao
// deixa sobrar nenhum quadro do plano anterior dentro da pausa.
const SH = [];
const BT = i => BLOCKS[i - 1][0], BE = i => BLOCKS[i - 1][1];
const GAT = id => GAPS.find(g => g[2] == id)[0];
let MASK_T = 1e9, PACK_T = 27.2, NECK_T = 27.2;   // ep2: mascara so no pescoco; mochila desde que sai da casa da mae
function wtt(word, near) { let best = null; const w = word.toLowerCase(); for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9à-ú']/g, '') == w && (!best || Math.abs(x[1] - near) < Math.abs(best[1] - near))) best = x; return best ? best[1] : near }
function S(t0, o) { o.t0 = t0; SH.push(o); return o }
function buildShots() {
  SH.sort((a, b) => a.t0 - b.t0);
  for (let i = 0; i < SH.length; i++) SH[i].t1 = i < SH.length - 1 ? SH[i + 1].t0 : DURA + 1;
  return SH;
}
Object.assign(LIT, {
  morning: { tint: '#ffe8cf', amb: .97, rim: ['#ffcf98', 1, .42] },
  dayIn: { tint: '#f3eee6', amb: .9, rim: ['#fff0d8', 1, .25] },
  studio: { tint: '#dcd5ca', amb: .8, rim: ['#ffd9a8', 1, .32] },
  after: { tint: '#fff0dc', amb: 1, rim: ['#ffd3a0', -1, .3] },
  memory: { tint: '#f0e0c0', amb: .95, rim: ['#fff0d0', 1, .2] },
});
function litFor(n) {
  if (!n) return 'day';
  if (/~s$/.test(n)) return 'memory';
  if (/^mn_/.test(n)) return 'morning';
  if (/^gin/.test(n)) return 'dayIn';
  if (/^(rad_(wide|desk|win|side|two)|rdc)/.test(n)) return 'studio';
  if (/^dsk/.test(n)) return 'dusk';
  if (/^(dst|rad_ext|rad_door|alley)/.test(n)) return 'after';
  if (/^(sky)/.test(n)) return 'blue';
  if (/^st_mom/.test(n)) return 'night';
  if (/^mm/.test(n)) return 'nightIn';
  return 'day';
}
// camera: interpola de a para b ao longo do plano
const dolly = (a, b, e = eio) => (lt, u) => { const A_ = typeof a == 'function' ? a() : a, B_ = typeof b == 'function' ? b() : b; return A_.map((v, i) => lerp(v, B_[i] ?? v, e(u))) };
const camOn = (n, x, y, z, zoom, dx = 0, dy = 0) => { const p = proj(n, x, y, z); return [p[0] + dx, p[1] + dy, zoom] };
// camera que acompanha um ponto do mundo (dado em funcao do tempo local)
const follow = (n, fp, z, zoom, dx = 0, dy = 0) => (lt, u) => { const p = fp(lt); return camOn(n, p[0], p[1], z, typeof zoom == 'function' ? zoom(lt, u) : zoom, dx, dy) };
const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2] || 0, b[2] || 0, t)];
function pivotA(n, ch, w, p, T, rot, hp, o = {}) {
  const q = proj(n, w[0], w[1], w[2] || 0), s = pxm(n, w[0], w[1]) * 1.75 / 285 * (o.k || 1), hh = hp * s;
  const a = A(ch, [w[0], w[1]], p, { T, ...o }); a.sc = [q[0], q[1] + hh]; a.s = s; a.k = 1; a.rot = rot; a.rotY = hh; return a;
}
// personagem visto atras de um vidro (janela): recortado no poligono do vidro, mais escuro e levemente desfocado
function behindGlass(n, poly, ch, at, p, T, o = {}) {
  return { at, draw: () => { X.save(); X.beginPath(); poly.forEach((q, i) => { const r = proj(n, q[0], q[1], q[2]); i ? X.lineTo(r[0], r[1]) : X.moveTo(r[0], r[1]) }); X.closePath(); X.clip();
    drawActor(n, { ...A(ch, at, p, { T, ...o }), alpha: o.alpha ?? .85, blur: o.blur ?? 1.5, cast: 0 }, T, o.lit ? LIT[o.lit] : LIT.day); X.restore() } };
}
// caminhada ao longo de pontos (desvia de moveis); parado usa o.stop(lt) (pose) e o.sdir (lado)
function WK(n, ch, pts, lt, t0, t1, T, o = {}) {
  const w = walkPath(pts, lt, t0, t1), run = o.run || 0;
  const p = w.moving ? pose(walkPose(w.ph * (o.rate || 1), w.k, run), { ex: o.ex || 'neutral' }, o.wp || {}) : pose(o.stop ? o.stop(lt) : POSE.idle(), { ex: o.ex2 || o.ex || 'neutral' }, o.sp || {});
  const L = pts.length, dir = w.moving ? (o.wdir ?? sdir(n, w.a, w.b)) : (o.sdir ?? (o.wdir ?? sdir(n, pts[L - 2], pts[L - 1])));
  return A(ch, w.p, p, { T, dir, ...(o.A || {}) });
}
// zumbi andando em grupo (todos para o mesmo lado, como se seguissem alguma coisa)
const ZK = ['zombie', 'zombie2', 'zombie3'];
// carros parados (centro x, y, rotacao, meio comprimento, meia largura), como no set_gas.py; a horda contorna (caixa orientada)
const CARS_GAS = [[-34, 1.6, Math.PI + .15, 2.45, 1.0], [26, -2.3, .6, 2.3, .93]];
function avoidCars(x, y, cars, m = .45) {   // o lado do desvio sai da faixa do zumbi (constante), entao nao ha salto
  for (const [cx, cy, th, hl, hw] of cars) {
    const c = Math.cos(th), s = Math.sin(th), dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = -dx * s + dy * c;
    const side = Math.sign((y - cy) / c) || 1, need = side * (side * (hw + m) - v) > 0 ? side * (hw + m) - v : 0, w = 1 - clamp((Math.abs(u) - hl - .2) / 2.0);
    if (need && w > 0) { const k = need * eio(w); x += -s * k; y += c * k }
  }
  return [x, y];
}
function horde(n, T, o = {}) {
  const L = [], N = o.n || 9, sp = o.speed || .9, x0 = o.x0 ?? -30, x1 = o.x1 ?? 30, lane = o.lane || [-2.5, 2.5];
  for (let i = 0; i < N; i++) { const r1 = hsh(i * 3.3 + 1), r2 = hsh(i * 5.1 + 2), span = x1 - x0;
    let x = x0 + ((r1 * span + (CLK + (o.t0 || 0)) * sp * (o.dir || 1) * (.85 + .3 * r2)) % span + span) % span, y = lane[0] + (lane[1] - lane[0]) * r2;
    if (o.avoid) [x, y] = avoidCars(x, y, o.avoid);
    if (o.only && !o.only(x, y)) continue;
    const ph = (CLK * sp * (.85 + .3 * r2) + r1 * 3) / .98;
    L.push(A(ZK[i % 3], [x, y], pose(zwalk(ph * 1.1), { turn: .35 + .2 * r2 }), { T, dir: o.dir || 1, seed: i * 7 + 3, fog: o.fog, alpha: o.alpha, blur: o.blur }));
  }
  return L;
}
const Ec = (T, extra) => pose(POSE.idle(), extra);
// loja: gondolas, balcao e freezer encobrem quem passa atras deles
const GIN_OCC = [...[-2.4, .6, 5.4].map(x => [x - .45, x + .45, -28.9, -24.3, 0, 1.62]), [-6.9, -4.3, -23.75, -23.05, 0, 1.05], [-7.9, -7.3, -27.8, -26.2, 0, 1.2]];
const ginOcc = n => occDepth(n, GIN_OCC);

// ------------------------------------------------------------ 1-3  gancho: o bairro comercial vazio; titulo
S(BT(1), { p: 'dst_wide', fin: .35, cam: dolly([1150, 640, 1.12], [1260, 620, 1.34]), shake: lt => .05,
  actors: (lt, T) => [A('zombie2', [-6, -1.2], pose(zwalk(CLK * .45), { turn: .25 }), { T, dir: 1, fog: ['#a7a9b6', .35] }), A('zombie', [8, 2.4], pose(zwalk(CLK * .4 + 1), { turn: -.2 }), { T, dir: -1, fog: ['#a7a9b6', .5] })],
  over: (lt, T) => { particles('dust', CLK, { n: 60, col: '255,235,210', a: .6 }); particles('leaves', CLK, { n: 14, area: [0, 500, 2400, 700] }) } });
S(BT(2), { p: 'sky_smoke', nocap: 1, cam: dolly([1200, 700, 1.05], [1200, 640, 1.15]), handheld: .3,
  over: (lt, T) => particles('embers', CLK, { n: 60, area: [0, 200, 2400, 1150] }),
  screen: (lt, T) => { fill('#000', .3); titleCard(lt, 'E SE VOCÊ ACORDASSE...', null, { out: 4.5 - BT(2) + .2 }); if (T > 4.5) titleCard(T - 4.5, null, 'EPISÓDIO 2', { size: 150 }) } });
S(BT(3), { p: 'sky_smoke', nocap: 1, cam: dolly([1200, 640, 1.15], [1200, 610, 1.22]), handheld: .3,
  over: (lt, T) => particles('embers', CLK, { n: 60, area: [0, 200, 2400, 1150] }),
  screen: (lt, T) => { fill('#000', .35); titleCard(5, 'EPISÓDIO 2', null); titleCard(lt, null, 'OS SOBREVIVENTES ESTÃO ESCONDENDO ALGO', { size: 82 }) } });

// ------------------------------------------------------------ 4-10  a ultima mensagem (casa da mae, noite)
const MMC_E = [.45, 1.05], WIN_E = [-.3, 1.85];
const legs = (x0, x1, y0, y1, z, w = .06, k = .03) => [[x0 + k, x0 + k + w], [x1 - k - w, x1 - k]].flatMap(X_ => [[y0 + k, y0 + k + w], [y1 - k - w, y1 - k]].map(Y_ => [...X_, ...Y_, 0, z]));
const MMC_FURN = [[-1.05, .25, -.33, .53, .64, .76], ...legs(-1.05, .25, -.33, .53, .72),
  ...[[-1.02, -.57], [-.22, .22]].flatMap(([a, b]) => [[a, b, -.73, -.27, .4, .47], [a, b, -.73, -.67, .47, .97], ...legs(a, b, -.73, -.27, .44, .04, .01)])];
const mmcOcc = occDepth('mmc_wide', MMC_FURN);
const MSG_A = 'Se você está lendo isto, não confie nos sobreviventes.';
S(GAT('g_title'), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', ...MMC_E, 1.2, 1.55), () => camOn('mmc_wide', ...MMC_E, 1.3, 1.95)),
  actors: (lt, T) => [A('ethan', MMC_E, pose(POSE.phone(), { ex: 'worried', turn: .2, hold: 'phoneOn', look: [0, .6] }), { T, dir: 1, glow: ['rgba(140,180,255,.9)', .45, 25] })] });
S(BT(5), { p: 'mmc_win', pf: () => 'blur(9px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => { phoneUI(T, lt, { s: lerp(1.45, 1.6, (T - BT(5)) / 4), y: 720, time: '23:52', clock: '23:52', batt: '14%', msgs: [{ t0: 0, from: 'NÚMERO DESCONHECIDO', red: 1, txt: MSG_A, type: 3.6, h: 230 }] });
    text('NÚMERO DESCONHECIDO', W / 2, 90, { size: 58, font: 'Anton', w: 400, ls: 10, col: '#ff3b2e', a: clamp(lt / .3), stroke: 10 }) } });
S(BT(6), { p: 'mmc_win', pf: () => 'blur(9px) brightness(.45)', cam: [1200, 675, 1.06], shake: (lt, T) => T > 15.2 ? .15 : 0,
  screen: (lt, T) => { const L = T - BT(5); phoneUI(T, L, { s: lerp(1.45, 1.75, eout(L / 4.2)), y: 740, time: '23:52', clock: '23:52', batt: '14%', msgs: [{ t0: 0, from: 'NÚMERO DESCONHECIDO', red: 1, txt: MSG_A, type: 3.6, h: 230 }] });
    if (T > 15.1) { const k = clamp((T - 15.1) / .4); text('NÃO CONFIE NOS SOBREVIVENTES', W / 2, 110, { size: 70, font: 'Anton', w: 400, ls: 6, col: '#ff3b2e', a: k, stroke: 10 }) } } });
S(BT(7), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', ...MMC_E, 1.25, 1.9), () => camOn('mmc_wide', ...MMC_E, 1.3, 2.25)),
  actors: (lt, T) => [A('ethan', MMC_E, pose(lt < 1.4 ? POSE.phone() : POSE.chin(), { ex: 'confused', turn: .2, hold: lt < 1.4 ? 'phoneOn' : null, look: [Math.sin(CLK * 1.7) * .8, -.2] }), { T, dir: 1, glow: lt < 1.4 ? ['rgba(140,180,255,.9)', .35, 25] : undefined })] });
S(BT(8), { p: 'sky_wide', cam: dolly([1250, 600, 1.15], [1320, 540, 1.42]), handheld: .3,
  over: (lt, T) => { particles('smoke', CLK, { n: 14, area: [700, 0, 1000, 900], a: .22, size: 220, drift: 200 }); particles('embers', CLK, { n: 24, area: [800, 200, 800, 900] }) } });
S(BT(9), { p: 'sky_center', cam: dolly([1200, 640, 1.1], [1260, 600, 1.35]), handheld: .3,
  over: (lt, T) => { particles('dust', CLK, { n: 40, col: '200,215,255', a: .5 }); const p = [1260, 560]; glowAt(p[0], p[1], 420, 'rgba(255,200,140,A)', .12 + .04 * Math.sin(CLK * 2)) } });
S(BT(10), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', ...MMC_E, 1.35, 2.3), () => camOn('mmc_wide', ...MMC_E, 1.4, 2.8)),
  actors: (lt, T) => [A('ethan', MMC_E, pose(POSE.fist(), { ex: 'determined', turn: .35, look: [.6, -.1] }), { T, dir: 1 })] });

// ------------------------------------------------------------ 11-15  de manha: sai da casa da mae; ruas silenciosas
const MN_DOOR = [-14.62, 14.1], MN_STEP = [-14.62, 12.35], MN_WALK = [-14.62, 6.6];
S(BT(11), { p: 'mn_look', cam: dolly([1150, 640, 1.12], [1230, 660, 1.28]),
  actors: (lt, T) => [WK('mn_look', 'ethan', [MN_DOOR, MN_STEP, [-14.62, 10.6]], lt, .3, 2.9, T, { ex: 'determined', wp: { turn: .15 }, stop: () => POSE.idle(), sp: { turn: -.55, look: [-1, -.3], ex: 'sad' }, sdir: -1 })] ,
  over: (lt, T) => particles('dust', CLK, { n: 30, col: '255,230,190', a: .5 }) });
S(BT(12), { p: 'mn_wide', cam: dolly([1100, 680, 1.1], [1240, 670, 1.3]),
  actors: (lt, T) => [WK('mn_wide', 'ethan', [[-14.62, 4.9], [-14.0, 3.0], [-4, 2.4]], T - BT(12) + 1.0, 0, 9, T, { ex: 'worried', wp: { look: [Math.sin(CLK), 0] } })],
  over: (lt, T) => particles('leaves', CLK, { n: 16, area: [0, 400, 2400, 800] }), screen: sideBarsS });
S(BT(13), { p: 'mn_low', cam: dolly([1250, 720, 1.12], [1190, 700, 1.28]),
  actors: (lt, T) => [WK('mn_low', 'ethan', [[-14.0, 3.0], [-4, 2.4], [6, 2.2]], T - BT(12) + 1.0, 0, 9, T, { ex: 'worried', A: { fog: ['#dfe3ea', .25] } })],
  over: (lt, T) => particles('leaves', CLK, { n: 20, seed: 4, area: [0, 300, 2400, 900] }) });
S(BT(14), { p: 'mn_walk', cam: follow('mn_walk', lt => [lerp(-17, -13.2, lt / 4), 1.2], 1.3, 1.5, 0, 40),
  actors: (lt, T) => { const x = lerp(-17, -13.2, lt / 4), ph = (x + 17) / .98, lk = Math.sin(CLK * 1.2);
    return [A('ethan', [x, 1.2], pose(walkPose(ph, 1), { ex: 'worried', back: 1, turn: 0 }), { T, dir: 1 })] },
  over: (lt, T) => particles('dust', CLK, { n: 30, col: '255,230,190', a: .5 }) });
S(BT(15), { p: 'mn_low', cam: dolly(() => camOn('mn_low', 9, 1.6, 1.4, 1.9), () => camOn('mn_low', 9.6, 1.6, 1.45, 2.4)),
  actors: (lt, T) => { const w = walkTo([7.2, 1.6], [10.4, 1.6], lt, 0, 2.6);
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried', look: [Math.sin(CLK * 1.4), 0], turn: .3 }) : pose(POSE.idle(), { ex: 'worried', turn: .1, look: [Math.sin(CLK * 2), -.1] }), { T, dir: -1 })] },
  over: (lt, T) => particles('leaves', CLK, { n: 10, seed: 9 }) });
function sideBarsS() { X.save(); const g = X.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.12, 'rgba(0,0,0,0)'); g.addColorStop(.88, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.45)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() }

// ------------------------------------------------------------ 16-19  o posto de gasolina
S(GAT('g_silent'), { p: 'gas_wide', cam: dolly([1000, 660, 1.1], [1150, 650, 1.22]),
  actors: (lt, T) => [WK('gas_wide', 'ethan', [[-13, 1.0], [-7, -3.0], [-2.5, -7.5]], T - GAT('g_silent'), 0, 6.5, T, { ex: 'worried', stop: () => POSE.idle(), sp: { turn: .6, look: [1, -.2] } })],
  over: (lt, T) => particles('leaves', CLK, { n: 16, seed: 3, area: [0, 500, 2400, 700] }) });
S(BT(17), { p: 'gas_arrive', cam: dolly([1180, 690, 1.12], [1240, 680, 1.3]),
  actors: (lt, T) => [WK('gas_arrive', 'ethan', [[-3.0, -7.4], [-.2, -12.5], [1.2, -16.6]], lt, 0, 3.7, T, { ex: 'worried', wp: { back: .6, turn: .1 }, wdir: 1 })] });
S(BT(18), { p: 'gin_floor', cam: dolly([1100, 760, 1.15], [1300, 740, 1.3]), handheld: .4, over: (lt, T) => windowBeam('gin_win', CLK) });
S(BT(18) + 1.35, { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly([1150, 650, 1.1], [1230, 650, 1.18]), over: (lt, T) => particles('dust', CLK, { n: 40, col: '255,240,220', a: .5 }) });
const GDOOR = [[1.72, -21.02, 0], [2.68, -21.02, 0], [2.68, -21.02, 2.2], [1.72, -21.02, 2.2]];
S(BT(19), { p: 'gas_door', cam: dolly([1180, 660, 1.15], [1120, 640, 1.42]),
  actors: (lt, T) => [WK('gas_door', 'ethan', [[3.8, -16.6], [2.6, -19.4]], lt, 0, 1.9, T, { ex: 'worried', stop: () => POSE.reach(), sp: { turn: .1, look: [0, 0] }, sdir: -1 })] });

// ------------------------------------------------------------ 20-26  a agua; a voz atras dele; Daniel na entrada
// loja: gondolas, balcao e freezer encobrem quem passa atras deles
const E_FR = [1.6, -29.4], E_T = [1.75, -28.1], D_E = [2.25, -21.7], D_IN = [2.4, -22.9], E_CU = [1.7, -26.7];
S(GAT('g_store'), { p: 'gin_fridge', occ: ginOcc('gin_fridge'), cam: dolly(() => camOn('gin_fridge', ...E_FR, 1.2, 1.25), () => camOn('gin_fridge', ...E_FR, 1.25, 1.55)),
  actors: (lt, T) => { const k = lt < 1.0 ? 0 : lt < 2.2 ? 1 : 2;
    return [A('ethan', E_FR, pose(k == 0 ? POSE.idle() : k == 1 ? POSE.reach() : POSE.hold2(), { ex: 'neutral', back: k == 1 ? .0 : 0, turn: -.55, hold: k == 2 ? 'bottles' : null, look: [-1, 0] }), { T, dir: -1 })] } });
S(BT(21), { p: 'gin_fridge', occ: ginOcc('gin_fridge'), cam: dolly(() => camOn('gin_fridge', ...E_FR, 1.45, 1.7), () => camOn('gin_fridge', ...E_FR, 1.5, 2.1)),
  actors: (lt, T) => [A('ethan', E_FR, pose(POSE.hold2(), { ex: T > 57.6 ? 'scared' : 'neutral', turn: T > 57.7 ? sw(T, 57.7, -.55, .2, .3) : -.55, hold: 'bottles', look: [T > 57.6 ? 1 : -1, 0] }), { T, dir: -1 })] });
const danielDoor = (T, lt, o = {}) => A('daniel', o.at || D_E, pose(T > 68.2 ? POSE.handsHead() : POSE.idle(), { ex: T > 64 ? 'tired' : 'suspicious', turn: .1, look: [0, 0] }, o.p || {}), { T, dir: o.dir ?? -1 });
S(BT(22), { p: 'gin_door', occ: ginOcc('gin_door'), cam: dolly(() => camOn('gin_door', ...D_E, 1.3, 1.25), () => camOn('gin_door', ...D_E, 1.3, 1.5)),
  actors: (lt, T) => [danielDoor(T, lt), A('ethan', [1.55, -28.0], pose(POSE.hold2(), { back: 1, turn: 0, hold: 'bottles' }), { T, dir: 1, blur: 3 })] });
S(BT(23), { p: 'gin_cuE', cam: dolly(() => camOn('gin_cuE', ...E_CU, 1.45, 1.4), () => camOn('gin_cuE', ...E_CU, 1.45, 1.6)), shake: lt => lt < .6 ? .4 : .05,
  actors: (lt, T) => [A('ethan', E_CU, pose(POSE.hold2(), { ex: 'shock', turn: sw(lt, .05, -.9, .25, .25), hold: 'bottles', look: [1, 0] }), { T, dir: 1 })] });
S(BT(24), { p: 'gin_door', occ: ginOcc('gin_door'), cam: dolly(() => camOn('gin_door', ...D_E, 1.4, 1.5), () => camOn('gin_door', ...D_E, 1.45, 2.2)),
  actors: (lt, T) => [danielDoor(T, lt)] });
S(BT(25), { p: 'gin_cuD', cam: dolly(() => camOn('gin_cuD', ...D_E, 1.2, 1.15), () => camOn('gin_cuD', ...D_E, 1.45, 1.6)),
  actors: (lt, T) => [danielDoor(T, lt, { dir: 1 })], over: (lt, T) => particles('dust', CLK, { n: 30, col: '255,240,220', a: .5 }) });
S(BT(26), { p: 'gin_door', occ: ginOcc('gin_door'), cam: dolly(() => camOn('gin_door', ...D_E, 1.3, 1.35), () => camOn('gin_door', ...D_E, 1.3, 1.6)),
  actors: (lt, T) => [danielDoor(T, lt), A('ethan', [1.55, -28.0], pose(POSE.hold2(), { back: 1, turn: 0, hold: 'bottles' }), { T, dir: 1, blur: 3 })] });

// ------------------------------------------------------------ 27-34  o dialogo (campo e contracampo)
const ethCU = (T, o = {}) => A('ethan', E_CU, pose(o.pose || POSE.hold2(), { ex: o.ex || 'worried', turn: .3, hold: o.hold === undefined ? 'bottles' : o.hold, look: [1, -.05] }, o.p || {}), { T, dir: 1 });
const danCU = (T, o = {}) => A('daniel', o.at || D_IN, pose(o.pose || POSE.idle(), { ex: o.ex || 'tired', turn: .3, look: [1, .05] }, o.p || {}), { T, dir: -1 });
const cuE = (z0 = 1.45, z1 = 1.6) => dolly(() => camOn('gin_cuE', ...E_CU, 1.45, z0), () => camOn('gin_cuE', ...E_CU, 1.45, z1));
const cuD = (z0 = 1.3, z1 = 1.45, at = D_IN) => dolly(() => camOn('gin_cuD', ...at, 1.42, z0), () => camOn('gin_cuD', ...at, 1.42, z1));
S(GAT('g_standoff'), { p: 'gin_cuD', cam: cuD(1.2, 1.35, D_E), actors: (lt, T) => [danCU(T, { at: [lerp(D_E[0], D_IN[0], eio(lt / 2)), lerp(D_E[1], D_IN[1], eio(lt / 2))], pose: POSE.stop(), ex: 'worried' })] });
S(BT(28), { p: 'gin_cuE', cam: cuE(1.4, 1.55), actors: (lt, T) => [ethCU(T, { ex: 'suspicious' })] });
S(BT(28) + 1.6, { p: 'gin_cuD', cam: cuD(1.35, 1.5), actors: (lt, T) => [danCU(T, { ex: 'tired', pose: POSE.chest() })],
  screen: (lt, T) => { if (T > 73.9) lowerThird(T - 73.9, 'DANIEL', 'SOBREVIVENTE') } });
S(BT(29), { p: 'gin_cuE', cam: cuE(1.5, 1.6), actors: (lt, T) => [ethCU(T, { ex: 'neutral' })] });
S(BT(29) + 1.15, { p: 'gin_cuD', cam: cuD(1.45, 1.6), actors: (lt, T) => [danCU(T, { ex: 'suspicious', pose: POSE.explain(CLK) })] });
S(BT(30), { p: 'gin_cuE', cam: cuE(1.55, 1.7), actors: (lt, T) => [ethCU(T, { ex: 'confused' })] });
S(BT(31), { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly(() => camOn('gin_wide', 2.1, -25.0, 1.2, 1.5), () => camOn('gin_wide', 2.1, -25.0, 1.2, 1.75)),
  actors: (lt, T) => [ethCU(T, { ex: 'confused' }), danCU(T, { ex: 'tired', pose: POSE.talk(CLK) })] });
S(BT(32), { p: 'gin_cuD', cam: cuD(1.55, 1.85), actors: (lt, T) => [danCU(T, { ex: 'stern' })] });
S(BT(33), { p: 'gin_cuE', cam: cuE(1.6, 1.85), actors: (lt, T) => [ethCU(T, { ex: 'determined', hold: null, pose: POSE.fist() })] });
S(BT(33) + 2.0, { p: 'gin_cuD', cam: cuD(1.5, 1.7), actors: (lt, T) => [danCU(T, { ex: 'sad', p: { headY: 10 * eio(lt / .8), look: [0, 1] } })] });
S(BT(34), { p: 'gin_cuD', cam: cuD(1.7, 2.05), actors: (lt, T) => [danCU(T, { ex: 'sorrow', p: { headY: 8, look: [.4, .6] } })] });

// ------------------------------------------------------------ 35-40  barulho na rua; os infectados caminhando juntos
const GIN_GLASS = [[-7.5, -21.0, .35], [7.5, -21.0, .35], [7.5, -21.0, 2.85], [-7.5, -21.0, 2.85]];
const hordeOut = (n, T, o = {}) => horde(n, T, { n: 12, x0: -28, x1: 30, lane: [-2.8, 2.6], speed: .85, dir: -1, avoid: CARS_GAS, ...o });
const E_WIN = [-3.9, -21.85], D_WIN = [-2.9, -21.95];
S(BT(35), { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly(() => camOn('gin_wide', 2.1, -25.0, 1.2, 1.55), () => camOn('gin_wide', 2.1, -25.0, 1.2, 1.7)),
  actors: (lt, T) => [ethCU(T, { ex: 'confused', hold: null, pose: POSE.idle(), p: { look: [1, 0] } }), danCU(T, { ex: 'sad', p: { headY: 6 } })] });
S(BT(36), { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly(() => camOn('gin_wide', 2.1, -25.0, 1.2, 1.7), () => camOn('gin_wide', -.8, -23.0, 1.2, 1.45)), shake: (lt, T) => T > 94.3 && T < 95.3 ? .3 : 0,
  actors: (lt, T) => { const w = walkPath([E_CU, [1.4, -23.6], E_WIN], lt, 2.1, 4.0); const wd = walkTo(D_IN, [1.5, -22.4], lt, 2.4, 3.6);
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, .2), { ex: 'scared' }) : pose(POSE.idle(), { ex: lt < 2 ? 'scared' : 'worried', turn: lt < 2.1 ? sw(lt, .6, .3, -.6) : .1, look: [lt < 2.1 ? -1 : 0, -.2] }), { T, dir: w.moving ? sdir('gin_wide', w.a, w.b) : (lt > 4 ? -1 : 1) }),
      A('daniel', wd.p, wd.moving ? pose(walkPose(wd.ph, wd.k), { ex: 'worried' }) : pose(POSE.idle(), { ex: 'worried', turn: lt < 1.5 ? .3 : -.5, look: [lt < .9 ? 1 : -1, 0] }), { T, dir: -1 })] } });
S(BT(37), { p: 'gin_out', cam: dolly([1200, 640, 1.1], [1200, 640, 1.25]), handheld: .45,
  actors: (lt, T) => hordeOut('gin_out', T, { only: (x, y) => x > -18 && x < 14 }).map(a => ({ ...a, blur: 1.2 })),
  over: (lt, T) => particles('dust', CLK, { n: 25, col: '255,240,220', a: .4 }) });
S(BT(38), { p: 'gas_road', cam: dolly([1150, 660, 1.12], [1230, 650, 1.3]), handheld: .35,
  actors: (lt, T) => hordeOut('gas_road', T, { x0: -40, x1: 16, n: 14, t0: 3 }), over: (lt, T) => particles('dust', CLK, { n: 40, col: '255,235,210', a: .5 }) });
S(BT(39), { p: 'gin_win', occ: ginOcc('gin_win'), cam: dolly(() => camOn('gin_win', -3.4, -21.9, 1.3, 1.3), () => camOn('gin_win', -3.4, -21.9, 1.3, 1.5)),
  under: (lt, T) => { hordeOut('gin_win', T, { n: 12 }).forEach(a => { const g = behindGlass('gin_win', GIN_GLASS, a.ch, a.at, a.pose, T, { alpha: .9, blur: 1.4, dir: a.dir, seed: a.seed }); g.draw() }) },
  actors: (lt, T) => [A('ethan', E_WIN, pose(POSE.crouchPeek(), { ex: 'scared', turn: .45, look: [1, -.3] }), { T, dir: 1 })] });
S(BT(40), { p: 'gas_wide', cam: dolly([1150, 620, 1.18], [1050, 620, 1.3]), handheld: .35,
  actors: (lt, T) => hordeOut('gas_wide', T, { x0: -30, x1: 26, n: 16, t0: 6 }), over: (lt, T) => particles('leaves', CLK, { n: 12, seed: 2 }) });
