// ===================== PARTE 4: DIA 210, 240, 270 E 300 (falas 99 a 134) =====================
// Dia 210: a estrada (l1_est*, so Gabriel e Seu Ze) e Santa Esperanca abandonada (c3_rua, c3_rua2, c3_sala com o lencol no sofa).
// Dia 240 a 300: Lagoa Nova seca (l2_*): poco, terreiro com a carroca (sprite 'carroca'), casa por dentro, roca e a cerca.

// ---------- DIA 210: a volta a Santa Esperanca ----------
// os dois andando pela estrada (sem carga: vao buscar as coisas)
function duoW(n, T, lt, y0, o = {}) {
  return [['gabriel', 0, 0], ['ze', 1.3, .45]].map(([ch, back, dx]) => { const y = yW(lt, y0, .85) + back, at = [roadX(y) + dx, y];
    return A(ch, at, pose(walkPose(CLK * .85 / .98 * (ch == 'ze' ? .85 : 1) + back, 1), { ex: (o.ex && o.ex[ch]) || 'neutral' }, ch == 'ze' ? { lean: 6, tilt: 4 } : {}, (o.q && o.q[ch]) || {}),
      { T, dir: sdir(n, [at[0], at[1] + 1], at), ...((o.A && o.A[ch]) || {}) });
  });
}
dayShot(210, { p: 'l1_estlong', cam: CAM('l1_estlong', [1001, 22, 1.4, 1.12, 0, 0], [1001, 22, 1.4, 1.2, 0, 0]),
  actors: (lt, T) => duoW('l1_estlong', T, lt, 34, { A: { gabriel: { autoTalk: 0 }, ze: { autoTalk: 0 } } }), post: (lt) => { sunGlare(W * .5, H * .05, .7); heatFX(CLK, .55) } });
S(LT(99) - .15, { p: 'l1_estlong', cam: CAM('l1_estlong', [1001, 24, 1.4, 1.2, 0, 0], [1001, 14, 1.4, 1.5, 0, 0]),
  actors: (lt, T) => duoW('l1_estlong', T, lt, 31), post: (lt) => { sunGlare(W * .5, H * .05, .7); heatFX(CLK, .55) } });
S(wtt('pertences', 414.2) - .4, { p: 'l1_estlado', cam: dolly(() => EL(3.5, 1.4, 120), () => EL(1.5, 1.5, -60)), actors: (lt, T) => duoW('l1_estlado', T, lt, 4.5), post: POEIRA(.35, -.6) });
// falas 100 a 104: conversa andando (a camera vai junto)
S(LT(100) - .15, { p: 'l1_estlado', dof: 1, cam: (lt) => EL(yW(lt, 2.5, .85) + 1.3, 2.1, 0),
  actors: (lt, T) => duoW('l1_estlado', T, lt, 2.5, { ex: { ze: 'worried', gabriel: 'neutral' } }), post: POEIRA(.3, -.6) });
S(LT(101) - .1, { p: 'l1_estbaixo', cam: CAM('l1_estbaixo', [1000.8, 1, 1.2, 1.35, 0, 0], [1000.8, 1, 1.2, 1.45, 0, 0]),
  actors: (lt, T) => duoW('l1_estbaixo', T, lt, 4.4, { ex: { gabriel: 'confused' }, q: { gabriel: { look: [.5, 0] } } }), post: (lt) => heatFX(CLK, .5) });
S(LT(102) - .1, { p: 'l1_estlado', dof: 1, cam: (lt) => EL(yW(lt, -.5, .85) + 1.3, 2.3, 0),
  actors: (lt, T) => duoW('l1_estlado', T, lt, -.5, { ex: { ze: 'stern', gabriel: 'neutral' } }), post: POEIRA(.3, -.6) });
S(LT(103) - .1, { p: 'l1_estlado', dof: 1, cam: (lt) => EL(yW(lt, -2.4, .85), 2.3, 0),
  actors: (lt, T) => duoW('l1_estlado', T, lt, -2.4, { ex: { gabriel: 'smile', ze: 'stern' }, q: { gabriel: { look: [.6, 0] } } }), post: POEIRA(.3, -.6) });
const DIGN = wtt('acabando', 427.9);
S(LT(104) - .1, { p: 'l1_estlado', cam: (lt) => EL(yW(lt, -3.5, .85) + .7, 1.85, 0),
  actors: (lt, T) => duoW('l1_estlado', T, lt, -3.5, { ex: { ze: 'sorrow', gabriel: T > DIGN ? 'laugh' : 'smile' },
    q: { ze: { over: 'both', b: TG(-6, -120, -1), f: TG(8, -126, 1), tilt: 10 }, gabriel: T > DIGN ? riso(T - DIGN, .6) : {} } }), post: POEIRA(.3, -.6) });

// Santa Esperanca abandonada: poeira e vento na rua vazia
const VENTO = (a = 1) => (lt, T) => { dustFX(CLK, .9 * a, 1.6); heatFX(CLK, .2) };
GSH.g_cidade = [[0, { p: 'c3_rua', handheld: .2, cam: CAM('c3_rua', [-2, 6, 1.6, 1.08, 0, 0], [-1, 6.5, 1.6, 1.2, 0, 0]),
  actors: (lt, T) => [WK('c3_rua', 'gabriel', [[-8.2, 5.4], [-4.6, 7.4]], lt, 0, 2.6, T, { ex: 'sad' }), WK('c3_rua', 'ze', [[-9.6, 5.0], [-6.0, 7.0]], lt, 0, 2.6, T, { ex: 'sad', rate: .85 })], post: VENTO(1) }]];
S(LT(105) - .15, { p: 'c3_rua2', handheld: .2, cam: CAM('c3_rua2', [8, 6, 2.0, 1.1, 120, 0], [6, 6, 2.0, 1.2, -60, 0]), post: VENTO(.9) });
S(wtt('casas', 432.4) - .35, { p: 'c3_rua', cam: CAM('c3_rua', [-1.6, 9.0, 1.4, 1.4, 0, 0], [-1.6, 9.0, 1.4, 1.55, 40, 0]),
  actors: (lt, T) => [GB([-2.6, 8.0], T, { dir: 1, turn: -.3, ex: 'sad', q: { look: [.7, -.2] }, A: { autoTalk: 0 } }), ZE([-3.8, 7.6], T, { dir: 1, turn: .2, ex: 'sorrow', A: { autoTalk: 0 } })], post: VENTO(.8) });
// dentro da casa: o quadro da familia na parede (quadroF em 499.3, 4.56, 2.1); Seu Ze fica na porta da rua (493.95, 1.0)
const QF = [499.3, 3.92], ZPT = [494.7, 1.05];
const SALA_OCC = occDepth('c3_sala', [[497.35, 499.85, -.1, 1.1, 0, 1.0]]);   // sofa com lencol: cobre quem passa atras dele
const tiraQuadro = (n, k) => { if (k <= 0) return; X.save(); X.globalAlpha = k;   // tira o quadro: fica a marca limpa na parede empoeirada
  onQuad(n, [499.05, 4.535, 2.3], [499.55, 4.535, 2.3], [499.05, 4.535, 1.9], 50, 40, (g, w, h) => { g.fillStyle = '#efe6c8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,100,70,.5)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2) }); X.restore() };
const PEGA = 2.0;   // instante (na pausa g_foto) em que ele tira a foto da parede
GSH.g_foto = [[0, { p: 'c3_sala', occ: SALA_OCC, cam: CAM('c3_sala', [498.0, 3.0, 1.2, 1.12, 0, 0], [499.0, 3.4, 1.4, 1.35, 0, 0]),
  under: (lt) => tiraQuadro('c3_sala', clamp((lt - PEGA) / .2)),
  actors: (lt, T) => [lt < 1.5 ? WK('c3_sala', 'gabriel', [[494.9, 1.1], [497.2, 2.6], QF], lt, 0, 1.5, T, { ex: 'sad', sdir: 1 }) :
    GB(QF, T, { dir: 1, ex: 'moved', p: lt < PEGA ? { over: 'both', b: TG(10, -250, -1), f: TG(26, -250, 1), back: 1 } : { over: 'both', b: TG(-2, -104, -1), f: TG(28, -110, 1), hold: 'foto', back: lt < PEGA + .5 ? 1 : 0 }, turn: lt < PEGA + .5 ? 0 : .5, A: { autoTalk: 0 } })] }],
  [2.7, { p: 'c3_sala', occ: SALA_OCC, dof: 1, cam: CAM('c3_sala', [QF[0], QF[1], 1.5, 2.1, 0, 0], [QF[0], QF[1], 1.5, 2.3, 0, 0]), under: (lt) => tiraQuadro('c3_sala', 1),
    actors: (lt, T) => [GB(QF, T, { dir: -1, turn: .55, ex: 'moved', hold: 'foto', p: { over: 'both', b: TG(-2, -104, -1), f: TG(28, -110, 1) }, q: { look: [.3, .6], tears: .3 }, A: { autoTalk: 0 } })] }]];
const fotoNaMao = (T, o = {}) => GB(QF, T, { dir: -1, turn: .55, ex: 'moved', hold: 'foto', p: { over: 'both', b: TG(-2, -104, -1), f: TG(28, -110, 1) }, q: { look: [.3, .6] }, ...o });
S(LT(106) - .15, { p: 'c3_sala', occ: SALA_OCC, cam: CAM('c3_sala', [496.6, 2.4, 1.3, 1.08, 0, 0], [496.6, 2.4, 1.3, 1.16, 0, 0]), under: (lt) => tiraQuadro('c3_sala', 1),
  actors: (lt, T) => [ZE(ZPT, T, { dir: 1, turn: .4, ex: 'worried', p: { b: [-12, -6], f: TG(40, -150) } }), fotoNaMao(T, { ex: 'sad' })], post: VENTO(.25) });
S(LT(107) - .15, { p: 'c3_sala', occ: SALA_OCC, dof: 1, cam: CAM('c3_sala', [QF[0], QF[1], 1.5, 2.25, 0, 0], [QF[0], QF[1], 1.5, 2.4, 0, 0]), under: (lt) => tiraQuadro('c3_sala', 1),
  actors: (lt, T) => [fotoNaMao(T, { ex: 'moved', q: { look: [-.6, 0], tears: .5 } })],
  post: (lt) => photoInsert(lt - .55, LE(107) - LT(107) + .1, { sepia: 1, caption: 'eu, a mãe e o meu pai' }) });
S(LT(108) - .15, { p: 'c3_sala', occ: SALA_OCC, dof: 1, cam: CAM('c3_sala', [ZPT[0], ZPT[1], 1.5, 2.0, 0, 0], [ZPT[0], ZPT[1], 1.5, 2.15, 0, 0]),
  actors: (lt, T) => [ZE(ZPT, T, { dir: 1, turn: .5, ex: T > wtt('Tem', 440.5) - .2 ? 'sorrow' : 'smile', p: { b: [-12, -6], f: TG(50, -90) } })], post: VENTO(.25) });
S(wtt('Tem', 440.5) - .2, { p: 'c3_sala', occ: SALA_OCC, dof: 1, cam: CAM('c3_sala', [QF[0], QF[1], 1.5, 2.0, 0, 0], [QF[0], QF[1], 1.5, 2.12, 0, 0]), under: (lt) => tiraQuadro('c3_sala', 1),
  actors: (lt, T) => [fotoNaMao(T, { ex: 'moved', A: { autoTalk: 0 } })] });
// pausa g_guarda: ele guarda a foto no bolso da camisa, com cuidado
GSH.g_guarda = [[0, { p: 'c3_sala', occ: SALA_OCC, dof: 1, cam: CAM('c3_sala', [QF[0], QF[1], 1.3, 1.9, 0, 0], [QF[0], QF[1], 1.3, 1.75, 0, 0]), under: (lt) => tiraQuadro('c3_sala', 1),
  actors: (lt, T) => [GB(QF, T, { dir: -1, turn: .5, ex: lt > 1.0 ? 'determined' : 'moved', hold: lt < 1.0 ? 'foto' : null,
    p: lt < 1.0 ? { over: 'both', b: TG(-4, -140, -1), f: TG(lerp(30, 6, clamp(lt / 1.0)), lerp(-150, -118, clamp(lt / 1.0)), 1) } : POSE.chest(), A: { autoTalk: 0 } })], fout: .4 }]];

// ---------- DIA 240: a pior fase ----------
// o terreiro (l2_praca, camera em 9, -9 olhando para -4, 6): a carroca de uma familia indo embora (sprite em 3.5, -4.5)
const CAR0 = [3.5, -4.5], CARD = [-.76, -.65];   // a carroca anda de lado (sem mudar de tamanho), saindo pela esquerda
const carroca = (n, d) => { const a = proj(n, CAR0[0], CAR0[1]), b = proj(n, CAR0[0] + CARD[0] * d, CAR0[1] + CARD[1] * d);
  return SPR(n, 'carroca', CAR0, b[0] - a[0], b[1] - a[1], { sh: [CAR0[0] - 1.2, CAR0[0] + 1.2, CAR0[1], 1.4] }) };
const familia = (n, T, d) => [['mor3', -1.5, .1, 'sad', 'trouxa'], ['mor8', .2, -.85, 'sad', 'bolsa'], ['kid1', .9, -.9, 'sad', null]].map(([ch, ox, oy, ex, hold], i) => {
  const at = [CAR0[0] + ox + CARD[0] * d, CAR0[1] + oy + CARD[1] * d];
  return A(ch, at, pose(walkPose(CLK * .7 / .98 + i * .4, 1), { ex }, hold ? { hold } : {}), { T, dir: -1, autoTalk: 0, seed: 40 + i * 3 }) });
const CARV = .55;   // m/s
const CAR_T0 = wtt('algumas', 448.5) - .3;   // a carroca comeca a andar quando a narracao fala das familias
dayShot(240, { p: 'l2_poco', cam: CAM('l2_poco', [0, .5, 1.0, 1.12, 0, 0], [0, .5, 1.0, 1.2, 0, 0]), actors: (lt, T) => frontY(EXTRAS('l2_poco', T, POVO2.slice(0, 3))), post: POEIRA(.35) });
S(LT(109) - .15, { p: 'l2_pocodent', handheld: .15, cam: CAM('l2_pocodent', [0, 1.0, -3, 1.05, 0, 0], [0, 1.0, -3, 1.3, 0, 0]), over: (lt) => cordaPoco('l2_pocodent', lt, 3.4, 8.5) });
S(CAR_T0, { p: 'l2_praca', cam: CAM('l2_praca', [2.6, -4.0, 1.4, 1.25, 0, 0], [1.4, -5.0, 1.4, 1.3, 0, 0]),
  actors: (lt, T) => { const d = lt * CARV; return [carroca('l2_praca', d), ...familia('l2_praca', T, d)] }, post: POEIRA(.4, -.8) });
const ANT = [6.4, -6.8], GBT = [7.8, -6.7];   // Antonio e Gabriel olhando a familia partir (perto da camera)
GSH.g_carroca = [[0, { p: 'l2_praca', cam: CAM('l2_praca', [4.6, -5.2, 1.4, 1.2, 0, 0], [4.6, -5.2, 1.4, 1.3, 0, 0]),
  actors: (lt, T) => { const d = (LE(109) - CAR_T0) * CARV + lt * CARV; return [carroca('l2_praca', d), ...familia('l2_praca', T, d),
    AT(ANT, T, { dir: -1, turn: -.2, ex: 'sorrow', A: { autoTalk: 0 } }), WK('l2_praca', 'gabriel', [[8.4, -7.6], GBT], lt, .2, 1.6, T, { ex: 'sad', sdir: -1 })] }, post: POEIRA(.35, -.8) }]];
const carDepois = (T) => (LE(109) - CAR_T0) * CARV + gapD('g_carroca') * CARV + (T - LE(109)) * CARV;
const praca2 = (T, o = {}) => { const d = carDepois(T); return [carroca('l2_praca', d), ...familia('l2_praca', T, d), AT(ANT, T, { dir: -1, turn: -.1, ex: 'worried', ...(o.a || {}) }), GB(GBT, T, { dir: -1, turn: .1, ex: 'sad', ...(o.g || {}) })] };
S(LT(110) - .2, { p: 'l2_praca', dof: 1, cam: CAM('l2_praca', [ANT[0], ANT[1], 1.5, 1.7, 0, 0], [ANT[0], ANT[1], 1.5, 1.85, 0, 0]), actors: (lt, T) => praca2(T), post: POEIRA(.25, -.8) });
S(LT(111) - .15, { p: 'l2_praca', dof: 1, cam: CAM('l2_praca', [GBT[0], GBT[1], 1.5, 1.75, 0, 0], [GBT[0], GBT[1], 1.5, 1.9, 0, 0]),
  actors: (lt, T) => praca2(T, { g: { dir: -1, turn: .5, ex: 'determined', p: POSE.fist() } }), post: POEIRA(.25, -.8) });
S(LT(112) - .15, { p: 'l2_praca', cam: CAM('l2_praca', [7.1, -6.75, 1.4, 1.45, 0, 0], [7.1, -6.75, 1.4, 1.55, 0, 0]),
  actors: (lt, T) => praca2(T, { a: { dir: 1, turn: .4, ex: T > wtt('Mas', 458.6) ? 'sorrow' : 'neutral', p: T > wtt('Mas', 458.6) ? POSE.explain(CLK) : POSE.idle() }, g: { turn: .4, ex: 'worried' } }), post: POEIRA(.25, -.8) });

// casa (l2_int): Gabriel na mesa; Seu Ze entra correndo pela porta da direita (504, 1.6): "Acabou o cafe."
const GMZ = [501.0, -.45], ZIN = [502.9, .95], ZBC = [502.0, -.5];
const folL = (n, num) => (lt) => folhinha(n, 'lagoa', num);
GSH.g_casa240 = [[0, { p: 'l2_int', cam: CAM('l2_int', [500.8, .4, 1.0, 1.3, 0, 0], [500.8, .4, 1.0, 1.38, 0, 0]), under: folL('l2_int', 240),
  actors: (lt, T) => [gbBanco(T, { at: GMZ, ex: 'tired', hold: 'caneca', p: SIT({ b: TG(30, -60), f: TG(50, -96) }), A: { autoTalk: 0 } })] }]];
const ENTRA = .9;
S(LT(113) - .15, { p: 'l2_int', handheld: .25, cam: CAM('l2_int', [501.6, .4, 1.1, 1.3, 0, 0], [501.8, .4, 1.1, 1.36, 0, 0]), under: folL('l2_int', 240),
  actors: (lt, T) => [WK('l2_int', 'ze', [[504.6, 1.6], ZIN], lt, 0, ENTRA, T, { run: 1, ex: 'shock', sdir: -1, stop: () => ({ b: TG(-30, -150), f: TG(60, -170) }) }),
    gbBanco(T, { at: GMZ, ex: lt > .5 ? 'shock' : 'tired', hold: 'caneca', p: SIT({ b: TG(30, -60), f: TG(50, -96) }), q: lt > .5 ? { squash: .06 } : {}, A: { autoTalk: 0 } })] });
S(LT(114) - .15, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [GMZ[0], GMZ[1], 1.4, 1.8, 0, 0], [GMZ[0], GMZ[1], 1.4, 1.95, 0, 0]),
  actors: (lt, T) => [GB(GMZ, T, { dir: 1, turn: .5, ex: 'scared', hold: 'caneca', p: lt < .25 ? SIT() : POSE.defend() })] });
S(LT(115) - .15, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [ZIN[0], ZIN[1], 1.45, 2.0, 0, 0], [ZIN[0], ZIN[1], 1.45, 2.2, 0, 0]),
  actors: (lt, T) => [ZE(ZIN, T, { dir: -1, turn: .55, ex: 'cry' in EX ? 'cry' : 'sad', hold: 'caneca', p: { b: [-12, -6], f: TG(70, -150) }, q: { tilt: -6, tears: .6 } })] });
S(LT(116) - .1, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [GMZ[0], GMZ[1] + .2, 1.5, 1.95, 0, 0], [GMZ[0], GMZ[1] + .2, 1.5, 2.1, 0, 0]),
  actors: (lt, T) => [GB([GMZ[0], GMZ[1] + .2], T, { dir: 1, turn: .55, ex: 'deadpan' in EX ? 'deadpan' : 'annoyed', hold: 'caneca', p: { b: [-12, -6], f: TG(40, -80) } })] });
S(LT(117) - .15, { p: 'l2_int', cam: CAM('l2_int', [501.9, .3, 1.2, 1.45, 0, 0], [501.9, .3, 1.2, 1.55, 0, 0]),
  actors: (lt, T) => [ZE(ZIN, T, { dir: -1, turn: .45, ex: 'angry', hold: 'caneca', p: T > wtt('Uma', 470.1) - .2 ? POSE.explain(CLK) : POSE.shrug() }),
    GB([GMZ[0], GMZ[1] + .2], T, { dir: 1, turn: .4, ex: 'annoyed', hold: 'caneca' })] });
// pausa g_senta240: Gabriel ri; Seu Ze senta no banco e fica serio
GSH.g_senta240 = [[0, { p: 'l2_int', cam: CAM('l2_int', [501.5, -.3, 1.32, 1.4, 0, 0], [501.5, -.3, 1.26, 1.3, 0, 0]), under: folL('l2_int', 240),
  actors: (lt, T) => [GB([GMZ[0], GMZ[1] + .2], T, { dir: 1, turn: .4, hold: 'caneca', q: riso(lt, clamp(1.2 - lt)), ex: lt > 1.2 ? 'smile' : 'laugh', A: { autoTalk: 0 } }),
    lt < 1.0 ? WK('l2_int', 'ze', [ZIN, ZBC], lt, 0, 1.0, T, { ex: 'tired', sdir: -1 }) : ZE(ZBC, T, { dir: -1, turn: .4, ex: 'sorrow', p: SIT({ over: 'both', b: TG(10, -60, -1), f: TG(20, -64, 1) }), A: { autoTalk: 0 } })] }]];
const zeSerio = (T, o = {}) => ZE(ZBC, T, { dir: -1, turn: .4, ex: 'sorrow', ...o, p: o.p || SIT({ over: 'both', b: TG(10, -60, -1), f: TG(20, -64, 1) }) });
S(LT(118) - .15, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [ZBC[0], ZBC[1], 1.12, 1.6, 0, 0], [ZBC[0], ZBC[1], 1.12, 1.8, 0, 0]), actors: (lt, T) => [zeSerio(T)] });
S(LT(119) - .15, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [GMZ[0], GMZ[1], 1.1, 1.8, 0, 0], [GMZ[0], GMZ[1], 1.1, 1.9, 0, 0]),
  actors: (lt, T) => [gbBanco(T, { at: GMZ, ex: 'sorrow', dir: 1, turn: .45, p: SIT() }), zeSerio(T, { A: { autoTalk: 0 } })] });
GSH.g_fim240 = [[0, { p: 'l2_int', cam: CAM('l2_int', [501.4, .4, 1.1, 1.5, 0, 0], [501.4, .4, 1.1, 1.25, 0, 0]), under: folL('l2_int', 240),
  actors: (lt, T) => [gbBanco(T, { at: GMZ, ex: 'sorrow', p: SIT(), A: { autoTalk: 0 } }), zeSerio(T, { A: { autoTalk: 0 } })], fout: .5 }]];

// ---------- DIA 270: Gabriel aprendeu (a roca; Seu Ze na cerca) ----------
const GRG = [297.6, 3.4], ZCR = [300.2, -.75], GCR = [299.4, 1.1];
const rega = (lt) => ({ ...(Math.sin(lt * 1.6) > -.2 ? POSE.crouch() : POSE.kneel()), f: TG(60 + 10 * Math.sin(lt * 1.6), -70 + 12 * Math.sin(lt * 1.6)) });
const pinga = (n, at) => (lt) => { if (Math.sin(lt * 1.6) <= .2) return; const p = proj(n, at[0] + .45, at[1], .3); X.save(); X.fillStyle = '#5fb2f0'; for (let i = 0; i < 3; i++) { const u = (lt * 3 + i / 3) % 1; X.globalAlpha = 1 - u * .5; X.beginPath(); X.ellipse(p[0], p[1] + u * 60, 5, 8, 0, 0, 7); X.fill() } X.restore() };
dayShot(270, { p: 'l2_roca', cam: CAM('l2_roca', [298, 2, 1.0, 1.12, 0, 0], [298, 2, 1.0, 1.2, 0, 0]),
  actors: (lt, T) => [GB(GRG, T, { dir: 1, ex: 'determined', hold: 'enxada', p: Math.sin(CLK * 3) > 0 ? POSE.swing0() : POSE.swing1(), A: { autoTalk: 0 } })], post: CALOR(.3) });
S(LT(120) - .15, { p: 'l2_rega', dof: 1, cam: CAM('l2_rega', [GRG[0], GRG[1], .8, 1.6, 0, 0], [GRG[0], GRG[1], .8, 1.8, 0, 0]),
  actors: (lt, T) => [GB(GRG, T, { dir: 1, turn: .3, ex: 'determined', hold: 'copo', holdB: 'balde', p: rega(lt), A: { autoTalk: 0 } })], over: pinga('l2_rega', GRG), post: CALOR(.2) });
S(wtt('trabalhar', 482.1) - .3, { p: 'l2_roca', cam: CAM('l2_roca', [297, 1.5, 1.0, 1.2, 0, 0], [298.5, 1.5, 1.0, 1.32, 0, 0]),
  actors: (lt, T) => [GB(GCR, T, { dir: -1, ex: 'determined', hold: 'enxada', p: Math.sin(CLK * 3) > 0 ? POSE.swing0() : POSE.swing1(), A: { autoTalk: 0 } }), zeCerca2(T, { A: { autoTalk: 0 } })], post: CALOR(.3) });
function zeCerca2(T, o = {}) { return ZE(ZCR, T, { dir: -1, turn: .4, ex: 'smile', p: { over: 'both', b: TG(-20, -70, -1), f: TG(30, -80, 1) }, ...o }) }
const gbCerca = (T, o = {}) => GB(GCR, T, { dir: 1, turn: .45, ex: 'smile', hold: 'enxada', p: { b: [-12, -6], f: TG(30, -90) }, ...o });
S(LT(121) - .15, { p: 'l2_cerca', dof: 1, cam: CAM('l2_cerca', [ZCR[0], ZCR[1], 1.5, 1.9, 0, 0], [ZCR[0], ZCR[1], 1.5, 2.05, 0, 0]), actors: (lt, T) => [zeCerca2(T, { ex: 'happy' })], post: CALOR(.2) });
S(LT(122) - .15, { p: 'l2_cerca', dof: 1, cam: CAM('l2_cerca', [GCR[0], GCR[1], 1.55, 1.85, 0, 0], [GCR[0], GCR[1], 1.55, 2.0, 0, 0]),
  actors: (lt, T) => [gbCerca(T, { ex: 'smile', q: { tilt: 6 } })], post: CALOR(.2) });
S(LT(123) - .15, { p: 'l2_cerca', cam: CAM('l2_cerca', [299.8, .2, 1.3, 1.4, 0, 0], [299.8, .2, 1.3, 1.52, 0, 0]),
  actors: (lt, T) => [zeCerca2(T, { ex: 'neutral', p: T > wtt('gente', 492.6) ? POSE.explain(CLK) : POSE.chin() }), gbCerca(T, { ex: 'neutral', A: { autoTalk: 0 } })], post: CALOR(.2) });
S(LT(124) - .15, { p: 'l2_cerca', dof: 1, cam: CAM('l2_cerca', [GCR[0] + .3, GCR[1], 1.45, 1.55, 60, 0], [GCR[0] + .3, GCR[1], 1.45, 1.68, 40, 0]),
  actors: (lt, T) => [gbCerca(T, { ex: 'neutral', p: { b: [-12, -6], f: TG(20, -60) } }), zeCerca2(T, { ex: 'sorrow', A: { autoTalk: 0 } })], post: CALOR(.2) });
const CINCO = wtt('principalmente', 503.9);
S(LT(125) - .15, { p: 'l2_cerca', dof: 1, cam: CAM('l2_cerca', [ZCR[0], ZCR[1], 1.5, 1.95, 0, 0], [ZCR[0], ZCR[1], 1.5, 2.25, 0, 0]),
  actors: (lt, T) => [zeCerca2(T, { ex: T > CINCO - .2 ? 'annoyed' : 'sorrow', p: T > CINCO - .2 ? POSE.explain(CLK) : { over: 'both', b: TG(-20, -70, -1), f: TG(30, -80, 1) }, q: T < CINCO ? { look: [.3, -.5] } : {} })], post: CALOR(.2) });
GSH.g_ceu270 = [[0, { p: 'l2_cerca', cam: CAM('l2_cerca', [299.8, .2, 1.3, 1.45, 0, 0], [299.8, .2, 1.5, 1.35, 0, 0]),
  actors: (lt, T) => [zeCerca2(T, { ex: 'hope', q: UP(.8), A: { autoTalk: 0 } }), gbCerca(T, { ex: 'hope', q: UP(.8), A: { autoTalk: 0 } })], post: CALOR(.2) }],
  [1.1, { p: 'l2_ceu', cam: CAM('l2_ceu', [-30, -40, 18, 1.2, 0, 20], [-30, -40, 18, 1.28, 0, 0]), post: (lt) => { sunGlare(W * .3, H * .15, .8); heatFX(CLK, .3) } }]];

// ---------- DIA 300: Antonio parte com a mochila; Gabriel e a mae; a foto ----------
const anMoch = (T, o = {}) => AT(ANP, T, { dir: -1, turn: .45, ex: 'determined', q: { pack: 1 }, ...o });
const POVO3 = [['mor1', 2.9, .4, -1, 'worried', null], ['mor4', -2.4, 2.6, 1, 'worried', null], ['mor2', -3.2, -.6, 1, 'sad', null], ['mor5', 2.3, -2.6, -1, 'worried', null], ['kid2', 3.4, -2.4, -1, 'sad', null]];
dayShot(300, { p: 'l2_poco', cam: CAM('l2_poco', [.8, -.4, 1.0, 1.12, 0, 0], [.8, -.4, 1.0, 1.2, 0, 0]), actors: (lt, T) => frontY([...EXTRAS('l2_poco', T, POVO3), anMoch(T, { A: { autoTalk: 0 } })]), post: POEIRA(.3) });
S(LT(126) - .15, { p: 'l2_poco', cam: CAM('l2_poco', [.6, -.6, 1.2, 1.2, 0, 0], [.6, -.6, 1.2, 1.32, 0, 0]),
  actors: (lt, T) => frontY([...EXTRAS('l2_poco', T, POVO3), anMoch(T, { A: { autoTalk: 0 } }), GB(GP, T, { dir: 1, turn: .4, ex: 'worried', A: { autoTalk: 0 } })]), post: POEIRA(.3) });
S(LT(127) - .15, { p: 'l2_pococlose', dof: 1, cam: dolly(() => camOn('l2_pococlose', ANP[0], ANP[1], 1.45, 1.12), () => camOn('l2_pococlose', ANP[0], ANP[1], 1.45, 1.28)),
  actors: (lt, T) => frontY([anMoch(T, { p: T > wtt('Vou', 516.1) ? { b: [-12, -6], f: TG(60, -130) } : POSE.explain(CLK) })]) });
S(LT(128) - .1, { p: 'l2_poco', dof: 1, cam: CAM('l2_poco', [GP[0], GP[1], 1.5, 2.0, 0, 0], [GP[0], GP[1], 1.5, 2.15, 0, 0]), actors: (lt, T) => frontY([GB(GP, T, { dir: 1, turn: .5, ex: 'worried', q: { tilt: -6 } })]), post: POEIRA(.2) });
S(LT(129) - .15, { p: 'l2_pococlose', cam: dolly(() => camOn('l2_pococlose', .6, -1.2, 1.4, 1.3), () => camOn('l2_pococlose', .6, -1.2, 1.4, 1.42)),
  actors: (lt, T) => frontY([anMoch(T, { ex: 'sorrow', p: T > wtt('melhor', 521.6) ? { b: [-12, -6], f: TG(80, -150) } : POSE.idle() }), GB(GP, T, { dir: 1, turn: .4, ex: 'worried' })]) });
// pausa g_casa300: Antonio vai embora pela estrada da casa (de mochila); Gabriel olha do alpendre
GSH.g_casa300 = [[0, { p: 'l2_ext', cam: CAM('l2_ext', [14.0, 14.4, 1.4, 1.15, 0, 0], [14.0, 14.4, 1.4, 1.22, 0, 0]),
  actors: (lt, T) => [WK('l2_ext', 'antonio', [[12.6, 12.2], [9.8, 11.4]], lt, 0, 1.2, T, { ex: 'determined', wp: { pack: 1 }, sp: { pack: 1 } }), GB([14.6, 14.2], T, { dir: -1, turn: .1, ex: 'sad', A: { autoTalk: 0 } })], post: CALOR(.2) }]];
// a casa: a conversa com a mae (l2_int / l2_int2), o abraco e a foto
const GSP = [501.2, .95], LSP = [500.0, 1.35];
S(LT(130) - .15, { p: 'l2_int', cam: CAM('l2_int', [500.6, 1.2, 1.3, 1.45, 0, 0], [500.6, 1.2, 1.3, 1.58, 0, 0]), under: folL('l2_int', 300),
  actors: (lt, T) => [GB(GSP, T, { dir: -1, turn: .4, ex: 'worried', p: { b: [-12, -6], f: TG(50, -60) } }), LC(LSP, T, { dir: 1, turn: .4, ex: 'neutral', hold: 'pano', p: { b: TG(18, -48), f: TG(24, -52) } })], over: fumaca('l2_int') });
S(LT(131) - .15, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [LSP[0], LSP[1], 1.45, 1.9, 0, 0], [LSP[0], LSP[1], 1.45, 2.1, 0, 0]),
  actors: (lt, T) => [LC(LSP, T, { dir: 1, turn: .6, ex: T > wtt('Mas', 526.8) ? 'moved' : 'sorrow', q: { tears: T > wtt('risco', 528.8) ? .6 : .2 }, p: T > wtt('Mas', 526.8) ? POSE.chest() : { b: TG(18, -48), f: TG(24, -52) } })] });
S(LT(132) - .15, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [GSP[0], GSP[1], 1.5, 1.9, 0, 0], [GSP[0], GSP[1], 1.5, 2.12, 0, 0]),
  actors: (lt, T) => [GB(GSP, T, { dir: -1, turn: .55, ex: T > wtt('Não', 532.0) ? 'determined' : 'moved', q: { tears: .3 }, p: T > wtt('Não', 532.0) ? POSE.chest() : POSE.idle() })] });
// o abraco (g_abraco) e a foto da familia num dia de chuva
const GAB = [500.75, 1.15], LAB = [500.25, 1.3];
GSH.g_abraco = [[0, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [500.5, 1.2, 1.35, 1.75, 0, 0], [500.5, 1.2, 1.35, 1.95, 0, 0]),
  actors: (lt, T) => [LC(LAB, T, { dir: 1, turn: .2, ex: 'cry' in EX ? 'cry' : 'moved', p: POSE.hug(), q: { tears: .7 }, A: { autoTalk: 0 } }), GB(GAB, T, { dir: -1, turn: .2, ex: 'moved', p: POSE.hug(), q: { tears: .4 }, A: { autoTalk: 0 } })] }]];
S(LT(133) - .15, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [GSP[0], GSP[1], 1.45, 2.0, 0, 0], [GSP[0], GSP[1], 1.45, 2.12, 0, 0]),
  actors: (lt, T) => [GB(GSP, T, { dir: -1, turn: .55, ex: 'moved', hold: 'foto', p: { over: 'both', b: TG(-2, -104, -1), f: TG(28, -110, 1) }, q: { look: [.3, .6] } })],
  post: (lt) => photoInsert(lt + .3, 2.1, { sepia: 1 }) });
S(LT(134) - .15, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [LSP[0], LSP[1], 1.45, 1.85, 0, 0], [LSP[0], LSP[1], 1.45, 2.0, 0, 0]),
  actors: (lt, T) => [LC(LSP, T, { dir: 1, turn: .5, ex: 'hope', q: { ...UP(.4), tears: .3 } })] });
GSH.g_fim300 = [[0, { p: 'l2_int', cam: CAM('l2_int', [501.8, 3.0, 1.5, 1.7, 0, 0], [501.8, 3.0, 1.5, 1.45, 0, 0]), under: folL('l2_int', 300),
  actors: (lt, T) => [GB([501.4, 2.6], T, { dir: 1, turn: -.2, ex: 'hope', hold: 'foto', q: UP(.4), A: { autoTalk: 0 } }), LC([500.6, 2.4], T, { dir: 1, turn: -.1, ex: 'hope', q: UP(.4), A: { autoTalk: 0 } })], fout: .5 }]];
