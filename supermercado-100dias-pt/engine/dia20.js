// ===================== DIA 20: O ENCONTRO ROMANTICO (falas 66 a 76) e a montagem das tentativas (inicio do Dia 35) =====================
// Corredor (mkb_aisle), jantar entre as gondolas e as geladeiras (mkj_dinner: caixote com toalha, latas de milho, vela, radio),
// Seu Ze na escada vigiando pela fresta (mkb_caixa). A pausa g_beijo repete as falas 0 e 1 (a cena da abertura).
const AI_GU = [-.45, 6.7], AI_IT = [.55, 6.1], AM_GU = [-.55, 7.5], AM_IT = [.6, 7.3];
const aiGu = (T, o = {}) => A('gustavo', o.at || AI_GU, pose(o.p || POSE.idle(), { ex: o.ex || 'love', turn: o.turn ?? .3, bowtie: 1, gel: 1, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const aiIt = (T, o = {}) => A('itham', o.at || AI_IT, pose(o.p || POSE.idle(), { ex: o.ex || 'deadpan', turn: o.turn ?? .3, ...(o.q || {}) }), { T, dir: o.dir ?? -1, ...(o.A || {}) });
const gelShine = (lt, n, at) => { const p = proj(n, at[0], at[1], 1.86); for (let i = 0; i < 3; i++) sparkle(p[0] - 40 + i * 40, p[1] - 20 - (i % 2) * 22, 18 * Math.abs(Math.sin(lt * 4 + i)), 1) };
S(LT(66) - .2, { p: 'mkb_aisle', lit: 'love', cam: dolly(() => camOn('mkb_aisle', AI_GU[0], AI_GU[1], 1.3, 1.6), () => camOn('mkb_aisle', AI_GU[0], AI_GU[1], 1.35, 1.8)),
  actors: (lt, T) => [aiGu(T, { ex: 'smug', p: { b: TG(-40, -150), f: TG(20, -40) }, turn: .1 })], over: (lt) => gelShine(lt, 'mkb_aisle', AI_GU),
  post: (lt) => { pop(lt - .2, W * .7, H * .3, 'TCHARAM!', { size: 64, col: '#ff8fc0', d: 1.6 }) } });
S(LT(67) - .15, { p: 'mkb_aisle', cam: dolly(() => camOn('mkb_aisle', .05, 6.4, 1.3, 1.45), () => camOn('mkb_aisle', .05, 6.4, 1.3, 1.55)),
  actors: (lt, T) => [aiGu(T, { ex: 'smile' }), aiIt(T, { ex: 'annoyed', p: POSE.hug() })] });
S(LT(68) - .15, { p: 'mkb_aisle', lit: 'love', dof: 1, cam: dolly(() => camOn('mkb_aisle', AI_GU[0], AI_GU[1], 1.4, 1.6, 0, -10), () => camOn('mkb_aisle', AI_GU[0], AI_GU[1], 1.4, 1.75, 0, -10)),
  actors: (lt, T) => [aiGu(T, { ex: T > wtt('jantar', 295.4) - .3 ? 'swoon' : 'love', p: T > wtt('jantar', 295.4) - .3 ? POSE.handsFace() : POSE.chest(), q: { cheek: 1 } })],
  post: (lt, T) => { if (T > wtt('jantar', 295.4) - .3) heartsFX(lt, W / 2, H * .42, 1, { n: 14, r: 380, side: 1 }) } });

// ---------- pausa: a revelacao do jantar ----------
const DJ_GU = [-1.25, 16.55], DJ_IT = [1.2, 16.45];
const djGu = (T, o = {}) => A('gustavo', o.at || DJ_GU, pose(o.p || POSE.idle(), { ex: o.ex || 'love', turn: o.turn ?? .4, bowtie: 1, gel: 1, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const djIt = (T, o = {}) => A('itham', o.at || DJ_IT, pose(o.p || POSE.idle(), { ex: o.ex || 'deadpan', turn: o.turn ?? .4, ...(o.q || {}) }), { T, dir: o.dir ?? -1, ...(o.A || {}) });
const DJN = (lt) => { const c = scr('mkj_dinner', -.02, 17.42, .8); nightFX(.3, [{ x: c.x, y: c.y, r: 1100 * c.s, k: .9, warm: .3 }], '40,16,60') };
GSH.g_revela = [[0, { p: 'mkj_dinner', lit: 'love', cam: dolly(() => DNCAM(1.12, 0, 20), () => DNCAM(1.28, 0, 20)), under: dinnerUnder,
  actors: (lt, T) => [djGu(T, { p: POSE.armsOut(), ex: 'grin', turn: .2 }), djIt(T, { ex: 'shock' })], over: DJN,
  post: (lt) => { petalsFX(lt, .7, 18); heartsFX(lt, W * .5, H * .4, .6, { n: 10, r: 500, side: 1 }); pop(lt - .2, W * .78, H * .22, '♪ love... ♪', { size: 44, col: '#fff', rot: .06, d: 1.7 }) } }]];
const djShot = (cam, acts, extra = {}) => ({ p: 'mkj_dinner', cam, under: dinnerUnder, actors: acts, over: DJN, ...extra });
S(LT(69) - .12, djShot(dolly(() => camOn('mkj_dinner', DJ_IT[0], DJ_IT[1], 1.4, 1.7, -60, -20), () => camOn('mkj_dinner', DJ_IT[0], DJ_IT[1], 1.4, 1.8, -60, -20)),
  (lt, T) => [djGu(T, { ex: 'smile' }), djIt(T, { ex: 'angry', p: POSE.talk2(lt) })]));
S(LT(70) - .12, djShot(dolly(() => camOn('mkj_dinner', DJ_GU[0], DJ_GU[1], 1.45, 1.9, 40, -30), () => camOn('mkj_dinner', DJ_GU[0], DJ_GU[1], 1.45, 2.05, 40, -30)),
  (lt, T) => [djGu(T, { ex: 'love', p: POSE.chest(), q: { cheek: 1 } })], { lit: 'love', dof: 1, post: (lt) => heartsFX(lt, W * .5, H * .4, .6, { n: 6, r: 220, side: 1 }) }));
S(LT(71) - .12, djShot((lt) => camOn('mkj_dinner', DJ_IT[0], DJ_IT[1], 1.5, 2.0 + lt * .03, -40, -30), (lt, T) => [djIt(T, { ex: 'annoyed', p: POSE.hug() })], { dof: 1 }));
S(LT(72) - .12, djShot(dolly(() => DNCAM(1.2, 0, 10), () => DNCAM(1.3, 0, 10)), (lt, T) => [djGu(T, { ex: 'swoon', p: POSE.handsFace(), q: { air: 4 * Math.abs(Math.sin(lt * 6)) } }), djIt(T, { ex: 'deadpan' })],
  { lit: 'love', post: (lt) => heartsFX(lt, W * .4, H * .42, .7, { n: 8, r: 260, side: 1 }) }));
GSH.g_olhar = [[0, djShot((lt) => camOn('mkj_dinner', DJ_IT[0], DJ_IT[1], 1.55, 2.3 + lt * .2, -10, -40), (lt, T) => [djIt(T, { ex: 'deadpan', turn: 0, q: { look: [0, 0] }, A: { lockHead: 1, noGest: 1 } })], { dof: 1, gaze: 0 })]];
S(LT(73) - .12, djShot((lt) => camOn('mkj_dinner', DJ_IT[0], DJ_IT[1], 1.55, 2.5, -10, -40), (lt, T) => [djIt(T, { ex: 'deadpan', turn: lt < 1.4 ? 0 : -.4, q: { look: [lt < 1.4 ? 0 : -1, 0] }, A: { lockHead: 1 } })], { dof: 1, gaze: 0 }));
// Seu Ze no alto da escada, vigiando pela fresta das tabuas
const LAD = [-2.6, .7];
const zeLadder = (T, ex, o = {}) => IN(A('seuze', [LAD[0], LAD[1] + .05], pose(o.p || { b: TG(30, -150), f: TG(50, -150) }, { ex, turn: o.turn ?? .6, back: o.back || 0, ...(o.q || {}) }), { T, dir: o.dir ?? 1, z: 1.05, cast: 0, noGest: 1 }));
S(wtt('Porque', 310.9) - .2, { p: 'mkb_caixa', occIn: [CKB], cam: dolly(() => camOn('mkb_caixa', LAD[0], LAD[1], 2.0, 1.8), () => camOn('mkb_caixa', LAD[0], LAD[1], 2.0, 1.95)),
  actors: (lt, T) => [IN(LADDER('mkb_caixa', LAD, 1.1)), zeLadder(T, 'neutral', { back: 1, turn: 0 })] });
S(LT(74) - .15, { p: 'mkb_caixa', occIn: [CKB], cam: dolly(() => camOn('mkb_caixa', LAD[0], LAD[1], 2.2, 2.0), () => camOn('mkb_caixa', LAD[0], LAD[1], 2.2, 2.15)), shake: (lt, T) => T < wtt('Deixa', 315.6) ? .1 : 0,
  actors: (lt, T) => [IN(LADDER('mkb_caixa', LAD, 1.1)), zeLadder(T, T < wtt('Deixa', 315.6) - .2 ? 'grin' : 'smile', { p: T < wtt('Deixa', 315.6) - .2 ? { b: TG(-20, -40), f: TG(20, -40) } : { b: TG(30, -150), f: [100, -4] }, q: { air: T < wtt('Deixa', 315.6) - .2 ? 3 * Math.abs(Math.sin(T * 10)) : 0 } })] });
S(LT(75) - .12, djShot(dolly(() => camOn('mkj_dinner', DJ_GU[0], DJ_GU[1], 1.45, 1.9, 40, -30), () => camOn('mkj_dinner', DJ_GU[0], DJ_GU[1], 1.45, 2.0, 40, -30)),
  (lt, T) => [djGu(T, { ex: 'pout', p: { b: TG(-40, -150), f: TG(50, -150) }, turn: -.3, q: { look: [-1, -.6] } })], { dof: 1 }));
// ---------- pausa: Bob poe as patas na mesa e cheira as latas ----------
const bobTable = (lt) => DOG_('mkj_dinner', [.15, 16.85], { ex: 'sniff', wag: 1, jump: .55, k: 1, ph: lt * 2, look: [0, .3] }, { dir: -1 });
GSH.g_bob20 = [[0, djShot((lt) => DNCAM(1.6 + lt * .1, 0, 40), (lt, T) => [bobTable(lt)], { dof: 1, post: (lt) => pop(lt, W * .6, H * .3, 'SNIF SNIF', { size: 50, col: '#fff' }) })]];
S(LT(76) - .12, djShot(dolly(() => DNCAM(1.25, 0, 10), () => DNCAM(1.35, 0, 10)), (lt, T) => [bobTable(lt + 1), djGu(T, { at: [-.85, 16.7], ex: 'angry', p: { b: [-12, -6], f: [100, 40 + 30 * Math.sin(lt * 14)] }, turn: .1 }), djIt(T, { ex: 'smile' })]));

// ---------- pausa g_beijo: as falas da abertura tocam de novo; Gustavo cai sobre as latas; DIA 35; montagem das tentativas ----------
const BJ_OFF = .1;   // T da voz = lt + BJ_OFF (audio.py poe o trecho 0.3..8.11 da voz em g_beijo + 0.2)
const BJT = lt => lt + BJ_OFF;
GSH.g_beijo = [
  [0, { p: 'mkj_dinner', dof: 1, lit: 'love', cam: dolly(() => DNCAM(1.35, 0, 10), () => DNCAM(1.7, -30, 0)), handheld: .3, under: dinnerUnder,
    actors: (lt, T) => dinnerActs(lt, T, { k: clamp((BJT(lt) - .2) / 1.2), tm: BJT(lt) }), over: DN_NIGHT,
    post: (lt) => { heartsFX(lt, W * .42, H * .42, clamp((BJT(lt) - .8) / .5), { n: 10, r: 320, side: 1 }); captions(BJT(lt)) } }],
  [LT(1) - .12 - BJ_OFF, { p: 'mkj_dinner', dof: 1, cam: (lt) => DNCAM(2.0 + lt * .05, 30, 0), shake: (lt) => lt < .3 ? (1 - lt / .3) * .7 : 0, under: dinnerUnder,
    actors: (lt, T) => dinnerActs(lt, T, { k: 1, push: clamp(lt / .15), tm2: BJT(lt + LT(1) - .12 - BJ_OFF) }), over: DN_NIGHT, post: (lt) => captions(BJT(lt + LT(1) - .12 - BJ_OFF)) }],
  [8.0, { p: 'mkj_dinner', cam: (lt) => DNCAM(1.3, 0, 30), shake: (lt) => lt > .45 && lt < .9 ? .8 : 0, under: dinnerUnder,
    actors: (lt, T) => dinnerActs(lt, T, { k: 1, fall: eio(clamp(lt / .5)), push: 1 - clamp(lt / .4) }), over: DN_NIGHT,
    post: (lt) => { if (lt > .45) { pop(lt - .45, W * .38, H * .55, 'CRASH!', { size: 80, col: '#ffd166' }); for (let i = 0; i < 4; i++) sparkle(W * (.32 + i * .05), H * .5 - i * 20, 20, 1 - clamp((lt - .5) / .8)) } } }],
  [9.4, { p: 'mkb_wide', fin: .2, cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, post: (lt) => dayStamp(lt, 2.4, 35, 'O DESAPARECIMENTO DE SEU ZÉ') }],
  // tentativa 1: serenata com violao de brinquedo; Itham poe fones de ouvido
  [11.8, { p: 'mkb_aisle', flash: .1, cam: (lt) => camOn('mkb_aisle', .05, 7.3, .95, 1.0 + lt * .04), lit: 'love',
    actors: (lt, T) => [aiGu(T, { at: AM_GU, p: { b: TG(40, -40), f: TG(50, -60 + 14 * Math.sin(lt * 18)), hold: 'guitar' }, ex: 'swoon', q: { tilt: Math.sin(lt * 3) * 8 } }), aiIt(T, { at: AM_IT, ex: lt > .9 ? 'relief' : 'annoyed', p: lt > .6 ? POSE.handsHead() : POSE.idle() })],
    over: (lt) => { const p = proj('mkb_aisle', AM_GU[0], AM_GU[1], 1.6); notesFX(lt, p[0] + 40, p[1] - 40); if (lt > .7) { const q = proj('mkb_aisle', AM_IT[0], AM_IT[1], 1.5), s = pxm('mkb_aisle', AM_IT[0], AM_IT[1]) / 170;
      X.save(); X.translate(q[0], q[1]); X.scale(s, s); outl(5); X.strokeStyle = INK; X.lineWidth = 12; X.beginPath(); X.arc(0, -16, 62, Math.PI * 1.05, Math.PI * 1.95); X.stroke(); X.fillStyle = '#e8452e'; for (const sx of [-1, 1]) { X.beginPath(); X.ellipse(sx * 60, 4, 14, 22, 0, 0, 7); X.fill(); outl(4); X.stroke() } X.restore() } } }],
  // tentativa 2: carta de amor numa caixa de cereal; Bob rasga a carta
  [13.8, { p: 'mkb_aisle', flash: .1, cam: (lt) => camOn('mkb_aisle', .05, 7.3, .9, 1.0 + lt * .04),
    actors: (lt, T) => [aiGu(T, { at: AM_GU, p: lt < .9 ? { b: [-12, -6], f: TG(70, -70), hold: 'cereal' } : POSE.handsFace(), ex: lt < .9 ? 'love' : 'cry' }), aiIt(T, { at: AM_IT, ex: 'deadpan' }),
      DOG_('mkb_aisle', [lerp(.75, .15, clamp((lt - .4) / .4)), 6.9], { ex: 'growl', run: lt < .8 ? 1 : 0, ph: lt * 3, jump: lt > .5 && lt < .9 ? .8 : 0, bark: lt > .8 ? 1 : 0 }, { dir: -1 })],
    post: (lt) => { if (lt > .85) { pop(lt - .85, W * .45, H * .3, 'RASGA!', { size: 70, col: '#fff' }); for (let i = 0; i < 8; i++) { const u = lt - .85; X.save(); X.translate(W * .45 + Math.cos(i * 1.3) * 160 * u, H * .55 - 200 * u + 300 * u * u); X.rotate(i + u * 5); X.fillStyle = '#ffcf3a'; X.fillRect(-14, -10, 28, 20); outl(3); X.strokeRect(-14, -10, 28, 20); X.restore() } } } }],
  // tentativa 3: finge desmaiar nos bracos do Itham; Itham da um passo para o lado; ele cai num fardo de papel higienico
  [15.8, { p: 'mkb_aisle', flash: .1, cam: (lt) => camOn('mkb_aisle', .7, 7.5, .85, 1.0 + lt * .03),
    actors: (lt, T) => { const st = clamp((lt - .45) / .2), fall = clamp((lt - .55) / .35);
      return [aiIt(T, { at: [lerp(.95, 1.75, st), lerp(7.65, 7.95, st)], ex: st > .5 ? 'deadpan' : 'shock', dir: -1 }), aiGu(T, { at: [.25, 7.2], dir: 1, A: { z: .42 * eio(fall), rot: 78 * eio(fall), noGest: 1 }, p: fall > 0 ? POSE.armsOut() : { b: TG(-40, -40), f: TG(10, -150) }, ex: fall > 0 ? 'shock' : 'swoon', turn: .1, q: { lean: 12 * clamp(lt / .5) } }),
        { at: [1.1, 7.35], z: 0, _prop: 1, draw: () => { const p = proj('mkb_aisle', 1.1, 7.35, 0), s = pxm('mkb_aisle', 1.1, 7.35) / 210; X.save(); X.translate(p[0], p[1]); X.scale(s, s); outl(5);
          for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { X.fillStyle = '#ffffff'; X.beginPath(); X.ellipse(-70 + c * 70, -40 - r * 62, 34, 32, 0, 0, 7); X.fill(); X.stroke(); X.fillStyle = '#d8dde6'; X.beginPath(); X.arc(-70 + c * 70, -40 - r * 62, 9, 0, 7); X.fill() }
          X.fillStyle = 'rgba(120,190,255,.35)'; X.fillRect(-110, -140, 220, 136); X.strokeRect(-110, -140, 220, 136); X.restore() } }] },
    post: (lt) => { if (lt > .9) pop(lt - .9, W * .62, H * .38, 'PUF!', { size: 76, col: '#fff' }) } }],
  // a lousa: TENTATIVAS DO GUSTAVO, cada uma com um X
  [17.8, { p: 'mkb_lousa', flash: .1, cam: (lt) => camOn('mkb_lousa', -11.8, 5.5, 2.1, 1.12 + lt * .05), under: lousaUnder((lt) => ({ latas: 30, tally: 35, tent: Math.min(3, 1 + Math.floor(lt * 4)) })) }],
];
