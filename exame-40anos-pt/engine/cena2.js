// ===================== CENA 2: A FUGA COMECA (falas 6 a 15) =====================
// Cozinha (ca_coz, ca_jan) -> rua da casa do Itham (rd_casa: o carro PRETO do medico e o sprite 'car', na faixa de perto,
// em x 100.6, y 1.9, frente para +x; o vidro do lado da camera vai de x 99.8 a 101.9, z 1.01 a 1.43) -> feira (fe_*:
// corredor em x 300 ao longo de +y, banca das melancias em (303.8, 4.6) com tampo a .87 m, feirante atras dela).
const R_IT0 = [102.6, 10.7], R_GATE = [104.0, 10.0], R_STOP = [103.35, 2.0], R_DOC = [101.05, 1.25];
const T_CAR = wtt('freou', 35.15), T_WIN = LT(9) - .25;
const carIn = T => { const u = clamp((T - (T_CAR - .9)) / .9); return -2600 * Math.pow(1 - u, 2.2) };   // deslocamento do sprite (px)
function carSpr(T, o = {}) { return SPR('rd_casa', 'car', [100.6, 1.9], o.dx ?? carIn(T), 0, {}) }
// o medico debrucado na janela do carro (recortado na janela; vidro escuro descendo)
function docCar(T, o = {}) {
  const k = clamp((T - T_WIN) / .45), lean = o.lean ?? clamp((T - T_WIN - .3) / .3);
  if (k <= 0) return null;
  const zc = lerp(1.43, 1.01, k);
  const a = P('medico', [R_DOC[0], R_DOC[1]], T, { dir: 1, ex: o.ex || 'mania', p: o.p || { b: TG(20, -40), f: TG(60, -150, -1) }, turn: o.turn ?? .45, hold: o.hold, look: o.look || [.8, 0], q: { ...SIT(), shades: o.shades ?? 1, lean: 6 + 10 * lean, ...(o.q || {}) }, A: { z: .12 + .12 * lean } });
  a.clip = () => { const P_ = [[99.75, 1.02, zc], [101.95, 1.02, zc], [101.95, 1.02, 3.2], [99.75, 1.02, 3.2]].map(v => proj('rd_casa', ...v)); P_.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath() };
  a.zw = proj('rd_casa', 100.6, 1.0)[2] - .01;   // na frente do carro
  return a;
}
function carGlass(T) {   // vidro fume descendo (por cima do medico, dentro da moldura da janela)
  const k = clamp((T - T_WIN) / .45); if (k >= 1) return;
  const P_ = [[99.8, 1.04, lerp(1.43, 1.01, k)], [101.9, 1.04, lerp(1.43, 1.01, k)], [101.9, 1.04, 1.01], [99.8, 1.04, 1.01]].map(v => proj('rd_casa', ...v));
  X.save(); X.fillStyle = 'rgba(20,24,34,.88)'; X.beginPath(); P_.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill();
  X.strokeStyle = 'rgba(255,255,255,.25)'; X.lineWidth = 6; X.beginPath(); X.moveTo(lerp(P_[0][0], P_[1][0], .2), P_[0][1] + 8); X.lineTo(lerp(P_[0][0], P_[1][0], .35), P_[3][1] - 8); X.stroke(); X.restore();
}
const FENCE = [[88, 103.4, 9.6, 9.72, 0, .93], [104.6, 120, 9.6, 9.72, 0, .93]];
const itR = (at, T, o = {}) => IT(at, T, { dir: o.dir ?? 1, ex: o.ex || 'scared', p: o.p, turn: o.turn ?? .3, hold: o.hold ?? 'pao3', look: o.look, q: { pack: 1, ...(o.q || {}) }, A: o.A });
// Itham correndo de um ponto a outro (corrida com pao e mochila)
function itRun(n, pts, lt, t0, t1, T, o = {}) {
  const w = walkPath(pts, lt, t0, t1, o.run ?? 1);
  if (!w.moving && !o.keep) return null;
  return A('itham', w.p, pose(walkPose(w.ph, w.k, o.run ?? 1), { ex: o.ex || 'scared', hold: 'pao3', pack: 1 }, o.q || {}), { T, dir: o.dir ?? sdir(n, pts[0], pts[pts.length - 1]), autoTalk: o.talk ?? 0 });
}

// ---------------- fala 6 (narrador): "Itham desligou o telefone, pegou uma mochila, tres paes e comecou a fugir pela janela!" ----------------
{
  const t0 = LT(6) - .2, tJ = wtt('fugir', 28.25) - .3;
  S(t0, { p: 'ca_coz', handheld: .3, cam: (lt) => { const T = t0 + lt; return KC(lerp(2.2, 2.0, eio(clamp((T - T_BREAD) / 1))), 2.5, 1.1, lerp(1.75, 1.45, eio(clamp((T - T_BREAD) / 1))), 0, 0) },
    shake: (lt, T) => T > T_HANG ? .35 * Math.exp(-(T - T_HANG) * 4) : 0,
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => {
      const hang = T < T_HANG + .3, pk = T >= T_HANG + .3 && T < T_PACK + .25, br = T >= T_PACK + .25 && T < T_BREAD + .35, run = T >= T_BREAD + .35;
      let it;
      if (run) it = itRun('ca_coz', [K_IT, [1.35, 3.3], [1.3, 4.6]], lt, T_BREAD + .35 - t0, tJ - t0 + .4, T, { ex: 'determined', keep: 1 });
      else it = itK(T, { ex: hang ? 'angry' : 'determined', dir: pk ? -1 : 1, turn: pk ? -.4 : .4, hold: T > T_BREAD ? 'pao3' : (hang && T < T_HANG ? 'foneK' : null),
        p: hang ? (T < T_HANG ? { b: TG(-12, -6), f: TG(60, -150 + 90 * clamp((T - T_HANG + .25) / .25), -1) } : POSE.reach()) : pk ? POSE.reach() : br ? POSE.reach() : POSE.idle(),
        q: { lean: pk || br ? 10 : 0 } });
      return [...festaProps('ca_coz', T), it, soK(T, { ex: T > T_PACK ? 'shock' : 'confused', p: T > T_BREAD ? POSE.handsHead() : POSE.shrug(), look: [-1, 0] })];
    },
    over: (lt, T) => { const p = proj('ca_coz', K_PH[0], K_PH[1], .9); if (T > T_HANG) pop(T - T_HANG, p[0] - 20, p[1] - 120, 'BAM!', { size: 90, d: .8 }) } });
  // a janela (ca_jan): o Itham chega correndo e mergulha pela janela aberta
  const tD = wtt('janela!', 28.85) - .15;
  S(tJ, { p: 'ca_jan', handheld: .3, cam: CAM('ca_jan', [1.6, 4.6, 1.4, 1.15, 0, 0], [1.6, 4.6, 1.4, 1.3, 0, 0]),
    actors: (lt, T) => { const dt = T - tD;
      if (dt < 0) return [itRun('ca_jan', [[.6, 2.6], [1.55, 4.55]], lt, 0, tD - tJ, T, { ex: 'determined', keep: 1 })];
      const u = clamp(dt / .55), y = lerp(4.55, 5.6, u), z = 1.15 * Math.sin(Math.min(1, u * 1.3) * Math.PI * .5) + .1 * u;
      const a = A('itham', [1.62, y], pose(POSE.armsOut(), { ex: 'determined', hold: 'pao3', pack: 1, lean: 70 * clamp(u * 2) }), { T, dir: 1, z, autoTalk: 0 });
      if (y > 4.95) a.clip = () => { const P_ = [[1.0, 4.99, 1.1], [2.4, 4.99, 1.1], [2.4, 4.99, 2.1], [1.0, 4.99, 2.1]].map(v => proj('ca_jan', ...v)); P_.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath() };
      return [a] },
    over: (lt, T) => { if (T > tD + .3) { const p = proj('ca_jan', 1.7, 4.98, 1.9); pop(T - tD - .3, p[0], p[1] - 150, 'VUUSH!', { size: 80, d: .9 }) } } });
}
// ---------------- pausa g_janela (1,3 s): ele cai da janela da casa no jardim, rola e levanta com os paes ----------------
GSH.g_janela = [[0, { p: 'rd_casa', handheld: .2, cam: CAM('rd_casa', [102.6, 11.0, 1.2, 1.75, 0, 0], [102.7, 10.8, 1.1, 1.95, 0, 0]),
  shake: (lt) => lt > .5 ? .3 * Math.exp(-(lt - .5) * 4) : 0, occ: occDepth('rd_casa', FENCE),
  actors: (lt, T) => { const u = clamp(lt / .5);
    if (u < 1) return [A('itham', [lerp(101.9, 102.3, u), lerp(12.25, 11.1, u)], pose(POSE.armsOut(), { ex: 'scared', hold: 'pao3', pack: 1 }), { T, dir: 1, z: 1.4 * (1 - u * u), rot: u * 200, rotY: 60, autoTalk: 0 })];
    const v = clamp((lt - .5) / .35);
    if (v < 1) return [A('itham', [lerp(102.3, 102.6, v), lerp(11.1, 10.7, v)], pose(POSE.crouch(), { ex: 'pain', hold: 'pao3', pack: 1 }), { T, dir: 1, rot: 200 + v * 160, rotY: 60, autoTalk: 0 })];
    return [itR(R_IT0, T, { ex: 'determined', p: { b: TG(-12, -6), f: TG(70, -170, -1) }, q: { lean: -4 } })] },
  over: (lt) => { if (lt > .5) { const p = proj('rd_casa', 102.4, 11.0, .2); dustFX(CLK, .6 * clamp(1 - (lt - .5) / .7), p[1]) } } }]];
// ---------------- fala 7: Itham "EU NAO VOU SER CAPTURADO VIVO!" (pose de heroi no portao, paes erguidos) ----------------
{
  const t0 = LT(7) - .2, tV = wtt('VIVO!', 31.33);
  S(t0, { p: 'rd_casa', handheld: .3, occ: occDepth('rd_casa', FENCE), cam: CAM('rd_casa', [103.6, 10.2, 1.3, 2.3, 0, 0], [103.8, 10.2, 1.35, 2.7, 0, 0]),
    under: (lt) => windFX(CLK, .35, -.05),
    actors: (lt, T) => { const w = walkPath([R_IT0, R_GATE], lt, 0, .5, 1);
      return [w.moving ? A('itham', w.p, pose(walkPose(w.ph, w.k, 1), { ex: 'determined', hold: 'pao3', pack: 1 }), { T, dir: 1 }) :
        itR(R_GATE, T, { ex: T > tV - .2 ? 'angry' : 'determined', turn: .1, p: { b: TG(-30, -20, -1), f: TG(40, -200, -1) }, q: { lean: -5 } })] } });
  PUNCH_EP.push([tV, 'itham', 1.2, { sh: .3 }]);
}
// ---------------- fala 8 (narrador): "Mas, quando chegou a rua, um carro preto freou na sua frente!" ----------------
{
  const t0 = LT(8) - .2, tR = wtt('rua,', 33.67);
  S(t0, { p: 'rd_casa', handheld: .25, occ: occDepth('rd_casa', FENCE),
    cam: (lt) => { const T = t0 + lt; return camOn('rd_casa', lerp(103.4, 102.4, eio(clamp((T - T_CAR + .2) / .8))), lerp(7, 2.2, eio(clamp((T - tR) / 2))), 1.0, lerp(1.3, 1.85, eio(clamp((T - T_CAR + .1) / .9))), 0, 0) },
    shake: (lt, T) => T > T_CAR ? .35 * Math.exp(-(T - T_CAR) * 3) : 0,
    actors: (lt, T) => { const stop = T > T_CAR - .05;
      const it = stop ? itR(R_STOP, T, { dir: -1, ex: 'shock', p: POSE.armsOut(), q: { lean: lerp(-25, -8, clamp((T - T_CAR) / .5)), shake: .4 } })
        : itRun('rd_casa', [R_GATE, [104.0, 8.4], [103.7, 5.0], R_STOP], lt, .1, T_CAR - t0 - .05, T, { ex: 'determined', keep: 1 });
      return [carSpr(T), it] },
    over: (lt, T) => { const dt = T - T_CAR;
      if (dt > -.4) { const p = proj('rd_casa', 99.0, 1.9, .3); dustFX(CLK, .8 * clamp(1 - dt / 1.2), p[1], '220,220,225', 20) }
      if (dt > -.1) { const p = proj('rd_casa', 101.0, 1.0, 1.6); pop(dt + .1, p[0], p[1] - 120, 'SKRRRR!', { size: 100, d: 1.2, col: '#ffffff' }) } } });
}
// ---------------- falas 9 a 12: a janela desce, "BOM DIA, PACIENTE!" / "COMO VOCE ME ACHOU?!" / "EU TENHO SEUS DADOS NO SISTEMA!" / "AAAAH!" ----------------
const docTwo = (o) => ({ p: 'rd_casa', handheld: .25, ...o });
{
  const t9 = T_WIN - .1, tP = wtt('PACIENTE!', 37.49);
  S(t9, docTwo({ cam: CAM('rd_casa', [101.6, 1.4, 1.35, 2.3, 0, 0], [101.6, 1.4, 1.4, 2.55, 0, 0]),
    actors: (lt, T) => [carSpr(T, { dx: 0 }), docCar(T, { p: T > tP - .2 ? { b: TG(20, -40), f: TG(80, -170, -1) } : { b: TG(20, -40), f: TG(50, -60) } }), itR(R_STOP, T, { dir: -1, ex: 'shock', p: POSE.scared(), q: { lean: -8 } })],
    over: (lt, T) => carGlass(T) }));
  PUNCH_EP.push([tP, 'medico', 1.2, { sh: .2 }]);
  // fala 10: close no Itham apontando
  const t10 = LT(10) - .15;
  S(t10, docTwo({ dof: 1, cam: CAM('rd_casa', [R_STOP[0] - .15, R_STOP[1], 1.5, 3.0, 0, 0], [R_STOP[0] - .15, R_STOP[1], 1.5, 3.3, 0, 0]),
    actors: (lt, T) => [carSpr(T, { dx: 0 }), docCar(T), itR(R_STOP, T, { dir: -1, ex: 'horror', p: POSE.point(), q: { lean: -6, shake: .3 } })] }));
  // fala 11: o medico mostra o tablet; close na tela em "SISTEMA"
  const t11 = LT(11) - .15, tS = wtt('SISTEMA!', 41.1);
  S(t11, docTwo({ cam: CAM('rd_casa', [102.2, 1.5, 1.4, 2.2, 0, 0], [102.2, 1.5, 1.4, 2.4, 0, 0]),
    actors: (lt, T) => [carSpr(T, { dx: 0 }), docCar(T, { ex: 'smug', hold: 'tablet', p: { b: TG(20, -40), f: TG(80, -120, -1) } }), itR(R_STOP, T, { dir: -1, ex: 'shock', p: POSE.scared() })],
    post: (lt, T) => { if (T > tS - .25) tabletCard(T - tS + .25, LE(11) + .3 - tS + .25) } }));
  // fala 12: "AAAAAAAAH!" (rosto enorme)
  const t12 = LT(12) - .1;
  S(t12, docTwo({ dof: 1, handheld: .5, cam: CAM('rd_casa', [R_STOP[0] - .05, R_STOP[1], 1.6, 4.0, 0, 0], [R_STOP[0] - .05, R_STOP[1], 1.6, 4.6, 0, 0]), shake: () => .5,
    actors: (lt, T) => [carSpr(T, { dx: 0 }), itR(R_STOP, T, { dir: -1, turn: .05, ex: 'horror', p: POSE.handsHead(), q: { shake: 1, mouth: 1 } })] }));
  PUNCH_EP.push([LT(12), 'itham', 1.15, { sh: .8, fl: .4 }]);
}
// ---------------- fala 13 (narrador): "Itham saiu correndo, atravessou uma feira, derrubou uma barraca de melancias e roubou uma bicicleta!" ----------------
const FE_W = [['mor1', 300.8, 18, 299.6, 5, .9, 0], ['mor2', 299.2, 2, 301.0, 16, .8, .4, 'bag'], ['mor5', 298.6, 12, 298.9, 3, .7, .2], ['mor6', 301.6, 6, 301.2, 19, .75, .7, 'bag'], ['mor3', 300.2, 22, 300.6, 10, .8, .3]];
const FE_X = [['comerciante', 295.6, 1.0, 1, 'happy', null], ['mor4', 296.0, 8.2, 1, 'neutral', null], ['mor7', 304.6, 11.8, -1, 'happy', null], ['mor8', 304.4, 15.4, -1, 'neutral', null]];
const T_BUMP = wtt('barraca', 46.76) + .05, T_BIKE = wtt('bicicleta!', 48.72) - .1, BIKE0 = [302.55, 7.4];
const FEIR = [304.55, 4.6];
const feirante = (T, o = {}) => P('feirante', o.at || FEIR, T, { dir: o.dir ?? -1, ex: o.ex || 'happy', p: o.p, turn: o.turn ?? .3, look: o.look, A: o.A });
{
  const t0 = LT(13) - .2, tA = wtt('atravessou', 44.84) - .35;
  // a rua: ele dispara para a direita, o medico olha
  S(t0, docTwo({ cam: CAM('rd_casa', [102.2, 1.6, 1.2, 1.7, 0, 0], [102.8, 1.6, 1.2, 1.6, 0, 0]),
    actors: (lt, T) => [carSpr(T, { dx: 0 }), docCar(T, { ex: 'happy', look: [1, 0], p: { b: TG(20, -40), f: TG(70, -160 + 10 * Math.sin(lt * 9), -1) } }),
      itRun('rd_casa', [R_STOP, [109.5, 2.6]], lt, .05, .9, T, { ex: 'horror', keep: 1 })],
    over: (lt) => { if (lt > .1) { const p = proj('rd_casa', 103.6, 2.0, .1); dustFX(CLK, .7 * clamp(1 - (lt - .1) / .8), p[1]) } } }));
  // a feira: ele vem correndo pelo corredor, desviando das pessoas
  S(tA, { p: 'fe_wide', handheld: .35, cam: (lt) => { const T = tA + lt; const y = lerp(14, 6, clamp(lt / (T_BUMP - tA))); return camOn('fe_wide', 300.4, y, 1.0, lerp(1.25, 1.5, clamp(lt / 2)), 0, 0) },
    actors: (lt, T) => [...WALKERS('fe_wide', T, FE_W), ...EXTRAS('fe_wide', T, FE_X), feirante(T, { ex: 'happy' }),
      itRun('fe_wide', [[300.6, 20], [299.5, 15], [301.0, 10], [300.2, 5.2]], lt, 0, T_BUMP - tA + .3, T, { ex: 'horror', keep: 1 })] });
  // a banca das melancias: o esbarrao, as melancias voam, rolam e estouram; o feirante leva as maos a cabeca
  S(T_BUMP - .55, { p: 'fe_side', handheld: .3, cam: CAM('fe_side', [302.9, 5.3, .9, 1.25, 0, 0], [302.9, 5.6, .9, 1.4, 0, 0]),
    shake: (lt, T) => T > T_BUMP ? .4 * Math.exp(-(T - T_BUMP) * 3) : 0,
    actors: (lt, T) => { const dt = T - T_BUMP, bk = T > T_BIKE;
      let it;
      if (dt < 0) it = itRun('fe_side', [[301.6, 2.2], [302.75, 4.15]], lt, 0, .5, T, { ex: 'horror', keep: 1 });
      else if (!bk) it = itRun('fe_side', [[302.75, 4.15], [302.55, 7.05]], lt, .55 + .15, T_BIKE - (T_BUMP - .55), T, { ex: 'scared', keep: 1, q: { lean: dt < .3 ? -20 : 0 } });
      else { const u = clamp((T - T_BIKE) / 1.6), y = lerp(BIKE0[1], 13, u * u), ph = (T - T_BIKE) * 12;
        it = A('itham', [BIKE0[0], y], pose(rideQ(ph), { ex: 'determined', hold: 'pao3', pack: 1 }), { T, dir: 1, autoTalk: 0 }); }
      const bike = bk ? BIKE('fe_side', [BIKE0[0], lerp(BIKE0[1], 13, clamp((T - T_BIKE) / 1.6) ** 2)], { spin: (T - T_BIKE) * 14, back: .05 }) : BIKE('fe_side', BIKE0, { rot: -12, back: .3 });
      return [...melonsFX('fe_side', T, T_BUMP), bike, it, feirante(T, { ex: dt > 0 ? 'shock' : 'happy', p: dt > 0 ? POSE.handsHead() : POSE.idle(), look: [-.8, .2] })] },
    over: (lt, T) => { const dt = T - T_BUMP; if (dt > 0) { const p = proj('fe_side', 303.6, 4.6, 1.4); pop(dt, p[0], p[1] - 140, 'CATAPLOFT!', { size: 84, d: 1.3 }) } } });
}
PUNCH_EP.push([T_BUMP, null, 1.1, { sh: .4 }]);
// ---------------- fala 14: feirante "PEGA O LADRAO!" ----------------
{
  const t0 = LT(14) - .2;
  S(t0, { p: 'fe_side', handheld: .35, cam: CAM('fe_side', [303.1, 4.0, 1.4, 2.1, -60, 0], [303.1, 4.0, 1.45, 2.35, -60, 0]),
    actors: (lt, T) => { const y = 13 + lt * 3.5, ph = (T - T_BIKE) * 12;
      return [...melonsFX('fe_side', T, T_BUMP), BIKE('fe_side', [BIKE0[0] + .3, y], { spin: ph }), A('itham', [BIKE0[0] + .3, y - .01], pose(rideQ(ph), { ex: 'determined', hold: 'pao3', pack: 1 }), { T, dir: 1, autoTalk: 0 }),
        feirante(T, { at: [303.1, 4.0], dir: 1, ex: 'angry', p: POSE.point(), turn: .2, q: { lean: 8 } })] } });
  PUNCH_EP.push([wtt('LADRÃO!', 50.81), 'feirante', 1.2, { sh: .3 }]);
}
// ---------------- fala 15: Itham "EU NAO TENHO TEMPO PRA EXPLICAR!" (pedalando na direcao da camera, gritando para tras) ----------------
{
  const t0 = LT(15) - .2;
  S(t0, { p: 'fe_rev', handheld: .4, cam: (lt) => { const T = t0 + lt, y = lerp(13.5, 19.5, clamp(lt / 2.2)); return camOn('fe_rev', 300.4, y, 1.3, lerp(1.6, 2.1, clamp(lt / 2.2)), 0, 0) },
    under: (lt) => windFX(CLK, .4, .1),
    actors: (lt, T) => { const y = lerp(13.5, 19.5, clamp(lt / 2.2)), ph = lt * 13;
      return [...WALKERS('fe_rev', T, FE_W.slice(0, 3)), ...EXTRAS('fe_rev', T, FE_X), BIKEF('fe_rev', [300.4, y], { tilt: 5 * Math.sin(lt * 6) }),
        A('itham', [300.4, y - .02], pose(rideFQ(ph), { ex: 'angry', hold: 'pao3', pack: 1, turn: .55, look: [-1, 0], tilt: 8 * Math.sin(lt * 6) }), { T, dir: -1 }),
        feirante(T, { at: [300.9, 5.5], dir: 1, ex: 'angry', p: { b: TG(-20, -60), f: TG(60, -190 + 20 * Math.sin(lt * 12), -1) } })] } });
}
// ---------------- pausa g_feira (1,4 s): ele passa pela camera e sai da feira ----------------
GSH.g_feira = [[0, { p: 'fe_rev', handheld: .45, cam: CAM('fe_rev', [300.4, 20.5, 1.3, 2.1, 0, 0], [300.4, 22.5, 1.3, 2.6, 0, 0]),
  under: (lt) => windFX(CLK, .6, .1),
  actors: (lt, T) => { const y = lerp(19.5, 24.6, clamp(lt / 1.1)), ph = lt * 15;
    return [BIKEF('fe_rev', [300.3, y]), A('itham', [300.3, y - .02], pose(rideFQ(ph), { ex: 'determined', hold: 'pao3', pack: 1, turn: 0 }), { T, dir: 1, autoTalk: 0 })] },
  fout: .25 }]];
