// ===================== CENA 3: A PRIMEIRA ALIADA (falas 10 a 20) =====================
// Sala do Seu Ze (blender/set_animais.py, x 200, cameras ze_*): Julia (a cobra dele) no braco direito do sofa (x 200.375,
// topo z .76); almofadas do assento com topo em z .55; porta do comodo no fundo (x 202.25..203.15, y 6.915, macaneta a
// esquerda: dobradica a direita); janela na parede esquerda (x 196, y 3.8, peitoril z .85); terrario vazio em (203.7, 5.6).
// A chave fica em cima do sofa (desenhada no canvas) e aparece com brilho quando a Julia fala dela.
const Z_JUL = [200.375, 6.3], Z_JZ = .76, Z_MAR = [199.55, 6.05], Z_MZ = .55, Z_KEY = [199.05, 6.02, .56];
const Z_DOOR = [[202.25, 6.915, 0], [203.15, 6.915, 0], [203.15, 6.915, 2.04], [202.25, 6.915, 2.04]];
const T_ENTRA = wtt('antes', 92.4), T_TRANCA = wtt('cômodo.', 95.37) + .15, T_PEGA = wtt('pegou', 104.75), T_ABRE = wtt('libertou', 105.87);
// porta do comodo: aberta (angulo) entre a Julia entrar e a porta bater; depois fechada ate o gato abrir com a chave
function doorAng(T) {
  if (T < T_ENTRA - .8) return 0; if (T < T_TRANCA - .25) return 72 * clamp((T - T_ENTRA + .8) / .5);
  if (T < T_TRANCA) return 72 * (1 - (T - T_TRANCA + .25) / .25); if (T < T_ABRE + .2) return 0; return 80 * backOut(clamp((T - T_ABRE - .2) / .5));
}
const zDoor = (n) => (lt, T) => { const a = INGAP ? (INGAP.id == 'g_tranca' ? 0 : doorAng(T)) : doorAng(T); if (a > .5) doorSwing(n, Z_DOOR, a, '#2a2230', true) };
// Julia no braco do sofa (enrolada, pescoco erguido)
const julZ = (n, T, o = {}) => JUL(n, o.at || Z_JUL, T, { mode: 'coil', ex: o.ex || 'neutral', up: o.up ?? 1, sway: o.sway ?? 0, look: o.look || [-.6, 0], tongue: o.tongue || 0, ...(o.q || {}) }, { z: o.z ?? Z_JZ, dir: o.dir ?? -1, k: .62, noShadow: 1 });
// chave na boca do gato (o desenho do gato vira com dir; cabeca ~ (16, -84) sentado, (52, -46) andando, em unidades)
function keyMouth(mode) { return (pr, s) => { const hx = mode == 'walk' ? 62 : 22, hy = mode == 'walk' ? -44 : -70; X.save(); X.translate(pr[0] + hx * s, pr[1] + hy * s); X.scale(s * 1.3, s * 1.3); X.rotate(.15); X.lineWidth = 2.6; X.strokeStyle = INK;
  X.fillStyle = '#f2c94c'; X.beginPath(); X.arc(-12, 0, 6, 0, 7); X.fill(); X.stroke(); X.beginPath(); X.roundRect(-6, -2, 22, 4, 1.5); X.fill(); X.stroke(); X.beginPath(); X.rect(11, 1, 3, 5); X.fill(); X.stroke(); X.restore() } }

// ---------------- fala 10 (narrador): entra pela janela; encontra a Julia, cansada de ser ignorada ----------------
{
  const t0 = GAT('g_fuga'), tJ = wtt('encontrou', 63.35) - .1, tC = wtt('cansada', 66.11) - .4;
  S(t0, { p: 'ze_janela', handheld: .2, fin: .3, cam: CAM('ze_janela', [196.6, 3.8, .9, 1.25, 0, 0], [196.8, 3.8, .8, 1.4, 0, 0]),
    actors: (lt, T) => { const j = clamp((lt - .6) / .35), d = clamp((lt - 1.5) / .45);
      if (lt < .6) return [MAR('ze_janela', [196.12, 3.8], T, { mode: 'walk', k: 1, ph: lt * 2, ex: 'smug', turn: .5 }, { z: .85, dir: 1 })];
      if (lt < 1.5) return [MAR('ze_janela', [lerp(196.12, 196.35, j), 3.8], T, { mode: 'sit', ex: 'suspicious', look: [1, .3], turn: .5 }, { z: .85, dir: 1 })];
      const at = [lerp(196.35, 197.4, d), lerp(3.8, 3.65, d)], z = d < 1 ? .85 * (1 - d) + Math.sin(d * Math.PI) * .25 : 0;
      return [MAR('ze_janela', at, T, d < 1 ? { mode: 'jump', ex: 'happy' } : { mode: 'walk', k: 1, ph: lt * 2, ex: 'smug' }, { z, dir: 1 })] } });
  S(tJ, { p: 'ze_sala', handheld: .2, cam: CAM('ze_sala', [199.6, 5.2, .6, 1.4, 0, 0], [200.0, 5.6, .6, 1.6, 0, 0]),
    actors: (lt, T) => { const w = walkPath([[197.6, 3.9], [198.8, 4.9], [199.4, 5.5]], lt, 0, 2.4);
      return [julZ('ze_sala', T, { ex: 'sad', up: .45, look: [-.2, .6] }), MAR('ze_sala', w.p, T, w.moving ? { mode: 'walk', k: w.k, ph: w.ph * 2.6, ex: 'smug' } : { mode: 'sit', ex: 'smug', look: [1, -.3] }, { dir: 1 })] } });
  // close: a cobra entediada, cabeca baixa, suspirando
  S(tC, { p: 'ze_sofa', handheld: .15, cam: (lt) => camOn('ze_sofa', Z_JUL[0], Z_JUL[1], Z_JZ + .3, lerp(1.6, 1.85, eio(clamp(lt / 2))), -60, 0),
    actors: (lt, T) => [julZ('ze_sofa', T, { ex: 'sad', up: .3 + .08 * Math.sin(CLK * 1.2), look: [0, .7], q: { blink: Math.sin(CLK * .9) > .7 ? 1 : 0 } })] });
}
// ---------------- falas 11 a 15: a conversa no sofa (ze_sofa: gato no assento, cobra no braco) ----------------
const sofaCam = (z, k = .5, dx = 0, dy = 0) => { const a = proj('ze_sofa', Z_MAR[0], Z_MAR[1], Z_MZ + .3), b = proj('ze_sofa', Z_JUL[0], Z_JUL[1], Z_JZ + .3); return [lerp(a[0], b[0], k) + dx, lerp(a[1], b[1], k) + dy, z] };
const marZ = (n, T, o = {}) => MAR(n, o.at || Z_MAR, T, { mode: o.mode || 'sit', ex: o.ex || 'neutral', look: o.look || [1, -.3], turn: .45, ...(o.q || {}) }, { z: o.z ?? Z_MZ, dir: o.dir ?? 1, after: o.after });
{
  // 11: "Julia! Precisamos conversar. Os humanos estao abusando da nossa paciencia!"
  const t11 = LT(11) - .2;
  S(t11, { p: 'ze_sofa', handheld: .2, cam: dolly(() => sofaCam(1.25, .5, 0, 40), () => sofaCam(1.38, .4, 0, 30)),
    actors: (lt, T) => { const ab = T > wtt('abusando', 72.0) - .2; return [marZ('ze_sofa', T, { mode: ab ? 'up' : 'sit', ex: ab ? 'angry' : 'neutral', q: ab ? { pf: [26, -24], fistB: 1 } : {} }),
      julZ('ze_sofa', T, { ex: T > wtt('Júlia!', 68.58) + .2 ? 'surprised' : 'sad', up: lerp(.35, 1, eio(clamp((T - LT(11) - .2) / .6))) })] } });
  // 12: Julia "O que aconteceu agora?" (cabeca inclinada, curiosa)
  S(LT(12) - .2, { p: 'ze_sofa', handheld: .2, cam: dolly(() => sofaCam(1.7, .85, 0, 0), () => sofaCam(1.85, .9, 0, -10)),
    actors: (lt, T) => [marZ('ze_sofa', T, { ex: 'neutral' }), julZ('ze_sofa', T, { ex: 'thinking', up: 1, sway: -.3, q: { headAng: -.4 } })] });
  // 13: "Eles acham que podem fazer o que quiserem conosco! Esta na hora de mudar isso!" (de pe, punho)
  S(LT(13) - .2, { p: 'ze_sofa', handheld: .25, cam: dolly(() => sofaCam(1.55, .2, 0, 20), () => sofaCam(1.8, .15, 0, 0)),
    actors: (lt, T) => { const h = T > wtt('Está', 79.32) - .15; return [marZ('ze_sofa', T, { mode: 'up', ex: h ? 'furious' : 'angry', q: { pf: h ? [16, -44] : [30, -20 + 6 * Math.sin(CLK * 5)], fistF: h ? 1 : 0, fistB: 1, lean: h ? 4 : 0 } }), julZ('ze_sofa', T, { ex: 'surprised', up: 1 })] } });
  // 14: Julia empolgada "Voce tem razao! Mas o que pretende fazer?" (balanca o pescoco, olhos brilhando)
  S(LT(14) - .2, { p: 'ze_sofa', handheld: .25, cam: dolly(() => sofaCam(1.6, .8, 0, -10), () => sofaCam(1.8, .85, 0, -20)),
    actors: (lt, T) => [marZ('ze_sofa', T, { mode: 'up', ex: 'smug', q: { pf: [10, 14], pb: [-8, 18] } }), julZ('ze_sofa', T, { ex: T < wtt('Mas', 83.61) ? 'excited' : 'thinking', up: 1.1, sway: .5 * Math.sin(CLK * 6), tongue: T < 83 ? 1 : 0 })],
    over: (lt, T) => { if (T < wtt('Mas', 83.61)) { const p = proj('ze_sofa', Z_JUL[0], Z_JUL[1], Z_JZ + .55); for (let i = 0; i < 3; i++) sparkle(p[0] - 40 + i * 50, p[1] - 30 - (i % 2) * 30, 16 + 6 * Math.sin(CLK * 8 + i), .9) } } });
  // 15: "Vamos reunir os animais e tomar o controle da cidade!" (pata para o alto, a cobra vibra)
  S(LT(15) - .2, { p: 'ze_sofa', handheld: .25, cam: dolly(() => sofaCam(1.3, .5, 0, 30), () => sofaCam(1.5, .5, 0, 10)),
    actors: (lt, T) => { const c = T > wtt('controle', 87.95) - .2; return [marZ('ze_sofa', T, { mode: 'up', ex: c ? 'excited' : 'smug', q: { pf: c ? [8, -60] : [30, -30], fistF: c ? 1 : 0, lean: 2 } }), julZ('ze_sofa', T, { ex: 'excited', up: 1.15, sway: .4 * Math.sin(CLK * 7) })] } });
}
PUNCH_EP.push([wtt('abusando', 72.0), 'maranhao', 1.2, { push: .8 }], [wtt('mudar', 80.72), 'maranhao', 1.25, { sh: .4 }]);
// ---------------- fala 16 (narrador): concorda; vai ao comodo pegar o laco... e a porta bate ----------------
{
  const t0 = LT(16) - .2;
  S(t0, { p: 'ze_sofa', handheld: .2, cam: dolly(() => sofaCam(1.4, .7, 0, 0), () => sofaCam(1.5, .7, 0, 0)),
    actors: (lt, T) => [marZ('ze_sofa', T, { mode: 'up', ex: 'happy', q: { pf: [20, -10], pb: [-8, 18] } }), julZ('ze_sofa', T, { ex: 'happy', up: 1, q: { headAng: .25 * Math.sin(CLK * 7) } })] });
  // ela desce do sofa e entra no comodo; a porta bate sozinha (vento)
  S(T_ENTRA - .9, { p: 'ze_sala', handheld: .2, cam: CAM('ze_sala', [201.2, 6.0, .6, 1.45, 0, 0], [201.6, 6.3, .7, 1.65, 0, 0]), under: zDoor('ze_sala'),
    actors: (lt, T) => { const u = clamp((T - T_ENTRA + .5) / 2.4), at = [lerp(200.7, 202.7, u), lerp(5.9, 6.85, u)];
      return [marZ('ze_sala', T, { at: [199.9, 5.6], z: 0, ex: T > T_TRANCA ? 'shock' : 'neutral', look: [1, -.2] }),
        ...(u < 1 ? [JUL('ze_sala', at, T, { mode: 'slither', L: 260, speed: 7, ex: 'happy', up: .8 }, { dir: 1, k: .62, alpha: u > .9 ? 1 - (u - .9) / .1 : 1 })] : [])] },
    over: (lt, T) => { if (T > T_TRANCA) { const p = proj('ze_sala', 202.7, 6.9, 1.6); pop(T - T_TRANCA, p[0], p[1] - 60, 'BAM!', { size: 90, col: '#fff', d: 1.2 }) } },
    shake: (lt, T) => T > T_TRANCA ? .5 * Math.exp(-(T - T_TRANCA) * 4) : 0 });
}
STARTLE.push([T_TRANCA, .8]);
// ---------------- pausa g_tranca (1,4 s): a porta treme (ela bate por dentro), a pontinha do rabo aparece por baixo ----------------
GSH.g_tranca = [[0, { p: 'ze_porta', handheld: .3, cam: CAM('ze_porta', [202.35, 6.7, .6, 1.25, 0, 0], [202.35, 6.7, .6, 1.4, 0, 0]),
  pf: (lt) => undefined, shake: (lt) => Math.sin(lt * 18) > .3 ? .25 : 0,
  actors: (lt, T) => [marZ('ze_porta', T, { at: [201.72, 6.5], z: 0, ex: 'shock', look: [.6, -.6], dir: 1 })],
  over: (lt) => { const p = proj('ze_porta', 202.7, 6.9, 1.3); if (Math.sin(lt * 18) > .3) pop(lt % .6, p[0] + 160, p[1] - 80, 'TOC TOC!', { size: 64, col: '#fff', d: .6 }) } }]];
// ---------------- falas 17 a 19: presa ----------------
{
  // 17: Julia (abafada, atras da porta): "SOCORRO! ALGUEM ME TIRA DAQUI!" (a porta sacode, a lingua por baixo da porta)
  const knock = (T, a = 1) => Math.max(0, Math.sin(T * 17)) * a;
  S(GAT('g_tranca'), { p: 'ze_porta', handheld: .3, cam: CAM('ze_porta', [202.35, 6.7, .55, 1.4, 0, 0], [202.35, 6.7, .55, 1.55, 0, 0]),
    shake: (lt, T) => knock(T) * .22,
    actors: (lt, T) => [marZ('ze_porta', T, { at: [201.72, 6.5], z: 0, ex: 'worried', look: [.6, -.5] })],
    over: (lt, T) => { const p = proj('ze_porta', 202.95, 6.93, 0), s = pxm('ze_porta', 202.95, 6.93); const tg = clamp(Math.sin(CLK * 3) * 2);   // lingua bifurcada por baixo da porta
      if (tg > 0) { X.save(); X.strokeStyle = '#e8384f'; X.lineWidth = s * .012; X.lineCap = 'round'; const L = s * .1 * tg; X.beginPath(); X.moveTo(p[0], p[1] - 2); X.lineTo(p[0] - L * .2, p[1] + L * .4); X.lineTo(p[0] - L * .45, p[1] + L * .35); X.moveTo(p[0] - L * .2, p[1] + L * .4); X.lineTo(p[0] - L * .35, p[1] + L * .6); X.stroke(); X.restore() } } });
  // 18: Maranhao "Como voce conseguiu ficar presa?" (pata na testa, cara de cansado)
  S(LT(18) - .2, { p: 'ze_porta', handheld: .2, cam: dolly(() => camOn('ze_porta', 201.72, 6.5, .35, 2.0, 40, 0), () => camOn('ze_porta', 201.72, 6.5, .35, 2.2, 40, 0)),
    actors: (lt, T) => [marZ('ze_porta', T, { at: [201.72, 6.5], z: 0, mode: 'up', ex: 'tired', look: [-.4, -.2], q: { pf: [18, -62], pb: [-8, 18], tilt: -8 } })] });
  // 19: Julia "A chave esta em cima do sofa!" -> a chave brilhando no sofa
  S(LT(19) - .2, { p: 'ze_sofa', handheld: .15, cam: (lt) => { const p = proj('ze_sofa', ...Z_KEY); return [p[0], p[1] - 40, lerp(1.6, 2.5, eio(clamp(lt / 1.8)))] },
    over: (lt, T) => keyAt('ze_sofa', Z_KEY, 1, CLK, clamp((T - wtt('chave', 102.04)) / .3)) });
}
// ---------------- fala 20 (narrador): pega a chave, abre a porta, a Julia sai; prontos para a revolta ----------------
{
  const t0 = LT(20) - .2, tP = wtt('prontos', 108.67) - .6;
  // pula no sofa e pega a chave com a boca
  S(t0, { p: 'ze_sofa', handheld: .2, cam: (lt) => { const p = proj('ze_sofa', ...Z_KEY); return [p[0] + 60, p[1] - 60, 1.7] },
    over: (lt, T) => keyAt('ze_sofa', Z_KEY, T < T_PEGA + .15 ? 1 : 0, CLK, T < T_PEGA ? .6 : 0),
    actors: (lt, T) => { const j = clamp((T - t0) / .5); const at = [lerp(199.7, Z_KEY[0] + .14, j), lerp(5.3, 6.0, j)], z = j < 1 ? Z_MZ * j + Math.sin(j * Math.PI) * .3 : Z_MZ;
      const got = T > T_PEGA + .15; return [MAR('ze_sofa', at, T, j < 1 ? { mode: 'jump', ex: 'happy' } : { mode: 'sit', ex: got ? 'smug' : 'happy', look: [-.8, .7], turn: .3, headY: got ? 0 : 10 }, { z, dir: -1, after: got ? keyMouth('sit') : null })] } });
  // na porta: pula na macaneta, gira a chave, a porta abre e a Julia sai feliz
  S(T_ABRE - .6, { p: 'ze_porta', handheld: .25, cam: CAM('ze_porta', [202.35, 6.7, .65, 1.35, 0, 0], [202.3, 6.6, .55, 1.25, 0, 0]), under: zDoor('ze_porta'),
    actors: (lt, T) => { const open = T > T_ABRE + .2, u = clamp((T - T_ABRE - .5) / 1.6);
      const cat = !open ? MAR('ze_porta', [202.3, 6.8], T, { mode: 'up', ex: 'determined', pf: [14, -30], pb: [-8, -20], fistF: 1, fistB: 1, tail: 20 }, { z: .45, dir: 1, after: keyMouth('sit') })
        : MAR('ze_porta', [lerp(202.3, 201.62, u), lerp(6.6, 6.45, u)], T, { mode: 'sit', ex: 'happy', look: [1, 0] }, { dir: -1 });
      const acts = [cat]; if (open) acts.push(JUL('ze_porta', [lerp(202.75, 202.2, u), lerp(6.95, 6.5, u)], T, { mode: 'slither', L: 240, speed: 7, ex: 'excited', up: 1 }, { dir: -1, k: .62 }));
      return acts },
    over: (lt, T) => { if (T > T_ABRE - .1 && T < T_ABRE + .25) { const p = proj('ze_porta', 202.38, 6.9, 1.0); pop(T - T_ABRE + .1, p[0] - 40, p[1] - 80, 'CLIC!', { size: 60, col: '#fff', d: .45 }) } } });
  // os dois prontos: sorriso de vilao, o gato com o punho erguido, a cobra bem alta
  S(tP, { p: 'ze_sala', handheld: .2, cam: CAM('ze_sala', [200.6, 5.4, .5, 1.6, 0, 0], [200.6, 5.4, .5, 1.95, 0, 0]),
    actors: (lt, T) => [MAR('ze_sala', [200.2, 5.3], T, { mode: 'up', ex: 'smug', pf: [10, -56], fistF: 1, fistB: 1, tail: 16 }, { dir: 1 }),
      JUL('ze_sala', [201.1, 5.4], T, { mode: 'coil', ex: 'smug', up: 1.25, sway: -.4, look: [-.8, 0] }, { dir: -1, k: .62 })] });
}
PUNCH_EP.push([wtt('revolta.', 110.31), null, 1.12, { push: .9 }]);
// ---------------- pausa g_sai (1,4 s): saem pela janela ----------------
GSH.g_sai = [[0, { p: 'ze_janela', handheld: .2, fout: .4, cam: CAM('ze_janela', [196.6, 3.8, .9, 1.3, 0, 0], [196.6, 3.8, .9, 1.4, 0, 0]),
  actors: (lt, T) => { const u = clamp(lt / .7), v = clamp((lt - .3) / .9);
    return [MAR('ze_janela', [lerp(197.2, 196.2, u), 3.75], T, u < 1 ? { mode: 'jump', ex: 'smug' } : { mode: 'walk', k: 1, ph: lt * 2, ex: 'smug' }, { z: u < 1 ? .85 * u + Math.sin(u * Math.PI) * .25 : .85, dir: -1, alpha: lt > 1.0 ? clamp((1.3 - lt) / .3) : 1 }),
      JUL('ze_janela', [lerp(197.6, 196.4, v), 3.95], T, { mode: 'slither', L: 240, speed: 7, ex: 'smug', up: .8 }, { z: v * .85, dir: -1, k: .62 })] } }]];
