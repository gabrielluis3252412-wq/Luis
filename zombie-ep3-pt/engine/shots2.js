// ===================== EPISODIO 3, PARTE 2: blocos 43-73 (a rua estreita, o hospital, o Projeto GWT) =====================

// ============================================================ 43-56  a rua estreita: os infectados seguem a criatura
const E_N = [-.6, 3.4], D_N = [.45, 3.0], M_N = [1.35, 3.55], CRN = [0, 34.03, 11.4];
const nrOver = n => (lt, T) => { particles('dust', CLK, { n: 30, col: '255,200,150', a: .4 }); if (n == 'nr_wide' || n == 'nr_mob') particles('steam', CLK, { n: 6, area: [300, 700, 1800, 500], a: .5 }) };
const nrScr = (k = .7, extra) => (lt, T) => { nightGrade(k); if (extra) extra(lt, T) };
// infectados parados na viela, todos olhando o telhado do fim; um vai ate ela; depois os outros a seguem (relogio do
// episodio, para o movimento continuar dentro das pausas)
const ZN = [['zombie', -1.6, 15.0], ['zombie2', .8, 16.2], ['zombie3', -.4, 18.0], ['zombie', 1.3, 18.9], ['zombie2', -1.8, 21.0], ['zombie3', .2, 23.6], ['zombie', -.9, 25.6], ['zombie3', 1.6, 26.4]];
function polyAt(P, d) { for (let i = 1; i < P.length; i++) { const L = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (d <= L || i == P.length - 1) { const u = clamp(d / L); return [[lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)], [P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]]] } d -= L } return [P[P.length - 1], [0, 1]] }
function zN(n, T, o = {}) {
  const c1 = tinv(BT(47) + .4), c2 = tinv(BT(49) + .3), L = [];
  ZN.forEach(([ch, x, y], i) => {
    const walker = i == 2, c0 = walker ? c1 : c2 + i * .22 + hsh(i) * .3, sp = walker ? .62 : .5 + hsh(i * 3) * .12, d = Math.max(0, CLK - c0) * sp;
    const P = [[x, y], [x * .6, 30.6 + (i % 3) * .5], [x * .6 + 14, 31.4 + (i % 3) * .5]], [p, v] = polyAt(P, d), mv = d > 0 && d < 30;
    const side = Math.abs(v[0]) > Math.abs(v[1]), ph = d / .98 + i;
    const q = mv ? pose(zwalk(ph * 1.1, Math.min(1, d * 3)), { turn: side ? .3 : 0, back: side ? 0 : 1 }) : pose(POSE.zombie(CLK * .7 + i), { back: 1, turn: 0, tilt: -8 + 3 * Math.sin(CLK * .5 + i) });
    if (o.only && !o.only(p)) return;
    L.push(A(ch, p, q, { T, dir: side ? 1 : (i % 2 ? 1 : -1), seed: i * 7 + 3, lit: 'sodium', fog: o.fog ?? .1, blur: o.blur }));
  });
  return L;
}
// a criatura no telhado do fim: olhando para baixo; recua devagar; vira a cabeca de repente para o Ethan; some
const CRN_T = { back: BT(48), snap: wtt('virou', 136.9) + .1, gone: wtt('desapareceu', 141.6) + .25 };
function crN(n, T, o = {}, ao = {}) {
  const b = eio(clamp((T - CRN_T.back) / 2.3)), s = clamp((T - CRN_T.snap) / .18), s2 = eio(clamp((T - CRN_T.snap) / .6)), g = eio(clamp((T - CRN_T.gone) / .45));
  return crAt3(n, CRN[0] + .2 * b, CRN[1] + .75 * b + 2.2 * g, CRN[2] - 1.4 * g, T, { neck: .72 - .2 * b + .15 * s2, crouch: .3 + .25 * b + .4 * g, still: lerp(.85, .95, s), face: lerp(.25, 1, s) * (1 - g),
    look: [0, lerp(.75, .1, s)], eyeGlow: lerp(.5, 1, s), headX: 6 * s2, k: b > 0 && b < 1 ? .35 : 0, ph: b * 1.5, tiltH: 6 * s2 * Math.sin(CLK * .7), breath: 1, ...o }, { dir: 1, ...ao });
}
const nrRoofOcc = occDepth('nr_roof', [[-8, 8, 34.0, 46, 0, 11.4]]);
const trio = (n, T, o = {}) => [
  A('ethan', o.ea || E_N, pose(o.ep || POSE.idle(), { ex: o.ex || 'scared', turn: o.et ?? 0, look: o.el || [0, -.6] }, o.e || {}), { T, dir: o.edir ?? 1, lit: 'sodium', blur: o.eb }),
  A('daniel', o.da || D_N, pose(o.dp || POSE.idle(), { ex: o.dex || 'worried', turn: o.dt ?? 0, look: o.dl || [0, -.6] }, o.d || {}), { T, dir: o.ddir ?? 1, lit: 'sodium', blur: o.db }),
  A('marcos', o.ma || M_N, pose(o.mp || POSE.torchLow(), { ex: o.mex || 'stern', turn: o.mt ?? 0, look: o.ml || [0, -.6], hold: 'flashlight' }, o.m || {}), { T, dir: o.mdir ?? 1, lit: 'sodium', blur: o.mb }),
];
S(BT(43), { p: 'nr_wide', cam: dolly([1200, 820, 1.12], [1200, 760, 1.3]), handheld: .45, over: nrOver('nr_wide'), screen: nrScr(),
  actors: (lt, T) => [WK('nr_wide', 'ethan', [[-.4, -1.2], E_N], lt, 0, 2.0, T, { ex: 'worried', wp: { back: 1, turn: 0 }, sp: { back: 1, turn: 0 } }),
    WK('nr_wide', 'daniel', [[.6, -1.6], D_N], lt, .15, 2.1, T, { ex: 'tired', wp: { back: 1, turn: 0 }, sp: { back: 1, turn: 0 } }),
    WK('nr_wide', 'marcos', [[1.6, -1.0], M_N], lt, 0, 1.9, T, { ex: 'stern', wp: { back: 1, turn: 0, hold: 'flashlight' }, sp: { back: 1, turn: 0, hold: 'flashlight' } }), ...zN('nr_wide', T, { blur: 1.2 })] });
S(BT(44), { p: 'nr_trio', cam: dolly(() => camOn('nr_trio', .4, 3.4, 1.45, 1.35), () => camOn('nr_trio', .4, 3.4, 1.5, 1.6)), handheld: .4, over: nrOver('nr_trio'), screen: nrScr(),
  actors: (lt, T) => trio('nr_trio', T, { mp: lt > .5 ? POSE.stop() : POSE.torchLow(), mex: 'stern', ml: [0, -.4], el: [0, -.4], dl: [0, -.4], ex: 'scared', dex: 'scared' }) });
S(BT(45), { p: 'nr_mob', cam: dolly([1050, 900, 1.12], [1100, 760, 1.35]), handheld: .35, over: nrOver('nr_mob'), screen: nrScr(.75),
  actors: (lt, T) => zN('nr_mob', T) });
S(BT(46), { p: 'nr_roof', cam: dolly(() => camOn('nr_roof', CRN[0], CRN[1], CRN[2] - 3.0, 1.25), () => camOn('nr_roof', CRN[0], CRN[1], CRN[2] + .5, 1.75)), handheld: .3, occ: nrRoofOcc, over: nrOver('nr_roof'), screen: nrScr(.8, (lt, T) => heartbeat(CLK, .5)),
  actors: (lt, T) => [crN('nr_roof', T)] });
S(BT(47), { p: 'nr_mob', cam: dolly(() => camOn('nr_mob', -.4, 19, 1.2, 1.5), () => camOn('nr_mob', -.3, 22, 1.2, 1.7)), handheld: .35, over: nrOver('nr_mob'), screen: nrScr(.75),
  actors: (lt, T) => zN('nr_mob', T) });
S(BT(48), { p: 'nr_roof', cam: dolly(() => camOn('nr_roof', CRN[0], CRN[1], CRN[2] + .5, 1.9), () => camOn('nr_roof', CRN[0], CRN[1] + .5, CRN[2] + .6, 2.2)), handheld: .3, occ: nrRoofOcc, over: nrOver('nr_roof'), screen: nrScr(.8),
  actors: (lt, T) => [crN('nr_roof', T)] });
S(BT(49), { p: 'nr_wide', cam: dolly([1200, 760, 1.35], [1200, 700, 1.55]), handheld: .3, over: nrOver('nr_wide'), screen: nrScr(),
  actors: (lt, T) => [...trio('nr_wide', T, { e: { back: 1 }, d: { back: 1 }, m: { back: 1 }, et: 0, dt: 0, mt: 0 }), ...zN('nr_wide', T, { blur: 1 })] });
// depois da pausa g_follow
S(GAT('g_follow'), { p: 'nr_trio', cam: push('nr_trio', D_N, 1.5, 1.8, 2.0), handheld: .35, over: nrOver('nr_trio'), screen: nrScr(),
  actors: (lt, T) => trio('nr_trio', T, { dex: 'worried', dl: [.2, -.5], dt: .15, ex: 'scared', eb: 3, mb: 3 }) });
S(wtt('o', 131.06) - .2, { p: 'nr_trio', cam: push('nr_trio', E_N, 1.55, 2.0, 2.3), handheld: .35, over: nrOver('nr_trio'), screen: nrScr(),
  actors: (lt, T) => trio('nr_trio', T, { ex: 'whisper', el: [-.2, -.3], et: -.15, dex: 'worried', db: 3, mb: 3 }) });
S(BT(51), { p: 'nr_trio', cam: push('nr_trio', D_N, 1.5, 1.85, 2.1), handheld: .35, over: nrOver('nr_trio'), screen: nrScr(),
  actors: (lt, T) => trio('nr_trio', T, { dex: 'suspicious', dl: [.3, -.5], dt: .2, ex: 'scared', eb: 3, mb: 3 }) });
// a cabeca vira de repente (camera lenta depois do estalo)
S(BT(52), { p: 'nr_roof', cam: (lt, u) => { const s = clamp((BT(52) + lt - CRN_T.snap) / .25); return camOn('nr_roof', CRN[0], CRN[1] + .6, CRN[2] + .7, lerp(2.0, 3.1, eout(s)) + .15 * u) }, handheld: .25, occ: nrRoofOcc,
  shake: (lt, T) => T > CRN_T.snap && T < CRN_T.snap + .3 ? .25 : 0, over: nrOver('nr_roof'), screen: nrScr(.8, (lt, T) => { if (T > CRN_T.snap) heartbeat(CLK, 1) }),
  actors: (lt, T) => [crN('nr_roof', T > CRN_T.snap ? CRN_T.snap + (T - CRN_T.snap) * .45 : T)] });
S(BT(53), { p: 'nr_trio', cam: push('nr_trio', E_N, 1.62, 2.6, 3.2), handheld: .2, over: nrOver('nr_trio'), screen: nrScr(.8, (lt, T) => heartbeat(CLK, 1)),
  actors: (lt, T) => trio('nr_trio', T, { ex: 'shock', el: [0, -.8], et: 0, e: { headY: -4 }, db: 4, mb: 4 }) });
// depois da pausa g_eyes: some atras do telhado
S(GAT('g_eyes'), { p: 'nr_roof', cam: dolly(() => camOn('nr_roof', CRN[0], CRN[1] + .6, CRN[2] + .6, 2.3), () => camOn('nr_roof', CRN[0], CRN[1] + .6, CRN[2] + .3, 2.0)), handheld: .3, occ: nrRoofOcc, over: nrOver('nr_roof'), screen: nrScr(.8),
  actors: (lt, T) => [crN('nr_roof', T)] });
S(BT(55), { p: 'nr_trio', cam: push('nr_trio', M_N, 1.6, 1.9, 2.2), handheld: .6, over: nrOver('nr_trio'), screen: nrScr(),
  actors: (lt, T) => trio('nr_trio', T, { mex: 'scared', mt: .3, ml: [.6, 0], mp: POSE.torch(), ex: 'scared', eb: 3, db: 3 }) });
S(BT(56), { p: 'nr_wide', cam: dolly([1150, 820, 1.15], [1000, 900, 1.3]), handheld: .9, over: nrOver('nr_wide'), screen: nrScr(),
  actors: (lt, T) => [WK('nr_wide', 'marcos', [M_N, [1.25, .9]], lt, 0, 2.3, T, { run: .9, ex: 'scared', wp: { hold: 'flashlight' } }), WK('nr_wide', 'ethan', [E_N, [-.6, .6]], lt, .2, 2.5, T, { run: .9, ex: 'scared' }), WK('nr_wide', 'daniel', [D_N, [.35, 1.2]], lt, .35, 2.7, T, { run: .9, ex: 'scared' })] });

// ============================================================ 57-62  o hospital antigo; a passagem de servico
const hpScr = (k = .9, extra) => (lt, T) => { nightGrade(k); if (extra) extra(lt, T) };
const hpOver = n => (lt, T) => particles('dust', CLK, { n: 24, col: '190,205,255', a: .3 });
const RUN_H = [[-27, .6], [-18, 1.6], [-9, 3.0], [-3.5, 3.9]];
S(BT(57), { p: 'hp_wide', cam: dolly([1150, 720, 1.1], [1350, 640, 1.28]), handheld: .5, over: hpOver('hp_wide'), screen: hpScr(),
  actors: (lt, T) => [WK('hp_wide', 'marcos', RUN_H, lt, 0, 3.4, T, { run: .85, ex: 'worried', wp: { hold: 'flashlight' } }), WK('hp_wide', 'ethan', RUN_H.map(p => [p[0] - 1.2, p[1] - .5]), lt, .1, 3.6, T, { run: .85, ex: 'worried' }), WK('hp_wide', 'daniel', RUN_H.map(p => [p[0] - 2.2, p[1] + .3]), lt, .2, 3.7, T, { run: .85, ex: 'tired' })] });
const E_A = [-2.3, 4.0], D_A = [-3.4, 4.4], M_A = [-1.2, 4.5];
const arrive = (n, T, o = {}) => [A('ethan', E_A, pose(o.ep || POSE.idle(), { ex: o.ex || 'worried', turn: .2, look: [0, -.8] }), { T, dir: 1 }), A('daniel', D_A, pose(o.dp || POSE.panting(), { ex: 'tired', turn: .2, look: [.3, -.5] }), { T, dir: 1 }),
  A('marcos', M_A, pose(POSE.torchLow(), { ex: 'suspicious', turn: .3, look: [.6, -.6], hold: 'flashlight' }), { T, dir: 1 })];
S(GAT('g_hosp'), { p: 'hp_arrive', cam: dolly(() => camOn('hp_arrive', -2.3, 4.2, 1.3, 1.35), () => camOn('hp_arrive', -1.0, 6.0, 4.0, 1.5)), handheld: .4, over: hpOver('hp_arrive'), screen: hpScr(),
  actors: (lt, T) => arrive('hp_arrive', T) });
// lampada fluorescente piscando no corredor (unica que ainda acende)
const flick = t => { const a = Math.sin(t * 37) > .2 ? 1 : .25, b = hsh(Math.floor(t * 9)) > .78 ? .15 : 1; return a * b };
const corrLamp = (n, k = 1) => { const p = proj(n, 0, 2, 2.93), m = pxm(n, 0, 2), f = flick(CLK); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(p[0], p[1], m * 2.4, 'rgba(200,230,255,A)', .35 * f * k); X.restore(); darkness(.35 * (1 - f) * k, []) };
// gancho: um estrondo metalico no fundo do corredor; a lampada apaga por um instante e volta piscando (ninguem aparece)
const clangDt = () => CLK - tinv(HK.clang);
const clangLamp = () => { const dt = clangDt(); return dt < 0 ? 1 : dt < .5 ? .05 : dt < 1.0 ? (hsh(Math.floor(CLK * 14)) > .45 ? .9 : .1) : 1 };
S(BT(59), { p: 'hc_corr', cam: dolly([1200, 640, 1.1], [1200, 620, 1.35]), handheld: .3, shake: () => { const dt = clangDt(); return dt > 0 && dt < .45 ? .3 * (1 - dt / .45) : 0 },
  over: (lt, T) => { const lk = clangLamp(); corrLamp('hc_corr', lk); if (lk < .5) darkness(.5 * (1 - lk), []); amberAlarm('hc_corr', CLK, .25, [[-1.23, -6, 2.55], [-1.23, 6, 2.55]]); particles('dust', CLK, { n: 30, col: '220,235,255', a: .45 }) } });
const PAS = [[23.6, 6.0], [22.4, 9.0], [21.5, 11.6], [21.2, 12.6]];
S(BT(60), { p: 'hp_side', cam: dolly([1150, 820, 1.12], [1200, 760, 1.28]), handheld: .45, over: (lt, T) => { const p = proj('hp_side', 20.24, 14, 2.8); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(p[0], p[1], 90, 'rgba(255,200,140,A)', .35); X.restore(); hpOver('hp_side')(lt, T) }, screen: hpScr(.85),
  actors: (lt, T) => [WK('hp_side', 'ethan', PAS, lt + .3, 0, 5.6, T, { ex: 'worried', wp: { hold: 'map', b: [-12, -6], f: TG(40, -62) } }), WK('hp_side', 'marcos', PAS.map(p => [p[0] + .29, p[1] + 1.1]), lt + .3, 0, 5.4, T, { ex: 'stern', wp: { hold: 'flashlight' } }), WK('hp_side', 'daniel', PAS.map(p => [p[0] - .72, p[1] + .24]), lt + .3, .1, 5.7, T, { ex: 'tired' })] });
const SVD = [[20.07, 13.2, 0], [20.07, 14.8, 0], [20.07, 14.8, 2.24], [20.07, 13.2, 2.24]], SVD_T = BT(61) + 1.0;
const E_L = [21.15, 12.4], M_L = [20.85, 13.3], D_L = [21.9, 11.8];
S(BT(61), { p: 'hp_look', cam: dolly(() => camOn('hp_look', 21.0, 13.4, 1.4, 1.35), () => camOn('hp_look', 20.6, 14.0, 1.3, 1.6)), handheld: .4, under: (lt, T) => { if (T > SVD_T) doorSwing('hp_look', SVD, 80 * eout(clamp((T - SVD_T) / 1.1)), '#06070a') },
  over: (lt, T) => { const p = proj('hp_look', 20.24, 14, 2.8); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(p[0], p[1], 110, 'rgba(255,200,140,A)', .35); X.restore() }, screen: hpScr(.85),
  actors: (lt, T) => [A('marcos', M_L, pose(T > SVD_T - .4 && T < SVD_T + .8 ? POSE.door() : POSE.torch(), { ex: 'stern', turn: -.2, hold: 'flashlight' }), { T, dir: -1 }), A('ethan', E_L, pose(POSE.mapRead(), { ex: 'worried', hold: 'map', turn: -.2 }), { T, dir: -1 }),
    A('daniel', D_L, pose(POSE.idle(), { ex: 'suspicious', turn: .4, look: [1, 0] }), { T, dir: 1 })] });
// o corredor escuro, lanternas
const torchBeam = (n, at, dir, ang, len = 1600, sp = 16, a = .9) => { const o = torchAt(n, at, dir, 1.15, .22); return { beam: [o[0], o[1], ang, len, sp], a } };
const CORR = [[0, -10.4], [0, -4.2], [.3, -1.0], [2.2, -.2]];
S(BT(62), { p: 'hc_corr', cam: dolly([1200, 680, 1.12], [1210, 640, 1.35]), handheld: .45,
  over: (lt, T) => { const m = WKpos(CORR.map(p => [p[0] - .45, p[1] + .8]), lt + .6, 0, 4.2); darkness(.62, [torchBeam('hc_corr', m, 1, -88 + 10 * Math.sin(CLK * 1.3), 1200, 14), { x: 1200, y: 420, r: 260, a: .5 * flick(CLK) }]); corrLamp('hc_corr', .7); amberAlarm('hc_corr', CLK, .25, [[-1.23, -6, 2.55], [-1.23, 6, 2.55]]) },
  actors: (lt, T) => [WK('hc_corr', 'marcos', CORR.map(p => [p[0] - .45, p[1] + .8]), lt + .6, 0, 4.2, T, { ex: 'stern', wp: { back: 1, turn: 0, hold: 'flashlightOn' }, sp: { hold: 'flashlightOn' } }),
    WK('hc_corr', 'ethan', CORR, lt + .6, 0, 4.4, T, { ex: 'worried', wp: { back: 1, turn: 0 } }), WK('hc_corr', 'daniel', CORR.map(p => [p[0] + .35, p[1] - 1.2]), lt + .6, 0, 4.6, T, { ex: 'tired', wp: { back: 1, turn: 0 } })] });

// ============================================================ 63-73  a sala de seguranca: o computador, a pasta, a foto; a energia cai
const E_S = [5.75, -.4], D_S = [4.75, .55], M_S = [4.55, -1.25], BATT = [5.95, 1.15], E_F = [4.2, -.5];
const MON_T = BT(63) + 3.0;   // o monitor acende
const secLights = (n, o = {}) => { const L = []; if (o.mon) { const p = proj(n, 6.79, -.6, 1.12); L.push({ x: p[0], y: p[1], r: pxm(n, 6.79, -.6) * 2.2 * o.mon, a: .85 * o.mon }) } if (o.torch) L.push(o.torch); if (o.extra) L.push(...o.extra); return L };
const secOver = (n, o = {}) => (lt, T) => { if (o.mon) monitorFx(n, o.mon(lt, T), '80,150,255', o.scr ? o.scr(lt, T) : {}); darkness(o.dk ?? .55, secLights(n, { mon: o.mon ? o.mon(lt, T) : 0, torch: o.torch ? o.torch(lt, T) : null })); particles('dust', CLK, { n: 22, col: '200,220,255', a: .4 }) };
const mTorch = (n, at, ang, dir = 1) => () => torchBeam(n, at, dir, ang + 6 * Math.sin(CLK * .9), 1500, 15, .85);
const glowMon = k => ['rgba(110,170,255,.9)', .45 * k, 30];
S(BT(63), { p: 'hs_wide', cam: dolly([1350, 900, 1.12], [1400, 860, 1.32]), handheld: .4,
  over: secOver('hs_wide', { mon: (lt, T) => clamp((T - MON_T) / .3), torch: mTorch('hs_wide', M_S, -30) }),
  actors: (lt, T) => { const up = lt > 2.2; return [A('ethan', up ? WKpos([BATT, E_S], lt, 2.2, 2.9) : BATT, up ? pose(lt < 2.9 ? walkPose((lt - 2.2) * 2, 1) : POSE.reach(), { ex: 'determined', turn: .2 }) : pose(POSE.grabLow(), { ex: 'determined', turn: .3 }), { T, dir: 1, glow: T > MON_T ? glowMon(1) : undefined }),
    A('marcos', M_S, pose(POSE.torch(), { ex: 'stern', turn: .3, hold: 'flashlightOn' }), { T, dir: 1 }), A('daniel', D_S, pose(POSE.idle(), { ex: 'tired', turn: .3, look: [.5, 0] }), { T, dir: 1 })] } });
S(BT(64), { p: 'hs_desk', cam: dolly([1250, 700, 1.15], [1250, 680, 1.45]), handheld: .3,
  over: secOver('hs_desk', { mon: (lt, T) => 1, scr: (lt, T) => ({ folder: T > wtt('pasta', 168.5) }), torch: mTorch('hs_desk', M_S, -20), dk: .5 }),
  actors: (lt, T) => [A('ethan', E_S, pose(POSE.type(CLK), { ex: 'worried', turn: .1, back: 1 }), { T, dir: 1, glow: glowMon(1) })] });
const GWT_ON = BT(65);
S(BT(65), { p: null, screen: (lt, T) => gwtUI(T, lt, { mode: 'folder', t0: 0, sub: 1.4, s: lerp(1.0, 1.08, lt / 2.3) }) });
const ETH_CALL = wtt('daniel', 173.6) - .15;
S(BT(66), { p: null, screen: (lt, T) => gwtUI(T, T - GWT_ON, { mode: 'folder', t0: -1, sub: 0, open: eio(clamp(lt / 2)) * .3, s: lerp(1.08, 1.15, lt / 2) }) });
S(ETH_CALL, { p: 'hs_face', cam: dolly(() => camOn('hs_face', ...E_F, 1.55, 1.0), () => camOn('hs_face', ...E_F, 1.55, 1.05)), handheld: .35,
  over: secOver('hs_face', { dk: .5, extra: [] , mon: () => 0 }),
  actors: (lt, T) => [A('ethan', E_F, pose(POSE.idle(), { ex: lt < .3 ? 'shock' : 'scared', turn: sw(lt, .1, 0, .7), look: [sw(lt, .05, 0, .9), .1] }), { T, dir: -1, glow: glowMon(1.2) })] });
S(BT(67), { p: null, screen: (lt, T) => gwtUI(T, lt, { mode: 'grid', t0: .1, s: lerp(1.0, 1.06, lt / 3.8) }) });
S(BT(68), { p: 'hs_desk', cam: dolly([1250, 680, 1.25], [1250, 680, 1.45]), handheld: .3,
  over: secOver('hs_desk', { mon: () => 1, scr: () => ({ grid: 1 }), torch: mTorch('hs_desk', M_S, -20), dk: .5 }),
  actors: (lt, T) => [A('ethan', E_S, pose(POSE.type(CLK * .4), { ex: 'scared', turn: .1, back: 1 }), { T, dir: 1, glow: glowMon(1) })] });
S(BT(69), { p: null, screen: (lt, T) => gwtUI(T, lt, { mode: 'photo', t0: 0, zd: 5.5, s: 1.02 }) });
// depois da pausa g_photo: o Marcos e o Daniel atras do Ethan (contra-plano a partir do monitor)
const D_S2 = [4.0, .25], M_S2 = [4.1, -1.15];
S(GAT('g_photo'), { p: 'hs_face', cam: dolly(() => camOn('hs_face', M_S2[0], M_S2[1], 1.5, 1.1, 80), () => camOn('hs_face', M_S2[0], M_S2[1], 1.5, 1.23, 80)), handheld: .3,
  over: secOver('hs_face', { dk: .45, torch: () => ({ x: 600, y: 900, r: 300, a: .35 }) }),
  actors: (lt, T) => [A('marcos', M_S2, pose(POSE.torchLow(), { ex: 'stern', turn: -.35, look: [.5, .1], hold: 'flashlightOn' }), { T, dir: -1, glow: glowMon(1) }),
    A('daniel', D_S2, pose(POSE.idle(), { ex: 'worried', turn: -.3, look: [-.3, .1] }), { T, dir: -1, glow: glowMon(.9), blur: 3 }),
    A('ethan', [5.3, -.1], pose(POSE.idle(), { ex: 'scared', turn: .6 }), { T, dir: -1, glow: glowMon(1.2), blur: 7, k: .55 })] });
S(BT(71), { p: 'hs_face', cam: dolly(() => camOn('hs_face', D_S2[0], D_S2[1], 1.55, 1.1, -60), () => camOn('hs_face', D_S2[0], D_S2[1], 1.55, 1.27, -60)), handheld: .3,
  over: secOver('hs_face', { dk: .45 }),
  actors: (lt, T) => [A('daniel', D_S2, pose(POSE.idle(), { ex: 'suspicious', turn: -.3, look: [-.5, .1] }), { T, dir: -1, glow: glowMon(1) }),
    A('marcos', M_S2, pose(POSE.torchLow(), { ex: 'stern', turn: -.2, hold: 'flashlightOn' }), { T, dir: -1, glow: glowMon(.8), blur: 3 }),
    A('ethan', [5.3, -.85], pose(POSE.idle(), { ex: 'scared', turn: -.6 }), { T, dir: -1, glow: glowMon(1.2), blur: 7, k: .55 })] });
const OFF_T = wtt('acabou', 194.3);
S(BT(72), { p: null, screen: (lt, T) => gwtUI(T, lt, { mode: 'grid', t0: -2, off: OFF_T - BT(72), glitch: clamp((lt - (OFF_T - BT(72) - 1.2)) / 1.2), s: 1.05 }) });
S(OFF_T + .45, { p: 'hs_face', cam: dolly(() => camOn('hs_face', ...E_F, 1.55, 1.02), () => camOn('hs_face', ...E_F, 1.55, 1.09)), handheld: .25,
  over: (lt, T) => darkness(.92, [{ x: 1200, y: 700, r: 520 * (1 - clamp(lt / 2.2)) + 120, a: .55 * (1 - clamp(lt / 2.6)) + .12 }]),
  actors: (lt, T) => [A('ethan', E_F, pose(POSE.idle(), { ex: 'scared', turn: 0, look: [0, 0] }), { T, dir: -1, glow: glowMon(1 - clamp(lt / .8)) })] });
