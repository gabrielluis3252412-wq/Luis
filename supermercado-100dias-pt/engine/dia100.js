// ===================== DIA 100: O FIM DO DESAFIO (falas 153 a 166) E O FINAL =====================
// Porta do deposito (mkv_dpdoor): Gustavo trancou a porta; o pedido com o anel de lacre e a torrada. Portas da frente
// (mkv_door): o arrombamento. Deposito (mkv_dpwide): os agentes. Banheiro (mkv_back): Seu Ze. Fora (mkr_*): o resgate.
// ---------- porta do deposito: Gustavo na frente, Itham de mochila com o Bob ----------
const DD = { gu: [9.0, 21.0], it: [10.25, 22.3], bob: [10.8, 22.15] };
const dawnFX = (lt, a = 1) => { fill('#ffd9b0', .08 * a); sirenFX(lt, .55 * a) };
const it100 = (T, ex, o = {}) => A('itham', o.at || DD.it, pose(o.p || POSE.idle(), { ex, turn: o.turn ?? .4, bags: 1, beard: 1, pack: 1, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const gu100 = (T, ex, o = {}) => A('gustavo', o.at || DD.gu, pose(o.p || POSE.idle(), { ex, turn: o.turn ?? -.4, bags: 1, ...(o.q || {}) }), { T, dir: o.dir ?? -1, ...(o.A || {}) });
const bob100 = (n, at, o = {}) => DOG_(n, at, { ex: o.ex || 'alert', sit: o.sit ?? 1, wag: o.wag ?? .4, bark: o.bark || 0, look: o.look || [1, -.2], jump: o.jump || 0 }, { dir: o.dir ?? 1 });
const MDD = [(DD.it[0] + DD.gu[0]) / 2, (DD.it[1] + DD.gu[1]) / 2];
const novela = (lt) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); const g = X.createRadialGradient(W / 2, H * .4, H * .2, W / 2, H * .45, H * .95); g.addColorStop(0, 'rgba(255,230,240,.0)'); g.addColorStop(1, 'rgba(255,120,170,.42)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  for (let i = 0; i < 5; i++) sparkle(W * (.2 + .15 * i), H * (.2 + .1 * Math.sin(i * 2 + lt)), 22, .5 + .5 * Math.sin(lt * 4 + i)); X.restore() };
S(LT(153) - .15, { p: 'mkv_dpdoor', cam: dolly(() => camOn('mkv_dpdoor', MDD[0], MDD[1], 1.1, 1.3), () => camOn('mkv_dpdoor', MDD[0], MDD[1], 1.1, 1.42)), shake: () => .1,
  actors: (lt, T) => [it100(T, 'angry', { p: POSE.explain(lt * 1.5), q: { look: [1, 0] } }), gu100(T, 'deadpan', { p: POSE.armsOut() }), bob100('mkv_dpdoor', DD.bob, { ex: 'growl', bark: Math.sin(lt * 12) > 0 ? 1 : 0 })],
  post: (lt) => dawnFX(lt) });
S(LT(154) - .12, { p: 'mkv_dpdoor', dof: 1, lit: 'love', cam: dolly(() => camOn('mkv_dpdoor', DD.gu[0], DD.gu[1], 1.45, 1.9, 0, -10), () => camOn('mkv_dpdoor', DD.gu[0], DD.gu[1], 1.45, 2.15, 0, -10)),
  actors: (lt, T) => [it100(T, 'annoyed'), gu100(T, 'sad', { p: { b: [-12, -6], f: TG(10, -100) }, turn: -.2, q: { tilt: 6 } })], post: (lt) => { novela(lt); dawnFX(lt, .5) } });
S(LT(155) - .1, { p: 'mkv_dpdoor', dof: 1, cam: (lt) => camOn('mkv_dpdoor', DD.it[0], DD.it[1], 1.45, 1.9 + .2 * backOut(clamp(lt / .2)), 0, -10), shake: (lt) => lt < .6 ? .3 : 0,
  actors: (lt, T) => [it100(T, 'angry', { p: { b: TG(-60, -60), f: TG(90, -40) } }), gu100(T, 'sad')], post: (lt) => dawnFX(lt) });
// o pedido: de joelhos, o anel de lacre de latinha
const ringSpark = (lt) => { const g = PL['mkv_dpdoor'] && proj('mkv_dpdoor', DD.gu[0] - .45, DD.gu[1] + .25, .62); if (!g) return; sparkle(g[0], g[1], 30, .6 + .4 * Math.sin(lt * 8)) };
S(LT(156) - .12, { p: 'mkv_dpdoor', lit: 'love', cam: dolly(() => camOn('mkv_dpdoor', MDD[0], MDD[1], .9, 1.5), () => camOn('mkv_dpdoor', MDD[0], MDD[1], .9, 1.7)),
  actors: (lt, T) => [it100(T, lt < 1.6 ? 'shock' : 'deadpan', { q: { look: [1, .5] } }), gu100(T, 'love', { p: { ...POSE.kneel(), f: TG(80, -50), hold: 'ring' }, dir: 1, turn: .4 }), bob100('mkv_dpdoor', DD.bob, { ex: 'suspicious' })],
  over: (lt) => ringSpark(lt), post: (lt) => { novela(lt); dawnFX(lt, .5) } });
S(LT(157) - .08, { p: 'mkv_dpdoor', cam: (lt) => camOn('mkv_dpdoor', DD.it[0], DD.it[1], 1.45, 2.3 + .25 * backOut(clamp(lt / .12)), 0, -10), shake: () => .5,
  actors: (lt, T) => [it100(T, 'angry', { p: { b: TG(-60, -40), f: TG(70, -150) } })], post: (lt) => { speedLines(lt, .6); dawnFX(lt) } });
S(LT(158) - .12, { p: 'mkv_dpdoor', dof: 1, lit: 'love', cam: dolly(() => camOn('mkv_dpdoor', DD.gu[0], DD.gu[1], .9, 1.8, 0, -20), () => camOn('mkv_dpdoor', DD.gu[0], DD.gu[1], .9, 2.0, 0, -20)),
  actors: (lt, T) => [gu100(T, lt < .8 ? 'sad' : 'love', { p: { ...POSE.kneel(), f: TG(lt < .5 ? 20 : 80, lt < .5 ? 0 : -60), hold: lt < .5 ? null : 'toast' }, dir: 1, turn: .4 })], post: (lt) => { novela(lt); dawnFX(lt, .5) } });
S(LT(159) - .1, { p: 'mkv_dpdoor', cam: (lt) => camOn('mkv_dpdoor', MDD[0], MDD[1], 1.0, 1.55 + .2 * backOut(clamp(lt / .2))), shake: () => .4,
  actors: (lt, T) => [it100(T, 'angry', { p: { b: TG(-60, -150), f: TG(60, -150) }, q: { air: Math.abs(Math.sin(lt * 7)) * 20 } }), gu100(T, 'cry', { p: { ...POSE.kneel(), f: TG(80, -60), hold: 'toast' }, dir: 1, turn: .4 }), bob100('mkv_dpdoor', DD.bob, { ex: 'growl', bark: 1 })],
  post: (lt) => dawnFX(lt) });
// ---------- pausa: a porta da frente e arrombada; os agentes entram com lanternas ----------
const beam = (n, at, z, dx, a = 1) => { const p = proj(n, at[0], at[1], z), s = pxm(n, at[0], at[1]); X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = a;
  const g = X.createLinearGradient(p[0], p[1], p[0] + dx * s * 2.6, p[1] + s * .6); g.addColorStop(0, 'rgba(255,250,220,.75)'); g.addColorStop(1, 'rgba(255,250,220,0)'); X.fillStyle = g;
  X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(p[0] + dx * s * 2.6, p[1] - s * .2); X.lineTo(p[0] + dx * s * 2.6, p[1] + s * 1.3); X.closePath(); X.fill(); X.restore() };
const agent = (ch, at, T, ex, o = {}) => A(ch, at, pose(o.p || { b: [-12, -6], f: TG(70, -80), hold: 'flashlightOn' }, { ex, mask: o.mask ?? 1, turn: o.turn ?? .2, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const planks = (lt) => { if (lt < 0 || lt > 1.4) return; for (let i = 0; i < 6; i++) { const a = -2.4 + i * .5 + hsh(i) * .3, v = 900 + hsh(i * 3) * 500, x = W * .32 + Math.cos(a) * v * lt, y = H * .45 + Math.sin(a) * v * lt * .5 + 900 * lt * lt;
  X.save(); X.translate(x, y); X.rotate(lt * (5 + i) * (i % 2 ? 1 : -1)); X.scale(1.4, 1.4); outl(4); drawProp2(X, 'plank', 1, 1); X.restore() } };
GSH.g_arromba = [[0, { p: 'mkv_door', cam: (lt) => camOn('mkv_door', -.2, .2, 1.4, lt < .9 ? 1.25 : 1.25 + .15 * backOut(clamp((lt - .9) / .15))), shake: (lt) => lt < .9 ? (Math.sin(lt * 22) > .3 ? .35 : .05) : lt < 1.5 ? .6 * (1 - (lt - .9) / .6) : .08,
  actors: (lt, T) => { if (lt < 1.0) return []; const k = clamp((lt - 1.0) / 1.8); return [IN(agent('agente', [lerp(-.6, .5, k), lerp(-.3, 2.0, k)], T, 'stern', { p: { ...walkPose(lt * 1.6, .7, 0), f: TG(70, -80), hold: 'flashlightOn' } })), IN(agent('agente2', [lerp(.2, 1.3, k), lerp(-.6, 1.5, k)], T, 'stern', { p: { ...walkPose(lt * 1.6 + .5, .7, 0), f: TG(70, -80), hold: 'flashlightOn' } }))] },
  over: (lt) => { if (lt > 1.0) { const k = clamp((lt - 1.0) / 1.8); beam('mkv_door', [lerp(-.6, .5, k), lerp(-.3, 2.0, k)], 1.15, -1, .8); beam('mkv_door', [lerp(.2, 1.3, k), lerp(-.6, 1.5, k)], 1.15, -1, .7) } },
  post: (lt) => { dawnFX(lt, 1.2); if (lt < .9) { const ph = (lt * 3) % 1; if (ph < .3) pop(ph, W * (.3 + .15 * ((lt * 3) | 0)), H * .3, 'BAM!', { size: 64, col: '#fff', rot: -.08 }) }
    if (lt > .9) { planks(lt - .9); pop(lt - .9, W * .5, H * .25, 'CRAAACK!', { size: 110, col: '#ffd166', rot: -.04 }); if (lt < 1.1) fill('#fff', .7 * (1 - (lt - .9) / .2)) } } }]];
// ---------- falas 160 a 163 no deposito: os agentes ----------
const AG = { ag: [9.55, 23.45], it: [10.55, 23.95], gu: [8.75, 24.3], bob: [11.05, 24.25], itg: [9.98, 23.2] };
const MAG = [(AG.ag[0] + AG.itg[0]) / 2, (AG.ag[1] + AG.itg[1]) / 2];
S(LT(160) - .12, { p: 'mkv_dpwide', cam: dolly(() => camOn('mkv_dpwide', 9.5, 23.9, 1.15, 1.3), () => camOn('mkv_dpwide', 9.5, 23.9, 1.15, 1.42)),
  actors: (lt, T) => { const k = eio(clamp(lt / 1.0)); return [agent('agente', [lerp(9.35, AG.ag[0], k), lerp(22.0, AG.ag[1], k)], T, 'stern', { mask: 0, dir: 1, turn: .1, p: k < 1 ? { ...walkPose(lt * 1.6, .6, 0), f: TG(70, -80), hold: 'flashlightOn' } : null }),
    it100(T, 'shock', { at: AG.it, dir: -1, turn: -.3 }), gu100(T, 'shock', { at: AG.gu, dir: 1, turn: .3 }), bob100('mkv_dpwide', AG.bob, { ex: 'alert', dir: -1, look: [-1, -.2] })] },
  post: (lt) => dawnFX(lt, .6) });
S(LT(161) - .12, { p: 'mkv_dpwide', cam: dolly(() => camOn('mkv_dpwide', MAG[0], MAG[1], 1.3, 1.7), () => camOn('mkv_dpwide', MAG[0], MAG[1], 1.3, 1.85)), shake: () => .15,
  actors: (lt, T) => [agent('agente', AG.ag, T, 'shock', { mask: 0, dir: 1, turn: .3, p: { b: [-12, -6], f: [-12, 6], hold: null }, q: { shake: .25 } }),
    it100(T, 'cry', { at: AG.itg, dir: -1, turn: -.4, p: { b: TG(70, -110), f: TG(80, -100), lean: 12 }, q: { shake: .4 } })], post: (lt) => dawnFX(lt, .5) });
S(LT(162) - .12, { p: 'mkv_dpwide', lit: 'love', cam: dolly(() => camOn('mkv_dpwide', AG.gu[0], AG.gu[1], .9, 1.7, 40, -10), () => camOn('mkv_dpwide', AG.gu[0], AG.gu[1], .9, 1.95, 40, -10)),
  actors: (lt, T) => [gu100(T, 'cry', { at: AG.gu, dir: 1, turn: .4, p: { ...POSE.kneel(), b: [-20, 10], f: [95, 4 + 6 * Math.sin(lt * 3)], lean: 18 }, q: { tilt: -8 } }), it100(T, 'annoyed', { at: AG.it, dir: -1, turn: -.3 })],
  post: (lt) => { novela(lt); const u = (lt * 1.6) % 1; X.save(); X.globalAlpha = 1 - u; X.fillStyle = '#9ad7ff'; for (const sx of [-1, 1]) { X.beginPath(); X.ellipse(W * .42 + sx * 60, H * .42 + u * 150, 10, 16, 0, 0, 7); X.fill() } X.restore() } });
S(LT(163) - .12, { p: 'mkv_dpwide', cam: (lt) => camOn('mkv_dpwide', 9.45, 23.8, 1.2, 1.45 + lt * .03),
  actors: (lt, T) => { const lk = lt < 1.3 ? 1 : lt < 2.6 ? -1 : 0; return [agent('agente', AG.ag, T, 'confused', { mask: 0, dir: 1, turn: .6 * lk, q: { look: [lk, 0] }, p: { b: [-12, -6], f: TG(10, -120) } }),
    it100(T, 'annoyed', { at: AG.it, dir: -1, turn: -.3 }), gu100(T, 'love', { at: AG.gu, dir: 1, turn: .3, p: POSE.kneel() }), bob100('mkv_dpwide', AG.bob, { ex: 'happy', dir: -1, wag: 1 })] },
  post: (lt) => { dawnFX(lt, .4); sweatDrop(W * .5, H * .25, 1.4, lt) } });
// ---------- pausa: Bob late na porta do banheiro; o agente abre: Seu Ze amarrado, cabelo em pe ----------
const ropesStand = (n, at) => { const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s, s);
  for (const [y, w] of [[-172, 50], [-150, 52], [-128, 50]]) { X.lineWidth = 8; X.strokeStyle = INK; X.beginPath(); X.ellipse(0, y, w, 8, 0, 0, Math.PI); X.stroke(); X.lineWidth = 4.5; X.strokeStyle = '#4fa3e0'; X.stroke() } X.restore() };
const ZE100 = [-9.0, 19.7], BZ = { bob: [-8.55, 19.25], ag: [-7.9, 19.2] };
GSH.g_bobze = [[0, { p: 'mkv_back', cam: (lt) => camOn('mkv_back', -8.6, 19.4, 1.0, 1.55), under: (lt) => { const k = eio(clamp((lt - 1.1) / .35)); doorFx('mkv_back', k, lt, 0); if (lt < 1.0) broomBar('mkv_back') },
  actors: (lt, T) => { const k = clamp((lt - 1.1) / .35); return [bob100('mkv_back', BZ.bob, { ex: k > 0 ? 'happy' : 'growl', bark: k > 0 ? 0 : Math.sin(lt * 13) > 0 ? 1 : 0, look: [-1, -.4], dir: -1, wag: k > 0 ? 1 : .2, jump: k > .5 ? Math.abs(Math.sin(lt * 7)) * .4 : 0 }),
    agent('agente2', BZ.ag, T, k > 0 ? 'shock' : 'stern', { mask: 0, dir: -1, turn: -.4, p: lt < 1.0 ? { b: [-12, -6], f: TG(80, -60) } : { b: [-12, -6], f: TG(60, -100) } }),
    k > 0 ? A('seuze', ZE100, pose({ b: [-6, 6], f: [6, 6] }, { ex: 'tired', messy: 1, bags: 1, turn: .1 }), { T, dir: 1, alpha: clamp(k * 3) }) : null] },
  over: (lt) => { if (lt > 1.15) ropesStand('mkv_back', ZE100) }, post: (lt) => { dawnFX(lt, .4); if (lt < 1.0) pop(lt, W * .4, H * .35, 'AU! AU!', { size: 54, col: '#fff' }) } }]];
S(LT(164) - .12, { p: 'mkv_back', dof: 1, cam: dolly(() => camOn('mkv_back', ZE100[0], ZE100[1], 1.45, 2.0, 0, -20), () => camOn('mkv_back', ZE100[0], ZE100[1], 1.45, 2.2, 0, -20)), under: (lt) => doorFx('mkv_back', 1, lt, 0),
  actors: (lt, T) => [A('seuze', ZE100, pose({ b: [-6, 6], f: [6, 6] }, { ex: 'tired', messy: 1, bags: 1, turn: .1, shake: lt > 1.8 ? .3 : 0 }), { T, dir: 1 })], over: (lt) => ropesStand('mkv_back', ZE100),
  post: (lt) => { dawnFX(lt, .3); X.save(); X.globalAlpha = .8; for (let i = 0; i < 3; i++) { const u = (lt * .8 + i / 3) % 1; X.fillStyle = 'rgba(120,140,90,' + (.5 * (1 - u)) + ')'; X.beginPath(); X.arc(W * (.4 + i * .1), H * (.5 - u * .3), 30 + 30 * u, 0, 7); X.fill() } X.restore() } });
// ---------- fala 165 (narrador): o resgate la fora ----------
const stretcher = (n, at) => ({ at, z: 0, _prop: 1, draw: () => { const a = proj(n, at[0] - .9, at[1], .82), b = proj(n, at[0] + .9, at[1], .82), s = pxm(n, at[0], at[1]) / 170;
  X.save(); outl(6); X.fillStyle = '#f3f3f0'; X.beginPath(); X.roundRect(Math.min(a[0], b[0]), a[1] - 12 * s, Math.abs(b[0] - a[0]), 22 * s, 6 * s); X.fill(); X.stroke(); X.lineWidth = 8 * s; X.strokeStyle = '#9aa1ab'; X.beginPath(); X.moveTo(Math.min(a[0], b[0]) - 30 * s, a[1] + 10 * s); X.lineTo(Math.max(a[0], b[0]) + 30 * s, a[1] + 10 * s); X.stroke(); X.restore() } });
const XR = { door: [-.4, -.6] };
S(LT(165) - .15, { p: 'mkr_exfront', cam: dolly(() => camOn('mkr_exfront', -2.2, -2.7, 1.2, 1.45), () => camOn('mkr_exfront', -2.8, -3.2, 1.2, 1.6)),
  actors: (lt, T) => { const k = clamp(lt / 3.2), ip = [lerp(-.9, -3.9, k), lerp(-1.4, -3.9, k)];
    return [A('itham', ip, pose({ ...walkPose(lt * 1.3, .6, 0), b: TG(20, -60), f: TG(30, -60) }, { ex: 'tired', bags: 1, beard: 1, blanket: 1, turn: .3 }), { T, dir: -1 }),
      DOG_('mkr_exfront', [ip[0] + .35, ip[1] - .3], { ex: 'happy', k: 1, ph: lt * 1.3, wag: 1 }, { dir: -1 }),
      agent('agente', [ip[0] + .8, ip[1] + .3], T, 'neutral', { mask: 0, dir: -1, p: { ...walkPose(lt * 1.3 + .5, .6, 0), b: TG(-40, -60), f: [-12, 6] } })] },
  post: (lt) => sirenFX(lt, .5) });
S(wtt('Gustavo', 657.1) - .15, { p: 'mkr_exfront', cam: dolly(() => camOn('mkr_exfront', 2.6, -3.0, 1.3, 1.45), () => camOn('mkr_exfront', 3.0, -3.3, 1.3, 1.55)),
  actors: (lt, T) => { const k = clamp(lt / 3.6), gp = [lerp(1.4, 3.4, k), lerp(-1.6, -3.5, k)], kiss = Math.sin(lt * 3) > .4;
    return [A('gustavo', gp, pose(kiss ? { ...walkPose(lt * 1.2, .5, 0), b: [-20, 20], f: TG(20, -150) } : { ...walkPose(lt * 1.2, .5, 0), b: [-20, 20], f: [-20, 20] }, { ex: kiss ? 'wink' : 'love', bags: 1, turn: -.6, look: [-1, 0] }), { T, dir: 1 }),
      agent('agente2', [gp[0] + .45, gp[1] + .35], T, 'stern', { mask: 0, dir: 1, p: { ...walkPose(lt * 1.2 + .5, .5, 0), b: TG(-60, -60), f: [-12, 6] } })] },
  post: (lt) => { sirenFX(lt, .5); heartsFX(lt, W * .42, H * .38, .7, { n: 8, r: 220 }) } });
S(wtt('E', 661.56) - .1, { p: 'mkr_exfront', cam: dolly(() => camOn('mkr_exfront', -.4, -1.6, 1.1, 1.4), () => camOn('mkr_exfront', -.4, -2.2, 1.1, 1.5)),
  actors: (lt, T) => { const k = clamp(lt / 3.2), y = lerp(-.7, -2.8, k), ph = lt * 1.4;
    return [agent('agente', [-1.45, y], T, 'neutral', { mask: 0, dir: 1, p: { ...walkPose(ph, .5, 0), b: TG(50, -70), f: TG(60, -70) } }), stretcher('mkr_exfront', [-.45, y]),
      A('seuze', [.25, y - .02], pose({ b: [-6, 6], f: TG(40, -150) }, { ex: 'relief', messy: 1, bags: 1, turn: 0, look: [0, -1] }), { T, dir: 1, rot: -86, rotY: 0, z: .92, noGest: 1, lockHead: 1, cast: 0 }),
      agent('agente2', [.55, y + .02], T, 'neutral', { mask: 0, dir: -1, p: { ...walkPose(ph + .5, .5, 0), b: TG(50, -70), f: TG(60, -70) } })] },
  post: (lt) => sirenFX(lt, .5) });
// dentro do caminhao: Itham enrolado no cobertor, o Bob no colo
const TRK = [-8.55, -6.65];   // atras da 2a janela (a camera ve de lado, entao o ponto fica a esquerda da janela)
const curtain = (c, k = 1) => ({ at: [-8.0, -7.06], z: 0, _prop: 1, draw: () => { if (c <= 0) return; const n = 'mkr_extruck', y = -7.1, hw = .65 * c;
  for (const [x0, x1] of [[-8.65, -8.65 + hw], [-7.35 - hw, -7.35]]) { const a = proj(n, x0, y, 2.32), b = proj(n, x1, y, 2.32), d = proj(n, x0, y, 1.53), e = proj(n, x1, y, 1.53);
    X.save(); outl(5); X.fillStyle = '#4f7bd9'; X.beginPath(); X.moveTo(a[0], a[1]); X.lineTo(b[0], b[1]); X.lineTo(e[0], e[1]); X.lineTo(d[0], d[1]); X.closePath(); X.fill(); X.stroke();
    X.strokeStyle = 'rgba(20,30,70,.45)'; X.lineWidth = 3; for (let i = 1; i < 5; i++) { const u = i / 5; X.beginPath(); X.moveTo(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); X.lineTo(lerp(d[0], e[0], u), lerp(d[1], e[1], u)); X.stroke() } X.restore() } } });
const itTruck = (T, ex, o = {}) => A('itham', TRK, pose(o.p || { b: TG(20, -60), f: TG(30, -60) }, CHAIR_SIT, { ex, bags: 1, beard: 1, blanket: 1, turn: o.turn ?? .3, ...(o.q || {}) }), { T, dir: o.dir ?? 1, z: .8, noGest: 1, cast: 0, ...(o.A || {}) });
const bobTruck = (o = {}) => DOG_('mkr_extruck', [TRK[0] + .45, TRK[1] - .2], { ex: o.ex || 'sleep', sit: 1, wag: o.wag ?? .2, bark: o.bark || 0, look: o.look || [.3, -.2] }, { z: 1.18, k: .8, dir: 1 });
S(wtt('Itham', 664.98) - .15, { p: 'mkr_extruck', cam: dolly(() => camOn('mkr_extruck', -8.0, -7.1, 1.9, 1.5), () => camOn('mkr_extruck', -8.0, -7.1, 1.9, 1.75)),
  actors: (lt, T) => [itTruck(T, 'tired', { q: { look: [.4, 0] } }), bobTruck()], post: (lt) => sirenFX(lt, .35) });
// a viatura: Gustavo no banco de tras, com luz de vilao, quando o narrador fala dos "monstros"
const VT = [6.8, -5.45];   // a camera ve a janela de tras (x 5.95..7.35) de frente
const guViat = (T, ex, o = {}) => A('gustavo', VT, pose(o.p || { b: [-20, 20], f: [-20, 20] }, CHAIR_SIT, { ex, bags: 1, turn: o.turn ?? -.3, ...(o.q || {}) }), { T, dir: o.dir ?? -1, z: .24, noGest: 1, cast: 0 });
S(wtt('monstros', 669.64) - .3, { p: 'mkr_exviat', lit: 'villain', cam: dolly(() => camOn('mkr_exviat', 6.65, -6.5, 1.25, 1.3), () => camOn('mkr_exviat', 6.65, -6.5, 1.25, 1.55)),
  actors: (lt, T) => [guViat(T, lt < 1.6 ? 'evil' : 'love', { q: { look: [-.3, 0] } })], post: (lt) => { villainFX(.8); sirenFX(lt, .4) } });
// ---------- pausa: Itham olha pela janela; Gustavo faz um coracao com as maos; Itham fecha a cortina ----------
GSH.g_cortina = [
  [0, { p: 'mkr_extruck', cam: (lt) => camOn('mkr_extruck', -8.0, -7.1, 1.95, 1.9), actors: (lt, T) => [itTruck(T, 'deadpan', { turn: .7, q: { look: [1, 0] } }), bobTruck(), curtain(0)], post: (lt) => sirenFX(lt, .3) }],
  [1.0, { p: 'mkr_exviat', lit: 'love', cam: (lt) => camOn('mkr_exviat', 6.65, -6.5, 1.25, 1.5 + lt * .1), actors: (lt, T) => [guViat(T, 'love', { p: { over: 'both', b: TG(-14, -130), f: TG(14, -130) }, turn: -.1 })],
    post: (lt) => { heartsFX(lt, W * .5, H * .3, .9, { n: 10, r: 260 }); sirenFX(lt, .3) } }],
  [1.9, { p: 'mkr_extruck', cam: (lt) => camOn('mkr_extruck', -8.0, -7.1, 1.95, 1.9), actors: (lt, T) => { const c = eio(clamp(lt / .6)); return [itTruck(T, 'annoyed', { turn: .5, p: { b: TG(20, -60), f: TG(100, -130) } }), bobTruck(), curtain(c)] },
    post: (lt) => sirenFX(lt, .3) }]];
// ---------- fala 166: Itham abre uma fresta da cortina e fala para a camera ----------
S(LT(166) - .12, { p: 'mkr_extruck', cam: dolly(() => camOn('mkr_extruck', -8.0, -7.1, 1.95, 2.3), () => camOn('mkr_extruck', -8.0, -7.1, 1.95, 2.5)),
  actors: (lt, T) => [itTruck(T, 'tired', { turn: 0, q: { look: [0, 0] }, p: { b: TG(20, -60), f: TG(60, -130) } }), curtain(lerp(1, .55, eio(clamp(lt / .4))))] });
// ---------- pausa final: o Bob late uma vez, concordando; FIM e o botao DEIXE O LIKE ----------
function thumbIcon(x, y, s, fk, col = '#fff') {   // joinha: punho + mao; fk = preenchimento 0..1
  X.save(); X.translate(x, y); X.scale(s / 100, s / 100); X.translate(-50, -52);
  const hand = () => { X.beginPath(); X.moveTo(36, 44); X.lineTo(50, 16); X.quadraticCurveTo(55, 7, 63, 10); X.quadraticCurveTo(70, 14, 67, 25); X.lineTo(63, 38);
    X.lineTo(84, 38); X.quadraticCurveTo(95, 39, 93, 51); X.lineTo(87, 82); X.quadraticCurveTo(84, 91, 74, 91); X.lineTo(36, 91); X.closePath() };
  const cuff = () => { X.beginPath(); X.roundRect(10, 43, 18, 48, 4) };
  X.lineJoin = 'round'; X.lineWidth = 7.5; X.strokeStyle = col;
  if (fk > 0) { X.globalAlpha = fk; X.fillStyle = col; hand(); X.fill(); cuff(); X.fill(); X.globalAlpha = 1 }
  hand(); X.stroke(); cuff(); X.stroke(); X.restore();
}
const mixHex = (a, b, k) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A_ = p(a), B_ = p(b); return `rgb(${A_.map((v, i) => Math.round(lerp(v, B_[i], k))).join(',')})` };
function likeCTA(lt, d, o = {}) {
  if (lt < 0 || lt > d) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const inn = backOut(clamp(lt / .5)), out = 1 - eio(clamp((lt - (d - .45)) / .45)), a = clamp(lt / .25) * out, s = (.4 + .6 * inn) * lerp(.85, 1, out);
  const press = o.press ?? 1.25, pk = clamp((lt - press) / .14), pp = lt > press ? Math.exp(-(lt - press) * 6) * Math.sin(clamp((lt - press) / .32) * Math.PI) : 0;
  const h = 120; X.font = '900 50px Montserrat'; const tw = X.measureText('DEIXE O LIKE').width, w = h + 26 + tw + 52, cx = W / 2, cy = o.y ?? H - 232;
  X.translate(cx, cy); X.scale(s, s); X.globalAlpha = a;
  const gl = .32 + .1 * Math.sin(lt * 3.2) + .45 * pp;
  const g = X.createRadialGradient(0, 0, 20, 0, 0, w * .75); g.addColorStop(0, `rgba(255,255,255,${.22 * gl})`); g.addColorStop(.5, `rgba(255,70,60,${.12 * gl})`); g.addColorStop(1, 'rgba(255,70,60,0)'); X.fillStyle = g; X.fillRect(-w, -w * .6, w * 2, w * 1.2);
  X.fillStyle = 'rgba(14,15,19,.78)'; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2); X.fill();
  X.strokeStyle = `rgba(255,255,255,${.22 + .35 * pp})`; X.lineWidth = 2.5; X.stroke();
  const sh = X.createLinearGradient(0, -h / 2, 0, h / 2); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); X.fillStyle = sh; X.beginPath(); X.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h / 2, [h / 2, h / 2, 8, 8]); X.fill();
  const sx = lerp(-w * .9, w * .9, clamp((lt - .55) / .7)); if (lt > .55 && lt < 1.25) { X.save(); X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2); X.clip();
    const sg = X.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = sg; X.fillRect(sx - 60, -h / 2, 120, h); X.restore() }
  const ix = -w / 2 + h / 2 + 4, ir = h / 2 - 12, rc = mixHex('#2a2c33', '#ff3b30', pk);
  X.fillStyle = rc; X.beginPath(); X.arc(ix, 0, ir, 0, 7); X.fill();
  if (pp > .01) { X.strokeStyle = `rgba(255,120,100,${pp})`; X.lineWidth = 4; X.beginPath(); X.arc(ix, 0, ir + 10 + 40 * (1 - pp), 0, 7); X.stroke();
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + .3, r0 = ir + 12 + 46 * clamp((lt - press) / .45); X.fillStyle = `rgba(255,${150 + 60 * (i % 2)},120,${pp})`; X.beginPath(); X.arc(ix + Math.cos(an) * r0, Math.sin(an) * r0, 5, 0, 7); X.fill() } }
  thumbIcon(ix, -2, (ir * 1.45) * (1 + .28 * pp), pk);
  X.font = '900 50px Montserrat'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillStyle = '#ffffff';
  X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 8; X.fillText('DEIXE O LIKE', ix + ir + 26, 3); X.shadowBlur = 0;
  X.restore();
}
function fimCard(lt) { const k = clamp(lt / .35); if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.translate(W / 2, H * .4); const sc = 1 + (1 - backOut(k)) * .8; X.scale(sc, sc); X.globalAlpha = Math.min(1, k * 2);
  X.font = '400 230px Anton'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round'; X.lineWidth = 46; X.strokeStyle = INK; X.strokeText('FIM', 0, 0); X.fillStyle = '#ffd23f'; X.fillText('FIM', 0, 0);
  X.font = '400 54px Anton'; X.lineWidth = 12; X.strokeText('DO DESAFIO DOS 100 DIAS', 0, 150); X.fillStyle = '#fff'; X.fillText('DO DESAFIO DOS 100 DIAS', 0, 150); X.restore() }
GSH.g_fim = [
  [0, { p: 'mkr_extruck', cam: (lt) => camOn('mkr_extruck', -8.0, -7.1, 1.95, 2.5), actors: (lt, T) => { const up = backOut(clamp((lt - .15) / .25)); return [itTruck(T, 'deadpan', { turn: -.6, q: { look: [-1, 0] }, A: { alpha: 1 } }), DOG_('mkr_extruck', [TRK[0] + .02, TRK[1] - .25], { ex: 'happy', sit: 1, bark: lt > .45 && lt < .75 ? 1 : 0, look: [0, -.1], wag: 1 }, { z: .95 + .45 * up, k: .85, dir: 1 }), curtain(.55)] },
    post: (lt) => { if (lt > .45) pop(lt - .45, W * .6, H * .3, 'AU!', { size: 90, col: '#fff', rot: .06 }) } }],
  [1.1, { p: null, nocap: 1, screen: (lt) => { fill('#000', 1); fimCard(lt); likeCTA(lt - .5, 3.0) } }]];
