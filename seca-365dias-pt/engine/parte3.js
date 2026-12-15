// ===================== PARTE 3: DIA 120, 150 E 180 (falas 70 a 98) =====================
// Lagoa Nova (blender/set_lagoa.py): LG=1 chegada (Dia 120 e 150) e LG=2 seco (Dia 180 a 330).
//   estrada (l1_estlong, l1_estlado, l1_estbaixo com mato na camada B, l1_estplaca), povoado (l1_chegada; poco em 0, 1
//   com a boca na camada B 'poco_fg'), roca (l1_roca, l1_cerca: cerca pela metade em y 0, x 296..304.5; l1_rega),
//   casa por dentro (l1_int / l2_int: fogao a lenha 498.6, 2.7; mesa 501.6, .2 com banco em y -.55; janela 501.8, 3.4).

// ---------- DIA 120: a estrada e a chegada a Lagoa Nova ----------
// caminhada: os tres em fila pela estrada (x ~1000), da placa (y 40) ate a camera (y 0); Seu Ze sempre atras
const roadX = y => 1000 + Math.sin((y + 40) / 160 * 3.2) * 6 * ((y + 40) / 160) + (y + 40) / 160 * 4;
const carga = { gabriel: { hold: 'trouxa', holdB: 'galaoCheio' }, lucia: { hold: 'bolsa' }, ze: { hold: 'galao' } };
function trio(n, T, y0, y1, lt, t0, t1, o = {}) {
  const L = [['gabriel', 0, 0], ['lucia', .9, -.5], ['ze', 2.6, .5]];
  return L.map(([ch, back, dx]) => { const ya = y0 + (y0 > y1 ? back : -back), yb = y1 + (y0 > y1 ? back : -back);
    return WK(n, ch, [[roadX(ya) + dx, ya], [roadX(yb) + dx, yb]], lt, t0, t1, T, { ex: ch == 'ze' ? 'tired' : o.ex || 'tired', wp: { ...carga[ch], ...(ch == 'ze' ? { lean: 10, tilt: 8 } : {}) }, sp: carga[ch], rate: ch == 'ze' ? .8 : 1, ...(o.A ? { A: o.A } : {}) }) });
}
dayShot(120, { p: 'l1_estlong', cam: CAM('l1_estlong', [1001, 20, 1.5, 1.1, 0, 0], [1001, 20, 1.5, 1.18, 0, 0]), post: (lt) => { sunGlare(W * .5, H * .05, .7); heatFX(CLK, .55) } });
S(LT(70) - .15, { p: 'l1_estlong', cam: CAM('l1_estlong', [1001, 22, 1.4, 1.18, 0, 0], [1001, 10, 1.4, 1.4, 0, 0]),
  actors: (lt, T) => trio('l1_estlong', T, 36, 12, lt, 0, 4.6), post: (lt) => { sunGlare(W * .5, H * .05, .7); heatFX(CLK, .55) } });
const EL = (y, z, dx = 0) => camOn('l1_estlado', roadX(y), y, 1.2, z, dx, 0);
S(wtt('levando', 297.2) - .4, { p: 'l1_estlado', cam: dolly(() => EL(2.5, 1.35, 100), () => EL(-1.5, 1.45, -100)),
  actors: (lt, T) => trio('l1_estlado', T, 6, -4, lt, 0, 5.5), post: POEIRA(.4, -.6) });
GSH.g_estrada = [[0, { p: 'l1_estbaixo', cam: CAM('l1_estbaixo', [1000.6, 2, 1.0, 1.12, 0, 0], [1000.6, 2, 1.0, 1.2, 0, 0]),
  actors: (lt, T) => trio('l1_estbaixo', T, 12, 4, lt, 0, 2.0), post: (lt) => { sunGlare(W * .2, H * .06, .8); heatFX(CLK, .6) } }]];
const yW = (lt, y0, sp = .9) => y0 - lt * sp;   // caminhada continua nas falas da estrada
function trioW(n, T, lt, y0, o = {}) {
  const L = [['gabriel', 0, 0], ['lucia', .9, -.5], ['ze', 2.6, .5]];
  return L.map(([ch, back, dx]) => { const y = yW(lt, y0) + back, at = [roadX(y) + dx, y];
    return A(ch, at, pose(walkPose(CLK * .9 / .98 * (ch == 'ze' ? .8 : 1) + back, 1), { ex: (o.ex && o.ex[ch]) || 'tired' }, carga[ch], ch == 'ze' ? { lean: 10, tilt: 8, sweat: 1 } : {}, (o.q && o.q[ch]) || {}), { T, dir: sdir(n, [at[0], at[1] + 1], at) });
  });
}
S(LT(71) - .15, { p: 'l1_estlado', cam: (lt) => EL(yW(lt, 2) + 2.2, 1.9, 0), actors: (lt, T) => trioW('l1_estlado', T, lt, 2, { ex: { ze: 'tired' } }), post: POEIRA(.35, -.6) });
S(LT(72) - .1, { p: 'l1_estlado', dof: 1, cam: (lt) => EL(yW(lt, 0), 2.1, 0), actors: (lt, T) => trioW('l1_estlado', T, lt, 0, { ex: { gabriel: 'determined' } }), post: POEIRA(.35, -.6) });
S(LT(73) - .15, { p: 'l1_estbaixo', cam: CAM('l1_estbaixo', [1000.8, 1, 1.2, 1.4, 0, 0], [1000.8, 1, 1.2, 1.5, 0, 0]),
  actors: (lt, T) => trioW('l1_estbaixo', T, lt, 4, { ex: { ze: 'annoyed' }, q: { ze: { b: TG(-40, -120), f: TG(40, -120) } } }), post: (lt) => heatFX(CLK, .55) });
S(LT(74) - .15, { p: 'l1_estlado', dof: 1, cam: (lt) => EL(yW(lt, -1), 2.0, -40), actors: (lt, T) => trioW('l1_estlado', T, lt, -1, { ex: { gabriel: 'smile' } }), post: POEIRA(.3, -.6) });
const JANELA = wtt('janela', 313.2);
S(LT(75) - .15, { p: 'l1_estlado', dof: 1, cam: (lt) => EL(yW(lt, -3) + 2.6, 2.2, 0), actors: (lt, T) => trioW('l1_estlado', T, lt, -3, { ex: { ze: T > JANELA - .3 ? 'happy' : 'annoyed', gabriel: T > JANELA ? 'laugh' : 'smile' }, q: { ze: T > JANELA - .3 ? { b: TG(-30, -40), f: TG(60, -110) } : {} } }),
  post: POEIRA(.3, -.6) });
GSH.g_fimest = [[0, { p: 'l1_estplaca', cam: CAM('l1_estplaca', [1001.5, 44, 1.8, 1.4, 0, 0], [1001.5, 44, 1.8, 1.6, 0, 0]), post: (lt) => heatFX(CLK, .5) }]];
// chegada: a placa LAGOA NOVA e o povoado
GSH.g_chegada = [[0, { p: 'l1_chegada', cam: CAM('l1_chegada', [-8, -6, 1.5, 1.1, 0, 0], [-6, -4, 1.5, 1.22, 0, 0]),
  actors: (lt, T) => [['gabriel', 0, 0], ['lucia', .9, -.6], ['ze', 2.4, .4]].map(([ch, b, dx]) => WK('l1_chegada', ch, [[-15 + dx, -15.5 - b], [-9 + dx, -10 - b]], lt, 0, 2.6, T, { ex: ch == 'ze' ? 'tired' : 'hope', wp: carga[ch], sp: carga[ch] })),
  post: (lt) => heatFX(CLK, .35) }]];
// no poco: Antonio organiza os moradores (fala 76) e recebe os tres (falas 77 a 83)
const ANP = [.5, -.6], GP = [-1.2, -2.0], LP = [-2.05, -2.25], ZP = [-.35, -2.55];
const POVO1 = [['mor1', 2.9, .3, -1, 'neutral', 'baldeCheio'], ['mor4', -1.8, 2.8, 1, 'neutral', 'balde'], ['mor7', 3.6, -1.4, -1, 'tired', 'galao'], ['kid2', 4.2, -2.6, -1, 'happy', 'copo'], ['mor6', -3.0, 1.9, 1, 'neutral', 'bacia']];
const frontY = (L, y = 1.0) => L.map(a => a && a.at && a.at[1] < y ? { ...a, front: true } : a);
const anto = (T, o = {}) => AT(ANP, T, { dir: -1, turn: .45, ex: 'stern', ...o });
const tres = (T, o = {}) => [GB(GP, T, { dir: 1, turn: .4, ex: 'worried', ...carga.gabriel, ...(o.g || {}) }), LC(LP, T, { dir: 1, turn: .4, ex: 'worried', ...carga.lucia, ...(o.l || {}) }), ZE(ZP, T, { dir: 1, turn: .3, ex: 'tired', ...carga.ze, ...(o.z || {}) })];
S(LT(76) - .15, { p: 'l1_poco', cam: CAM('l1_poco', [0, 0, 1.2, 1.12, 0, 0], [.2, -.5, 1.3, 1.38, 0, 0]),
  actors: (lt, T) => frontY([...EXTRAS('l1_poco', T, POVO1), anto(T, { ex: 'neutral', p: lt < 3 ? POSE.point() : POSE.idle(), A: { autoTalk: 0 } }),
    ...[['gabriel', GP], ['lucia', LP], ['ze', ZP]].map(([ch, at]) => WK('l1_poco', ch, [[at[0] - 2.6, at[1] + 2.2], at], lt, 1.2, 4.2, T, { ex: 'worried', wp: carga[ch], sp: carga[ch], sdir: 1 }))]),
  post: (lt) => { heatFX(CLK, .3); if (lt > 2.2) lowerThird(lt - 2.2, 'ANTÔNIO', 'AGRICULTOR DE LAGOA NOVA') } });
const PC = (at, z, dx = 0, dy = 0) => camOn('l1_pococlose', at[0], at[1], 1.45, z, dx, dy);
S(LT(77) - .15, { p: 'l1_pococlose', dof: 1, cam: dolly(() => PC(ANP, 1.1, 0), () => PC(ANP, 1.22, 0)), actors: (lt, T) => frontY([anto(T, { ex: 'suspicious' }), ...EXTRAS('l1_pococlose', T, POVO1.slice(0, 1))]) });
S(LT(78) - .15, { p: 'l1_poco', dof: 1, cam: CAM('l1_poco', [GP[0], GP[1], 1.5, 1.8, 0, 0], [GP[0], GP[1], 1.5, 1.95, 0, 0]), actors: (lt, T) => frontY([...tres(T, { g: { ex: 'sad' } })]) });
S(LT(79) - .15, { p: 'l1_poco', cam: CAM('l1_poco', [.3, -1.4, 1.3, 1.35, 0, 0], [.3, -1.4, 1.3, 1.48, 0, 0]),
  actors: (lt, T) => frontY([...EXTRAS('l1_poco', T, POVO1.slice(1, 3)), anto(T, { p: POSE.explain(CLK) }), ...tres(T)]) });
S(wtt('Não', 330.9) - .2, { p: 'l1_pococlose', dof: 1, cam: dolly(() => PC(ANP, 1.25, -20), () => PC(ANP, 1.4, -20)), actors: (lt, T) => frontY([anto(T, { ex: 'stern', p: POSE.stop() })]) });
S(LT(80) - .15, { p: 'l1_poco', dof: 1, cam: CAM('l1_poco', [LP[0], LP[1], 1.4, 1.95, 0, 0], [LP[0], LP[1], 1.4, 2.1, 0, 0]), actors: (lt, T) => frontY([...tres(T, { l: { ex: 'determined', p: POSE.chest() } })]) });
S(LT(81) - .15, { p: 'l1_pococlose', cam: dolly(() => PC([.6, -1.2], 1.3), () => PC([.6, -1.2], 1.45)),
  actors: (lt, T) => frontY([anto(T, { ex: T > wtt('Amanhã', 339.6) ? 'smile' : 'neutral', p: T > wtt('Amanhã', 339.6) ? { b: [-12, -6], f: TG(90, -40) } : POSE.chin() }), ...tres(T, { g: { ex: T > wtt('Amanhã', 339.6) ? 'relief' : 'worried' } })]) });
S(LT(82) - .1, { p: 'l1_poco', dof: 1, cam: CAM('l1_poco', [ZP[0], ZP[1], 1.4, 2.1, 0, 0], [ZP[0], ZP[1], 1.4, 2.2, 0, 0]), actors: (lt, T) => frontY([...tres(T, { z: { ex: 'hope', p: { b: [-12, -6], f: TG(30, -90) } } })]) });
GSH.g_cafe = [[0, { p: 'l1_pococlose', dof: 1, cam: dolly(() => PC(ANP, 1.45), () => PC(ANP, 1.58)),
  actors: (lt, T) => frontY([anto(T, { ex: 'confused', q: { tilt: 12, look: [-.6, 0] }, A: { autoTalk: 0 } })]), over: (lt) => { if (lt > .2) pop(lt - .2, W * .62, H * .26, '?', { size: 140, col: '#ffffff' }) } }]];
S(LT(83) - .15, { p: 'l1_poco', cam: CAM('l1_poco', [-.6, -1.6, 1.3, 1.45, 0, 0], [-.6, -1.6, 1.3, 1.55, 0, 0]),
  actors: (lt, T) => frontY([anto(T, { ex: 'smile' }), ...tres(T, { g: { ex: 'smile', p: { b: [-12, -6], f: TG(50, -70) } }, z: { ex: 'hope' } })]) });
GSH.g_fim120 = [[0, { p: 'l1_poco', cam: CAM('l1_poco', [0, -.5, 1.3, 1.4, 0, 0], [0, -.5, 1.3, 1.15, 0, 0]),
  actors: (lt, T) => frontY([...EXTRAS('l1_poco', T, POVO1), anto(T, { ex: 'smile', q: riso(lt, .4), A: { autoTalk: 0 } }), ...tres(T, { g: { ex: 'smile', A: { autoTalk: 0 } }, z: { ex: 'smile', A: { autoTalk: 0 } } })]), fout: .3 }]];

// ---------- DIA 150: a roca, a cerca do Seu Ze e o jantar ----------
const GRC = [296.4, 2.3], ATR = [299.8, 4.2], ZCE = [300.2, -.75], ATC = [302.1, -.4];
dayShot(150, { p: 'l1_roca', cam: CAM('l1_roca', [300, 4, 1.0, 1.1, 0, 0], [300, 4, 1.0, 1.18, 0, 0]),
  actors: (lt, T) => [AT(ATR, T, { dir: -1, turn: .3, ex: 'neutral', hold: 'enxada', p: Math.sin(CLK * 3) > 0 ? POSE.swing0() : POSE.swing1(), A: { autoTalk: 0 } })], post: CALOR(.3) });
S(LT(84) - .15, { p: 'l1_roca', cam: CAM('l1_roca', [296, 2, 1.0, 1.25, 0, 0], [298, 2.6, 1.0, 1.42, 0, 0]),
  actors: (lt, T) => [AT(ATR, T, { dir: -1, turn: .3, ex: 'neutral', hold: 'enxada', p: Math.sin(CLK * 3) > 0 ? POSE.swing0() : POSE.swing1(), A: { autoTalk: 0 } }),
    WK('l1_roca', 'gabriel', [[292.5, .8], [297.5, 2.3]], lt, 0, 4.0, T, { ex: 'tired', wp: { hold: 'baldeCheio', holdB: 'baldeCheio', lean: 6 }, sp: { hold: 'baldeCheio', holdB: 'baldeCheio' }, sdir: 1 })], post: CALOR(.3) });
const LFL = [499.3, 2.05];
const luFogao = (T, o = {}) => LC(LFL, T, { dir: -1, turn: .4, ex: 'neutral', hold: 'colher', p: { b: [-12, -6], f: TG(60, -40) }, ...o });
const fumaca = (n) => (lt) => { const p = scrP(proj(n, 498.6, 2.75, 1.25)); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 6; i++) { const u = ((CLK * .35 + i / 6) % 1); X.globalAlpha = .35 * (1 - u); X.fillStyle = '#f2efe8'; X.beginPath(); X.arc(p[0] + Math.sin(CLK + i) * 20 * u, p[1] - u * 240, 18 + u * 40, 0, 7); X.fill() } X.restore() };
S(wtt('comida', 351.6) - .3, { p: 'l1_int', cam: CAM('l1_int', [499, 2.4, 1.2, 1.5, 0, 0], [499, 2.4, 1.2, 1.62, 0, 0]), actors: (lt, T) => [luFogao(T, { A: { autoTalk: 0 } })], over: fumaca('l1_int') });
// a cerca pela metade
const zeCerca = (T, o = {}) => ZE(ZCE, T, { dir: 1, turn: .4, ex: 'neutral', p: POSE.chin(), ...o });
S(LT(85) - .15, { p: 'l1_cerca', cam: CAM('l1_cerca', [301.0, -.6, 1.1, 1.3, 0, 0], [301.0, -.6, 1.1, 1.42, 0, 0]),
  actors: (lt, T) => [zeCerca(T, { ex: 'neutral' }), WK('l1_cerca', 'antonio', [[304.8, -1.5], ATC], lt, 0, 1.6, T, { ex: 'stern', wp: { hold: 'martelo' }, sp: { hold: 'martelo' }, sdir: -1 })], post: CALOR(.25) });
S(LT(86) - .15, { p: 'l1_cerca', dof: 1, cam: CAM('l1_cerca', [ZCE[0], ZCE[1], 1.5, 2.0, 0, 0], [ZCE[0], ZCE[1], 1.5, 2.2, 0, 0]), actors: (lt, T) => [zeCerca(T, { ex: 'smug' in EX ? 'smug' : 'smile', q: { look: [.4, -.5] } })], post: CALOR(.2) });
S(LT(87) - .1, { p: 'l1_cerca', dof: 1, cam: CAM('l1_cerca', [ATC[0], ATC[1], 1.55, 1.95, 0, 0], [ATC[0], ATC[1], 1.55, 2.05, 0, 0]), actors: (lt, T) => [AT(ATC, T, { dir: -1, turn: .55, ex: 'confused', hold: 'martelo' })], post: CALOR(.2) });
const MENOS = wtt('menos', 364.9);
S(LT(88) - .15, { p: 'l1_cerca', cam: CAM('l1_cerca', [301.1, -.6, 1.2, 1.5, 0, 0], [301.1, -.6, 1.2, 1.62, 0, 0]),
  actors: (lt, T) => [zeCerca(T, { ex: T > MENOS - .3 ? 'grin' in EX ? 'grin' : 'happy' : 'determined', p: { over: 'f', b: [-12, -6], f: TG(30, -196) } }), AT(ATC, T, { dir: -1, turn: .4, ex: T > MENOS ? 'annoyed' : 'confused', hold: 'martelo' })], post: CALOR(.2) });
GSH.g_ri150 = [[0, { p: 'l1_rega', dof: 1, cam: CAM('l1_rega', [297.6, 3.4, 1.4, 1.8, 0, 0], [297.6, 3.4, 1.4, 1.95, 0, 0]),
  actors: (lt, T) => [GB([297.6, 3.4], T, { dir: -1, turn: .55, q: riso(lt), hold: 'balde', A: { autoTalk: 0 } })], post: CALOR(.2) }]];
// noite em casa: o fogao a lenha, a mesa
const GMS = [501.0, -.45], LMS = [500.4, 1.05];
const gbBanco = (T, o = {}) => GB(o.at || GMS, T, { dir: 1, turn: .5, ex: 'smile', ...o, p: o.p || SIT({ b: TG(30, -60), f: TG(50, -66) }) });
S(LT(89) - .15, { p: 'l1_int', cam: CAM('l1_int', [500.6, .6, 1.0, 1.4, 0, 0], [500.6, .6, 1.0, 1.52, 0, 0]),
  actors: (lt, T) => [gbBanco(T, { ex: 'relief' }), luFogao(T)], over: fumaca('l1_int') });
S(LT(90) - .15, { p: 'l1_int2', dof: 1, cam: CAM('l1_int2', [LMS[0], LMS[1], 1.4, 1.7, 0, 0], [LMS[0], LMS[1], 1.4, 1.85, 0, 0]),
  actors: (lt, T) => [LC(LMS, T, { dir: 1, turn: .6, ex: T > wtt('Mas', 371.6) ? 'worried' : 'smile', hold: 'pano', p: { b: TG(18, -48), f: TG(24, -52) } }), gbBanco(T, { dir: -1, turn: .3, ex: 'neutral' })] });
GSH.g_janela = [[0, { p: 'l1_int', dof: 1, cam: CAM('l1_int', [501.8, 3.0, 1.5, 1.9, 0, 0], [501.8, 3.0, 1.5, 2.05, 0, 0]),
  actors: (lt, T) => [GB([501.6, 2.85], T, { dir: 1, turn: -.2, ex: 'worried', q: UP(.5), A: { autoTalk: 0 } })] }],
  [1.2, { p: 'l2_ceu', cam: CAM('l2_ceu', [-30, -40, 18, 1.2, 0, 0], [-30, -40, 18, 1.3, 0, -20]), post: (lt) => { sunGlare(W * .3, H * .15, .8); heatFX(CLK, .3) } }]];

// ---------- DIA 180: o poco baixando ----------
const POVO2 = [['mor1', 2.9, .4, -1, 'worried', 'balde'], ['mor4', -2.4, 2.6, 1, 'worried', 'balde'], ['mor7', 3.5, -1.2, -1, 'tired', 'galao'], ['mor2', -3.2, -.6, 1, 'worried', 'balde'],
  ['mor5', 2.3, -2.6, -1, 'tired', 'bacia'], ['mor6', -1.6, -3.4, 1, 'sad', 'balde'], ['kid1', 3.4, -2.4, -1, 'sad', null]];
dayShot(180, { p: 'l2_poco', cam: CAM('l2_poco', [0, .5, 1.0, 1.1, 0, 0], [0, .5, 1.0, 1.18, 0, 0]), actors: (lt, T) => frontY(EXTRAS('l2_poco', T, POVO2)), post: POEIRA(.3) });
S(LT(91) - .15, { p: 'l2_poco', cam: CAM('l2_poco', [0, .8, 1.0, 1.18, 0, 0], [0, 1.0, 1.0, 1.55, 0, 0]),
  actors: (lt, T) => frontY([...EXTRAS('l2_poco', T, POVO2), AT(ANP, T, { dir: -1, turn: .4, ex: 'worried', p: { b: [-12, -6], f: TG(60, -110) }, A: { autoTalk: 0 } })]), post: POEIRA(.3) });
// dentro do poco: a corda desce e desce (desenhada; a agua esta la no fundo)
function cordaPoco(n, lt, d, prof) {
  const top = scrP(proj(n, 0, .83, 2.3)), k = eio(clamp(lt / d)), bot = scrP(proj(n, 0, .9, -lerp(.5, prof, k)));
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = '#d9b77f'; X.lineWidth = 9; X.beginPath(); X.moveTo(top[0], top[1]); X.lineTo(bot[0], bot[1]); X.stroke(); X.strokeStyle = INK; X.lineWidth = 2; X.stroke();
  const s = clamp(1.4 - k * .9, .3, 1.4); X.translate(bot[0], bot[1]); X.scale(s, s); outl(5); X.fillStyle = '#9aa0a6'; X.beginPath(); X.moveTo(-40, 0); X.lineTo(40, 0); X.lineTo(30, 56); X.lineTo(-30, 56); X.closePath(); X.fill(); X.stroke(); X.restore();
}
GSH.g_corda = [[0, { p: 'l2_pocodent', handheld: .2, cam: CAM('l2_pocodent', [0, 1.0, -3, 1.05, 0, 0], [0, 1.0, -3, 1.25, 0, 0]), over: (lt) => cordaPoco('l2_pocodent', lt, 2.0, 6.0) }]];
S(LT(92) - .15, { p: 'l2_poco', cam: CAM('l2_poco', [.8, -.6, 1.3, 1.3, 0, 0], [.8, -.6, 1.3, 1.42, 0, 0]),
  actors: (lt, T) => frontY([...EXTRAS('l2_poco', T, POVO2), anto(T, { ex: 'stern', p: POSE.explain(CLK) }), GB(GP, T, { dir: 1, turn: .4, ex: 'worried' })]), post: POEIRA(.25) });
S(wtt('Se', 384.1) - .2, { p: 'l2_pococlose', dof: 1, cam: dolly(() => camOn('l2_pococlose', ANP[0], ANP[1], 1.45, 1.15), () => camOn('l2_pococlose', ANP[0], ANP[1], 1.45, 1.3)),
  actors: (lt, T) => frontY([anto(T, { ex: 'worried', p: POSE.stop() })]) });
S(LT(93) - .15, { p: 'l2_poco', dof: 1, cam: CAM('l2_poco', [GP[0], GP[1], 1.5, 1.9, 0, 0], [GP[0], GP[1], 1.5, 2.1, 0, 0]), actors: (lt, T) => frontY([GB(GP, T, { dir: 1, turn: .5, ex: 'worried', p: POSE.shrug() })]), post: POEIRA(.2) });
S(LT(94) - .15, { p: 'l2_pococlose', cam: dolly(() => camOn('l2_pococlose', .6, -1.2, 1.4, 1.3), () => camOn('l2_pococlose', .6, -1.2, 1.4, 1.42)),
  actors: (lt, T) => frontY([anto(T, { ex: 'sorrow', p: T > wtt('Por', 392.9) ? POSE.idle() : POSE.shrug() }), GB(GP, T, { dir: 1, turn: .4, ex: 'worried' })]) });
// casa: Dona Lucia percebe a preocupacao; a mao da mae (pausa g_mao) e fala 98
const GM2 = [501.0, -.45], LM2 = [501.9, .95], LM3 = [501.58, .46];   // LM3: ela chega perto para dar a mao
GSH.g_casa180 = [[0, { p: 'l2_int', cam: CAM('l2_int', [500.8, .4, 1.0, 1.3, 0, 0], [500.8, .4, 1.0, 1.4, 0, 0]),
  actors: (lt, T) => [gbBanco(T, { at: GM2, ex: 'worried', p: SIT({ over: 'f', b: TG(12, -44, -1), f: TG(10, -94, 1) }), A: { autoTalk: 0 } }), WK('l2_int', 'lucia', [[498.8, 1.8], LM2], lt, 0, 1.0, T, { ex: 'worried', sdir: 1 })] }]];
S(LT(95) - .15, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [LM2[0], LM2[1], 1.4, 1.8, 0, 0], [LM2[0], LM2[1], 1.4, 1.95, 0, 0]),
  actors: (lt, T) => [LC(LM2, T, { dir: -1, turn: .6, ex: 'worried' }), gbBanco(T, { at: GM2, ex: 'worried', dir: 1, turn: .2 })] });
S(LT(96) - .15, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [GM2[0], GM2[1], 1.1, 1.9, 0, 0], [GM2[0], GM2[1], 1.1, 2.15, 0, 0]),
  actors: (lt, T) => [gbBanco(T, { at: GM2, ex: T > wtt('mas', 401.0) ? 'sorrow' : 'worried', dir: 1, turn: .55, p: SIT() })] });
S(LT(97) - .15, { p: 'l2_int2', cam: CAM('l2_int2', [501.4, .3, 1.2, 1.5, 0, 0], [501.4, .3, 1.2, 1.62, 0, 0]),
  actors: (lt, T) => [LC(LM2, T, { dir: -1, turn: .5, ex: 'moved' }), gbBanco(T, { at: GM2, ex: 'sad', dir: 1, turn: .3 })] });
// a mao: ela estende a mao, ele segura (close)
GSH.g_mao = [[0, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [501.3, .05, 1.0, 1.5, 0, 0], [501.3, .05, 1.0, 1.66, 0, 0]),
  actors: (lt, T) => { const k = clamp((lt - .65) / .5), k2 = clamp((lt - .85) / .5);
    const lu = lt < .65 ? WK('l2_int', 'lucia', [LM2, LM3], lt, 0, .65, T, { ex: 'moved', sdir: -1 })
      : LC(LM3, T, { dir: -1, turn: .4, ex: 'moved', p: { b: [-12, -6], f: TG(lerp(10, 70, eio(k)), lerp(-10, -40, eio(k))) }, A: { autoTalk: 0 } });
    return [lu, gbBanco(T, { at: GM2, ex: k2 > .6 ? 'moved' : 'sad', dir: 1, turn: .45, p: SIT({ b: TG(30, -60), f: TG(lerp(40, 90, eio(k2)), lerp(-60, -64, eio(k2))) }), A: { autoTalk: 0 } })] } }]];
S(LT(98) - .15, { p: 'l2_int', dof: 1, cam: CAM('l2_int', [501.15, -.15, 1.24, 1.95, 0, 0], [501.15, -.15, 1.24, 2.1, 0, 0]),
  actors: (lt, T) => [LC(LM3, T, { dir: -1, turn: .45, ex: 'moved', p: { b: [-12, -6], f: TG(70, -40) }, q: { tears: .5 } }), gbBanco(T, { at: GM2, ex: 'determined', dir: 1, turn: .5, p: SIT({ b: TG(30, -60), f: TG(90, -64) }) })] });
GSH.g_fim180 = [[0, { p: 'l2_int', cam: CAM('l2_int', [500.8, 1.0, 1.1, 1.5, 0, 0], [500.8, 1.0, 1.1, 1.2, 0, 0]),
  actors: (lt, T) => [LC(LM3, T, { dir: -1, turn: .45, ex: 'moved', p: { b: [-12, -6], f: TG(70, -40) }, A: { autoTalk: 0 } }), gbBanco(T, { at: GM2, ex: 'moved', dir: 1, turn: .5, p: SIT({ b: TG(30, -60), f: TG(90, -64) }), A: { autoTalk: 0 } })],
  over: fumaca('l2_int'), fout: .6 }]];
