// ===================== DIA 1: O PLANO DOS 100 DIAS (falas 35 a 47) =====================
// Cenario: mercado do Seu Ze (blender/set_mercado.py). Posicoes no mundo (metros):
//   Seu Ze atras do caixa 3 (x=-3, balcao y 2.6..3.4) em ZE1; Itham e Gustavo do lado da loja; Bob dorme nos sacos de
//   racao (x=-5, y=4.3, topo z=.6). Zumbis andam no estacionamento (y < -2), vistos pelas vitrines (camada B).
const ZE1 = [-3.05, 2.12], IT1 = [-2.2, 4.0], GU1 = [-3.43, 4.42], BOB1 = [-5.0, 4.3, .6];
const CK3 = [-4.16, -1.84, 2.6, 3.4, 0, .96];   // caixa do balcao do Seu Ze (oclusao)
// no contraplano (mk_ots, atras do balcao) o balcao, o radio e a registradora ficam na frente do Itham e do Gustavo
const OTS_OCC = { boxes: [[-4.16, -1.84, 2.62, 3.38, 0, .95], [-2.98, -2.62, 3.11, 3.29, .93, 1.18], [-2.47, -2.03, 2.85, 3.25, .92, 1.19], [-2.44, -2.06, 2.9, 2.95, 1.18, 1.46]] };
const IN = a => a && ({ ...a, front: true });    // atores dentro da loja nos planos com vitrine (desenhados depois da camada B)
// zumbis no estacionamento: andam devagar de um lado para o outro
function lotZ(n, T, list) {
  return list.map(([ch, x0, x1, y, sp, ph]) => {
    const L = Math.abs(x1 - x0), u = ((T * sp / L + ph) % 2 + 2) % 2, k = u < 1 ? u : 2 - u, x = lerp(x0, x1, k), dir = (u < 1 ? 1 : -1) * Math.sign(x1 - x0);
    return A(ch, [x, y], pose(zwalk(T * 1.1 + ph * 5, .6), { ex: 'zombie' }), { T, dir: sdir(n, [x - dir, y], [x, y]) || 1, autoTalk: 0, noBlink: 1 });
  });
}
const ZLOT = [['zombie', -9, -4.5, -5.5, .35, .1], ['zombie2', -1, -6.5, -8.2, .3, .6], ['zombie3', -11, -7, -11, .25, .3], ['zombie', 1, -3, -13, .22, .8]];
// ---- Seu Ze, Itham e Gustavo no caixa ----
function zeAt(T, o = {}) { return A('seuze', ZE1, pose(o.p || POSE.idle(), { ex: o.ex || 'stern', turn: o.turn ?? .2 }), { T, dir: o.dir ?? 1, cast: 0, ...(o.A || {}) }) }   // atras do balcao: sem sombra no chao (ela vazava para a frente do caixa)
function itAt(T, o = {}) { return A('itham', o.at || IT1, pose(o.p || POSE.idle(), { ex: o.ex || 'neutral', turn: o.turn ?? .25 }, o.q || {}), { T, dir: o.dir ?? -1, ...(o.A || {}) }) }
function guAt(T, o = {}) { return A('gustavo', o.at || GU1, pose(o.p || POSE.idle(), { ex: o.ex || 'smile', turn: o.turn ?? .25 }, o.q || {}), { T, dir: o.dir ?? -1, ...(o.A || {}) }) }
const bobSleep = n => DOG_(n, [BOB1[0], BOB1[1]], { ex: 'sleep', lie: 1, wag: 0 }, { z: BOB1[2], dir: 1 });

// ---- pausa do titulo do dia: plano aberto da loja e a etiquetadora carimbando DIA 1 ----
GSH.g_dia1 = [[0, { p: 'mk_wide', cam: dolly([1200, 640, 1.06], [1180, 660, 1.14]), handheld: .3,
  actors: (lt) => [A('seuze', ZE1, pose(POSE.idle(), { ex: 'stern' }), { T: 0, dir: 1, autoTalk: 0 }), A('itham', IT1, pose(POSE.idle(), { ex: 'tired' }), { T: 0, dir: -1, autoTalk: 0 }),
    A('gustavo', GU1, pose(POSE.idle(), { ex: 'love' }), { T: 0, dir: -1, autoTalk: 0 }), bobSleep('mk_wide')],
  post: (lt) => { fill('#000', .18 * clamp(lt / .3) * (1 - clamp((lt - 2.25) / .3))); dayStamp(lt, 2.6, 1, 'O PLANO DOS 100 DIAS') } }]];

// ---- fala 35: "E agora, Seu Ze? O que a gente faz?" (plano do caixa, vitrine com zumbis atras) ----
const CAMK = (z, dx = 0, dy = 0) => camOn('mk_caixa', -2.2, 3.3, 1.0, z, dx, dy);
S(GAT('g_dia1'), { p: 'mk_caixa', cam: dolly(() => CAMK(1.12, -40), () => CAMK(1.2, -40)), occIn: [CK3],
  actors: (lt, T) => [...lotZ('mk_caixa', T, ZLOT), IN(zeAt(T, { ex: 'stern' })), IN(itAt(T, { ex: 'worried', p: POSE.shrug() })), IN(guAt(T, { ex: 'love' })), IN(bobSleep('mk_caixa'))] });
// ---- fala 36: Seu Ze explica (vacina no radio) ----
const RADIO = [-2.8, 3.2, 1.06];
S(LT(36) - .15, { p: 'mk_caixa', cam: push('mk_caixa', ZE1, 1.35, 1.55, 1.72, 60, 10), occIn: [CK3],
  actors: (lt, T) => { const r = T > wtt('rádio', 172) - .3; return [...lotZ('mk_caixa', T, ZLOT), IN(zeAt(T, { ex: r ? 'determined' : 'stern', p: r ? { b: [-12, -6], f: TG(58, -70, -1) } : POSE.idle(), turn: r ? .5 : .15 })),
    IN(itAt(T, { ex: 'worried' })), IN(guAt(T, { ex: T > wtt('vacina', 175) ? 'shock' : 'smile' })), IN(bobSleep('mk_caixa'))] } });
// contraplano: os dois ouvindo; Gustavo arregala os olhos em "vacina"
const CAMO = (at, z, dx = 0, dy = 0) => camOn('mk_ots', at[0], at[1], 1.3, z, dx, dy);
S(wtt('desenvolvendo', 174.5) - .2, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => CAMO([-2.8, 4.2], 1.3), () => CAMO([-2.8, 4.2], 1.4)),
  actors: (lt, T) => { const v = T > wtt('vacina', 175) - .1; return [itAt(T, { dir: -1, turn: .1, ex: 'worried' }), guAt(T, { dir: 1, turn: .15, ex: v ? 'shock' : 'smile', q: v ? { mouth: .3 } : {} })] },
  over: (lt, T) => { const v = T - wtt('vacina', 175); if (v > 0 && v < .6) { const p = proj('mk_ots', GU1[0], GU1[1], 1.75); shockMarks(p[0], p[1], 1 - v / .6, .9) } } });
// ---- fala 37: Gustavo indignado ("Ah, que droga!") ----
S(LT(37) - .1, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: (lt, u) => { const d = wtt('droga', 179.5) - LT(37) + .1; return lt < d ? CAMO(GU1, 1.75, -60, -40) : CAMO(GU1, 1.95, -40, -60) },
  actors: (lt, T) => { const d = T > wtt('droga', 179.5) - .25, s2 = T > wtt('acharem', 181) - .2;
    return [itAt(T, { dir: -1, turn: .05, ex: s2 ? 'suspicious' : 'confused' }), guAt(T, { dir: 1, turn: .2, ex: d ? (s2 ? 'cry' : 'angry') : 'shock', p: d ? (s2 ? POSE.handsFace() : POSE.handsHead()) : POSE.stop(), q: { tilt: d ? -6 : 0 } })] } });
// ---- fala 38: "O quê?" (Itham vira devagar) ----
S(LT(38) - .2, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => CAMO(IT1, 1.7, 40, -50), () => CAMO(IT1, 2.15, 40, -60), e => eio(clamp(e * 1.3))),
  actors: (lt, T) => { const k = eio(clamp((lt - .05) / .7)); return [itAt(T, { dir: -1, turn: lerp(-.2, .55, k), ex: 'suspicious', q: { look: [lerp(-.6, .9, k), 0] } }), guAt(T, { dir: 1, ex: 'shock' })] } });
// ---- fala 39: "Nada!..." (sorriso amarelo, suor) ----
S(LT(39) - .15, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: dolly(() => CAMO(GU1, 1.9, -30, -60), () => CAMO(GU1, 2.05, -30, -60)),
  actors: (lt, T) => [itAt(T, { dir: -1, turn: .5, ex: 'suspicious' }), guAt(T, { dir: 1, turn: .1, ex: 'grin', p: { b: TG(-40, -110, 1), f: TG(48, -112, -1) }, q: { lean: Math.sin(lt * 9) * 2, headX: Math.sin(lt * 7) * 3 } })],
  over: (lt, T) => { const p = proj('mk_ots', GU1[0], GU1[1], 1.62); sweatDrop(p[0] + 118, p[1] - 22, 1.5, lt * .8) } });
// ---- fala 40: Seu Ze, "daqui a uns cem dias" ----
S(LT(40) - .15, { p: 'mk_caixa', cam: push('mk_caixa', [-2.2, 3.2], 1.1, 1.22, 1.32, -20, 0), occIn: [CK3],
  actors: (lt, T) => [...lotZ('mk_caixa', T, ZLOT), IN(zeAt(T, { ex: 'stern', turn: .25 })), IN(itAt(T, { ex: 'worried' })), IN(guAt(T, { ex: 'smile' })), IN(bobSleep('mk_caixa'))] });
// ---- fala 41: "CEM DIAS?!" zoom rapido no rosto do Itham ----
const CEM = wtt('CEM', 194.1);
S(LT(41) - .12, { p: 'mk_ots', occ: OTS_OCC, dof: 1, cam: (lt, u) => { const t1 = CEM - (LT(41) - .12); const base = CAMO([-2.8, 4.2], 1.25); if (lt < t1 + 1.1) return crash('mk_ots', IT1, 1.4, 2.4, t1 - .05, .14, base)(lt, u);
    return dolly(() => CAMO(IT1, 2.4, 0, -60), () => CAMO([IT1[0] - .5, IT1[1] + .2], 1.7, 0, -40))(lt - t1 - 1.1, clamp((lt - t1 - 1.1) / .35)) },
  shake: (lt) => { const t = lt - (CEM - LT(41) + .12); return t > 0 && t < .5 ? (1 - t / .5) * .6 : 0 },
  actors: (lt, T) => { const sh = T > CEM - .05 && T < CEM + 1.15, ang = T > CEM + 1.1;
    return [itAt(T, { dir: -1, turn: sh ? 0 : .3, ex: sh ? 'shock' : ang ? 'angry' : 'worried', p: ang ? POSE.talk2(lt) : sh ? POSE.handsHead() : POSE.idle(), q: sh ? { mouth: .9, air: 4 } : {} }), guAt(T, { dir: 1, ex: 'smile' })] },
  post: (lt, T) => { const t = T - CEM; if (t > -.05 && t < .45) speedLines(T, 1 - clamp(t / .45)) } });
// ---- fala 42: "La fora ta cheio de infectados" (um zumbi bate no vidro atras do Seu Ze) ----
const INF = wtt('infectados', 203.3);
STARTLE.push([INF + .2, .6]);
S(LT(42) - .15, { p: 'mk_caixa', cam: push('mk_caixa', ZE1, 1.25, 1.7, 1.85, 30, -10), occIn: [CK3],
  shake: (lt, T) => { const t = T - INF - .2; return t > 0 && t < .45 ? (1 - t / .45) * .5 : 0 },
  actors: (lt, T) => { const bang = T > INF + .2, zx = lerp(-6.0, -3.6, clamp((T - INF + 1.6) / 1.8));
    return [...lotZ('mk_caixa', T, ZLOT.slice(1)), A('zombie', [zx, bang ? -.32 : -.32 - (1 - clamp((T - INF + 1.6) / 1.8)) * 3], pose(bang ? { b: TG(60, -150), f: TG(80, -140), lean: 8, ex: 'zombie' } : zwalk(T * 1.1, .6), { ex: 'zombie' }), { T, dir: bang ? 1 : 1, autoTalk: 0, noBlink: 1, rot: bang ? Math.sin((T - INF) * 30) * 2 * Math.exp(-(T - INF) * 4) : 0 }),
      IN(zeAt(T, { ex: T > wtt('único', 200.5) ? 'stern' : 'tired', turn: .2, p: T > wtt('Lá', 202) ? { b: [-12, -6], f: TG(-30, -150, 1) } : POSE.idle() })), IN(itAt(T, { ex: bang ? 'scared' : 'worried' })), IN(guAt(T, { ex: bang ? 'scared' : 'worried' })), IN(bobSleep('mk_caixa'))] } });
// ---- fala 43: Gustavo rodopia de felicidade no corredor (coracoes, petalas, musica romantica) ----
const GUS_A = [0.1, 6.4];
S(LT(43) - .2, { p: 'mk_aisle', lit: 'love', cam: dolly(() => camOn('mk_aisle', GUS_A[0], GUS_A[1], 1.12, 1.2), () => camOn('mk_aisle', GUS_A[0], GUS_A[1], 1.15, 1.38)), handheld: .4,
  actors: (lt, T) => { const sp = lt > .55 ? spinHold(lt - .55) : { turn: 0, dir: 1, back: 0 }, ar = lt > .55;
    return [A('gustavo', GUS_A, pose(ar ? POSE.armsOut() : POSE.handsFace(), { ex: lt < .55 ? 'love' : 'swoon', turn: sp.turn, back: sp.back, air: ar ? 6 + 6 * Math.abs(Math.sin(lt * 5.3)) : 0, tilt: ar ? Math.sin(lt * 2.6) * 8 : 0 }), { T, dir: sp.dir, lockHead: 1, noGest: 1 })] },
  under: (lt) => { const p = proj('mk_aisle', GUS_A[0], GUS_A[1], 0); X.save(); const g = X.createRadialGradient(p[0], p[1] - 200, 30, p[0], p[1] - 200, 900); g.addColorStop(0, 'rgba(255,140,190,.22)'); g.addColorStop(1, 'rgba(255,140,190,0)'); X.fillStyle = g; X.fillRect(0, 0, 2400, 1350); X.restore() },
  post: (lt, T) => { const k = clamp((lt - .3) / .5); fill('#ff5fa0', .035 * k); petalsFX(lt, k); heartsFX(lt, W / 2, H * .5, k, { n: 18, r: 430, side: 1 });
    for (let i = 0; i < 6; i++) { const a = (lt * 1.5 + i / 6) % 1; sparkle(W / 2 + Math.cos(i * 1.7) * 380, H * .42 + Math.sin(i * 2.3) * 220, 22 * Math.sin(a * Math.PI), k) } } });
// ---- pausa: disco arranhado (tudo congela, a cor some um pouco) ----
GSH.g_scratch = [[0, { p: 'mk_aisle', lit: 'love', freeze: 0, cam: (lt) => camOn('mk_aisle', GUS_A[0], GUS_A[1], 1.12, 1.42 + .3 * backOut(clamp(lt / .12))), handheld: 0, smooth: 0,
  shake: (lt) => lt < .25 ? (1 - lt / .25) * .9 : 0,
  actors: (lt, T) => { const sp = { turn: 0, dir: 1, back: 0 };   // congela de frente, no auge da felicidade
    return [A('gustavo', GUS_A, pose(POSE.armsOut(), { ex: 'swoon', turn: sp.turn, back: sp.back, air: 9, tilt: 4 }), { T: LE(43), dir: sp.dir, lockHead: 1, noGest: 1, autoTalk: 0, noBlink: 1 })] },
  post: (lt) => { X.save(); X.globalCompositeOperation = 'saturation'; X.fillStyle = `rgba(128,128,128,${.75 * clamp(lt / .1)})`; X.fillRect(0, 0, W, H); X.restore(); petalsFX(0, .9); heartsFX(0, W / 2, H * .5, .9, { n: 18, r: 430, side: 1 }) } }]];
// ---- fala 44: Itham olha para a camera: "Eu preferia enfrentar mil zumbis." ----
const IT44 = [.62, 5.15], GUS44 = [-.3, 7.8];   // Gustavo mais ao fundo, girando
const sh44 = { p: 'mk_aisle', dof: 1, cam: dolly(() => camOn('mk_aisle', IT44[0], IT44[1], 1.4, 1.5, -170, 0), () => camOn('mk_aisle', IT44[0], IT44[1], 1.42, 1.6, -150, 0)), handheld: .25, gaze: 0,
  actors: (lt, T) => { const sp = spinHold(lt + .9);
    return [A('gustavo', GUS44, pose(POSE.armsOut(), { ex: 'swoon', turn: sp.turn, back: sp.back, air: 6 + 6 * Math.abs(Math.sin(lt * 5.3)) }), { T, dir: sp.dir, lockHead: 1, noGest: 1, blur: 4 }),
      A('itham', IT44, pose(POSE.idle(), { ex: 'deadpan', turn: 0, look: [0, 0] }), { T, dir: -1, lockHead: 1, noGest: 1 })] } };
S(GAT('g_scratch'), sh44);
GSH.g_fim44 = [[0, { ...sh44, cam: (lt) => camOn('mk_aisle', IT44[0], IT44[1], 1.42, 1.6 + lt * .06, -150, 0), fout: .5, actors: (lt, T) => sh44.actors(lt + 3, LE(44) + lt) }]];
