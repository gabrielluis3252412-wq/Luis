// ===================== PAUSAS SEM NARRACAO (o episodio respira) =====================
// Cada pausa: lista de [inicio local, plano]. Nos planos, lt = tempo local do sub-plano e T = instante do audio
// congelado (estado da historia: mascara, mochila...). Movimento continuo usa CLK (relogio do episodio).
const GSH = {};
const G = (id, ...subs) => { GSH[id] = subs };
const P_ = (kind, o) => (lt, T) => particles(kind, CLK, o);   // particulas no relogio continuo
const wipe = (lt, d, a = .45) => fill('#000', clamp(1 - lt / a));
const sideBars = () => { X.save(); const g = X.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(.12, 'rgba(0,0,0,0)'); g.addColorStop(.88, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore() };

// ---------------------------------------------------------------- abertura (10 s): cold open
// Gancho em cortes rapidos com momentos reais do episodio (flash-forward, sem mudar a historia): a horda sai do predio,
// Ethan corre, a criatura atravessa a janela, o esconderijo atras do carro, Arthur se transformando, Ethan recuando,
// e o aviso no celular. Corte seco para o preto; a narracao comeca. ref = instante da narracao de cada plano.
const OPEN_CUTS = [0, 1.4, 2.5, 3.55, 5.05, 6.05, 6.9, 8.65];
const cutFlash = (a = .55) => lt => fill('#fff', a * clamp(1 - lt / .09));   // 1-2 quadros de clarao no corte
G('g_open',
  [0, { ref: 236.15, zoom: 1.1, push: .14, fin: .14, shake: lt => .25 }],               // a horda sai do predio
  [1.4, { ref: 239.25, zoom: 1.6, push: .12, pan: 30, shake: lt => .35, screen: cutFlash(.35) }],        // Ethan corre
  [2.5, { ref: 103.31, zoom: 1.04, push: -.06, flash: .2, shake: lt => Math.max(0, .8 - lt) }],          // a janela explode
  [3.55, { ref: 207.45, zoom: 1.12, push: .1, handheld: .5 }],                                             // escondido: o infectado passa
  [5.05, { ref: 142.35, zoom: 1.0, push: .2, shake: lt => .15 + lt * .3, screen: cutFlash(.3) }],         // Arthur se transformando
  [6.05, { ref: 144.25, zoom: 1.08, push: .16, shake: lt => .2 }],                                         // Ethan recua
  [6.9, { ref: 305.45, rate: .5, zoom: 1.0, push: .1, handheld: .4 }],                                     // o aviso no celular
  [8.65, { p: null, screen: (lt) => fill('#000', 1) }]);                                                   // preto: so o som

// ---------------------------------------------------------------- titulo respira (3 s)
G('g_title', [0, { p: 'sky_smoke', cam: dolly([1200, 640, 1.15], [1200, 610, 1.2]), handheld: .3,
  over: (lt) => particles('embers', CLK, { n: 60, area: [0, 200, 2400, 1150] }),
  screen: (lt) => { fill('#000', .35); titleCard(5, 'EPISÓDIO 1', null); titleCard(3, null, 'O DIA EM QUE O MUNDO ACABOU', { size: 112 });
    fill('#000', clamp((lt - 2.4) / .6)) } }]);

// ---------------------------------------------------------------- data na tela; a casa ao entardecer (5 s)
G('g_dusk',
  [0, { p: null, screen: (lt) => { fill('#000', 1); const a = clamp((lt - .3) / .5) * clamp((2.3 - lt) / .4);
    text('QUINTA-FEIRA, 9 DE OUTUBRO', W / 2, H / 2 - 20, { size: 46, font: 'Inter', w: 800, ls: 14, col: '#e8dccb', a });
    text('17:58', W / 2, H / 2 + 50, { size: 34, font: 'Inter', w: 700, ls: 10, col: '#b7a990', a }) } }],
  [2.4, { p: 'st_ethan', fin: .5, cam: dolly(() => camOn('st_ethan', -4.3, -13.6, 2.0, 1.15), () => camOn('st_ethan', -4.3, -13.6, 2.0, 1.32), e => e),
    over: P_('leaves', { n: 14 }), fout: .3 }]);

// ---------------------------------------------------------------- sentado na cama, escuta; vai ate a janela (5 s)
G('g_wake',
  [0, { p: 'etb_bed', cam: dolly([1200, 610, 1.14], [1230, 600, 1.2]),
    actors: (lt, T) => { const hip = [-.6, 1.62, .5], lk = Math.sin(lt * 1.3);
      const p = pose(POSE.idle(), { ex: 'worried', turn: .25 + .35 * lk, lb: [3, 0], lf: [-3, 0], b: [-20, -10], f: [20, 10], look: [lk, -.2], tilt: 6 * Math.sin(lt * .9) });
      return [pivotA('etb_bed', 'ethan', hip, p, T, 0, 120, { raw: 1 })] },
    occ: () => occlude('etb_bed', [[-1.46, .12, .62], [.26, .12, .62], [.26, 1.5, .62], [-1.46, 1.5, .62]]) }],
  [2.4, { p: 'etb_win', cam: dolly([1180, 650, 1.15], [1300, 640, 1.3]),
    actors: (lt, T) => { const w = walkTo([.7, .7], [1.85, .45], lt, 0, 1.6);
      return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried' }) : pose(POSE.reach(), { ex: 'worried', turn: .7, f: [lerp(40, 110, clamp((lt - 1.6) / .5)), 40], look: [1, 0] }), { T, dir: 1, raw: 1 })] } }]);

// ---------------------------------------------------------------- rua parada (5 s)
G('g_silent',
  [0, { p: 'st_wide', cam: dolly([1100, 680, 1.12], [1300, 680, 1.12], e => e), over: (lt) => { particles('leaves', CLK, { n: 30, area: [0, 300, 2400, 900] }); particles('dust', CLK, { n: 40 }) }, screen: sideBars }],
  [2.7, { p: 'st_low', cam: dolly([1250, 700, 1.15], [1200, 690, 1.25]), over: P_('leaves', { n: 24, seed: 2 }), fout: .4 }]);

// ---------------------------------------------------------------- casa escura (3 s)
G('g_power', [0, { p: 'ete', cam: dolly(() => camOn('ete', .45, 1.5, 1.25, 1.75), () => camOn('ete', .2, 1.6, 1.2, 1.45)),
  actors: (lt, T) => { const w = walkTo([.45, 1.5], [-.15, 1.75], lt, 1.0, 2.4);
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'confused' }) : pose(lt < 1 ? POSE.idle() : POSE.reach(), { ex: lt < 1 ? 'sad' : 'worried', turn: sw(lt, 1, .55, -.3), headY: lt < 1 ? 6 : 0, look: [sw(lt, 1, 1, -1, .1), -.3] }), { T, dir: w.moving || lt > 2.4 ? -1 : 1, raw: 1 })] } }]);

// ---------------------------------------------------------------- atravessa ate o Arthur; hesita na porta (6 s)
G('g_walk',
  [0, { p: 'st_lawn', cam: (lt) => { const w = walkTo([3.2, -10.8], [7.6, -10.8], lt, 0, 3.0); return camOn('st_lawn', w.p[0], w.p[1], 1.0, 1.45) },
    actors: (lt, T) => { const a = [3.2, -10.8], b = [7.6, -10.8], w = walkTo(a, b, lt, 0, 3.0); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'worried' }), { T, dir: sdir('st_lawn', a, b), raw: 1 })] },
    over: P_('leaves', { n: 12 }) }],
  [3.0, { p: 'st_porch', cam: dolly([760, 720, 1.2], [790, 700, 1.3]), under: () => doorSwing('st_porch', DOOR_A, 0, '#120d0a', false), occ: porchOcc,
    actors: (lt, T) => { const a = [9.5, -12.55], w = walkTo(a, ETP, lt, 0, 1.6);
      // chega, respira fundo e levanta a mao para bater, mas hesita (a mao fica parada perto da porta)
      const p = w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried' }) : pose(POSE.idle(), { ex: 'worried', turn: -.6, look: [-1, lt > 2.6 ? .1 : 0],
        b: lt > 2.1 ? T_(-56, -86) : [-12, -6], squash: lt > 1.7 && lt < 2.1 ? .4 * Math.sin((lt - 1.7) / .4 * Math.PI) : 0, tilt: lt > 2.6 ? -4 : 0 });
      return [A('ethan', w.p, p, { T, z: .6, dir: w.moving ? sdir('st_porch', a, ETP) : 1, raw: 1 })] } }]);

// ---------------------------------------------------------------- porta entreaberta (3 s)
// o Arthur espia pela fresta, olha para os lados da rua, ve que e o Ethan e so entao abre a porta; o Ethan recua meio passo
G('g_door', [0, { p: 'st_porch', cam: dolly([700, 640, 1.6], [690, 630, 1.9], e => e), under: (lt, T) => porchDoor(gDoorAng(lt)), occ: porchOcc,
  actors: (lt, T) => { const op = clamp((lt - 1.15) / 1.3);
    return porchActors(49.0, { ang: gDoorAng(lt), aP: pose(POSE.idle(), { ex: op > .2 ? 'worried' : 'scared', turn: lt < .5 ? .25 : lt < 1.0 ? -.3 : .25,
        look: [lt < .5 ? 1 : lt < 1.0 ? -1 : 1, 0], lean: -4 * (1 - op) }),
      eP: pose(POSE.idle(), { ex: op > .3 ? 'confused' : 'worried', turn: -.65, look: [-1, -.1], lean: -5 * eio(op), lb: [-6 * eio(op), 0], lf: [8 * eio(op), 0], tilt: -3 * op }) }) } }]);

// ---------------------------------------------------------------- Arthur tranca a porta (5 s)
G('g_inside', [0, { p: 'arl_wide', fin: .4, cam: dolly([1450, 650, 1.25], [1250, 650, 1.18]),
  actors: (lt, T) => { const aw = walkTo([3.0, .7], AR_A, lt, 1.6, 4.3), ew = walkPath([[2.5, .2], [-.55, .12], AR_E], lt, .3, 4.0);   // contorna a mesa de centro pela frente
    return [A('arthur', aw.p, aw.moving ? pose(walkPose(aw.ph * 1.2, aw.k, .2), { ex: 'worried' }) : pose(lt < 1.6 ? POSE.reach() : POSE.idle(), { ex: 'worried', turn: sw(lt, 1.6, .7, -.4), f: lt < 1.6 ? [100, 20 + 15 * Math.sin(lt * 9)] : [12, 6] }), { T, dir: aw.moving ? -1 : (lt < 1.6 ? 1 : 1) }),
      A('ethan', ew.p, ew.moving ? pose(walkPose(ew.ph, ew.k), { ex: 'worried', look: [Math.sin(lt * 2), 0] }) : pose(POSE.idle(), { ex: 'worried', turn: .4 }), { T, dir: -1, raw: 1 })] },
  over: (lt) => { const q = proj('arl_wide', .3, .7, .95); glowAt(q[0], q[1] - 30, 300, 'rgba(255,170,80,A)', .18 + .03 * Math.sin(CLK * 9)) } }]);

// ---------------------------------------------------------------- tenta ligar: sem sinal (5 s)
G('g_call', [0, { p: 'arl_two', pf: () => 'blur(8px) brightness(.7)', cam: [1200, 675, 1.06], handheld: .25,
  screen: (lt) => { phoneUI(CLK, 3, { y: 560, photo: {}, time: '6:42' });
    const a = clamp((lt - .4) / .3); X.save(); X.globalAlpha = a; X.fillStyle = 'rgba(8,12,24,.88)'; X.beginPath(); X.roundRect(W / 2 - 230, 690, 460, 150, 26); X.fill(); X.restore();
    const fail = lt > 3.2; text(fail ? 'A CHAMADA FALHOU' : 'LIGANDO PARA EMILY' + '.'.repeat(1 + Math.floor(lt * 2) % 3), W / 2, 745, { size: 34, font: 'Inter', w: 800, ls: 4, col: fail ? '#ff5a4e' : '#ffffff', a });
    text(fail ? 'SEM SINAL' : '♥ Emily', W / 2, 800, { size: 28, font: 'Inter', w: 700, ls: 6, col: '#a9b4c8', a }) } }]);

// ---------------------------------------------------------------- silencio; sombra na janela; a porta (6 s)
G('g_listen',
  [0, { p: 'arl_wide', cam: dolly([1250, 630, 1.3], [1250, 620, 1.45], e => e),
    actors: (lt, T) => { const w = walkTo([1.6, 3.8], [-3.0, 3.8], lt, .6, 3.2);
      return [behindGlass('arl_wide', WIN_A, 'zombie', w.p, pose(zwalk(w.ph)), T, { dir: -1, alpha: .7, blur: 2.5 }),
        ...livingDuo(T, { aP: pose(POSE.idle(), { ex: 'scared', turn: .1, look: [-1, 0], lean: -3 }), eP: pose(POSE.scared(), { ex: 'scared', turn: .5, look: [1, 0] }) })] } }],
  [3.4, { p: 'arl_door', cam: dolly([1150, 680, 1.15], [1200, 700, 1.3], e => e), handheld: .35,
    over: (lt) => { const q = proj('arl_door', 3.42, .38, 1.0), r = pxm('arl_door', 3.42, .38) * .045; knob(q[0], q[1], r, 0, 1) }, screen: () => fill('#000', .1) }]);

// ---------------------------------------------------------------- prendem a respiracao (4 s)
G('g_quiet', [0, { p: 'arl_two', cam: dolly([1000, 630, 1.4], [1000, 620, 1.75], e => e), handheld: .7,
  actors: (lt, T) => livingDuo(T, { aP: pose(POSE.shh(), { ex: 'whisper', turn: .5, look: [1, 0] }), eP: pose(POSE.handsFace(), { ex: 'scared', turn: .5, look: [1, 0] }) }),
  screen: (lt) => heartbeat(CLK, .7) }]);

// ---------------------------------------------------------------- corredor: Arthur desliza ate o chao (4 s)
G('g_hall', [0, { p: 'arh_wide', cam: dolly([1150, 680, 1.1], [1150, 700, 1.15]),
  actors: (lt, T) => { const k = eio(clamp(lt / 2.0)), w = walkTo([-1.2, .8], ETK, lt, 0, 1.2);
    return [A('arthur', ARH, mixPose(pose(POSE.idle(), { ex: 'pain', turn: .3, lean: 10 }), pose(POSE.sitWall(), { ex: 'pain', turn: .3, sweat: 1, tilt: -8 }), k), { T, dir: 1 }),
      A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'scared' }) : pose(lt < 2.4 ? POSE.panting() : POSE.kneel(), { ex: 'worried', turn: -.4 }), { T, dir: -1, raw: 1, br: 4 })] } }]);

// ---------------------------------------------------------------- enxuga as lagrimas (4 s)
G('g_tears', [0, { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -.95, 1.2, .85, 1.2, 0), camOn('arh_cu', -.95, 1.2, .85, 1.3, 0), eio(u)),
  actors: (lt, T) => [A('arthur', [-1.3, 1.0], pose(POSE.sitWall(), { ex: 'smile', turn: .4, tilt: -6, f: [40, 60] }), { T, dir: 1 }),
    A('ethan', [-.6, 1.45], pose(POSE.kneel(), lt > .6 && lt < 2.6 ? { over: 'f', f: { to: [14 + 6 * Math.sin(CLK * 8), -124] } } : { f: [40, 40] }, { ex: 'cry', tears: 1 - clamp((lt - 2.6) / 1), turn: -.5, headY: 4 }), { T, dir: -1, raw: 1 })] }]);

// ---------------------------------------------------------------- olha a mascara; sai do quarto (5 s)
G('g_search', [0, { p: 'arb_wide', cam: dolly(() => camOn('arb_wide', ARB_E[0], ARB_E[1], 1.0, 1.5), () => camOn('arb_wide', .55, .1, 1.0, 1.25)),
  actors: (lt, T) => { const w = walkTo(ARB_E, [.75, -.05], lt, 2.6, 4.6, .6);
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, .6), { ex: 'determined', hold: 'mask', holdB: 'bag' }) : pose(POSE.read(), { ex: 'worried', turn: .2, hold: 'mask', holdB: 'bag', look: [0, .8], headY: 6 }), { T, dir: w.moving ? 1 : -1, raw: 1 })] } }]);

// ---------------------------------------------------------------- sai correndo da casa do Arthur (6 s)
G('g_out',
  [0, { p: 'st_porch', cam: dolly([880, 700, 1.12], [960, 715, 1.14]), shake: lt => lt < .3 ? .6 : 0, under: () => doorSwing('st_porch', DOOR_A, 84, '#120d0a', false), occ: porchOcc,
    actors: (lt, T) => [vaultOut(lt, T)] }],
  [3.0, { p: 'st_mid', cam: dolly(() => camOn('st_mid', ...EM, 1.0, 1.15), () => camOn('st_mid', ...EM, 1.0, 1.3)), under: (lt) => { if (lt > 1.75) groundBag('st_mid', EMB) },
    actors: (lt, T) => { const w = walkTo([-3.4, 1.6], EM, lt, 0, 1.2, 1), drop = lt > 1.75;   // larga a mochila, ofegante
      return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, 1), { ex: 'scared', holdB: 'bag' }) : pose(lt < 2.2 ? POSE.panting() : POSE.idle(), { ex: 'scared', turn: sw(lt, 2.2, .3, -.6), look: [sw(lt, 2.2, 0, -1, .1), 0], holdB: drop ? null : 'bag' }), { T, dir: w.moving ? -1 : 1, raw: 1, br: 4 })] },
    over: P_('leaves', { n: 10 }) }]);

// salto da grade da varanda do Arthur: alturas e posicoes batem com o cenario 3D (piso .6 m, corrimao 1.4 m em x = 7.92)
const VA = [9.45, -14.3], VB = [8.3, -13.6], VL = [7.2, -12.85], VC = [3.0, -12.2];
function vaultOut(lt, T) {
  const props = { hold: 'mask', holdB: 'bag' };
  if (lt < .85) {   // sai pela porta e corre pelo piso da varanda ate a grade
    const w = walkTo(VA, VB, lt, .12, .85, 1);
    return A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, 1), { ex: 'scared', ...props }) : pose(POSE.scared(), { ex: 'scared', ...props }), { T, z: .6, gz: .6, dir: 1, raw: 1 }) }
  if (lt < 1.45) {  // impulso, voo por cima do corrimao, queda
    const v = (lt - .85) / .6, p = [lerp(VB[0], VL[0], eio(v)), lerp(VB[1], VL[1], eio(v))], z = lerp(.6, 0, v) + 4 * 1.25 * v * (1 - v);
    const tuck = clamp(Math.sin(Math.PI * clamp((v - .05) / .85)) * 1.15), crouchP = POSE.crouch();
    const air = { b: [-60, -40], f: [95, 30], lb: [lerp(-8, -55, tuck), lerp(0, 120, tuck)], lf: [lerp(10, 80, tuck), lerp(0, -118, tuck)], lean: 18 * tuck };
    const q = v < .1 ? mixPose(pose(POSE.panting(), { ex: 'scared', ...props }), pose(crouchP, { ex: 'scared', ...props }), v / .1) : pose(air, { ex: 'scared', ...props });
    return A('ethan', p, q, { T, z, gz: p[0] > 7.82 ? .6 : 0, dir: 1, raw: 1, front: p[0] < 7.92 }) }
  if (lt < 1.75) {  // aterrissa agachado
    const k = 1 - clamp((lt - 1.45) / .3);
    return A('ethan', VL, mixPose(pose(POSE.panting(), { ex: 'scared', ...props }), pose(POSE.crouch(), { ex: 'scared', ...props }), k), { T, dir: 1, raw: 1, front: 1 }) }
  const w = walkTo(VL, VC, lt, 1.75, 3.1, 1);   // dispara pela grama, passando pela camera
  return A('ethan', w.p, pose(walkPose(w.ph, w.k, 1), { ex: 'scared', ...props }), { T, dir: sdir('st_porch', VL, VC), raw: 1, front: 1 }) }

// ---------------------------------------------------------------- a foto da familia (4 s)
G('g_photo', [0, { p: null, screen: (lt) => familyCard(172.5, 3, { zoom: lerp(1.5, 1.04, eio(lt / 3.4)), cx: lerp(.2, .5, eio(lt / 3.4)) }) }]);

// ---------------------------------------------------------------- a caminhada ate a cidade (9 s)
G('g_road',
  [0, { p: 'st_leave', cam: dolly([1200, 680, 1.35], [1200, 690, 1.1], e => e),
    actors: (lt, T) => { const w = walkTo([6.2, -2.0], [2.6, -1.7], lt, 0, 3.0); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { back: 1, turn: 0 }), { T })] },
    over: P_('leaves', { n: 18 }) }],
  [3.0, { p: 'st_low', fin: .3, cam: dolly([1100, 690, 1.15], [1250, 680, 1.2], e => e),
    actors: (lt, T) => { const a = [12.6, -1.0], b = [15.4, -1.0], w = walkTo(a, b, lt, 0, 3.0); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'determined' }), { T, dir: sdir('st_low', a, b) })] },
    over: P_('leaves', { n: 14, seed: 3 }) }],
  [6.0, { p: 'cty_wide', fin: .4, cam: dolly([1150, 700, 1.04], [1200, 680, 1.1], e => e),
        over: (lt) => { particles('smoke', CLK, { n: 12, area: [0, 200, 2400, 600], a: .3, size: 200 }); particles('dust', CLK, { n: 50, col: '200,215,255' }) } }]);

// ---------------------------------------------------------------- cidade vazia; o predio (6 s)
G('g_city',
  [0, { p: 'cty_track', cam: (lt) => { const w = walkPath(CT_OUT, lt, 0, 2.8); const c = camOn('cty_track', w.p[0], w.p[1], 1.2, 1.3); return [c[0], c[1] - 40, 1.3] },
    actors: (lt, T) => { const w = walkPath(CT_OUT, lt, 0, 2.8); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'worried', look: [Math.sin(lt * 1.4), -.6] }), { T, dir: sdir('cty_track', w.a, w.b) })] },
    over: P_('dust', { n: 40, col: '200,215,255' }) }],
  [2.8, { p: 'apt_wide', cam: dolly([1350, 660, 1.06], [1300, 700, 1.1], e => e),
    actors: (lt, T) => { const a = [7.6, -.4], b = [5.2, -1.6], w = walkTo(a, b, lt, .8, 3.2); return lt < .8 ? [] : [A('ethan', w.p, pose(walkPose(w.ph, w.k), { ex: 'neutral' }), { T, dir: sdir('apt_wide', a, b) })] },
    over: P_('dust', { n: 30, col: '200,215,255' }) }]);

// ---------------------------------------------------------------- segura a respiracao; o infectado fareja (6 s)
G('g_hide',
  [0, { p: 'apt_car', cam: dolly(() => camOn('apt_car', -.6, -4.7, 1.3, 1.85), () => camOn('apt_car', -.6, -4.7, 1.3, 2.1), e => e),
    actors: (lt, T) => [behindCar(T, pose(POSE.idle(), { ex: 'scared', turn: .3, sweat: 1, lean: 20, over: 'f', f: { to: [8, -106] } })),
      A('zombie', [-4.6, -2.4], pose(POSE.zombie(CLK * .8), { tilt: 18 * Math.sin(CLK * 1.3) }), { T, dir: -1, front: 1, blur: 1 })],
    screen: () => heartbeat(CLK, .6) }],
  [3.0, { p: 'apt_car', cam: dolly([1150, 700, 1.25], [1180, 700, 1.32]),
    actors: (lt, T) => { const w = walkPath([[-4.6, -2.4], [-3.6, -1.92], [-2.6, -1.8]], lt, 0, 2.0);   // contorna a traseira do carro
      return [behindCar(T, pose(POSE.idle(), { ex: 'scared', turn: .3, sweat: 1, lean: 24, over: 'f', f: { to: [8, -106] } })),
        A('zombie', w.p, w.moving ? pose(zwalk(w.ph * .8)) : pose(POSE.zombie(CLK), { tilt: 22 * Math.sin(CLK * 2), turn: .6 * Math.sin(CLK * 1.1) }), { T, dir: -1, front: 1, blur: 1 })] } }]);

// ---------------------------------------------------------------- remexe a mochila (4 s)
G('g_creep',
  [0, { p: 'apt_wide', cam: dolly(() => camOn('apt_wide', ...BP_E, .8, 2.1), () => camOn('apt_wide', ...BP_E, .8, 2.3)),
    actors: (lt, T) => [A('ethan', BP_E, pose(POSE.crouch(), { ex: 'worried', turn: .4, f: { to: [62 + 10 * Math.sin(CLK * 6), -14] }, b: { to: [40, -20 + 8 * Math.sin(CLK * 5)] }, look: [sw(lt, 1.6, .3, -1, .1), .8] }), { T, dir: 1 })] }],
  [2.4, { p: 'apt_bp', cam: dolly([1200, 700, 1.25], [1220, 710, 1.4], e => e), handheld: .3,
    over: (lt) => { const a = clamp((lt - .5) / .4); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(1260, 760, 260, 'rgba(150,190,255,A)', .35 * a * (.85 + .15 * Math.sin(CLK * 20))); X.restore() } }]);

// ---------------------------------------------------------------- ofegante, olha para tras (5 s)
G('g_rest', [0, { p: 'st_quiet', cam: dolly(() => camOn('st_quiet', ...EQ, .9, 1.25), () => camOn('st_quiet', ...EQ, .9, 1.55)),
  actors: (lt, T) => { const lb = Math.floor(lt / 1.4) % 2;
    return [A('ethan', EQ, pose(POSE.panting(), { ex: 'scared', sweat: 1, turn: lb ? -.7 : .3, look: [lb ? -1 : 0, 0], bob: 3 * Math.sin(CLK * 9) }), { T, dir: 1, br: 5 })] },
  screen: () => heartbeat(CLK, .5) }]);

// ---------------------------------------------------------------- noite: rumo a casa da mae (6 s)
G('g_night',
  [0, { p: 'st_quiet', cam: dolly([1200, 680, 1.12], [1180, 680, 1.06], e => e),
    actors: (lt, T) => { const w = walkTo([11, -1.2], [5.5, -1.0], lt, 0, 3.0); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'determined', back: 1, turn: 0 }), { T })] },
    over: (lt) => { particles('embers', CLK, { n: 16 }); const f = hsh(Math.floor(CLK * 9)) > .7 ? .5 : 1; void f } }],
  [3.0, { p: 'st_mom', fin: .4, cam: dolly([1150, 660, 1.06], [1200, 660, 1.1], e => e),
    actors: (lt, T) => { const a = [-11.2, 5.6], b = [-12.0, 7.5], w = walkTo(a, b, lt, .9, 3.0); if (lt < .9) return []; return [A('ethan', w.p, pose(walkPose(w.ph, w.k, .3), { ex: 'worried', back: 1, turn: 0 }), { T })] },
    over: P_('leaves', { n: 8 }) }]);

// ---------------------------------------------------------------- desaba; a mesa com o bilhete (6 s)
G('g_gone',
  [0, { p: 'mml_wide', cam: dolly([1200, 690, 1.3], [1200, 700, 1.45], e => e),
    actors: (lt, T) => { const k = eio(clamp((lt - .4) / 1.2));
      return [A('ethan', MML_E, mixPose(pose(POSE.idle(), { ex: 'sad', turn: .1, headY: 10 }), pose(POSE.kneel(), POSE.handsFace(), { lb: POSE.kneel().lb, lf: POSE.kneel().lf, ex: 'cry', tears: 1, shake: .25 }), k), { T })] } }],
  [3.4, { p: 'mmc_wide', fin: .3, cam: dolly([1250, 700, 1.3], [1100, 700, 1.3], e => e), under: (lt, T) => tablePaper('mmc_wide', 264) }]);

// ---------------------------------------------------------------- abraca o bilhete (5 s)
G('g_love',
  [0, { p: 'mmc_table', pf: () => 'blur(9px) brightness(.6)', cam: [1200, 675, 1.06], handheld: .3,
    screen: (lt) => noteUI(278.2, 20, { lines: NOTE.map(([s]) => ({ s })), s: lerp(1.12, 1.16, lt / 2.4), dy: -40 }) }],
  [2.4, { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', -.1, .75, 1.2, 1.6), () => camOn('mmc_wide', -.1, .75, 1.2, 1.75), e => e),
    actors: (lt, T) => [A('ethan', [-.1, .75], pose(POSE.chest(), { ex: 'relief', blink: lt > .6 ? 1 : 0, tears: .9, turn: .3, hold: 'note', headY: 6 }), { T, dir: -1, br: 1, noBlink: 1 })] }]);

// ---------------------------------------------------------------- estrondo distante (3 s)
G('g_window', [0, { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', -.1, .75, 1.2, 1.7), () => camOn('mmc_wide', -.1, .75, 1.2, 1.55)), shake: lt => lt > .8 && lt < 1.3 ? .25 : 0,
  actors: (lt, T) => [A('ethan', [-.1, .75], pose(POSE.idle(), { ex: lt > .9 ? 'scared' : 'worried', turn: sw(lt, 1.0, .3, -.6), hold: 'note', look: [sw(lt, 1.0, 0, 1, .1), -.4] }), { T, dir: -1 })] }]);

// ---------------------------------------------------------------- silhueta na janela; explosoes ao longe (5 s)
G('g_smoke',
  [0, { p: 'mmc_win', cam: dolly([1200, 640, 1.1], [1200, 630, 1.2], e => e),
    actors: (lt, T) => [A('ethan', WIN_E, pose(POSE.idle(), { back: 1, turn: 0 }), { T })] }],
  [2.4, { p: 'sky_wide', cam: dolly([1300, 560, 1.3], [1320, 540, 1.38], e => e), handheld: .3,
    over: (lt) => { explosion(700, 760, lt - .6, .6); particles('smoke', CLK, { n: 14, area: [700, 0, 1000, 900], a: .25, size: 220, drift: 200 }); particles('embers', CLK, { n: 30, area: [800, 200, 800, 900] }) },
    screen: (lt) => fill('#ffb070', lt > .6 && lt < .75 ? .08 : 0) }]);

// ---------------------------------------------------------------- holofotes sobre a cidade (5 s)
G('g_city2', [0, { p: 'sky_wide', cam: dolly([1380, 520, 1.6], [1380, 470, 2.1], e => e), handheld: .25,
  over: (lt) => { X.save(); X.globalCompositeOperation = 'lighter';
    for (const [x0, ph, sp] of [[1250, 0, .5], [1520, 2, .37]]) { const a = Math.sin(CLK * sp + ph) * .5, L = 1300, x1 = x0 + Math.sin(a) * L, y1 = 620 - Math.cos(a) * L;
      const g = X.createLinearGradient(x0, 620, x1, y1); g.addColorStop(0, 'rgba(220,235,255,.28)'); g.addColorStop(1, 'rgba(220,235,255,0)'); X.fillStyle = g;
      X.beginPath(); X.moveTo(x0 - 6, 620); X.lineTo(x1 - 90, y1); X.lineTo(x1 + 90, y1); X.lineTo(x0 + 6, 620); X.fill() }
    const q = [1380, 430]; glowAt(q[0], q[1], 260, 'rgba(255,90,40,A)', .13 + .1 * Math.max(0, Math.sin(CLK * 4)));
    if (Math.sin(CLK * 6) > .6) glowAt(1180 + lt * 40, 300, 10, 'rgba(255,60,40,A)', .9);   // luz de helicoptero
    X.restore(); particles('embers', CLK, { n: 30 }) },
  }]);

// ---------------------------------------------------------------- o observador se afasta (5 s)
G('g_watch', [0, { p: 'st_mom', cam: dolly(() => camOn('st_mom', ...WAT, 1.55, 3.6), () => camOn('st_mom', ...WAT, 1.4, 2.2), e => e),
  actors: (lt, T) => { const w = walkTo(WAT, [WAT[0] - 1.4, WAT[1] + 2.4], lt, 1.6, 4.4);
    return [A('watcher', w.p, w.moving ? pose(walkPose(w.ph, w.k), { turn: .7, glowE: .5, back: 0 }) : pose(POSE.idle(), { turn: .05, glowE: 1 + .6 * Math.sin(CLK * 9) }), { T, dir: -1, fog: ['#141826', .25 + .5 * clamp((lt - 2.4) / 2), ], alpha: 1 - clamp((lt - 3.8) / .9) })] },
  fout: .5 }]);

// ---------------------------------------------------------------- continua... (4 s)
G('g_end', [0, { p: null, screen: (lt) => { fill('#000', 1); text('CONTINUA...', W / 2, H / 2 + 160, { size: 34, font: 'Inter', w: 800, ls: 12, col: '#b8b0a6', a: clamp(1 - (lt - 1.8) / 1.2) }) } }]);
