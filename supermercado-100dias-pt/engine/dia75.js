// ===================== DIA 75: A PRISAO (falas 104 a 125) =====================
// Cantinho (mkv_corner): Itham arruma a mochila. Caixa (mkv_caixa): Itham amarrado na cadeira de escritorio. Corredor
// central (mkv_aisle): Seu Ze com a vassoura. Corredor da mercearia (mkv_aisle2): o corredor escuro. Porta do banheiro (mkv_back).
// ---------- falas 104 a 108: a mochila, Gustavo de joelhos agarrado na perna ----------
const P75 = { it: [9.95, 3.3], ze: [9.0, 3.2], bob: [9.4, 3.0], gu: [10.45, 3.5] };
const it75 = (T, ex, o = {}) => A('itham', P75.it, pose(o.p || { b: TG(30, -40), f: TG(46, -46) }, { ex, turn: o.turn ?? .3, bags: 1, pack: 1, ...(o.q || {}) }), { T, dir: o.dir ?? -1, ...(o.A || {}) });
const gu75k = (T, ex, o = {}) => A('gustavo', P75.gu, pose({ ...POSE.kneel(), b: TG(-60, -90), f: TG(-50, -100), ...(o.p || {}) }, { ex, turn: .3, bags: 1, ...(o.q || {}) }), { T, dir: -1, noGest: 1, ...(o.A || {}) });
const ze75 = (T, ex = 'worried') => A('seuze', P75.ze, pose(POSE.sitWall(), { ex, turn: .35, bags: 1 }), { T, dir: 1, cast: 0, noGest: 1 });
const bob75 = (ex = 'happy') => DOG_('mkv_corner', P75.bob, { ex, sit: 1, wag: 1, hold: 'leash', look: [.6, -.3] }, { dir: 1 });
S(LT(104) - .15, { p: 'mkv_corner', cam: dolly(() => camOn('mkv_corner', 9.6, 3.3, .9, 1.45), () => camOn('mkv_corner', 9.7, 3.3, .9, 1.6)),
  actors: (lt, T) => [ze75(T), it75(T, 'determined', { p: lt < 2 ? { b: TG(20, -10), f: TG(40, -20 + 10 * Math.sin(lt * 6)) } : null }), bob75()] });
S(LT(105) - .12, { p: 'mkv_corner', cam: (lt) => camOn('mkv_corner', 10.15, 3.4, .7, 1.7 + .1 * backOut(clamp(lt / .25))), shake: (lt) => lt < .3 ? .25 : 0,
  actors: (lt, T) => [it75(T, 'shock'), gu75k(T, 'cry', { q: { air: 0 } }), bob75('alert')] });
S(LT(106) - .12, { p: 'mkv_corner', dof: 1, cam: dolly(() => camOn('mkv_corner', P75.it[0], P75.it[1], 1.4, 2.0, 0, -20), () => camOn('mkv_corner', P75.it[0], P75.it[1], 1.4, 2.15, 0, -20)),
  actors: (lt, T) => [it75(T, 'annoyed', { p: POSE.explain(lt) }), gu75k(T, 'cry')] });
S(LT(107) - .12, { p: 'mkv_corner', dof: 1, cam: (lt) => camOn('mkv_corner', P75.gu[0], P75.gu[1], .8, 2.2 + lt * .05, 0, -10),
  actors: (lt, T) => [it75(T, 'annoyed'), gu75k(T, 'cry', { q: { tilt: -10 } })], post: (lt) => { for (const sx of [-1, 1]) { const u = (lt * 2) % 1; X.save(); X.fillStyle = '#9ad7ff'; X.globalAlpha = 1 - u; X.beginPath(); X.ellipse(W / 2 + sx * (80 + 120 * u), H * .38 + 60 * u, 10, 16, 0, 0, 7); X.fill(); X.restore() } } });
S(LT(108) - .1, { p: 'mkv_corner', cam: (lt) => camOn('mkv_corner', P75.it[0], P75.it[1], 1.4, 2.0 + .25 * backOut(clamp(lt / .15)), 0, -20), shake: (lt) => lt < 1.6 ? .35 : 0,
  actors: (lt, T) => [it75(T, 'angry', { p: { b: TG(-50, -40), f: TG(80, -20) }, q: { lean: 8 } }), gu75k(T, 'shock')] });
// ---------- pausa: silencio total; Gustavo solta a perna e abaixa a cabeca ----------
GSH.g_silencio = [[0, { p: 'mkv_corner', dof: 1, handheld: .1, cam: (lt) => camOn('mkv_corner', P75.gu[0], P75.gu[1], .7, 2.0 + lt * .08, 0, -10),
  actors: (lt, T) => { const k = clamp(lt / 1.2); return [gu75k(T, k < .5 ? 'shock' : 'sorrow', { p: { b: TG(lerp(-60, 10, k), lerp(-90, -10, k)), f: TG(lerp(-50, 30, k), lerp(-100, -20, k)), lean: 10 + 16 * k }, q: { tilt: 18 * k } })] },
  post: (lt) => fill('#000', .15 * clamp(lt)) }]];
// ---------- fala 109 (narrador): Gustavo sozinho no corredor escuro; em vez de desistir... ----------
const AS2 = [-4.6, 8.6];
S(LT(109) - .12, { p: 'mkv_aisle2', lit: 'nightT', cam: dolly(() => camOn('mkv_aisle2', AS2[0], AS2[1], .7, 1.4), () => camOn('mkv_aisle2', AS2[0], AS2[1], .7, 1.6)),
  actors: (lt, T) => [A('gustavo', AS2, pose(POSE.sitWall(), { ex: 'sorrow', turn: .2, bags: 1, tilt: 12 }), { T, dir: 1, noGest: 1, autoTalk: 0, cast: 0 })],
  over: () => nightFX(.55, [{ x: W * .5, y: H * .25, r: 700, k: .7 }], '10,12,36') });
S(wtt('desistir', 467.0) - .6, { p: 'mkv_aisle2', lit: 'villain', dof: 1, cam: (lt) => camOn('mkv_aisle2', AS2[0], AS2[1], 1.1, 1.7 + lt * .1, 0, -20),
  actors: (lt, T) => { const k = clamp((T - wtt('decidiu', 468.2)) / .5); return [A('gustavo', AS2, pose(k > 0 ? { b: TG(-30, -40), f: TG(40, -60), hold: 'rope' } : POSE.sitWall(), { ex: k > 0 ? 'evil' : 'suspicious', turn: .1, bags: 1 }), { T, dir: 1, noGest: 1, autoTalk: 0, cast: 0 })] },
  over: (lt) => { villainFX(1); nightFX(.5, [{ x: W * .5, y: H * .35, r: 600, k: .85 }], '20,6,40') },
  post: (lt, T) => { if (T > wtt('absurda', 470.0)) for (let i = 0; i < 3; i++) sparkle(W * (.44 + i * .06), H * .3, 30, 1) } });
// ---------- corte seco: Itham amarrado na cadeira de escritorio ----------
const PRr = (a, b) => [-2.3 - .69 * a + .72 * b, 4.3 + .72 * a + .69 * b];   // a = direita na tela, b = para perto da camera (mkv_caixa)
const PR = { ch: [-2.3, 4.3], gu: PRr(-1.05, .3), bob: [-2.95, 4.55], ze: PRr(1.3, 1.0), gs: PRr(-.95, .8) };
const tiedActs = (lt, T, o = {}) => [CHAIR('mkv_caixa', PR.ch, { off: [-.12, -.12] }), A('itham', PR.ch, pose({ b: [-6, 6], f: [6, 6], ...CHAIR_SIT }, { ex: o.it || 'angry', turn: o.turn ?? .2, bags: 1, beard: o.beard || 0, shake: o.struggle ? .5 : 0, ...(o.itq || {}) }), { T, dir: 1, z: 0, noGest: 1, cast: 0 }),
  o.noBob ? null : DOG_('mkv_caixa', PR.bob, { ex: o.bob || 'growl', sit: o.bobSit ?? 1, bark: o.bark || 0, look: o.bobLook || [1, -.2] }, { dir: 1 })];
const tiedOver = (o = {}) => (lt) => ropesAt('mkv_caixa', [PR.ch[0], PR.ch[1] - .01], 1, o.loose || 0);
const guSeat = (T, ex, o = {}) => A('gustavo', PR.gu, pose(o.p || POSE.idle(), CHAIR_SIT, { ex, turn: o.turn ?? .3, bags: 1, ...(o.q || {}) }), { T, dir: 1, z: .15, ...(o.A || {}) });
const crate75 = { at: [PR.gu[0] - .1, PR.gu[1] - .1], z: 0, _prop: 1, draw: () => { const p = proj('mkv_caixa', PR.gu[0], PR.gu[1], 0), s = pxm('mkv_caixa', PR.gu[0], PR.gu[1]) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s, s); outl(6); X.fillStyle = '#d9a35f'; X.beginPath(); X.roundRect(-60, -78, 120, 78, 6); X.fill(); X.stroke(); X.beginPath(); X.moveTo(-60, -40); X.lineTo(60, -40); X.stroke(); X.restore() } };
const inAll = f => (lt, T) => f(lt, T).filter(Boolean).map(IN);
const shTied = (cam, o = {}) => { const S_ = { p: 'mkv_caixa', occIn: [CKB], cam, over: tiedOver(o), ...o.S }; if (S_.actors) S_.actors = inAll(S_.actors); return S_ };
S(LT(110) - .1, shTied(dolly(() => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.55), () => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.65)), { S: { flash: .15, shake: () => .35,
  actors: (lt, T) => tiedActs(lt, T, { it: 'angry', struggle: 1, bark: 1, bob: 'growl', bobSit: 0 }), post: (lt) => pop(lt - .1, W * .25, H * .35, 'AU! AU!', { size: 60, col: '#fff' }) } }));
S(LT(111) - .12, shTied(dolly(() => camOn('mkv_caixa', -1.83, 4.03, 1.0, 1.5), () => camOn('mkv_caixa', -1.83, 4.03, 1.0, 1.6)), { S: { lit: 'love',
  actors: (lt, T) => [...tiedActs(lt, T, { it: 'annoyed', bob: 'growl' }), crate75, guSeat(T, 'love', { p: { b: TG(30, -40), f: TG(46, -46) } })] } }));
S(LT(112) - .12, shTied((lt) => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.2, 2.0 + lt * .06, -20, -20), { S: { dof: 1, shake: () => .3,
  actors: (lt, T) => tiedActs(lt, T, { it: 'angry', struggle: 1, noBob: 1 }) } }));
S(LT(113) - .12, shTied(dolly(() => camOn('mkv_caixa', PR.gu[0], PR.gu[1], .95, 1.9, 40, -10), () => camOn('mkv_caixa', PR.gu[0], PR.gu[1], .95, 2.05, 40, -10)), { S: { dof: 1, lit: 'love',
  actors: (lt, T) => [...tiedActs(lt, T, { it: 'deadpan', noBob: 1 }), crate75, guSeat(T, 'swoon', { p: { over: 'both', b: TG(-12, -96), f: TG(12, -96) }, q: { tilt: 8 * Math.sin(lt * 2) } })],
  post: (lt) => heartsFX(lt, W * .55, H * .4, .8, { n: 10, r: 260, side: 1 }) } }));
// Seu Ze no fim do corredor com a vassoura (Bob rosna antes)
S(LT(114) - .12, { p: 'mkv_aisle', cam: dolly(() => camOn('mkv_aisle', 0, 11.0, 1.0, 1.3), () => camOn('mkv_aisle', 0, 10.4, 1.0, 1.45)), shake: () => .1,
  actors: (lt, T) => { const y = lerp(13.2, 11.2, clamp(lt / 4.5)); return [A('seuze', [0, y], pose({ ...walkPose(lt * 1.8, .8, 0), f: TG(60, -110), hold: 'broom' }, { ex: 'angry', turn: .1, bags: 1 }), { T, dir: 1 })] },
  post: (lt) => { if (lt < 1) pop(lt, W * .7, H * .3, 'GRRR!', { size: 50, col: '#fff' }) } });
S(LT(115) - .12, shTied((lt) => camOn('mkv_caixa', PR.gu[0], PR.gu[1], .95, 2.0, 40, -10), { S: { dof: 1,
  actors: (lt, T) => [...tiedActs(lt, T, { it: 'relief', noBob: 1 }), crate75, guSeat(T, 'annoyed', { turn: .6, q: { look: [1, -1] } })] } }));
S(LT(116) - .12, shTied(dolly(() => camOn('mkv_caixa', -2.1, 4.6, 1.0, 1.3), () => camOn('mkv_caixa', -2.0, 4.6, 1.0, 1.4)), { S: {
  actors: (lt, T) => [...tiedActs(lt, T, { it: 'relief', bob: 'happy', bobLook: [1, 0] }), crate75, guSeat(T, 'annoyed', { turn: .6 }), A('seuze', PR.ze, pose({ b: [-12, -6], f: TG(80, -60 + 30 * Math.sin(lt * 7)), hold: 'broom' }, { ex: 'angry', turn: -.4, bags: 1 }), { T, dir: -1 })] } }));
S(LT(117) - .12, shTied((lt) => camOn('mkv_caixa', PR.gu[0], PR.gu[1], 1.4, 2.0 + lt * .08, 40, -20), { S: { dof: 1, lit: 'villain',
  actors: (lt, T) => { const up = clamp(lt / 1.4); return [...tiedActs(lt, T, { it: 'shock', noBob: 1 }), crate75, A('gustavo', PR.gu, pose(POSE.idle(), up < .5 ? CHAIR_SIT : {}, { ex: 'evil', turn: .5, bags: 1, look: [1, 0] }), { T, dir: 1, z: up < .5 ? .15 : 0, noGest: 1 })] },
  over: (lt) => { tiedOver()(lt); villainFX(clamp(lt / 1.2)) } } }));
// ---------- pausa: Gustavo leva o Seu Ze para o corredor escuro; a lampada pisca ----------
const flick = (lt) => (Math.sin(lt * 37) + Math.sin(lt * 13.1) > 1.1) ? .55 : 0;
GSH.g_leva = [[0, { p: 'mkv_aisle2', lit: 'nightT', cam: (lt) => camOn('mkv_aisle2', -4.8, 9.5, 1.0, 1.2),
  actors: (lt, T) => { const y = lerp(7.6, 10.8, clamp(lt / 1.8)); return [A('gustavo', [-4.55, y], pose({ ...walkPose(lt * 2, .8, 0), b: TG(-60, -50) }, { ex: 'evil', back: 1, bags: 1 }), { T, dir: 1 }), A('seuze', [-5.05, y + .1], pose({ ...walkPose(lt * 2 + .5, .8, 0), b: TG(60, -50), hold: 'broom' }, { ex: 'scared', back: 1, bags: 1 }), { T, dir: -1 })] },
  over: (lt) => nightFX(.6 + flick(lt) * .5, [{ x: W * .5, y: H * .15, r: 600, k: .8 }], '8,10,30') }]];
S(LT(118) - .12, shTied(dolly(() => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.5), () => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.6)), { S: {
  actors: (lt, T) => tiedActs(lt, T, { it: 'worried', turn: .7, itq: { look: [1, -.3] }, bob: 'alert', bobLook: [1, -.3] }),
  over: (lt) => { tiedOver()(lt); nightFX(.25 + flick(lt) * .5, [], '8,10,30') }, post: (lt) => pop(lt - .3, W * .78, H * .3, '(de longe)', { size: 40, col: '#cfd8ff', rot: .04 }) } }));
GSH.g_3s = [[0, { p: 'mkv_caixa', occIn: [CKB], dof: 1, handheld: .1, cam: (lt) => camOn('mkv_caixa', -2.6, 4.4, .9, 1.9 + lt * .03, 0, 20),
  actors: inAll((lt, T) => { const a = lt > .9 && lt < 2.2; return tiedActs(lt, T, { it: 'worried', turn: a ? -.6 : .6, itq: { look: [a ? -1 : 1, .3] }, bob: a ? 'sad' : 'alert', bobLook: [a ? 1 : -1, -.6] }) }), over: tiedOver(),
  post: (lt) => { if (lt > 1.6) pop(lt - 1.6, W * .5, H * .25, '...', { size: 70, col: '#fff' }) } }]];
// os gritos do Seu Ze: o fim do corredor escuro com sombras se debatendo e a lampada piscando
const scream = (k) => (lt, T) => { nightFX(.7 - flick(lt) * .4, [{ x: W * .5, y: H * .2, r: 500 + 200 * flick(lt), k: .8 }], '8,10,30');
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(0,0,0,.6)'; for (let i = 0; i < 2; i++) { const x = W * (.45 + i * .1) + Math.sin(lt * (9 + i * 4)) * 60, y = H * .55; X.save(); X.translate(x, y); X.rotate(Math.sin(lt * 7 + i) * .4);
    X.beginPath(); X.ellipse(0, -160, 50, 60, 0, 0, 7); X.fill(); X.fillRect(-30, -110, 60, 170); X.lineWidth = 22; X.strokeStyle = 'rgba(0,0,0,.6)'; X.beginPath(); X.moveTo(-20, -80); X.lineTo(-90 + Math.sin(lt * 20) * 30, -170); X.moveTo(20, -80); X.lineTo(90, -150 + Math.sin(lt * 17) * 40); X.stroke(); X.restore() } X.restore() };
S(LT(119) - .12, { p: 'mkv_aisle2', lit: 'nightT', cam: (lt) => camOn('mkv_aisle2', -4.8, 11, 1.0, 1.4), shake: () => .3, over: scream(1),
  post: (lt) => { pop(lt - .1, W * .5, H * .25, 'AAAAAH!', { size: 90, col: '#fff' }); if (lt > .6 && lt < 1.6) { X.save(); X.translate(W * .3, H * .2 + (lt - .6) * 600); X.rotate(lt * 8); X.scale(3, 3); drawProp2(X, 'can', 1, 1); X.restore() } } });
S(LT(120) - .12, { p: 'mkv_aisle2', lit: 'nightT', cam: (lt) => camOn('mkv_aisle2', -4.8, 11, 1.0, 1.6), shake: () => .45, over: scream(1),
  post: (lt) => pop(lt - .05, W * .5, H * .3, 'TIRA! TIRA!', { size: 84, col: '#ffd166', rot: -.05 }) });
S(LT(121) - .12, shTied((lt) => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.25, 2.4 + lt * .1, 0, -30), { S: { dof: 1, shake: () => .2,
  actors: (lt, T) => tiedActs(lt, T, { it: 'shock', turn: 0, itq: { look: [0, 0] }, noBob: 1 }) } }));
// ---------- pausa: minutos depois, Gustavo volta assobiando e ajeitando o cabelo ----------
GSH.g_volta = [[0, { p: 'mkv_caixa', occIn: [CKB], cam: (lt) => camOn('mkv_caixa', -1.68, 4.24, 1.0, 1.4),
  actors: inAll((lt, T) => { const k = clamp(lt / 1.6), gp = [lerp(PR.gs[0] + 1.3, PR.gs[0], k), lerp(PR.gs[1] - .2, PR.gs[1], k)]; return [...tiedActs(lt, T, { it: 'scared', turn: .6, bob: 'growl' }), A('gustavo', gp, pose({ ...walkPose(lt * 1.6, .6, 0), f: TG(20, -160 + 10 * Math.sin(lt * 12)) }, { ex: 'smug', turn: -.3, bags: 1 }), { T, dir: -1 })] }),
  over: tiedOver(), post: (lt) => { bannerCard(lt, 1.8, 'MINUTOS DEPOIS...', { size: 70 }); const p = [W * .8, H * .3]; notesFX(lt, p[0], p[1]) } }]];
S(LT(122) - .12, shTied(dolly(() => camOn('mkv_caixa', -1.68, 4.24, 1.0, 1.45), () => camOn('mkv_caixa', -1.68, 4.24, 1.0, 1.55)), { S: { lit: 'love',
  actors: (lt, T) => [...tiedActs(lt, T, { it: 'scared', bob: 'growl' }), A('gustavo', PR.gs, pose(POSE.armsOut(), { ex: 'happy', turn: -.3, bags: 1 }), { T, dir: -1 })] } }));
S(LT(123) - .12, shTied((lt) => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.2, 2.0 + .2 * backOut(clamp(lt / .2)), -20, -20), { S: { dof: 1, shake: (lt) => lt < .8 ? .35 : 0,
  actors: (lt, T) => tiedActs(lt, T, { it: 'angry', struggle: 1, noBob: 1 }) } }));
S(LT(124) - .12, shTied(dolly(() => camOn('mkv_caixa', PR.gs[0], PR.gs[1], 1.45, 1.9, 30, -20), () => camOn('mkv_caixa', PR.gs[0], PR.gs[1], 1.45, 2.05, 30, -20)), { S: { dof: 1,
  actors: (lt, T) => [...tiedActs(lt, T, { it: 'angry', noBob: 1 }), A('gustavo', PR.gs, pose({ b: TG(30, -50 + 8 * Math.sin(lt * 14)), f: TG(40, -54 - 8 * Math.sin(lt * 14)) }, { ex: 'smug', turn: -.2, bags: 1 }), { T, dir: -1 })] } }));
// ---------- pausa: a porta do banheiro travada por fora com o cabo da vassoura ----------
const broomBar = (n) => { const a = proj(n, -9.62, 19.84, 1.02), b = proj(n, -8.38, 19.84, 1.02); X.save(); X.lineCap = 'round'; X.lineWidth = 22; X.strokeStyle = INK; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.stroke(); X.lineWidth = 13; X.strokeStyle = '#e0a458'; X.stroke();
  X.fillStyle = '#e8452e'; outl(5); X.beginPath(); X.moveTo(b[0], b[1] - 14); X.lineTo(b[0] + 70, b[1] - 34); X.lineTo(b[0] + 70, b[1] + 34); X.lineTo(b[0], b[1] + 14); X.closePath(); X.fill(); X.stroke(); X.restore() };
GSH.g_vassoura = [[0, { p: 'mkv_back', cam: (lt) => camOn('mkv_back', lerp(-6.8, -9.0, eio(clamp(lt / 1.4))), 19.5, 1.1, lerp(1.3, 1.7, eio(clamp(lt / 1.4)))), under: (lt) => { doorFx('mkv_back', 0, lt, 0); broomBar('mkv_back') } }]];
S(LT(125) - .1, { p: 'mkv_back', cam: (lt) => camOn('mkv_back', -9.0, 19.5, 1.1, 1.75 + lt * .05), under: (lt) => { doorFx('mkv_back', 0, lt, 1); broomBar('mkv_back') },
  post: (lt) => pop(lt - .1, W * .62, H * .35, 'socorro...', { size: 48, col: '#cfd8ff', rot: -.05 }) });
GSH.g_dia85 = [[0, { p: 'mkv_wide', fin: .2, cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, post: (lt) => dayStamp(lt, 2.4, 85, 'O PLANO COMEÇA A DESMORONAR') }]];
