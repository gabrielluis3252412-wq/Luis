// ===================== CENA 6: O PLANO DE MARANHAO (falas 36 a 43) =====================
// Gabinete (set_animais.py, x 140, cameras gb_*): mesa em (140, 5.0) com tampo em z .8 (x 138.8..141.2, y 4.45..5.55),
// cadeira de couro em (140, 6.05) com assento em z .62 e encosto ate z 1.58; janela na parede do fundo (x 140.8..143,
// y 8.05, z .95..2.55); mastro da bandeira em (137.6, 7.4); camera no tripe em (140, 1.2, 1.25) (gb_feed = o que ela ve).
// O elefante nao cabe na sala: so a cabeca aparece pela janela (recortada no vao). Telao na praca (fim de tarde):
// TEL em animais.js (x -16.85). Itham e Seu Ze olham o telao (pt_telao, de costas) e reagem (pt_side, de frente).
const G_PRF = [140.0, 6.0], G_MAR = [140.92, 4.8], G_MZ = .8, G_ONC = [141.95, 5.7], G_POLE = [137.62, 7.38], G_PAP = [140.36, 6.42], G_PZ = 1.58, G_ELE = [143.45, 9.1];
const G_DESK = { boxes: [[138.8, 141.2, 4.45, 5.55, 0, .82]] };
const G_WIN = [[140.8, 8.05, .95], [143.0, 8.05, .95], [143.0, 8.05, 2.55], [140.8, 8.05, 2.55]];
// prefeito sentado escrevendo no caderno (mao da frente rabisca); o.plead = maos juntas pedindo
function prfG(n, T, o = {}) {
  const w = o.write ?? 1, arms = o.plead ? { b: TG(8, -104, -1), f: TG(18, -108 + 4 * Math.sin(CLK * 9), 1) } : { b: TG(16, -62, -1), f: TG(40 + 8 * Math.sin(CLK * 13) * w, -60 + 4 * Math.sin(CLK * 21) * w, 1) };
  return A('prefeito', G_PRF, pose(SIT(arms), { ex: o.ex || 'scared', turn: o.turn ?? .45, look: o.look || [-.2, .5], tears: o.tears ?? 1, sweat: 1, shake: o.shake ?? .15 }, o.plead ? {} : { holdB: 'notebookOpen' }), { T, dir: o.dir ?? -1, autoTalk: o.talk ?? undefined, noSh: 1 });
}
const marG = (n, T, o = {}) => ({ ...MAR(n, G_MAR, T, { mode: 'up', ex: o.ex || 'smug', pf: o.pf || [34, -34], pb: o.pb || [-6, -12], fistF: o.fistF || 0, fistB: 1, tail: 12, look: o.look || [.8, -.2], lean: o.lean || 0 }, { z: G_MZ, dir: o.dir ?? face(n, G_MAR, G_PRF) }), front: true });
// cabeca do elefante pela janela (recortada no vao)
function eleWin(n, T, o = {}) {
  const a = ELF(n, G_ELE, T, { ex: o.ex || 'smug', trunk: o.trunk ?? .35, ear: o.ear ?? .5, mouth: o.mouth || 0 }, { z: -.55, dir: face(n, G_ELE, [140, 9.1]), seed: 3, noShadow: 1 });
  a.clip = () => { const P = G_WIN.map(v => proj(n, ...v)); X.moveTo(P[0][0], P[0][1]); for (let i = 1; i < 4; i++) X.lineTo(P[i][0], P[i][1]); X.closePath() };
  return a;
}
// os outros animais vigiando: onca sentada, Julia enrolada no mastro, papagaio no encosto da cadeira
function guardsG(n, T, o = {}) {
  const t = CLK, ch = o.cheer || 0;
  return [eleWin(n, T, { ex: ch ? 'happy' : 'smug', trunk: .35 + ch * .6, mouth: ch * .5, ear: .5 + ch * .5 }),
    ONC_(n, G_ONC, T, { mode: 'sit', ex: ch ? 'angry' : 'smug', roar: ch, claws: ch, look: [-.6, 0] }, { dir: face(n, G_ONC, G_PRF) }),
    JUL(n, G_POLE, T, { mode: 'wrap', r: 12, z0: 40, z1: 230, turns: 2.4, ex: ch ? 'excited' : 'smug', up: 1, sway: .3 * Math.sin(t * 1.3), tongue: Math.sin(t * 2.4) > .85 ? 1 : 0 }, { k: JK, dir: face(n, G_POLE, G_PRF), noShadow: 1 }),
    PAPA(n, G_PAP, T, { mode: 'perch', ex: ch ? 'excited' : 'smug', flap: ch, hop: ch ? Math.abs(Math.sin(t * 9)) * 8 : 0, look: [-.3, .6] }, { z: G_PZ, dir: face(n, G_PAP, G_MAR), noShadow: 1 })];
}
const gbAll = (n, T, o = {}) => [...guardsG(n, T, o), prfG(n, T, o.prf || {}), marG(n, T, o.mar || {})];

// ---------------- fala 36 (narrador): o prefeito obrigado a escrever o comunicado ----------------
{
  const tC = wtt('comunicado', 183.18) - .3, tO = wtt('onde', 185.78) - .15;
  S(LT(36) - .2, { p: 'gb_wide', handheld: .2, fin: .3, occ: G_DESK, cam: CAM('gb_wide', [140.4, 5.6, 1.15, 1.18, 0, 0], [140.4, 5.6, 1.15, 1.34, 0, 0]),
    actors: (lt, T) => gbAll('gb_wide', T, { mar: { pf: [40, -20] }, prf: { talk: 0 } }) });
  S(tC, { p: 'gb_feed', handheld: .15, occ: G_DESK, cam: CAM('gb_feed', [140.25, 5.4, 1.12, 1.25, 0, 0], [140.25, 5.4, 1.12, 1.4, 0, 0]),
    actors: (lt, T) => gbAll('gb_feed', T, { mar: { pf: [44, -10], ex: 'smug' }, prf: { talk: 0 } }) });
  S(tO, { p: 'gb_wide', handheld: .2, occ: G_DESK, cam: CAM('gb_wide', [139.2, 6.4, 1.4, 1.5, 0, 0], [139.9, 6.2, 1.3, 1.62, 0, 0]),
    actors: (lt, T) => gbAll('gb_wide', T, { mar: { pf: [30, -60], ex: 'proud' }, prf: { talk: 0 } }) });
}
// ---------------- fala 37 (Maranhao): "Escreva tudo o que eu mandar! A partir de hoje, os animais terao o controle!" ----------------
{
  const tP = wtt('partir', 191.6) - .3, tCt = wtt('controle!', 194.42);
  S(LT(37) - .15, { p: 'gb_feed', handheld: .15, occ: G_DESK, cam: CAM('gb_feed', [140.4, 5.0, 1.15, 1.8, 0, 0], [140.4, 5.0, 1.15, 2.0, 0, 0]),
    actors: (lt, T) => gbAll('gb_feed', T, { mar: { pf: [52, 6], ex: 'angry', lean: 10 }, prf: { ex: 'scared', talk: 0 } }) });
  S(tP, { p: 'gb_wide', handheld: .25, occ: G_DESK, cam: CAM('gb_wide', [140.4, 5.4, 1.3, 1.35, 0, 0], [140.4, 5.4, 1.3, 1.5, 0, 0]),
    shake: (lt, T) => T > tCt && T < tCt + .6 ? .35 * (1 - (T - tCt) / .6) : 0,
    actors: (lt, T) => gbAll('gb_wide', T, { cheer: T > tCt - .1 ? 1 : 0, mar: { pf: [16, -88], fistF: 1, ex: 'angry' }, prf: { talk: 0, ex: 'shock' } }) });
}
// ---------------- fala 38 (prefeito): "Por favor! Nao faca isso!" ----------------
S(LT(38) - .15, { p: 'gb_feed', handheld: .15, occ: G_DESK, cam: CAM('gb_feed', [140.0, 6.0, 1.25, 2.0, 0, 0], [140.0, 6.0, 1.25, 2.2, 0, 0]),
  actors: (lt, T) => gbAll('gb_feed', T, { prf: { plead: 1, ex: 'cry', look: [.3, -.2], shake: .3 }, mar: { ex: 'smug', pf: [30, -30] } }) });
// ---------------- fala 39 (Maranhao): "FIQUE QUIETO E ESCREVA!" (o prefeito se encolhe e escreve rapido) ----------------
S(LT(39) - .15, { p: 'gb_feed', handheld: .25, occ: G_DESK, cam: CAM('gb_feed', [140.3, 5.3, 1.15, 1.7, 0, 0], [140.3, 5.3, 1.15, 1.85, 0, 0]),
  actors: (lt, T) => gbAll('gb_feed', T, { mar: { ex: 'furious', pf: [16, -88], fistF: 1, lean: 6 }, prf: { ex: 'scared', talk: 0, write: 2.2, shake: .5 } }) });
PUNCH_EP.push([wtt('QUIETO', 198.2), 'maranhao', 1.3, { sh: .4 }]);
// ---------------- fala 40 (narrador): a camera do tripe AO VIVO; o comunicado no telao da praca ----------------
{
  const tE = wtt('enorme', 202.7) - .4;
  S(LT(40) - .15, { p: 'gb_wide', handheld: .15, occ: G_DESK, cam: CAM('gb_wide', [140.0, 3.2, 1.2, 1.3, 0, 0], [140.0, 2.4, 1.25, 1.55, 0, 0]),
    actors: (lt, T) => gbAll('gb_wide', T, { prf: { talk: 0, write: 0, ex: 'worried', look: [-.6, 0] }, mar: { ex: 'smug', pf: [40, -40], look: [-.8, 0] } }),
    over: () => liveDot('gb_wide', [140.12, .98, 1.43], CLK) });
  S(tE, { p: 'pt_telao', handheld: .15, cam: (lt) => { const p = proj('pt_telao', -16.85, 4.5, 5); return [p[0], p[1], lerp(1.15, 1.45, eio(clamp(lt / 2.2)))] },
    under: () => telao('pt_telao', CLK, { mouth: .55 * Math.abs(Math.sin(CLK * 9)) }) });
}
// ---------------- pausa g_telao (1,4 s): Itham e Seu Ze param na praca e olham para cima (de costas) ----------------
const P_IT = [-8.25, -2.75], P_ZE = [-8.95, -3.6];
GSH.g_telao = [[0, { p: 'pt_telao', handheld: .2, cam: CAM('pt_telao', [-13, 1.5, 4.2, 1.18, 0, 0], [-11, 0, 3.4, 1.0, 0, 0]),
  under: () => telao('pt_telao', CLK, { mouth: .55 * Math.abs(Math.sin(CLK * 9)) }),
  actors: (lt, T) => { const w = clamp(lt / .8);
    return [A('itham', [lerp(-7.6, P_IT[0], w), lerp(-3.6, P_IT[1], w)], pose(w < 1 ? walkPose(lt * 2.2, 1) : POSE.idle(), { ex: 'shock', back: 1 }), { T, dir: -1, autoTalk: 0 }),
      A('seuze', [lerp(-8.4, P_ZE[0], w), lerp(-3.0, P_ZE[1], w)], pose(w < 1 ? walkPose(lt * 1.6, .7) : BUTT(.2), { ex: 'shock', back: 1 }, w < 1 ? { b: TG(-34, 8, -1) } : {}), { T, dir: -1, autoTalk: 0 })] } }]];
// ---------------- falas 41 e 42: a reacao (de frente, o telao atras da camera) ----------------
const S_IT = [-6.05, .25], S_ZE = [-6.75, -.45];
S(LT(41) - .15, { p: 'pt_side', handheld: .25, cam: CAM('pt_side', [-6.35, -.05, 1.35, 1.85, 0, 0], [-6.35, -.05, 1.35, 2.05, 0, 0]),
  actors: (lt, T) => [ZE(S_ZE, T, { ex: 'shock', dir: 1, turn: .6, look: [-.4, -.6], p: BUTT(.2) }), IT(S_IT, T, { ex: 'shock', dir: -1, turn: .6, look: [.3, -.7], p: lt < 1.3 ? POSE.handsHead() : POSE.armsOut() })] });
PUNCH_EP.push([wtt('PREFEITURA?!', 207.65), 'itham', 1.25, { sh: .3 }]);
S(LT(42) - .15, { p: 'pt_side', handheld: .2, cam: CAM('pt_side', [S_ZE[0], S_ZE[1], 1.3, 2.3, 0, 0], [S_ZE[0], S_ZE[1], 1.3, 2.5, 0, 0]),
  actors: (lt, T) => [ZE(S_ZE, T, { ex: 'angry', dir: 1, turn: .55, look: [-.3, -.5], p: { b: TG(-34, 8, -1), f: TG(30 + 10 * Math.sin(CLK * 9), -150, 1) }, q: { shake: .3 } }), IT(S_IT, T, { ex: 'worried', dir: -1, turn: .5, look: [-1, 0] })] });
PUNCH_EP.push([wtt('cobra', 209.96), 'seuze', 1.2, { sh: .2 }]);
// ---------------- fala 43 (narrador): Itham decide agir; Seu Ze mancando; os dois reunem os moradores ----------------
{
  const tM = wtt('Mesmo', 214.93) - .15, tO = wtt('os', 217.05) - .15;
  S(LT(43) - .15, { p: 'pt_side', handheld: .15, cam: CAM('pt_side', [S_IT[0], S_IT[1], 1.45, 2.3, 0, 0], [S_IT[0], S_IT[1], 1.45, 2.6, 0, 0]),
    actors: (lt, T) => [IT(S_IT, T, { ex: lt < 1.2 ? 'worried' : 'determined', dir: -1, turn: .5, look: lt < 1.2 ? [.2, -.6] : [-.6, 0], p: lt < 1.2 ? POSE.chin() : POSE.fist(), A: { autoTalk: 0 } })] });
  // Seu Ze mancando atras do Itham (a mao no traseiro, careta)
  S(tM, { p: 'pt_side', handheld: .2, cam: CAM('pt_side', [-5.4, .2, 1.0, 1.5, 0, 0], [-4.4, .2, 1.0, 1.6, 0, 0]),
    actors: (lt, T) => { const x = lerp(-6.4, -3.7, clamp(lt / 2.3)), lim = Math.abs(Math.sin(lt * 4.2));
      return [A('itham', [x + .75, .35], pose(walkPose(lt * 1.9, 1), { ex: 'determined' }), { T, dir: 1, autoTalk: 0 }),
        A('seuze', [x, -.35], pose(walkPose(lt * 1.9, .8), { ex: 'pain', tilt: -6 + 6 * lim, squash: -.05 * lim }, { b: TG(-34, 8, -1) }), { T, dir: 1, autoTalk: 0, rot: 4 * Math.sin(lt * 4.2) })] } });
  // chamam os moradores (vassouras e panelas)
  S(tO, { p: 'pt_side', handheld: .2, cam: CAM('pt_side', [-2.0, .5, 1.2, 1.15, 0, 0], [-2.0, .5, 1.2, 1.25, 0, 0]),
    actors: (lt, T) => { const g = (x0, y0, x1, y1, d0) => { const u = clamp((lt - d0) / 1.6); return [lerp(x0, x1, u), lerp(y0, y1, u), u] };
      const M = [['mor1', -7.5, 3.5, -3.6, 1.6, .2, 'vassoura'], ['mor2', 4, 3.2, -.6, 1.8, .5, 'panela'], ['mor3', 5, -1.5, .4, -.2, .9, 'vassoura'], ['mor4', -8, -1.6, -3.2, -1.2, 1.3, 'plank'], ['mor5', 3.5, 5, -1.4, 3.0, 1.7, 'panela'], ['mor6', -6, 6, -2.8, 3.4, 2.1, 'vassoura']];
      return [IT([-2.0, .4], T, { ex: 'determined', dir: 1, p: GUP.wave(CLK), A: { autoTalk: 0 } }), ZE([-2.8, -.3], T, { ex: 'angry', dir: 1, p: { b: TG(-34, 8, -1), f: TG(40, -140, 1) }, A: { autoTalk: 0 } }),
        ...M.map(([ch, x0, y0, x1, y1, d0, hold], i) => { const [x, y, u] = g(x0, y0, x1, y1, d0); return A(ch, [x, y], pose(u > 0 && u < 1 ? walkPose(CLK * 2 + i, 1) : POSE.idle(), { ex: u >= 1 ? 'determined' : 'neutral' }, { hold }, u >= 1 ? { f: TG(40, -150, 1) } : {}), { T, dir: u >= 1 ? face('pt_side', [x, y], [-2.0, .4]) : face('pt_side', [x0, y0], [x1, y1]), autoTalk: 0, seed: 30 + i * 3 }) })] } });
}
