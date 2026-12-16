// ===================== CENA 7: A BATALHA NA PRACA (falas 44 a 66) =====================
// Praca no fim de tarde (cameras ep_* da abertura e pt_*): os animais do lado esquerdo (x -6..-3: elefante com o Maranhao
// na cabeca, onca, Julia, papagaio voando), os moradores do lado direito (x 3..9), como na abertura (cena1.js: E_*).
// No ep_hum (camera baixa olhando para +x) a tela-direita fica para +x/-y. Antes da batalha, a conversa do Itham com o
// Gustavo acontece no meio dos moradores (H_*). Gustavo: exagerado, chama o Itham de "meu xuxu"; Itham irritado (ROLL).
const H_IT = [2.9, -.7], H_GU = [2.2, .4], H_ZE = [3.6, -1.5];
const DUSK = (a = .35) => () => duskFX(a);
const hum7 = (T, o = {}) => armyHum('ep_hum', T, o);
// camera da conversa: entre o Itham e o Gustavo (k = 0 Itham, 1 Gustavo)
const DIA = (z, k = .5, dz = 1.25) => { const m = MID(H_IT, H_GU, k); return camOn('ep_hum', m[0], m[1], dz, z, 0, 0) };
const itH = (T, o = {}) => IT(o.at || H_IT, T, { dir: o.dir ?? -1, ex: o.ex || 'determined', turn: o.turn ?? .35, look: o.look, p: o.p, q: o.q, A: o.A });
const guH = (T, o = {}) => { const sp = o.spin ? spinHold(CLK, 1.4, .5) : null;
  return GU(o.at || H_GU, T, { dir: sp ? sp.dir : (o.dir ?? 1), ex: o.ex || 'love', turn: sp ? sp.turn : (o.turn ?? .35), look: o.look, p: o.p || GUP.flirt(CLK), hold: o.hold, q: { ...(o.q || {}), ...(sp ? { back: sp.back } : {}) }, A: o.A }) };
const zeH = (T, o = {}) => ZE(o.at || H_ZE, T, { dir: o.dir ?? -1, ex: o.ex || 'stern', turn: .3, hold: 'vassoura', p: o.p || { b: TG(-34, 8, -1), f: TG(30, -80, -1) }, A: { autoTalk: 0 } });
// coracoes e brilhos em volta do Gustavo (dos lados, sem cobrir o rosto)
const guHearts = (n, at, k = 1) => (lt) => { const p = proj(n, at[0], at[1], 1.5); heartsFX(CLK, p[0], p[1], k, { side: 1, n: 10, r: 200 * pxm(n, at[0], at[1]) / 210 }) };

// ---------------- fala 44 (narrador): Itham reuniu os moradores; ate o Gustavo apareceu ----------------
{
  const tA = wtt('Até', 226.18) - .2;
  S(LT(44) - .15, { p: 'ep_hum', handheld: .2, post: DUSK(), cam: CAM('ep_hum', [3.6, 0, 1.3, 1.15, 0, 0], [3.4, 0, 1.3, 1.3, 0, 0]),
    actors: (lt, T) => [itH(T, { p: lt < 2 ? GUP.wave(CLK) : POSE.fist(), A: { autoTalk: 0 } }), zeH(T), ...hum7(T, { up: lt > 2.2 ? 1 : 0 })] });
  // todos viram a cabeca: alguem vem chegando (brilhos)
  S(tA, { p: 'ep_hum', handheld: .2, post: DUSK(), cam: CAM('ep_hum', [2.4, .6, 1.3, 1.45, 0, 0], [2.0, .9, 1.3, 1.6, 0, 0]),
    actors: (lt, T) => [itH(T, { ex: 'confused', dir: -1, look: [-1, 0], A: { autoTalk: 0 } }), zeH(T, { ex: 'confused' }), ...hum7(T)],
    over: (lt) => { const p = proj('ep_hum', .9, 3.0, 1.2); for (let i = 0; i < 4; i++) sparkle(p[0] + Math.sin(CLK * 2 + i * 1.7) * 140, p[1] + Math.cos(CLK * 2.6 + i) * 90, 26 * (.6 + .4 * Math.sin(CLK * 7 + i)), 1) } });
}
// ---------------- pausa g_gus (2,4 s): a entrada do Gustavo (rodopio, leque, brilhos e coracoes) ----------------
GSH.g_gus = [[0, { p: 'ep_hum', handheld: .2, post: DUSK(), cam: (lt) => { const u = clamp(lt / 1.4), at = [lerp(.8, H_GU[0], u), lerp(3.4, H_GU[1], u)], p = proj('ep_hum', at[0], at[1], 1.1); return [p[0] + 120, p[1], lerp(1.9, 1.7, u)] },
  actors: (lt, T) => { const u = clamp(lt / 1.4), at = [lerp(.8, H_GU[0], eio(u)), lerp(3.4, H_GU[1], eio(u))], sp = spinHold(lt, .7, .45);
    return [GU(at, T, { dir: u < 1 ? sp.dir : 1, turn: u < 1 ? sp.turn : .4, ex: u < 1 ? 'smug' : 'wink', hold: 'leque', p: u < 1 ? { b: TG(-90, -60, -1), f: TG(90, -150, -1) } : GUP.fan(CLK), q: u < 1 ? { back: sp.back } : {}, A: { autoTalk: 0 } }),
      itH(T, { ex: 'deadpan', look: [-1, 0], A: { autoTalk: 0 } }), zeH(T, { ex: 'confused' })] },
  over: (lt) => { const u = clamp(lt / 1.4), at = [lerp(.8, H_GU[0], u), lerp(3.4, H_GU[1], u)], p = proj('ep_hum', at[0], at[1], 1.0);
    for (let i = 0; i < 6; i++) sparkle(p[0] + Math.sin(CLK * 3 + i * 1.1) * 170, p[1] - 120 + Math.cos(CLK * 2.2 + i * 2) * 140, 30 * (.5 + .5 * Math.sin(CLK * 8 + i)), 1);
    if (lt > 1.3) guHearts('ep_hum', H_GU, clamp((lt - 1.3) / .3))(lt) } }]];
// ---------------- falas 45 a 54: a conversa ----------------
{
  // 45 Gustavo: "Entao e verdade que os animais estao tentando dominar a cidade?!"
  S(LT(45) - .15, { p: 'ep_hum', handheld: .15, post: DUSK(), cam: CAM('ep_hum', [MID(H_IT, H_GU, .7)[0], MID(H_IT, H_GU, .7)[1], 1.25, 1.75, 0, 0], [MID(H_IT, H_GU, .7)[0], MID(H_IT, H_GU, .7)[1], 1.25, 1.9, 0, 0]),
    actors: (lt, T) => [guH(T, { ex: 'shock', p: GUP.fan(CLK), hold: 'leque' }), itH(T, { ex: 'neutral', look: [-1, 0] }), zeH(T)] });
  // 46 Itham: "E verdade! E precisamos impedir Maranhao antes que seja tarde!"
  const tI = wtt('impedir', 233.87);
  S(LT(46) - .15, { p: 'ep_hum', handheld: .15, post: DUSK(), cam: CAM('ep_hum', [H_IT[0], H_IT[1], 1.25, 1.9, -80, 0], [H_IT[0], H_IT[1], 1.25, 2.05, -80, 0]),
    actors: (lt, T) => [guH(T, { ex: 'love', p: GUP.flirt(CLK) }), itH(T, { ex: 'determined', p: T < tI ? POSE.explain(CLK) : POSE.fist() }), zeH(T)] });
  // 47 Gustavo: "Ai, voce fica tao lindo preocupado, meu xuxu! Hahaha!" (coracoes; o Itham revira os olhos no "xuxu")
  const tL = wtt('lindo', 237.97) - .2, tX = wtt('xuxu!', 239.37), tH = wtt('Hahaha!', 239.83);
  S(LT(47) - .15, { p: 'ep_hum', handheld: .15, post: DUSK(), cam: (lt) => DIA(lerp(1.8, 2.0, clamp(lt / 4)), .55),
    actors: (lt, T) => [guH(T, T > tH ? { ex: 'laugh', p: GUP.clap(CLK), q: riso(CLK) } : { ex: 'love', p: GUP.swoon(CLK) }), itH(T, T > tX - .2 ? { ex: 'annoyed', q: ROLL() } : { ex: 'neutral', look: [-1, 0] }), zeH(T, { ex: 'deadpan' })],
    over: (lt, T) => { if (T > tL && T < tH + .2) guHearts('ep_hum', H_GU, 1)(lt) } });
  // 48 Itham: "GUSTAVO! NAO COMECA! NAO E HORA PARA ISSO!"
  S(LT(48) - .15, { p: 'ep_hum', handheld: .25, post: DUSK(), cam: CAM('ep_hum', [H_IT[0], H_IT[1], 1.3, 2.1, -60, 0], [H_IT[0], H_IT[1], 1.3, 2.25, -60, 0]),
    actors: (lt, T) => [guH(T, { ex: 'shock', p: GUP.hips() }), itH(T, { ex: 'angry', p: POSE.point(), q: { shake: .25 } }), zeH(T)] });
  PUNCH_EP.push([wtt('GUSTAVO!', 240.93), 'itham', 1.3, { sh: .4 }]);
  // 49 Gustavo: "Ai, que grosseria! So estava fazendo um elogio!" (bico, mao no peito, vira o rosto)
  S(LT(49) - .15, { p: 'ep_hum', handheld: .15, post: DUSK(), cam: CAM('ep_hum', [H_GU[0], H_GU[1], 1.25, 2.0, 80, 0], [H_GU[0], H_GU[1], 1.25, 2.15, 80, 0]),
    actors: (lt, T) => [guH(T, { ex: 'pout', dir: lt < 1.6 ? -1 : 1, p: { b: TG(-34, -22, -1), f: TG(10, -120, 1), tilt: 10 }, look: lt < 1.6 ? [1, -.3] : [-1, 0] }), itH(T, { ex: 'annoyed' }), zeH(T)] });
  // 50 Itham: "E PARA DE ME CHAMAR DE MEU XUXU!"
  S(LT(50) - .15, { p: 'ep_hum', handheld: .3, post: DUSK(), cam: CAM('ep_hum', [H_IT[0], H_IT[1], 1.35, 2.3, -40, 0], [H_IT[0], H_IT[1], 1.35, 2.45, -40, 0]),
    actors: (lt, T) => [guH(T, { ex: 'smug', p: GUP.flirt(CLK) }), itH(T, { ex: 'angry', p: { b: TG(-14, -40, -1), f: TG(34, -60 + 10 * Math.sin(CLK * 14), 1) }, q: { shake: .5 } }), zeH(T)] });
  PUNCH_EP.push([wtt('XUXU!', 249.55), 'itham', 1.35, { sh: .5 }]);
  // 51 Gustavo: "Ta bom, ta bom! Nao precisa ficar tao nervosinho! Mas e claro que vou ajudar voce!"
  const tM = wtt('Mas', 254.19) - .1;
  S(LT(51) - .15, { p: 'ep_hum', handheld: .15, post: DUSK(), cam: (lt) => DIA(lerp(1.75, 1.95, clamp(lt / 5.5)), .6),
    actors: (lt, T) => [guH(T, T < tM ? { ex: 'smug', p: lt < 1.4 ? GUP.wave(CLK) : GUP.hips() } : { ex: 'wink', p: GUP.clap(CLK) }), itH(T, { ex: T < tM ? 'annoyed' : 'deadpan', q: T < tM ? {} : ROLL(.6) }), zeH(T)],
    over: (lt, T) => { if (T > tM + .4) guHearts('ep_hum', H_GU, .7)(lt) } });
  // 52 Itham: "Finalmente! Vamos logo!" (vira e da dois passos)
  S(LT(52) - .15, { p: 'ep_hum', handheld: .2, post: DUSK(), cam: CAM('ep_hum', [H_IT[0], H_IT[1], 1.25, 1.8, -40, 0], [H_IT[0] + .3, H_IT[1] - .3, 1.25, 1.8, -40, 0]),
    actors: (lt, T) => { const w = clamp((lt - .9) / 1.1), at = [lerp(H_IT[0], H_IT[0] + .55, w), lerp(H_IT[1], H_IT[1] - .55, w)];
      return [guH(T, { ex: 'happy', p: GUP.clap(CLK) }), w > 0 && w < 1 ? A('itham', at, pose(walkPose(lt * 2, 1), { ex: 'tired' }), { T, dir: 1 }) : itH(T, { at, ex: 'tired', p: lt < .9 ? POSE.handsHead() : POSE.idle() }), zeH(T)] } });
  // 53 Gustavo: "Como quiser, meu xuxu!" (piscadinha e beijinho no ar)
  const ITW = [H_IT[0] + .55, H_IT[1] - .55];
  S(LT(53) - .15, { p: 'ep_hum', handheld: .15, post: DUSK(), cam: CAM('ep_hum', [H_GU[0], H_GU[1], 1.25, 2.2, 60, 0], [H_GU[0], H_GU[1], 1.25, 2.35, 60, 0]),
    actors: (lt, T) => [guH(T, { ex: 'wink', p: GUP.wave(CLK) }), itH(T, { at: ITW, dir: 1, ex: 'deadpan', look: [1, 0] }), zeH(T)], over: guHearts('ep_hum', H_GU, 1) });
  // 54 Itham: "GUSTAVO!"
  S(LT(54) - .1, { p: 'ep_hum', handheld: .3, post: DUSK(), cam: CAM('ep_hum', [ITW[0], ITW[1], 1.35, 2.5, 0, 0], [ITW[0], ITW[1], 1.35, 2.7, 0, 0]),
    actors: (lt, T) => [itH(T, { at: ITW, dir: -1, ex: 'angry', p: { b: TG(-20, -30, -1), f: TG(30, -40, 1) }, q: { shake: .6 } })] });
  PUNCH_EP.push([wtt('GUSTAVO!', 260.37), 'itham', 1.4, { sh: .6 }]);
}
// ---------------- pausa g_carga (1,4 s): o Itham ergue o punho e os moradores partem para cima ----------------
GSH.g_carga = [[0, { p: 'ep_hum', handheld: .35, post: DUSK(.45), cam: CAM('ep_hum', [3.6, .4, 1.4, 1.3, 0, 0], [2.6, .8, 1.5, 1.15, 0, 0]),
  shake: (lt) => lt > .5 ? .25 : 0,
  actors: (lt, T) => { const r = clamp((lt - .35) / 1.05);
    return [IT(H_IT, T, { dir: -1, ex: 'angry', p: { b: TG(-20, -40, -1), f: TG(30, -200, -1) }, A: { autoTalk: 0 }, q: { mouth: .7 } }), GU(H_GU, T, { dir: -1, ex: 'determined', hold: 'leque', p: GUP.fan(CLK), A: { autoTalk: 0 } }),
      ...E_MOR.map(([ch, x, y, h], i) => { const k = clamp(r * 1.3 - i * .06), at = [x - 7 * k, y - .5 * k]; return A(ch, at, pose(k > 0 ? walkPose(CLK * 2.6 + i, 1, 1) : POSE.idle(), { ex: 'angry', hold: h }, { f: TG(30, -190, -1) }), { T, dir: -1, autoTalk: 0, seed: 40 + i * 9 }) })] } }]];
// ---------------- fala 55 (narrador): a batalha comeca ----------------
{
  const tB = wtt('batalha', 264.63) - .25, tT = wtt('todos', 266.09) - .2;
  // as duas tropas correm uma contra a outra (como na abertura)
  S(LT(55) - .15, { p: 'ep_wide', handheld: .25, post: EPIC_POST(.6), cam: CAM('ep_wide', [0, 3, 2.0, 1.25, 0, 30], [0, 3, 2.0, 1.45, 0, 30]),
    under: () => windFX(CLK, .4, -.08),
    actors: (lt, T) => { const r = clamp(lt / 3.2), dx = 3.0 * r;
      return [...eleMar('ep_wide', T, { at: [E_ELE[0] + dx * .8, E_ELE[1]], trunk: .9 }), ...armyAni('ep_wide', T, { oncAt: [E_ONC[0] + dx, E_ONC[1]] }),
        A('itham', [E_IT[0] - dx, E_IT[1]], pose(walkPose(CLK * 2.6, 1, 1), { ex: 'angry' }), { T, dir: -1, autoTalk: 0 }), A('gustavo', [E_GU[0] - dx, E_GU[1]], pose(walkPose(CLK * 2.6 + .3, 1, 1), { ex: 'determined', hold: 'leque' }), { T, dir: -1, autoTalk: 0 }),
        A('seuze', [E_ZE[0] - dx * .7, E_ZE[1]], pose(walkPose(CLK * 2.2 + .6, .8, 1), { ex: 'angry', hold: 'vassoura' }, { b: TG(-34, 8, -1) }), { T, dir: -1, autoTalk: 0 }),
        ...E_MOR.map(([ch, x, y, h], i) => A(ch, [x - dx, y], pose(walkPose(CLK * 2.6 + i * .4, 1, 1), { ex: 'angry', hold: h }, { f: TG(30, -190, -1) }), { T, dir: -1, autoTalk: 0, seed: 40 + i * 9 }))] } });
  // grua alta: a praca inteira em guerra (poeira, correria)
  S(tB, { p: 'ep_top', handheld: .2, post: EPIC_POST(.7), cam: CAM('ep_top', [-1, 1.6, 0, 2.0, 0, 0], [-1, 1.6, 0, 2.25, 0, 0]),
    actors: (lt, T) => { const t = CLK, M = E_MOR.map(([ch, x, y, h], i) => { const a = t * (1.2 + i * .1) + i * 1.3, at = [-.5 + Math.cos(a) * (1.6 + i * .3), 1.6 + Math.sin(a) * (1.2 + i * .15)], b = [-.5 + Math.cos(a + .1) * (1.6 + i * .3), 1.6 + Math.sin(a + .1) * (1.2 + i * .15)];
        return A(ch, at, pose(walkPose(t * 2.6 + i, 1, 1), { ex: 'angry', hold: h }, { f: TG(30, -190, -1) }), { T, dir: sdir('ep_top', at, b), autoTalk: 0, seed: 40 + i * 9 }) });
      return [...eleMar('ep_top', T, { at: [-3.4, 2.6], trunk: .7 + .2 * Math.sin(t * 3) }), ONC_('ep_top', [-1 + Math.cos(t * 1.7) * 2.2, 1.2 + Math.sin(t * 1.7) * 1.2], T, { mode: 'walk', run: 1, k: 1, ph: t * 3, ex: 'furious', claws: 1 }, { dir: Math.sin(t * 1.7) > 0 ? -1 : 1 }),
        JUL('ep_top', [.5 + Math.sin(t * 1.1) * 1.5, -.3], T, { mode: 'slither', L: 260, speed: 9, ex: 'angry', up: .6 }, { k: JK, dir: Math.cos(t * 1.1) > 0 ? 1 : -1 }),
        PAPA('ep_top', [Math.cos(t * 1.4) * 3, 2 + Math.sin(t * 1.4) * 1.5], T, { mode: 'fly', flap: 1, ex: 'angry' }, { z: 4.0, dir: Math.sin(t * 1.4) > 0 ? -1 : 1, noShadow: 1 }), ...M,
        A('itham', [1.6 + Math.sin(t * 1.3) * 1.2, .2], pose(walkPose(t * 2.6, 1, 1), { ex: 'angry' }), { T, dir: Math.cos(t * 1.3) > 0 ? 1 : -1, autoTalk: 0 })] },
    over: () => dustFX(CLK, .6, H * .7, '250,196,150', 14) });
  // camera baixa: o elefante com o Maranhao dando ordens, a vassourada dos moradores
  S(tT, { p: 'ep_anim', handheld: .3, post: EPIC_POST(.6), cam: CAM('ep_anim', [-4.2, 1.4, 1.6, 1.2, 0, 0], [-4.0, 1.4, 1.7, 1.34, 0, 0]),
    actors: (lt, T) => { const t = CLK;
      return [...eleMar('ep_anim', T, { trunk: .6 + .3 * Math.sin(t * 2.2), emouth: Math.sin(t * 3) > .3 ? .5 : 0, mex: 'angry', pf: [16, -86] }), ...armyAni('ep_anim', T),
        A('mor1', [-2.0 + Math.sin(t * 2) * .3, -.6], pose({ b: TG(-20, -60), f: TG(40 + 30 * Math.sin(t * 9), -120 + 60 * Math.sin(t * 9), -1) }, { ex: 'angry', hold: 'vassoura' }), { T, dir: -1, autoTalk: 0 }),
        A('mor2', [-1.4, .9], pose({ b: TG(-20, -60), f: TG(30, -160 + 30 * Math.sin(t * 7), -1) }, { ex: 'determined', hold: 'panela' }), { T, dir: -1, autoTalk: 0 })] } });
}
// ---------------- fala 56 (papagaio): "ELEFANTE, ATAQUE PELA ESQUERDA!" (voando, aponta com a asa... virado para o lado errado) ----------------
S(LT(56) - .15, { p: 'ep_ceu', handheld: .2, post: DUSK(.3), cam: dolly([1200, 675, 1.0], [1200, 675, 1.1]),
  actors: (lt, T) => [PAPA('ep_ceu', [0, 0], T, { mode: 'fly', flap: 1, ex: 'excited', point: .9 }, { sc: [1200 + Math.sin(CLK * 2) * 30, 760 + Math.sin(CLK * 3) * 25], s: 4.2, dir: 1, noShadow: 1, seed: 9 })] });
// ---------------- fala 57 (narrador): o papagaio olhava para o lado errado; o elefante corre contra os proprios aliados ----------------
{
  const tE = wtt('e', 274.78) - .1;
  // o papagaio aponta para um lado; o elefante (com o Maranhao) vira e dispara para o outro
  S(LT(57) - .15, { p: 'ep_wide', handheld: .2, post: EPIC_POST(.5), cam: CAM('ep_wide', [-2.5, 3, 2.4, 1.5, 0, 0], [-2.5, 3, 2.4, 1.65, 0, 0]),
    actors: (lt, T) => [...eleMar('ep_wide', T, { eex: 'surprised', trunk: .35, mex: 'surprised' }), ...armyAni('ep_wide', T, { roar: 0 }),
      PAPA('ep_wide', [-3.4, 2.4], T, { mode: 'fly', flap: 1, ex: 'excited', point: .9, look: [1, 0] }, { z: 3.3 + Math.sin(CLK * 3) * .15, dir: 1, noShadow: 1 })] });
  // o elefante dispara... na direcao da onca e da Julia (que arregalam os olhos)
  S(tE, { p: 'ep_anim', handheld: .35, post: EPIC_POST(.5), cam: CAM('ep_anim', [-4.6, 1.2, 1.4, 1.25, 0, 0], [-4.4, 1.0, 1.3, 1.4, 0, 0]),
    shake: (lt) => { const ph = lt * 2.2 % 1; return ph < .15 ? .3 : 0 },
    actors: (lt, T) => { const r = clamp(lt / 4.1), e = [lerp(-7.4, -5.6, r), lerp(4.2, 1.6, r)];
      const [ele, mar] = rideEle('ep_anim', e, T, { dir: sdir('ep_anim', [-7.4, 4.2], [-5.6, 1.6]), run: 1, k: 1, ph: lt * 2.2, eex: 'angry', mex: 'shock', trunk: .5, emouth: .3 });
      return [ele, mar, ONC_('ep_anim', E_ONC, T, { mode: 'crouch', ex: 'shock', look: [-1, -.2] }, { dir: -1 }), JUL('ep_anim', E_JUL, T, { mode: 'coil', ex: 'shock', up: 1.2 }, { dir: -1, k: 1.0 })] } });
}
// ---------------- pausa g_crash (1,8 s): CATAPLOFT! a onca e a Julia tontas; o Maranhao com a pata na testa ----------------
STARTLE_G.push(['g_crash', .25, 1]);
GSH.g_crash = [[0, { p: 'ep_anim', handheld: .3, post: EPIC_POST(.5), cam: CAM('ep_anim', [-4.4, 1.0, 1.0, 1.45, 0, 0], [-4.4, 1.0, 1.1, 1.6, 0, 0]),
  shake: (lt) => lt > .2 ? .9 * Math.exp(-(lt - .2) * 4) : 0,
  actors: (lt, T) => { const hit = lt > .2, e = [-5.2, 1.2];
    const [ele, mar] = rideEle('ep_anim', e, T, { dir: -1, eex: hit ? 'dizzy' : 'angry', mex: hit ? 'tired' : 'shock', trunk: .15, squish: hit ? .5 * Math.exp(-(lt - .2) * 3) : 0, pf: hit ? [18, -62] : [26, -60] });
    return [ele, mar, ONC_('ep_anim', [E_ONC[0] - .3, E_ONC[1] - .4], T, hit ? { mode: 'sit', ex: 'dizzy', look: [0, -.3] } : { mode: 'crouch', ex: 'shock' }, { dir: -1, rot: hit ? 8 * Math.sin(CLK * 3) : 0 }),
      JUL('ep_anim', [E_JUL[0] + .2, E_JUL[1] - .2], T, { mode: 'coil', ex: hit ? 'dizzy' : 'shock', up: hit ? .5 : 1.2, sway: hit ? Math.sin(CLK * 4) : 0 }, { dir: -1, k: 1.0 })] },
  over: (lt) => { if (lt > .2 && lt < .95) { const p = proj('ep_anim', -4.4, 1.0, 1.8); pop(lt - .2, p[0] + 420, p[1] - 60, 'CATAPLOFT!', { size: 96, col: '#fff', rot: -.06, d: .75 }) }
    if (lt > .5) { const a = proj('ep_anim', E_ONC[0] - .3, E_ONC[1] - .4, 1.1), b = proj('ep_anim', E_JUL[0] + .2, E_JUL[1] - .2, .8); dizzyFX(CLK, a[0], a[1], 70, 1); dizzyFX(CLK + 1, b[0], b[1], 50, 1) } },
  }]];
GSH.g_crash[0][1].post = (lt) => { EPIC_POST(.5)(lt); if (lt > .2) dustFX(CLK, clamp(1.2 - (lt - .2)), H * .8, '250,210,170', 14) };
// ---------------- fala 58 (Itham): "QUE CONFUSAO E ESSA?!" ----------------
const BT_IT = [2.6, -.9], BT_GU = [2.25, .65], BT_ZE = [3.9, -1.9], G_IT2 = [2.2, -.2], G_GU2 = [2.1, 1.3];
S(LT(58) - .15, { p: 'ep_hum', handheld: .25, post: DUSK(.45), cam: CAM('ep_hum', [BT_IT[0], BT_IT[1], 1.3, 1.75, 0, 0], [BT_IT[0], BT_IT[1], 1.3, 1.9, 0, 0]),
  actors: (lt, T) => [IT(BT_IT, T, { dir: -1, ex: 'confused', p: POSE.shrug() }), GU(BT_GU, T, { dir: -1, ex: 'shock', hold: 'leque', p: GUP.fan(CLK) }), ZE(BT_ZE, T, { dir: -1, ex: 'confused', hold: 'vassoura', p: { b: TG(-34, 8, -1), f: TG(30, -80, -1) }, A: { autoTalk: 0 } })] });
// ---------------- fala 59 (Gustavo): "ITHAM! CUIDADO COM A ONCA! Ai, meu xuxu, nao posso deixar acontecer nada com voce!" ----------------
{
  const tC = wtt('CUIDADO', 281.72) - .15, tA = wtt('Ai,', 283.06) - .15;
  S(LT(59) - .15, { p: 'ep_hum', handheld: .3, post: DUSK(.45), cam: CAM('ep_hum', [BT_GU[0], BT_GU[1], 1.35, 2.0, 60, 0], [BT_GU[0], BT_GU[1], 1.35, 2.1, 60, 0]),
    actors: (lt, T) => [IT(BT_IT, T, { dir: -1, ex: 'confused' }), GU(BT_GU, T, { dir: 1, ex: 'shock', p: POSE.point(), hold: 'leque' })] });
  // a onca salta (o mesmo salto da abertura)
  S(tC, { p: 'ep_anim', handheld: .3, post: EPIC_POST(.6), cam: CAM('ep_anim', [-3.0, .6, 1.2, 1.3, 0, 0], [-2.4, .4, 1.6, 1.15, 0, 0]),
    actors: (lt, T) => { const j = clamp((lt - .45) / .8), at = [lerp(E_ONC[0], -1.2, j), lerp(E_ONC[1], .2, j)], z = Math.sin(j * Math.PI) * 1.6;
      return [ONC_('ep_anim', at, T, j <= 0 ? { mode: 'crouch', ex: 'furious', roar: .6, claws: 1, k: .2, ph: lt * 3 } : { mode: 'leap', ex: 'furious', roar: 1, claws: 1 }, { dir: 1, z, rot: j > 0 ? -12 : 0, noShadow: j > 0 })] } });
  // o Gustavo agarra o Itham e puxa para o lado; a onca passa direto e cai de cara no chao
  S(tA, { p: 'ep_hum', handheld: .25, post: DUSK(.45), cam: CAM('ep_hum', [G_IT2[0], G_IT2[1] - .3, 1.2, 1.55, 0, 0], [G_IT2[0], G_IT2[1] - .3, 1.2, 1.7, 0, 0]),
    actors: (lt, T) => { const g = eio(clamp(lt / .35)), it = [lerp(BT_IT[0], G_IT2[0], g), lerp(BT_IT[1], G_IT2[1], g)], gu = [it[0] - .05, it[1] + .62];
      const o = clamp((lt - .1) / .5), oz = Math.sin(o * Math.PI) * 1.1, oat = [lerp(BT_IT[0] - 1.6, BT_IT[0] + .9, o), lerp(BT_IT[1] + .1, BT_IT[1] - .4, o)];
      return [IT(it, T, { dir: 1, ex: 'annoyed', p: { b: TG(-20, -30, -1), f: TG(20, -40, 1) }, q: ROLL(.6), A: { autoTalk: 0 } }),
        { ...GU(gu, T, { dir: 1, ex: 'love', p: { b: TG(70, -110, 1), f: TG(95, -120, 1) } }), zw: -1 },
        o < 1 ? ONC_('ep_hum', oat, T, { mode: 'leap', ex: 'furious', roar: 1, claws: 1 }, { dir: 1, z: oz, rot: -10, noShadow: 1 }) : ONC_('ep_hum', oat, T, { mode: 'crouch', ex: 'dizzy' }, { dir: 1, rot: 14 })] },
    over: (lt) => { guHearts('ep_hum', [G_IT2[0] + .4, G_IT2[1] + .2], .8)(lt); if (lt > .6 && lt < 1.2) { const p = proj('ep_hum', BT_IT[0] + .9, BT_IT[1] - .4, .4); pop(lt - .6, p[0], p[1] - 60, 'PLOFT!', { size: 60, col: '#fff', d: .6 }) } } });
}
// ---------------- fala 60 (Itham): "EU ESTOU VENDO! E CUIDA DA SUA PARTE!" (se solta do abraco) ----------------

S(LT(60) - .15, { p: 'ep_hum', handheld: .25, post: DUSK(.45), cam: CAM('ep_hum', [MID(G_IT2, G_GU2)[0], MID(G_IT2, G_GU2)[1], 1.3, 1.9, 0, 0], [MID(G_IT2, G_GU2)[0], MID(G_IT2, G_GU2)[1], 1.3, 2.05, 0, 0]),
  actors: (lt, T) => [IT(G_IT2, T, { dir: 1, ex: 'angry', p: lt < 1.2 ? POSE.stop() : POSE.point() }), GU(G_GU2, T, { dir: 1, ex: 'pout', p: GUP.hips(), hold: 'leque' })] });
// ---------------- fala 61 (Gustavo): "Nossa! Voce fica tao lindo dando ordens!" ----------------
S(LT(61) - .15, { p: 'ep_hum', handheld: .2, post: DUSK(.45), cam: CAM('ep_hum', [G_GU2[0], G_GU2[1], 1.3, 2.2, 0, 0], [G_GU2[0], G_GU2[1], 1.3, 2.35, 0, 0]),
  actors: (lt, T) => [IT(G_IT2, T, { dir: -1, ex: 'annoyed', p: POSE.idle() }), GU(G_GU2, T, { dir: 1, ex: 'love', p: GUP.swoon(CLK) })], over: guHearts('ep_hum', G_GU2, 1) });
// ---------------- fala 62 (Itham): "GUSTAVO! EU JURO QUE DEPOIS DESSA BATALHA EU VOU TE CALAR!" ----------------
S(LT(62) - .15, { p: 'ep_hum', handheld: .3, post: DUSK(.45), cam: CAM('ep_hum', [G_IT2[0], G_IT2[1], 1.35, 2.2, -40, 0], [G_IT2[0], G_IT2[1], 1.35, 2.45, -40, 0]),
  actors: (lt, T) => [IT(G_IT2, T, { dir: -1, ex: 'angry', p: lt < 1.0 ? POSE.handsHead() : { b: TG(-14, -40, -1), f: TG(34, -60 + 10 * Math.sin(CLK * 14), 1) }, q: lt < 1.0 ? ROLL() : { shake: .4 } }), GU(G_GU2, T, { dir: 1, ex: 'smug', p: GUP.flirt(CLK) })] });
PUNCH_EP.push([wtt('CALAR!', 297.42), 'itham', 1.35, { sh: .5 }]);
// ---------------- fala 63 (Gustavo): "Hahaha! Esta vendo? Ele fica ate mais animado quando fala comigo!" (para os moradores) ----------------
S(LT(63) - .15, { p: 'ep_hum', handheld: .2, post: DUSK(.45), cam: CAM('ep_hum', [2.45, -.2, 1.3, 1.55, 0, 0], [2.45, -.2, 1.3, 1.65, 0, 0]),
  actors: (lt, T) => [IT(G_IT2, T, { dir: 1, ex: 'tired', p: POSE.handsFace(), A: { autoTalk: 0 } }), GU(G_GU2, T, lt < 1.0 ? { dir: 1, ex: 'laugh', p: GUP.clap(CLK), q: riso(CLK) } : { dir: 1, ex: 'smug', p: GUP.fan(CLK), hold: 'leque', look: [1, 0] }),
    A('mor2', [2.7, -1.4], pose(POSE.idle(), { ex: 'deadpan', hold: 'panela' }), { T, dir: -1, autoTalk: 0 }), A('mor1', [3.3, -.9], pose(POSE.idle(), { ex: 'confused' }), { T, dir: -1, autoTalk: 0 })] });
// ---------------- fala 64 (narrador): o Seu Ze encontra a cobra que mordeu a bunda dele ----------------
{
  const tC = wtt('cobra', 305.65) - .3, ZC = [-3.1, -.9], JC = [-4.5, -.5];
  S(LT(64) - .15, { p: 'ep_anim', handheld: .2, post: EPIC_POST(.5), cam: CAM('ep_anim', [-3.4, -.6, .8, 1.35, 0, 0], [-3.8, -.6, .7, 1.5, 0, 0]),
    actors: (lt, T) => { const w = clamp(lt / 2.0), at = [lerp(-1.8, ZC[0], w), lerp(-1.2, ZC[1], w)];
      return [w < 1 ? A('seuze', at, pose(walkPose(lt * 1.2, .5), { ex: 'suspicious', hold: 'vassoura' }, { b: TG(-34, 8, -1), lean: 8 }), { T, dir: 1, autoTalk: 0 }) : ZE(ZC, T, { dir: 1, ex: T > tC ? 'angry' : 'suspicious', hold: 'vassoura', p: { b: TG(-34, 8, -1), f: TG(30, -80, -1), lean: 6 }, A: { autoTalk: 0 } }),
        JUL('ep_anim', JC, T, { mode: 'coil', ex: T > tC + .3 ? 'shock' : 'smug', up: 1, sway: .2 * Math.sin(CLK) }, { dir: sdir('ep_anim', JC, ZC), k: 1.0 })] } });
  // 65 Seu Ze: "OLHA ELA AI! FOI ESSA COBRA QUE ME MORDEU!"
  S(LT(65) - .15, { p: 'ep_anim', handheld: .3, post: EPIC_POST(.5), cam: CAM('ep_anim', [MID(ZC, JC)[0], MID(ZC, JC)[1], .8, 1.9, 0, 0], [MID(ZC, JC)[0], MID(ZC, JC)[1], .8, 2.05, 0, 0]),
    actors: (lt, T) => [ZE(ZC, T, { dir: 1, ex: 'angry', hold: 'vassoura', p: lt < 1.2 ? POSE.point() : { b: TG(-20, -40, -1), f: TG(30, -200 + 20 * Math.sin(CLK * 12), -1) }, q: { shake: .3 } }),
      JUL('ep_anim', JC, T, { mode: 'coil', ex: 'shock', up: 1.2 }, { dir: sdir('ep_anim', JC, ZC), k: 1.0 })] });
  PUNCH_EP.push([wtt('MORDEU!', 310.32), 'seuze', 1.3, { sh: .4 }]);
  // pausa g_zecorre (1,6 s): o Seu Ze corre atras dela com a vassoura (em volta)
  GSH.g_zecorre = [[0, { p: 'ep_anim', handheld: .35, post: EPIC_POST(.5), cam: CAM('ep_anim', [-3.8, -.4, .7, 1.4, 0, 0], [-3.8, -.4, .7, 1.5, 0, 0]),
    actors: (lt, T) => { const a = lt * 3.4, c = [-3.8, -.4], jat = [c[0] + Math.cos(a) * 1.2, c[1] + Math.sin(a) * .6], zat = [c[0] + Math.cos(a - .9) * 1.2, c[1] + Math.sin(a - .9) * .6], jn = [c[0] + Math.cos(a + .1) * 1.2, c[1] + Math.sin(a + .1) * .6], zn = [c[0] + Math.cos(a - .8) * 1.2, c[1] + Math.sin(a - .8) * .6];
      return [JUL('ep_anim', jat, T, { mode: 'slither', L: 240, speed: 12, ex: 'shock', up: .8 }, { dir: sdir('ep_anim', jat, jn), k: 1.0 }),
        A('seuze', zat, pose(walkPose(lt * 3, 1, 1), { ex: 'angry', hold: 'vassoura' }, { f: TG(30, -200 + 40 * Math.sin(lt * 14), -1) }), { T, dir: sdir('ep_anim', zat, zn), autoTalk: 0 })] } }]];
}
