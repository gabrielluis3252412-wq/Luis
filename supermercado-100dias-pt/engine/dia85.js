// ===================== DIA 85: O PLANO COMECA A DESMORONAR (falas 126 a 143) =====================
// Caixa (mkv_caixa): Itham amarrado, de barba, Bob deitado nos pes; Gustavo afrouxa as cordas. Corredor central
// (mkv_aisle): Gustavo saltitando; Bob late atras dele. Corredor da mercearia (mkv_aisle2): a fuga na ponta dos pes e o
// encontrao. Perseguicao, a pilha de latas, os infectados la fora (mkv_exfront) e a estante contra a porta (mkv_dpdoor).
const BEARD85 = .9;
// ---------- Itham amarrado (com barba), Bob deitado ou sentado ----------
const tied85 = (lt, T, o = {}) => [CHAIR('mkv_caixa', PR.ch, { off: [-.12, -.12] }),
  A('itham', PR.ch, pose({ b: [-6, 6], f: [6, 6], ...CHAIR_SIT }, { ex: o.it || 'annoyed', turn: o.turn ?? .2, bags: 1, beard: BEARD85, shake: o.struggle || 0, ...(o.itq || {}) }), { T, dir: 1, z: 0, noGest: 1, cast: 0 }),
  o.noBob ? null : DOG_('mkv_caixa', PR.bob, { ex: o.bob || 'sleep', lie: o.bobLie ?? 1, sit: o.bobLie === 0 ? 1 : 0, look: o.bobLook || [1, -.2], wag: o.wag ?? .2 }, { dir: 1 })];
const ropes85 = (loose = 0) => (lt) => ropesAt('mkv_caixa', [PR.ch[0], PR.ch[1] - .01], 1, loose);
// cordas soltas no chao, em volta da cadeira
function ropesFloor(n, at, k = 1) {
  const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s, s); X.globalAlpha = clamp(k);
  for (const [x, y, w, a] of [[-30, -4, 44, .2], [22, 2, 50, -.15], [-4, 8, 58, .05]]) { X.lineWidth = 8; X.strokeStyle = INK; X.beginPath(); X.ellipse(x, y, w, 9, a, 0, 7); X.stroke(); X.lineWidth = 4.5; X.strokeStyle = '#4fa3e0'; X.stroke() }
  X.restore();
}
const sh85 = (cam, S_) => { const o = { p: 'mkv_caixa', occIn: [CKB], cam, ...S_ }; if (o.actors) o.actors = inAll(o.actors); return o };
// Gustavo com a bandeja (frente) e a flor de plastico (tras)
const guTray85 = (at, T, ex, o = {}) => A('gustavo', at, pose(o.p || { b: TG(-34, -50), f: TG(44, -62) }, { ex, turn: o.turn ?? .3, bags: 1, hold: o.noTray ? null : 'tray', holdB: o.noFlower ? null : 'flowerP', ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const MID85 = [(PR.ch[0] + PR.gs[0]) / 2, (PR.ch[1] + PR.gs[1]) / 2];
// ---------- fala 126: Gustavo chega cantando com a bandeja ----------
S(LT(126) - .15, sh85(dolly(() => camOn('mkv_caixa', MID85[0], MID85[1], 1.0, 1.35), () => camOn('mkv_caixa', MID85[0], MID85[1], 1.0, 1.45)), {
  actors: (lt, T) => { const k = clamp(lt / 1.6), g0 = PRr(-2.6, .9), gp = [lerp(g0[0], PR.gs[0], eio(k)), lerp(g0[1], PR.gs[1], eio(k))];
    return [...tied85(lt, T, { it: 'tired' }), guTray85(gp, T, 'happy', { p: k < 1 ? { ...walkPose(lt * 1.7, .7, 0), b: TG(-34, -50), f: TG(44, -62), air: Math.abs(Math.sin(lt * 5.3)) * 10 } : null })] },
  over: ropes85(0), post: (lt) => notesFX(lt, W * .32, H * .26) }));
// ---------- fala 127: Itham finge dor e olha o Bob de canto de olho ----------
S(LT(127) - .12, sh85(dolly(() => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.75, 60, 10), () => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.85, 60, 10)), { dof: 1,
  actors: (lt, T) => { const side = lt > 1.4 && lt < 2.6; return tied85(lt, T, { it: side ? 'suspicious' : 'pain', turn: side ? .5 : .1, itq: { look: side ? [1, .6] : [0, 0], tilt: side ? 0 : -6 }, bob: side ? 'alert' : 'sleep', bobLook: [-1, -.5] }) },
  over: ropes85(0) }));
// ---------- fala 128: "Calma, vou afrouxar um pouquinho." ----------
S(LT(128) - .12, sh85((lt) => camOn('mkv_caixa', MID85[0], MID85[1], 1.1, 1.6 + lt * .05), { dof: 1,
  actors: (lt, T) => [...tied85(lt, T, { it: 'pain', noBob: 1 }), guTray85(PR.gs, T, 'love', { turn: .5, q: { look: [1, 0] } })], over: ropes85(0) }));
// ---------- fala 129: "Finalmente voce fez alguma coisa util!" ----------
S(LT(129) - .12, sh85(dolly(() => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.2, 2.0, -10, -20), () => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.2, 2.12, -10, -20)), { dof: 1,
  actors: (lt, T) => tied85(lt, T, { it: 'annoyed', turn: -.3, itq: { look: [-1, 0] }, noBob: 1 }), over: ropes85(0) }));
// ---------- pausa: Gustavo afrouxa as cordas; Itham olha o Bob com um sorrisinho ----------
const GU_BACK = PRr(-.55, -.25);
GSH.g_afrouxa = [[0, sh85((lt) => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.7 + lt * .05, -30, 0), { dof: 1,
  actors: (lt, T) => [...tied85(lt, T, { it: lt > .5 ? 'smug' : 'neutral', turn: .4, itq: { look: [1, .5] }, bob: 'alert', bobLie: 0, bobLook: [-1, -.4] }),
    A('gustavo', GU_BACK, pose({ b: TG(60 + 8 * Math.sin(lt * 18), -70), f: TG(80, -62 + 8 * Math.sin(lt * 16)), lean: 14 }, { ex: 'happy', turn: .6, bags: 1, look: [1, .4] }), { T, dir: 1, noGest: 1 })],
  over: (lt) => ropes85(.6 * eio(clamp(lt / 1.0)))(lt) })]];
// ---------- falas 130 a 132: "Prontinho!", o sorriso falso e o Gustavo corado ----------
S(LT(130) - .12, sh85(dolly(() => camOn('mkv_caixa', MID85[0], MID85[1], 1.05, 1.45), () => camOn('mkv_caixa', MID85[0], MID85[1], 1.05, 1.55)), {
  actors: (lt, T) => [...tied85(lt, T, { it: 'relief', bob: 'alert', bobLie: 0, bobLook: [-1, -.3] }), guTray85(PR.gs, T, 'love', { noTray: 1, p: POSE.armsOut(), q: { look: [1, 0] } })], over: ropes85(.6) }));
S(LT(131) - .12, sh85((lt) => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.2, 2.15 + lt * .06, -10, -20), { dof: 1,
  actors: (lt, T) => tied85(lt, T, { it: 'smile', turn: -.35, itq: { look: [-1, 0], tilt: 6 }, noBob: 1 }), over: ropes85(.6),
  post: (lt) => { sparkle(W * .38, H * .3, 36, .5 + .5 * Math.sin(lt * 9)); sparkle(W * .6, H * .26, 26, .5 + .5 * Math.cos(lt * 7)); sweatDrop(W * .62, H * .36, 1.3, lt) } }));
S(LT(132) - .12, sh85((lt) => camOn('mkv_caixa', PR.gs[0], PR.gs[1], 1.45, 2.0 + .15 * backOut(clamp(lt / .3)), 0, -20), { dof: 1, lit: 'love',
  actors: (lt, T) => [...tied85(lt, T, { it: 'deadpan', noBob: 1 }), guTray85(PR.gs, T, 'swoon', { noTray: 1, noFlower: 1, p: POSE.handsFace(), q: { tilt: 8 * Math.sin(lt * 3) } })],
  over: ropes85(.6), post: (lt) => heartsFX(lt, W * .5, H * .38, 1, { n: 12, r: 300 }) }));
// ---------- pausa: Gustavo sai saltitando pelo corredor e gira no meio do caminho ----------
GSH.g_saltita = [[0, { p: 'mkv_aisle', lit: 'love', cam: (lt) => camOn('mkv_aisle', 0, 7.6, 1.0, 1.35 + lt * .05),
  actors: (lt, T) => { const y = lerp(5.6, 9.2, clamp(lt / 1.3)), sp = lt > .55 && lt < 1.05 ? spinPose((lt - .55) / .5) : { turn: 0, dir: 1, back: 1 };
    return [A('gustavo', [0, y], pose({ ...walkPose(lt * 2.4, .8, 0), b: TG(-70, -120), f: TG(70, -120) }, { ex: 'love', bags: 1, turn: sp.turn, back: sp.back, air: Math.abs(Math.sin(lt * 7)) * 34 }), { T, dir: sp.dir })] },
  post: (lt) => heartsFX(lt, W * .5, H * .45, .8, { n: 10, r: 260 }) }]];
// ---------- fala 133: Gustavo para a camera, nas nuvens ----------
const GU133 = [0, 9.2];
S(LT(133) - .12, { p: 'mkv_aisle', lit: 'love', dof: 1, cam: dolly(() => camOn('mkv_aisle', GU133[0], GU133[1], 1.3, 1.9), () => camOn('mkv_aisle', GU133[0], GU133[1], 1.4, 2.4)),
  actors: (lt, T) => { const sp = spinHold(lt, 2.2, .5); return [A('gustavo', GU133, pose(lt > 2.6 ? POSE.handsFace() : POSE.armsOut(), { ex: lt > 3.2 ? 'swoon' : 'love', bags: 1, turn: sp.turn, back: sp.back, tilt: 6 * Math.sin(lt * 2) }), { T, dir: sp.dir })] },
  post: (lt) => { petalsFX(lt, .8, 22); heartsFX(lt, W * .5, H * .4, 1.1, { n: 14, r: 340 }) } });
// ---------- fala 134: la atras, Itham cochicha para o Bob ----------
const LOW85 = [(PR.ch[0] + PR.bob[0]) / 2, (PR.ch[1] + PR.bob[1]) / 2];
S(LT(134) - .12, sh85(dolly(() => camOn('mkv_caixa', LOW85[0], LOW85[1], .8, 1.9), () => camOn('mkv_caixa', LOW85[0], LOW85[1], .8, 2.05)), { dof: 1,
  actors: (lt, T) => tied85(lt, T, { it: 'whisper', turn: .7, itq: { look: [1, .7], lean: 8 }, bob: 'alert', bobLie: 0, bobLook: [-1, -.7], wag: lt > 1.2 ? 1 : .3 }),
  over: ropes85(.6), post: (lt) => { if (lt > 1.3) pop(lt - 1.3, W * .66, H * .3, '!', { size: 80, col: '#fff' }) } }));
// ---------- fala 135: Bob corre atras do Gustavo latindo; Gustavo se vira rindo ----------
S(LT(135) - .12, { p: 'mkv_aisle', cam: (lt) => camOn('mkv_aisle', 0, 8.7, .9, 1.95 + lt * .05),
  actors: (lt, T) => { const r = clamp(lt / .9), by = lerp(6.3, 8.55, r), jump = r >= 1 ? Math.abs(Math.sin((lt - .9) * 7)) : 0;
    return [A('gustavo', GU133, pose(POSE.idle(), { ex: lt > .6 ? 'happy' : 'confused', bags: 1, turn: -.3, look: [-.6, .6] }), { T, dir: -1 }),
      DOG_('mkv_aisle', [.3, by], { ex: 'growl', run: r < 1 ? 1 : 0, ph: lt * 2.6, bark: (Math.sin(lt * 16) > 0) ? 1 : 0, jump: jump * .6, look: [-.4, -.3] }, { dir: -1 })] },
  post: (lt) => pop(lt - .2, W * .3, H * .3, 'AU! AU! AU!', { size: 64, col: '#fff', rot: -.05 }) });
// ---------- pausa: Itham se contorce, solta os bracos e se liberta ----------
GSH.g_solta = [[0, sh85((lt) => camOn('mkv_caixa', PR.ch[0], PR.ch[1], 1.0, 1.6, 0, 0), { shake: (lt) => lt < 1.0 ? .25 : 0,
  actors: (lt, T) => { const up = clamp((lt - 1.15) / .35), it = up <= 0 ? A('itham', PR.ch, pose({ b: [-6, 6], f: [6, 6], ...CHAIR_SIT }, { ex: 'determined', turn: .2, bags: 1, beard: BEARD85, shake: .9 }), { T, dir: 1, z: 0, noGest: 1, cast: 0 })
      : A('itham', PRr(0, .35), pose({ b: TG(-70, -150), f: TG(70, -150), lb: [6, 0], lf: [-6, 0] }, { ex: 'happy', turn: .1, bags: 1, beard: BEARD85, air: 20 * Math.sin(up * Math.PI) }), { T, dir: 1 });
    return [CHAIR('mkv_caixa', PR.ch, { off: [-.12, -.12] }), it] },
  over: (lt) => { if (lt < 1.0) ropes85(.6 + .4 * clamp(lt / 1.0))(lt); else ropesFloor('mkv_caixa', PRr(0, .1)) },
  post: (lt) => { if (lt > 1.0) pop(lt - 1.0, W * .62, H * .3, 'PLOFT!', { size: 70, col: '#ffd166', rot: .06 }) } })]];
// ---------- fala 136: livre! risada de vilao ----------
const IT136 = PRr(0, .35);
S(LT(136) - .12, sh85(dolly(() => camOn('mkv_caixa', IT136[0], IT136[1], 1.3, 1.6), () => camOn('mkv_caixa', IT136[0], IT136[1], 1.4, 2.1)), { lit: 'villain',
  actors: (lt, T) => [CHAIR('mkv_caixa', PR.ch, { off: [-.12, -.12] }), A('itham', IT136, pose({ over: 'both', b: TG(-4 + 8 * Math.sin(lt * 14), -64), f: TG(10 - 8 * Math.sin(lt * 14), -62), lb: [4, 0], lf: [-4, 0] }, { ex: lt < 1.6 ? 'evil' : 'grin', turn: .1, bags: 1, beard: BEARD85, shake: lt < 1.6 ? .15 : 0 }), { T, dir: 1 })],
  under: () => ropesFloor('mkv_caixa', PRr(0, .1)), over: (lt) => villainFX(clamp(lt / .8)) }));
// ---------- pausa: na ponta dos pes com o Bob no colo... e da de cara com o Gustavo ----------
const IT137 = [-5.15, 7.5], GU137 = [-4.45, 7.62];
const carryIt = (at, T, ex, o = {}) => A('itham', at, pose({ b: TG(26, -62), f: TG(44, -58), ...(o.p || {}) }, { ex, turn: o.turn ?? .2, bags: 1, beard: BEARD85, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const carryBob = (n, at, ex = 'happy', o = {}) => DOG_(n, [at[0] + .06, at[1] - .2], { ex, sit: 1, look: o.look || [.4, -.2], wag: o.wag ?? .6 }, { z: .74, k: .78, dir: o.dir ?? 1 });
GSH.g_espiao = [[0, { p: 'mkv_aisle2', cam: (lt) => camOn('mkv_aisle2', -4.8, 9.6, 1.0, 1.25 + lt * .04),
  actors: (lt, T) => { const y = lerp(11.6, 8.6, clamp(lt / 2.2)), lk = Math.sin(lt * 3.4), at = [-4.95, y];
    return [carryIt(at, T, 'suspicious', { p: { ...walkPose(lt * 1.3, .55, 0), b: TG(26, -62), f: TG(44, -58), lean: 10 }, turn: .5 * lk, q: { look: [lk, 0], air: Math.abs(Math.sin(lt * 4.1)) * 12 } }), carryBob('mkv_aisle2', at, 'happy', { look: [-lk, 0] })] },
  post: (lt) => { X.save(); const g = X.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .9); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,10,30,.55)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
    notesFX(lt, W * .78, H * .24, .7) } }],
  [2.2, { p: 'mkv_aisle2', cam: (lt) => lt < .7 ? camOn('mkv_aisle2', -4.8, 7.6, 1.2, 1.5) : camOn('mkv_aisle2', -4.8, 7.6, 1.35, 1.5 + .45 * backOut(clamp((lt - .7) / .18))),
    shake: (lt) => lt > .7 && lt < 1.0 ? .3 : 0,
    actors: (lt, T) => { const g = eio(clamp(lt / .6)), gx = lerp(-3.7, GU137[0], g), hit = lt > .7;
      return [carryIt(IT137, T, hit ? 'shock' : 'suspicious', { turn: hit ? .5 : -.4, q: { look: hit ? [1, 0] : [-1, 0] } }), carryBob('mkv_aisle2', IT137, hit ? 'alert' : 'happy'),
        A('gustavo', [gx, GU137[1]], pose(g < 1 ? walkPose(lt * 2, .6, 0) : POSE.idle(), { ex: hit ? 'shock' : 'happy', bags: 1, turn: -.3 }), { T, dir: -1 })] },
    post: (lt) => { if (lt > .7) { shockMarks(W * .4, H * .28, clamp((lt - .7) / .1), 1.3); shockMarks(W * .62, H * .28, clamp((lt - .7) / .1), 1.3) } } }]];
// ---------- falas 137 a 140: o encontrao ----------
const ENC = [(IT137[0] + GU137[0]) / 2, (IT137[1] + GU137[1]) / 2];
S(LT(137) - .1, { p: 'mkv_aisle2', dof: 1, cam: (lt) => camOn('mkv_aisle2', GU137[0], GU137[1], 1.45, 2.3 + lt * .08, 20, -10),
  actors: (lt, T) => [carryIt(IT137, T, 'smug', { turn: .5, q: { look: [1, 0] } }), carryBob('mkv_aisle2', IT137, 'happy'), A('gustavo', GU137, pose(POSE.handsFace(), { ex: 'shock', bags: 1, turn: -.4, look: [-1, 0] }), { T, dir: -1 })] });
S(LT(138) - .12, { p: 'mkv_aisle2', dof: 1, cam: dolly(() => camOn('mkv_aisle2', IT137[0], IT137[1], 1.3, 2.0, -20, -10), () => camOn('mkv_aisle2', IT137[0], IT137[1], 1.3, 2.15, -20, -10)),
  actors: (lt, T) => [carryIt(IT137, T, 'smug', { turn: .45, q: { look: [1, 0] } }), carryBob('mkv_aisle2', IT137, 'happy', { wag: 1 }), A('gustavo', GU137, pose(POSE.idle(), { ex: 'shock', bags: 1, turn: -.4 }), { T, dir: -1 })] });
S(LT(139) - .12, { p: 'mkv_aisle2', lit: 'love', cam: dolly(() => camOn('mkv_aisle2', ENC[0], ENC[1], 1.1, 1.6), () => camOn('mkv_aisle2', ENC[0], ENC[1], 1.1, 1.75)),
  actors: (lt, T) => [carryIt(IT137, T, lt < 2.5 ? 'deadpan' : 'annoyed', { turn: .45, q: { look: [1, 0] } }), carryBob('mkv_aisle2', IT137, 'suspicious', { wag: 0 }),
    A('gustavo', GU137, pose(POSE.armsOut(), { ex: lt < 1.2 ? 'cry' : 'love', bags: 1, turn: -.3, air: lt < 1.2 ? Math.abs(Math.sin(lt * 8)) * 16 : 0 }), { T, dir: -1 })],
  post: (lt) => heartsFX(lt, W * .62, H * .35, .9, { n: 10, r: 260 }) });
S(LT(140) - .1, { p: 'mkv_aisle2', cam: (lt) => camOn('mkv_aisle2', IT137[0], IT137[1], 1.3, 1.9 + .25 * backOut(clamp(lt / .2)), -10, -10), shake: (lt) => lt < .9 ? .4 : 0,
  actors: (lt, T) => [A('itham', IT137, pose(POSE.fist(), { ex: 'angry', bags: 1, beard: BEARD85, turn: .45, look: [1, 0], shake: .2 }), { T, dir: 1 }),
    DOG_('mkv_aisle2', [IT137[0] - .35, IT137[1] - .2], { ex: 'growl', sit: 1, bark: Math.sin(lt * 14) > 0 ? 1 : 0, look: [1, -.2] }, { dir: 1 }),
    A('gustavo', GU137, pose(POSE.handsFace(), { ex: 'scared', bags: 1, turn: -.3 }), { T, dir: -1 })],
  post: (lt) => { pop(lt - .25, W * .3, H * .3, 'CREC!', { size: 56, col: '#fff', rot: -.08 }); speedLines(lt, .5) } });
// ---------- pausa: a perseguicao, a pilha de latas, o silencio e os infectados la fora ----------
const PILE85 = [.15, 8.4];
const zTurn = (n, T, list, k) => list.map(([ch, x, y, ph], i) => { const kk = clamp(k * 1.8 - i * .06), walk = clamp((k - .5) / .5), to = x < 0 ? 1 : -1;
  const px = lerp(x, x * .55, walk), py = y + walk * 1.3, roam = Math.sin(T * .7 + ph * 6) > 0 ? 1 : -1;
  return A(ch, [px, py], pose(kk < .5 ? zwalk(T * 1.1 + ph * 5, .6) : walk > 0 ? zwalk(T * 1.4 + ph * 5, .85) : { ...POSE.zombie(T * 4 + ph), lean: 4 }, { ex: 'zombie', turn: kk < .5 ? .2 : .55, tilt: kk >= .5 && walk <= 0 ? -10 * to : 0 }), { T, dir: kk < .5 ? roam : to, autoTalk: 0, noBlink: 1 }) });
const ZEX85 = [['zombie', -5.2, -3.2, .1], ['zombie2', -3.0, -4.4, .5], ['zombie3', -1.4, -2.7, .9], ['zombie', 1.5, -4.0, .3], ['zombie2', 3.5, -3.0, .7], ['zombie3', -6.6, -4.9, .2], ['zombie', 5.3, -4.7, .6], ['zombie2', -.3, -5.4, .4], ['zombie3', 2.7, -5.9, .8]];
GSH.g_perseguicao = [
  [0, { p: 'mkv_aisle', cam: (lt) => camOn('mkv_aisle', 0, 7.0, 1.0, 1.25), shake: () => .15,
    actors: (lt, T) => { const g = lerp(11.5, 5.4, clamp(lt / 1.6)), it = g + 1.6, bb = g + 1.0;
      return [A('gustavo', [-.45, g], pose({ ...walkPose(lt * 3.2, 1, 1), b: TG(-50, -150), f: TG(50, -150) }, { ex: 'scared', bags: 1 }), { T, dir: 1 }),
        A('itham', [.6, it], pose(walkPose(lt * 3.2 + .4, 1, 1), { ex: 'angry', bags: 1, beard: BEARD85 }), { T, dir: 1 }),
        DOG_('mkv_aisle', [.0, bb], { ex: 'growl', run: 1, ph: lt * 3, bark: Math.sin(lt * 15) > 0 ? 1 : 0 }, { dir: 1 })] },
    post: (lt) => { speedLines(lt, .6); pop(lt - .1, W * .3, H * .25, 'SOCORROOO!', { size: 60, col: '#fff', rot: -.06 }) } }],
  // escorrega no corredor de limpeza e passa por cima do carrinho
  [1.6, { p: 'mkv_aisle2', cam: (lt) => camOn('mkv_aisle2', -4.8, 8.6, 1.0, 1.45), shake: () => .2,
    actors: (lt, T) => { const g = lerp(11.0, 7.4, clamp(lt / 1.0)), sl = clamp((lt - .35) / .4), it = g + 1.0, jp = clamp((lt - .6) / .4);
      return [CART('mkv_aisle2', [-4.85, 9.0], { dir: 1, load: 2 }),
        A('gustavo', [-4.55, g], pose({ ...walkPose(lt * 3.2, 1, 1), b: TG(-80, -100), f: TG(80, -100) }, { ex: 'shock', bags: 1, air: 90 * Math.sin(sl * Math.PI) }), { T, dir: 1, rot: -360 * eio(sl) * .15 + Math.sin(sl * Math.PI) * -25 }),
        A('itham', [-5.1, it], pose(walkPose(lt * 3.2 + .4, 1, 1), { ex: 'angry', bags: 1, beard: BEARD85, air: 80 * Math.sin(jp * Math.PI) }), { T, dir: 1 })] },
    post: (lt) => { pop(lt - .3, W * .62, H * .3, 'SHHHHLIP!', { size: 56, col: '#9ad7ff', rot: .05 }); speedLines(lt, .5) } }],
  // a pilha enorme de caixas de latas
  [2.6, { p: 'mkv_aisle', cam: (lt) => lt < .35 ? camOn('mkv_aisle', PILE85[0], PILE85[1], 1.0, 1.4) : camOn('mkv_aisle', PILE85[0], PILE85[1], 1.0, 1.4 + .2 * backOut(clamp((lt - .35) / .15))),
    shake: (lt) => lt > .35 && lt < 1.2 ? .7 * (1 - (lt - .35) / .85) : 0, flash: 0,
    actors: (lt, T) => { const hit = clamp((lt - .35) / .7), g = lerp(11.0, PILE85[1] + .25, clamp(lt / .35));
      return [canPile('mkv_aisle', PILE85, hit, 0, 10), A('gustavo', [PILE85[0] - .1, g], pose(hit > 0 ? POSE.handsHead() : { ...walkPose(lt * 3.2, 1, 1), b: TG(-50, -150), f: TG(50, -150) }, { ex: 'shock', bags: 1, back: hit > 0 ? 0 : 1 }), { T, dir: 1, rot: hit > 0 ? -12 * Math.sin(lt * 20) * (1 - hit) : 0 })] },
    post: (lt) => { if (lt > .35) { pop(lt - .35, W * .5, H * .3, 'CRAAASH!!', { size: 120, col: '#ffd166', rot: -.05 }); if (lt < .5) fill('#fff', .6 * (1 - (lt - .35) / .15)) } } }],
  // silencio total: so a ultima lata rolando
  [3.8, { p: 'mkv_aisle', cam: (lt) => camOn('mkv_aisle', PILE85[0], PILE85[1], .6, 1.6),
    actors: (lt, T) => [canPile('mkv_aisle', PILE85, 1, 0, 10), A('gustavo', [PILE85[0] - .1, PILE85[1] + .25], pose(POSE.sitWall(), { ex: 'shock', bags: 1, tilt: 10 }), { T, dir: 1, noGest: 1, autoTalk: 0 })],
    post: (lt) => { X.save(); X.translate(W * .5 + lt * 260, H * .82); X.rotate(lt * 6); X.scale(2.2, 2.2); drawProp2(X, 'can', 1, 1); X.restore(); if (lt > .4) pop(lt - .4, W * .5, H * .22, '...', { size: 80, col: '#fff' }) } }],
  // la fora: dezenas de infectados viram a cabeca ao mesmo tempo
  [4.6, { p: 'mkv_exfront', cam: (lt) => camOn('mkv_exfront', 0, -3.6, 1.4, 1.1 + lt * .05), handheld: .4,
    actors: (lt, T) => zTurn('mkv_exfront', CLK, ZEX85, clamp(lt / 1.6)),
    post: (lt) => { if (lt > .25) for (let i = 0; i < 4; i++) pop(lt - .25 - i * .05, W * (.22 + i * .19), H * (.3 + (i % 2) * .06), '!', { size: 60, col: '#ff5a4a' }) } }]];
// ---------- falas 141 a 143: os infectados batendo nas vitrines ----------
const IT141 = PRr(.2, .6), GU141 = PRr(-.35, .75), BOB141 = PRr(.75, .5);
const zWin = (T, n = 4) => { const L = []; for (let i = 0; i < n; i++) { const x = -5.8 + i * .85, ph = i * 1.7, bang = Math.sin(T * 9 + ph) > 0;
  L.push(A(['zombie', 'zombie2', 'zombie3'][i % 3], [x, -.38 - (i % 2) * .25], pose({ b: TG(60, bang ? -160 : -140), f: TG(80, bang ? -150 : -130), lean: 8 }, { ex: 'zombie' }), { T, dir: 1, autoTalk: 0, noBlink: 1 })) } return L };
const winHands = (T) => { for (const [x, z, a] of [[-5.9, 1.3, .5], [-4.9, 1.85, .25], [-4.1, 1.15, .7], [-3.2, 1.6, .35]]) { const p = proj('mkv_caixa', x, .2, z); zHands(p[0], p[1], 1.0, T + x, a + Math.PI * .25, 2) } };
const bangs = (lt, k = 1) => { const ph = (lt * 2.6) % 1; if (ph < .3) pop(ph, W * (.12 + ((lt * 2.6 | 0) % 3) * .08), H * .2, 'BAM!', { size: 48 * k, col: '#fff', rot: -.1 }) };
const fight141 = (lt, T, o = {}) => [...zWin(CLK), CHAIR('mkv_caixa', PR.ch, { off: [-.12, -.12] }),
  IN(A('itham', IT141, pose(o.it || POSE.explain(lt), { ex: o.itEx || 'angry', bags: 1, beard: BEARD85, turn: o.itTurn ?? -.3, ...(o.itq || {}) }), { T, dir: -1 })),
  IN(A('gustavo', GU141, pose(o.gu || POSE.hug(), { ex: o.guEx || 'love', bags: 1, turn: .4, ...(o.guq || {}) }), { T, dir: 1 })),
  IN(DOG_('mkv_caixa', BOB141, { ex: 'growl', sit: 1, bark: Math.sin(lt * 13) > 0 ? 1 : 0, look: [-1, -.3] }, { dir: -1 }))];
const MID141 = [(IT141[0] + GU141[0]) / 2, (IT141[1] + GU141[1]) / 2];
S(LT(141) - .12, { p: 'mkv_caixa', occIn: [CKB], cam: dolly(() => camOn('mkv_caixa', MID141[0] - .5, MID141[1] - .5, 1.2, 1.2), () => camOn('mkv_caixa', MID141[0], MID141[1], 1.1, 1.45)), shake: (lt) => .2 + .2 * Math.max(0, Math.sin(lt * 16)),
  actors: (lt, T) => fight141(lt, T, { it: { b: TG(-60, -60), f: TG(90, -40) } }), under: () => ropesFloor('mkv_caixa', PRr(0, .1)), over: (lt) => winHands(CLK), post: (lt) => bangs(lt) });
S(LT(142) - .12, { p: 'mkv_caixa', occIn: [CKB], dof: 1, lit: 'love', cam: (lt) => camOn('mkv_caixa', GU141[0], GU141[1], 1.4, 2.0 + lt * .07, 20, -10), shake: () => .15,
  actors: (lt, T) => fight141(lt, T, { itEx: 'deadpan', itTurn: .2, it: POSE.idle(), guEx: lt < .7 ? 'scared' : 'love', guq: { tilt: -10 } }), over: (lt) => winHands(CLK),
  post: (lt) => { bangs(lt, .8); heartsFX(lt, W * .55, H * .35, .7, { n: 8, r: 220 }) } });
S(LT(143) - .1, { p: 'mkv_caixa', occIn: [CKB], cam: (lt) => camOn('mkv_caixa', IT141[0], IT141[1], 1.45, 2.2 - .7 * eio(clamp(lt / 1.2)), -20, -20), shake: () => .5,
  actors: (lt, T) => fight141(lt, T, { it: POSE.handsHead(), itEx: 'angry', itTurn: 0, itq: { look: [0, -1], tilt: -8 }, guEx: 'love' }), over: (lt) => winHands(CLK),
  post: (lt) => { bangs(lt, 1.1); speedLines(lt, .5) } });
// ---------- pausa: correm para o deposito e empurram a estante contra a porta; a porta aguenta ----------
const RK0 = 7.2, RK1 = 9.0, RKY = 20.6;
const rack2At = (k, j = 0) => { const a = proj('mkv_dpdoor', RK0, RKY, 0), b = proj('mkv_dpdoor', RK1, RKY, 0); return SPR('mkv_dpdoor', 'rack2', [lerp(RK0, RK1, k), RKY], (a[0] - b[0]) * (1 - k) + j, (a[1] - b[1]) * (1 - k)) };
const bangJ = (lt, a = 1) => { const ph = (lt * 3.1) % 1; return ph < .2 ? Math.sin(ph * 90) * 7 * (1 - ph / .2) * a : 0 };
const doorBang = (lt, a = 1) => { const p = proj('mkv_dpdoor', RK1, 20.2, 2.05), ph = (lt * 3.1) % 1; if (ph < .25 && a > 0) pop(ph, p[0] + 160 * Math.sin(lt * 5), p[1], 'BAM!', { size: 72 * a, col: '#fff', rot: .08 }) };
const SITW = [10.55, 20.6];
GSH.g_barricada85 = [
  [0, { p: 'mkv_aisle', cam: (lt) => camOn('mkv_aisle', 0, 8.2, 1.0, 1.3), shake: () => .15,
    actors: (lt, T) => { const y = lerp(5.4, 10.5, clamp(lt / 1.4));
      return [A('itham', [.5, y], pose(walkPose(lt * 3.2, 1, 1), { ex: 'angry', bags: 1, beard: BEARD85, back: 1 }), { T, dir: 1 }),
        A('gustavo', [-.5, y - .5], pose({ ...walkPose(lt * 3.2 + .5, 1, 1), f: TG(80, -60) }, { ex: 'scared', bags: 1, back: 1 }), { T, dir: 1 }),
        DOG_('mkv_aisle', [0, y + .4], { ex: 'growl', run: 1, ph: lt * 3 }, { dir: 1 })] },
    post: (lt) => bangs(lt, .9) }],
  [1.4, { p: 'mkv_dpdoor', cam: (lt) => camOn('mkv_dpdoor', 8.6, 20.9, 1.1, 1.35), shake: (lt) => .15 + (Math.sin(lt * 19) > .6 ? .25 : 0),
    actors: (lt, T) => { const k = eio(clamp((lt - .3) / 1.9)), rx = lerp(RK0, RK1, k) - 1.15;
      return [rack2At(k, bangJ(lt)), A('itham', [rx, 20.85], pose({ ...POSE.push(), lb: [-25 - 6 * Math.sin(lt * 9), 0], lf: [25 + 6 * Math.sin(lt * 9), 0] }, { ex: 'determined', bags: 1, beard: BEARD85, turn: .3 }), { T, dir: -1, noGest: 1 }),
        A('gustavo', [rx - .1, 21.25], pose({ ...POSE.push(), lb: [-25 + 6 * Math.sin(lt * 9), 0], lf: [25 - 6 * Math.sin(lt * 9), 0] }, { ex: 'worried', bags: 1, turn: .3 }), { T, dir: -1, noGest: 1 }),
        DOG_('mkv_dpdoor', [9.9, 21.4], { ex: 'growl', sit: 0, bark: Math.sin(lt * 14) > 0 ? 1 : 0, look: [-1, -.4] }, { dir: -1 })] },
    post: (lt) => doorBang(lt) }],
  [4.2, { p: 'mkv_dpdoor', fout: .3, cam: (lt) => camOn('mkv_dpdoor', 9.7, 20.8, .8, 1.35 + lt * .06),
    actors: (lt, T) => { const sl = eio(clamp(lt / .9)), a = clamp(1 - lt / 1.2);
      return [rack2At(1, bangJ(lt, clamp(1 - lt / 1.0))), A('itham', SITW, pose(sl < 1 ? { ...POSE.panting(), lean: 30 * (1 - sl) } : POSE.sitWall(), { ex: 'tired', bags: 1, beard: BEARD85, turn: .1 }), { T, dir: 1, noGest: 1, autoTalk: 0, z: 0 }),
        lt > 1.0 ? DOG_('mkv_dpdoor', [SITW[0] + .12, SITW[1] + .2], { ex: 'happy', lie: 1, wag: .8, look: [-.4, -.2] }, { dir: -1, z: .12 }) : DOG_('mkv_dpdoor', [10.2, 21.4], { ex: 'alert', sit: 1, look: [1, -.3] }, { dir: 1 }),
        A('gustavo', [SITW[0] + .62, SITW[1] + .05], pose(POSE.sitWall(), { ex: lt > 1.6 ? 'love' : 'tired', bags: 1, tilt: lt > 1.6 ? -14 : 0 }), { T, dir: -1, noGest: 1, autoTalk: 0 })] },
    post: (lt) => { doorBang(lt, clamp(1 - lt / 1.0)); if (lt > 1.1) pop(lt - 1.1, W * .4, H * .25, 'ufa...', { size: 50, col: '#fff' }) } }]];
