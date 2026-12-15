// ===================== DIA 95: OS ULTIMOS DIAS (falas 144 a 152) =====================
// Loja destruida (mkv_wide), deposito (mkv_dpwide, mkv_dpbench), porta do banheiro (mkv_back) e a lousa (mkv_lousa2).
// ---------- latas espalhadas pelo chao (a pilha que o Gustavo derrubou) ----------
const MESS95 = [[-.6, 6.2], [1.8, 9.4], [-3.4, 11.2], [4.6, 7.4], [.4, 13.0], [-6.2, 8.6]];
const mess95 = (n) => MESS95.map((p, i) => canPile(n, p, 1, 0, 5 + (i % 3)));
// ---------- fala 144 (narrador): o caos, a ultima lata de pessego, a bolacha por baixo da porta ----------
// a: carimbo do DIA 95 sobre a loja destruida
S(LT(144) - .15, { p: 'mkv_wide', cam: dolly([1200, 650, 1.06], [1180, 660, 1.14]), handheld: .3, actors: () => mess95('mkv_wide'),
  post: (lt) => dayStamp(lt, 2.6, 95, 'OS ÚLTIMOS DIAS') });
// b: cada um num canto do deposito; Itham empurra a ultima lata pelo chao, ela passa pelo Bob e chega no Gustavo
const C95 = { it: [11.9, 25.95], gu: [7.75, 26.05], bob: [9.8, 25.6] };
const slide95 = (lt) => clamp((lt - 1.0) / .9);
S(wtt('comida', 577.1) - .25, { p: 'mkv_dpwide', cam: dolly(() => camOn('mkv_dpwide', 9.85, 25.9, .8, 1.25), () => camOn('mkv_dpwide', 9.85, 25.9, .8, 1.32)),
  actors: (lt, T) => { const k = slide95(lt), got = k >= 1;
    return [A('itham', C95.it, pose({ ...POSE.sitWall(), f: k > 0 ? TG(70, -10) : TG(40, -60), hold: k > 0 ? null : 'peach' }, { ex: 'deadpan', turn: -.3, bags: 1, beard: 1 }), { T, dir: -1, noGest: 1, cast: 0 }),
      A('gustavo', C95.gu, pose({ ...POSE.sitWall(), f: got ? TG(40, -60) : TG(50, -20), hold: got ? 'peach' : null }, { ex: got ? 'love' : 'sad', turn: .3, bags: 1, tilt: got ? 8 : 0 }), { T, dir: 1, noGest: 1, cast: 0 }),
      DOG_('mkv_dpwide', C95.bob, { ex: 'happy', sit: 1, look: [lerp(1, -1, k), -.2], wag: .5 }, { dir: k > .5 ? -1 : 1 })] },
  over: (lt) => { const k = slide95(lt); if (k > 0 && k < 1) { const x = lerp(C95.it[0] - .4, C95.gu[0] + .4, k), p = proj('mkv_dpwide', x, 25.75, 0), s = pxm('mkv_dpwide', x, 25.75) / 170 * 1.6; X.save(); X.translate(p[0], p[1]); X.scale(s, s); drawProp2(X, 'peach', 1, 1); X.restore() } },
  post: (lt) => { if (slide95(lt) >= 1) heartsFX(lt - 1.9, W * .25, H * .45, .6, { n: 6, r: 160 }) } });
// c: Gustavo passa uma bolacha por baixo da porta do banheiro; uma mao la de dentro pega
const CK95 = [-8.75, 19.5];
S(wtt('sabia', 580.0) - .1, { p: 'mkv_back', cam: (lt) => camOn('mkv_back', -8.8, 19.5, .65, 1.6 + lt * .05), under: (lt) => { doorFx('mkv_back', 0, lt, 0); broomBar('mkv_back') },
  actors: (lt, T) => [A('gustavo', [-8.35, 19.2], pose({ ...POSE.kneel(), f: TG(70 - 20 * clamp(lt / .6), 10), hold: lt < .6 ? 'cookie' : null }, { ex: 'happy', turn: .5, bags: 1 }), { T, dir: -1, noGest: 1 })],
  over: (lt) => { const k = clamp((lt - .5) / .5), grab = clamp((lt - 1.15) / .3), gone = lt > 1.6;
    if (gone) return; const x = lerp(-8.6, -9.0, k), y = lerp(19.55, 19.82, k) + grab * .1, p = proj('mkv_back', x, y, 0), s = pxm('mkv_back', x, y) / 170 * 1.8;
    X.save(); X.translate(p[0], p[1]); X.scale(s, s); drawProp2(X, 'cookie', 1, 1); X.restore();
    if (lt > 1.0) { const h = proj('mkv_back', -9.0, 19.86, .03), e = clamp((lt - 1.0) / .2) - grab * .8; X.save(); X.translate(h[0], h[1]); X.scale(s * .7, s * .7); X.fillStyle = '#f2d2b6'; outl(4);
      X.beginPath(); X.ellipse(0, -6 + 26 * (1 - e), 22, 12, 0, 0, 7); X.fill(); X.stroke(); for (let f = 0; f < 4; f++) { X.beginPath(); X.ellipse(-15 + f * 10, 4 + 26 * (1 - e), 4, 7, 0, 0, 7); X.fill(); X.stroke() } X.restore() } },
  post: (lt) => { if (lt > 1.3) pop(lt - 1.3, W * .6, H * .3, 'nhac!', { size: 50, col: '#fff', rot: .08 }) } });
// d: Itham de canto, sem saber se sobrevive aos zumbis ou ao Gustavo
S(wtt('ou', 582.1) - .1, { p: 'mkv_dpwide', dof: 1, cam: dolly(() => camOn('mkv_dpwide', C95.it[0], C95.it[1], .95, 2.2, -40, -10), () => camOn('mkv_dpwide', C95.it[0], C95.it[1], .95, 2.4, -40, -10)),
  actors: (lt, T) => [A('itham', C95.it, pose(POSE.sitWall(), { ex: 'deadpan', turn: .1, bags: 1, beard: 1, look: [0, 0] }), { T, dir: -1, noGest: 1, cast: 0, autoTalk: 0 })],
  post: (lt) => sweatDrop(W * .6, H * .32, 1.4, lt) });
// ---------- falas 145 a 149 na lousa: "So faltam cinco dias..." ----------
const L95 = { it: [-11.05, 4.35], gu: [-11.0, 5.55] };
const LS95f = lousaUnder({ latas: 1, tally: 95, tent: 3 }, 'mkv_lousa2');
const it95 = (T, ex, o = {}) => A('itham', L95.it, pose(o.p || POSE.idle(), { ex, turn: o.turn ?? .4, bags: 1, beard: 1, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const gu95 = (T, ex, o = {}) => A('gustavo', L95.gu, pose(o.p || POSE.idle(), { ex, turn: o.turn ?? .3, bags: 1, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const ML95 = [(L95.it[0] + L95.gu[0]) / 2, (L95.it[1] + L95.gu[1]) / 2];
S(LT(145) - .12, { p: 'mkv_lousa2', cam: dolly(() => camOn('mkv_lousa2', -11.2, 4.9, 1.45, 1.35), () => camOn('mkv_lousa2', -11.2, 4.9, 1.45, 1.45)), under: LS95f,
  actors: (lt, T) => [it95(T, 'tired', { p: lt < 1.2 ? { b: [-12, -6], f: TG(110, -120 + 8 * Math.sin(lt * 18)) } : POSE.idle(), turn: lt < 1.2 ? .7 : .2 }), gu95(T, 'love')] });
S(LT(146) - .12, { p: 'mkv_lousa2', dof: 1, lit: 'love', cam: dolly(() => camOn('mkv_lousa2', L95.gu[0], L95.gu[1], 1.45, 1.9, 0, -10), () => camOn('mkv_lousa2', L95.gu[0], L95.gu[1], 1.45, 2.05, 0, -10)), under: LS95f,
  actors: (lt, T) => [it95(T, 'deadpan'), gu95(T, 'swoon', { p: POSE.handsFace(), q: { tilt: 6 * Math.sin(lt * 2) } })], post: (lt) => heartsFX(lt, W * .5, H * .38, .8, { n: 9, r: 240 }) });
S(LT(147) - .12, { p: 'mkv_lousa2', dof: 1, cam: dolly(() => camOn('mkv_lousa2', L95.it[0], L95.it[1], 1.45, 1.9, 0, -10), () => camOn('mkv_lousa2', L95.it[0], L95.it[1], 1.45, 2.05, 0, -10)), under: LS95f,
  actors: (lt, T) => [it95(T, 'angry', { p: POSE.explain(lt), turn: .5 }), gu95(T, 'love')] });
S(LT(148) - .12, { p: 'mkv_lousa2', cam: (lt) => camOn('mkv_lousa2', ML95[0], ML95[1], 1.45, 1.5 + lt * .04), under: LS95f,
  actors: (lt, T) => { const fl = clamp(lt / .5); return [it95(T, 'annoyed'), gu95(T, 'smug', { p: lt < .9 ? { b: [-12, -6], f: TG(30, -170 + 30 * Math.sin(fl * Math.PI)) } : POSE.idle(), q: { tilt: -12 * Math.sin(fl * Math.PI) } })] },
  post: (lt) => { if (lt > .2 && lt < 1.2) { sparkle(W * .6, H * .2, 40, 1 - (lt - .2)); sparkle(W * .66, H * .3, 26, 1 - (lt - .2)) } } });
S(LT(149) - .12, { p: 'mkv_lousa2', cam: (lt) => camOn('mkv_lousa2', L95.it[0], L95.it[1], 1.4, 1.75 + .15 * backOut(clamp(lt / .25)), 20, -10), shake: (lt) => lt < .5 ? .2 : 0, under: LS95f,
  actors: (lt, T) => [it95(T, 'angry', { p: { b: [-12, -6], f: TG(110, -40) } }), gu95(T, 'shock')] });
// ---------- pausa: uma barata passa, para, olha para o Gustavo e foge correndo ----------
const roach = (x, y, n, face, t, look = 0) => { const p = proj(n, x, y, 0), s = pxm(n, x, y) / 170 * 1.25; X.save(); X.translate(p[0], p[1]); X.scale(s * face, s); outl(3.5);
  X.strokeStyle = INK; X.lineWidth = 3; for (let i = 0; i < 3; i++) for (const sd of [-1, 1]) { const w = Math.sin(t * 30 + i * 2 + (sd > 0 ? 1.5 : 0)) * 4; X.beginPath(); X.moveTo(-8 + i * 8, -6); X.lineTo(-12 + i * 9 + w, sd > 0 ? 2 : -2); X.stroke() }
  X.fillStyle = '#6b3a1e'; X.beginPath(); X.ellipse(0, -10, 18, 9, 0, 0, 7); X.fill(); X.stroke(); X.fillStyle = '#8a4f2a'; X.beginPath(); X.ellipse(16, -12, 7, 6, 0, 0, 7); X.fill(); X.stroke();
  X.lineWidth = 2.5; X.beginPath(); X.moveTo(20, -16); X.quadraticCurveTo(32, -30 - look * 8, 40, -26 - look * 6); X.moveTo(18, -17); X.quadraticCurveTo(26, -34 - look * 8, 34, -32 - look * 6); X.stroke();
  X.fillStyle = '#fff'; X.beginPath(); X.arc(18, -15 - look * 2, 3.6, 0, 7); X.fill(); X.stroke(); X.fillStyle = INK; X.beginPath(); X.arc(18.6, -15.6 - look * 3, 1.6, 0, 7); X.fill(); X.restore() };
GSH.g_barata = [[0, { p: 'mkv_lousa2', dof: 1, cam: (lt) => camOn('mkv_lousa2', -10.75, 5.1, .8, 1.45), under: LS95f,
  actors: (lt, T) => [it95(T, 'deadpan'), gu95(T, lt < 1.0 ? 'pout' : lt < 1.5 ? 'shock' : 'pout', { turn: .6, q: { look: [.6, 1] } })],
  over: (lt) => { const run = clamp((lt - 1.2) / .7), x = lt < .7 ? lerp(-9.9, -10.55, lt / .7) : lerp(-10.55, -9.0, run * run), stop = lt > .7 && lt < 1.2;
    roach(x, 5.15, 'mkv_lousa2', lt < .7 ? -1 : 1, stop ? 0 : lt, stop ? 1 : 0) },
  post: (lt) => { if (lt > .8 && lt < 1.3) pop(lt - .8, W * .5, H * .55, '...', { size: 46, col: '#fff' }); if (lt > 1.2) { pop(lt - 1.2, W * .7, H * .62, 'ECA!', { size: 52, col: '#fff', rot: .1 }); speedLines(lt, .3) } } }]];
// ---------- fala 150 (radio): "Atencao! As equipes de resgate estao se aproximando..." ----------
const BR95 = { it: [11.65, 25.1], gu: [11.15, 25.9] };
S(LT(150) - .12, { p: 'mkv_dpbench', cam: dolly(() => camOn('mkv_dpbench', 12.42, 25.35, 1.12, 1.6), () => camOn('mkv_dpbench', 12.42, 25.35, 1.12, 2.1)), shake: (lt) => lt < .4 ? .15 : 0,
  over: (lt) => { benchRadio(lt, 1); if (lt < .5) { X.save(); X.globalAlpha = .4 * (1 - lt / .5); X.fillStyle = '#fff'; for (let i = 0; i < 40; i++) X.fillRect(hsh(i + lt * 9) * W, hsh(i * 3 + lt * 7) * H, 4, 2); X.restore() } },
  post: (lt) => pop(lt - .05, W * .6, H * .24, 'CHHHH...', { size: 50, col: '#fff', rot: -.05, d: .9 }) });
S(wtt('Sobreviventes', 603.92) - .2, { p: 'mkv_dpbench', cam: dolly(() => camOn('mkv_dpbench', 11.9, 25.4, 1.2, 1.25), () => camOn('mkv_dpbench', 11.9, 25.4, 1.2, 1.38)),
  actors: (lt, T) => [A('itham', BR95.it, pose({ b: [-12, -6], f: TG(60, -110) }, { ex: lt > 2.5 ? 'happy' : 'shock', turn: .6, bags: 1, beard: 1, look: [1, .2] }), { T, dir: 1, autoTalk: 0 }),
    A('gustavo', BR95.gu, pose(POSE.handsFace(), { ex: lt > 2.5 ? 'sad' : 'shock', turn: .5, bags: 1, look: [1, .2] }), { T, dir: 1, autoTalk: 0 })],
  over: (lt) => benchRadio(lt, 1) });
// ---------- falas 151 e 152: Itham pula; Gustavo senta no chao devagar ----------
const D95 = { it: [11.35, 25.0], gu: [10.25, 24.6], bob: [10.85, 25.35] };
S(LT(151) - .12, { p: 'mkv_dpwide', cam: dolly(() => camOn('mkv_dpwide', 10.9, 24.9, 1.1, 1.45), () => camOn('mkv_dpwide', 10.9, 24.9, 1.1, 1.55)), shake: () => .12,
  actors: (lt, T) => [A('itham', D95.it, pose({ b: TG(-60, -170), f: TG(60, -170) }, { ex: 'happy', bags: 1, beard: 1, air: Math.abs(Math.sin(lt * 6.5)) * 70 }), { T, dir: -1 }),
    A('gustavo', D95.gu, pose(POSE.idle(), { ex: 'shock', bags: 1, turn: .4 }), { T, dir: 1 }),
    DOG_('mkv_dpwide', D95.bob, { ex: 'happy', jump: Math.abs(Math.sin(lt * 6.5 + 1)) * .6, wag: 1, bark: Math.sin(lt * 12) > 0 ? 1 : 0 }, { dir: -1 })],
  post: (lt) => petalsFX(lt, .7, 18) });
S(LT(152) - .12, { p: 'mkv_dpwide', dof: 1, cam: dolly(() => camOn('mkv_dpwide', D95.gu[0], D95.gu[1], .9, 1.9, 0, -10), () => camOn('mkv_dpwide', D95.gu[0], D95.gu[1], .75, 2.1, 0, -10)),
  actors: (lt, T) => { const s = eio(clamp(lt / 1.6)); return [A('gustavo', D95.gu, pose(s < .5 ? { ...POSE.idle(), lean: 10 * s } : POSE.sitWall(), { ex: 'empty', bags: 1, turn: .1, look: [0, .3] }), { T, dir: 1, noGest: 1, cast: 0 })] },
  post: (lt) => { fill('#20243a', .25 * clamp(lt / 1.2)); const u = (lt * .9) % 1; if (lt > .8) { X.save(); X.globalAlpha = 1 - u; X.fillStyle = '#9ad7ff'; X.beginPath(); X.ellipse(W * .56, H * .4 + u * 120, 9, 14, 0, 0, 7); X.fill(); X.restore() } } });
// ---------- pausa: Bob corre em circulos; amanhece o DIA 100 ----------
const sirenFX = (lt, a = 1) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'screen'; const ph = (lt * 2.2) % 1, blue = ph < .5, k = a * (.5 + .5 * Math.sin(ph * Math.PI * 2 * 2) ** 2);
  for (const [x, c] of [[0, blue ? '60,120,255' : '255,60,60'], [W, blue ? '255,60,60' : '60,120,255']]) { const g = X.createRadialGradient(x, H * .35, 0, x, H * .35, W * .55); g.addColorStop(0, `rgba(${c},${.38 * k})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(0, 0, W, H) }
  X.restore() };
GSH.g_bobcirc = [
  [0, { p: 'mkv_dpwide', cam: (lt) => camOn('mkv_dpwide', 10.6, 25.0, .9, 1.4),
    actors: (lt, T) => { const an = lt * 6.2, c = [10.85, 25.1], bp = [c[0] + Math.cos(an) * .55, c[1] + Math.sin(an) * .3];
      return [A('itham', D95.it, pose({ b: TG(-60, -170 + 20 * Math.sin(lt * 9)), f: TG(60, -170 - 20 * Math.sin(lt * 9)) }, { ex: 'happy', bags: 1, beard: 1, air: Math.abs(Math.sin(lt * 5)) * 30 }), { T, dir: -1 }),
        A('gustavo', D95.gu, pose(POSE.sitWall(), { ex: 'empty', bags: 1, turn: .1 }), { T, dir: 1, noGest: 1, cast: 0, autoTalk: 0 }),
        DOG_('mkv_dpwide', bp, { ex: 'happy', run: 1, ph: lt * 3, wag: 1 }, { dir: -Math.sin(an) > 0 ? 1 : -1 })] } }],
  [1.6, { p: 'mkv_wide', cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, actors: () => mess95('mkv_wide'),
    post: (lt) => { fill('#ffc89a', .12); sirenFX(lt, .8); dayStamp(lt, 1.9, 100, 'O FIM DO DESAFIO') } }]];
