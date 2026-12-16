// ===================== CENA 2: O MOTIVO DA REVOLTA (falas 3 a 9) =====================
// Cozinha do Itham (blender/set_casas.py, cameras ca_*): pote vermelho vazio em (.55, 3.65), almofada velha em (-.9, 4.3),
// porta da rua na parede direita (x 3.96, y 1.6) com a portinha do gato, mesa redonda em (2.75, 2.9).
// Olhos vermelhos e FOGO so aqui (pedido do usuario): acendem em "vermelhos", o fogo cresce na pausa g_fogo e apaga
// quando o Maranhao decide fugir (fala 9).
const K_MAR = [.1, 3.42], K_FIRE = [-.05, 3.9, 0], K_IT = [-1.05, 1.75], K_IT0 = [-2.6, -.8];
const T_RED = wtt('vermelhos', 29.4), T_FIST = wtt('apertou', 31.2), T_IRR = wtt('irritado.', 34.5);
const T_CALM = wtt('decidiu', 53.1), T_FUGA = wtt('fugiu', 57.0);
// intensidade dos olhos vermelhos e do fogo (relogio da narracao; nas pausas, o instante da pausa)
const redK = T => clamp((T - T_RED + .1) / .9) * (1 - clamp((T - T_CALM - .6) / 1.6));
const fireK = (T, gl = null) => { if (gl != null) return lerp(.55, 1, eio(clamp(gl / 1.2))); return T < T_FIST ? 0 : T < 36 ? clamp((T - T_FIST) / 3.5) * .55 : T < T_CALM ? .9 + .1 * Math.sin(T * 2.3) : .9 * (1 - clamp((T - T_CALM - .3) / 1.4)) };
// o Maranhao na cozinha: sentado (antes de levantar) ou em pe com os punhos fechados
function marK(n, T, o = {}) {
  const r = o.red ?? redK(T), up = o.up ?? (T > T_FIST - .2 && T < T_FUGA ? 1 : 0), puff = o.puff ?? clamp((T - T_FIST) / 2) * (T < T_CALM + 1 ? 1 : 0);
  const sh = (T > T_FIST && T < T_CALM) ? Math.sin(CLK * 40) * 1.4 * puff : 0;
  const p = up ? { mode: 'up', ex: o.ex || 'furious', red: r, puff, fistF: 1, fistB: 1, pf: o.pf || [10, 14], pb: o.pb || [-8, 18], tail: 14, headX: sh, lean: o.lean || 0, look: o.look || [-.6, 0] }
    : { mode: 'sit', ex: o.ex || 'suspicious', red: r, puff, tail: 6, look: o.look || [-.5, 0], turn: o.turn ?? .35 };
  return MAR(n, o.at || K_MAR, T, { ...p, ...(o.q || {}) }, { dir: o.dir ?? 1, k: o.k });
}
// fogo e luz da raiva: fogo no 'under' (atras do gato), luz no 'over' (pinta a cozinha e o Itham)
const fireUnder = (n, gl) => (lt, T) => fireFX(n, K_FIRE, n == 'ca_coz' ? 2.1 : 1.55, fireK(T, gl?.(lt)), CLK);
const fireOver = (n, gl) => (lt, T) => { const k = fireK(T, gl?.(lt)); if (k <= .01) return; const s = scr(n, K_MAR[0], K_MAR[1], .3); rageLight(k * .85, s.x, s.y) };
const itK = (T, o = {}) => IT(o.at || K_IT, T, { dir: o.dir ?? 1, ex: o.ex || 'worried', p: o.p, turn: o.turn ?? .3, hold: o.hold, q: o.q, A: o.A });
const KCAM = (x, y, z, zoom, dx = 0, dy = 0) => camOn('ca_coz', x, y, z, zoom, dx, dy);
const PCAM = (z, dx = 0, dy = 0) => { const p = proj('ca_pote', K_MAR[0], K_MAR[1], 0), s = pxm('ca_pote', K_MAR[0], K_MAR[1]) * 1.75 / 285 * MAR_K; return [p[0] + dx, p[1] - 60 * s + dy, z] };   // camera no gato (ca_pote)
const PHEAD = (z, up, dx = 0, dy = 0) => { const p = proj('ca_pote', K_MAR[0], K_MAR[1], 0), s = pxm('ca_pote', K_MAR[0], K_MAR[1]) * 1.75 / 285 * MAR_K; return [p[0] + (up ? 4 : 10) * s + dx, p[1] - (up ? 86 : 82) * s + dy, z] };   // rosto

// ---------------- fala 3 (narrador): "Tudo comecou quando Itham acordou e percebeu que havia esquecido..." ----------------
// fachada (manha, passarinhos) -> cozinha: o Itham entra bocejando, ve o pote vazio e leva a mao a testa -> o gato esperando
{
  const tA = wtt('acordou', 17.3) - .5, tP = wtt('percebeu', 18.35), tE = wtt('esquecido', 19.05), tM = wtt('gato,', 21.05) - .25;
  S(GAT('g_tit'), { p: 'rd_casa', handheld: .15, cam: CAM('rd_casa', [103.8, 10, 1.5, 1.22, 0, -20], [103.9, 11, 1.6, 1.42, 0, -30]),
    post: (lt) => { if (lt < .9) banner(lt + 1.0, 1.9, 'ALGUMAS HORAS ANTES...', { y: 160 }) } });
  S(tA, { p: 'ca_coz', handheld: .25, cam: (lt) => { const T = tA + lt; return KCAM(lerp(-1.6, -.5, eio(clamp(lt / 2.4))), 2.2, 1.0, lerp(1.25, 1.42, eio(clamp((T - tP) / 1.5))), 0, 0) },
    actors: (lt, T) => {
      const w = walkPath([K_IT0, [-1.8, .6], K_IT], lt, 0, tP - tA - .15), sees = T > tP - .1, oops = T > tE - .1;
      const it = w.moving ? A('itham', w.p, pose(walkPose(w.ph * .9, w.k), { over: 'f', b: [-150, -20], f: TG(8, -110), ex: 'sleepy' }), { T, dir: 1, autoTalk: 0 })
        : itK(T, { ex: oops ? 'shock' : sees ? 'confused' : 'sleepy', p: oops ? { b: TG(-12, -6), f: TG(16, -186, 1), over: 'f' } : sees ? POSE.idle() : POSE.yawn(), q: { look: sees ? [.8, .3] : [0, 0], tilt: oops ? -6 : 0 } });
      return [it, marK('ca_coz', T, { ex: 'suspicious', look: [-.9, -.2], turn: .1 })];
    },
    over: (lt, T) => { if (T > tE && T < tE + 1.4) { const p = proj('ca_coz', K_IT[0], K_IT[1], 1.62); sweatDrop(p[0] + 60, p[1] - 30, 1.6, (T - tE) * .8) } } });
  // o gato: olhar parado para o humano, rabo batendo
  S(tM, { p: 'ca_pote', handheld: .2, cam: dolly(() => PCAM(1.25, 60, 0), () => PCAM(1.42, 40, -10)),
    actors: (lt, T) => [marK('ca_pote', T, { ex: 'suspicious', look: [-1, -.3], turn: .05, q: { tail: 10 + 14 * Math.sin(CLK * 5) } })] });
}
// ---------------- fala 4: Maranhao "MIAAAU! CADE MINHA COMIDA?!" ----------------
{
  const t0 = LT(4) - .15;
  S(t0, { p: 'ca_pote', handheld: .3, cam: dolly(() => PCAM(1.5, 30, -20), () => PCAM(1.7, 20, -30)),
    actors: (lt, T) => [marK('ca_pote', T, { ex: 'angry', look: [-1, -.4], turn: .05, puff: .5, q: { squash: T < wtt('CADÊ', 24.24) ? -.15 : 0, air: T > LT(4) && T < LT(4) + .5 ? 8 : 0 } })] });
}
// ---------------- fala 5 (narrador): olhos vermelhos, punhos fechados, o fogo comeca ----------------
{
  const t0 = LT(5) - .15, tO = wtt('olhou', 26.67), tS = wtt('Seus', 28.55) - .2;
  // olha para o pote vazio
  S(t0, { p: 'ca_pote', handheld: .2, cam: dolly(() => PCAM(1.45, 160, 0), () => PCAM(1.62, 220, -10)),
    actors: (lt, T) => { const k = eio(clamp((T - tO + .2) / .5)); return [marK('ca_pote', T, { ex: k > .5 ? 'sad' : 'angry', look: [lerp(-.9, 1, k), lerp(-.3, .5, k)], turn: lerp(.05, .6, k) })] } });
  // close no rosto: os olhos ficam vermelhos
  S(tS, { p: 'ca_pote', handheld: .15, cam: (lt) => { const T = tS + lt; return PHEAD(lerp(2.6, 3.4, eio(clamp((T - T_RED + .3) / 1.6))), 0, 10, 0) },
    shake: (lt, T) => T > T_RED ? .08 : 0,
    actors: (lt, T) => [marK('ca_pote', T, { ex: T > T_RED ? 'furious' : 'angry', look: [-.2, 0], turn: .15, up: 0 })],
    over: (lt, T) => { const k = redK(T); if (k > .05) { const s = scr('ca_pote', K_MAR[0], K_MAR[1], .45); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(s.x, s.y, 10, s.x, s.y, W * .5); g.addColorStop(0, `rgba(255,40,20,${.22 * k})`); g.addColorStop(1, 'rgba(255,0,0,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() } } });
  // levanta nas patas de tras e aperta as patas (punhos), tremendo; o fogo nasce atras dele
  S(T_FIST - .35, { p: 'ca_pote', handheld: .2, cam: (lt) => { const T = T_FIST - .35 + lt; return PCAM(lerp(2.2, 1.35, eio(clamp((T - T_FIST - .6) / 2.4))), 0, lerp(-60, -40, clamp((T - T_FIST) / 3))) },
    shake: (lt, T) => .1 + .25 * clamp((T - T_FIST) / 3),
    under: fireUnder('ca_pote'), over: fireOver('ca_pote'),
    actors: (lt, T) => { const f = clamp((T - T_FIST) / .4); return [marK('ca_pote', T, { up: f > .02 ? 1 : 0, pf: [lerp(14, 22, f), lerp(20, -6, f)], pb: [lerp(-8, -16, f), lerp(20, -2, f)], look: [-.2, 0] })] } });
}
// ---------------- pausa g_fogo (2 s): o fogo explode, a cozinha fica vermelha, o Itham leva um susto ----------------
STARTLE_G.push(['g_fogo', .15, 1]);
GSH.g_fogo = [
  [0, { p: 'ca_coz', handheld: .3, cam: (lt) => KCAM(-.5, 2.6, 1.0, lerp(1.32, 1.5, eio(clamp(lt / 1.8))), 40, 0), shake: (lt) => .5 * Math.exp(-lt * 2),
    under: fireUnder('ca_coz', (lt) => lt), over: fireOver('ca_coz', (lt) => lt),
    actors: (lt, T) => [itK(T, { ex: 'scared', p: POSE.defend(), q: { lean: -10, look: [.9, .2] }, A: { autoTalk: 0 } }), marK('ca_coz', T, { up: 1, ex: 'furious', red: 1, look: [-1, .1], lean: lerp(0, -4, clamp(lt / 1.5)) })],
    post: (lt) => { if (lt < .7) pop(lt, W * .62, H * .3, 'FUUUSH!', { size: 96, col: '#ff8a1c', d: .9 }) } }],
];
// ---------------- fala 6: Maranhao "COMO ASSIM?! EU FICO O DIA INTEIRO ESPERANDO E ESSE HUMANO NAO COLOCA MINHA COMIDA?!" ----------------
{
  const t0 = GAT('g_fogo'), tH = wtt('humano', 39.72) - .25;
  S(t0, { p: 'ca_pote', handheld: .25, cam: dolly(() => PCAM(1.5, 20, -50), () => PCAM(1.75, 10, -70)), shake: () => .12,
    under: fireUnder('ca_pote'), over: fireOver('ca_pote'),
    actors: (lt, T) => [marK('ca_pote', T, { ex: 'furious', pf: T > wtt('dia', 37.7) && T < tH ? [30, -20 + 8 * Math.sin(CLK * 6)] : [12, 14], look: [-1, -.2], lean: 3 })] });
  // "ESSE HUMANO": dedo (pata) apontado para o Itham, que se encolhe
  S(tH, { p: 'ca_coz', handheld: .3, cam: CAM('ca_coz', [-.4, 2.6, .9, 1.55, 0, 0], [-.4, 2.6, .9, 1.7, 0, 0]),
    under: fireUnder('ca_coz'), over: fireOver('ca_coz'),
    actors: (lt, T) => [itK(T, { ex: 'scared', p: POSE.scared(), q: { lean: -6 } }), marK('ca_coz', T, { ex: 'furious', pf: [-36, -24], look: [-1, -.1], dir: -1 })] });
}
// ---------------- fala 7: Itham "Calma, Maranhao! Eu esqueci! Ja vou colocar!" (maos para cima, recuando) ----------------
{
  const t0 = LT(7) - .15, tJ = wtt('Já', 44.31);
  S(t0, { p: 'ca_coz', handheld: .3, cam: CAM('ca_coz', [K_IT[0], K_IT[1], 1.5, 2.2, 40, 0], [K_IT[0] - .2, K_IT[1], 1.5, 2.4, 30, 0]),
    under: fireUnder('ca_coz'), over: fireOver('ca_coz'),
    actors: (lt, T) => { const bk = eio(clamp((T - t0) / 2)) * .25, j = T > tJ - .1;
      return [itK(T, { at: [K_IT[0] - bk, K_IT[1] - bk * .4], ex: j ? 'grin' : 'scared', p: j ? { b: TG(-12, -6), f: TG(60, -160, -1) } : POSE.stop(), q: { lean: -5 } }), marK('ca_coz', T, { ex: 'furious', look: [-1, -.1], dir: -1 })] } });
}
// ---------------- fala 8: Maranhao "ESQUECEU?! ISSO E UMA FALTA DE RESPEITO! OS HUMANOS VAO PAGAR POR ISSO!" ----------------
// olha para a porta (direita) com cara de furia; o fogo no maximo
{
  const t0 = LT(8) - .15, tOs = wtt('Os', 48.79) - .2;
  S(t0, { p: 'ca_pote', handheld: .3, cam: dolly(() => PCAM(1.6, 10, -60), () => PCAM(1.85, 0, -70)), shake: () => .14,
    under: fireUnder('ca_pote'), over: fireOver('ca_pote'),
    actors: (lt, T) => [marK('ca_pote', T, { ex: 'furious', pf: T < wtt('Isso', 46.41) ? [24, -30] : [12, 14], look: [-1, -.2] })] });
  S(tOs, { p: 'ca_pote', handheld: .3, cam: (lt) => PHEAD(lerp(2.2, 2.9, eio(clamp(lt / 2))), 1, 30, 0), shake: () => .2,
    under: fireUnder('ca_pote'), over: fireOver('ca_pote'),
    actors: (lt, T) => [marK('ca_pote', T, { ex: 'furious', look: [1, -.1], q: { turn: .9 }, pf: [26, -36] })] });
}
// ---------------- fala 9 (narrador): decide, o fogo apaga, foge pela portinha; o Itham chega com a racao; planejando ----------------
{
  const t0 = LT(9) - .15, tV = wtt('planejar', 58.85) - .3;
  S(t0, { p: 'ca_coz', handheld: .2, cam: CAM('ca_coz', [K_MAR[0], K_MAR[1], .4, 1.6, 0, 0], [K_MAR[0], K_MAR[1], .4, 2.0, 0, 0]),
    under: fireUnder('ca_coz'), over: fireOver('ca_coz'),
    actors: (lt, T) => [marK('ca_coz', T, { ex: T > T_CALM ? 'smug' : 'furious', look: [1, -.2], pf: T > T_CALM ? [16, -40] : [12, 14], q: { turn: .7 } })] });
  // a fuga: pela cozinha ate a portinha (ca_porta), que balanca; o gato some pelo buraco (recorte no plano da porta)
  const tF0 = T_FUGA - .45, run = [[2.3, 1.85], [3.0, 1.7], [3.86, 1.6]], tI = tF0 + 1.0;
  const flapClip = () => { const a = proj('ca_porta', 3.9, 1.6, -1), b = proj('ca_porta', 3.9, 1.6, 3); X.moveTo(-4000, -4000); X.lineTo(b[0] + (b[0] - a[0]) * 3, -4000); X.lineTo(b[0], b[1]); X.lineTo(a[0], a[1]); X.lineTo(a[0] - (b[0] - a[0]) * 3, 6000); X.lineTo(-4000, 6000); X.closePath() };
  S(tF0, { p: 'ca_porta', handheld: .25, cam: CAM('ca_porta', [3.3, 1.6, .5, 1.25, -80, 0], [3.4, 1.6, .5, 1.35, -60, 0]),
    occ: (lt, T) => catFlap('ca_porta', tinv(tF0 + .62)),
    actors: (lt, T) => { const u = clamp(lt / .8), at = [lerp(run[0][0], run[2][0] + .5, u), lerp(run[0][1], run[2][1], u)];
      return u < 1 ? [{ ...MAR('ca_porta', at, T, { mode: 'walk', run: 1, k: 1, ph: lt * 3.4, ex: 'angry', turn: .5 }, { dir: 1 }), clip: flapClip }] : [] } });
  // o Itham volta com o pacote de racao: a cozinha vazia, a portinha ainda balancando
  S(tI, { p: 'ca_coz', handheld: .25, cam: CAM('ca_coz', [1.6, 2.0, 1.0, 1.55, 120, 0], [1.6, 2.0, 1.0, 1.7, 140, 0]),
    actors: (lt, T) => [IT([1.75, 1.85], T, { dir: 1, ex: lt < .35 ? 'happy' : 'confused', hold: 'racao', p: lt < .35 ? { b: TG(-12, -6), f: TG(30, -70, -1) } : POSE.shrug(), q: { look: [1, .3], turn: .55 } })] });
  // planejando a vinganca: na avenida, sorriso de vilao, esfregando as patas; balao com ele de coroa
  S(tV, { p: 'rd_av', handheld: .2, cam: CAM('rd_av', [70.6, 1.0, .5, 2.2, 0, -20], [71.8, 1.0, .5, 2.4, 0, -20]),
    actors: (lt, T) => { const x = lerp(69.6, 72.6, clamp(lt / 3.2)); return [MAR('rd_av', [x, 1.0], T, { mode: 'walk', k: 1, ph: lt * 1.6, ex: 'smug', turn: .45 }, { dir: 1 })] },
    post: (lt) => { const x = lerp(69.6, 73.2, clamp(lt / 3.6)); thought(lt - .3, W * .66, H * .3, 150, (g, r) => { g.save(); g.scale(r / 60, r / 60); catHead(g, { ex: 'smug', look: [0, 0], turn: .1, mouth: 0, blink: 0 }, CLK, 28);
      g.fillStyle = '#ffd23f'; g.strokeStyle = INK; g.lineWidth = 3; g.beginPath(); g.moveTo(-22, -36); g.lineTo(-24, -56); g.lineTo(-11, -46); g.lineTo(0, -62); g.lineTo(11, -46); g.lineTo(24, -56); g.lineTo(22, -36); g.closePath(); g.fill(); g.stroke(); g.restore() }) } });
}
// ---------------- pausa g_fuga (1,4 s): ele some na esquina ----------------
GSH.g_fuga = [[0, { p: 'rd_av', handheld: .2, fout: .45, cam: CAM('rd_av', [72.6, 1.0, .5, 2.4, 0, -20], [73.4, 1.0, .5, 2.3, 0, -20]),
  actors: (lt, T) => [MAR('rd_av', [lerp(72.6, 75.8, clamp(lt / 1.2)), 1.0], T, { mode: 'walk', run: .6, k: 1, ph: lt * 2.6, ex: 'smug', turn: .5 }, { dir: 1 })] }]];
PUNCH_EP.push([wtt('CADÊ', 24.24), 'maranhao', 1.3, { sh: .5 }], [wtt('ASSIM?!', 36.2), 'maranhao', 1.25, { sh: .6, fl: .3 }], [wtt('ESQUECEU?!', 45.5), 'maranhao', 1.3, { sh: .7 }]);
