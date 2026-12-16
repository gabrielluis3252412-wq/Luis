// ===================== CENA 5: O EXERCITO DE MARANHAO (falas 30 a 35) =====================
// Beco (set_animais.py, x 300, cameras bc_*): caixote-palanque em (300.6, 10.2) com topo em z .64 e outro menor em
// (301.5, 10.6) topo z .5; bueiro em (299, 5); cacamba na esquerda (x 296.9); escada de incendio na parede direita
// (x 303.5, y 10.5..13.5, plataforma em z 3.0). No bc_rev (do fundo do beco) o +x fica a esquerda da tela.
// Prefeitura (praca de dia, pr_porta) e o hall (x 100, cameras pf_*): parede da porta em y 10 (vao x 98.5..101.5),
// mesas em (95.5, 4), (95.5, 7) e (101.5, 3), balcao ATENDIMENTO em (104.6, 6.6).
const BC_CR = [300.55, 10.15], BC_CZ = .64, BC_CR2 = [301.45, 10.55], BC_C2Z = .5, BC_BUE = [299.0, 5.0];
const BC_ELE = [298.3, 7.0], BC_ONC = [302.2, 7.6], BC_JUL = [299.75, 7.7];
const JK = .7;   // tamanho da Julia nas cenas de rua (a mesma cobra; um pouco maior para aparecer nos planos abertos)
const face = (n, a, b) => sdir(n, a, b);
// gato no caixote: 'up' discursando (o.pf / o.pb patas), olhando para quem estiver em 'to'
const marBC = (n, T, o = {}) => MAR(n, BC_CR, T, { mode: o.mode || 'up', ex: o.ex || 'proud', pf: o.pf || [20, -40], pb: o.pb || [-6, -10], fistF: o.fistF || 0, fistB: o.fistB ?? 0, tail: 14, look: o.look || [.6, -.1], lean: o.lean || 0, ...(o.q || {}) }, { z: BC_CZ, dir: o.dir ?? face(n, BC_CR, o.to || BC_ELE) });
const papBC = (n, T, o = {}) => PAPA(n, BC_CR2, T, { mode: 'perch', ex: o.ex || 'excited', flap: o.flap || 0, hop: o.hop || 0, point: o.point || 0, look: o.look || [.4, 0], tilt: o.tilt || 0 }, { z: BC_C2Z, dir: o.dir ?? face(n, BC_CR2, BC_CR) });
const eleBC = (n, T, o = {}) => ELF(n, o.at || BC_ELE, T, { ex: o.ex || 'neutral', trunk: o.trunk ?? .25, ear: o.ear ?? .3, ph: o.ph || 0, k: o.k || 0, mouth: o.mouth || 0, tilt: o.tilt || 0 }, { dir: o.dir ?? face(n, o.at || BC_ELE, BC_CR), seed: 3 });
const oncBC = (n, T, o = {}) => ONC_(n, o.at || BC_ONC, T, { mode: o.mode || 'sit', ex: o.ex || 'smug', roar: o.roar || 0, claws: o.claws || 0, ph: o.ph || 0, k: o.k || 0 }, { dir: o.dir ?? face(n, o.at || BC_ONC, BC_CR), z: o.z, rot: o.rot, noShadow: o.noShadow });
const julBC = (n, T, o = {}) => JUL(n, o.at || BC_JUL, T, { mode: o.mode || 'coil', ex: o.ex || 'smug', up: o.up ?? 1, sway: .3 * Math.sin(CLK * 1.3), tongue: Math.sin(CLK * 2.7) > .8 ? 1 : 0, ...(o.q || {}) }, { k: JK, dir: o.dir ?? face(n, o.at || BC_JUL, BC_CR) });
// o exercito inteiro reunido (com animacoes de quem escuta)
function armyBC(n, T, o = {}) {
  const t = CLK, ch = o.cheer || 0;
  return [eleBC(n, T, { ex: ch ? 'happy' : 'neutral', trunk: .25 + ch * .7, ear: .3 + ch * .6, mouth: ch * .5, tilt: Math.sin(t * .8) * 2 }),
    oncBC(n, T, { ex: ch ? 'angry' : 'smug', roar: ch, claws: ch }),
    julBC(n, T, { ex: ch ? 'excited' : 'smug', up: 1 + ch * .2 }),
    o.noCat ? null : marBC(n, T, { ex: o.mex || 'proud', pf: ch ? [16, -86] : [24, -40], fistF: ch, look: o.mlook }),
    o.noPap ? null : papBC(n, T, { flap: ch, hop: ch ? Math.abs(Math.sin(t * 9)) * 10 : 0, ex: ch ? 'excited' : 'happy' })];
}
// gato de pe na cabeca do elefante (para qualquer lado: d = dir do elefante)
function rideEle(n, e, T, o = {}) {
  const d = o.dir ?? 1, z0 = o.z ?? groundZ(n, e[0], e[1]), pe = proj(n, e[0], e[1], z0), s = pxm(n, e[0], e[1]) * 1.75 / 285, hy = Math.sin(CLK * 1.4) * 3 - (o.bounce || 0);
  const ele = ELF(n, e, T, { ex: o.eex || 'angry', trunk: o.trunk ?? .3, ear: o.ear ?? .5, ph: o.ph || 0, k: o.k || 0, run: o.run || 0, mouth: o.emouth || 0, squish: o.squish || 0 }, { dir: d, seed: 3, z: z0 });
  const mar = MAR(n, e, T, { mode: 'up', ex: o.mex || 'angry', pf: o.pf || [26, -60], fistF: 1, fistB: 1, tail: 10, look: [.6, .1] }, { sc: [pe[0] + 205 * s * d, pe[1] - 520 * s + hy * s], s, dir: d });
  const m = { ...mar, at: [e[0], e[1] - .05] }; delete m.sc; return [ele, m];
}

// ---------------- pausa g_beco (1,2 s): o gato entra no beco ----------------
GSH.g_beco = [[0, { p: 'bc_wide', handheld: .2, fin: .3, cam: CAM('bc_wide', [300.2, 5.5, 1.0, 1.35, 0, 0], [300.4, 7.5, .9, 1.6, 0, 0]),
  actors: (lt, T) => [MAR('bc_wide', [lerp(299.9, 300.3, lt / 1.2), lerp(3.6, 7.0, lt / 1.2)], T, { mode: 'walk', k: 1, ph: lt * 2, ex: 'smug', turn: .5 }, { dir: 1 })] }]];
// ---------------- fala 30 (narrador): o exercito vai chegando ----------------
{
  const tA = wtt('animais', 148.47) - .1, tD = wtt('Dessa', 150.27) - .1, tE = wtt('elefante,', 152.67), tO = wtt('uma', 153.59) - .1, tPp = wtt('um', 154.45) - .1, tC = wtt('e', 155.29) - .05, tCo = wtt('cobra', 156.23);
  // pula no caixote e chama a bicharada
  S(GAT('g_beco'), { p: 'bc_wide', handheld: .2, cam: CAM('bc_wide', [300.4, 7.5, .9, 1.6, 0, 0], [300.6, 9.6, .9, 2.05, 0, 0]),
    actors: (lt, T) => { const w = clamp(lt / .5), j = clamp((lt - .5) / .4);
      if (lt < .5) return [MAR('bc_wide', [300.3, lerp(7.0, 9.4, w)], T, { mode: 'walk', k: 1, ph: lt * 2, ex: 'smug' }, { dir: 1 })];
      if (j < 1) return [MAR('bc_wide', [lerp(300.3, BC_CR[0], j), lerp(9.4, BC_CR[1], j)], T, { mode: 'jump', ex: 'happy' }, { z: BC_CZ * j + Math.sin(j * Math.PI) * .35, dir: 1, noShadow: 1 })];
      return [marBC('bc_wide', T, { ex: 'proud', pf: [16, -86], fistF: 1, dir: -1 })] } });
  // close baixo: chama com a pata na boca (assobio)
  S(tA, { p: 'bc_low', handheld: .2, cam: (lt) => camOn('bc_low', BC_CR[0], BC_CR[1], 1.0, lerp(1.45, 1.6, eio(clamp(lt / 1.8))), 0, 0),
    actors: (lt, T) => [marBC('bc_low', T, { ex: 'smug', pf: [30, -66], pb: [-10, -20], look: [1, -.2], dir: 1 })],
    over: (lt) => { const p = proj('bc_low', BC_CR[0] + .25, BC_CR[1], 1.25); notesFX(lt, p[0], p[1], 1) } });
  // o elefante entra pela boca do beco (o chao treme a cada passo) e solta um barrito
  S(tD, { p: 'bc_rev', handheld: .25, cam: CAM('bc_rev', [299.6, 5.5, 1.4, 1.2, 0, 0], [299.4, 6.5, 1.6, 1.35, 0, 0]),
    shake: (lt) => { const ph = lt * 1.2 % 1; return lt < 2.3 ? (ph < .12 ? .35 * (1 - ph / .12) : 0) : 0 },
    actors: (lt, T) => { const w = clamp(lt / 2.3), at = [lerp(298.7, BC_ELE[0], w), lerp(-.5, BC_ELE[1], w)], tr = T > tE - .2 ? clamp((T - tE + .2) / .3) : 0;
      return [eleBC('bc_rev', T, { at, ph: lt * 1.2, k: w < 1 ? 1 : 0, ex: tr ? 'happy' : 'neutral', trunk: .2 + .75 * tr, mouth: tr * .6, ear: .3 + tr * .6 }), marBC('bc_rev', T, { ex: 'smug', pf: [24, -30], look: [.8, 0], to: at })] } });
  // a onca pula da escada de incendio
  S(tO, { p: 'bc_rev', handheld: .25, cam: CAM('bc_rev', [301.2, 8.5, 1.5, 1.35, 0, 0], [301.6, 8.0, 1.0, 1.5, 0, 0]),
    actors: (lt, T) => { const j = clamp((lt - .1) / .6), z = j < 1 ? 3.0 * (1 - j) + Math.sin(j * Math.PI) * .6 : 0, at = [lerp(303.0, BC_ONC[0], j), lerp(11.4, BC_ONC[1], j)];
      return [eleBC('bc_rev', T, { ex: 'happy' }), j < 1 ? oncBC('bc_rev', T, { at, mode: 'leap', ex: 'furious', roar: .6, claws: 1, z, rot: -15, noShadow: 1 }) : oncBC('bc_rev', T, { mode: 'crouch', ex: 'angry', roar: lt < 1.2 ? 1 : 0, claws: 1, k: .2, ph: lt }),
        marBC('bc_rev', T, { ex: 'happy', to: BC_ONC })] } });
  // o papagaio pousa no caixote ao lado do gato
  S(tPp, { p: 'bc_low', handheld: .2, cam: (lt) => camOn('bc_low', 301.0, 10.4, .95, lerp(1.4, 1.5, clamp(lt / 1)), 0, 0),
    actors: (lt, T) => { const f = clamp(lt / .6), fly = f < 1;
      return [marBC('bc_low', T, { ex: 'happy', pf: [24, -36], to: BC_CR2 }),
        fly ? PAPA('bc_low', [lerp(299.4, BC_CR2[0], f), lerp(9.3, BC_CR2[1], f)], T, { mode: 'fly', flap: 1, ex: 'excited' }, { z: lerp(2.0, BC_C2Z, f * f), dir: 1, noShadow: 1 }) : papBC('bc_low', T, { ex: 'excited', hop: Math.max(0, Math.sin((lt - .6) * 12)) * 10 * clamp(1 - (lt - .6) / .6), flap: lt < 1.0 ? 1 : 0 })] } });
  // e a Julia sai pelo bueiro (veio pelo encanamento)
  S(tC, { p: 'bc_wide', handheld: .2, cam: (lt) => camOn('bc_wide', BC_BUE[0] + .3, BC_BUE[1] + .4, .25, lerp(2.85, 2.55, eio(clamp(lt / 3))), 0, 0),
    actors: (lt, T) => { const up = clamp((T - tCo + .35) / .45), m = clamp((lt - 1.9) / 1.2); if (up <= 0) return [];
      if (m <= 0) { const a = JUL('bc_wide', BC_BUE, T, { mode: 'path', path: [[0, 30], [0, 6], [3, -40 * up], [8, -62 * up], [16, -70 * up]], ex: 'smug', look: [.5, .2], dirHead: 0, tongue: up > .9 && Math.sin(CLK * 5) > .4 ? 1 : 0 }, { k: JK, dir: 1, noShadow: 1 });
        const pr = proj('bc_wide', BC_BUE[0], BC_BUE[1], 0); a.clip = () => X.rect(-4000, -4000, 9000, 4000 + pr[1] + 2); return [a] }
      return [JUL('bc_wide', [lerp(BC_BUE[0] + .15, 299.9, m), lerp(BC_BUE[1], 6.2, m)], T, { mode: 'slither', L: 260, speed: 7, ex: 'smug', up: .7 }, { k: JK, dir: 1 })] },
    over: (lt, T) => { const pr = proj('bc_wide', BC_BUE[0], BC_BUE[1], 0); if (T > tCo - .45 && T < tCo + .1) pop(T - tCo + .45, pr[0] + 80, pr[1] - 120, 'CLANC!', { size: 52, col: '#fff', d: .5 }) } });
}
// ---------------- fala 31 (Maranhao): "Meus amigos! Chegou a hora de mostrar aos humanos que nao somos brinquedos!" ----------------
{
  const tH = wtt('hora', 160.48), tM = wtt('mostrar', 161.1) - .25, tB = wtt('brinquedos!', 163.02);
  S(LT(31) - .2, { p: 'bc_low', handheld: .15, cam: CAM('bc_low', [300.8, 10.3, 1.0, 1.55, 0, 0], [300.7, 10.25, 1.05, 1.75, 0, 0]),
    actors: (lt, T) => [marBC('bc_low', T, { ex: T < tH ? 'happy' : 'angry', pf: T < tH ? [40, -50] : [18, -88], pb: T < tH ? [-36, -46] : [-6, -10], fistF: T < tH ? 0 : 1, look: [-.2, -.1], dir: 1 }), papBC('bc_low', T, { ex: 'happy', tilt: 6 * Math.sin(CLK * 3) })] });
  PUNCH_EP.push([tH, 'maranhao', 1.25, { sh: .2 }]);
  S(tM, { p: 'bc_rev', handheld: .2, cam: CAM('bc_rev', [300.0, 8.2, 1.2, 1.22, 0, 0], [300.0, 8.2, 1.2, 1.34, 0, 0]),
    shake: (lt, T) => T > tB && T < tB + .6 ? .4 * (1 - (T - tB) / .6) : 0,
    actors: (lt, T) => armyBC('bc_rev', T, { cheer: T > tB ? 1 : 0, mex: 'angry' }) });
}
// ---------------- fala 32 (elefante): "E O QUE VAMOS FAZER PRIMEIRO?" ----------------
S(LT(32) - .15, { p: 'bc_rev', handheld: .2, cam: (lt) => camOn('bc_rev', BC_ELE[0], BC_ELE[1], 2.3, lerp(1.75, 1.95, eio(clamp(lt / 2))), -60, 0),
  actors: (lt, T) => [eleBC('bc_rev', T, { ex: 'thinking', trunk: .55 + .1 * Math.sin(CLK * 2), ear: .6, tilt: -4 }), oncBC('bc_rev', T, { ex: 'neutral' }), julBC('bc_rev', T, { ex: 'neutral' })] });
// ---------------- fala 33 (Maranhao): "Vamos invadir a prefeitura e capturar o prefeito!" ----------------
{
  const tCp = wtt('capturar', 168.69);
  S(LT(33) - .15, { p: 'bc_low', handheld: .2, cam: CAM('bc_low', [300.6, 10.2, 1.0, 1.7, 0, 0], [300.6, 10.2, 1.05, 2.05, 0, 0]),
    actors: (lt, T) => [marBC('bc_low', T, { ex: T < tCp ? 'smug' : 'angry', pf: T < tCp ? [62, -40] : [14, -90], fistF: T < tCp ? 0 : 1, pb: [-8, -12], lean: T < tCp ? 8 : 0, look: [1, -.1], dir: 1 }), papBC('bc_low', T, { ex: 'excited', tilt: -6 })] });
  PUNCH_EP.push([wtt('prefeito!', 169.65), 'maranhao', 1.3, { sh: .25 }]);
}
// ---------------- fala 34 (papagaio): "CAPTURAR O PREFEITO! CAPTURAR O PREFEITO!" ----------------
{
  const t2 = wtt('CAPTURAR', 172.17) - .15;
  S(LT(34) - .15, { p: 'bc_low', handheld: .2, cam: (lt) => camOn('bc_low', BC_CR2[0], BC_CR2[1], .78, lerp(2.0, 2.25, clamp(lt / 1.7)), 0, 0),
    actors: (lt, T) => [marBC('bc_low', T, { ex: 'smug', pf: [24, -36], to: BC_CR2 }), papBC('bc_low', T, { ex: 'excited', point: .55 + .45 * Math.sin(CLK * 7), hop: Math.abs(Math.sin(CLK * 8)) * 14, tilt: 5 * Math.sin(CLK * 5) })] });
  // na repeticao, o exercito inteiro grita junto e o gato sobe na cabeca do elefante
  S(t2, { p: 'bc_rev', handheld: .3, cam: CAM('bc_rev', [299.6, 7.6, 1.6, 1.15, 0, 0], [299.6, 7.6, 1.6, 1.28, 0, 0]),
    shake: (lt) => .15,
    actors: (lt, T) => { const j = clamp((lt - .1) / .45), d = face('bc_rev', BC_ELE, [298.3, 0]);
      if (j < 1) return [...armyBC('bc_rev', T, { cheer: 1, noCat: 1 }), MAR('bc_rev', [lerp(BC_CR[0], BC_ELE[0] + .4, j), lerp(BC_CR[1], BC_ELE[1], j)], T, { mode: 'jump', ex: 'happy' }, { z: lerp(BC_CZ, 3.3, j) + Math.sin(j * Math.PI) * .6, dir: -1, noShadow: 1 })];
      const a = armyBC('bc_rev', T, { cheer: 1, noCat: 1 }); a[0] = null; return [...a, ...rideEle('bc_rev', BC_ELE, T, { dir: d, trunk: .95, eex: 'happy', emouth: .5, ear: 1, mex: 'angry', pf: [16, -86] })] } });
}
// ---------------- pausa g_invade (3,2 s): sobem a escadaria, BUM na porta; la dentro a parede vem abaixo ----------------
STARTLE_G.push(['g_invade', 1.0, 1], ['g_invade', 1.75, .8], ['g_invade', 2.25, 1]);
GSH.g_invade = [
  [0, { p: 'pr_esc', handheld: .3, cam: CAM('pr_esc', [1.0, 12.6, 1.9, 1.12, 0, 0], [0.5, 14.2, 2.4, 1.32, 0, 0]),
    shake: (lt) => lt > .95 ? .6 * Math.exp(-(lt - .95) * 6) : 0,
    actors: (lt, T) => { const r = clamp(lt / .95), hit = clamp((lt - .95) / .12) * (1 - clamp((lt - 1.07) / .2)), e = [lerp(2.7, .45, r), lerp(8.4, 14.75, r)];
      return [...rideEle('pr_esc', e, T, { dir: -1, run: r < 1 ? 1 : 0, k: r < 1 ? 1 : 0, ph: lt * 2.2, eex: hit ? 'dizzy' : 'angry', mex: 'furious', trunk: .5, squish: hit, bounce: r < 1 ? Math.abs(Math.sin(lt * 14)) * 6 : 0 }),
        ONC_('pr_esc', [lerp(3.8, 1.9, r), lerp(8.0, 14.3, r)], T, { mode: 'walk', run: 1, k: r < 1 ? 1 : 0, ph: lt * 3, ex: 'furious', claws: 1 }, { dir: -1 }),
        PAPA('pr_esc', [lerp(-.6, -.2, r), lerp(9.0, 14.2, r)], T, { mode: 'fly', flap: 1, ex: 'angry', mouth: .5 }, { z: 3.6 + Math.sin(lt * 9) * .2, dir: 1, noShadow: 1 }),
        JUL('pr_esc', [lerp(1.6, 1.15, r), lerp(8.2, 14.4, r)], T, { mode: 'slither', L: 240, speed: 10, ex: 'angry', up: .6 }, { k: JK, dir: -1 })] },
    over: (lt) => { if (lt > .95) { const p = proj('pr_esc', 0, 15.9, 3.8); pop(lt - .95, p[0] - 160, p[1] - 60, 'BUM!', { size: 96, col: '#fff', rot: -.08, d: .6 }) } } }],
  [1.2, { p: 'pf_porta', handheld: .3, cam: CAM('pf_porta', [100.4, 7.5, 1.6, 1.05, 0, 0], [100.3, 7.8, 1.7, 1.12, 0, 0]),
    shake: (lt) => { const b = lt + 1.2; return (b > 1.75 && b < 2.1 ? .7 * (1 - (b - 1.75) / .35) : 0) },
    actors: (lt, T) => { const b = lt + 1.2, s = b > 1.75;
      return [A('func1', [100.6, 7.6], pose(s ? POSE.handsHead() : POSE.idle(), { ex: s ? 'shock' : 'worried', turn: .4, look: [0, -.4] }), { T, dir: -1, autoTalk: 0, front: true }),
        A('func2', [99.0, 8.0], pose(s ? POSE.scared() : POSE.idle(), { ex: s ? 'scared' : 'worried', turn: .4 }, { hold: 'folder' }), { T, dir: 1, autoTalk: 0, front: true }),
        A('func3', [101.8, 8.2], pose(s ? POSE.defend() : POSE.idle(), { ex: s ? 'shock' : 'neutral', turn: .3 }), { T, dir: -1, autoTalk: 0, front: true })] },
    over: (lt) => { const b = lt + 1.2; if (b > 1.75) { const p = proj('pf_porta', 100, 10, 2.4); pop(b - 1.75, p[0] + 160, p[1] - 160, 'BUM!', { size: 80, col: '#fff', rot: .08, d: .45 }) } } }],
  [2.2, { p: 'pf_porta2', handheld: .35, cam: CAM('pf_porta2', [100.2, 7.5, 1.7, 1.15, 0, 0], [100.2, 7.0, 1.6, 1.25, 0, 0]),
    shake: (lt) => .8 * Math.exp(-lt * 3.5),
    actors: (lt, T) => { const r = clamp(lt / .9), e = [lerp(100.3, 100.0, r), lerp(10.4, 8.1, r)];
      return [...rideEle('pf_porta2', e, T, { dir: -1, run: 1 - r * .6, k: 1, ph: lt * 2, eex: 'furious', mex: 'furious', trunk: .9, emouth: .6, ear: 1 }).map(a => ({ ...a, front: r > .45 })),
        A('func1', [lerp(100.6, 102.6, r), lerp(7.6, 6.8, r)], pose(walkPose(lt * 6, 1, 1), { ex: 'shock' }, { b: TG(-40, -158), f: TG(40, -158) }), { T, dir: 1, autoTalk: 0, front: true }),
        A('func3', [lerp(101.8, 103.6, r), lerp(8.2, 7.4, r)], pose(walkPose(lt * 6 + .4, 1, 1), { ex: 'scared' }, { b: TG(-40, -158), f: TG(40, -158) }), { T, dir: 1, autoTalk: 0, front: true })] },
    post: (lt) => { rocksFX(lt * 1.4, clamp(1 - lt / 1.0), { sp: 1.6, oy: -200, up: .9, g: 18 }); dustFX(lt, clamp(1 - lt / 1.0), H * .7) } }]];
// ---------------- fala 35 (narrador): o hall vira um caos; o prefeito capturado; a cidade em panico ----------------
{
  const tCp = wtt('capturar', 176.39) - .3, tDx = wtt('deixando', 177.99) - .15, HE = [101.0, 6.4];
  S(LT(35) - .15, { p: 'pf_hall', handheld: .35, cam: CAM('pf_hall', [100.2, 6.0, 1.3, 1.18, 0, 0], [100.0, 6.2, 1.3, 1.3, 0, 0]),
    actors: (lt, T) => { const t = CLK, d = face('pf_hall', HE, [104, 6]);
      return [...rideEle('pf_hall', HE, T, { dir: d, eex: 'angry', mex: 'smug', trunk: .5 + .3 * Math.sin(t * 2), pf: [16, -86] }),
        ...WALKERS('pf_hall', T, [['func1', 96.5, 5.5, 103.5, 4.6, 3.0, .1, null, 1, 'shock', { b: TG(-40, -158), f: TG(40, -158) }], ['func2', 102.5, 8.4, 97, 8.0, 2.6, .7, null, 1, 'scared', { b: TG(-40, -158), f: TG(40, -158) }], ['func3', 103.2, 3.0, 98.5, 2.2, 3.4, .4, null, 1, 'shock', { b: TG(-40, -158), f: TG(40, -158) }]]),
        ONC_('pf_hall', [102.2 + Math.sin(t * 1.6) * 1.6, 4.0 + Math.cos(t * 1.6) * .5], T, { mode: 'walk', run: 1, k: 1, ph: t * 3, ex: 'furious', roar: Math.sin(t * 4) > 0 ? .8 : .2, claws: 1 }, { dir: Math.cos(t * 1.6) > 0 ? -1 : 1 }),
        JUL('pf_hall', [95.6, 4.0], T, { mode: 'coil', ex: 'angry', up: 1, tongue: 1, sway: .4 * Math.sin(t * 2) }, { z: .77, k: JK, dir: 1, noShadow: 1 }),
        PAPA('pf_hall', [100 + Math.cos(t * 1.8) * 2.4, 5.4 + Math.sin(t * 1.8) * 1.2], T, { mode: 'fly', flap: 1, ex: 'angry', mouth: Math.sin(t * 7) > .3 ? .6 : 0 }, { z: 2.8 + Math.sin(t * 3) * .2, dir: Math.sin(t * 1.8) > 0 ? -1 : 1, noShadow: 1 })] },
    post: (lt) => papersFX(CLK, 1, 16) });
  // o elefante ergue o prefeito com a tromba (esperneando); o gato sorri la de cima
  S(tCp, { p: 'pf_hall', handheld: .3, cam: (lt) => { const p = proj('pf_hall', HE[0], HE[1], 2.6); return [p[0] + 60, p[1], lerp(1.55, 1.75, eio(clamp(lt / 1.6)))] },
    actors: (lt, T) => { const d = face('pf_hall', HE, [104, 6]), up = eio(clamp(lt / .5)), tr = .25 + .5 * up;
      const pe = proj('pf_hall', HE[0], HE[1], 0), s = pxm('pf_hall', HE[0], HE[1]) * 1.75 / 285, tip = [lerp(378, 356, tr), lerp(-150, -650, tr)];
      const prf = A('prefeito', HE, pose(walkPose(CLK * 5, 1, 1), { ex: 'scared', turn: .3, tears: 1, sweat: 1 }, { b: TG(-60, -150), f: TG(60, -160) }), { T, dir: -d, sc: [pe[0] + tip[0] * s * d, pe[1] + (tip[1] + 150) * s], s, rot: Math.sin(CLK * 9) * 8, autoTalk: 0, noSh: 1 });
      const r = rideEle('pf_hall', HE, T, { dir: d, eex: 'smug', mex: 'smug', trunk: tr, pf: [26, -40] }); prf.zw = -1e6;
      const wx = pe[0] + tip[0] * s * d, wy = pe[1] + (tip[1] + 10) * s;
      const coil = { at: HE, zw: -2e6, draw: () => { X.save(); X.lineCap = 'round'; for (const [lw, col] of [[34 * s, INK], [24 * s, ELE.skin]]) { X.strokeStyle = col; X.lineWidth = lw; X.beginPath(); X.ellipse(wx, wy, 44 * s, 15 * s, -.12 * d, Math.PI * .05, Math.PI * 1.15); X.stroke() }
        X.strokeStyle = 'rgba(20,20,24,.3)'; X.lineWidth = 3; for (let i = 0; i < 4; i++) { const a = Math.PI * (.25 + i * .22); X.beginPath(); X.moveTo(wx + Math.cos(a) * 40 * s, wy + Math.sin(a) * 10 * s); X.lineTo(wx + Math.cos(a) * 48 * s, wy + Math.sin(a) * 19 * s); X.stroke() } X.restore() } };
      return [...r, prf, coil] },
    post: (lt) => papersFX(CLK, .6, 10) });
  // a cidade em panico: moradores correndo pela avenida
  S(tDx, { p: 'rd_av', handheld: .35, cam: CAM('rd_av', [72, 4.0, 1.0, 1.15, 0, 0], [72, 4.0, 1.0, 1.25, 0, 0]),
    actors: (lt, T) => WALKERS('rd_av', T, [['mor1', 66, 6.6, 78, 6.4, 3.4, .1, null, 1, 'shock', { b: TG(-40, -158), f: TG(40, -158) }], ['mor2', 77, 3.4, 67, 3.0, 3.0, .5, null, 1, 'scared', { b: TG(-40, -158), f: TG(40, -158) }],
      ['mor3', 68, 1.8, 79, 2.2, 3.8, .3, 'panela', 1, 'shock'], ['mor5', 79, 5.4, 66, 5.0, 3.2, .8, null, 1, 'scared', { b: TG(-40, -158), f: TG(40, -158) }], ['mor6', 70, 7.4, 76, 7.2, 2.6, .6, 'vassoura', 1, 'shock'],
      ['mor7', 75, 1.2, 65, 1.4, 3.6, .2, null, 1, 'scared', { b: TG(-40, -158), f: TG(40, -158) }]]) });
}
