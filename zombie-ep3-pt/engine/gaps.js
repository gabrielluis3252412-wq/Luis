// ===================== PAUSAS SEM NARRACAO DO EPISODIO 3 (o suspense respira) =====================
// Cada pausa: lista de [inicio local, plano]. Nos planos, lt = tempo local do sub-plano e T = instante da voz congelado
// (estado da historia). Movimento continuo usa CLK (relogio do episodio).
const GSH = {};
const G = (id, ...subs) => { GSH[id] = subs };
const cutFlash3 = (a = .5) => lt => fill('#fff', a * clamp(1 - lt / .09));

// ---- cena 1: a criatura vigia; os dois prendem a respiracao
G('g_watch',
  [0, { p: 'n1_up', cam: dolly(() => camOn('n1_up', ...CR1, 1.9), () => camOn('n1_up', CR1[0], CR1[1], CR1[2] + .3, 2.15)), handheld: .25, over: nightOver('n1_up'),
    screen: nightScr(1, lt => heartbeat(CLK, .7)), actors: (lt, T) => [cr1('n1_up', T, { tl: 10 * Math.sin(lt * 1.4) })] }],
  [1.05, { p: 'n1_faces', cam: push('n1_faces', E1, .95, 2.2, 2.4), handheld: .3, occ: truckOcc3('n1_faces'), over: nightOver('n1_faces'), screen: nightScr(.9),
    actors: (lt, T) => hide1('n1_faces', T, { ex: 'scared', e: { mouth: 0 }, dex: 'scared', dblur: 4 }) }]);
G('g_study',
  [0, { p: 'n1_roof', cam: dolly(() => camOn('n1_roof', CR1[0] + .3, CR1[1], CR1[2] + .6, 2.4), () => camOn('n1_roof', CR1[0] + .3, CR1[1], CR1[2] + .6, 2.8)), handheld: .25, over: nightOver('n1_roof'),
    screen: nightScr(1, lt => heartbeat(CLK, .6)), actors: (lt, T) => [cr1('n1_roof', T, { tl: 16 * Math.sin(lt * 1.1), look: [.25 * Math.sin(lt * .9), .55] })] }],
  [1.25, { p: 'n1_hide', cam: dolly([1180, 600, 1.35], [1180, 580, 1.45]), handheld: .3, occ: truckOcc3('n1_hide'), over: nightOver('n1_hide'), screen: nightScr(1),
    actors: (lt, T) => hide1('n1_hide', T, { back: 1 }) }]);
// ---- o olhar estranho: o Ethan percebe (silencio, so as velas)
G('g_glance',
  [0, { p: 'si_wide', cam: push('si_wide', E_I, 1.45, 2.6, 3.0), handheld: .25, occ: siOcc('si_wide'), over: siOver('si_wide'),
    actors: (lt, T) => [ethI(T, { dir: -1, p: POSE.mapRead(), hold: 'map', ex: 'suspicious', t: -.2, l: [-.9, .1] })] }]);
// ---- a rua estreita: os infectados seguem a criatura
G('g_follow',
  [0, { p: 'nr_mob', cam: dolly(() => camOn('nr_mob', -.2, 24, 1.2, 1.45), () => camOn('nr_mob', 0, 27, 1.5, 1.6)), handheld: .3, over: nrOver('nr_mob'), screen: nrScr(.75),
    actors: (lt, T) => zN('nr_mob', T) }],
  [1.4, { p: 'nr_wide', cam: dolly([1200, 700, 1.55], [1200, 680, 1.7]), handheld: .3, over: nrOver('nr_wide'), screen: nrScr(),
    actors: (lt, T) => [...trio('nr_wide', T, { e: { back: 1 }, d: { back: 1 }, m: { back: 1 }, et: 0, dt: 0, mt: 0 }), ...zN('nr_wide', T, { blur: 1 })] }]);
// ---- olho no olho: a criatura e o Ethan
G('g_eyes',
  [0, { p: 'nr_roof', cam: dolly(() => camOn('nr_roof', CRN[0], CRN[1] + .6, CRN[2] + .75, 3.1), () => camOn('nr_roof', CRN[0], CRN[1] + .6, CRN[2] + .75, 3.4)), handheld: .15, occ: nrRoofOcc, over: nrOver('nr_roof'),
    screen: nrScr(.8, lt => heartbeat(CLK, 1)), actors: (lt, T) => [crN('nr_roof', T, { eyeGlow: 1 })] }],
  [1.0, { p: 'nr_trio', cam: push('nr_trio', E_N, 1.65, 3.2, 3.5), handheld: .15, over: nrOver('nr_trio'), screen: nrScr(.8, lt => heartbeat(CLK, 1)),
    actors: (lt, T) => trio('nr_trio', T, { ex: 'shock', el: [0, -.8], et: 0, e: { headY: -4 }, db: 5, mb: 5 }) }]);
// ---- o hospital surge
G('g_hosp',
  [0, { p: 'hp_wide', cam: dolly([1300, 560, 1.3], [1300, 700, 1.18]), handheld: .3, over: hpOver('hp_wide'), screen: hpScr(),
    actors: (lt, T) => [A('ethan', [-4.2, 3.6], pose(POSE.panting(), { ex: 'tired', back: 1, turn: 0 }), { T, dir: 1 }), A('daniel', [-5.2, 3.9], pose(POSE.panting(), { ex: 'tired', back: 1, turn: 0 }), { T, dir: 1 }),
      A('marcos', [-3.2, 4.2], pose(POSE.torchLow(), { ex: 'stern', back: 1, turn: 0, hold: 'flashlight' }), { T, dir: 1 })] }]);
// ---- a foto da criatura: zoom lento; o rosto do Ethan iluminado pela tela
G('g_photo',
  [0, { p: null, screen: (lt, T) => { gwtUI(T, lt + 4.9, { mode: 'photo', t0: 0, zd: 5.5, s: lerp(1.02, 1.1, lt / 1.2) }); heartbeat(CLK, .6) } }],
  [1.1, { p: 'hs_face', cam: push('hs_face', E_F, 1.55, 1.45, 1.6), handheld: .2, over: secOver('hs_face', { dk: .5, mon: () => 0 }),
    actors: (lt, T) => [A('ethan', E_F, pose(POSE.idle(), { ex: 'shock', turn: 0, look: [0, .1] }), { T, dir: -1, glow: glowMon(1.3) })] }]);
// ---- o escuro; a lanterna do Marcos acende
G('g_dark',
  [0, { p: 'hs_face', cam: push('hs_face', E_F, 1.55, 1.4, 1.5), handheld: .2, over: (lt, T) => darkness(.97, [{ x: 1150, y: 520, r: 420, a: .15 }]),
    actors: (lt, T) => [A('ethan', E_F, pose(POSE.idle(), { ex: 'scared', turn: -.2 + .4 * Math.sin(lt * 2), look: [Math.sin(lt * 2), 0] }), { T, dir: -1 })] }],
  [1.05, { p: 'hs_wide', cam: [1350, 860, 1.15], handheld: .5, screen: cutFlash3(.25),
    over: (lt, T) => darkness(.8, [torchBeam('hs_wide', M_S, 1, -10, 1600, 15, .95)]),
    actors: (lt, T) => [A('ethan', E3, pose(POSE.defend(), { ex: 'scared', turn: -.3 }), { T, dir: -1 }), A('marcos', M_S, pose(POSE.torch(), { ex: 'stern', turn: .3, hold: 'flashlightOn' }), { T, dir: 1 }),
      A('daniel', D_S, pose(POSE.idle(), { ex: 'scared', turn: -.4 }), { T, dir: -1 })] }]);
// ---- a voz: a lembranca se abre (a mae, em sepia, liga o gravador)
G('g_voice',
  [0, { p: 'hs_face~s', cam: push('hs_face~s', MG, 1.5, 1.1, 1.25), handheld: .2, fin: .4, over: mgLight('hs_face~s'), screen: (lt, T) => { mgFx()(lt, T); fill('#f0e0c0', .45 * (1 - clamp(lt / .6))) },
    actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'worried', glance: .5 })] }]);
// ---- o silencio depois da gravacao
G('g_after',
  [0, { p: 'hs_wide', cam: dolly(() => camOn('hs_wide', 5.3, -.45, 1.3, 1.35), () => camOn('hs_wide', 5.3, -.45, 1.3, 1.5)), handheld: .2,
    over: darkOver('hs_wide', { dk: .82, torch: (lt, T) => torchBeam('hs_wide', M_S, 1, -8 - 14 * eio(clamp(lt / 1.2)), 1500, 14, .7) }),
    actors: (lt, T) => [A('ethan', [5.3, -.45], pose(POSE.phone(), { ex: 'cry', turn: .35, hold: 'recorder', lean: 10, headY: 8, look: [.3, .6], tears: 1 }), { T, dir: 1 }),
      A('marcos', M_S, pose(POSE.torchLow(), { ex: 'sorrow', turn: .3, hold: 'flashlightOn' }), { T, dir: 1 }), A('daniel', [4.7, .55], pose(POSE.idle(), { ex: 'sorrow', turn: .3, look: [.5, .1] }), { T, dir: 1 })] }],
  [1.3, { p: null, screen: (lt, T) => recUI(T, lt + 3, { ledOff: 1, s: lerp(1.14, 1.2, lt / 1.1), ang: -6 }) }]);
// ---- as tres criaturas: os olhos
G('g_three',
  [0, { p: 'hp_roof', cam: dolly(() => camOn('hp_roof', 24.0, -8.4, 11.9, 1.4), () => camOn('hp_roof', 24.0, -8.4, 11.9, 1.75)), handheld: .2, occ: roofOcc('hp_roof'),
    over: (lt, T) => { hpOver('hp_roof')(lt, T); roofEyes('hp_roof', T, .9) }, screen: hpScr(.9, lt => heartbeat(CLK, 1)), actors: (lt, T) => [0, 1, 2].map(i => cr3('hp_roof', T, i, { eyeGlow: 1 })) }],
  [1.15, { p: 'hp_exit', cam: push('hp_exit', HX.e, 1.6, 1.5, 1.7, 120), handheld: .25, over: exitOver('hp_exit'), screen: hpScr(.9, lt => heartbeat(CLK, .8)),
    actors: (lt, T) => [A('ethan', HX.e, pose(POSE.idle(), { ex: 'shock', turn: .1, look: [0, -1] }), { T, dir: -1 })] }]);
// ---- o fim: a criatura para, vira a cabeca para nos; preto
G('g_final',
  [0, { p: 'n1_up', cam: (lt, u) => camOn('n1_up', CRF.x1 + .2, 8.03, 12.0, lerp(2.0, 2.6, eio(clamp(lt / 1.6)))), handheld: .2, over: nightOver('n1_up'), screen: nightScr(1, lt => { heartbeat(CLK, .9); fill('#000', clamp((lt - 1.75) / .12)) }),
    actors: (lt, T) => [crFollow('n1_up', CRF.t0 + 5, { face: lerp(.4, 1, clamp((lt - .5) / .25)), look: [lerp(.6, 0, clamp((lt - .5) / .25)), .5], eyeGlow: 1, still: .95 })] }],
  [1.9, { p: null, nocap: 1, screen: lt => fill('#000', 1) }]);
G('g_card',
  [0, { p: null, nocap: 1, screen: (lt, T) => { fill('#000', 1); titleCard(lt + 3.1, null, 'FIM DO EPISÓDIO 3', { size: 86 }); fill('#000', clamp((lt - 1.2) / .7)) } }]);
