// ===================== PARTE 1: DIA 1, DIA 7 E DIA 15 (falas 1 a 29) =====================
// Cenarios de Santa Esperanca no comeco da seca (blender/set_cidade.py, CID=1):
//   c1_quarto (quarto do Gabriel: cama em x 519.3..520.8 / y .55..2.65, janela em 522.4, 3.05; ventilador = sprite 'fan')
//   c1_sala / c1_sala2 (sala: TV em 497.4, 3.83; passagem para a cozinha em x 504, y 1), c1_coz (cozinha, sprite 'baldes'),
//   c1_quintal (caixa d'agua em 541.5, 2.4 sobre a laje de 1,85 m; escada em 540.55, 1.62)
//   c1_rua, c1_ze, c1_zerev, c1_termo (rua: casa do Gabriel em x 0 / porta em -1.6; casa do Seu Ze em 6.6; fachadas em y 10,
//   calcada y 7.8..10 a 24-30 cm; cadeira de fio do Seu Ze em 6.5, 8.95; poste em x 1, y 8.5)

// ---------- quarto: o ventilador chacoalha, Gabriel acorda com o sol (pausa g_acorda) e fala 1 na janela ----------
const QBED = [521.0, 1.35], QWIN = [522.05, 2.45], FAN = [521.3, .2];
const fanSpr = (n, k = 1) => SPR(n, 'fan', FAN, noise1(CLK * 30, 3) * 3 * k, noise1(CLK * 31, 4) * 2 * k, { rot: Math.sin(CLK * 40) * .8 * k, rotAt: [FAN[0], FAN[1], 0] });
GSH.g_acorda = [
  [0, { p: 'c1_quarto', dof: 1, cam: CAM('c1_quarto', [FAN[0], FAN[1], 1.0, 2.0, 0, 0], [FAN[0], FAN[1], 1.0, 2.15, 20, 0]),
    actors: (lt, T) => [fanSpr('c1_quarto', 1.3), GB(QBED, T, { ex: 'sleepy', dir: 1, turn: .35, p: SIT({ b: TG(18, -30), f: TG(30, -26) }), q: { blink: 1, tilt: 10, lean: 8 }, A: { autoTalk: 0, noBlink: 1 } })] }],
  [1.25, { p: 'c1_quarto', cam: CAM('c1_quarto', [QBED[0], QBED[1], 1.0, 1.55, -40, 0], [QBED[0], QBED[1], 1.0, 1.68, -20, 0]),
    actors: (lt, T) => { const st = lt > .35 && lt < 1.05; return [fanSpr('c1_quarto'), GB(QBED, T, { ex: lt < .35 ? 'sleepy' : lt < 1.05 ? 'tired' : 'hot', dir: 1, turn: .45,
      p: SIT(st ? POSE.stretch() : lt > 1.05 ? POSE.rub(lt) : {}), q: { blink: lt < .3 ? 1 : 0, tilt: st ? -6 : 4 }, A: { autoTalk: 0, noBlink: lt < .3 } })] },
    post: (lt) => { const a = .25 + .1 * Math.sin(lt * 3); X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createLinearGradient(W * .9, 0, W * .3, H); g.addColorStop(0, `rgba(255,236,170,${a})`); g.addColorStop(1, 'rgba(255,236,170,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() } }],
  [2.6, { p: 'c1_quarto', cam: CAM('c1_quarto', [521.4, 1.8, 1.0, 1.3, 0, 0], [521.8, 2.2, 1.0, 1.42, 30, 0]),
    actors: (lt, T) => [fanSpr('c1_quarto'), lt < .25 ? GB(QBED, T, { ex: 'hot', dir: 1, p: SIT() , A: { autoTalk: 0 } }) :
      WK('c1_quarto', 'gabriel', [QBED, [521.6, 2.0], QWIN], lt, .25, 1.35, T, { ex: 'hot', stop: () => POSE.push(), sdir: 1, A: { autoTalk: 0 } })],
    post: (lt) => { const k = clamp((lt - 1.3) / .2); if (k > 0) fill('#fff6d8', .55 * k * (1 - clamp((lt - 1.5) / .3))) } }],
];
// fala 1: na janela, olhando o ceu. Primeiro o ceu (o sol queimando), depois o rosto dele
S(LT(1) - .22, { p: 'c1_ceu', handheld: .3, cam: (lt) => [1500 + lt * 20, 520 - lt * 10, 1.55 + lt * .03], post: (lt) => { sunGlare(W * .68, H * .2, 1); heatFX(CLK, .3) } });
const QW = (z, dx = 0, dy = 0) => camOn('c1_quarto', QWIN[0], QWIN[1], 1.55, z, dx, dy);
S(wtt('Pelo', 11.7) - .2, { p: 'c1_quarto', dof: 1, cam: dolly(() => QW(2.1, -60, 20), () => QW(2.35, -40, 10)),
  actors: (lt, T) => [GB(QWIN, T, { dir: -1, turn: .55, ex: T > wtt('chuvinha', 13.4) - .3 ? 'hope' : 'tired', q: UP(.6), p: { b: [-12, -6], f: TG(40, -100) } })],
  post: (lt) => { X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(W * .75, H * .3, 0, W * .75, H * .3, W * .5); g.addColorStop(0, 'rgba(255,236,170,.32)'); g.addColorStop(1, 'rgba(255,236,170,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() } });

// ---------- sala: o telejornal (falas 2 a 7) ----------
const GTV = [498.75, 2.35], LTV = [500.75, 1.95], PASS = [504.6, 1.0];
const tvOn = (n) => (lt, T) => tvNews(n, T, 1);
GSH.g_sala = [[0, { p: 'c1_sala', cam: CAM('c1_sala', [498.3, 3.0, 1.0, 1.12, 60, 0], [498.3, 3.0, 1.0, 1.2, 30, 0]), under: tvOn('c1_sala'),
  actors: (lt, T) => [WK('c1_sala', 'gabriel', [[503.4, .8], [500.4, 1.9], GTV], lt, 0, 1.15, T, { ex: 'tired', sdir: -1, stop: () => POSE.idle() })] }]];
// fala 2: reporter na TV. Por cima do ombro do Gabriel ate a tela; depois o rosto dele
S(LT(2) - .15, { p: 'c1_sala', cam: CAM('c1_sala', [497.6, 3.6, 1.0, 1.35, 120, 0], [497.4, 3.83, .95, 2.0, 0, 0]), under: tvOn('c1_sala'),
  actors: (lt, T) => [GB(GTV, T, { dir: -1, turn: -.1, ex: 'neutral', q: { look: [-.6, -.1] } })] });
S(wtt('Especialistas', 18.6) - .25, { p: 'c1_sala2', dof: 1, cam: CAM('c1_sala2', [GTV[0], GTV[1], 1.55, 1.9, 40, 0], [GTV[0], GTV[1], 1.55, 2.2, 20, 10]),
  actors: (lt, T) => [GB(GTV, T, { dir: -1, turn: .7, ex: T > wtt('prolongar', 21.4) - .4 ? 'worried' : 'neutral', q: { look: [-.2, 0] } })],
  post: (lt) => { const f = .06 + .04 * noise1(CLK * 6, 2); fill('#9fc4ff', f) } });
// pausa g_volume: a mao no botao da TV, o volume sobe
GSH.g_volume = [[0, { p: 'c1_sala', dof: 1, cam: CAM('c1_sala', [497.4, 3.83, .9, 2.4, 40, 0], [497.4, 3.83, .9, 2.55, 40, 0]), under: tvOn('c1_sala'),
  actors: (lt, T) => [GB([498.2, 3.1], T, { dir: -1, turn: .1, ex: 'worried', p: POSE.reach(), A: { autoTalk: 0 } })],
  post: (lt) => { const k = clamp(lt / .5); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 8; i++) { const on = i < 3 + k * 5; X.fillStyle = on ? '#3ddc84' : 'rgba(255,255,255,.35)'; X.fillRect(W * .62 + i * 26, H * .74 - i * 6, 18, 20 + i * 6) } X.restore() } }]];
// fala 3: "Mae! Venha ver isso aqui!"
S(LT(3) - .15, { p: 'c1_sala', cam: CAM('c1_sala', [GTV[0], GTV[1], 1.4, 1.7, -40, 0], [GTV[0], GTV[1], 1.4, 1.82, -60, 0]), under: tvOn('c1_sala'),
  actors: (lt, T) => [GB(GTV, T, { dir: 1, turn: .45, ex: 'worried', p: lt > .2 ? { b: [-12, -6], f: TG(60, -132) } : POSE.idle() })] });
// fala 4: Dona Lucia vem da cozinha enxugando as maos no pano
S(LT(4) - .25, { p: 'c1_sala2', cam: CAM('c1_sala2', [502.6, 1.4, 1.2, 1.3, 0, 0], [501.6, 1.7, 1.2, 1.45, 0, 0]),
  actors: (lt, T) => [WK('c1_sala2', 'lucia', [PASS, LTV], lt, 0, 1.4, T, { ex: 'worried', wp: { hold: 'pano', f: TG(20, -50) }, sp: { hold: 'pano' }, stop: () => ({ b: TG(18, -48), f: TG(24, -52) }), sdir: -1 }),
    GB(GTV, T, { dir: -1, turn: .8, ex: 'worried' })] });
// fala 5: Gabriel aponta a TV
S(LT(5) - .15, { p: 'c1_sala', cam: CAM('c1_sala', [499.7, 2.2, 1.3, 1.45, 0, 0], [499.6, 2.2, 1.3, 1.55, -30, 0]), under: tvOn('c1_sala'),
  actors: (lt, T) => [GB(GTV, T, { dir: 1, turn: .4, ex: 'worried', p: T > wtt('seca', 29.4) - .3 ? POSE.point() : POSE.idle(), q: T > wtt('seca', 29.4) - .3 ? { b: [-12, -6], f: [150, -20] } : {} }),
    LC(LTV, T, { dir: -1, turn: .45, ex: 'worried', hold: 'pano', p: { b: TG(18, -48), f: TG(24, -52) } })] });
// fala 6: "Ave Maria..." (close nela)
S(LT(6) - .15, { p: 'c1_sala2', dof: 1, cam: CAM('c1_sala2', [LTV[0], LTV[1], 1.45, 2.0, 30, 0], [LTV[0], LTV[1], 1.45, 2.25, 10, 0]),
  actors: (lt, T) => [LC(LTV, T, { dir: -1, turn: .6, ex: T < wtt('Espero', 33.2) ? 'sad' : 'worried', hold: 'pano', p: T < wtt('Espero', 33.2) ? { over: 'both', b: TG(-10, -60), f: TG(12, -64) } : { b: TG(18, -48), f: TG(24, -52) } })] });
// fala 7: "Tambem espero. Mas acho melhor a gente comecar a economizar agua."
S(LT(7) - .15, { p: 'c1_sala', dof: 1, cam: CAM('c1_sala', [GTV[0], GTV[1], 1.5, 2.05, -70, 0], [GTV[0], GTV[1], 1.5, 2.3, -90, 0]), under: tvOn('c1_sala'),
  actors: (lt, T) => [GB(GTV, T, { dir: 1, turn: .5, ex: T > wtt('economizar', 37.9) - .4 ? 'determined' : 'worried' }), LC(LTV, T, { dir: -1, turn: .35, ex: 'worried', hold: 'pano' })] });

// ---------- rua: Seu Ze na calcada se abanando com o papelao (falas 8 a 12) ----------
const ZCH = [6.5, 8.95], ZSIT = [6.5, 8.78], GZE = [5.2, 8.1], GZER = [5.42, 7.54], GDOOR = [-1.6, 9.6];
const zeSit = (T, o = {}) => ZE(ZSIT, T, { dir: -1, turn: .5, ex: 'hot', ...o, p: o.p || SIT(o.fan === 0 ? {} : abana(CLK, o.fan ?? 1)), q: { ...(o.q || {}) } });
const zeHot = (n) => (lt, T) => { const p = proj(n, ZSIT[0] + .3, ZSIT[1], 1.55); hotMarks(...scrP(p), CLK, .8, 1) };
function scrP(p) { const m = X.getTransform(); return [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f] }
GSH.g_rua1 = [[0, { p: 'c1_rua', cam: CAM('c1_rua', [2.5, 9.3, 1.2, 1.25, 0, 0], [3.5, 9.3, 1.2, 1.4, 0, 0]),
  actors: (lt, T) => [...WALKERS('c1_rua', T, RUA_GENTE.slice(2)), zeSit(T, { A: { autoTalk: 0 } }), WK('c1_rua', 'gabriel', [GDOOR, [-1.4, 8.9], [3.0, 8.6], GZE], lt, .2, 2.2, T, { ex: 'neutral', sdir: 1 })],
  post: CALOR(.25) }]];
// os closes da calcada abrem um pouco (o chapeu do Seu Ze nao pode ser cortado)
const ZK = (k) => [k[0], k[1], k[2] + .12, Math.max(1.05, k[3] * .86), k[4], k[5]], CAMZ = (k0, k1 = k0) => CAM('c1_ze', ZK(k0), ZK(k1));
const ZC = (z, dx = 0, dy = 0) => camOn('c1_ze', ZSIT[0] - .4, ZSIT[1], 1.2, z * .9, dx, dy);
S(LT(8) - .15, { p: 'c1_ze', cam: dolly(() => ZC(1.5, 120, 0), () => ZC(1.85, 80, -20)), actors: (lt, T) => [zeSit(T, { q: { sweat: 1 } })], over: zeHot('c1_ze'), post: CALOR(.3) });
S(LT(9) - .15, { p: 'c1_zerev', dof: 1, cam: CAM('c1_zerev', [GZER[0], GZER[1], 1.58, 1.2, 0, 0], [GZER[0], GZER[1], 1.58, 1.3, -20, 0]),
  actors: (lt, T) => [GB(GZER, T, { dir: 1, turn: .6, ex: 'smile', p: { b: [-12, -6], f: TG(40, -80) } })], post: CALOR(.2) });
S(LT(10) - .15, { p: 'c1_ze', cam: CAMZ([5.85, 8.5, 1.1, 1.3, 0, 0], [5.85, 8.5, 1.1, 1.38, 20, 0]),
  actors: (lt, T) => { const nada = T < wtt('Ô', 49.4) - .1; return [zeSit(T, { ex: nada ? 'annoyed' : 'hot', fan: nada ? 0 : 1.4, p: nada ? SIT(POSE.shrug()) : undefined, q: { sweat: 1 } }), GB(GZE, T, { dir: 1, turn: .4, ex: 'smile' })] },
  over: zeHot('c1_ze'), post: CALOR(.3) });
S(wtt('chuvada', 52.5) - .5, { p: 'c1_ze', dof: 1, cam: CAMZ([ZSIT[0], ZSIT[1], 1.3, 2.1, 0, 0], [ZSIT[0], ZSIT[1], 1.3, 2.3, 0, 10]),
  actors: (lt, T) => [zeSit(T, { ex: 'angry', fan: 2, q: { sweat: 1 } })], over: zeHot('c1_ze'), post: CALOR(.3) });
GSH.g_ri10 = [[0, { p: 'c1_zerev', dof: 1, cam: CAM('c1_zerev', [GZER[0], GZER[1], 1.58, 1.3, -10, 0], [GZER[0], GZER[1], 1.58, 1.38, -10, 0]),
  actors: (lt, T) => [GB(GZER, T, { dir: 1, turn: .6, q: riso(lt), A: { autoTalk: 0 } })], post: CALOR(.2) }]];
S(LT(11) - .15, { p: 'c1_rua', cam: CAM('c1_rua', [5.6, 8.8, 1.1, 1.9, 0, 0], [5.6, 8.8, 1.1, 2.02, -30, 0]),
  actors: (lt, T) => [zeSit(T, { q: { sweat: 1 } }), GB(GZE, T, { dir: 1, turn: .35, ex: 'smile', p: POSE.stop() })], post: CALOR(.25) });
const CHUR = wtt('churrasqueira', 63.4);
S(LT(12) - .15, { p: 'c1_ze', dof: 1, cam: CAMZ([ZSIT[0], ZSIT[1], 1.2, 1.75, 40, 0], [ZSIT[0], ZSIT[1], 1.2, 2.0, 20, 0]),
  actors: (lt, T) => [zeSit(T, { ex: T > CHUR - .3 ? 'shock' : 'annoyed', fan: T > CHUR - .3 ? 2.2 : 1, q: { sweat: 1 } })], over: zeHot('c1_ze'),
  post: (lt, T) => { heatFX(CLK, .3 + .3 * clamp((T - CHUR) / .3)); if (T > CHUR) pop(T - CHUR, W * .62, H * .26, 'FSSSS!', { col: '#ff7a1f' }) } });
GSH.g_fim1 = [[0, { p: 'c1_rua', cam: CAM('c1_rua', [3.5, 9.0, 1.2, 1.55, 0, 0], [3.0, 9.0, 1.2, 1.3, 0, 0]),
  actors: (lt, T) => [...WALKERS('c1_rua', T, RUA_GENTE.slice(2)), zeSit(T, { fan: 1.3, A: { autoTalk: 0 } }), GB(GZE, T, { dir: 1, turn: .4, q: riso(lt, .6), A: { autoTalk: 0 } })],
  post: CALOR(.25), fout: .35 }]];

// ---------- DIA 7: o termometro, o calor e o ventilador do Seu Ze (falas 13 a 21) ----------
dayShot(7, { p: 'c1_termo', cam: CAM('c1_termo', [13.2, -.7, 3.2, 1.15, 0, 60], [13.2, -.7, 3.2, 1.3, 0, 40]), post: (lt) => heatFX(CLK, .5) });
const termoGlow = (lt) => { const p = scrP(proj('c1_termo', 13.2, -.59, 3.25)); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], 220); g.addColorStop(0, `rgba(255,110,40,${.35 + .1 * Math.sin(CLK * 6)})`); g.addColorStop(1, 'rgba(255,110,40,0)'); X.fillStyle = g; X.fillRect(p[0] - 220, p[1] - 220, 440, 440); X.restore() };
S(LT(13) - .15, { p: 'c1_termo', cam: CAM('c1_termo', [13.2, -.7, 3.25, 1.6, 0, 0], [13.2, -.7, 3.25, 2.4, 0, 0]), over: termoGlow, post: (lt) => heatFX(CLK, .55) });
const GENTE7 = [['mor1', 11, .2, 'hot', 'papelao', (t) => abana(t)], ['mor6', 16.5, -.4, 'hot', null, (t) => POSE.handsHead()], ['mor3', 2.5, 9.1, 'hot', 'papelao', (t) => abana(t + 1)], ['mor4', 19.5, 9.0, 'tired', null, null]];
S(wtt('marcavam', 68.1) - .2, { p: 'c1_rua', cam: CAM('c1_rua', [8, 6, 1.2, 1.12, 0, 0], [8, 6, 1.2, 1.2, 40, 0]),
  actors: (lt, T) => [...GENTE7.map(([ch, x, y, ex, hold, pf], i) => A(ch, [x, y], pose(pf ? pf(CLK) : POSE.idle(), { ex, turn: .5 }, hold ? { hold } : {}), { T, dir: i % 2 ? -1 : 1, autoTalk: 0, seed: 40 + i })),
    zeSit(T, { hold: 'ventilador', fan: 0, p: SIT({ b: TG(20, -36), f: TG(36, -40) }), ex: 'annoyed', A: { autoTalk: 0 } })], post: (lt) => heatFX(CLK, .55) });
const zeFan = (T, o = {}) => zeSit(T, { fan: 0, p: SIT({ b: TG(22, -38), f: TG(40, -44), hold: 'ventilador' }), ...o });
GSH.g_anda7 = [[0, { p: 'c1_rua', cam: CAM('c1_rua', [2.0, 9.0, 1.2, 1.4, 0, 0], [4.0, 9.0, 1.2, 1.55, 0, 0]),
  actors: (lt, T) => [zeFan(T, { ex: 'annoyed', A: { autoTalk: 0 } }), WK('c1_rua', 'gabriel', [[-1.2, 8.8], GZE], lt, 0, 1.5, T, { ex: 'hot', sdir: 1 })], post: CALOR(.45) }]];
S(LT(14) - .15, { p: 'c1_zerev', cam: CAM('c1_zerev', [GZER[0], GZER[1], 1.55, 1.06, 30, 0], [GZER[0], GZER[1], 1.55, 1.16, 0, 0]),
  actors: (lt, T) => [GB(GZER, T, { dir: 1, turn: .55, ex: 'confused', p: { b: [-12, -6], f: TG(50, -60) } })], post: CALOR(.4) });
S(LT(15) - .15, { p: 'c1_ze', dof: 1, cam: CAMZ([ZSIT[0], ZSIT[1], .9, 1.9, 0, 0], [ZSIT[0], ZSIT[1], 1.0, 2.15, 0, 0]),
  actors: (lt, T) => [zeFan(T, { ex: 'annoyed', q: { look: [-.2, .6], sweat: 1 } })], over: zeHot('c1_ze'), post: CALOR(.4) });
S(LT(16) - .1, { p: 'c1_zerev', dof: 1, cam: CAM('c1_zerev', [GZER[0], GZER[1], 1.58, 1.3, 0, 0], [GZER[0], GZER[1], 1.58, 1.42, 0, 0]),
  actors: (lt, T) => [GB(GZER, T, { dir: 1, turn: .6, ex: 'confused', q: { tilt: 8 } })], post: CALOR(.4) });
const DESIST = wtt('desistiu', 77.9);
S(LT(17) - .15, { p: 'c1_ze', cam: CAMZ([5.85, 8.5, 1.1, 1.45, 0, 0], [5.85, 8.5, 1.1, 1.55, 0, 0]),
  actors: (lt, T) => [zeFan(T, { ex: T > DESIST - .2 ? 'sad' : 'annoyed', q: { sweat: 1 } }), GB(GZE, T, { dir: 1, turn: .4, ex: T > DESIST + .3 ? 'smile' : 'confused' })], post: CALOR(.4) });
GSH.g_vent = [[0, { p: 'c1_ze', dof: 1, cam: CAMZ([ZSIT[0] - .1, ZSIT[1], .75, 2.5, 0, 0], [ZSIT[0] - .1, ZSIT[1], .75, 2.65, 0, 0]),
  actors: (lt, T) => [zeFan(T, { ex: 'annoyed', q: { look: [-.1, .7] }, A: { autoTalk: 0 } }), GB([5.25, 8.55], T, { dir: 1, turn: .3, ex: 'confused', p: POSE.chin(), q: { lean: 18, look: [.4, .6] }, A: { autoTalk: 0 } })],
  post: CALOR(.3) }]];
S(LT(18) - .15, { p: 'c1_zerev', dof: 1, cam: CAM('c1_zerev', [GZER[0], GZER[1], 1.55, 1.12, 20, 0], [GZER[0], GZER[1], 1.55, 1.22, 0, 0]),
  actors: (lt, T) => [GB(GZER, T, { dir: 1, turn: .55, ex: 'confused', p: POSE.point(), q: { lean: 10 } })], post: CALOR(.4) });
const APER = wtt('aperreado', 85.2);
S(LT(19) - .15, { p: 'c1_ze', cam: CAMZ([5.85, 8.5, 1.1, 1.3, 40, 0], [5.85, 8.5, 1.1, 1.42, 0, 0]),
  actors: (lt, T) => [zeFan(T, { ex: T > APER - .3 ? 'angry' : 'annoyed', p: T > wtt('calor', 82.6) && T < APER - .5 ? SIT({ b: TG(22, -38), f: TG(60, -150), hold: 'ventilador' }) : undefined, q: { sweat: 1 } }),
    GB(GZE, T, { dir: 1, turn: .4, ex: T > APER ? 'laugh' : 'smile', q: T > APER ? riso(T - APER, .5) : {} })], post: CALOR(.4) });
GSH.g_riem = [[0, { p: 'c1_ze', cam: CAMZ([5.85, 8.5, 1.1, 1.42, 0, 0], [5.85, 8.5, 1.1, 1.3, 0, 0]),
  actors: (lt, T) => [zeFan(T, { q: riso(lt + .4), A: { autoTalk: 0 } }), GB(GZE, T, { dir: 1, turn: .45, q: riso(lt), A: { autoTalk: 0 } })], post: CALOR(.35), fout: .3 }]];
// casa: Dona Lucia sobe na escada e olha a caixa d'agua; o nivel esta baixo (pausa g_caixa) e falas 20 e 21
const LESC = [540.55, 1.3], GQUI = [538.2, .4];
const luEsc = (T, o = {}) => LC(LESC, T, { dir: 1, turn: .2, ex: 'worried', p: { b: TG(30, -170), f: TG(46, -176) }, A: { z: 1.15 }, ...o });
GSH.g_caixa = [[0, { p: 'c1_quintal', cam: CAM('c1_quintal', [541.0, 2.2, 2.0, 1.4, 0, 0], [541.0, 2.2, 2.2, 1.55, 0, -20]), actors: (lt, T) => [luEsc(T, { A: { z: 1.15, autoTalk: 0 } })], post: CALOR(.25) }],
  [.7, { p: null, post: (lt, T, u) => caixaInsert(lt, .9, .38) }]];
S(LT(20) - .15, { p: 'c1_quintal', cam: CAM('c1_quintal', [539.6, 1.4, 1.6, 1.3, 0, 0], [539.6, 1.4, 1.6, 1.42, 0, 0]),
  actors: (lt, T) => [luEsc(T, { turn: .6, dir: -1, p: { b: TG(30, -150), f: TG(20, -40) } }), WK('c1_quintal', 'gabriel', [[535.4, -1.2], GQUI], lt, 0, 1.4, T, { ex: 'worried', sdir: 1 })], post: CALOR(.25) });
S(LT(21) - .15, { p: 'c1_quintal', dof: 1, cam: CAM('c1_quintal', [GQUI[0], GQUI[1], 1.5, 1.95, 30, 0], [GQUI[0], GQUI[1], 1.5, 2.15, 10, 0]),
  actors: (lt, T) => [GB(GQUI, T, { dir: 1, turn: .55, ex: 'determined', p: T > wtt('desperdiçar', 93.4) - .3 ? POSE.fist() : POSE.idle(), q: UP(.3) }), luEsc(T, { turn: .6, dir: -1 })], post: CALOR(.25) });

// ---------- DIA 15: o carro de som e o racionamento (falas 22 a 29) ----------
// carro de som (sprite 'carsom' na rua, parado em x ~2): entra pela direita e sai pela esquerda (dx em pixels do cenario)
const carSom = (n, k) => SPR(n, 'carsom', [2, 4], lerp(1900, -2300, k), 0, { sh: [-1.5, 5.5, 4.2, 2.4] });
dayShot(15, { p: 'c1_rua', cam: CAM('c1_rua', [4, 6, 1.4, 1.1, 0, 0], [4, 6, 1.4, 1.16, 0, 0]),
  actors: (lt, T) => [carSom('c1_rua', clamp(lt / 6.5))], post: CALOR(.3) });
const CS0 = GAT('g_d15');
S(LT(22) - .15, { p: 'c1_rua', cam: CAM('c1_rua', [3, 6, 1.4, 1.16, 0, 0], [1, 7, 1.4, 1.3, 0, 0]),
  actors: (lt, T) => [carSom('c1_rua', clamp((lt + 2.4) / 6.5)), ...WALKERS('c1_rua', T, RUA_GENTE.slice(0, 2))],
  over: (lt) => { const k = clamp((lt + 2.4) / 6.5), p = proj('c1_rua', 2.5, 4.0, 2.3); radioWaves(...scrP([p[0] + lerp(1900, -2300, k), p[1]]), CLK, .9, 1.3) }, post: CALOR(.3) });
S(wtt('racionamento', 99.2) - .45, { p: 'c1_rua', cam: CAM('c1_rua', [1, 8.36, 1.7, 2.6, 0, 0], [1, 8.36, 1.7, 3.0, 0, 0]),
  over: (lt) => racionamento('c1_rua', 1), post: CALOR(.2) });
// cozinha: baldes e galoes enfileirados (sprite 'baldes')
const LCOZ = [507.7, 2.35], GCOZ = [506.0, 1.4], ZDOOR = [511.6, 2.0];
const baldes = (n) => SPR(n, 'baldes', [507.9, 3.0]);
S(LT(23) - .15, { p: 'c1_coz', cam: CAM('c1_coz', [507.4, 2.0, 1.1, 1.2, 0, 0], [507.2, 2.0, 1.1, 1.32, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), LC(LCOZ, T, { dir: -1, turn: .3, ex: 'neutral', p: lt < 1.5 ? POSE.grabLow() : POSE.idle(), hold: lt < 1.5 ? 'balde' : null }),
    WK('c1_coz', 'gabriel', [[503.6, 1.0], GCOZ], lt, 0, 1.2, T, { ex: 'neutral', sdir: 1 })] });
const PONTOS = [['beber', 105.9], ['cozinhar', 106.4], ['banho', 107.3]];
S(LT(24) - .15, { p: 'c1_coz', dof: 1, cam: CAM('c1_coz', [LCOZ[0], LCOZ[1], 1.3, 1.9, -60, 0], [LCOZ[0], LCOZ[1], 1.3, 2.1, -80, 0]),
  actors: (lt, T) => { const k = PONTOS.filter(([w, t]) => T > wtt(w, t) - .2).length; return [baldes('c1_coz'),
    LC(LCOZ, T, { dir: k ? 1 : -1, turn: .4, ex: T > wtt('Nada', 108.6) - .2 ? 'stern' : 'neutral', p: k && T < wtt('Nada', 108.6) - .2 ? { b: [-12, -6], f: [100 + k * 8, 30 - k * 12] } : T > wtt('Nada', 108.6) - .2 ? POSE.stop() : POSE.idle() })] } });
S(LT(25) - .1, { p: 'c1_coz', cam: CAM('c1_coz', [GCOZ[0], GCOZ[1], 1.3, 1.75, 40, 0], [GCOZ[0], GCOZ[1], 1.3, 1.85, 40, 0]),
  actors: (lt, T) => [baldes('c1_coz'), GB(GCOZ, T, { dir: 1, turn: .5, ex: 'smile', p: { b: [-12, -6], f: TG(30, -100) } }), LC(LCOZ, T, { dir: -1, turn: .3, ex: 'neutral' })] });
// Seu Ze aparece na porta do quintal com a caneca vazia
const zeDoor = (T, o = {}) => ZE([511.2, 2.0], T, { dir: -1, turn: .5, ex: 'sad', hold: 'caneca', p: { b: [-12, -6], f: TG(40, -70) }, ...o });
GSH.g_zeporta = [[0, { p: 'c1_coz', cam: CAM('c1_coz', [510.6, 2.0, 1.2, 1.5, 0, 0], [510.8, 2.0, 1.2, 1.7, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), WK('c1_coz', 'ze', [[512.6, 2.0], [511.2, 2.0]], lt, 0, .8, T, { ex: 'sad', wp: { hold: 'caneca' }, sdir: -1, stop: () => ({ b: [-12, -6], f: TG(40, -70), hold: 'caneca' }) }),
    LC(LCOZ, T, { dir: 1, turn: .4, ex: 'neutral', A: { autoTalk: 0 } })] }]];
S(LT(26) - .15, { p: 'c1_coz', dof: 1, cam: CAM('c1_coz', [511.2, 2.0, 1.4, 2.1, 0, 0], [511.2, 2.0, 1.4, 2.3, 0, 0]),
  actors: (lt, T) => [zeDoor(T, { ex: 'sad', q: { tilt: 8 } })] });
S(LT(27) - .1, { p: 'c1_coz', cam: CAM('c1_coz', [508.6, 1.8, 1.2, 1.35, 0, 0], [508.8, 1.8, 1.2, 1.45, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), GB([508.4, 1.2], T, { dir: 1, turn: .4, ex: 'confused' }), LC(LCOZ, T, { dir: 1, turn: .4, ex: 'neutral' }), zeDoor(T)] });
const ESPIR = wtt('espirrar', 119.4);
S(LT(28) - .15, { p: 'c1_coz', dof: 1, cam: CAM('c1_coz', [511.2, 2.0, 1.35, 1.95, -30, 0], [511.2, 2.0, 1.35, 2.2, -30, 0]),
  actors: (lt, T) => { const banho = T > wtt('copo', 117.9) - .2 && T < ESPIR - .3;
    return [zeDoor(T, { ex: banho ? 'deadpan' : T > ESPIR ? 'shock' : 'sad', p: banho ? { b: [-12, -6], f: TG(30, -190), hold: 'caneca' } : { b: [-12, -6], f: TG(40, -70), hold: 'caneca' }, q: T > ESPIR && T < ESPIR + .4 ? { squash: -.6, tilt: -12 } : {} })] },
  over: (lt, T) => { if (T > wtt('copo', 117.9) - .2 && T < ESPIR - .3) { const p = scrP(proj('c1_coz', 511.2, 2.0, 1.95)); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = '#7cc4ff'; X.lineWidth = 5; for (let i = 0; i < 5; i++) { const u = ((CLK * 2 + i / 5) % 1); X.globalAlpha = 1 - u; X.beginPath(); X.moveTo(p[0] - 20 + i * 10, p[1] + u * 120); X.lineTo(p[0] - 20 + i * 10, p[1] + u * 120 + 14); X.stroke() } X.restore() } } });
GSH.g_copo = [[0, { p: 'c1_coz', cam: CAM('c1_coz', [510.6, 2.1, 1.1, 1.75, 0, 0], [510.6, 2.1, 1.1, 1.9, 0, 0]),
  actors: (lt, T) => { const k = clamp((lt - .3) / 1.2); return [LC([510.4, 2.1], T, { dir: 1, turn: .3, ex: 'smile', p: { b: [-12, -6], f: TG(60, -60), hold: 'galaoCheio' }, q: { lean: 6 }, A: { autoTalk: 0 } }),
    zeDoor(T, { ex: k > .5 ? 'happy' : 'sad', p: { b: [-12, -6], f: TG(50, -60), hold: 'caneca' }, A: { autoTalk: 0 } })] },
  over: (lt) => { const k = clamp((lt - .3) / 1.2); if (k > 0 && k < 1) { const p = scrP(proj('c1_coz', 510.85, 2.05, 1.05)); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = '#7cc4ff'; X.lineWidth = 7; X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(p[0] + 8, p[1] + 50); X.stroke(); X.restore() } } }]];
const BOLSO = wtt('bolso', 130.2);
S(LT(29) - .15, { p: 'c1_coz', cam: CAM('c1_coz', [510.8, 2.0, 1.2, 1.6, 0, 0], [510.8, 2.0, 1.2, 1.75, 30, 0]),
  actors: (lt, T) => [zeDoor(T, { ex: T < wtt('Porque', 124.6) ? 'happy' : T > BOLSO - .8 ? 'sad' : 'neutral', p: T < wtt('Porque', 124.6) ? { over: 'both', b: TG(4, -100), f: TG(10, -104), hold: 'canecaCafe' } : T > BOLSO - .8 ? { b: TG(-30, -20), f: TG(30, -18) } : { b: [-12, -6], f: TG(40, -70), hold: 'caneca' } }),
    LC([510.3, 2.2], T, { dir: 1, turn: .35, ex: 'smile' })],
  over: (lt, T) => { if (T > BOLSO - .7) { const p = scrP(proj('c1_coz', 511.2, 2.0, .85)); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#e9e1cf'; outl(4); for (const s of [-1, 1]) { X.beginPath(); X.ellipse(p[0] + s * 46, p[1] + 10, 16, 22, 0, 0, 7); X.fill(); X.stroke() } X.restore() } } });
GSH.g_fim15 = [[0, { p: 'c1_coz', cam: CAM('c1_coz', [509, 2, 1.2, 1.3, 0, 0], [509, 2, 1.2, 1.18, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), LC([510.3, 2.2], T, { dir: 1, turn: .35, q: riso(lt, .5), A: { autoTalk: 0 } }), zeDoor(T, { ex: 'smile', A: { autoTalk: 0 } })], fout: .3 }]];
