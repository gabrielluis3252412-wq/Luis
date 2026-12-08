// ===================== PAUSAS SEM NARRACAO (o episodio respira) =====================
// Cada pausa: lista de [inicio local, plano]. Nos planos, lt = tempo local do sub-plano e T = instante da voz
// congelado (estado da historia). Movimento continuo usa CLK (relogio do episodio).
const GSH = {};
const G = (id, ...subs) => { GSH[id] = subs };
const P_ = (kind, o) => (lt, T) => particles(kind, CLK, o);
const sideBarsG = () => { X.save(); const g = X.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.12, 'rgba(0,0,0,0)'); g.addColorStop(.88, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() };
const cutFlash = (a = .55) => lt => fill('#fff', a * clamp(1 - lt / .09));

// ---------------------------------------------------------------- abertura (11,5 s): cold open com cortes rapidos do proprio episodio
// a criatura inclinando a cabeca, os homens no corredor, a fuga pela porta, a horda pela vitrine, o nome no caderno,
// a mensagem de Emily, as luzes do centro, o olho da criatura; corte seco para o preto e a narracao comeca.
const OPEN_CUTS = [0, 1.5, 2.6, 3.7, 4.9, 6.0, 7.2, 8.4, 9.7];
G('g_open',
  [0, { ref: 323.05, rate: .6, zoom: 1.0, push: .12, fin: .3, handheld: .5 }],                       // a criatura inclina a cabeca
  [1.5, { ref: 212.4, zoom: 1.15, push: .1, screen: cutFlash(.3) }],                                         // homens de uniforme no corredor
  [2.6, { ref: 246.15, zoom: 1.05, push: .12, shake: lt => .3 }],                                             // a porta lateral explode, correm
  [3.7, { ref: 103.0, zoom: 1.08, push: .1, screen: cutFlash(.25) }],                                         // a horda pela vitrine
  [4.9, { ref: 198.7, rate: .8, zoom: 1.0, push: .08 }],                                                      // MARGARET CARTER circulado
  [6.0, { ref: 278.6, zoom: 1.0, push: .06, screen: cutFlash(.2) }],                                          // "Eles nao estao deixando ninguem sair."
  [7.2, { ref: 344.4, zoom: 1.0, push: .1 }],                                                                  // as luzes do centro
  [8.4, { ref: 356.0, rate: .5, zoom: 1.0, push: .15, flash: .15 }],                                          // o olho da criatura
  [9.7, { p: null, screen: (lt) => fill('#000', 1) }]);                                                        // preto: so o som

// ---------------------------------------------------------------- o titulo respira (3 s)
G('g_title', [0, { p: 'sky_smoke', cam: dolly([1200, 610, 1.22], [1200, 600, 1.26]), handheld: .3, over: (lt) => particles('embers', CLK, { n: 60, area: [0, 200, 2400, 1150] }),
  screen: (lt) => { fill('#000', .35); titleCard(5, 'EPISÓDIO 2', null); titleCard(3, null, 'OS SOBREVIVENTES ESTÃO ESCONDENDO ALGO', { size: 82 }); fill('#000', clamp((lt - 2.3) / .6)) } }]);

// ---------------------------------------------------------------- na manha seguinte: a casa da mae (6 s)
G('g_dawn',
  [0, { p: null, screen: (lt) => dateCard(lt, 'NA MANHÃ SEGUINTE', '6:47', 2.4) }],
  [2.4, { p: 'mn_mom', fin: .5, cam: dolly([1150, 640, 1.12], [1250, 620, 1.28]), over: (lt) => { particles('dust', CLK, { n: 40, col: '255,230,190', a: .5 }); particles('leaves', CLK, { n: 10, seed: 7 }) } }]);

// ---------------------------------------------------------------- a rua vazia; o posto ao longe (5 s)
G('g_silent',
  [0, { p: 'mn_low', cam: dolly([1150, 700, 1.15], [1250, 690, 1.25]), over: P_('leaves', { n: 26, seed: 5, area: [0, 300, 2400, 900] }),
    actors: (lt, T) => [WK('mn_low', 'ethan', [[10.4, 1.6], [16, 1.4]], lt, 0, 6, T, { ex: 'worried', wp: { back: .8 }, A: { fog: ['#dfe3ea', .3] } })] }],
  [2.6, { p: 'gas_wide', cam: dolly([1300, 640, 1.18], [1150, 650, 1.12]), over: P_('leaves', { n: 16, seed: 3, area: [0, 500, 2400, 700] }), screen: sideBarsG }]);

// ---------------------------------------------------------------- dentro da loja: corredores revirados (5 s)
G('g_store',
  [0, { p: 'gin_floor', cam: dolly([1300, 760, 1.2], [1100, 750, 1.3]), handheld: .4, over: (lt) => windowBeam('gin_win', CLK) }],
  [2.0, { p: 'gin_wide', occ: ginOcc('gin_wide'), cam: dolly([1200, 650, 1.15], [1150, 660, 1.25]), over: P_('dust', { n: 40, col: '255,240,220', a: .5 }),
    actors: (lt, T) => [WK('gin_wide', 'ethan', [[2.2, -21.7], [1.7, -23.8], [1.7, -27.4], E_FR], lt, 0, 3.2, T, { ex: 'worried', wp: { look: [Math.sin(CLK * 1.5), -.1] }, stop: () => POSE.idle(), sp: { turn: -.55, look: [-1, 0] }, sdir: -1 })] }]);

// ---------------------------------------------------------------- impasse: ninguem se mexe (3 s)
G('g_standoff',
  [0, { p: 'gin_cuE', cam: cuE(1.55, 1.8), actors: (lt, T) => [A('ethan', E_CU, pose(POSE.hold2(), { ex: 'scared', turn: .3, hold: 'bottles', look: [1, -.05] }), { T, dir: 1, br: 3 })], screen: (lt) => heartbeat(CLK, .6) }],
  [1.5, { p: 'gin_cuD', cam: cuD(1.25, 1.4, D_E), actors: (lt, T) => [A('daniel', D_E, pose(POSE.handsHead(), { ex: 'tired', turn: .3, look: [1, .05] }), { T, dir: -1 })] }]);

// ---------------------------------------------------------------- a horda passando la fora (7 s)
G('g_horde',
  [0, { p: 'gas_road', cam: dolly([1100, 660, 1.15], [1250, 650, 1.3]), handheld: .3, actors: (lt, T) => hordeOut('gas_road', T, { x0: -40, x1: 16, n: 16, t0: 3 }), over: P_('dust', { n: 40, col: '255,235,210', a: .5 }) }],
  [2.4, { p: 'gin_win', occ: ginOcc('gin_win'), cam: dolly(() => camOn('gin_win', ...E_WIN, 1.0, 1.7), () => camOn('gin_win', ...E_WIN, 1.0, 2.0)), under: (lt, T) => winHorde('gin_win')(lt, T),
    actors: (lt, T) => [A('ethan', E_WIN, pose(POSE.crouchPeek(), { ex: 'scared', turn: .45, look: [1, -.3] }), { T, dir: 1, br: 3 })], screen: (lt) => heartbeat(CLK, .4) }],
  [4.8, { p: 'gin_out', cam: dolly([1150, 640, 1.2], [1250, 640, 1.32]), handheld: .45, actors: (lt, T) => hordeOut('gin_out', T, { only: (x, y) => x > -18 && x < 14 }).map(a => ({ ...a, blur: 1.2 })) }]);

// ---------------------------------------------------------------- esperando o grupo sumir (5 s)
G('g_wait',
  [0, { p: 'gas_road', cam: dolly([1200, 650, 1.4], [1220, 640, 1.55]), actors: (lt, T) => hordeOut('gas_road', T, { x0: -60, x1: 12, n: 10, t0: 3, alpha: clamp(1 - lt / 2.4), fog: ['#dfe1e6', .4] }), over: P_('dust', { n: 30, col: '255,235,210', a: .45 }) }],
  [2.5, { p: 'gin_win', occ: ginOcc('gin_win'), cam: dolly(() => camOn('gin_win', -3.4, -21.9, 1.2, 1.45), () => camOn('gin_win', -3.4, -21.9, 1.2, 1.3)),
    actors: (lt, T) => { const up = clamp((lt - .8) / .9), P = u => u > .5 ? POSE.idle() : POSE.crouchPeek();
      return [A('ethan', E_WIN, pose(P(up), { ex: 'worried', turn: .45, look: [1, -.2] }), { T, dir: 1 }), A('daniel', D_WIN, pose(P(clamp(up * 1.3)), { ex: 'tired', turn: .45, look: [1, -.2] }), { T, dir: 1 })] } }]);

// ---------------------------------------------------------------- nunca mais vi os outros (4 s)
G('g_flash',
  [0, { p: 'ck_tents~s', cam: dolly([1300, 760, 1.25], [1300, 760, 1.4]), screen: (lt, T) => { memoryFx(T); fill('#fff', clamp((lt - 1.3) / .7) * .8) } }],
  [2.0, { p: 'gin_cuD', cam: cuD(1.6, 1.85), actors: (lt, T) => [danCU(T, { ex: 'sorrow', p: { headY: 9, look: [0, .9] } })], screen: (lt) => fill('#fff', .8 * clamp(1 - lt / .5)) }]);

// ---------------------------------------------------------------- saindo da loja; pela estrada (6 s)
const GD_OUT = [[2.2, -21.4], [2.6, -19.0], [3.8, -16.6]];
G('g_leave',
  [0, { p: 'gas_door', cam: dolly([1150, 650, 1.3], [1200, 660, 1.15]), under: (lt, T) => doorSwing('gas_door', GDOOR, 60, '#1a1612', true),
    actors: (lt, T) => [WK('gas_door', 'ethan', GD_OUT, lt, .2, 2.6, T, { ex: 'determined' }), WK('gas_door', 'daniel', GD_OUT, lt, .9, 3.2, T, { ex: 'tired' })] }],
  [3.0, { p: 'gas_wide', cam: dolly([1150, 650, 1.15], [1050, 660, 1.25]), over: P_('leaves', { n: 14, seed: 5, area: [0, 500, 2400, 700] }),
    actors: (lt, T) => [WK('gas_wide', 'ethan', [[-2.5, -7.5], [-7, -3], [-13, 1]], lt, 0, 7, T, { ex: 'determined', wp: { back: .5 } }), WK('gas_wide', 'daniel', [[-1.7, -8.6], [-6.2, -4.1], [-12.2, -.1]], lt, .1, 7.1, T, { ex: 'tired', wp: { back: .5 } })] }]);

// ---------------------------------------------------------------- o distrito comercial; a estacao (5 s)
G('g_district',
  [0, { p: 'dst_wall', cam: dolly([1000, 640, 1.2], [1400, 640, 1.2], e => e), over: P_('dust', { n: 30, col: '255,235,210', a: .45 }) }],
  [2.4, { p: 'rad_ext', cam: dolly(() => camOn('rad_ext', 26, -8, 7, 1.12), () => camOn('rad_ext', 25.8, -8, 4.5, 1.18)), over: (lt) => { const p = proj('rad_ext', ...ANT); glowAt(p[0], p[1], 30, 'rgba(255,90,70,A)', .7 * (.5 + .5 * Math.sin(CLK * 6))); particles('dust', CLK, { n: 30, col: '255,235,210', a: .45 }) },
    actors: (lt, T) => duo('rad_ext', T, lt - .1, [[20.5, 2.6], [23.8, -2.6], [24.4, -6.2]], 0, 4.4, { off: [-1.3, .2], ex: 'worried', wp: { back: .7 } }) }]);

// ---------------------------------------------------------------- a porta destrancada; o corredor escuro (4 s)
G('g_inside',
  [0, { p: 'rad_door', cam: dolly([1250, 690, 1.12], [1250, 680, 1.2]), under: (lt, T) => doorSwing('rad_door', RDOOR, 70 + 20 * eio(clamp(lt / 1.2)), '#0e0d0c', false),
    actors: (lt, T) => [A('ethan', [24.75, -7.45], pose(POSE.push(), { ex: 'worried', back: .9, turn: 0 }), { T, dir: 1, alpha: 1 - clamp((lt - 1.1) / .5) }), A('daniel', [23.85, -7.1], pose(POSE.idle(), { ex: 'suspicious', back: .5, turn: .1, look: [-1, 0] }), { T, dir: -1, alpha: 1 - clamp((lt - 1.4) / .4) })] }],
  [1.7, { p: 'rdc_door', cam: dolly([1200, 650, 1.2], [1200, 640, 1.32]), over: P_('dust', { n: 30, col: '255,225,190', a: .5 }),
    actors: (lt, T) => [WK('rdc_door', 'ethan', [[-5.0, -7.9], [-5.1, -5.4]], lt, .2, 2.3, T, { ex: 'worried', wp: { look: [Math.sin(CLK * 1.3), -.2] } }), WK('rdc_door', 'daniel', [[-5.5, -8.2], [-5.6, -6.0]], lt, .5, 2.3, T, { ex: 'suspicious' })] }]);

// ---------------------------------------------------------------- o nome no caderno (4 s)
G('g_notebook',
  [0, { p: 'rad_two', cam: dolly(() => camOn('rad_two', ...E_READ, 1.55, 2.6), () => camOn('rad_two', ...E_READ, 1.55, 2.9)),
    actors: (lt, T) => [A('ethan', E_READ, pose(POSE.read(), { ex: 'shock', turn: .1, hold: 'notebookOpen', look: [0, .5], sweat: .7 }), { T, dir: -1, br: 3.4 })], screen: (lt) => heartbeat(CLK, 1) }],
  [2.0, nbShot(1.95, 2.2, { focus: () => 1, hl: () => 1, d: 2 })]);

// ---------------------------------------------------------------- imoveis embaixo da janela (3 s)
G('g_corridor',
  [0, { p: 'rad_win', cam: dolly(() => camOn('rad_win', -3.5, -.4, .75, 2.0), () => camOn('rad_win', -3.5, -.4, .75, 2.2)), under: (lt, T) => winMen('rad_win', T)(),
    actors: (lt, T) => [A('ethan', E_HIDE, pose(POSE.crouch(), { ex: 'scared', turn: .5, hold: 'notebook', look: [.2, .6] }), { T, dir: 1, br: 3.2 }), A('daniel', D_HIDE, pose(POSE.crouch(), { ex: 'worried', turn: .5, look: [-1, -.3] }), { T, dir: -1, br: 3.2 })], screen: (lt) => heartbeat(CLK, .7) }]);

// ---------------------------------------------------------------- correndo pelo beco ate o caminhao (4 s)
G('g_run',
  [0, { p: 'alley_wide', cam: dolly([1500, 760, 1.15], [1150, 720, 1.25]), handheld: 1.1, shake: () => .1,
    actors: (lt, T) => [['daniel', 0], ['ethan', .35]].map(([ch, d]) => { const w = walkPath([[34.6, -15.4], [36.5, -18.2], [39.0, -22.5], [39.2, -27.0]], lt, d, 2.6 + d, 1);
      return A(ch, w.p, pose(walkPose(w.ph, w.moving ? 1 : 0, 1), { ex: 'scared', back: .8 }), { T, dir: sdir('alley_wide', w.a, w.b) }) }) }],
  [2.4, { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.3, -28.5, .9, 1.2), () => camOn('alley_hide', 39.3, -29.2, .9, 1.35)), shake: lt => lt < .5 ? .15 : 0,
    actors: (lt, T) => { const e = walkTo([39.0, -25.6], E_H, lt, 0, .7, 1), d = walkTo([39.3, -24.9], D_H, lt, .15, 1.0, 1);
      return [A('ethan', e.p, e.moving ? pose(walkPose(e.ph, e.k, 1), { ex: 'scared' }) : pose(POSE.crouch(), { ex: 'scared', turn: .55, look: [-1, -.2], lean: 20 }), { T, dir: -1, br: 3 }),
        A('daniel', d.p, d.moving ? pose(walkPose(d.ph, d.k, 1), { ex: 'scared' }) : pose(POSE.crouchPeek(), { ex: 'worried', turn: .55, look: [-1, -.1] }), { T, dir: -1, br: 3 })] } }]);

// ---------------------------------------------------------------- os passos se afastam (6 s)
G('g_hide',
  [0, { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 37.0, -27.0, .6, 1.4), () => camOn('alley_hide', 36.6, -27.5, .6, 1.55)), actors: (lt, T) => bootsPass('alley_hide', 255.6 + lt * .9) }],
  [2.8, { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.4, -29.5, .85, 2.0), () => camOn('alley_hide', 39.4, -29.5, .85, 1.75)),
    actors: (lt, T) => hidden(T, { ex: lt > 1.6 ? 'worried' : 'scared', dex: 'worried', br: lt > 1.6 ? 1.6 : 3, e: { lean: 20 - 10 * clamp((lt - 1.6) / 1) } }) }]);

// ---------------------------------------------------------------- chamando... (4 s)
G('g_call', [0, { p: 'alley_hide', pf: () => 'blur(10px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => callUI(T, .9 + lt, { s: lerp(1.4, 1.45, lt / 4), y: 700, time: '17:42', batt: '9%' }) }]);

// ---------------------------------------------------------------- o dia acabando (5 s)
G('g_dusk',
  [0, { p: 'dsk_alley', cam: dolly([1200, 600, 1.12], [1200, 640, 1.22]), screen: (lt) => duskGrade(lerp(.2, .42, lt / 2.5)), over: P_('dust', { n: 25, col: '255,200,170', a: .35 }),
    actors: (lt, T) => [['daniel', -.5], ['ethan', 0]].map(([ch, d]) => { const w = walkTo([39.6 + d, -26], [39.0 + d, -12], lt, 0, 12); return A(ch, w.p, pose(walkPose(w.ph, 1), { ex: 'tired' }), { T, dir: sdir('dsk_alley', [38, -26], [38, -12]), lit: 'dusk' }) }) }],
  [2.5, { p: 'dsk_city', cam: dolly([1200, 600, 1.12], [1200, 560, 1.22]), screen: (lt) => duskGrade(.42) }]);

// ---------------------------------------------------------------- escutando (3 s)
G('g_listen', [0, { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', 3.7, -1.7, 1.3, 1.5), () => camOn('dsk_two', 3.7, -1.7, 1.3, 1.7)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => two(9, T, { ex: 'scared', dex: 'worried', dt: .35, el: [Math.sin(lt * 2.1) * .9, -.1], dl: [Math.sin(lt * 1.6 + 1) * .9, -.2] }) }]);

// ---------------------------------------------------------------- a criatura se levanta no parapeito (5 s)
G('g_creature',
  [0, { p: 'dsk_roof', cam: dolly(() => camOn('dsk_roof', -1.6, CR_Y, CR_Z + .7, 1.5), () => camOn('dsk_roof', -1.5, CR_Y, CR_Z + .85, 1.95)), over: duskOver('dsk_roof'), screen: duskScr(),
    actors: (lt, T) => { const u = eio(clamp((lt - .4) / 1.8)); return [crAt('dsk_roof', CR_X0, T, { crouch: lerp(.75, .22, u), neck: lerp(.25, .5, u), still: lerp(.7, .3, u), look: [0, .4], eyeGlow: .6 * u, breath: 1.5 })] } }],
  [2.7, { p: 'dsk_up', cam: dolly([1250, 760, 1.35], [1230, 740, 1.6]), over: duskOver('dsk_up'), screen: duskScr(), handheld: .6,
    actors: (lt, T) => [crAt('dsk_up', CR_X0, T, { crouch: .22, neck: .5, still: .3, look: [0, .4], breath: 1.2 }, { k: 1.3 })] }]);

// ---------------------------------------------------------------- ela continua olhando (4 s)
G('g_watch',
  [0, { p: 'dsk_roof', cam: dolly(() => camOn('dsk_roof', 4.9, CR_Y, CR_Z + 1.3, 3.2), () => camOn('dsk_roof', 4.9, CR_Y, CR_Z + 1.3, 3.6)), over: duskOver('dsk_roof'), screen: duskScr(),
    actors: (lt, T) => [creature('dsk_roof', T)] }],
  [2.0, { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', 3.6, -1.8, 1.4, 1.8), () => camOn('dsk_two', 3.6, -1.8, 1.4, 2.0)), over: duskOver('dsk_two'), screen: (lt, T) => { duskGrade(DUSK_K(T)); heartbeat(CLK, .7) },
    actors: (lt, T) => { const L = two(9, T, { ex: 'scared', dex: 'scared', dt: .3, dl: [.3, -1], el: [0, -1], e: { headY: -8 }, d: { headY: -8 } }); L[0].at = [D2E[0] - .1, D2E[1] - .45]; return L } }]);

// ---------------------------------------------------------------- o telhado vazio (3 s)
G('g_gone',
  [0, { p: 'dsk_up', cam: dolly([1250, 740, 1.6], [1250, 730, 1.75]), over: duskOver('dsk_up'), screen: duskScr() }],
  [1.6, { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', 3.6, -1.8, 1.4, 1.6), () => camOn('dsk_two', 3.6, -1.8, 1.4, 1.5)), over: duskOver('dsk_two'), screen: duskScr(),
    actors: (lt, T) => { const L = two(9, T, { ex: 'worried', dex: 'worried', dt: .3, dl: [.3, -.6], el: [-.4, -.5] }); L[0].at = [D2E[0] - .1, D2E[1] - .45]; return L } }]);

// ---------------------------------------------------------------- as luzes do centro; sirenes (5 s)
G('g_sirens',
  [0, { p: 'dsk_city', cam: dolly([1200, 520, 1.22], [1200, 500, 1.32]), over: cityOver, screen: duskScr((lt, T) => sirenWash(CLK, .08)) }],
  [2.6, { p: 'dsk_street', cam: dolly(() => camOn('dsk_street', -15.3, -1.5, 1.4, 1.9), () => camOn('dsk_street', -15.3, -1.5, 1.4, 2.1)), over: duskOver('dsk_street'), screen: duskScr((lt, T) => sirenWash(CLK, .1)),
    actors: (lt, T) => [A('ethan', [-15.6, -1.0], pose(POSE.idle(), { ex: 'worried', turn: .05, look: [-.3, -.3] }), { T, dir: 1, lit: 'duskLate' }), A('daniel', [-15.0, -2.1], pose(POSE.idle(), { ex: 'suspicious', turn: .1, look: [-.3, -.3] }), { T, dir: 1, lit: 'duskLate' })] }]);

// ---------------------------------------------------------------- fim (5 s)
G('g_end', [0, { p: null, screen: (lt) => { fill('#000', 1); titleCard(3, null, 'FIM DO EPISÓDIO 2', { size: 130 }); fill('#000', clamp((lt - 1.2) / .8) * .85);
  text('CONTINUA...', W / 2, H / 2 + 170, { size: 36, font: 'Inter', w: 800, ls: 14, col: '#c8bfb2', a: clamp((lt - 1.6) / .6) * clamp((4.6 - lt) / .8) }) } }]);
