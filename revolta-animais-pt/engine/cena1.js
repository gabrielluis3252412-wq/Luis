// ===================== CENA 1: O ATAQUE DOS ANIMAIS (abertura epica, falas 0 a 2) =====================
// SO aqui ha o estilo de confronto epico (pedido do usuario). Composicao inspirada na referencia que ele mandou: camera baixa
// olhando para o ceu, um sol enorme entre os dois, a onca subindo da esquerda com as garras abertas, o Itham descendo da
// direita com o punho na frente, pedras voando e as ruinas da praca embaixo. Personagens e lugar sao os nossos.
// Praca no fim da tarde (cenarios ep_*: HORA=tarde, com entulho). Animais a esquerda (x < 0), humanos a direita (x > 0).
const E_ELE = [-6.2, 3.0], E_ONC = [-3.6, .8], E_JUL = [-4.7, -.4], E_IT = [3.3, .4], E_GU = [4.7, 1.9], E_ZE = [5.7, .2];
const E_MOR = [['mor1', 4.3, 3.5, 'vassoura'], ['mor2', 6.3, 3.0, 'panela'], ['mor3', 7.3, 1.3, 'vassoura'], ['mor4', 5.5, 4.7, 'plank'], ['mor5', 7.9, 4.1, 'vassoura'], ['mor6', 8.6, 2.4, 'panela']];
const G_VOO = () => GS.find(g => g.id == 'g_voo');
// elefante com o Maranhao em pe na cabeca (lideranca); o gato usa a mesma escala do elefante (mesma distancia)
function eleMar(n, T, o = {}) {
  const e = o.at || E_ELE, ke = 1, d = 1;
  const pe = proj(n, e[0], e[1], 0), s = pxm(n, e[0], e[1]) * 1.75 / 285 * ke;
  const tr = o.trunk ?? .2, hy = Math.sin(CLK * 1.4) * 3;
  const ele = ELF(n, e, T, { ex: o.eex || 'angry', trunk: tr, ear: o.ear ?? .4, mouth: o.emouth || 0 }, { dir: d, k: ke, seed: 3 });
  const mar = MAR(n, e, T, { mode: 'up', ex: o.mex || 'angry', pf: o.pf || [26, -30], fistB: 1, tail: 10, look: o.mlook || [.6, .1], lean: o.mlean || 0 }, { sc: [pe[0] + 205 * s * d, pe[1] - 520 * s + hy * s], s, dir: d, z: 0 });
  const m = { ...mar, at: [e[0], e[1] - .05] }; delete m.sc; return [ele, m];   // sem 'sc' no objeto: desenhado logo depois do elefante
}
function armyAni(n, T, o = {}) {
  const t = CLK;
  return [JUL(n, E_JUL, T, { mode: 'coil', ex: 'angry', up: 1, sway: .3 + .2 * Math.sin(t * 1.3), tongue: Math.sin(t * 3) > .6 ? 1 : 0 }, { dir: 1, k: 1.1 }),
    ONC_(n, o.oncAt || E_ONC, T, { mode: 'crouch', ex: 'angry', roar: o.roar ?? (Math.sin(t * 1.1) > .3 ? .8 : .2), claws: 1, k: .3, ph: t * .8 }, { dir: 1 }),
    PAPA(n, [-5 + Math.cos(t * 1.4) * 1.6, 2.5 + Math.sin(t * 1.4) * 1.2], T, { mode: 'fly', flap: 1, ex: 'angry', mouth: Math.sin(t * 7) > .5 ? .6 : 0 }, { z: 4.3 + Math.sin(t * 2.8) * .3, dir: Math.sin(t * 1.4 + 1.57) > 0 ? -1 : 1, noShadow: 1 })];
}
function armyHum(n, T, o = {}) {
  const t = CLK, up = o.up || 0;   // up: moradores erguem as armas
  return E_MOR.map(([ch, x, y, h], i) => A(ch, [x, y], pose(up ? { b: TG(-20, -60), f: TG(30 + 6 * Math.sin(t * 5 + i), -190 + 10 * Math.sin(t * 6 + i), -1) } : POSE.idle(), { ex: i % 2 ? 'angry' : 'determined', turn: .15, hold: h, mouth: up && Math.sin(t * 4 + i) > 0 ? .5 : 0 }), { T, dir: -1, autoTalk: 0, seed: 40 + i * 9 }));
}
// camera no Maranhao (em cima da cabeca do elefante): centro [x, y] do cenario e zoom
function marCam(n, z, dx = 0, dy = 0) { const pe = proj(n, E_ELE[0], E_ELE[1], 0), s = pxm(n, E_ELE[0], E_ELE[1]) * 1.75 / 285; return [pe[0] + 205 * s + dx, pe[1] - 560 * s + dy, z] }
const epGu = (T, o = {}) => GU(E_GU, T, { dir: -1, ex: 'determined', p: { b: TG(-34, -22, -1), f: TG(40, -60, -1) }, hold: 'leque', ...o });
const epZe = (T, o = {}) => ZE(E_ZE, T, { dir: -1, ex: 'angry', hold: 'vassoura', p: { b: TG(-10, -60), f: TG(30, -80, -1) }, ...o });
const EPIC_POST = (a = .5) => (lt) => { dustFX(CLK, .55 * a, H * .86, '250,196,150', 12); duskFX(a) };

// ---------------- pausa de abertura (4 s): a praca destruida ao por do sol, os dois exercitos frente a frente ----------------
GSH.g_open = [
  [0, { p: 'ep_wide', fin: .5, handheld: .25, cam: CAM('ep_wide', [0, 4, 2.2, 1.12, 0, 30], [0, 4, 2.0, 1.32, 0, 40]),
    under: (lt) => windFX(CLK, .5, -.08),
    actors: (lt, T) => [...eleMar('ep_wide', T), ...armyAni('ep_wide', T), IT(E_IT, T, { dir: -1, ex: 'determined', p: POSE.fist() }), epGu(T), epZe(T), ...armyHum('ep_wide', T)],
    post: EPIC_POST(.7) }],
  // o lider: Maranhao na cabeca do elefante, olhando os humanos (camera baixa subindo)
  [2.15, { p: 'ep_anim', handheld: .3, cam: dolly(() => marCam('ep_anim', 1.45, -80, 260), () => marCam('ep_anim', 1.8, -40, 170)),
    under: (lt) => windFX(CLK, .45, -.1),
    actors: (lt, T) => [...eleMar('ep_anim', T, { mlook: [.9, .2], trunk: .15 }), ...armyAni('ep_anim', T)],
    post: EPIC_POST(.6) }],
];

// ---------------- fala 0: Maranhao "ATAQUEM! ESSES HUMANOS, MEUS AMIGOS! NAO TENHAM PIEDADE!" ----------------
// camera baixa (ep_anim) embaixo do elefante; aproximacao no rosto em "piedade"
{
  const t0 = GAT('g_open'), tP = wtt('piedade!', 4.2);
  S(t0, { p: 'ep_anim', handheld: .35, shake: (lt, T) => T > tP - .05 ? .25 * Math.exp(-(T - tP) * 2) : 0,
    cam: (lt, u) => { const T = t0 + lt; const a = marCam('ep_anim', 1.7, -40, 160), b = marCam('ep_anim', 2.3, 0, 90), c = marCam('ep_anim', 3.8, 10, 10);
      const k1 = eio(clamp((T - .2) / 3.2)), k2 = backOut(clamp((T - (tP - .15)) / .3)); return a.map((v, i) => lerp(lerp(v, b[i], k1), c[i], k2)) },
    under: (lt) => windFX(CLK, .4, -.1),
    actors: (lt, T) => { const at = T > wtt('Ataquem!', .3) - .1 && T < 1.5, p = T > tP - .2;
      return [...eleMar('ep_anim', T, { mex: p ? 'furious' : 'angry', pf: at ? [44, -52] : p ? [40, -40] : [30, -30 + 6 * Math.sin(T * 5)], trunk: T > 1.6 ? .9 : .2, emouth: T > 1.6 && T < 2.6 ? .7 : 0, ear: 1, mlook: [1, .2], mlean: p ? 6 : 0 }),
        ...armyAni('ep_anim', T, { roar: T > 3.4 ? 1 : .3 })] },
    post: EPIC_POST(.55) });
  // "NAO TENHAM PIEDADE!": close de baixo para cima, o ceu de fundo, a cabeca do elefante embaixo
  S(tP - .3, { p: 'ep_ceu', handheld: .4, cam: (lt) => [1180, 470, 1.5 + lt * .12], shake: (lt) => lt > .25 ? .3 * Math.exp(-(lt - .25) * 2.5) : 0,
    under: (lt) => { bigSun(W * .78, H * .3, 90, .6, CLK); windFX(CLK, .5, -.2) },
    actors: (lt, T) => { const e = ELF('ep_ceu', [0, 0], T, { ex: 'angry', trunk: .95, ear: 1, mouth: .6 }, { sc: [620, 1740], s: 2.6, dir: 1, noShadow: 1 }),
      m = MAR('ep_ceu', [0, 0], T, { mode: 'up', ex: 'furious', pf: [40, -46], fistB: 1, tail: 14, look: [1, .1], lean: 6 }, { sc: [1190, 400], s: 2.5 / MAR_K * .95, dir: 1, noShadow: 1 });
      return [{ ...m, sc: [1190, 1740], draw: () => { e.draw(); m.draw() } }] },   // um ator so: o gato desenhado depois do elefante
    post: (lt) => duskFX(.5) });
}
// ---------------- fala 1: Itham "VAMOS, HOMENS! NAO PODEMOS DEIXAR ESSES ANIMAIS NOS VENCEREM! VAMOS!" ----------------
{
  const t0 = LT(1) - .15, tN = wtt('Não', 6.8), tV = wtt('Vamos!', 9.5);
  S(t0, { p: 'ep_hum', handheld: .35, shake: (lt, T) => T > tV - .05 ? .22 * Math.exp(-(T - tV) * 2.5) : 0,
    cam: (lt) => { const T = t0 + lt; const a = camOn('ep_hum', E_IT[0], E_IT[1], 1.4, 1.3, 120, -20), b = camOn('ep_hum', E_IT[0], E_IT[1], 1.55, 2.6, 60, -40);
      return a.map((v, i) => lerp(v, b[i], eio(clamp((T - tN + .2) / 1.4)))) },
    under: (lt) => windFX(CLK, .35, -.05),
    actors: (lt, T) => { const v1 = T < tN - .15, v2 = T > tV - .15;
      return [IT(E_IT, T, { dir: v1 ? 1 : -1, turn: v1 ? -.2 : .3, ex: v2 ? 'angry' : 'determined', p: v1 ? { b: TG(-14, -6), f: TG(40, -200, -1) } : v2 ? POSE.pointUp() : POSE.point() }),
        epGu(T, { ex: 'determined', p: v2 ? { b: TG(-34, -22, -1), f: TG(40, -190, -1) } : GUP.fan(CLK) }), epZe(T, { p: v2 ? { b: TG(-10, -60), f: TG(30, -200, -1) } : { b: TG(-10, -60), f: TG(30, -80, -1) } }),
        ...armyHum('ep_hum', T, { up: T > 6.0 })] },
    post: EPIC_POST(.55) });
}

// ---------------- pausa g_voo (6,4 s): o salto ----------------
// 1) a onca se agacha e salta (ep_anim, camera acompanha); 2) o Itham corre e salta de um bloco de entulho (ep_hum);
// 3) rosto da onca no ar; 4) rosto do Itham no ar; 5) a composicao: os dois indo um contra o outro na frente do sol
// onca e Itham no ceu (coordenadas da tela do cenario ep_ceu, 2400x1350): u 0..1 do grande plano final
const CEU_SUN = [1200, 560];
function ceuOnca(u, T) {
  const k = eout(u), x = lerp(330, 860, k), y = lerp(1180, 700, k) - Math.sin(u * Math.PI) * 40;
  return ONC_('ep_ceu', [0, 0], T, { mode: 'leap', ex: 'furious', roar: 1, claws: 1, tilt: -4 }, { sc: [x, y], s: 2.5, dir: 1, rot: -22, noShadow: 1, seed: 7 });
}
function ceuItham(u, T) {
  const k = eout(u), x = lerp(2120, 1590, k), y = lerp(20, 560, k);
  return A('itham', [0, 0], pose(POSE.lunge(), { ex: 'angry', turn: .35, mouth: .55, lb: [-50, 40], lf: [40, -30], b: TG(-70, -110, 1), f: TG(160, -175, -1) }), { T, sc: [x, y], s: 1.95, dir: -1, rot: -38, rotY: 140 * 1.95, autoTalk: 0, noBlink: 1, lockHead: 1, noGest: 1, noSh: 1 });
}
const CEU_FX = (lt, u, amp = 1) => { bigSun((CEU_SUN[0] - 1200) * .8 + W / 2, (CEU_SUN[1] - 675) * .8 + H / 2, 120 + 50 * u, .9, CLK); };
GSH.g_voo = [
  [0, { p: 'ep_anim', handheld: .4, cam: (lt) => { const k = eio(clamp((lt - .45) / 1.0)); return camOn('ep_anim', lerp(-3.6, -1.0, k), lerp(.8, .5, k), lerp(.6, 1.8, k), lerp(1.75, 1.6, k), 120, 0) },
    shake: (lt) => lt > .45 && lt < 1.0 ? .5 * (1 - (lt - .45) / .55) : 0,
    under: (lt) => windFX(CLK, lt > .45 ? .8 : .3, -.25),
    actors: (lt, T) => { const j = clamp((lt - .5) / .9), at = [lerp(E_ONC[0], 1.8, eout(j)), lerp(E_ONC[1], .2, j)], z = Math.sin(j * Math.PI * .7) * 2.6;
      return [...eleMar('ep_anim', T, { mlook: [1, 0], trunk: .6, mex: 'furious' }), JUL('ep_anim', E_JUL, T, { mode: 'coil', ex: 'angry', up: 1 }, { dir: 1, k: 1.1 }),
        ONC_('ep_anim', at, T, j <= 0 ? { mode: 'crouch', ex: 'furious', roar: .6, claws: 1, k: .2, ph: lt * 3 } : { mode: 'leap', ex: 'furious', roar: 1, claws: 1 }, { dir: 1, z, rot: j > 0 ? -12 : 0, noShadow: j > 0 })] },
    post: (lt) => { if (lt > .45) rocksFX(lt - .45, clamp((1.3 - lt) / .4), { oy: 60, g: 3 }); EPIC_POST(.6)(lt) } }],
  [1.5, { p: 'ep_hum', handheld: .45, cam: (lt) => { const k = eio(clamp(lt / 1.25)); return camOn('ep_hum', lerp(E_IT[0], 1.4, k), lerp(E_IT[1], -.4, k), lerp(1.2, 2.6, k), lerp(1.5, 1.85, k), -60, 0) },
    under: (lt) => windFX(CLK, .6, .15),
    actors: (lt, T) => { const r = clamp(lt / .6), j = clamp((lt - .6) / .7), at = [lerp(E_IT[0], 2.0, r) - 1.4 * j, lerp(E_IT[1], -.1, r) - .4 * j], z = Math.sin(j * Math.PI * .6) * 2.2;
      const it = j <= 0 ? A('itham', at, pose(walkPose(lt * 3.4, 1, 1), { ex: 'angry', turn: .2 }), { T, dir: -1, autoTalk: 0 })
        : A('itham', at, pose(POSE.lunge(), { ex: 'angry', mouth: .5, b: TG(-70, -110, 1), f: TG(160, -175, -1), lb: [-50, 40], lf: [40, -30] }), { T, dir: -1, z, gz: 0, rot: -20 * j, rotY: 140, autoTalk: 0, noGest: 1 });
      return [it, epGu(T, { ex: 'shock', p: GUP.swoon(CLK) }), epZe(T, { ex: 'shock' }), ...armyHum('ep_hum', T, { up: 1 })] },
    post: (lt) => { if (lt > .6) rocksFX(lt - .6, clamp((1.3 - lt) / .4), { oy: 0, g: 3 }); EPIC_POST(.6)(lt) } }],
  // rostos no ar (ceu de fundo, bem perto)
  [2.8, { p: 'ep_ceu', handheld: .6, cam: (lt) => [800 + lt * 60, 420, 2.6 + lt * .3], shake: () => .18,
    under: (lt) => windFX(CLK * 1.6, .9, -.6),
    actors: (lt, T) => [ONC_('ep_ceu', [0, 0], T, { mode: 'leap', ex: 'furious', roar: 1, claws: 1, tilt: -6 }, { sc: [760 + lt * 70, 560 - lt * 30], s: 2.1, dir: 1, rot: -18, noShadow: 1 })],
    post: (lt) => duskFX(.6) }],
  [3.55, { p: 'ep_ceu', handheld: .6, cam: (lt) => [1600 - lt * 60, 380, 2.7 + lt * .3], shake: () => .18,
    under: (lt) => windFX(CLK * 1.6, .9, .6),
    actors: (lt, T) => [A('itham', [0, 0], pose(POSE.lunge(), { ex: 'angry', turn: .4, mouth: .5, b: TG(-70, -110, 1), f: TG(160, -175, -1) }), { T, sc: [1640 - lt * 70, 520 + lt * 40], s: 1.7, dir: -1, rot: -30, rotY: 230, autoTalk: 0, noBlink: 1, lockHead: 1, noGest: 1, noSh: 1 })],
    post: (lt) => duskFX(.6) }],
  // o grande plano: os dois na frente do sol, em camera lenta, pedras subindo; clarao e congela
  [4.3, { p: 'ep_ceu', handheld: .25, cam: (lt) => [1200, 640, lerp(1.42, 1.56, eio(clamp(lt / 2.1)))],
    under: (lt) => { CEU_FX(lt, clamp(lt / 2.1)); windFX(CLK, .5, -.4) },
    actors: (lt, T) => { const u = clamp(lt / 2.1) * .96; return [ceuOnca(u, T), ceuItham(u, T)] },
    post: (lt) => { rocksFX(lt * .5, 1, { up: .6, g: 0, sp: .6 }); dustFX(CLK, .6, H * 1.02, '250,196,150', 10); duskFX(.45); if (lt > 1.85) fill('#fff', clamp((lt - 1.85) / .25) * .85) } }],
];

// ---------------- fala 2 (narrador): "Mas como tudo isso comecou? Precisamos voltar algumas horas no tempo..." ----------------
// 1) o quadro congela (cor lavada) e a camera se afasta; 2) de cima, a praca inteira parada; 3) rebobina ate o comeco
const FRZ = () => G_VOO().s + 6.38, FRZ_U = .96;
const frozenGrade = (lt, k = 1) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'saturation'; X.fillStyle = `rgba(128,128,128,${.45 * k})`; X.fillRect(0, 0, W, H); X.globalCompositeOperation = 'source-over'; X.restore() };
{
  const t0 = GAT('g_voo'), tC = wtt('começou?', 11.95) + .55, tP = wtt('Precisamos', 12.87) - .12;
  S(t0, { p: 'ep_ceu', handheld: 0, get frz() { return FRZ() }, flash: .35,
    cam: (lt) => [1200, lerp(640, 675, eio(clamp(lt / (tC - t0)))), lerp(1.56, 1.04, eio(clamp(lt / (tC - t0))))],
    under: (lt) => CEU_FX(lt, 1),
    actors: (lt, T) => [ceuOnca(FRZ_U, T), ceuItham(FRZ_U, T)],
    post: (lt) => { rocksFX(1.05, 1, { up: .6, g: 0, sp: .6 }); dustFX(FRZ() , .6, H * 1.02, '250,196,150', 10); duskFX(.45); frozenGrade(lt, clamp(lt / .4)) } });
  // de cima: os dois exercitos parados no meio do ataque (o salto no centro da praca)
  S(tC, { p: 'ep_top', handheld: 0, get frz() { return FRZ() }, cam: CAM('ep_top', [0, 3, 0, 1.6, 0, 0], [0, 3, 0, 1.08, 0, 0]),
    actors: (lt, T) => [...eleMar('ep_top', T, { trunk: .9, mex: 'furious', pf: [44, -52] }), JUL('ep_top', E_JUL, T, { mode: 'coil', ex: 'angry' }, { dir: 1, k: 1.1 }),
      ONC_('ep_top', [-.6, .6], T, { mode: 'leap', ex: 'furious', roar: 1, claws: 1 }, { dir: 1, z: 2.4, rot: -15, noShadow: 1 }),
      A('itham', [.8, .3], pose(POSE.lunge(), { ex: 'angry', b: TG(-70, -110, 1), f: TG(160, -175, -1) }), { T, dir: -1, z: 2.3, gz: 0, rot: -25, rotY: 140, autoTalk: 0 }),
      epGu(T, { ex: 'shock', p: GUP.swoon(0) }), epZe(T, { ex: 'shock' }), ...armyHum('ep_top', T, { up: 1 })],
    post: (lt) => { duskFX(.5); frozenGrade(lt, 1) } });
  // rebobinando: o salto ao contrario, depois a fala do Itham e a do Maranhao ao contrario (com a legenda do narrador)
  const RW = (t, o) => S(t, { ...o, nocap: 1, screen: (lt) => { rewindFX(CLK, 1); captions(t + lt) } });
  RW(tP, { ref: 0, gref: ['g_voo', 6.3], rate: -4, zoom: 1, vig: .4 });
  RW(tP + 1.45, { ref: 9.9, rate: -4.2, zoom: 1, vig: .4 });
  RW(tP + 2.45, { ref: 5.0, rate: -4.5, zoom: 1, vig: .4 });
}
// ---------------- pausa g_tit (4,6 s): fim do rebobinar (clarao), titulo, "ALGUMAS HORAS ANTES..." ----------------
GSH.g_tit = [
  [0, { ref: 0, gref: ['g_open', 3.9], rate: -4, zoom: 1, vig: .4, screen: (lt) => { rewindFX(CLK, 1); fill('#fff', clamp((lt - .45) / .35)) } }],
  [.8, { p: 'ep_ceu', flash: .5, handheld: .15, cam: (lt) => [1200 + lt * 8, 560 - lt * 6, 1.3], post: (lt) => { duskFX(.5); fill('#000', .3); epTitleA(lt - .15, 1 - clamp((lt - 2.55) / .3)) } }],
  [3.7, { p: 'rd_casa', fin: .35, handheld: .15, cam: CAM('rd_casa', [103.8, 10, 1.6, 1.16, 0, -30], [103.8, 10, 1.5, 1.22, 0, -20]),
    post: (lt) => banner(lt + .1, 99, 'ALGUMAS HORAS ANTES...', { y: 160 }) }],
];
