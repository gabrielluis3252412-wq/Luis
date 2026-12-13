// ===================== DIA 10: UMA NOVA AMEACA (falas 55 a 65) =====================
// Noite, so as lanternas. Cantinho de dormir (mkb_corner), deposito (mkb_dpwide com o sprite 'rack', mkb_dpwin: a janelinha
// com grades no alto da parede do fundo, x 10.5, z 2.15) e a lousa (mkb_lousa).
const N10 = { ze: [9.0, 3.2], it: [9.95, 3.25], gu: [10.85, 3.3], bob: [9.45, 3.0], lamp: [8.7, 4.3] };
const N10L = () => { const l = scr('mkb_corner', N10.lamp[0], N10.lamp[1], .25); return { x: l.x, y: l.y, r: 900 * l.s, k: .9, warm: .3 } };
const night10 = (extra = () => []) => (lt, T) => nightFX(.62, [N10L(), ...extra(lt, T)], '12,14,40');
const n10Sit = (ch, at, ex, o = {}) => A(ch, at, pose(o.p || POSE.sitWall(), { ex, turn: o.turn ?? .35, look: o.look || [0, 0], ...(o.q || {}) }), { T: o.T, dir: o.dir ?? -1, cast: 0, lit: 'lanternT', noGest: 1, ...(o.A || {}) });
// o arranhado do deposito (do fundo, atras da camera do cantinho): todos olham para tras a direita
REACT.push([LT(55) - .6, 1, 0, 1, 1.4]);
const n10Acts = (lt, T, o = {}) => [n10Sit('seuze', N10.ze, o.ze || 'worried', { T, dir: 1 }), n10Sit('itham', N10.it, o.it || 'worried', { T }), o.gu === null ? null : (o.gu || n10Sit('gustavo', N10.gu, 'scared', { T })),
  DOG_('mkb_corner', N10.bob, { ex: o.bob || 'alert', sit: 1, wag: 0, bark: o.bark || 0, look: [.8, -.2] }, { dir: 1 })];
S(LT(55) - .2, { p: 'mkb_corner', lit: 'lanternT', cam: dolly(() => camOn('mkb_corner', 9.9, 3.3, .8, 1.5), () => camOn('mkb_corner', 9.9, 3.3, .8, 1.7)), handheld: .2,
  actors: (lt, T) => n10Acts(lt, T, { it: 'scared', ze: 'worried' }), over: night10() });
S(LT(56) - .12, { p: 'mkb_corner', lit: 'lanternT', dof: 1, cam: (lt) => camOn('mkb_corner', N10.ze[0], N10.ze[1], .85, 2.3 + lt * .04, -20, -20),
  actors: (lt, T) => n10Acts(lt, T, { ze: 'stern', it: 'scared' }), over: night10() });
S(LT(57) - .12, { p: 'mkb_corner', lit: 'lanternT', cam: dolly(() => camOn('mkb_corner', 10.3, 3.3, 1.1, 1.7), () => camOn('mkb_corner', 10.5, 3.3, 1.2, 1.95)),
  actors: (lt, T) => { const up = clamp(lt / .5); return n10Acts(lt, T, { it: 'deadpan', gu: A('gustavo', N10.gu, pose(up < 1 ? POSE.sitWall() : { b: [-12, -6], f: TG(60, -150), hold: 'flashlightOn' }, { ex: 'determined', turn: .3, air: up < 1 ? 0 : 3 * Math.abs(Math.sin(lt * 4)) }), { T, dir: -1, cast: 0, lit: 'lanternT' }) }) },
  over: night10((lt) => { const g = scr('mkb_corner', N10.gu[0], N10.gu[1], 2.0); return lt > .5 ? [{ x: g.x, y: g.y, r: 120, k: .9, cone: [-1.9, .3, 900] }] : [] }),
  post: (lt) => { if (lt > .6) sparkle(W * .62, H * .2, 30 * Math.abs(Math.sin(lt * 4)), 1) } });
const guStand = (T, ex, o = {}) => A('gustavo', N10.gu, pose(o.p || { b: [-12, -6], f: TG(40, -60), hold: 'flashlightOn' }, { ex, turn: .3, ...(o.q || {}) }), { T, dir: -1, cast: 0, lit: 'lanternT', ...(o.A || {}) });
S(LT(58) - .12, { p: 'mkb_corner', lit: 'lanternT', dof: 1, cam: (lt) => camOn('mkb_corner', N10.it[0], N10.it[1], .85, 2.3, 10, -20),
  actors: (lt, T) => n10Acts(lt, T, { it: 'annoyed', gu: guStand(T, 'pout') }), over: night10() });
S(LT(59) - .12, { p: 'mkb_corner', lit: 'love', dof: 1, cam: dolly(() => camOn('mkb_corner', N10.gu[0], N10.gu[1], 1.5, 2.1, 0, -30), () => camOn('mkb_corner', N10.gu[0], N10.gu[1], 1.5, 2.3, 0, -30)),
  actors: (lt, T) => [guStand(T, T > wtt('coração', 269.6) - .4 ? 'wink' : 'love', { p: { b: TG(10, -60), f: TG(40, -60), hold: 'flashlightOn' }, q: { cheek: 1 } })], over: night10(),
  post: (lt) => heartsFX(lt, W * .5, H * .4, .8, { n: 10, r: 300, side: 1 }) });
S(LT(60) - .12, { p: 'mkb_corner', lit: 'lanternT', cam: (lt) => camOn('mkb_corner', N10.it[0], N10.it[1], 1.0, 2.0 + lt * .1, 0, -20), shake: () => .25,
  actors: (lt, T) => [A('itham', N10.it, pose(POSE.handsHead(), { ex: 'angry', turn: .2 }), { T, dir: -1, cast: 0, lit: 'lanternT', noGest: 1 }), DOG_('mkb_corner', N10.bob, { ex: 'alert', sit: 1 }, { dir: 1 })],
  over: night10() });

// ---------- pausa: o ataque no deposito (tensao real) ----------
const WIN = [10.5, 27.5, 2.15];   // janelinha com grades (parede do fundo do deposito)
const rackK = (lt) => eio(clamp(lt));   // 0 = estante longe, 1 = na frente da janela
function rackSpr(n, k) { const a = proj(n, 7.6, 27.2, 0), b = proj(n, WIN[0], 27.2, 0); return SPR(n, 'rack', [WIN[0], 27.2], (a[0] - b[0]) * (1 - k), (a[1] - b[1]) * (1 - k)) }
const dpNight = (n, lights = () => []) => (lt, T) => { const w = scr(n, WIN[0], WIN[1], WIN[2]); nightFX(.58, [{ x: w.x, y: w.y, r: 420 * w.s, k: .55 }, ...lights(lt, T)], '10,12,36') };
const flashCone = (n, at, ang) => () => { const g = scr(n, at[0], at[1], 1.55); return [{ x: g.x, y: g.y, r: 140, k: .9, cone: [ang, .28, 1300] }] };
STARTLE_G.push(['g_deposito', 1.05, 1], ['g_deposito', 3.45, .8]);
GSH.g_deposito = [
  [0, { p: 'mkb_corner', lit: 'lanternT', cam: (lt) => camOn('mkb_corner', 9.6, 3.2, .7, 1.45), shake: () => .12,
    actors: (lt, T) => n10Acts(lt, T, { it: 'scared', ze: 'scared', gu: guStand(T, 'scared', { A: { noGest: 1 } }), bob: 'growl', bark: Math.max(0, Math.sin(lt * 14)) }).map(a => { if (a && a.pose) { a.pose.turn = -.7; a.pose.look = [-1, -.2] } return a }),
    over: night10(), post: (lt) => pop(lt, W * .4, H * .3, 'AU! AU! AU!', { size: 70, col: '#fff' }) }],
  [1.0, { p: 'mkb_dpwin', cam: (lt) => camOn('mkb_dpwin', WIN[0], WIN[1], WIN[2], 1.5 + lt * .1), handheld: .6, shake: (lt) => lt < .4 ? .9 : .3,
    over: (lt) => { const w = proj('mkb_dpwin', WIN[0], WIN[1] - .05, WIN[2]); shards(lt + 1e-3, 0, w[0], w[1], { n: 40 }); for (let i = 0; i < 3; i++) zHands(w[0] - 160 + i * 150, w[1] - 20 + (i % 2) * 40, 1.4, CLK + i, Math.PI * .5 + (i - 1) * .3, 2);
      dpNight('mkb_dpwin', flashCone('mkb_dpwin', [9.6, 25.0], -1.2))(lt) },
    post: (lt) => pop(lt, W * .5, H * .2, 'CRASH!', { size: 90, col: '#fff', d: .7 }) }],
  [2.0, { p: 'mkb_dpwide', cam: (lt) => camOn('mkb_dpwide', 9.8, 26.6, 1.3, 1.55), handheld: .6, shake: () => .2,
    actors: (lt, T) => { const k = rackK(lt / 1.2); const rx = lerp(7.6, WIN[0], k);
      return [rackSpr('mkb_dpwide', k), A('itham', [rx + .55, 26.5], pose(POSE.push(), { ex: 'determined' }), { T, dir: 1, noGest: 1 }), A('seuze', [rx + .35, 26.1], pose(POSE.push(), { ex: 'determined' }), { T, dir: 1, noGest: 1 }),
        A('gustavo', [8.5, 24.9], pose({ b: TG(30, -60), f: TG(60, -90 + 8 * Math.sin(lt * 30)), hold: 'flashlightOn' }, { ex: 'scared', turn: .2, shake: .4 }), { T, dir: 1, noGest: 1 })] },
    over: (lt) => { dpNight('mkb_dpwide', flashCone('mkb_dpwide', [8.5, 24.9], lt < .9 ? -.6 + Math.sin(lt * 20) * .3 : 2.6))(lt); if (lt > .95) fill('#fffbe0', .9 * (1 - clamp((lt - .95) / .45))) },
    post: (lt) => { if (lt > .95) pop(lt - .95, W * .5, H * .3, 'AI! MEUS OLHOS!', { size: 60, col: '#fff' }) } }],
  [3.4, { p: 'mkb_dpwin', cam: (lt) => camOn('mkb_dpwin', WIN[0] - .45, WIN[1] - .3, 1.6, 1.0 + lt * .04), handheld: .6, shake: () => .35,
    actors: (lt, T) => { const pull = clamp((lt - .45) / .3);
      return [A('itham', [9.55, 27.0], pose(POSE.scared(), { ex: 'scared', turn: .5, look: [1, -.5] }), { T, dir: 1, noGest: 1 }), DOG_('mkb_dpwin', [10.25, 26.7], { ex: 'growl', jump: Math.sin(clamp(lt / .6) * Math.PI) * 1.4, bark: 1 }, { dir: -1, z: .2 })] },
    over: (lt) => { const w = proj('mkb_dpwin', WIN[0], WIN[1] - .05, WIN[2]), pull = clamp((lt - .45) / .3); zHands(w[0], w[1] + 60 + 140 * (1 - pull), 1.8, CLK, Math.PI * .58, 1); dpNight('mkb_dpwin')(lt) },
    post: (lt) => { if (lt > .45) pop(lt - .45, W * .66, H * .3, 'GRRR!', { size: 64, col: '#fff' }) } }],
  [4.6, { p: 'mkb_dpwide', cam: dolly(() => camOn('mkb_dpwide', 10.2, 26.9, 1.6, 1.7), () => camOn('mkb_dpwide', 10.2, 26.9, 1.6, 1.8)), handheld: .2,
    actors: (lt, T) => [rackSpr('mkb_dpwide', 1), A('itham', [10.0, 26.6], pose({ b: TG(40, -170), f: TG(70, -160 + 40 * Math.abs(Math.sin(lt * 12))), hold: 'hammer' }, { ex: 'determined', back: 1 }), { T, dir: 1, noGest: 1 })],
    over: (lt) => { const a = proj('mkb_dpwide', WIN[0] - .7, 27.1, 2.2), b = proj('mkb_dpwide', WIN[0] + .7, 27.1, 2.2); X.save(); outl(6); X.fillStyle = '#c9965b'; X.beginPath(); X.moveTo(a[0], a[1] - 18); X.lineTo(b[0], b[1] - 18); X.lineTo(b[0], b[1] + 18); X.lineTo(a[0], a[1] + 18); X.closePath(); X.fill(); X.stroke(); X.restore();
      dpNight('mkb_dpwide', flashCone('mkb_dpwide', [8.6, 25.0], -.7))(lt) },
    post: (lt) => { if (lt < .6) pop(lt, W * .62, H * .25, 'TOC! TOC!', { size: 56, col: '#fff', d: .6 }) } }],
];
// ---------- falas 61 a 64: depois do susto (deposito, estante na janela) ----------
const DPN = { ze: [11.4, 26.4], it: [9.9, 26.2], gu: [8.6, 25.2], bob: [10.4, 26.0] };
const dpActs = (T, o = {}) => [rackSpr('mkb_dpwide', 1), A('seuze', DPN.ze, pose(o.zeP || POSE.idle(), { ex: o.ze || 'tired', turn: .3 }), { T, dir: -1 }),
  A('itham', DPN.it, pose(o.itP || POSE.idle(), { ex: o.it || 'tired', turn: .3 }), { T, dir: o.itDir ?? -1, ...(o.itA || {}) }),
  A('gustavo', DPN.gu, pose(o.guP || { b: [-12, -6], f: TG(40, -60), hold: 'flashlightOn' }, { ex: o.gu || 'pout', turn: .3 }), { T, dir: 1 }),
  o.bob === null ? null : DOG_('mkb_dpwide', DPN.bob, { ex: 'happy', sit: 1, wag: 1, ...(o.bob || {}) }, { dir: -1 })];
const dpLight = dpNight('mkb_dpwide', () => { const g = scr('mkb_dpwide', DPN.gu[0], DPN.gu[1], 1.4); return [{ x: g.x, y: g.y, r: 700 * g.s, k: .8, warm: .15 }] });
S(LT(61) - .15, { p: 'mkb_dpwide', cam: dolly(() => camOn('mkb_dpwide', 10.2, 26.3, 1.2, 1.4), () => camOn('mkb_dpwide', 10.4, 26.3, 1.2, 1.5)), handheld: .2,
  actors: (lt, T) => dpActs(T, { ze: 'smile', zeP: { b: [-12, -6], f: TG(60, -40) } }), over: dpLight });
S(LT(62) - .15, { p: 'mkb_dpwide', cam: dolly(() => camOn('mkb_dpwide', DPN.it[0], DPN.it[1], 1.0, 1.9, 40, -20), () => camOn('mkb_dpwide', DPN.it[0], DPN.it[1], 1.0, 2.05, 40, -20)), dof: 1,
  actors: (lt, T) => [A('itham', [DPN.it[0] + .1, DPN.it[1]], pose(POSE.kneel(), { ex: 'relief', turn: .5, b: TG(60, -40), f: TG(70, -46) }), { T, dir: 1, noGest: 1 }), DOG_('mkb_dpwide', [DPN.it[0] + .55, DPN.it[1] - .1], { ex: 'happy', sit: 1, wag: 1 }, { dir: -1 })],
  over: dpLight, post: (lt) => heartsFX(lt, W * .55, H * .45, .5, { n: 4, r: 140, side: 1 }) });
S(LT(63) - .15, { p: 'mkb_dpwide', cam: dolly(() => camOn('mkb_dpwide', DPN.gu[0], DPN.gu[1], 1.45, 2.0, 20, -30), () => camOn('mkb_dpwide', DPN.gu[0], DPN.gu[1], 1.45, 2.15, 20, -30)), dof: 1,
  actors: (lt, T) => [A('gustavo', DPN.gu, pose(T > wtt('Eu', 279.4) - .1 ? { b: [-12, -6], f: TG(60, -130), hold: 'flashlightOn' } : POSE.stop(), { ex: T > wtt('Eu', 279.4) - .1 ? 'smug' : 'pout', turn: .3 }), { T, dir: 1 })], over: dpLight });
S(LT(64) - .15, { p: 'mkb_dpwide', cam: (lt) => camOn('mkb_dpwide', 9.3, 25.8, 1.3, 1.65),
  actors: (lt, T) => dpActs(T, { it: 'angry', itP: POSE.point(), itDir: -1, gu: 'grin', bob: { ex: 'neutral' } }), over: dpLight,
  post: (lt) => { const p = { x: W * .3, y: H * .3 }; sweatDrop(p.x, p.y, 1.4, lt) } });
// ---------- pausa: Seu Ze conta as latas e risca a lousa; ao fundo, Gustavo esconde um pacote de bolachas no avental ----------
GSH.g_bolacha = [[0, { p: 'mkb_lousa2', cam: dolly(() => camOn('mkb_lousa2', -11.0, 4.9, 1.3, 1.15), () => camOn('mkb_lousa2', -11.0, 4.9, 1.3, 1.22)), lit: 'lanternT',
  under: lousaUnder((lt) => ({ latas: lt < .9 ? 48 : 41, tally: lt < .9 ? 9 : 10 }), 'mkb_lousa2'),
  actors: (lt, T) => [A('seuze', [-11.4, 5.7], pose({ b: [-12, -6], f: TG(70, -150 + 12 * Math.sin(lt * 20)) }, { ex: 'worried', turn: .9 }), { T, dir: -1, lockHead: 1, noGest: 1 }),
    A('gustavo', [-10.55, 4.0], pose({ over: 'f', b: [-12, -6], f: TG(16, -40), hold: lt < 1.1 ? 'cookieP' : null }, { ex: 'grin', turn: -.6, look: [1, 0], apronG: 1 }), { T, dir: 1, lockHead: 1, noGest: 1, blur: 3 })],
  over: () => nightFX(.4, [{ x: W * .55, y: H * .4, r: 1100, k: .8, warm: .2 }], '12,14,40') }]];
S(LT(65) - .15, { p: 'mkb_lousa2', dof: 0, cam: dolly(() => camOn('mkb_lousa2', -11.3, 5.3, 1.4, 1.3), () => camOn('mkb_lousa2', -11.3, 5.4, 1.4, 1.4)), lit: 'lanternT',
  under: lousaUnder({ latas: 41, tally: 10 }, 'mkb_lousa2'),
  actors: (lt, T) => [A('seuze', [-11.3, 5.6], pose(POSE.idle(), { ex: 'worried', turn: .2 }), { T, dir: 1 })],
  over: () => nightFX(.4, [{ x: W * .55, y: H * .4, r: 1100, k: .8, warm: .2 }], '12,14,40') });
GSH.g_dia20 = [[0, { p: 'mkb_wide', cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, post: (lt) => dayStamp(lt, 2.4, 20, 'O ENCONTRO ROMÂNTICO') }]];
