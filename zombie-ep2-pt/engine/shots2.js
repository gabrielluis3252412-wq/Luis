// ===================== ROTEIRO DE PLANOS, PARTE 2: blocos 41-88 (janela, a historia do Daniel, radio, caderno, corredor) =====================
// ------------------------------------------------------------ 41-44  eles estao se reunindo; silencio ate o grupo sumir
const winHorde = n => (lt, T) => { hordeOut(n, T, { n: 12 }).forEach(a => behindGlass(n, GIN_GLASS, a.ch, a.at, a.pose, T, { alpha: .9, blur: 1.4, dir: a.dir, seed: a.seed }).draw()) };
S(GAT('g_horde'), { p: 'gin_win', occ: ginOcc('gin_win'), cam: dolly(() => camOn('gin_win', -3.4, -21.9, 1.3, 1.3), () => camOn('gin_win', -3.2, -21.9, 1.3, 1.45)), under: winHorde('gin_win'),
  actors: (lt, T) => { const w = walkPath([[1.5, -22.4], [-1.2, -22.2], D_WIN], lt, .2, 1.9);
    return [A('ethan', E_WIN, pose(POSE.crouchPeek(), { ex: 'scared', turn: .45, look: [1, -.3] }), { T, dir: 1 }),
      A('daniel', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried', lean: 14, squash: -.3 }) : pose(POSE.crouchPeek(), { ex: 'worried', turn: .45, look: [1, -.3] }), { T, dir: w.moving ? -1 : 1 })] } });
S(BT(42), { p: 'gin_win', occ: ginOcc('gin_win'), cam: dolly(() => camOn('gin_win', ...D_WIN, 1.0, 1.7), () => camOn('gin_win', ...D_WIN, 1.0, 1.95)), under: winHorde('gin_win'),
  actors: (lt, T) => [A('ethan', E_WIN, pose(POSE.crouchPeek(), { ex: 'scared', turn: .45, look: [1, -.3] }), { T, dir: 1 }),
    A('daniel', D_WIN, pose(POSE.crouchPeek(), { ex: 'worried', turn: T > 111 ? -.4 : .45, look: [T > 111 ? -1 : 1, -.2] }), { T, dir: 1 })] });
S(BT(43), { p: 'gas_road', cam: dolly([1180, 660, 1.2], [1200, 650, 1.4]), handheld: .3,
  actors: (lt, T) => hordeOut('gas_road', T, { x0: -32, x1: 6, n: 12, t0: 3, alpha: clamp(1 - (T - 115.4) / 1.1), fog: ['#dfe1e6', .25] }),
  over: (lt, T) => particles('dust', CLK, { n: 40, col: '255,235,210', a: .5 }) });
S(GAT('g_wait'), { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly(() => camOn('gin_wide', .6, -24.0, 1.2, 1.45), () => camOn('gin_wide', 2.0, -25.0, 1.2, 1.6)),
  actors: (lt, T) => [A('ethan', E_CU, pose(POSE.idle(), { ex: 'worried', turn: .3, look: [1, 0] }), { T, dir: 1 }), A('daniel', D_IN, pose(POSE.idle(), { ex: 'tired', turn: .3, headY: 6 }), { T, dir: -1 })] });

// ------------------------------------------------------------ 45-53  a historia do Daniel (lembranca em sepia)
const memo = (lt, T) => memoryFx(T);
const GROUP = [['daniel', 0, 0], ['surv1', .7, -.9], ['surv2', -.6, .8], ['surv3', 1.1, .5], ['surv4', -1.0, -.7], ['surv1', .4, 1.5], ['surv2', -1.4, .3]];
function groupWalk(n, T, lt, base, dirv, t0, t1, o = {}) {   // grupo de sete andando junto (formacao solta); dx na direcao da caminhada, dy de lado
  const L = Math.hypot(dirv[0], dirv[1]), ux = dirv[0] / L, uy = dirv[1] / L, d = (t1 - t0) * (o.v || 1.1);
  return GROUP.map(([ch, dx, dy], i) => { const a = [base[0] + dx * ux - dy * uy, base[1] + dx * uy + dy * ux], b = [a[0] + ux * d, a[1] + uy * d];
    const w = walkTo(a, b, lt - hsh(i) * .25, t0, t1); return A(ch, w.p, w.moving ? pose(walkPose(w.ph + i * .37, w.k), { ex: o.ex || (i % 2 ? 'worried' : 'tired'), turn: o.turn ?? .6, back: o.back || 0 }) : pose(o.stop ? o.stop(i) : POSE.idle(), { ex: o.ex2 || 'worried', turn: .4, back: o.back || 0 }),
      { T, dir: o.dir ?? sdir(n, a, b), seed: i * 11 + 5, k: i > 4 ? .95 : 1, autoTalk: 0 }) });
}
S(BT(45), { p: 'gin_cuD', cam: cuD(1.3, 1.5), actors: (lt, T) => [danCU(T, { ex: 'tired', p: { look: [.2, .4] } })] });
// a estrada ate o posto: o grupo de sete vai embora da camera, rumo ao portico
S(BT(46), { p: 'ck_wide~s', cam: dolly([1050, 700, 1.12], [1150, 680, 1.3]), screen: memo,
  actors: (lt, T) => groupWalk('ck_wide~s', T, lt, [-16.0, -1.0], [1, .05], 0, 3.6, { ex: 'neutral', turn: .1, back: .8 }),
  over: (lt, T) => particles('dust', CLK, { n: 40, col: '255,235,210', a: .5 }) });
S(BT(47), { p: 'ck_gate~s', cam: dolly([1350, 760, 1.15], [1300, 720, 1.3]), screen: memo,
  actors: (lt, T) => groupWalk('ck_gate~s', T, lt, [-4.0, .5], [1, -.25], 0, 2.2, { ex: 'neutral', turn: .2, back: .7 }) });
S(BT(48), { p: 'gin_cuE', cam: cuE(1.5, 1.65), actors: (lt, T) => [ethCU(T, { ex: 'worried', hold: null, pose: POSE.idle() })] });
const soldiers = (n, T, o = {}) => [A('uni1', o.a || [-.8, -2.3], pose(o.pa || POSE.idle(), { ex: 'stern', turn: .2 }), { T, dir: o.adir ?? -1, autoTalk: 0 }), A('uni2', o.b || [-.8, 2.3], pose(o.pb || POSE.idle(), { ex: 'stern', turn: .2 }), { T, dir: o.bdir ?? -1, autoTalk: 0 }),
  ...(o.c ? [A('uni3', o.c, pose(o.pc || POSE.point(), { ex: 'stern', turn: .3 }), { T, dir: o.cdir ?? 1, autoTalk: 0 })] : [])];
S(BT(49), { p: 'ck_gate~s', cam: dolly(() => camOn('ck_gate~s', -.8, 0, 1.3, 1.3), () => camOn('ck_gate~s', -.8, 0, 1.3, 1.5)), screen: memo,
  actors: (lt, T) => [...soldiers('ck_gate~s', T, { pa: lt > .4 ? POSE.stop() : POSE.idle() }), ...groupWalk('ck_gate~s', T, lt + 2.2, [-4.0, .5], [1, -.25], 0, 3.0, { ex: 'worried', turn: .2, back: .7 })] });
S(BT(50), { p: 'ck_wide~s', cam: dolly(() => camOn('ck_wide~s', -3, 0, 1.4, 1.55), () => camOn('ck_wide~s', -1, 0, 1.4, 1.8)), screen: memo,
  actors: (lt, T) => [...soldiers('ck_wide~s', T, { a: [-1.2, -2.8], b: [-1.2, 2.8], c: [lerp(-2.5, .5, clamp(lt / 2.3)), -1.9], pc: POSE.point() }),
    ...groupWalk('ck_wide~s', T, lt, [-5.2, .55], [1, 0], 0, 2.3, { ex: 'worried', turn: .1, back: .75 })] });
// fileiras A, B e C: cada um para um lado, sem explicacao
S(BT(51), { p: 'ck_lanes~s', cam: dolly([1000, 900, 1.12], [1150, 860, 1.3]), screen: memo,
  actors: (lt, T) => { const who = [['surv4', -5.2, 16.5], ['daniel', -5.6, 18.0], ['surv2', -4.9, 20.5], ['surv1', 0, 15.5], ['surv3', 0.3, 19.0], ['surv2', 4.6, 17.6]];
    return [A('uni1', [13.4, -4.4], pose(POSE.point(), { ex: 'stern', turn: .4 }), { T, dir: 1, autoTalk: 0 }), A('uni2', [13.6, 1.4], pose(POSE.point(), { ex: 'stern', turn: .5 }), { T, dir: 1, autoTalk: 0 }),
      ...who.map(([ch, y, x1], i) => { const a = [13.2 + hsh(i) * .6, y + .4], b = [x1, y], w = walkTo(a, b, lt, i * .25, 2.2 + i * .25);
        return A(ch, w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: i % 2 ? 'scared' : 'worried', back: .5 }) : pose(POSE.idle(), { ex: 'worried', turn: -.4, look: [-1, 0] }), { T, dir: w.moving ? sdir('ck_lanes~s', a, b) : -1, seed: i * 13, autoTalk: 0 }) })] } });
S(wtt('consegui', 137.0), { p: 'ck_tents~s', cam: dolly([1550, 800, 1.15], [1350, 760, 1.3]), screen: memo, shake: () => .12,
  actors: (lt, T) => [['daniel', 0], ['surv2', .7], ['surv1', 1.3]].map(([ch, d], i) => { const pts = [[28.6 - d, 5.2 - d * .3], [40.5, 4.7 - d * .4], [47 - d, -1.5]], w = walkPath(pts, lt, d * .2, 4.2 + d * .2, 1);
    return A(ch, w.p, pose(walkPose(w.ph, w.moving ? 1 : 0, 1), { ex: 'scared', back: .6 }), { T, dir: sdir('ck_tents~s', w.a, w.b), seed: i * 9, autoTalk: 0 }) }) });
S(BT(53), { p: 'gin_cuD', cam: cuD(1.45, 1.75), actors: (lt, T) => [danCU(T, { ex: 'sorrow', p: { headY: 8 * eio(lt / 1.2), look: [0, .9] } })] });

// ------------------------------------------------------------ 54-64  a mensagem; a estacao de radio; nao vou ficar parado
S(GAT('g_flash'), { p: 'gin_cuE', pf: () => 'blur(9px) brightness(.55)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => { phoneUI(T, 5, { s: lerp(1.2, 1.32, lt / 2.6), y: 680, time: '23:52', clock: '23:52', batt: '14%', msgs: [{ t0: 0, from: 'NÚMERO DESCONHECIDO', red: 1, txt: MSG_A, h: 230 }] }); fill('#1a1408', .08) } });
S(BT(55), { p: 'gin_cuE', cam: cuE(1.55, 1.8), actors: (lt, T) => [ethCU(T, { ex: 'worried', hold: null, pose: POSE.chin(), p: { look: [.3, .4] } })] });
S(BT(56), { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly(() => camOn('gin_wide', 2.1, -25.0, 1.2, 1.5), () => camOn('gin_wide', 2.1, -25.0, 1.2, 1.68)),
  actors: (lt, T) => [ethCU(T, { ex: 'worried', hold: null, pose: POSE.explain(CLK) }), danCU(T, { ex: 'tired' })] });
S(BT(58), { p: 'gin_cuD', cam: cuD(1.35, 1.55), actors: (lt, T) => [danCU(T, { ex: 'suspicious', pose: POSE.talk(CLK) })] });
const ANT = [30, -18, 20.5];   // ponto da antena ainda dentro do quadro (o topo sai do cenario)
S(BT(59), { p: 'rad_ext', cam: dolly(() => camOn('rad_ext', 27, -10, 9, 1.12), () => camOn('rad_ext', 28.5, -14, 13, 1.3)), handheld: .3,
  over: (lt, T) => { const p = proj('rad_ext', ...ANT); radioWaves(p[0], p[1], CLK, 1, 1.2); particles('dust', CLK, { n: 30, col: '255,235,210', a: .5 }) } });
S(BT(60), { p: 'rad_ext', cam: dolly(() => camOn('rad_ext', 30, -18, 17, 1.45), () => camOn('rad_ext', 30, -18, 18.5, 1.75)), handheld: .35,
  over: (lt, T) => { const p = proj('rad_ext', ...ANT); radioWaves(p[0], p[1], CLK, 1, 1.0); particles('dust', CLK, { n: 25, col: '255,235,210', a: .45 }) },
  screen: (lt, T) => { if (lt > .3) text('"TODOS OS SOBREVIVENTES: SIGAM PARA O CENTRO"', W / 2, 150, { size: 40, font: 'Inter', w: 800, ls: 4, col: '#cfe4ff', a: clamp((lt - .3) / .4) * .9, stroke: 8 }); staticFx(CLK, .1) } });
S(BT(61), { p: 'gin_cuE', cam: cuE(1.5, 1.7), actors: (lt, T) => [ethCU(T, { ex: 'determined', hold: null, pose: POSE.idle() })] });
S(BT(62), { p: 'gin_cuD', cam: cuD(1.5, 1.85), actors: (lt, T) => [danCU(T, { ex: 'stern' })] });
S(BT(63), { p: 'gin_cuE', cam: cuE(1.7, 2.0), actors: (lt, T) => [ethCU(T, { ex: 'worried', hold: null, pose: POSE.idle(), p: { look: [.2, .5] } })] });
S(BT(64), { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly(() => camOn('gin_wide', 2.1, -25.0, 1.2, 1.55), () => camOn('gin_wide', 2.2, -23.5, 1.2, 1.35)),
  actors: (lt, T) => { const w = walkPath([E_CU, [2.0, -24.0], [2.2, -22.2]], lt, .5, 2.4);
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'determined' }) : pose(POSE.idle(), { ex: 'determined', turn: .3 }), { T, dir: 1 }),
      A('daniel', D_IN, pose(POSE.idle(), { ex: 'tired', turn: lt > 1 ? -.3 : .3, look: [lt > 1 ? -1 : 1, 0] }), { T, dir: -1 })] } });

// ------------------------------------------------------------ 65-68  o distrito comercial; a estacao de radio
const duo = (n, T, lt, pts, t0, t1, o = {}) => { const e = WK(n, 'ethan', pts, lt, t0, t1, T, { ex: o.ex || 'worried', wp: o.wp, stop: o.stop, sp: o.sp }),
  dp = pts.map(p => [p[0] + (o.off || [-1.2, -.7])[0], p[1] + (o.off || [-1.2, -.7])[1]]), d = WK(n, 'daniel', dp, lt - (o.lag ?? .35), t0, t1, T, { ex: o.dex || 'tired', wp: o.wp, stop: o.stop, sp: o.sp }); return [e, d] };
S(GAT('g_leave'), { p: 'dst_wide', cam: dolly([1150, 650, 1.12], [1240, 640, 1.28]),
  actors: (lt, T) => duo('dst_wide', T, lt, [[-37, -.6], [-31, -.4]], 0, 4.0, { wp: { back: .8, turn: .1 }, off: [-.8, 1.1] }),
  over: (lt, T) => particles('dust', CLK, { n: 50, col: '255,235,210', a: .6 }) });
S(BT(66), { p: 'dst_track', cam: (lt, u) => { const x = lerp(-28.5, -22.5, u); return camOn('dst_track', x, 4.0, 1.3, 1.3) },
  actors: (lt, T) => duo('dst_track', T, lt, [[-29.5, 4.4], [-21.5, 4.5]], 0, 3.8, { off: [-1.4, -.75], ex: 'worried' }),
  over: (lt, T) => particles('leaves', CLK, { n: 10, seed: 6 }) });
S(BT(66) + 1.9, { p: 'dst_wall', cam: dolly([1000, 650, 1.12], [1350, 650, 1.2], e => e),
  actors: (lt, T) => duo('dst_wall', T, lt, [[-42.5, 5.4], [-34.5, 5.4]], 0, 2.4, { off: [-1.5, -.8], ex: 'sad', wp: { look: [0, -.5], turn: .5 } }) });
const RDOOR = [[23.95, -7.98, 0], [25.05, -7.98, 0], [25.05, -7.98, 2.3], [23.95, -7.98, 2.3]];
S(GAT('g_district'), { p: 'rad_ext', cam: dolly(() => camOn('rad_ext', 25.5, -8, 3.2, 1.15), () => camOn('rad_ext', 25.5, -8, 3.6, 1.4)),
  actors: (lt, T) => duo('rad_ext', T, lt + 2.5, [[20.5, 2.6], [23.8, -2.6], [24.4, -6.2]], 0, 4.4, { off: [-1.3, .2], ex: 'worried', wp: { back: .7 }, stop: () => POSE.idle(), sp: { back: 1, turn: 0 } }),
  over: (lt, T) => particles('dust', CLK, { n: 30, col: '255,235,210', a: .5 }) });
S(BT(68), { p: 'rad_door', cam: dolly([1250, 700, 1.04], [1250, 690, 1.12]), under: (lt, T) => doorSwing('rad_door', RDOOR, 70 * eio(clamp((lt - .9) / 1.1)), '#0e0d0c', false),
  actors: (lt, T) => [A('ethan', [24.75, -7.45], pose(lt < .9 ? POSE.door() : POSE.push(), { ex: 'worried', back: .8, turn: 0 }), { T, dir: 1 }), A('daniel', [23.85, -7.1], pose(POSE.idle(), { ex: 'suspicious', back: .5, turn: .1, look: [-1, 0] }), { T, dir: -1 })] });

// ------------------------------------------------------------ 69-78  dentro: equipamentos, papeis, a gaveta, o caderno
const E_DESK = [2.3, -1.3], D_CON = [-.75, 1.0], E_READ = [2.1, -1.0];
S(GAT('g_inside'), { p: 'rad_wide', cam: dolly([1150, 660, 1.1], [1250, 650, 1.25]),
  actors: (lt, T) => { const e = walkPath([[-3.2, 2.0], [-1.35, -.3], [.5, -1.4]], lt + 1.5, 0, 4.5), d = walkPath([[-3.6, 2.4], [-2.0, 1.25], D_CON], lt + 1.0, 0, 4.4);   // lado a lado na tela, sem um cobrir o outro
    return [A('ethan', e.p, e.moving ? pose(walkPose(e.ph, e.k), { ex: 'worried', look: [Math.sin(CLK * 1.3), -.3] }) : pose(POSE.idle(), { ex: 'worried', look: [Math.sin(CLK), -.3] }), { T, dir: e.moving ? sdir('rad_wide', e.a, e.b) : 1 }),
      A('daniel', d.p, d.moving ? pose(walkPose(d.ph, d.k), { ex: 'suspicious' }) : pose(POSE.idle(), { ex: 'suspicious', back: 1, turn: 0 }), { T, dir: d.moving ? sdir('rad_wide', d.a, d.b) : 1 })] },
  over: (lt, T) => particles('dust', CLK, { n: 40, col: '255,225,190', a: .55 }) });
S(BT(70), { p: 'rad_two', cam: dolly([1100, 760, 1.15], [1250, 740, 1.3]), handheld: .4, over: (lt, T) => particles('dust', CLK, { n: 30, col: '255,225,190', a: .5 }) });
S(BT(71), { p: 'rad_two', cam: dolly(() => camOn('rad_two', ...D_CON, 1.35, 1.1), () => camOn('rad_two', ...D_CON, 1.35, 1.3)),
  actors: (lt, T) => [A('daniel', D_CON, pose(POSE.reach(), { ex: 'suspicious', back: .9, turn: 0, f: [70 + 10 * Math.sin(CLK * 3), 40] }), { T, dir: 1 }),
    WK('rad_two', 'ethan', [[.5, -1.4], E_DESK], lt, 0, 1.4, T, { ex: 'worried', stop: () => POSE.grabLow(), sp: { turn: -.6 } })] });
let DRAWER = 0;   // abertura da gaveta (0..1) desenhada sobre o cenario
function drawerFx(n, k) {   // gaveta da escrivaninha (2.7, -2.25): caixa que desliza para fora, com o caderno dentro
  if (k <= 0) return; const x0 = 2.07, x1 = 2.53, y = -1.9 + .38 * k, z0 = .55, z1 = .68;
  const q = [[x0, y, z1], [x1, y, z1], [x1, y - .4, z1], [x0, y - .4, z1]].map(v => proj(n, ...v)), f = [[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]].map(v => proj(n, ...v));
  X.save(); X.fillStyle = '#2a1d14'; X.beginPath(); q.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill();
  const nb = [[x0 + .06, y - .06, z1 + .005], [x1 - .06, y - .06, z1 + .005], [x1 - .06, y - .34, z1 + .005], [x0 + .06, y - .34, z1 + .005]].map(v => proj(n, ...v));
  if (k < 1.5) { X.fillStyle = '#5a2a22'; X.strokeStyle = '#1a0c08'; X.lineWidth = 2; X.beginPath(); nb.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill(); X.stroke() }
  X.fillStyle = '#5b4330'; X.strokeStyle = '#1a120c'; X.lineWidth = 2; X.beginPath(); f.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill(); X.stroke();
  const h = proj(n, (x0 + x1) / 2, y + .01, (z0 + z1) / 2); X.fillStyle = '#c9c4b8'; X.fillRect(h[0] - 10, h[1] - 3, 20, 6); X.restore();
}
S(BT(72), { p: 'rad_desk', cam: dolly([1200, 700, 1.1], [1220, 720, 1.35]), over: (lt, T) => { drawerFx('rad_desk', eio(clamp((lt - .5) / .8))); particles('dust', CLK, { n: 20, col: '255,225,190', a: .5 }) },
  screen: (lt, T) => { if (lt > 1.6) { const k = clamp((lt - 1.6) / .5); X.save(); X.globalAlpha = k; X.setTransform(1, 0, 0, 1, 0, 0); X.translate(W * .52, H * .58 - 60 * k); X.scale(1.6, 1.6); drawProp(X, 'notebook', CLK, 1); X.restore() } } });
const nbShot = (z0, z1, o = {}) => ({ p: 'rad_desk', pf: () => 'blur(10px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .25,
  screen: (lt, T) => { const z = lerp(z0, z1, eio(o.d ? lt / o.d : lt / 3)), f = o.focus ? o.focus(lt) : 0;   // f: 0 = caderno inteiro, 1 = linha da Margaret no centro
    notebookUI(T, lt, { zoom: z, k: o.k ? o.k(lt, T) : 1, lines: o.lines ? o.lines(lt, T) : 99, hl: o.hl ? o.hl(lt, T) : 0, dx: -290 * z * f, dy: (90 + 70 * z) * f }) } });
S(BT(73), nbShot(1.0, 1.05, { k: lt => eio(clamp(lt / .7)), lines: (lt, T) => 1 + Math.floor((T - BT(73)) * 2.2), d: 1.8 }));
S(BT(74), nbShot(1.05, 1.12, { lines: (lt, T) => 1 + Math.floor((T - BT(73)) * 2.2), d: 3 }));
S(BT(75), nbShot(1.12, 1.6, { focus: lt => eio(clamp(lt / 2.6)), d: 2.6 }));
S(BT(76), nbShot(1.6, 1.75, { focus: () => 1, hl: (lt, T) => clamp((T - 198.0) / .9), d: 1.6 }));
S(wtt('era', 199.8), { p: 'rad_two', cam: dolly(() => camOn('rad_two', ...E_READ, 1.55, 2.0), () => camOn('rad_two', ...E_READ, 1.55, 2.35)), shake: lt => .08,
  actors: (lt, T) => [A('ethan', E_READ, pose(POSE.read(), { ex: 'shock', turn: .1, hold: 'notebookOpen', look: [0, .5] }), { T, dir: -1 })] });
S(BT(77), { p: 'rad_two', cam: dolly(() => camOn('rad_two', ...E_READ, 1.55, 2.35), () => camOn('rad_two', ...E_READ, 1.55, 2.6)),
  actors: (lt, T) => [A('ethan', E_READ, pose(POSE.read(), { ex: 'shock', turn: .1, hold: 'notebookOpen', look: [0, .5], sweat: .6 }), { T, dir: -1, br: 3.2 })], screen: (lt, T) => heartbeat(CLK, 1) });
S(BT(78), nbShot(1.75, 1.95, { focus: () => 1, hl: () => 1, d: 2.6 }));

// ------------------------------------------------------------ 79-88  a porta; os homens de uniforme no corredor; o radio
const E_HIDE = [-3.5, -1.05], D_HIDE = [-3.5, .3];
const uniW = (n, ch, pts, lt, t0, t1, T, o = {}) => WK(n, ch, pts, lt, t0, t1, T, { ex: 'stern', ...o, A: { autoTalk: o.talk === 0 ? 0 : 1, ...(o.A || {}) } });
S(GAT('g_notebook'), { p: 'rdc_door', cam: dolly([1200, 640, 1.15], [1200, 630, 1.35]), shake: (lt, T) => lt < .5 ? .15 : 0,
  over: (lt, T) => { const k = clamp(lt / .8), q = [[-5.7, -8.2, 0], [-4.7, -8.2, 0], [-4.7, -8.2, 2.18], [-5.7, -8.2, 2.18]].map(v => proj('rdc_door', ...v));
    X.save(); X.globalCompositeOperation = 'lighter'; X.globalAlpha = .14 * k; X.fillStyle = '#ffe8c8'; X.beginPath(); q.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill(); X.restore() },
  actors: (lt, T) => lt > 1 ? [A('uni1', [-5.4, -7.8], pose(POSE.idle(), { ex: 'stern', turn: .1 }), { T, dir: 1, alpha: .95, fog: ['#f2e2c8', .15] })] : [] });
S(BT(80), { p: 'rad_wide', cam: dolly(() => camOn('rad_wide', -3.5, -.4, 1.0, 1.75), () => camOn('rad_wide', -3.5, -.4, 1.0, 2.05)),
  actors: (lt, T) => { const e = walkTo(E_READ, E_HIDE, lt, 0, .1), d = D_HIDE;
    return [A('daniel', d, pose(lt < 1.2 ? POSE.crouchPeek() : POSE.shh(), { ex: 'whisper', turn: -.2, look: [1, 0], lb: [-62, 118], lf: [82, -125], lean: 4 }), { T, dir: -1 }),
      A('ethan', E_HIDE, pose(POSE.crouch(), { ex: 'scared', turn: .4, hold: 'notebook', look: [-1, -.2] }), { T, dir: 1 })] } });
const menCorr = (n, T, lt, t0, t1, o = {}) => [uniW(n, 'uni1', [[-5.5, -7.6], [-5.5, o.y1 ?? .8]], lt, t0, t1, T, { wp: { turn: .1 }, sp: { turn: o.turn ?? .1 }, ...(o.u1 || {}) }),
  uniW(n, 'uni2', [[-4.9, -8.4], [-4.9, (o.y1 ?? .8) - 1.1]], lt, t0 + .3, t1 + .3, T, { wp: { turn: .1, hold: 'folder' }, sp: { turn: o.turn ?? .1, hold: 'folder' }, ...(o.u2 || {}) })];
S(BT(81), { p: 'rdc_wide', cam: dolly([1200, 650, 1.12], [1200, 640, 1.3]), actors: (lt, T) => menCorr('rdc_wide', T, lt, 0, 5.5, { y1: -2.4 }) });
S(BT(82), { p: 'rdc_wide', cam: dolly(() => camOn('rdc_wide', -4.9, -3.2, 1.1, 1.7), () => camOn('rdc_wide', -4.9, -3.2, 1.1, 2.0)), actors: (lt, T) => menCorr('rdc_wide', T, lt + 2.9, 0, 5.5, { y1: -2.4 }) });
const RWIN = [[-4.0, -1.5, .92], [-4.0, .9, .92], [-4.0, .9, 1.98], [-4.0, -1.5, 1.98]];
const winMen = (n, T, o = {}) => () => { [['uni1', [-5.4, -.6], o.p1 || POSE.idle()], ['uni2', [-5.0, .5], o.p2 || POSE.idle()]].forEach(([ch, at, p], i) =>
  behindGlass(n, RWIN, ch, at, pose(p, { ex: 'stern', turn: i ? .1 : -.1, hold: i ? 'folder' : null, radioOn: o.radio && i == 0 }), T, { alpha: .95, blur: .8, dir: i ? 1 : -1, lit: 'studio' }).draw()) };
S(BT(83), { p: 'rad_win', cam: dolly([1200, 660, 1.12], [1200, 660, 1.26]), under: (lt, T) => winMen('rad_win', T)(),
  actors: (lt, T) => [A('ethan', E_HIDE, pose(POSE.crouch(), { ex: 'scared', turn: .5, hold: 'notebook', look: [1, -.4] }), { T, dir: 1 }), A('daniel', D_HIDE, pose(POSE.crouch(), { ex: 'whisper', turn: .5, look: [-1, -.4] }), { T, dir: -1 })] });
S(BT(84), { p: 'rdc_wide', cam: dolly(() => camOn('rdc_wide', -4.9, -1.3, 1.5, 1.8), () => camOn('rdc_wide', -4.9, -1.3, 1.5, 2.1)),
  actors: (lt, T) => [A('uni2', [-4.9, -1.3], pose(POSE.hold2(), { ex: 'stern', turn: .15, hold: 'folder' }), { T, dir: 1 }), A('uni1', [-5.5, -.4], pose(POSE.idle(), { ex: 'stern', turn: -.3 }), { T, dir: -1, blur: 2 })] });
S(GAT('g_corridor'), { p: 'rad_win', cam: dolly([1200, 760, 1.35], [1180, 780, 1.6]), under: (lt, T) => winMen('rad_win', T)(),
  actors: (lt, T) => [A('ethan', E_HIDE, pose(POSE.crouch(), { ex: 'scared', turn: .5, hold: 'notebook', look: [.3, .6] }), { T, dir: 1 }), A('daniel', D_HIDE, pose(POSE.crouch(), { ex: 'worried', turn: .5, look: [-1, -.2] }), { T, dir: -1 })] });
S(BT(87), { p: 'rad_win', cam: dolly(() => camOn('rad_win', -3.5, -.4, .8, 1.75), () => camOn('rad_win', -3.5, -.4, .8, 2.0)), under: (lt, T) => winMen('rad_win', T)(),
  actors: (lt, T) => [A('ethan', E_HIDE, pose(POSE.crouch(), { ex: 'scared', turn: .5, hold: 'notebook', look: [-1, -.1] }), { T, dir: 1 }), A('daniel', D_HIDE, pose(POSE.crouch(), { ex: 'whisper', turn: .5, look: [-1, 0] }), { T, dir: -1, lipk: .6 })] });
S(BT(88), { p: 'rdc_wide', cam: dolly(() => camOn('rdc_wide', -5.5, -.4, 1.6, 2.0), () => camOn('rdc_wide', -5.5, -.4, 1.6, 2.4)), shake: lt => .05,
  actors: (lt, T) => [A('uni1', [-5.5, -.4], pose(POSE.idle(), { ex: 'stern', turn: sw(lt, .8, .2, -.4), radioOn: 1, look: [-.6, .3] }), { T, dir: 1 }), A('uni2', [-4.9, -1.3], pose(POSE.hold2(), { ex: 'stern', turn: .1, hold: 'folder' }), { T, dir: 1, blur: 2.5 })],
  screen: (lt, T) => staticFx(CLK, .08 * (1 - clamp(lt / 2))) });
