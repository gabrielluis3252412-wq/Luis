// ===================== CENA 8: O ACORDO E O FINAL (falas 66 a 85) =====================
// Batalha (ep_*): o Itham percebe que da para acabar com a luta e propoe um acordo; o Maranhao responde do alto do
// elefante (close contra o ceu, ep_ceu, como na fala 0, mas sem olhos vermelhos). Os dois lados comemoram.
// Praca no fim da tarde (pt_*): o prefeito no patamar le as regras novas; a Julia enrolada no corrimao dourado da
// esquerda (pt_cor de perto, pt_grp com o Itham, o Seu Ze e o Gustavo ao pe da escadaria).
// Final: a cozinha do Itham (caf_*: pote cheio, cama nova, petiscos), a Julia livre no sofa, a rua (rd_casa) e o FIM.
const N8_IT = [1.5, -.5], N8_IT2 = [1.0, -.6], N8_GU = [2.3, .9], N8_ZE = [2.9, -1.4];   // ep_hum
// elefante com o Maranhao de pe na cabeca (como eleMar da cena 1, com mais controle da pose do gato)
function eleMar8(n, T, o = {}) {
  const e = o.at || E_ELE, pe = proj(n, e[0], e[1], 0), s = pxm(n, e[0], e[1]) * 1.75 / 285, hy = Math.sin(CLK * 1.4) * 3;
  const ele = ELF(n, e, T, { ex: o.eex || 'neutral', trunk: o.trunk ?? .2, ear: o.ear ?? .4, mouth: o.emouth || 0 }, { dir: 1, k: 1, seed: 3 });
  const mar = MAR(n, e, T, { mode: 'up', ex: o.mex || 'neutral', pf: o.pf || [10, 18], pb: o.pb, fistB: o.fistB ?? 0, fistF: o.fistF ?? 0, tail: 10, look: o.mlook || [.6, .1], lean: o.mlean || 0, ...(o.mq || {}) }, { sc: [pe[0] + 205 * s, pe[1] - 520 * s + hy * s], s, dir: 1, z: 0 });
  const m = { ...mar, at: [e[0], e[1] - .05] }; delete m.sc; return [ele, m];
}
// cabeca do gato em cima do elefante (pixels do cenario), para os brilhos dos olhos
function marHead8(n) { const e = E_ELE, pe = proj(n, e[0], e[1], 0), s = pxm(n, e[0], e[1]) * 1.75 / 285, sm = s * MAR_K; return [pe[0] + 205 * s + 6 * sm, pe[1] - 520 * s - 86 * sm] }
// os outros animais parados, ouvindo (ep_anim / ep_wide)
function aniCalm8(n, T, o = {}) {
  const t = CLK;
  return [JUL(n, E_JUL, T, { mode: 'coil', ex: o.jex || 'neutral', up: 1, sway: .2 * Math.sin(t * 1.1), look: [1, -.1] }, { dir: 1, k: 1.1 }),
    ONC_(n, E_ONC, T, { mode: 'sit', ex: o.oex || 'neutral', look: [1, 0] }, { dir: 1 }),
    PAPA(n, [-5.2 + Math.sin(t * .9) * .5, 2.6], T, { mode: 'fly', flap: 1, ex: o.pex || 'neutral' }, { z: 3.6 + Math.sin(t * 2.2) * .2, dir: 1, noShadow: 1 })];
}
// moradores do ep_hum: parados (freeze = arma no alto, congelados), ou comemorando (up)
const hum8 = (T, o = {}) => E_MOR.map(([ch, x, y, h], i) => A(ch, [x, y], pose(o.up ? { b: TG(-20, -60), f: TG(30 + 6 * Math.sin(CLK * 5 + i), -190 + 10 * Math.sin(CLK * 6 + i), -1) } : o.freeze ? { b: TG(-20, -60), f: TG(30, -190, -1) } : POSE.idle(),
  { ex: o.ex || (o.up ? 'happy' : 'neutral'), turn: .2, hold: h, mouth: o.up ? .5 + .3 * Math.sin(CLK * 9 + i) : 0 }), { T, dir: -1, autoTalk: 0, seed: 40 + i * 9 }));
// a praca em guerra vista da grua (mesma coreografia da fala 55)
function chaos8(n, T) {
  const t = CLK, M = E_MOR.map(([ch, x, y, h], i) => { const a = t * (1.2 + i * .1) + i * 1.3, at = [-.5 + Math.cos(a) * (1.6 + i * .3), 1.6 + Math.sin(a) * (1.2 + i * .15)], b = [-.5 + Math.cos(a + .1) * (1.6 + i * .3), 1.6 + Math.sin(a + .1) * (1.2 + i * .15)];
    return A(ch, at, pose(walkPose(t * 2.6 + i, 1, 1), { ex: 'angry', hold: h }, { f: TG(30, -190, -1) }), { T, dir: sdir(n, at, b), autoTalk: 0, seed: 40 + i * 9 }) });
  return [...eleMar(n, T, { at: [-3.4, 2.6], trunk: .7 + .2 * Math.sin(t * 3) }), ONC_(n, [-1 + Math.cos(t * 1.7) * 2.2, 1.2 + Math.sin(t * 1.7) * 1.2], T, { mode: 'walk', run: 1, k: 1, ph: t * 3, ex: 'furious', claws: 1 }, { dir: Math.sin(t * 1.7) > 0 ? -1 : 1 }),
    JUL(n, [.5 + Math.sin(t * 1.1) * 1.5, -.3], T, { mode: 'slither', L: 260, speed: 9, ex: 'angry', up: .6 }, { k: JK, dir: Math.cos(t * 1.1) > 0 ? 1 : -1 }),
    PAPA(n, [Math.cos(t * 1.4) * 3, 2 + Math.sin(t * 1.4) * 1.5], T, { mode: 'fly', flap: 1, ex: 'angry' }, { z: 4.0, dir: Math.sin(t * 1.4) > 0 ? -1 : 1, noShadow: 1 }), ...M];
}
// close do Maranhao contra o ceu (cenario ep_ceu, coordenadas da tela do cenario), como o "piedade" da fala 0
const CEU_UNDER8 = () => { bigSun(W * .78, H * .3, 90, .6, CLK); windFX(CLK, .35, -.2) };
function marCeu8(T, o = {}) {
  const e = ELF('ep_ceu', [0, 0], T, { ex: o.eex || 'angry', trunk: o.trunk ?? .5, ear: o.ear ?? .7, mouth: 0 }, { sc: [620, 1740], s: 2.6, dir: 1, noShadow: 1 }),
    m = MAR('ep_ceu', [0, 0], T, { mode: 'up', ex: o.ex || 'angry', pf: o.pf || [30, -30], fistB: o.fistB ?? 0, fistF: o.fistF ?? 0, tail: 12, look: o.look || [1, .1], lean: o.lean || 0, ...(o.q || {}) }, { sc: [1190, 400], s: 2.5 / MAR_K * .95, dir: 1, noShadow: 1 });
  return [{ ...m, sc: [1190, 1740], draw: () => { e.draw(); m.draw() } }];
}
// balao do sonho do Maranhao: o pote cheio, os petiscos e a cama nova aparecem um de cada vez
function dream8(g, r, T, t1, t2, t3) {
  const k8 = (t0) => backOut(clamp((T - t0) / .35)), lw = 5;
  g.save(); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = lw;
  let k = k8(t3);
  if (k > 0) {   // cama nova (roxa, almofada rosa, travesseiro amarelo)
    g.save(); g.translate(-r * .42, r * .08); g.scale(k, k);
    g.fillStyle = '#9e61db'; g.beginPath(); g.ellipse(0, 0, r * .34, r * .16, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f9dcf2'; g.beginPath(); g.ellipse(0, -r * .03, r * .24, r * .09, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#ffd24d'; g.beginPath(); g.ellipse(-r * .06, -r * .07, r * .11, r * .045, 0, 0, 7); g.fill(); g.stroke(); g.restore();
  }
  k = k8(t1);
  if (k > 0) {   // pote vermelho cheio de racao
    g.save(); g.translate(r * .02, r * .26); g.scale(k, k);
    g.fillStyle = '#7a4a26'; g.beginPath(); g.ellipse(0, -r * .1, r * .22, r * .1, 0, Math.PI, 0); g.fill(); g.stroke();
    g.fillStyle = '#5b351b'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(-r * .15 + (i % 5) * r * .075, -r * .12 - Math.floor(i / 5) * r * .05 + (i % 2) * 3, r * .022, 0, 7); g.fill() }
    g.fillStyle = '#e8453c'; g.beginPath(); g.moveTo(-r * .26, -r * .1); g.lineTo(r * .26, -r * .1); g.lineTo(r * .2, r * .06); g.lineTo(-r * .2, r * .06); g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  k = k8(t2);
  if (k > 0) {   // montanha de petiscos (caixinhas coloridas)
    g.save(); g.translate(r * .5, r * .1); g.scale(k, k);
    for (const [x, y, c] of [[-r * .12, 0, '#f0524f'], [r * .1, 0, '#4f9cf0'], [0, -r * .16, '#ffcc33'], [r * .2, -r * .14, '#5fcf6f']]) { g.fillStyle = c; g.beginPath(); g.rect(x - r * .09, y - r * .14, r * .18, r * .16); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(x - r * .05, y - r * .09, r * .1, r * .04) }
    g.restore();
  }
  g.restore();
}
// noite: escurece e azula a imagem (multiplica)
const nightFX8 = (a) => { if (a <= .01) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgb(${lerp(255, 80, a) | 0},${lerp(255, 96, a) | 0},${lerp(255, 170, a) | 0})`; X.fillRect(0, 0, W, H); X.restore() };

// ---------------- fala 66 (narrador): a confusao continua ate o Itham perceber que da para acabar com tudo ----------------
{
  const tI = wtt('Itham', 313.38) - .15, tT = wtt('talvez', 314.48) - .1, tA = wtt('acabar', 316.56), tS = wtt('sem', 317.88) - .15;
  S(LT(66) - .15, { p: 'ep_top', handheld: .2, post: EPIC_POST(.7), cam: CAM('ep_top', [-1.2, 1.4, 0, 2.7, 0, 0], [-1.2, 1.4, 0, 3.0, 0, 0]),
    actors: (lt, T) => chaos8('ep_top', T), over: () => dustFX(CLK, .6, H * .7, '250,196,150', 14) });
  // o Itham no meio da correria: desvia, para, pensa (mao no queixo) e tem a ideia (brilho)
  S(tI, { p: 'ep_hum', handheld: .3, post: DUSK(.45),
    cam: (lt) => { const T = tI + lt, k = eio(clamp((T - tT) / 1.8)); return camOn('ep_hum', N8_IT[0], N8_IT[1], 1.3 + .12 * k, lerp(1.5, 2.3, k), 0, 0) },
    actors: (lt, T) => { const t = CLK;
      const run = (i, a, b, sp, ch, h, ex) => { const u = (t * sp + i * .37) % 1, at = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; return A(ch, at, pose(walkPose(t * 2.6 + i, 1, 1), { ex, hold: h }, { f: TG(30, -190, -1) }), { T, dir: sdir('ep_hum', a, b), autoTalk: 0, seed: 50 + i * 7 }) };
      const R = [run(0, [4.4, 3.4], [4.4, -3.4], .32, 'mor1', 'vassoura', 'angry'), run(1, [5.6, -3.6], [5.6, 3.6], .28, 'mor2', 'panela', 'scared'), run(2, [3.6, -3], [3.6, 3], .4, 'mor3', 'vassoura', 'angry')];
      const ou = (t * .4 + .2) % 1, oat = [lerp(5.0, 5.0, ou), lerp(-4.2, 3.0, ou)];
      R.push(ONC_('ep_hum', oat, T, { mode: 'walk', run: 1, k: 1, ph: t * 3, ex: 'furious', claws: 1 }, { dir: sdir('ep_hum', [5, -4.2], [5, 3]) }));
      const k = T > tA - .1;
      return [...R, IT(N8_IT, T, { dir: -1, ex: T < tT ? 'worried' : k ? 'determined' : 'confused', p: T < tT ? POSE.scared() : k ? POSE.fist() : POSE.chin(), look: T < tT ? [Math.sin(t * 2.5), 0] : k ? [-1, -.1] : [.3, -.7], A: { autoTalk: 0 } })] },
    over: (lt, T) => { if (T > tA - .1 && T < tA + 1.2) { const p = proj('ep_hum', N8_IT[0], N8_IT[1], 2.05), u = T - tA + .1; for (let i = 0; i < 8; i++) { const an = i / 8 * 6.283; sparkle(p[0] + Math.cos(an) * (40 + u * 150), p[1] + Math.sin(an) * (40 + u * 150) * .6, 26 * (1 - u / 1.3), 1 - u / 1.3) } } } });
  // a luta continua em volta (plano geral)
  S(tS, { p: 'ep_wide', handheld: .25, post: EPIC_POST(.6), cam: CAM('ep_wide', [0, 3, 2.0, 1.4, 0, 30], [0, 3, 2.0, 1.55, 0, 30]), under: () => windFX(CLK, .3, -.08),
    actors: (lt, T) => { const t = CLK;
      return [...eleMar8('ep_wide', T, { eex: 'angry', mex: 'angry', trunk: .5 + .4 * Math.sin(t * 2.4), pf: [16, -86], fistF: 1 }),
        ONC_('ep_wide', [-1.2 + Math.cos(t * 1.6) * 1.4, 1.4 + Math.sin(t * 1.6) * .8], T, { mode: 'walk', run: 1, k: 1, ph: t * 3, ex: 'furious' }, { dir: Math.sin(t * 1.6) > 0 ? -1 : 1 }),
        JUL('ep_wide', [-.6 + Math.sin(t * 1.2) * 1.6, -.4], T, { mode: 'slither', L: 260, speed: 9, ex: 'angry', up: .6 }, { k: JK, dir: Math.cos(t * 1.2) > 0 ? 1 : -1 }),
        A('seuze', [.4 + Math.sin(t * 1.2 - .7) * 1.6, -.6], pose(walkPose(t * 2.6, 1, 1), { ex: 'angry', hold: 'vassoura' }, { f: TG(30, -200 + 30 * Math.sin(t * 12), -1) }), { T, dir: Math.cos(t * 1.2 - .7) > 0 ? 1 : -1, autoTalk: 0 }),
        PAPA('ep_wide', [Math.cos(t * 1.3) * 3, 2.4 + Math.sin(t * 1.3)], T, { mode: 'fly', flap: 1, ex: 'angry' }, { z: 3.8, dir: Math.sin(t * 1.3) > 0 ? -1 : 1, noShadow: 1 }),
        IT([1.6, .3], T, { dir: -1, ex: 'determined', p: POSE.idle(), A: { autoTalk: 0 } }), GU(E_GU, T, { dir: -1, ex: 'determined', hold: 'leque', p: GUP.fan(CLK), A: { autoTalk: 0 } }),
        ...E_MOR.map(([ch, x, y, h], i) => A(ch, [x - 1.2, y], pose({ b: TG(-20, -60), f: TG(30 + 30 * Math.sin(t * 8 + i), -170 + 40 * Math.sin(t * 8 + i), -1) }, { ex: 'angry', hold: h }), { T, dir: -1, autoTalk: 0, seed: 40 + i * 9 }))] } });
}
// ---------------- fala 67 (Itham): "MARANHAO! ESPERE! PODEMOS CHEGAR A UM ACORDO!" ----------------
{
  const tE = wtt('ESPERE!', 321.91), tP = wtt('PODEMOS', 322.63) - .15;
  S(LT(67) - .15, { p: 'ep_hum', handheld: .3, post: DUSK(.45), shake: (lt, T) => T > tE - .05 && T < tE + .5 ? .2 : 0,
    cam: CAM('ep_hum', [N8_IT[0] + .2, N8_IT[1] + .4, 1.3, 1.4, 0, 0], [N8_IT2[0], N8_IT2[1] + .3, 1.35, 1.75, 0, 0]),
    actors: (lt, T) => { const w = clamp(lt / .8), at = [lerp(N8_IT[0], N8_IT2[0], eio(w)), lerp(N8_IT[1], N8_IT2[1], eio(w))], fr = T > tE - .1;
      return [w < 1 ? A('itham', at, pose(walkPose(lt * 2.4, 1, 1), { ex: 'determined' }), { T, dir: -1 }) : IT(at, T, { dir: -1, ex: 'determined', p: T > tE - .2 ? POSE.stop() : POSE.point() }),
        GU(N8_GU, T, { dir: -1, ex: fr ? 'shock' : 'determined', hold: 'leque', p: GUP.fan(fr ? 0 : CLK), A: { autoTalk: 0 } }),
        ZE(N8_ZE, T, { dir: -1, ex: fr ? 'confused' : 'angry', hold: 'vassoura', p: { b: TG(-20, -60), f: TG(30, -190, -1) }, A: { autoTalk: 0 } }),
        ...hum8(T, { freeze: 1, ex: fr ? 'confused' : 'angry' })] } });
  // os animais param e olham para ele
  S(tP, { p: 'ep_anim', handheld: .25, post: EPIC_POST(.5), cam: CAM('ep_anim', [-4.4, 1.4, 1.5, 1.25, 0, 0], [-4.4, 1.4, 1.6, 1.38, 0, 0]),
    actors: (lt, T) => [...eleMar8('ep_anim', T, { eex: 'surprised', mex: lt < .6 ? 'surprised' : 'suspicious', ear: 1, mlook: [1, .1] }), ...aniCalm8('ep_anim', T, { jex: 'surprised', oex: 'surprised', pex: 'surprised' })] });
}
// ---------------- fala 68 (Maranhao): "UM ACORDO?! DEPOIS DE TUDO QUE OS HUMANOS FIZERAM?!" ----------------
{
  const tD = wtt('DEPOIS', 325.56) - .1;
  S(LT(68) - .15, { p: 'ep_ceu', handheld: .3, cam: (lt) => [1180, 470, 1.45 + lt * .08], under: CEU_UNDER8,
    actors: (lt, T) => marCeu8(T, T < tD ? { ex: 'surprised', eex: 'surprised', pf: [20, -40] } : { ex: 'angry', eex: 'angry', pf: [46, -16 + 8 * Math.sin(CLK * 6)], lean: 4 }), post: () => duskFX(.5) });
}
// ---------------- fala 69 (Itham): "Eu entendo sua raiva! Mas podemos resolver isso! Os animais terao comida, cuidados e respeito!" ----------------
{
  const tM = wtt('Mas', 329.75) - .1, tO = wtt('Os', 331.75) - .15, tC = wtt('comida,', 332.55) - .1;
  S(LT(69) - .15, { p: 'ep_hum', handheld: .2, post: DUSK(.4), cam: CAM('ep_hum', [N8_IT2[0], N8_IT2[1], 1.4, 2.0, 0, 0], [N8_IT2[0], N8_IT2[1], 1.4, 2.2, 0, 0]),
    actors: (lt, T) => [IT(N8_IT2, T, { dir: -1, ex: T < tM ? 'worried' : 'determined', p: T < tM ? POSE.chest() : POSE.explain(CLK) }), GU(N8_GU, T, { dir: -1, ex: 'love', p: GUP.swoon(CLK), A: { autoTalk: 0 } })] });
  // os animais escutam: o elefante abana as orelhas, a onca e a Julia gostam do que ouvem; o Maranhao desconfia
  S(tO, { p: 'ep_anim', handheld: .2, post: EPIC_POST(.45), cam: CAM('ep_anim', [-4.0, 1.0, 1.3, 1.3, 0, 0], [-4.0, 1.0, 1.3, 1.42, 0, 0]),
    actors: (lt, T) => { const c = T > tC; return [...eleMar8('ep_anim', T, { eex: c ? 'happy' : 'neutral', ear: .5 + .5 * Math.sin(CLK * 5), mex: 'suspicious', mlook: [1, .1] }), ...aniCalm8('ep_anim', T, { jex: c ? 'happy' : 'surprised', oex: c ? 'happy' : 'surprised', pex: c ? 'excited' : 'surprised' })] } });
}
// ---------------- fala 70 (Maranhao): "E COMO VOU SABER QUE VOCE NAO ESTA MENTINDO?" ----------------
S(LT(70) - .15, { p: 'ep_ceu', handheld: .25, cam: (lt) => [1180, 450, 1.7 + lt * .1], under: CEU_UNDER8,
  actors: (lt, T) => marCeu8(T, { ex: 'suspicious', eex: 'suspicious', pf: [44, -8], lean: 6, look: [1, .2] }), post: () => duskFX(.5) });
// ---------------- fala 71 (Itham): comida todos os dias, petiscos e uma cama nova; e os direitos dos outros animais ----------------
{
  const tC = wtt('comida', 339.35) - .2, tPe = wtt('petiscos', 341.17), tCa = wtt('cama', 342.29), tE = wtt('E', 342.99) - .1;
  S(LT(71) - .15, { p: 'ep_hum', handheld: .2, post: DUSK(.4), cam: CAM('ep_hum', [N8_IT2[0], N8_IT2[1], 1.45, 2.3, 0, 0], [N8_IT2[0], N8_IT2[1], 1.45, 2.4, 0, 0]),
    actors: (lt, T) => [IT(N8_IT2, T, { dir: -1, ex: 'smile', p: POSE.explain(CLK) })] });
  // o Maranhao imagina tudo (balao); no "cama nova" os olhos brilham e o rabo balanca
  S(tC, { p: 'ep_ceu', handheld: .15, cam: (lt) => [1000, 470, 1.35 + lt * .04], under: CEU_UNDER8,
    actors: (lt, T) => { const k = T > tCa ? 2 : T > tPe ? 1 : 0; return marCeu8(T, { eex: 'happy', ex: k == 2 ? 'excited' : k == 1 ? 'surprised' : 'suspicious', look: [-.6, -.5], pf: k == 2 ? [16, -20] : [10, 18], q: { tail: k == 2 ? 10 + 16 * Math.sin(CLK * 7) : 8 } }) },
    over: (lt, T) => { if (T > tCa) { const a = clamp((T - tCa) / .2); for (const x of [1168, 1222]) sparkle(x, 182, 20 * (.6 + .4 * Math.sin(CLK * 10 + x)), a) } },
    post: (lt, T) => { duskFX(.5); thought(lt - .15, W * .27, H * .3, 230, (g, r) => dream8(g, r, T, tC + .2, tPe, tCa)) } });
  // "E os outros animais tambem...": os animais comemoram baixinho
  S(tE, { p: 'ep_anim', handheld: .2, post: EPIC_POST(.45), cam: CAM('ep_anim', [-4.2, 1.2, 1.4, 1.22, 0, 0], [-4.2, 1.2, 1.4, 1.34, 0, 0]),
    actors: (lt, T) => [...eleMar8('ep_anim', T, { eex: 'happy', trunk: .5 + .2 * Math.sin(CLK * 2), ear: .6 + .4 * Math.sin(CLK * 6), mex: 'surprised', mlook: [1, .1] }), ...aniCalm8('ep_anim', T, { jex: 'happy', oex: 'happy', pex: 'excited' })] });
}
// ---------------- fala 72 (narrador): o Maranhao pensa... e aceita ----------------
{
  const tD = wtt('Depois', 349.41) - .15, tF = wtt('finalmente', 351.31) - .15, tA = wtt('aceitar', 352.17);
  S(LT(72) - .15, { p: 'ep_ceu', handheld: .15, cam: (lt) => [1190, 420, 1.7 + lt * .05], under: CEU_UNDER8, post: () => duskFX(.5),
    actors: (lt, T) => marCeu8(T, { eex: 'neutral', ex: 'thinking', pf: [4, -20], look: [.4 * Math.sin(CLK * .9), -.6], q: { tail: 14 * Math.sin(CLK * 2) } }) });
  // todos esperando: o Gustavo roi o leque, o Seu Ze desconfiado
  S(tD, { p: 'ep_hum', handheld: .15, post: DUSK(.4), cam: CAM('ep_hum', [MID(N8_IT2, N8_GU)[0], MID(N8_IT2, N8_GU)[1], 1.3, 1.55, 0, 0], [MID(N8_IT2, N8_GU)[0], MID(N8_IT2, N8_GU)[1], 1.3, 1.65, 0, 0]),
    actors: (lt, T) => [IT(N8_IT2, T, { dir: -1, ex: 'worried', p: POSE.idle(), A: { autoTalk: 0 } }), GU(N8_GU, T, { dir: -1, ex: 'worried', hold: 'leque', p: { b: TG(-34, -22, -1), f: TG(14, -128 + 3 * Math.sin(CLK * 20), 1) }, A: { autoTalk: 0 } }),
      ZE(N8_ZE, T, { dir: -1, ex: 'suspicious', hold: 'vassoura', p: { b: TG(-34, 8, -1), f: TG(30, -80, -1) }, A: { autoTalk: 0 } }), ...hum8(T, { ex: 'worried' })] });
  // decide: balanca a cabeca e sorri
  S(tF, { p: 'ep_ceu', handheld: .15, cam: (lt) => [1190, 430, 1.85 + lt * .05], under: CEU_UNDER8, post: () => duskFX(.5),
    actors: (lt, T) => { const nod = T > tA - .3 && T < tA + .9 ? Math.max(0, Math.sin((T - tA + .3) * 10)) * 6 : 0; return marCeu8(T, { eex: 'happy', ex: T > tA - .3 ? 'smile' : 'thinking', pf: T > tA - .3 ? [10, 18] : [4, -20], look: [.9, .1], q: { headY: nod } }) } });
}
// ---------------- fala 73 (Maranhao): "MUITO BEM! VAMOS ENCERRAR ESSA BATALHA!" ----------------
{
  const tV = wtt('VAMOS', 355.06) - .15;
  S(LT(73) - .15, { p: 'ep_anim', handheld: .3, post: EPIC_POST(.5), cam: CAM('ep_anim', [-4.4, 1.6, 1.8, 1.3, 0, 0], [-4.4, 1.6, 1.9, 1.42, 0, 0]), shake: (lt) => lt > .9 && lt < 1.6 ? .12 : 0,
    actors: (lt, T) => [...eleMar8('ep_anim', T, { eex: 'happy', trunk: lt > .8 ? .95 : .3, emouth: lt > .8 && lt < 1.8 ? .7 : 0, ear: 1, mex: 'happy', pf: [16, -86], fistF: 1, mlook: [1, 0] }), ...aniCalm8('ep_anim', T, { jex: 'happy', oex: 'happy', pex: 'excited' })] });
  // os moradores comemoram
  S(tV, { p: 'ep_hum', handheld: .25, post: DUSK(.4), cam: CAM('ep_hum', [2.6, .2, 1.4, 1.3, 0, 0], [2.6, .2, 1.4, 1.42, 0, 0]),
    actors: (lt, T) => [IT(N8_IT2, T, { dir: -1, ex: 'relief', p: POSE.armsOut(), A: { autoTalk: 0 } }), GU(N8_GU, T, { dir: -1, ex: 'happy', p: GUP.clap(CLK), q: { air: Math.max(0, Math.sin(CLK * 9)) * 14 }, A: { autoTalk: 0 } }),
      ZE(N8_ZE, T, { dir: -1, ex: 'happy', hold: 'vassoura', p: { b: TG(-20, -60), f: TG(30, -190, -1) }, A: { autoTalk: 0 } }), ...hum8(T, { up: 1 })], over: guHearts('ep_hum', N8_GU, .8) });
}
// ---------------- pausa g_paz (1,8 s): todos relaxam ao por do sol ----------------
GSH.g_paz = [[0, { p: 'ep_wide', handheld: .15, fout: .4, post: EPIC_POST(.4), cam: CAM('ep_wide', [0, 3, 2.2, 1.2, 0, 30], [0, 3, 2.4, 1.1, 0, 20]),
  actors: (lt, T) => [...eleMar8('ep_wide', T, { eex: 'happy', mex: 'happy', trunk: .7 + .2 * Math.sin(CLK * 2) }), ...aniCalm8('ep_wide', T, { jex: 'happy', oex: 'happy', pex: 'happy' }),
    IT(E_IT, T, { dir: -1, ex: 'relief', A: { autoTalk: 0 } }), GU(E_GU, T, { dir: -1, ex: 'love', hold: 'leque', p: GUP.fan(CLK), A: { autoTalk: 0 } }), ZE(E_ZE, T, { dir: -1, ex: 'relief', hold: 'vassoura', A: { autoTalk: 0 } }),
    ...E_MOR.map(([ch, x, y, h], i) => A(ch, [x, y], pose(POSE.idle(), { ex: 'happy', turn: .2, hold: h }), { T, dir: -1, autoTalk: 0, seed: 40 + i * 9 }))] }]];

// ===================== a praca no fim da tarde: o prefeito anuncia as regras =====================
const PM8 = [['mor1', 2.6, 5.2, 'vassoura'], ['mor2', 3.7, 4.4, 'panela'], ['mor3', 4.7, 5.6, 'vassoura'], ['mor4', 1.9, 3.8, 'plank'], ['mor5', 5.5, 4.0, 'vassoura'], ['mor6', 3.1, 3.0, 'panela']];
const P8_IT = [1.0, 6.9], P8_GU = [1.9, 7.3], P8_ZE = [2.8, 6.8], P8_ELE = [-2.6, 2.4], P8_ONC = [-.8, 5.4], P8_PRF = [0, 14.4], P8_MAR = [.75, 14.0];
// a multidao ao pe da escadaria (moradores a +x, animais a -x); cheer = comemorando
function crowd8(n, T, o = {}) {
  const t = CLK, ch = o.cheer || 0;
  return [...PM8.map(([c, x, y, h], i) => A(c, [x, y], pose(ch ? { b: TG(-20, -60), f: TG(30 + 6 * Math.sin(t * 5 + i), -190 + 12 * Math.sin(t * 7 + i), -1) } : POSE.idle(), { ex: ch ? 'happy' : 'neutral', turn: .5, hold: h, mouth: ch ? .5 + .3 * Math.sin(t * 9 + i) : 0, look: [0, -.4] }), { T, dir: i % 2 ? 1 : -1, autoTalk: 0, seed: 40 + i * 9 })),
    IT(P8_IT, T, { dir: -1, ex: ch ? 'happy' : 'smile', turn: .5, p: ch ? POSE.fist() : POSE.idle(), look: [0, -.4], A: { autoTalk: 0 } }), GU(P8_GU, T, { dir: -1, ex: ch ? 'happy' : 'love', turn: .5, hold: 'leque', p: ch ? GUP.clap(t) : GUP.fan(t), A: { autoTalk: 0 } }),
    ZE(P8_ZE, T, { dir: 1, ex: ch ? 'happy' : 'neutral', turn: .5, hold: 'vassoura', p: ch ? { b: TG(-20, -60), f: TG(30, -190, -1) } : { b: TG(-34, 8, -1), f: TG(30, -80, -1) }, A: { autoTalk: 0 } }),
    ELF(n, P8_ELE, T, { ex: ch ? 'happy' : 'neutral', trunk: ch ? .95 : .25 + .05 * Math.sin(t), ear: ch ? .5 + .5 * Math.sin(t * 6) : .4, mouth: ch ? .6 : 0 }, { dir: 1 }),
    ONC_(n, P8_ONC, T, { mode: 'sit', ex: ch ? 'happy' : 'neutral', look: [0, -.4] }, { dir: 1 }),
    PAPA(n, [-1.0 + Math.cos(t * 1.1) * 1.6, 5.0 + Math.sin(t * 1.1) * .8], T, { mode: 'fly', flap: 1, ex: ch ? 'excited' : 'happy' }, { z: 3.0 + Math.sin(t * 2.4) * .2, dir: Math.sin(t * 1.1) > 0 ? -1 : 1, noShadow: 1 })];
}
// o prefeito no patamar (le o caderno) e o Maranhao sentado ao lado, fiscalizando
const prf8 = (T, o = {}) => A('prefeito', P8_PRF, pose(o.p || POSE.read(), { ex: o.ex || 'worried', turn: o.turn ?? .6, hold: 'notebookOpen', sweat: o.sweat ?? 1, look: o.look || [0, .1] }), { T, dir: o.dir ?? 1 });
const marP8 = (n, T, o = {}) => MAR(n, P8_MAR, T, { mode: 'sit', ex: o.ex || 'suspicious', look: o.look || [-1, -.2], turn: .4, tail: 6 + 8 * Math.sin(CLK * 2), ...(o.q || {}) }, { dir: -1 });
// ---------------- fala 74 (narrador): o prefeito prometeu regras novas para proteger os animais ----------------
{
  const tP = wtt('prefeito', 360.0) - .15, tG = wtt('garantir', 363.74) - .15;
  S(LT(74) - .2, { p: 'pt_wide', fin: .4, handheld: .15, post: DUSK(.3), cam: CAM('pt_wide', [0, 9.5, 1.4, 1.6, 0, 0], [0, 10.5, 1.4, 1.8, 0, 0]),
    actors: (lt, T) => [...crowd8('pt_wide', T), prf8(T, { ex: 'neutral' }), marP8('pt_wide', T, { look: [-1, 0] })] });
  S(tP, { p: 'pt_porta', handheld: .15, post: DUSK(.3), cam: CAM('pt_porta', [.35, 14.2, 2.2, 1.32, 0, 0], [.35, 14.2, 2.2, 1.42, 0, 0]),
    actors: (lt, T) => [prf8(T, { ex: lt < 1.5 ? 'worried' : 'neutral' }), marP8('pt_porta', T, { ex: 'suspicious' })] });
  S(tG, { p: 'pt_rev', handheld: .15, post: DUSK(.3), cam: CAM('pt_rev', [.6, 5.2, 1.2, 1.12, 0, 0], [.6, 5.2, 1.2, 1.22, 0, 0]),
    actors: (lt, T) => crowd8('pt_rev', T) });
}
// ---------------- fala 75 (prefeito): "A partir de hoje, teremos regras para proteger todos os animais da cidade!" ----------------
{
  const tT = wtt('todos', 370.29) - .15;
  S(LT(75) - .15, { p: 'pt_porta', handheld: .2, post: DUSK(.3), cam: CAM('pt_porta', [.35, 14.2, 2.3, 1.3, 0, 0], [.35, 14.2, 2.3, 1.4, 0, 0]),
    actors: (lt, T) => [prf8(T, { ex: 'happy', p: lt < .5 ? POSE.read() : { b: TG(-20, -30, -1), f: TG(30, -190, -1) }, sweat: 0 }), marP8('pt_porta', T, { ex: lt < 2 ? 'suspicious' : 'smile', q: { headY: lt > 2 && lt < 2.8 ? Math.max(0, Math.sin((lt - 2) * 10)) * 4 : 0 } })] });
  // todos comemoram
  S(tT, { p: 'pt_rev', handheld: .25, post: DUSK(.3), cam: CAM('pt_rev', [.6, 5.2, 1.2, 1.15, 0, 0], [.6, 5.2, 1.2, 1.27, 0, 0]),
    actors: (lt, T) => crowd8('pt_rev', T, { cheer: 1 }), over: (lt) => { for (let i = 0; i < 10; i++) { const x = 400 + hsh(i * 3.3) * 1600, y = 300 + hsh(i * 7.1) * 500 + Math.sin(CLK * 2 + i) * 30; sparkle(x, y, 22 * (.5 + .5 * Math.sin(CLK * 6 + i)), .9) } } });
}
// ===================== a Julia no corrimao dourado e a ultima briga do Seu Ze =====================
// corrimao inclinado da esquerda (x -8,45): topo z = 1,47 + (y - 11,6) * 0,36. A Julia deitada em ondas por cima e o pescoco erguido.
function julRail8(n, y0, y1, T, o = {}) {
  const zr = (y) => 1.47 + (y - 11.6) * .36, a = proj(n, -8.45, y0, zr(y0)), s = pxm(n, -8.45, (y0 + y1) / 2) * 1.75 / 285 * (o.k ?? JK), pts = [], N = 36, t = CLK;
  for (let i = 0; i <= N; i++) {
    const u = i / N, y = lerp(y0, y1, u), p = proj(n, -8.45, y, zr(y)), q = proj(n, -8.45, y + .05, zr(y + .05)), dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
    const w = Math.sin(u * 5 * Math.PI + t * .8) * 9 * s * (1 - u * .4);
    pts.push([(p[0] - dy / L * w - a[0]) / s, (p[1] + dx / L * w - a[1]) / s]);
  }
  const e = pts[N], up = o.up ?? 1;
  for (let i = 1; i <= 8; i++) { const u = i / 8; pts.push([e[0] + u * (o.hx ?? 14) + Math.sin(t * 1.3) * 3 * u, e[1] - u * 50 * up + Math.sin(t * 1.7) * 2 * u]) }
  return JUL(n, [-8.45, y0], T, { mode: 'path', path: pts, ex: o.ex || 'happy', look: o.look || [-.4, .2], tongue: o.tongue || 0, dirHead: 0 }, { sc: a, s, dir: 1, noShadow: 1 });
}
const GR_IT = [-5.2, 9.5], GR_ZE = [-6.1, 9.7], GR_GU = [-4.3, 9.9];   // o Seu Ze fica do lado da Julia
const julG8 = (T, o = {}) => julRail8('pt_grp', 10.0, 11.2, T, o);
// ---------------- fala 76 (Julia): "E eu nao vou mais ficar presa naquele comodo, ne?!" ----------------
S(LT(76) - .15, { p: 'pt_cor', handheld: .15, post: DUSK(.3), cam: CAM('pt_cor', [-8.45, 11.9, 1.55, 1.2, 0, -30], [-8.45, 11.9, 1.55, 1.34, 0, -50]),
  actors: (lt, T) => [julRail8('pt_cor', 11.15, 12.45, T, { ex: T > wtt('né?!', 374.91) - .1 ? 'smile' : 'happy', look: [-.6, .3], hx: -10 })] });
// ---------------- fala 77 (Itham): "Claro que nao, Julia!" ----------------
S(LT(77) - .15, { p: 'pt_grp', handheld: .15, post: DUSK(.3), cam: CAM('pt_grp', [-6.9, 10.3, 1.1, 1.3, 0, 0], [-6.9, 10.3, 1.1, 1.4, 0, 0]),
  actors: (lt, T) => [julG8(T, { ex: 'happy' }), IT(GR_IT, T, { dir: -1, ex: 'smile', p: lt < .3 ? POSE.idle() : { b: [-12, -6], f: TG(28, -140, -1) } }), ZE(GR_ZE, T, { dir: -1, ex: 'suspicious', A: { autoTalk: 0 } }), GU(GR_GU, T, { dir: -1, ex: 'happy', hold: 'leque', p: GUP.fan(CLK), A: { autoTalk: 0 } })] });
// ---------------- fala 78 (Seu Ze): "E AQUELA COBRA? QUEM VAI ME PROTEGER DELA?!" (mao no traseiro, aponta para ela) ----------------
{
  const tQ = wtt('QUEM', 378.37) - .1;
  S(LT(78) - .15, { p: 'pt_grp', handheld: .25, post: DUSK(.3), cam: CAM('pt_grp', [-6.4, 9.9, 1.0, 1.55, 0, 0], [-6.4, 9.9, 1.0, 1.7, 0, 0]),
    actors: (lt, T) => [julG8(T, { ex: 'smug', tongue: Math.sin(CLK * 3) > .7 ? 1 : 0 }), IT(GR_IT, T, { dir: -1, ex: 'deadpan', A: { autoTalk: 0 } }),
      ZE(GR_ZE, T, { dir: -1, ex: 'angry', p: T < tQ ? { b: TG(-34, 8, -1), f: [100, -4] } : BUTT(1), q: { shake: .3 } })] });
}
// ---------------- fala 79 (Itham): "Seu Ze, acho que ela so estava tentando reclamar de alguma coisa!" ----------------
S(LT(79) - .15, { p: 'pt_grp', handheld: .15, post: DUSK(.3), cam: CAM('pt_grp', [MID(GR_IT, GR_ZE)[0], MID(GR_IT, GR_ZE)[1], 1.25, 1.6, 0, 0], [MID(GR_IT, GR_ZE)[0], MID(GR_IT, GR_ZE)[1], 1.25, 1.72, 0, 0]),
  actors: (lt, T) => [julG8(T, { ex: 'smile' }), IT(GR_IT, T, { dir: -1, ex: 'smile', p: lt < 1.4 ? POSE.explain(CLK) : POSE.shrug() }), ZE(GR_ZE, T, { dir: 1, ex: 'annoyed', p: BUTT(.3), A: { autoTalk: 0 } })] });
// ---------------- fala 80 (Seu Ze): "RECLAMAR?! ELA MORDEU MINHA BUNDA!" ----------------
{
  const tE = wtt('ELA', 384.7) - .1;
  S(LT(80) - .15, { p: 'pt_grp', handheld: .3, post: DUSK(.3), cam: CAM('pt_grp', [GR_ZE[0], GR_ZE[1], 1.35, 2.1, 0, 0], [GR_ZE[0], GR_ZE[1], 1.35, 2.3, 0, 0]),
    actors: (lt, T) => [ZE(GR_ZE, T, { dir: -1, ex: T < tE ? 'shock' : 'angry', p: T < tE ? POSE.armsOut() : BUTT(1), q: { shake: .4, air: T > tE ? Math.max(0, Math.sin((T - tE) * 9)) * 16 : 0 } })] });
  PUNCH_EP.push([wtt('BUNDA!', 385.48), 'seuze', 1.35, { sh: .5 }]);
}
// ---------------- fala 81 (Gustavo): "Hahaha! Essa cidade nunca mais sera a mesma!" ----------------
{
  const tE = wtt('Essa', 386.79) - .1;
  S(LT(81) - .15, { p: 'pt_grp', handheld: .2, post: DUSK(.3), cam: CAM('pt_grp', [GR_GU[0], GR_GU[1], 1.3, 2.0, 0, 0], [GR_GU[0], GR_GU[1], 1.3, 2.1, 0, 0]),
    actors: (lt, T) => [GU(GR_GU, T, { dir: -1, ex: 'laugh', p: GUP.clap(CLK), q: riso(CLK) })] });
  S(tE, { p: 'pt_grp', handheld: .15, fout: .4, post: DUSK(.3), cam: CAM('pt_grp', [-6.2, 10.2, 1.1, 1.15, 0, 0], [-6.2, 10.2, 1.1, 1.05, 0, 0]),
    actors: (lt, T) => [julG8(T, { ex: 'happy' }), IT(GR_IT, T, { dir: 1, ex: 'smile', p: POSE.idle(), A: { autoTalk: 0 } }), ZE(GR_ZE, T, { dir: -1, ex: 'annoyed', p: BUTT(.2), A: { autoTalk: 0 } }),
      GU(GR_GU, T, { dir: -1, ex: 'wink', hold: 'leque', p: lt < .8 ? GUP.wave(CLK) : GUP.fan(CLK) })] });
}
// ===================== o final: a casa do Itham =====================
// ---------------- pausa g_casa (1,4 s): a fachada (rd_casa) ----------------
GSH.g_casa = [[0, { p: 'rd_casa', fin: .4, handheld: .15, cam: CAM('rd_casa', [103.8, 10, 1.5, 1.22, 0, -20], [103.9, 11, 1.6, 1.4, 0, -30]),
  over: (lt) => { const p = proj('rd_casa', 103.8, 9.6, 2.2); notesFX(lt, p[0], p[1], .7) } }]];
// ---------------- fala 82 (narrador): comida, cama nova e petiscos; a Julia livre; os animais respeitados ----------------
const C8_MAR = [.28, 3.56], C8_BED = [-.9, 4.2, .23];
{
  const tCa = wtt('cama', 392.72) - .2, tPe = wtt('petiscos.', 394.2) - .3, tJ = wtt('Júlia', 395.44) - .15, tO = wtt('os', 397.62) - .15;
  // comendo no pote cheio
  S(LT(82) - .2, { p: 'caf_pote', handheld: .15, cam: CAM('caf_pote', [.42, 3.6, .3, 1.35, 0, 0], [.42, 3.6, .3, 1.5, 0, 0]),
    actors: (lt, T) => [MAR('caf_pote', C8_MAR, T, { mode: 'walk', k: 0, ex: 'happy', lean: 8, headY: 24 + 3 * Math.sin(CLK * 10), mouth: .3 * Math.abs(Math.sin(CLK * 10)), tail: 12 + 10 * Math.sin(CLK * 4), turn: .4 }, { dir: 1 })],
    over: (lt) => { const p = proj('caf_pote', .55, 3.65, .2); for (let i = 0; i < 4; i++) sparkle(p[0] + Math.sin(CLK * 2 + i * 1.6) * 160, p[1] - 80 + Math.cos(CLK * 2.4 + i) * 60, 24 * (.5 + .5 * Math.sin(CLK * 7 + i)), 1) } });
  // pula na cama nova, se ajeita; a camera mostra a montanha de petiscos
  S(tCa, { p: 'caf_cama', handheld: .15, cam: (lt, u) => { const T = tCa + lt, k = eio(clamp((T - tPe) / 1.0)); return camOn('caf_cama', lerp(-.95, -1.55, k), lerp(4.15, 4.3, k), lerp(.32, .4, k), lerp(1.3, 1.45, k), 0, 0) },
    actors: (lt, T) => { const j = clamp(lt / .55), at = [lerp(-.15, C8_BED[0], j), lerp(3.75, C8_BED[1], j)], z = lerp(0, C8_BED[2], j) + Math.sin(j * Math.PI) * .32;
      return [j < 1 ? MAR('caf_cama', at, T, { mode: 'jump', ex: 'excited', turn: .4 }, { dir: -1, z, noShadow: 1 }) : MAR('caf_cama', [C8_BED[0], C8_BED[1]], T, lt < 1.3 ? { mode: 'sit', ex: 'excited', turn: .5, tail: 10 + 12 * Math.sin(CLK * 6) } : { mode: 'lie', ex: 'happy', turn: .5 }, { dir: -1, z: C8_BED[2] })] },
    occ: { boxes: [[-1.4, -.4, 3.64, 3.84, 0, .32]] },
    over: (lt, T) => { if (T > tPe) { const p = proj('caf_cama', -1.9, 4.3, .5); for (let i = 0; i < 5; i++) sparkle(p[0] + Math.sin(CLK * 1.7 + i * 1.3) * 170, p[1] + Math.cos(CLK * 2.1 + i) * 120, 26 * (.5 + .5 * Math.sin(CLK * 8 + i)), clamp((T - tPe) / .3)) } } });
  // a Julia livre no sofa do Seu Ze (cantarolando)
  S(tJ, { p: 'ze_sofa', handheld: .15, cam: CAM('ze_sofa', [199.85, 6.1, .85, 1.4, 0, 0], [199.85, 6.1, .85, 1.55, 0, 0]),
    actors: (lt, T) => [JUL('ze_sofa', Z_MAR, T, { mode: 'coil', ex: 'happy', up: .8, sway: .35 * Math.sin(CLK * 1.4), look: [.5, -.2], tongue: Math.sin(CLK * 2.6) > .85 ? 1 : 0 }, { z: Z_MZ, dir: 1, k: .62, noShadow: 1 })],
    over: (lt) => { const p = proj('ze_sofa', Z_MAR[0] + .1, Z_MAR[1], Z_MZ + .45); notesFX(lt, p[0] + 60, p[1] - 40, .8) } });
  // os outros animais respeitados: a rua em paz (moradores acenam para a onca, o elefante passa, o papagaio voa)
  S(tO, { p: 'rd_casa', handheld: .15, cam: CAM('rd_casa', [102.4, 2.6, 1.2, 1.05, 0, 0], [102.0, 2.6, 1.2, 1.12, 0, 0]),
    actors: (lt, T) => { const t = CLK, w = lt / 3.4, oat = [lerp(98.8, 101.6, w), 2.7], eat = [lerp(105.4, 103.6, w), 1.9];
      return [ONC_('rd_casa', oat, T, { mode: 'walk', k: 1, ph: lt * 1.4, ex: 'happy' }, { dir: 1 }),
        ELF('rd_casa', eat, T, { ex: 'happy', trunk: .4 + .2 * Math.sin(t * 1.6), ear: .4 + .3 * Math.sin(t * 3) }, { dir: -1, k: .85 }),
        A('mor1', [100.9, 3.6], pose(GUP.wave(t), { ex: 'happy', turn: .4 }), { T, dir: -1, autoTalk: 0, seed: 40 }), A('mor2', [103.0, 3.7], pose(POSE.idle(), { ex: 'smile', turn: .4 }), { T, dir: 1, autoTalk: 0, seed: 49 }),
        PAPA('rd_casa', [101.5 + Math.cos(t * 1.2) * 2.2, 3.2], T, { mode: 'fly', flap: 1, ex: 'happy' }, { z: 2.8 + Math.sin(t * 2.2) * .2, dir: Math.sin(t * 1.2) > 0 ? -1 : 1, noShadow: 1 })] } });
}
// ---------------- fala 83 (papagaio): "AGORA VAMOS CONQUISTAR O MUNDO!" (pousa na janela) ----------------
S(LT(83) - .2, { p: 'caf_jan', handheld: .2, post: () => duskFX(.25), cam: CAM('caf_jan', [1.8, 4.9, 1.35, 1.9, 0, 0], [1.75, 4.9, 1.35, 2.1, 0, 0]),
  actors: (lt, T) => { const f = clamp(lt / .55), at = [lerp(2.7, 1.7, eio(f)), lerp(4.4, 4.9, eio(f))], z = lerp(1.9, 1.12, eio(f)) + Math.sin(f * Math.PI) * .15, M = T > wtt('MUNDO!', 403.64) - .1;
    return [PAPA('caf_jan', at, T, f < 1 ? { mode: 'fly', flap: 1, ex: 'excited' } : { mode: 'perch', ex: 'excited', wing: M ? 1 : .4 + .3 * Math.sin(CLK * 8), point: M ? .9 : 0, hop: Math.max(0, Math.sin(CLK * 6)) * 4 }, { z, dir: -1, noShadow: f < 1 ? 1 : 0 })] } });
// ---------------- fala 84 (Maranhao): "CALMA, PAPAGAIO! ISSO FICA PARA AMANHA!" (na cama: surpreso, depois cansado) ----------------
{
  const tC = wtt('CALMA,', 404.77) - .15, tI = wtt('ISSO', 406.15) - .1, tA = wtt('AMANHÃ!', 407.19);
  S(LT(84) - .15, { p: 'caf_cama', handheld: .1, post: () => { duskFX(.3); nightFX8(.2) }, cam: CAM('caf_cama', [-.9, 4.2, .32, 1.7, 0, 0], [-.9, 4.2, .32, 1.85, 0, 0]),
    actors: (lt, T) => { const ex = T < tC ? 'sleep' : T < tI ? 'surprised' : T < tA ? 'tired' : 'sleep', hy = T > tC && T < tA ? -10 : 0;
      return [MAR('caf_cama', [C8_BED[0], C8_BED[1]], T, { mode: 'lie', ex, turn: .5, headY: hy, look: [1, -.2], tail: 4 }, { dir: -1, z: C8_BED[2] })] },
    occ: { boxes: [[-1.4, -.4, 3.64, 3.84, 0, .32]] } });
}
// ---------------- pausa g_sono (1,8 s): Zzz, a luz baixa ----------------
GSH.g_sono = [[0, { p: 'caf_cama', handheld: .1, post: (lt) => { duskFX(.3); nightFX8(.2 + .25 * clamp(lt / 1.6)) }, cam: CAM('caf_cama', [-.9, 4.2, .3, 1.85, 0, 0], [-.9, 4.2, .3, 2.05, 0, 0]),
  actors: (lt, T) => [MAR('caf_cama', [C8_BED[0], C8_BED[1]], T, { mode: 'lie', ex: 'sleep', turn: .5, tail: 2 }, { dir: -1, z: C8_BED[2] })],
  occ: { boxes: [[-1.4, -.4, 3.64, 3.84, 0, .32]] },
  over: (lt) => { const p = proj('caf_cama', C8_BED[0] - .1, C8_BED[1], .5); zzzFX(lt, p[0], p[1] - 40, 1) } }]];
// ---------------- fala 85 (narrador): a cidade em paz com os animais... pelo menos por enquanto ----------------
{
  const tP = wtt('pelo', 413.64) - .15;
  S(LT(85) - .15, { p: 'rd_casa', fin: .3, handheld: .1, post: () => { duskFX(.6); nightFX8(.4) }, cam: CAM('rd_casa', [103.8, 10, 1.6, 1.4, 0, -30], [103.2, 8, 1.6, 1.05, 0, 0]),
    over: (lt) => { for (let i = 0; i < 14; i++) sparkle(200 + hsh(i * 2.7) * 2000, 60 + hsh(i * 9.1) * 260, 10 * (.5 + .5 * Math.sin(CLK * 3 + i)), .8) } });
  // ...pelo menos por enquanto: o Maranhao abre o olho com um sorrisinho
  S(tP, { p: 'caf_cama', handheld: .1, fout: .5, post: () => { duskFX(.3); nightFX8(.4) }, cam: CAM('caf_cama', [-.85, 4.2, .4, 2.3, 0, 0], [-.85, 4.2, .4, 2.5, 0, 0]),
    actors: (lt, T) => [MAR('caf_cama', [C8_BED[0], C8_BED[1]], T, { mode: 'lie', ex: lt < .35 ? 'sleep' : 'smug', turn: .6, look: [1, -.1], tail: lt > .5 ? 10 * Math.sin(CLK * 5) : 2 }, { dir: -1, z: C8_BED[2], noBlink: 1 })],
    occ: { boxes: [[-1.4, -.4, 3.64, 3.84, 0, .32]] } });
}
// ---------------- pausa g_fim (5 s): FIM ----------------
GSH.g_fim = [[0, { p: 'caf_cama', cam: CAM('caf_cama', [-.85, 4.2, .4, 2.5, 0, 0]), post: (lt) => fimCard(lt, 5.0) }]];
