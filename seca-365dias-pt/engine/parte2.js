// ===================== PARTE 2: DIA 30, 45, 60 E 90 (falas 30 a 69) =====================
// Cenarios da seca braba (CID=2): c2_roca, c2_feira (banca com a lousa do preco), c2_rua / c2_ze / c2_zerev (a rua seca),
// c2_praca / c2_fila / c2_filarev (caminhao-pipa = sprite 'pipa', parado em 1006.5, -8.6, mangueira em x 1010.6),
// c2_acude / c2_acude2 / c2_acudechao (barco encalhado em 1503.2, 1.6), c2_merc / c2_merc2 (balcao na camada B, y 1.1).
// Os interiores da casa (c1_sala, c1_coz) e a casa do Seu Ze (c1_casaze) nao mudam com a seca.

// ---------- DIA 30: plantacao morrendo, o preco da feira, Gabriel perdeu o emprego ----------
dayShot(30, { p: 'c2_roca', cam: CAM('c2_roca', [2003, 8, 1.0, 1.1, 0, 0], [2003, 8, 1.0, 1.18, 0, 0]), post: POEIRA(.5) });
S(LT(30) - .15, { p: 'c2_roca', cam: CAM('c2_roca', [2002, 6, 1.0, 1.18, -40, 0], [2001, 4, 1.0, 1.45, 0, 0]), post: POEIRA(.55, .8) });
S(wtt('plantações', 135.0) - .3, { p: 'c2_roca', dof: 1, cam: CAM('c2_roca', [1998.5, 1.5, 1.1, 1.7, 0, 0], [1998.5, 1.5, 1.0, 1.9, 0, 30]), post: POEIRA(.4, 1.4) });
S(wtt('comida', 137.2) - .3, { p: 'c2_feira', dof: 1, cam: CAM('c2_feira', [1023.1, .96, 1.1, 2.3, 0, 0], [1023.1, .96, 1.1, 2.6, 0, 0]),
  actors: (lt, T) => [P('mor7', [1022.0, 2.4], T, { dir: 1, turn: .5, ex: 'tired', p: { b: [-12, -6], f: TG(70, -50) }, A: { autoTalk: 0 } })],
  over: (lt) => lousaPreco('c2_feira', clamp((lt - .2) / 1.2)), post: CALOR(.3) });
// casa: Gabriel chega cabisbaixo (pausa g_chega30), falas 31 a 35
const GSA = [497.9, 1.7], LSA = [500.3, 1.55];
GSH.g_chega30 = [[0, { p: 'c1_sala', cam: CAM('c1_sala', [497.0, 1.6, 1.2, 1.2, 0, 0], [497.6, 1.6, 1.2, 1.32, 0, 0]),
  actors: (lt, T) => [WK('c1_sala', 'gabriel', [[494.6, 1.0], [496.4, 1.3], GSA], lt, .3, 2.2, T, { ex: 'sad', wp: { tilt: 10, lean: 8 }, sdir: 1, stop: () => ({ ...POSE.idle(), tilt: 12 }) })] }]];
S(LT(31) - .15, { p: 'c1_sala2', cam: CAM('c1_sala2', [499.2, 1.6, 1.3, 1.4, 0, 0], [499.2, 1.6, 1.3, 1.52, -20, 0]),
  actors: (lt, T) => [GB(GSA, T, { dir: 1, turn: .35, ex: 'sad', q: { tilt: 12 } }), WK('c1_sala2', 'lucia', [PASS, LSA], lt, 0, 1.3, T, { ex: 'worried', sdir: -1 })] });
S(LT(32) - .15, { p: 'c1_sala', dof: 1, cam: CAM('c1_sala', [GSA[0], GSA[1], 1.4, 2.0, -40, 0], [GSA[0], GSA[1], 1.4, 2.25, -40, 10]),
  actors: (lt, T) => [GB(GSA, T, { dir: 1, turn: .5, ex: T > wtt('empresa', 143.3) ? 'sorrow' : 'sad', q: { tilt: 8 } })] });
S(LT(33) - .1, { p: 'c1_sala2', dof: 1, cam: CAM('c1_sala2', [LSA[0], LSA[1], 1.4, 2.1, 20, 0], [LSA[0], LSA[1], 1.4, 2.25, 20, 0]),
  actors: (lt, T) => [LC(LSA, T, { dir: -1, turn: .6, ex: 'worried', p: { over: 'f', b: [-12, -6], f: TG(10, -90) } })] });
S(LT(34) - .15, { p: 'c1_sala', cam: CAM('c1_sala', [499.0, 1.6, 1.3, 1.6, 0, 0], [499.0, 1.6, 1.3, 1.75, 20, 0]),
  actors: (lt, T) => [GB(GSA, T, { dir: 1, turn: .45, ex: T > wtt('Não', 150.0) - .2 ? 'determined' : 'sad', p: T > wtt('Não', 150.0) - .2 ? POSE.fist() : POSE.idle() }), LC(LSA, T, { dir: -1, turn: .4, ex: 'worried' })] });
S(LT(35) - .15, { p: 'c1_sala2', cam: CAM('c1_sala2', [499.1, 1.6, 1.3, 1.65, 0, 0], [499.1, 1.6, 1.3, 1.8, 0, 0]),
  actors: (lt, T) => [GB(GSA, T, { dir: 1, turn: .5, ex: 'moved' }), LC([499.6, 1.6], T, { dir: -1, turn: .5, ex: 'moved', p: { b: [-12, -6], f: TG(84, -128) } })] });
// calcada: Seu Ze sentado olhando a rua (pausa g_calc30), falas 36 a 40
const CAMZ2 = (k0, k1 = k0) => CAM('c2_ze', ZK(k0), ZK(k1));   // closes da calcada um pouco mais abertos (como no Dia 1)
const GZ2 = [5.2, 8.1], GZR2 = [5.42, 7.54], GCURB = [5.35, 7.45];
const zeSit2 = (T, o = {}) => ZE(ZSIT, T, { dir: -1, turn: .5, ex: 'hot', ...o, p: o.p || SIT(o.fan === 0 ? {} : abana(CLK, o.fan ?? .8)) });
GSH.g_calc30 = [[0, { p: 'c2_rua', cam: CAM('c2_rua', [3.0, 8.8, 1.2, 1.35, 0, 0], [4.5, 8.8, 1.2, 1.5, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: 'tired', A: { autoTalk: 0 } }), WK('c2_rua', 'gabriel', [[-1.0, 8.7], GZ2], lt, 0, 1.2, T, { ex: 'sad', sdir: 1 })], post: POEIRA(.5) }]];
const TELE = wtt('televisão', 157.6);
S(LT(36) - .15, { p: 'c2_ze', cam: CAMZ2([5.7, 8.7, 1.1, 1.35, 30, 0], [5.7, 8.7, 1.1, 1.48, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: T > TELE - .3 ? 'shock' : 'smile', fan: T > wtt('melancia', 155.6) - .2 ? 0 : .8, p: T > wtt('melancia', 155.6) - .2 ? SIT({ b: TG(-60, -90), f: TG(60, -96) }) : undefined }),
    GB(GZ2, T, { dir: 1, turn: .4, ex: 'sad' })], post: POEIRA(.4) });
S(LT(37) - .1, { p: 'c2_zerev', dof: 1, cam: CAM('c2_zerev', [GZR2[0], GZR2[1], 1.58, 1.25, 0, 0], [GZR2[0], GZR2[1], 1.58, 1.36, 0, 0]),
  actors: (lt, T) => [GB(GZR2, T, { dir: 1, turn: .6, ex: 'deadpan' })], post: POEIRA(.35) });
S(LT(38) - .15, { p: 'c2_ze', dof: 1, cam: CAMZ2([ZSIT[0], ZSIT[1], 1.2, 1.9, 0, 0], [ZSIT[0], ZSIT[1], 1.2, 2.1, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: 'sad', fan: 0, p: SIT({ b: TG(10, -40), f: TG(24, -44) }) })], post: POEIRA(.35) });
GSH.g_senta = [[0, { p: 'c2_ze', cam: CAMZ2([5.8, 8.3, .8, 1.4, 0, 0], [5.8, 8.3, .8, 1.55, 0, 0]),
  actors: (lt, T) => { const k = clamp((lt - .2) / .9); return [zeSit2(T, { ex: 'neutral', fan: .4, A: { autoTalk: 0 } }),
    GB([lerp(GZ2[0], GCURB[0], k), lerp(GZ2[1], GCURB[1], k)], T, { dir: 1, turn: .45, ex: 'sad', p: k > .5 ? SIT({ air: 0, b: TG(14, -40), f: TG(30, -44) }) : POSE.idle(), A: { autoTalk: 0, z: 0 } })] }, post: POEIRA(.35) }]];
const gbCurb = (T, o = {}) => GB(GCURB, T, { dir: 1, turn: .5, ex: 'sad', A: { z: 0 }, ...o, p: o.p || SIT({ air: 0, b: TG(14, -40), f: TG(30, -44) }) });
S(LT(39) - .15, { p: 'c2_ze', dof: 1, cam: CAMZ2([5.9, 8.2, 1.0, 1.9, 0, 0], [5.9, 8.2, 1.0, 2.1, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: 'neutral', fan: .5 }), gbCurb(T, { q: { tilt: 10 } })], post: POEIRA(.3) });
GSH.g_muda = [[0, { p: 'c2_ze', dof: 1, cam: CAMZ2([ZSIT[0], ZSIT[1], 1.25, 2.4, 0, 0], [ZSIT[0], ZSIT[1], 1.25, 2.6, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: lt < .35 ? 'neutral' : 'sorrow', fan: lt < .35 ? .5 : 0, p: lt < .35 ? undefined : SIT({ b: TG(10, -40), f: TG(24, -44) }), q: { look: [-.6, .3] }, A: { autoTalk: 0 } })], post: POEIRA(.25) }]];
S(LT(40) - .15, { p: 'c2_ze', cam: CAMZ2([5.9, 8.2, 1.0, 1.7, 0, 0], [5.9, 8.2, 1.0, 1.85, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: 'moved', fan: 0, p: SIT({ b: [-12, -6], f: TG(84, -70) }), q: { look: [-.6, .3] } }), gbCurb(T, { ex: T > wtt('melhoram', 169.6) ? 'moved' : 'sad', turn: .6 })], post: POEIRA(.25) });
S(wtt('Se', 170.6) - .2, { p: 'c2_rua', cam: CAM('c2_rua', [5.0, 8.3, 1.0, 1.5, 0, 0], [5.0, 8.3, 1.0, 1.3, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: 'moved', fan: 0, p: SIT({ b: [-12, -6], f: TG(84, -70) }) }), gbCurb(T, { ex: 'moved' })], post: POEIRA(.45) });
GSH.g_fim30 = [[0, { p: 'c2_rua', cam: CAM('c2_rua', [4.0, 8.0, 1.0, 1.3, 0, 0], [2.0, 7.0, 1.0, 1.12, 0, 0]),
  actors: (lt, T) => [zeSit2(T, { ex: 'tired', fan: .4, A: { autoTalk: 0 } }), gbCurb(T, { ex: 'tired', A: { z: 0, autoTalk: 0 } })], post: POEIRA(.7, 1.3), fout: .5 }]];

// ---------- DIA 45: a fila do caminhao-pipa ----------
// fila: da mangueira (atras do caminhao) para dentro da praca, em diagonal; Gabriel e Seu Ze no meio
const FILA = [['mor5', 1009.4, -5.4, 'tired', 'galao'], ['mor2', 1008.5, -4.9, 'worried', 'balde'], ['morador', 1007.6, -4.4, 'annoyed', 'balde'], ['mor1', 1006.7, -3.95, 'tired', 'baldeAzul'],
  ['mor4', 1005.8, -3.5, 'hot', 'galao'], ['mor3', 1004.9, -3.1, 'tired', 'balde'], ['mor6', 1004.0, -2.75, 'worried', 'bacia'], ['mor8', 1003.1, -2.4, 'tired', 'galao'],
  ['mor7', 999.4, -.95, 'tired', 'balde'], ['kid1', 998.6, -.6, 'neutral', 'copo'], ['mor2', 997.8, -.25, 'hot', 'baldeAzul'], ['mor5', 997.0, .1, 'tired', 'galao'],
  ['mor1', 996.2, .45, 'worried', 'balde'], ['mor3', 995.4, .8, 'tired', 'bacia'], ['mor4', 994.6, 1.15, 'hot', 'balde']];
const GFI = [1001.6, -1.9], ZFI = [1000.6, -1.45], MOR = [1007.6, -4.4];
function filaActs(n, T, o = {}) {
  const ag = o.agita || 0;
  return FILA.filter((f, i) => !(o.skip && o.skip.includes(i))).map(([ch, x, y, ex, hold], i) => {
    const sh = ag * noise1(CLK * 2 + i, i) * .25;
    return A(ch, [x + sh, y + sh * .5], pose(ag > .3 && i % 3 == 0 ? { b: TG(-30, -150), f: TG(60, -150) } : POSE.idle(), { ex: ag > .3 ? (i % 2 ? 'angry' : 'worried') : ex, turn: .35 + (i % 3) * .1 }, { hold }),
      { T, dir: o.dirF ?? 1, autoTalk: 0, seed: 50 + i * 3, noGest: 1 });
  });
}
const pipaArr = (n, k) => SPR(n, 'pipa', [1006.5, -8.6], lerp(2600, 0, eio(k)), 0, { sh: [1002.5, 1011.5, -8.6, 2.6] });
const buzina = (lt, t0) => { if (lt > t0 && lt < t0 + .9) pop(lt - t0, W * .74, H * .4, 'BI-BIII!', { col: '#ffd23f' }) };
dayShot(45, { p: 'c2_praca', cam: CAM('c2_praca', [1003, 2, 2.0, 1.08, 0, 0], [1003, 2, 2.0, 1.14, 0, 0]), actors: (lt, T) => [pipaArr('c2_praca', clamp(lt / 2.8))], post: POEIRA(.4) });
S(LT(41) - .15, { p: 'c2_praca', cam: CAM('c2_praca', [1004, -3, 1.6, 1.14, 0, 0], [1005, -4, 1.6, 1.3, 0, 0]),
  actors: (lt, T) => [pipaArr('c2_praca', 1), ...filaActs('c2_praca', T, { dirF: 1 })], post: (lt) => { dustFX(CLK, .4); buzina(lt, .2) } });
S(wtt('Dezenas', 178.3) - .25, { p: 'c2_fila', cam: CAM('c2_fila', [999.5, -1.2, 1.2, 1.12, 120, 0], [999.5, -1.2, 1.2, 1.28, 0, 0]),
  actors: (lt, T) => [...filaActs('c2_fila', T, { dirF: 1 }), GB(GFI, T, { dir: 1, turn: .4, ex: 'tired', hold: 'balde', A: { autoTalk: 0 } }), ZE(ZFI, T, { dir: 1, turn: .4, ex: 'hot', hold: 'balde', A: { autoTalk: 0 } })], post: POEIRA(.35) });
S(LT(42) - .15, { p: 'c2_filarev', cam: CAM('c2_filarev', [ZFI[0], ZFI[1], 1.3, 1.5, 60, 0], [ZFI[0], ZFI[1], 1.3, 1.65, 30, 0]),   // sem o fim da fila (ficaria entre a camera e o Ze)
  actors: (lt, T) => [SPR('c2_filarev', 'pipa', [1006.5, -8.6]), ...filaActs('c2_filarev', T, { dirF: 1, skip: [8, 9, 10, 11, 12, 13, 14] }), GB(GFI, T, { dir: -1, turn: .5, ex: 'tired', hold: 'balde' }),
    ZE(ZFI, T, { dir: 1, turn: .6, ex: T > wtt('dinheiro', 186.0) - .3 ? 'shock' : 'annoyed', p: POSE.point(), q: { b: [-12, -6] }, hold: null, holdB: 'balde' })], post: POEIRA(.3) });
S(LT(43) - .15, { p: 'c2_fila', dof: 1, cam: CAM('c2_fila', [GFI[0], GFI[1], 1.55, 2.0, 0, 0], [GFI[0], GFI[1], 1.55, 2.12, 0, 0]),
  actors: (lt, T) => [...filaActs('c2_fila', T, { skip: [] }), GB(GFI, T, { dir: 1, turn: .55, ex: 'tired', hold: 'balde' }), ZE(ZFI, T, { dir: 1, turn: .4, ex: 'hot', hold: 'balde' })], post: POEIRA(.3) });
S(LT(44) - .15, { p: 'c2_filarev', dof: 1, cam: CAM('c2_filarev', [ZFI[0], ZFI[1], 1.4, 1.95, 0, 0], [ZFI[0], ZFI[1], 1.4, 2.1, -20, 0]),
  actors: (lt, T) => [SPR('c2_filarev', 'pipa', [1006.5, -8.6]), GB(GFI, T, { dir: -1, turn: .5, ex: 'smile', hold: 'balde' }),
    ZE(ZFI, T, { dir: 1, turn: .7, ex: 'happy', p: T > wtt('balde', 191.7) - .3 ? { b: [-12, -6], f: TG(40, -170), hold: 'balde' } : { b: [-12, -6], f: TG(12, 6), hold: 'balde' } })],
  over: (lt, T) => { if (T > wtt('balde', 191.7)) for (let i = 0; i < 4; i++) sparkle(W * (.42 + i * .05), H * (.18 + (i % 2) * .08), 20, clamp((T - wtt('balde', 191.7)) / .3)) }, post: POEIRA(.25) });
// fala 45: o morador grita la na frente (tambem e o 2o corte da previa)
S(LT(45) - .15, { p: 'c2_praca', cam: CAM('c2_praca', [MOR[0], MOR[1], 1.5, 2.2, -40, 0], [MOR[0], MOR[1], 1.5, 2.45, -60, 0]),
  shake: (lt) => lt < .35 ? (1 - lt / .35) * .5 : 0,
  actors: (lt, T) => [pipaArr('c2_praca', 1), ...filaActs('c2_praca', T, { skip: [2] }), P('morador', MOR, T, { dir: 1, turn: .55, ex: 'angry', p: { b: [-12, -6], f: [120, -30] }, holdB: 'balde' })], post: POEIRA(.3) });
GSH.g_agita = [[0, { p: 'c2_fila', handheld: 1.3, cam: CAM('c2_fila', [1000.0, -1.3, 1.3, 1.3, 0, 0], [1000.0, -1.3, 1.3, 1.42, 30, 0]),
  actors: (lt, T) => [...filaActs('c2_fila', T, { agita: clamp(lt / .4) }), GB(GFI, T, { dir: lt < .9 ? 1 : -1, turn: .6, ex: 'worried', hold: 'balde', A: { autoTalk: 0 } }), ZE(ZFI, T, { dir: 1, turn: .4, ex: 'scared', hold: 'balde', A: { autoTalk: 0 } })], post: POEIRA(.4) }]];
S(LT(46) - .15, { p: 'c2_fila', dof: 1, cam: CAM('c2_fila', [GFI[0], GFI[1], 1.6, 2.0, 0, 0], [GFI[0], GFI[1], 1.6, 2.5, 0, 0], e => e),
  actors: (lt, T) => [...filaActs('c2_fila', T, { agita: .2 }), GB(GFI, T, { dir: 1, turn: .65, ex: 'stern', hold: 'balde', A: { autoTalk: 0 } })], post: POEIRA(.25) });
GSH.g_fim45 = [[0, { p: 'c2_praca', cam: CAM('c2_praca', [1003, -1, 1.6, 1.25, 0, 0], [1003, -1, 1.6, 1.08, 0, 0]), actors: (lt, T) => [pipaArr('c2_praca', 1), ...filaActs('c2_praca', T)], post: POEIRA(.6, 1.2), fout: .4 }]];

// ---------- DIA 60: o acude seco ----------
const GAC = [1501.2, -1.4], ZAC = [1502.2, -1.1];   // na frente do barco
dayShot(60, { p: 'c2_acude', cam: CAM('c2_acude', [1502, 20, 0, 1.1, 0, 0], [1502, 20, 0, 1.2, 0, 0]), post: POEIRA(.6, .7) });
S(LT(47) - .15, { p: 'c2_acude', cam: CAM('c2_acude', [1497, 0, 0, 1.2, 0, 0], [1498, 2, 0, 1.45, 0, 0]),
  actors: (lt, T) => [WK('c2_acude', 'gabriel', [[1494, -12], [1494, -4]], lt, 1.0, 5.2, T, { ex: 'sad', sdir: 1 }), WK('c2_acude', 'ze', [[1494.8, -13.5], [1494.8, -5.2]], lt, 1.0, 5.2, T, { ex: 'tired', sdir: 1 })],
  post: POEIRA(.5, .7) });
GSH.g_acude = [[0, { p: 'c2_acude2', cam: CAM('c2_acude2', [1502, .5, .8, 1.2, 0, 0], [1502, .6, .8, 1.38, 0, 0]),
  actors: (lt, T) => [WK('c2_acude2', 'gabriel', [[1498.6, -4.2], GAC], lt, .3, 2.9, T, { ex: 'sad', sdir: 1 }), WK('c2_acude2', 'ze', [[1499.4, -5.2], ZAC], lt, .5, 3.0, T, { ex: 'sad', sdir: 1 })],
  post: POEIRA(.55, .7) }]];
S(LT(48) - .15, { p: 'c2_acude2', dof: 1, cam: CAM('c2_acude2', [GAC[0], GAC[1], 1.5, 2.0, 0, 0], [GAC[0], GAC[1], 1.5, 2.15, 0, 0]),
  actors: (lt, T) => [GB(GAC, T, { dir: 1, turn: .6, ex: 'sorrow', q: { look: [.3, .5] } }), ZE(ZAC, T, { dir: -1, turn: .3, ex: 'sad' })], post: POEIRA(.35, .7) });
S(LT(49) - .15, { p: 'c2_acudechao', cam: CAM('c2_acudechao', [ZAC[0], ZAC[1], .9, 1.25, 0, 0], [ZAC[0], ZAC[1], .9, 1.4, 0, 0]),
  actors: (lt, T) => [ZE(ZAC, T, { dir: -1, turn: .55, ex: T > wtt('peixes', 216.4) - .3 ? 'smile' : 'sad', p: T > wtt('pesquei', 213.4) - .2 && T < wtt('peixes', 216.4) ? { b: [-12, -6], f: TG(60, -150) } : POSE.idle() }), GB(GAC, T, { dir: 1, turn: .2, ex: 'sad' })],
  post: POEIRA(.3, .7) });
S(LT(50) - .1, { p: 'c2_acude2', dof: 1, cam: CAM('c2_acude2', [GAC[0], GAC[1], 1.55, 2.3, 0, 0], [GAC[0], GAC[1], 1.55, 2.4, 0, 0]), actors: (lt, T) => [GB(GAC, T, { dir: 1, turn: .6, ex: 'worried' })], post: POEIRA(.3) });
const PICA = wtt('picareta', 221.3);
S(LT(51) - .15, { p: 'c2_acudechao', cam: CAM('c2_acudechao', [ZAC[0], ZAC[1], 1.0, 1.55, 0, 0], [ZAC[0], ZAC[1], 1.0, 1.7, 0, 0]),
  actors: (lt, T) => { const dig = T > PICA - .2; const sw = Math.sin((T - PICA) * 7) > 0;
    return [ZE(ZAC, T, { dir: -1, turn: .45, ex: dig ? 'determined' : 'deadpan', p: dig ? (sw ? POSE.swing0() : POSE.swing1()) : POSE.shrug(), hold: dig ? 'enxada' : null }), GB(GAC, T, { dir: 1, turn: .25, ex: T > PICA + .8 ? 'smile' : 'sad' })] },
  post: (lt, T) => { dustFX(CLK, .3); if (T > PICA && T < PICA + 1.4) pop(T - PICA, W * .5, H * .3, 'TOC! TOC!', { col: '#ffd23f' }) } });
GSH.g_silencio = [[0, { p: 'c2_acude2', dof: 1, cam: CAM('c2_acude2', [GAC[0], GAC[1], 1.5, 2.0, 0, 0], [GAC[0], GAC[1], 1.5, 2.25, 0, 0]),
  actors: (lt, T) => { const k = clamp((lt - .7) / .5); return [GB(GAC, T, { dir: 1, turn: .55, ex: k > .5 ? 'sorrow' : 'laugh', q: k < 1 ? riso(lt, 1 - k) : { look: [.5, .5] }, A: { autoTalk: 0 } }), ZE(ZAC, T, { dir: -1, turn: .3, ex: k > .5 ? 'sad' : 'smile', A: { autoTalk: 0 } })] },
  post: POEIRA(.4, .8) }]];
S(LT(52) - .15, { p: 'c2_acudechao', dof: 1, cam: CAM('c2_acudechao', [GAC[0], GAC[1], 1.2, 1.7, 0, 0], [GAC[0], GAC[1], 1.2, 1.85, 0, 0]),
  actors: (lt, T) => [GB(GAC, T, { dir: 1, turn: .5, ex: 'sorrow' }), ZE(ZAC, T, { dir: -1, turn: .3, ex: 'sad' })], post: POEIRA(.3) });
S(LT(53) - .15, { p: 'c2_acude', cam: CAM('c2_acude', [1501, 0, 0, 1.6, 0, 0], [1501, 2, 0, 1.25, 0, 0]),
  actors: (lt, T) => [GB(GAC, T, { dir: 1, turn: .2, ex: 'sorrow' }), ZE(ZAC, T, { dir: -1, turn: .2, ex: 'sad' })], post: POEIRA(.5, .7) });
GSH.g_vento60 = [[0, { p: 'c2_acudechao', cam: CAM('c2_acudechao', [1503.2, 1.6, .5, 1.3, 0, 0], [1503.2, 1.6, .5, 1.45, 0, 0]), post: POEIRA(1.0, 1.6), fout: .4 }]];

// ---------- DIA 90: o mercadinho, a decisao, o cafe do Seu Ze ----------
const CMR = [652.15, 1.75], GMR = [649.75, .05];
const merc = (n, T, o = {}) => [P('comerciante', CMR, T, { dir: -1, turn: .4, ex: o.cex || 'tired', p: o.cp || POSE.idle(), A: { front: n == 'c2_merc2' } }),
  GB(GMR, T, { dir: 1, turn: o.gturn ?? -.15, ex: o.gex || 'worried', p: o.gp || POSE.idle(), A: { front: n == 'c2_merc' } })];
dayShot(90, { p: 'c2_merc', cam: CAM('c2_merc', [649, 3.5, 1.5, 1.1, 0, 0], [649, 3.5, 1.5, 1.18, 0, 0]), actors: (lt, T) => [P('comerciante', CMR, T, { dir: -1, turn: .4, ex: 'tired', A: { autoTalk: 0 } })] });
S(LT(54) - .15, { p: 'c2_merc', cam: CAM('c2_merc', [647.6, 3.6, 1.4, 1.55, -100, 0], [652.6, 3.6, 1.4, 1.55, 100, 0]),
  actors: (lt, T) => [P('comerciante', [652.4, 3.0], T, { dir: 1, turn: .2, ex: 'tired', p: { b: [-12, -6], f: TG(70, -130) }, A: { autoTalk: 0 } })] });
S(LT(55) - .15, { p: 'c2_merc', cam: CAM('c2_merc', [650.85, 1.0, 1.3, 1.2, 0, 0], [650.85, 1.0, 1.3, 1.3, 0, 0]), actors: (lt, T) => merc('c2_merc', T, { gex: 'confused', gp: POSE.point() }) });
S(LT(56) - .15, { p: 'c2_merc', dof: 1, cam: CAM('c2_merc', [CMR[0], CMR[1], 1.45, 1.95, 60, 0], [CMR[0], CMR[1], 1.45, 2.15, 40, 0]),
  actors: (lt, T) => merc('c2_merc', T, { cex: 'tired', cp: T > wtt('plantação', 244.0) ? POSE.shrug() : POSE.explain(CLK) }) });
S(LT(57) - .15, { p: 'c2_merc2', dof: 1, cam: CAM('c2_merc2', [GMR[0], GMR[1], 1.5, 1.8, 0, 0], [GMR[0], GMR[1], 1.5, 1.95, 0, 0]), actors: (lt, T) => merc('c2_merc2', T, { gturn: .7, gex: 'worried' }) });
S(LT(58) - .15, { p: 'c2_merc', dof: 1, cam: CAM('c2_merc', [650.9, 1.0, 1.4, 1.42, 0, 0], [650.9, 1.0, 1.4, 1.6, 0, 0]),
  actors: (lt, T) => merc('c2_merc', T, { cex: 'whisper', cp: { b: [-12, -6], f: TG(40, -120) }, gex: T > wtt('Lagoa', 252.6) ? 'hope' : 'worried' }).map(a => a.ch == 'comerciante' ? { ...a, pose: { ...a.pose, lean: 14 } } : a) });
// casa: Gabriel conta para a mae (falas 59 a 63)
const LFG = [510.2, 3.4], GKC = [507.0, 1.7];
const luFog = (T, o = {}) => LC(LFG, T, { dir: 1, turn: .3, ex: 'neutral', hold: 'colher', p: { b: [-12, -6], f: TG(60, -60) }, ...o });
GSH.g_casa90 = [[0, { p: 'c1_coz', cam: CAM('c1_coz', [508.6, 2.4, 1.1, 1.3, 0, 0], [508.6, 2.4, 1.1, 1.38, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), luFog(T, { A: { autoTalk: 0 } }), WK('c1_coz', 'gabriel', [[503.6, 1.0], GKC], lt, 0, .95, T, { ex: 'hope', run: .4, sdir: 1 })] }]];
S(LT(59) - .15, { p: 'c1_coz', cam: CAM('c1_coz', [508.6, 2.4, 1.2, 1.45, 0, 0], [508.6, 2.4, 1.2, 1.6, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), luFog(T, { dir: lt > .8 ? -1 : 1, ex: lt > .8 ? 'confused' : 'neutral' }), GB(GKC, T, { dir: 1, turn: .45, ex: 'hope', p: POSE.explain(CLK) })] });
S(LT(60) - .1, { p: 'c1_coz', dof: 1, cam: CAM('c1_coz', [LFG[0], LFG[1], 1.35, 2.1, -40, 0], [LFG[0], LFG[1], 1.35, 2.25, -40, 0]), actors: (lt, T) => [luFog(T, { dir: -1, turn: .55, ex: 'worried' })] });
S(LT(61) - .15, { p: 'c1_coz', dof: 1, cam: CAM('c1_coz', [GKC[0], GKC[1], 1.45, 1.95, 40, 0], [GKC[0], GKC[1], 1.45, 2.1, 30, 0]), actors: (lt, T) => [GB(GKC, T, { dir: 1, turn: .55, ex: 'determined' })] });
S(LT(62) - .1, { p: 'c1_coz', cam: CAM('c1_coz', [508.6, 2.4, 1.2, 1.6, 0, 0], [508.6, 2.4, 1.2, 1.7, 0, 0]),
  actors: (lt, T) => [baldes('c1_coz'), luFog(T, { dir: -1, turn: .4, ex: 'worried', p: POSE.idle(), hold: null }), GB(GKC, T, { dir: 1, turn: .4, ex: 'neutral' })] });
S(LT(63) - .1, { p: 'c1_coz', dof: 1, cam: CAM('c1_coz', [GKC[0], GKC[1], 1.45, 2.1, 30, 0], [GKC[0], GKC[1], 1.45, 2.2, 30, 0]), actors: (lt, T) => [GB(GKC, T, { dir: 1, turn: .55, ex: 'determined', q: { headY: Math.sin(lt * 8) * 3 } })] });
// casa do Seu Ze: a cadeira e o radio (falas 64 a 69)
const ZCZ = [599.15, .95], GCZ = [600.6, .9], RADIO = [600.5, 2.6, .9];
const zeCasa = (T, o = {}) => ZE(ZCZ, T, { dir: 1, turn: .55, ex: 'neutral', ...o, p: SIT(o.p || {}) });
const radioOn = (n, a = .7) => (lt) => { const p = scrP(proj(n, RADIO[0], RADIO[1] - .1, RADIO[2] + .1)); radioWaves(p[0], p[1], CLK, a, .9) };
GSH.g_ze90 = [[0, { p: 'c1_casaze', cam: CAM('c1_casaze', [600, 1.4, 1.1, 1.18, 0, 0], [600, 1.4, 1.1, 1.28, 0, 0]),
  actors: (lt, T) => [zeCasa(T, { ex: 'smile', p: { b: [-12, -6], f: TG(30, -40), hold: 'canecaCafe' }, A: { autoTalk: 0 } }), WK('c1_casaze', 'gabriel', [[602.6, -1.6], GCZ], lt, .1, 1.1, T, { ex: 'worried', sdir: -1 })], over: radioOn('c1_casaze') }]];
S(LT(64) - .15, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [ZCZ[0], ZCZ[1], 1.0, 1.8, 0, 0], [ZCZ[0], ZCZ[1], 1.0, 2.0, 0, 0]),
  actors: (lt, T) => [zeCasa(T, { ex: T < wtt('Rapaz', 268.0) ? 'shock' : 'annoyed', p: T < wtt('Rapaz', 268.0) ? { b: TG(-30, -40), f: TG(30, -40), hold: 'canecaCafe' } : { b: [-12, -6], f: [110, 40], hold: 'canecaCafe' } })], over: radioOn('c1_casaze', .4) });
S(LT(65) - .15, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [GCZ[0], GCZ[1], 1.5, 1.9, 0, 0], [GCZ[0], GCZ[1], 1.5, 2.05, 0, 0]),
  actors: (lt, T) => [GB(GCZ, T, { dir: -1, turn: .5, ex: 'worried', p: POSE.chest() })], over: radioOn('c1_casaze', .4) });
S(LT(66) - .15, { p: 'c1_casaze', cam: CAM('c1_casaze', [600, 1.0, 1.0, 1.45, 0, 0], [600, 1.0, 1.0, 1.58, 0, 0]),
  actors: (lt, T) => [zeCasa(T, { ex: 'suspicious', p: { b: [-12, -6], f: TG(36, -100), hold: 'canecaCafe' }, q: { look: [.8, -.2] } }), GB(GCZ, T, { dir: -1, turn: .4, ex: 'worried' })], over: radioOn('c1_casaze', .4) });
S(LT(67) - .1, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [GCZ[0], GCZ[1], 1.5, 2.1, 0, 0], [GCZ[0], GCZ[1], 1.5, 2.2, 0, 0]), actors: (lt, T) => [GB(GCZ, T, { dir: -1, turn: .55, ex: 'deadpan' })], over: radioOn('c1_casaze', .4) });
const CAFE = wtt('café', 284.0);
S(LT(68) - .15, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [ZCZ[0], ZCZ[1], 1.0, 1.7, 0, 0], [ZCZ[0], ZCZ[1], 1.0, 1.95, 0, 0]),
  actors: (lt, T) => [zeCasa(T, { ex: T > CAFE - .3 ? 'cry' : 'determined', p: T > CAFE - .3 ? { over: 'both', b: TG(-4, -60), f: TG(10, -66), hold: 'canecaCafe' } : { b: [-12, -6], f: TG(20, -60), hold: 'canecaCafe' } })], over: radioOn('c1_casaze', .4) });
// pausa g_pensa: o radio, o quadro do peixe, o Seu Ze pensando
GSH.g_pensa = [
  [0, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [RADIO[0], RADIO[1], RADIO[2], 3.0, 0, 0], [RADIO[0], RADIO[1], RADIO[2], 3.2, 0, 0]), over: radioOn('c1_casaze', .5) }],
  [1.0, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [598.6, 3.15, 1.75, 2.8, 0, 0], [598.6, 3.15, 1.75, 2.95, 0, 0]) }],
  [1.9, { p: 'c1_casaze', dof: 1, cam: CAM('c1_casaze', [ZCZ[0], ZCZ[1], 1.1, 2.2, 0, 0], [ZCZ[0], ZCZ[1], 1.1, 2.4, 0, 0]),
    actors: (lt, T) => [zeCasa(T, { ex: 'sorrow', p: { over: 'f', b: TG(12, -44, -1), f: TG(10, -94, 1) }, q: { look: [.6, -.3] }, A: { autoTalk: 0 } })] }]];
S(LT(69) - .15, { p: 'c1_casaze', cam: CAM('c1_casaze', [600, 1.0, 1.1, 1.5, 0, 0], [600, 1.0, 1.1, 1.32, 0, 0]),
  actors: (lt, T) => { const up = clamp((lt - 1.0) / .8); return [up < .5 ? zeCasa(T, { ex: 'sorrow' }) : ZE([599.4, .7], T, { dir: 1, turn: .5, ex: 'determined', p: POSE.idle() }), GB(GCZ, T, { dir: -1, turn: .4, ex: lt > 2.2 ? 'smile' : 'worried' })] },
  over: radioOn('c1_casaze', .3) });
GSH.g_fim90 = [[0, { p: 'c1_casaze', cam: CAM('c1_casaze', [600, 1.0, 1.1, 1.32, 0, 0], [600, 1.0, 1.1, 1.18, 0, 0]),
  actors: (lt, T) => [ZE([599.4, .7], T, { dir: 1, turn: .5, ex: 'smile', p: { b: [-12, -6], f: TG(80, -60) }, A: { autoTalk: 0 } }), GB(GCZ, T, { dir: -1, turn: .4, ex: 'happy', p: { b: [-12, -6], f: TG(80, -60) }, A: { autoTalk: 0 } })], fout: .4 }]];
