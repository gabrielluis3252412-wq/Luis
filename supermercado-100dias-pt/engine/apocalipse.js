// ===================== O INICIO DO APOCALIPSE (falas 18 a 34) =====================
// Cenarios do mercado (variante normal): mk_caixa, mk_ots, mk_door, mk_exlot (sprite 'crash'), mk_exfront, mk_front, mk_low.
// Usa itAt/guAt/zeAt/lotZ/ZLOT/CK3/OTS_OCC/IN do dia1.js (carregado antes).

// ---------- fala 18: tudo normal (caixa, saida pela porta) ----------
const T18b = wtt('até', 75.8) - .3;
S(LT(18) - .15, { p: 'mk_caixa', cam: dolly(() => camOn('mk_caixa', -2.6, 3.2, 1.1, 1.3), () => camOn('mk_caixa', -2.6, 3.2, 1.1, 1.42)), occIn: [CK3],
  actors: (lt, T) => { const sc = Math.sin(lt * 5) > .2;
    return [IN(zeAt(T, { ex: 'smile', p: { b: [-12, -6], f: TG(60, -60 + (sc ? 10 : 0)), hold: lt < 1.2 ? 'sackR' : null }, turn: .4 })), IN(itAt(T, { ex: 'happy', p: lt < 1.2 ? POSE.idle() : { b: [-12, -6], f: TG(40, -70), hold: 'sackR' } })),
      IN(guAt(T, { ex: 'love', p: POSE.chin(), q: { lean: 6 } }))] },
  post: (lt) => { if (lt > .4 && lt < 1.3) pop(lt - .4, W * .2, H * .5, 'BIP!', { size: 56, col: '#fff', d: .8 }) } });
S(T18b, { p: 'mk_door', cam: dolly(() => camOn('mk_door', .1, 1.0, 1.2, 1.3), () => camOn('mk_door', 0, -.2, 1.3, 1.36)), handheld: .25,
  actors: (lt, T) => { const ins = a => { if (a && a.at[1] > .12) a.front = true; return a }, d = 2.4;
    return [ins(WK('mk_door', 'itham', [[.2, 3.0], [-.3, -2.2]], lt, 0, d, T, { ex: 'happy', wp: { f: TG(40, -70), hold: 'sackR' }, sp: { f: TG(40, -70), hold: 'sackR' } })),
      ins(WK('mk_door', 'gustavo', [[.9, 3.6], [.45, -2.6]], lt, .15, d, T, { ex: 'love', wp: { b: TG(40, -60), f: TG(56, -64) } })),
      (b => { const p = [lerp(-.4, -.1, lt / d), lerp(2.6, -2.0, lt / d)]; return DOG_('mk_door', p, { ex: 'happy', run: 1, ph: lt * 3, wag: 1 }, { dir: 1, front: p[1] > .12 }) })()] } });

// ---------- pausa: o ataque no estacionamento; congelam; zoom nos olhos do Itham ----------
const XF_IT = [-.45, -1.35], XF_GU = [.55, -1.45], XF_BOB = [.05, -1.15];
const shEX = (cam, acts, extra = {}) => ({ p: 'mk_exfront', cam, handheld: .3, actors: acts, ...extra });
const exIt = (T, o = {}) => A('itham', o.at || XF_IT, pose(o.p || { b: [-12, -6], f: TG(40, -70), hold: 'sackR' }, { ex: o.ex || 'shock', turn: o.turn ?? .1 }, o.q || {}), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const exGu = (T, o = {}) => A('gustavo', o.at || XF_GU, pose(o.p || POSE.scared(), { ex: o.ex || 'scared', turn: o.turn ?? .1 }, o.q || {}), { T, dir: o.dir ?? -1, ...(o.A || {}) });
const exBob = (o = {}) => DOG_('mk_exfront', o.at || XF_BOB, { ex: 'alert', sit: 1, wag: 0, ...o }, { dir: o.dir ?? 1 });
STARTLE_G.push(['g_ataque', .05, .5], ['g_ataque', 1.1, .8]);
GSH.g_ataque = [
  [0, { p: 'mk_exlot', cam: (lt) => camOn('mk_exlot', -3.3, -8.6, .9, 2.0 + lt * .1), handheld: .6, dof: 1,
    actors: (lt, T) => { const j = clamp((lt - .2) / .3), fall = clamp((lt - .5) / .3);
      return [A('noah', [-2.7 - lt * .4, -8.2], pose(fall > 0 ? POSE.scared() : walkPose(lt * 2.2, 1, 0), { ex: j > .3 ? 'scared' : 'neutral' }), { T, dir: 1, autoTalk: 0, rot: -80 * eio(fall), rotY: 60 }),
        A('zombie', [lerp(-4.6, -3.1, j), lerp(-9.3, -8.3, j)], pose(j > 0 ? { b: TG(90, -110), f: TG(100, -100), lean: 30 } : zwalk(lt * 1.1, .6), { ex: 'zombie', air: Math.sin(j * Math.PI) * 60 }), { T, dir: -1, autoTalk: 0, noBlink: 1, rot: -60 * eio(fall), rotY: 60 })] },
    over: (lt) => { if (lt > .45) { const p = proj('mk_exlot', -3.0, -8.3, 1.0); pop(lt - .45, p[0] - 120, p[1] - 200, 'AAAH!', { size: 70, col: '#fff', d: .5 }) } } }],
  [.85, { p: 'mk_exlot', cam: (lt) => camOn('mk_exlot', -4.6, -15.5, 1.0, 1.9 + lt * .06), handheld: .5, shake: (lt) => lt > .25 && lt < .7 ? (1 - (lt - .25) / .45) * .9 : 0,
    actors: (lt, T) => { const cr = clamp(lt / .25); return [SPR('mk_exlot', 'crash', [-6.1, -16.2], 1100 * Math.pow(1 - cr, 1.5), cr >= 1 ? Math.sin((lt - .25) * 40) * 5 * Math.exp(-(lt - .25) * 6) : 0, { sh: [-7.6, -4.6, -16.2, 1.8] })] },
    over: (lt) => { if (lt > .25) { const p = proj('mk_exlot', -4.0, -16.2, 1.0), u = lt - .25; X.save(); for (let i = 0; i < 6; i++) { X.globalAlpha = Math.max(0, .6 - u * .5); X.fillStyle = '#d8d8d8'; X.beginPath(); X.arc(p[0] + Math.cos(i) * 40 * (1 + u * 2), p[1] - u * 80 - i * 12, 26 + u * 40, 0, 7); X.fill() } X.restore();
      pop(u, p[0] + 60, p[1] - 160, 'CRASH!', { size: 80, col: '#ffd166', rot: -.12, d: .6 }) } } }],
  [1.4, shEX((lt) => { if (lt < .7) return camOn('mk_exfront', .05, -1.35, 1.3, 1.7 + lt * .1); return crash('mk_exfront', XF_IT, 1.66, 5.2, .7, .18, camOn('mk_exfront', .05, -1.35, 1.3, 1.77))(lt) },
    (lt, T) => [exIt(T, { ex: 'shock', q: { look: [.3, .1] } }), exGu(T, { ex: 'shock', p: POSE.handsFace() }), exBob(), ...lotZ('mk_exfront', CLK, [['zombie3', -7, -3, -7.5, .3, .4]])],
    { smooth: 0, shake: (lt) => lt > .7 && lt < 1.1 ? (1 - (lt - .7) / .4) * .5 : 0, post: (lt) => { if (lt > .7) speedLines(lt, .7 * (1 - clamp((lt - .9) / .5))) } })],
];
// ---------- falas 19 a 21: na porta ----------
S(LT(19) - .12, shEX((lt) => camOn('mk_exfront', XF_IT[0] + .3, XF_IT[1], 1.45, 3.3 - lt * .15), (lt, T) => [exIt(T, { ex: 'shock', p: { b: [-12, -6], f: [100, 10] }, dir: -1, turn: .2 }), exGu(T, { ex: 'scared' }), exBob({ ex: 'growl' })],
  { dof: 1, shake: (lt) => lt < .4 ? .3 : 0 }));
S(LT(20) - .12, shEX(dolly(() => camOn('mk_exfront', .0, -1.4, 1.4, 2.8), () => camOn('mk_exfront', .0, -1.4, 1.4, 3.0)),
  (lt, T) => [exIt(T, { ex: 'scared', turn: .3, dir: 1 }), exGu(T, { at: [.15, -1.42], ex: 'scared', p: { b: TG(40, -70), f: TG(60, -76) }, q: { lean: 12, shake: .2 } }), exBob({ ex: 'alert' })], { dof: 1 }));
const T21f = wtt('FECHA', 84.0);
S(LT(21) - .12, shEX((lt, u) => { const T = LT(21) - .12 + lt; return T < T21f - .15 ? camOn('mk_exfront', -.1, -1.4, 1.4, 2.9) : camOn('mk_exfront', 0, -2.5, 1.2, 1.35 + (T - T21f) * .05) },
  (lt, T) => { const run = clamp((T - T21f + .1) / 1.0);
    if (run <= 0) return [exIt(T, { ex: 'angry', p: { b: [-12, -6], f: TG(90, -90) }, dir: 1, turn: .2 }), exGu(T, { at: [.2, -1.42], ex: 'shock', p: POSE.scared(), q: { lean: -8 } }), exBob({ ex: 'growl' })];
    const ys = y0 => lerp(y0, 1.2, run), alive = run < .95;
    return [...(alive ? [A('itham', [XF_IT[0] + .1, ys(-1.35)], pose(walkPose(run * 5, 1, 1), { ex: 'scared' }), { T, dir: 1, autoTalk: 0 }), A('gustavo', [.4, ys(-1.6)], pose(walkPose(run * 5 + .5, 1, 1), { b: TG(-40, -160), f: TG(40, -160), ex: 'scared' }), { T, dir: -1, autoTalk: 0 }),
      DOG_('mk_exfront', [0, ys(-1.0)], { ex: 'scared', run: 1, ph: run * 6 }, { dir: 1 })] : []),
      ...['zombie', 'zombie2'].map((c, i) => A(c, [lerp(-3 + i * 4, -.5 + i * 1.2, run * .7), lerp(-7.5, -4, run)], pose(walkPose(run * 4 + i, 1, 1), { b: TG(90, -100), f: TG(100, -96), ex: 'zombie' }), { T, dir: i ? -1 : 1, autoTalk: 0, noBlink: 1 }))] },
  { shake: (lt) => .15, post: (lt, T) => { if (T > T21f) speedLines(T, .35) } }));

// ---------- pausa: carrinho na porta, infectado bate no vidro, Gustavo baixa a grade ----------
const DR_IT = [.25, 1.6], DR_GU = [-.75, 1.75], DR_BOB = [.55, 1.45];
const drIt = (T, o = {}) => IN(A('itham', o.at || DR_IT, pose(o.p || POSE.idle(), { ex: o.ex || 'scared', turn: o.turn ?? .2 }, o.q || {}), { T, dir: o.dir ?? -1, ...(o.A || {}) }));
const drGu = (T, o = {}) => IN(A('gustavo', o.at || DR_GU, pose(o.p || POSE.idle(), { ex: o.ex || 'scared', turn: o.turn ?? .2 }, o.q || {}), { T, dir: o.dir ?? 1, ...(o.A || {}) }));
const drBob = (o = {}) => IN(DOG_('mk_door', o.at || DR_BOB, { ex: 'scared', sit: 1, wag: 0, ...o }, { dir: o.dir ?? -1 }));
const DRCAM = (z, dx = 0, dy = 0) => camOn('mk_door', -.1, .9, 1.25, z, dx, dy);
let SHUT = () => 0;
STARTLE_G.push(['g_porta', 1.05, 1]);
GSH.g_porta = [[0, { p: 'mk_door', cam: (lt) => lt < 1.0 ? DRCAM(1.3 + lt * .05) : lt < 1.6 ? DRCAM(1.6, -10, -30) : DRCAM(1.42 - (lt - 1.6) * .02), handheld: .35,
  shake: (lt) => lt > 1.05 && lt < 1.5 ? (1 - (lt - 1.05) / .45) * .9 : 0,
  occ: (lt) => shutter('mk_door', clamp((lt - 1.75) / 1.1)),
  actors: (lt, T) => { const c = eio(clamp(lt / .9)), sm = clamp((lt - .95) / .1), pull = clamp((lt - 1.7) / 1.1);
    return [IN(CART('mk_door', [lerp(1.1, .15, c), lerp(2.0, .5, c)], { dir: 1, load: 0 })),
      drIt(T, { at: [lerp(1.4, .75, c), lerp(2.6, 1.15, c)], p: POSE.push(), ex: 'determined', dir: -1 }),
      drGu(T, { at: [lerp(-.9, -1.15, clamp(lt / .6)), lerp(1.8, .7, clamp(lt / .6))], p: lt > 1.6 ? { b: TG(20, -170 + 90 * pull), f: TG(40, -180 + 90 * pull) } : POSE.scared(), ex: lt > 1.6 ? 'determined' : 'scared', dir: 1, turn: lt > 1.6 ? -.4 : .2 }),
      drBob({ at: [lerp(1.0, .9, c), lerp(2.0, 1.3, c)], ex: 'scared', sit: 1 }),
      ...(lt > .5 ? [A('zombie2', [-.25, lerp(-2.2, -.12, sm)], pose(sm < 1 ? walkPose(lt * 4, 1, 1) : { b: TG(90, -150), f: TG(110, -140) }, { ex: 'zombie', squash: sm >= 1 ? .3 : 0 }), { T, dir: 1, autoTalk: 0, noBlink: 1, rot: sm >= 1 ? Math.sin((lt - 1.05) * 30) * 3 * Math.exp(-(lt - 1.05) * 4) : 0 })] : [])] },
  over: (lt) => { if (lt > 1.05 && lt < 1.6) { const p = proj('mk_door', -.25, 0, 1.7); shockMarks(p[0], p[1], 1 - (lt - 1.05) / .55, 1.1); pop(lt - 1.05, p[0] + 90, p[1] - 140, 'PLAFT!', { size: 74, col: '#fff', rot: .1, d: .6 }) }
    if (lt > 1.8) { const p = proj('mk_door', -1.15, .7, 2.1); pop(lt - 1.8, p[0], p[1] - 80, 'CREEEC...', { size: 50, col: '#fff', d: 1.4 }) } } }]];
// ---------- falas 22 e 23: dentro, grade fechada ----------
const doorIn = (extra) => ({ p: 'mk_door', occ: () => shutter('mk_door', 1), handheld: .3, ...extra });
S(LT(22) - .15, doorIn({ cam: dolly(() => camOn('mk_door', DR_IT[0], DR_IT[1], 1.4, 1.8), () => camOn('mk_door', DR_IT[0], DR_IT[1], 1.4, 1.95)),
  shake: (lt) => (Math.sin(lt * 9) > .85 ? .25 : 0),
  actors: (lt, T) => [drIt(T, { at: [.75, 1.2], ex: 'angry', p: POSE.handsHead(), turn: .4 }), drGu(T, { at: [-.6, 1.3], ex: 'scared' }), drBob({ at: [.95, 1.0] })] }));
const T23q = wtt('Quer', 88.5);
S(LT(23) - .15, doorIn({ cam: (lt) => camOn('mk_door', .1, 1.25, 1.4, 1.75 + lt * .03),
  actors: (lt, T) => { const q = T > T23q - .1, k = clamp((T - T23q + .1) / .25);
    return [drIt(T, { at: [.75, 1.2], ex: q ? 'suspicious' : 'angry', turn: .5 }), drGu(T, { at: [lerp(.2, -.2, k), 1.35], ex: q ? 'grin' : 'love', p: q ? POSE.stop() : { b: TG(70, -110), f: TG(90, -116) }, q: { lean: q ? -6 : 10 }, dir: 1, turn: .4 }), drBob({ at: [.95, 1.0], ex: 'alert' })] },
  over: (lt, T) => { if (T > T23q) { const p = proj('mk_door', -.2, 1.35, 1.62); sweatDrop(p[0] - 80, p[1] - 30, 1.4, lt) } } }));

// ---------- falas 24 a 26: Seu Ze ja sabia (radio) ----------
const RADIO_V = (T) => clamp((T - LT(24) - .2) / .6);
S(LT(24) - .2, { p: 'mk_caixa', dof: 1, cam: dolly(() => camOn('mk_caixa', -3.0, 2.3, 1.45, 2.3), () => camOn('mk_caixa', -3.0, 2.3, 1.45, 2.6)), occIn: [CK3],
  actors: (lt, T) => [IN(zeAt(T, { ex: 'stern', p: { b: [-12, -6], f: TG(70, -40 - 10 * RADIO_V(T)) }, turn: .55 }))],
  post: (lt, T) => { const v = RADIO_V(T); X.save(); X.globalAlpha = 1 - v; X.fillStyle = '#fff'; X.font = '400 40px Anton'; X.fillText('♪', W * .62, H * .42 - lt * 20); X.restore() } });
S(LT(25) - .12, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: (lt) => camOn('mk_ots', -2.5, 4.1, 1.35, 1.55 + lt * .05),
  actors: (lt, T) => [itAt(T, { dir: -1, ex: 'scared', turn: .1, p: POSE.shrug() }), guAt(T, { dir: 1, ex: 'scared', turn: .1 }), DOG_('mk_ots', [-2.85, 4.75], { ex: 'scared', sit: 1 }, { dir: 1 })] });
// fala 26: explicacao (com as cartelas de noticia)
const T26 = { virus: wtt('vírus', 96.1) - .3, quem: wtt('Quem', 98.7) - .1, pelo: wtt('Pelo', 102.2) - .1, arroz: wtt('arroz', 104.1) - .5, pode: wtt('pode', 106.8) - .1 };
const zeTalk = (T, ex = 'stern') => IN(zeAt(T, { ex, turn: .25 }));
S(LT(26) - .15, { p: 'mk_caixa', cam: push('mk_caixa', [-2.8, 2.6], 1.15, 1.25, 1.4, 0, 0), occIn: [CK3],
  actors: (lt, T) => [...lotZ('mk_caixa', T, ZLOT), zeTalk(T), IN(itAt(T, { ex: 'scared' })), IN(guAt(T, { ex: 'worried' }))],
  post: (lt, T) => { if (T > T26.virus) newsCard(T - T26.virus, T26.quem - T26.virus + .1, 'campo') } });
S(T26.quem, { p: 'mk_caixa', cam: push('mk_caixa', ZE1, 1.3, 1.55, 1.75, 40, -10), occIn: [CK3],
  shake: (lt, T) => { const t = T - wtt('agressivo', 101.1) - .1; return t > 0 && t < .4 ? (1 - t / .4) * .5 : 0 },
  actors: (lt, T) => { const ag = wtt('agressivo', 101.1) + .1, bang = T > ag, zx = lerp(-6.0, -3.9, clamp((T - ag + 1.6) / 1.6));
    return [...lotZ('mk_caixa', T, ZLOT.slice(1)), A('zombie', [zx, -.32], pose(bang ? { b: TG(60, -150), f: TG(80, -140), lean: 8 } : zwalk(T * 1.1, .6), { ex: 'zombie' }), { T, dir: 1, autoTalk: 0, noBlink: 1, rot: bang ? Math.sin((T - ag) * 30) * 2 * Math.exp(-(T - ag) * 4) : 0 }),
      IN(zeAt(T, { ex: 'stern', turn: .2, p: T > wtt('agressivo', 101.1) - .4 ? { b: [-12, -6], f: TG(-30, -150, 1) } : POSE.explain(lt) })), IN(itAt(T, { ex: bang ? 'shock' : 'scared' })), IN(guAt(T, { ex: bang ? 'shock' : 'worried' }))] } });
STARTLE.push([wtt('agressivo', 101.1) + .1, .6]);
S(T26.pelo, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => camOn('mk_ots', -2.8, 4.2, 1.3, 1.35), () => camOn('mk_ots', -2.8, 4.2, 1.3, 1.45)),
  actors: (lt, T) => [itAt(T, { dir: -1, ex: 'worried', turn: .1 }), guAt(T, { dir: 1, ex: 'grin', turn: .2, q: { look: [.8, -.4] } })],
  over: (lt) => { const p = proj('mk_ots', GU1[0], GU1[1], 1.62); sweatDrop(p[0] + 110, p[1] - 22, 1.4, lt) } });
S(T26.arroz, { p: 'mk_caixa', cam: dolly(() => camOn('mk_caixa', -2.9, 2.4, 1.4, 1.65), () => camOn('mk_caixa', -2.9, 2.4, 1.4, 1.75)), occIn: [CK3],
  actors: (lt, T) => [zeTalk(T, 'stern')], post: (lt, T) => newsCard(lt, T26.pode - T26.arroz, 'graos') });
S(T26.pode, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => camOn('mk_ots', IT1[0], IT1[1], 1.62, 1.9, 0, -20), () => camOn('mk_ots', IT1[0], IT1[1], 1.62, 2.2, 0, -20)),
  actors: (lt, T) => [itAt(T, { dir: -1, ex: lt > 1 ? 'shock' : 'scared', turn: .05, q: { look: [0, .3] } }), guAt(T, { dir: 1, ex: 'worried' })] });
GSH.g_zoom26 = [[0, { p: 'mk_ots', occ: OTS_OCC, dof: 1, smooth: 0, cam: (lt) => camOn('mk_ots', IT1[0], IT1[1], 1.62, 2.2 + lt * .5, 0, -20), handheld: .1,
  actors: (lt, T) => [itAt(T, { dir: -1, ex: 'shock', turn: 0, q: { look: [0, 0], shake: .25 } })] }]];

// ---------- fala 27: "MEU DEUS!" (balao com o arroz e feijao) ----------
S(LT(27) - .12, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: (lt) => camOn('mk_ots', IT1[0] + .2, IT1[1], 1.5, 1.8 + lt * .03, -120, -40),
  actors: (lt, T) => [itAt(T, { dir: -1, ex: T > wtt('comer', 110.4) - .3 ? 'cry' : 'shock', p: POSE.handsHead(), turn: .1, q: { shake: .15 } }), guAt(T, { dir: 1, ex: 'worried', turn: .3 })],
  post: (lt, T) => { const t = T - wtt('comer', 110.4) + .3; if (t > 0) thought(t, W * .66, H * .26, 170, riceBeans, LE(27) - wtt('comer', 110.4) + .3) } });
// ---------- pausa: Itham vira devagar; Gustavo assobia olhando para o teto ----------
GSH.g_assobio = [[0, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => camOn('mk_ots', -2.8, 4.2, 1.35, 1.45), () => camOn('mk_ots', -3.0, 4.3, 1.4, 1.6)),
  actors: (lt, T) => { const k = eio(clamp(lt / 1.1)); return [itAt(T, { dir: -1, turn: lerp(-.3, .6, k), ex: 'suspicious', q: { look: [lerp(-.8, .9, k), 0] }, A: { lockHead: 1, noGest: 1 } }),
    guAt(T, { dir: 1, turn: -.2, ex: 'pout', p: { b: [-12, -6], f: TG(10, -40) }, q: { look: [-.3, -1], tilt: -8 }, A: { lockHead: 1, noGest: 1 } })] },
  over: (lt) => { const p = proj('mk_ots', GU1[0], GU1[1], 1.6); notesFX(lt, p[0] - 40, p[1] - 30) } }]];
S(LT(28) - .12, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => camOn('mk_ots', -2.9, 4.2, 1.4, 1.6), () => camOn('mk_ots', -2.9, 4.2, 1.4, 1.7)),
  actors: (lt, T) => [itAt(T, { dir: -1, turn: .6, ex: 'angry', p: T > wtt('você', 114.3) - .3 ? POSE.point() : POSE.idle() }), guAt(T, { dir: 1, turn: .2, ex: 'grin', q: { look: [.6, -.2] } })],
  over: (lt) => { const p = proj('mk_ots', GU1[0], GU1[1], 1.62); sweatDrop(p[0] + 110, p[1] - 22, 1.5, lt) } });
S(LT(29) - .12, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => camOn('mk_ots', GU1[0], GU1[1], 1.6, 1.85, -40, -80), () => camOn('mk_ots', GU1[0], GU1[1], 1.6, 2.0, -40, -80)), lit: 'love',
  actors: (lt, T) => [itAt(T, { dir: -1, turn: .6, ex: 'suspicious' }), guAt(T, { dir: 1, turn: .25, ex: T > wtt('importo', 119.7) - .3 ? 'love' : 'pout', p: POSE.chest(), q: { cheek: 1 } })],
  post: (lt, T) => { if (T > wtt('importo', 119.7) - .3) heartsFX(lt, W * .42, H * .4, .7, { n: 6, r: 200, side: 1 }) } });
S(LT(30) - .12, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => camOn('mk_ots', IT1[0], IT1[1], 1.6, 1.85, 40, -60), () => camOn('mk_ots', IT1[0], IT1[1], 1.6, 1.95, 40, -60)),
  actors: (lt, T) => { const t = T > wtt('Tá', 122.9) - .2; return [itAt(T, { dir: -1, turn: t ? -.2 : .6, ex: 'suspicious', p: t ? POSE.idle() : POSE.chin() }), guAt(T, { dir: 1, ex: 'smile' })] } });

// ---------- fala 31 (narrador): o plano do Gustavo ----------
const T31 = { gus: wtt('Gustavo', 131.3) - .4, e: wtt('E', 133.3) - .25, obj: wtt('O', 137.2) - .2 };
S(LT(31) - .2, { p: 'mk_front', cam: dolly(() => camOn('mk_front', -1.0, 6.0, 1.3, 1.15), () => camOn('mk_front', -1.2, 7.0, 1.3, 1.32)), handheld: .25,
  actors: (lt, T) => [IN(A('seuze', [-2.6, 3.0], pose({ b: TG(40, -70), f: TG(60, -76) }, { ex: 'stern', turn: .3 }), { T, dir: -1 })),
    IN(WK('mk_front', 'itham', [[1.6, 2.8], [-.6, 3.2]], lt, 0, 3.6, T, { ex: 'tired', wp: { f: TG(40, -70), hold: 'plank' }, sp: { f: TG(40, -70), hold: 'plank' } })),
    IN(A('gustavo', [-.9, 8.2], pose({ b: TG(20, -50), f: TG(30, -54) }, { ex: lt > 2.6 ? 'smug' : 'smile', turn: lt > 2.6 ? -.05 : .9, look: lt > 2.6 ? [0, 0] : [.5, 0] }), { T, dir: -1, lockHead: 1 })),
    IN(DOG_('mk_front', [-.2, 5.2], { ex: 'sniff', k: 1, ph: lt * 1.5, wag: .6 }, { dir: 1 }))],
  post: (lt) => { if (lt > 2.8) { X.save(); X.globalAlpha = clamp((lt - 2.8) / .3); sparkle(W * .55, H * .3, 30, 1); X.restore() } } });
S(T31.gus, { p: 'gq_quarto', cam: dolly(() => GQCAM([41.6, 3.8], 1.5), () => GQCAM([41.8, 3.9], 1.65)), lit: 'sepia', under: (lt, T) => { photoWall('gq_quarto', () => 0); tvAlert('gq_quarto', CLK, 1) },
  actors: (lt, T) => [A('gustavo', [41.4, 3.2], pose({ b: TG(30, -60), f: TG(40, -64) }, { ex: lt > .8 ? 'evil' : 'smile', turn: -.6 }), { T, dir: 1, lockHead: 1 })],
  post: (lt) => { sepiaFX(1); bannerCard(lt, 9, 'MAIS CEDO...', { size: 46 }) } });
S(T31.e, { p: 'car_front', cam: (lt) => camOn('car_front', 200.2, .3, 1.15, 1.6 + lt * .05), handheld: .5, lit: 'sepia',
  actors: (lt, T) => [A('itham', [199.6, .3], pose({ b: TG(20, -40), f: TG(36, -60), hold: 'phone', lb: [70, 20], lf: [60, 30] }, { ex: 'neutral', turn: .1, sit: 1, look: [.3, .5] }), { T, dir: 1, z: .3, cast: 0 }),
    A('gustavo', [200.42, .3], pose({ b: TG(40, -80), f: TG(56, -84), lb: [70, 20], lf: [60, 30] }, { ex: 'evil', turn: 0, sit: 1 }), { T, dir: -1, z: .4, cast: 0, lockHead: 1 })],
  post: () => sepiaFX(1) });
// o corredor escuro: luz roxa, camera de baixo (filme de vilao)
const LOW_G = [-4.85, 10.7], LOW_BOB = [-4.55, 9.25];
const shLow = (cam, acts, extra = {}) => ({ p: 'mk_low', cam, lit: 'villain', handheld: .2, actors: acts, under: () => villainFX(.55), over: () => villainFX(.45), ...extra });
S(T31.obj, shLow(dolly(() => camOn('mk_low', LOW_G[0], LOW_G[1], 1.2, 1.15), () => camOn('mk_low', LOW_G[0], LOW_G[1], 1.3, 1.5)),
  (lt, T) => [A('gustavo', LOW_G, pose(lt < 3 ? POSE.chin() : { b: TG(14, -56), f: TG(-14, -60), over: 'f' }, { ex: lt < 3 ? 'smug' : 'evil', turn: 0, look: [0, 0] }), { T, dir: 1, lockHead: 1, noGest: 1 })]));
// ---------- fala 32: a risada de vilao ----------
S(LT(32) - .2, shLow((lt, u) => { const T = LT(32) - .2 + lt; return T < wtt('Agora', 149.3) - .2 ? camOn('mk_low', LOW_G[0], LOW_G[1], 1.4, 1.45 + lt * .04) : T < wtt('Meu', 154.8) - .2 ? camOn('mk_low', LOW_G[0], LOW_G[1], 1.55, 1.9 + (T - 149) * .03) : camOn('mk_low', LOW_G[0], LOW_G[1], 1.6, 2.3) },
  (lt, T) => { const swoon = T > wtt('Meu', 154.8) - .2, now = T > wtt('Agora', 149.3) - .2;
    return [A('gustavo', LOW_G, pose(swoon ? POSE.handsFace() : now ? { b: TG(14, -56), f: TG(-14, -60), over: 'f' } : POSE.armsOut(), { ex: swoon ? 'swoon' : 'evil', turn: 0, look: [0, 0], air: !now ? 4 * Math.abs(Math.sin(T * 8)) : 0, tilt: !now ? Math.sin(T * 5) * 5 : 0 }), { T, dir: 1, lockHead: 1, noGest: 1 })] },
  { shake: (lt, T) => T < wtt('Agora', 149.3) - .2 ? .12 : 0, post: (lt, T) => { if (T > wtt('Meu', 154.8) - .2) heartsFX(lt, W / 2, H * .42, 1, { n: 14, r: 420, side: 1 }) } }));
// ---------- pausa: a risada para; Bob esta sentado olhando para ele ----------
const bobStare = (o = {}) => DOG_('mk_low', LOW_BOB, { ex: 'alert', sit: 1, wag: 0, look: [0, -.4], ...o }, { dir: -1 });
GSH.g_bob32 = [[0, shLow((lt) => camOn('mk_low', LOW_G[0], LOW_G[1] - .6, .9, 1.2), (lt, T) => [A('gustavo', LOW_G, pose(POSE.handsFace(), { ex: lt > .5 ? 'shock' : 'swoon', turn: 0, look: [0, .5] }), { T, dir: 1, lockHead: 1, noGest: 1 }), bobStare({ tiltH: lt > .6 ? 10 : 0 })],
  { smooth: 0, over: () => villainFX(.45 * (1 - 0)) })]];
S(LT(33) - .1, shLow((lt) => camOn('mk_low', LOW_G[0], LOW_G[1], 1.5, 1.8), (lt, T) => [A('gustavo', LOW_G, pose({ b: [-12, -6], f: TG(60, -150 + 10 * Math.sin(lt * 14)) }, { ex: 'grin', turn: 0, look: [0, .6] }), { T, dir: 1, lockHead: 1, noGest: 1 }), bobStare()],
  { over: (lt) => { villainFX(.3); const p = proj('mk_low', LOW_G[0], LOW_G[1], 1.62); sweatDrop(p[0] + 100, p[1] - 30, 1.6, lt) } }));
// ---------- fala 34 (narrador): Bob desconfiado; a noite cai sobre o mercado ----------
S(LT(34) - .2, shLow(dolly(() => camOn('mk_low', LOW_BOB[0] - .1, LOW_BOB[1], .5, 1.55, 160, -60), () => camOn('mk_low', LOW_BOB[0] - .1, LOW_BOB[1], .5, 1.7, 160, -60)),
  (lt, T) => [A('gustavo', LOW_G, pose(POSE.idle(), { ex: 'grin' }), { T, dir: 1, blur: 4 }), bobStare({ ex: 'growl', tiltH: 12 })], { lit: 'toon', under: null, over: () => villainFX(.25), dof: 1 }));
S(wtt('ia', 161.7) - .6, { p: 'mk_exfront', cam: dolly(() => camOn('mk_exfront', 0, -2, 1.8, 1.45), () => camOn('mk_exfront', 0, -2, 1.9, 1.15)), handheld: .2, lit: 'nightT', fout: .4,
  actors: (lt, T) => [...lotZ('mk_exfront', CLK, ZEX)], over: exNight(.6) });
