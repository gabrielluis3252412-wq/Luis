// ===================== ROTEIRO, PARTE 3: blocos 72-122 (cidade, celular, horda, casa da mae, bilhete, final) =====================
const MSG1 = 'Se alguém encontrar esta mensagem, não vá para o centro da cidade. Estão levando os sobreviventes para lá.';
const MSG2 = 'SE VOCÊ ESTÁ LENDO ISTO, NÃO CONFIE NOS SOBREVIVENTES.';
// ------------------------------------------------------------ 72-73  a cidade como um pesadelo
S(BT(72), { p: 'cty_wide', cam: dolly([1200, 680, 1.1], [1230, 660, 1.25]),
  actors: (lt, T) => { const w = walkTo([-27, -2.2], [-24.5, -2.0], lt, 0, 2.85); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'worried', back: 1, turn: 0 }), { T })] },
  over: (lt, T) => { particles('smoke', T, { n: 12, area: [0, 200, 2400, 600], a: .3, size: 200 }); particles('dust', T, { n: 50, col: '200,215,255' }) } });
// rua da cidade: caminha dentro do enquadramento do cenario e para antes da caminhonete (antes saia da imagem e atravessava o carro)
const CT_A = [18.6, -3], CT_B = [12.6, -3], CT_OUT = [CT_B, [12.1, -2.0], [11.75, -.55], [10.6, -.35]];   // depois contorna a frente da caminhonete
const BP_E = [3.1, -5.75];   // agachado ao lado da mochila na calcada (antes ficava em cima de uma pedrinha)
S(BT(73), { p: 'cty_track', cam: (lt, u) => { const w = walkTo(CT_A, CT_B, lt, 0, 3.9); const c = camOn('cty_track', w.p[0], w.p[1], 1.2, 1.35); return [c[0], c[1] - 60 + 40 * Math.sin(lt), 1.35] },
  actors: (lt, T) => { const a = CT_A, b = CT_B, w = walkTo(a, b, lt, 0, 3.9); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'worried', look: [0, -1] }), { T, dir: sdir('cty_track', a, b) })] },
  over: (lt, T) => particles('dust', T, { n: 40, col: '200,215,255' }) });
// ------------------------------------------------------------ 74-77  predio de apartamentos, mochilas
S(BT(74), { p: 'apt_wide', cam: dolly([1300, 680, 1.15], [1150, 680, 1.25]),
  actors: (lt, T) => { const a = [5.2, -1.6], b = [3.2, -3.2], w = walkTo(a, b, lt, 0, 1.85); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'neutral' }), { T, dir: sdir('apt_wide', a, b) })] } });
S(BT(75), { p: 'apt_bp', cam: dolly([1200, 700, 1.08], [1250, 720, 1.3]), handheld: .3, over: (lt, T) => particles('dust', T, { n: 30 }) });
S(BT(76), { p: 'apt_wide', cam: dolly([1100, 700, 1.3], [1000, 720, 1.45]),
  actors: (lt, T) => { const a = [3.2, -3.2], b = [1.6, -5.4], w = walkTo(a, b, lt, 0, 1.6); return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k)) : pose(POSE.crouch(), { ex: 'neutral', turn: .4 }), { T, dir: sdir('apt_wide', a, b) })] } });
S(BT(77), { p: 'apt_wide', cam: dolly(() => camOn('apt_wide', 1.6, -5.4, .7, 2.0), () => camOn('apt_wide', 1.6, -5.4, .7, 2.4)), shake: (lt, T) => T > 199.8 ? .15 * Math.max(0, Math.sin(T * 9)) : 0,
  actors: (lt, T) => [A('ethan', [1.6, -5.4], pose(POSE.crouch(), { ex: T > 199.5 ? 'scared' : 'neutral', turn: sw(T, 199.6, .3, -.6), look: [sw(T, 199.6, 0, -1, .1), 0] }), { T, dir: 1, k: 1 })], under: () => {} });
// ------------------------------------------------------------ 78-81  esconderijo atras do carro
S(BT(78), { p: 'apt_wide', cam: dolly([1100, 680, 1.2], [1000, 680, 1.25]),
  actors: (lt, T) => { const zw = walkTo([-7, -.6], [-5.6, -.9], T, 200.7, 202.95), ew = walkTo([1.6, -5.4], [2.7, -4.4], T, 202.6, 203.4, 1);
    return [A('zombie', zw.p, pose(zwalk(zw.ph)), { T, dir: 1, fog: ['#7d879e', .25] }),
      A('ethan', ew.p, ew.moving ? pose(walkPose(ew.ph, ew.k, 1), { ex: 'scared' }) : pose(T > 203.4 ? POSE.crouch() : POSE.crouch(), { ex: 'scared', turn: -.6 }), { T, dir: -1 })] } });
function behindCar(T, p, o = {}) {   // Ethan atras do carro: so a cabeca aparece pelas janelas
  const a = A('ethan', [-.6, -4.7], p, { T, dir: 1, ...o }); a.front = 1; a.alpha = .9; a.blur = 1;
  a.clip = () => { const y = proj('apt_car', -.6, -3.2, 1.12)[1]; X.rect(-500, -500, 3400, y + 500) }; return a;
}
S(203.0, { p: 'apt_car', cam: dolly(() => camOn('apt_car', -.6, -4.7, 1.1, 1.2), () => camOn('apt_car', -.6, -4.7, 1.2, 1.3)),
  actors: (lt, T) => [behindCar(T, pose(POSE.idle(), { ex: 'scared', turn: .3, sweat: 1, lean: 18, b: { to: [-30, -40] }, f: { to: [40, -40] } }))] });
S(BT(79), { p: 'apt_car', cam: dolly(() => camOn('apt_car', -.6, -4.7, 1.25, 1.6), () => camOn('apt_car', -.6, -4.7, 1.3, 1.85)),
  actors: (lt, T) => [behindCar(T, pose(POSE.idle(), { ex: 'whisper', turn: .3, sweat: 1, lean: 18 }), { talk: [204.8, 206.3], lipk: .5 }),
    A('zombie', [-4.6, -2.4], pose(POSE.zombie(CLK * .8)), { T, dir: -1, front: 1, blur: 1 })] });
S(BT(80), { p: 'apt_car', cam: dolly([1200, 700, 1.25], [1250, 700, 1.3]),
  actors: (lt, T) => { const w = walkTo([-2.6, -1.8], [2.5, -1.25], lt, 0, 2.81);   // continua de onde parou na pausa (farejando) e passa rente ao carro, sem atravessa-lo
    return [behindCar(T, pose(POSE.idle(), { ex: 'scared', turn: .3, sweat: 1, lean: 22, over: 'f', f: { to: [8, -106] } })),
      A('zombie', w.p, pose(zwalk(w.ph * .8)), { T, dir: sdir('apt_car', [-2.6, -1.8], [2.5, -1.25]), front: 1, blur: 1.5 })] } });
S(BT(81), { p: 'apt_wide', cam: dolly([1100, 680, 1.25], [1150, 700, 1.3]),
  actors: (lt, T) => { const zw = walkTo([4, .5], [7.5, 1.0], lt, 0, 1.8), ew = walkTo([-.6, -4.7], BP_E, T, 211.3, 213.4);
    const out = [A('ethan', ew.p, ew.moving ? pose(walkPose(ew.ph, ew.k), { ex: 'worried' }) : pose(T > 213.4 ? POSE.crouch() : POSE.crouch(), { ex: 'worried', turn: .5 }), { T, dir: ew.moving ? 1 : 1 })];
    if (lt < 1.8) out.push(A('zombie', zw.p, pose(zwalk(zw.ph)), { T, dir: 1, alpha: 1 - clamp((lt - 1.2) / .6), fog: ['#7d879e', .4] }));
    return out } });
// ------------------------------------------------------------ 82-86  o celular na mochila
S(BT(82), { p: 'apt_bp', pf: () => 'blur(7px) brightness(.75)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => phoneUI(T, lt, { y: 560 + 40 * (1 - eout(lt / .6)), on: T > 216.3, time: '19:48', clock: '19:48', date: 'Sem SIM  ·  4 notificações', batt: '6%' }) });
S(BT(83), { p: 'apt_bp', pf: () => 'blur(8px) brightness(.7)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => phoneUI(T, lt + 1, { s: lerp(1.3, 1.4, lt / 3.1), y: 640, time: '19:48', clock: '19:48', batt: '6%', msgs: [{ t0: 1 + .1, from: 'MENSAGEM · HÁ 3 DIAS', txt: MSG1, type: (224 - BT(83)) * 1, h: 300 }] }) });
S(BT(84), { p: 'apt_bp', pf: () => 'blur(9px) brightness(.65)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => { const L = T - BT(83) + 1; phoneUI(T, L, { s: lerp(1.5, 1.6, lt / 3.6), y: 720, time: '19:48', clock: '19:48', batt: '6%', msgs: [{ t0: 1.1, from: 'MENSAGEM · HÁ 3 DIAS', txt: MSG1, type: (224 - BT(83)), h: 300, red: T > 221 }] }) } });
S(BT(85), { p: 'apt_wide', cam: dolly(() => camOn('apt_wide', ...BP_E, .9, 2.0), () => camOn('apt_wide', ...BP_E, .9, 2.4)),
  actors: (lt, T) => [A('ethan', BP_E, pose(POSE.crouch(), { ex: T > 225.6 ? 'confused' : 'shock', turn: -.2, hold: 'phoneOn', f: { to: [30, -70] } }), { T, dir: 1, glow: ['rgba(140,180,255,.9)', .4, 30] })] });
S(BT(86), { p: 'apt_bp', pf: () => 'blur(8px) brightness(.6)', cam: [1200, 675, 1.06], shake: (lt, T) => T > 228.9 ? .3 : 0,
  screen: (lt, T) => phoneUI(T, lt, { s: 1.15, y: 600, ring: [228.9 - BT(86)], vib: [228.9 - BT(86), 9], caller: 'DESCONHECIDO', time: '19:49' }) });
// 87  o som ecoa pela rua
S(BT(87), { p: 'apt_wide', cam: dolly([1200, 680, 1.4], [1200, 675, 1.08], eout),
  actors: (lt, T) => [A('ethan', BP_E, pose(POSE.crouch(), { ex: 'scared', turn: .2, hold: 'phoneOn', look: [Math.sin(T * 3), 0] }), { T, dir: 1 })],
  over: (lt, T) => { const q = proj('apt_wide', ...BP_E, .8); for (let i = 0; i < 4; i++) { const ph = ((lt + i * .5) % 2) / 2; X.strokeStyle = `rgba(255,255,255,${.5 * (1 - ph)})`; X.lineWidth = 6; X.beginPath(); X.ellipse(q[0], q[1], 60 + ph * 1400, (60 + ph * 1400) * .3, 0, 0, 7); X.stroke() } } });
// 88  movimento dentro do predio: olhos no escuro
S(BT(88), { p: 'apt_wide', cam: dolly(() => camOn('apt_wide', .2, -8.4, 1.4, 1.8), () => camOn('apt_wide', .2, -8.4, 1.5, 2.6), eout), handheld: .4,
  over: (lt, T) => { const E = [[-.2, -8.6, 1.62, 232.4], [.55, -8.7, 1.58, 232.8], [.2, -9.0, 1.66, 233.4], [-.4, -9.2, 1.5, 233.9], [.8, -9.3, 1.55, 234.3]];
    X.save(); X.globalCompositeOperation = 'lighter';
    for (const [x, y, z, t] of E) { const a = clamp((T - t) / .3) * (1 - blinkAt(T, x * 9 + 4)); if (a <= 0) continue; const q = proj('apt_wide', x, y, z), d = pxm('apt_wide', x, y) * .07;
      for (const s of [-1, 1]) glowAt(q[0] + s * d, q[1], d * 1.6, 'rgba(255,210,70,A)', a) }
    X.restore() },
  screen: (lt, T) => fill('#000', .15) });
// 89  a horda sai
// dentro do predio (atras da fachada) so aparece pelo vao da porta, escurecido pelo saguao
const DOORWAY = [[.05, -7.93, .4], [-.87, -7.93, .4], [-.87, -7.93, 2.6], [.05, -7.93, 2.6]];
function hordeA(a) { const y = a.at[1]; if (y < -7.9) { a.clip = () => DOORWAY.forEach((v, i) => { const q = proj('apt_horde', ...v); i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1]) });
    a.fog = ['#060606', .85 * clamp((-7.9 - y) / .9)] } return a }
S(BT(89), { p: 'apt_horde', cam: dolly([1200, 640, 1.15], [1200, 660, 1.3]), shake: () => .15,
  actors: (lt, T) => { const Z = [['zombie', -.45, -8.5, [.6, -5.0], 0], ['zombie2', -.25, -8.9, [1.9, -5.6], .3], ['zombie3', -.65, -9.2, [-.6, -6.2], .6], ['zombie', -.35, -9.5, [2.9, -6.6], 1.0], ['zombie2', -.55, -9.8, [1.0, -7.2], 1.5]];
    // saem em fila pelo vao aberto da porta (entre a folha de vidro aberta e a folha fechada) e descem os degraus
    return Z.map(([c, x, y, b, d], i) => { const w = walkPath([[x, y], [x, -7.85], b], lt, d, 3.9 + d); return hordeA(A(c, w.p, pose(zwalk(w.ph * 1.4 + i), { turn: .2 }), { T, dir: 1, seed: i * 13 + 3 })) }) } });
// 90  correu sem parar
S(BT(90), { p: 'cty_run', cam: dolly([1200, 680, 1.15], [1200, 680, 1.25]), shake: () => .2,
  actors: (lt, T) => { const w = walkTo([2, .2], [11, -.2], lt, 0, 1.7, 1);
    return [A('ethan', w.p, pose(walkPose(w.ph, 1, 1), { ex: 'scared' }), { T, dir: 1 }), ...[0, 1, 2].map(i => { const z = walkTo([-6 - i * 1.5, i - 1], [-2 - i * 1.5, i - 1], lt, 0, 1.7, 1); return A(['zombie', 'zombie2', 'zombie3'][i], z.p, pose(zwalk(z.ph * 1.6)), { T, dir: 1, seed: i * 5, fog: ['#7d879e', .3] }) })] } });
S(240.7, { p: 'st_quiet', cam: dolly([1200, 690, 1.25], [1200, 680, 1.2]),
  actors: (lt, T) => { const w = walkTo([6, -1.4], [15.5, -1.6], lt, 0, 1.4, 1); return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, 1), { ex: 'scared' }) : pose(POSE.panting(), { ex: 'scared' }), { T, dir: 1, br: 4 })] } });
// 91-93  rua tranquila: respira, pensa, decide
const EQ = [15.5, -1.6];
S(BT(91), { p: 'st_quiet', cam: dolly(() => camOn('st_quiet', ...EQ, .9, 1.6), () => camOn('st_quiet', ...EQ, .9, 1.9)),
  actors: (lt, T) => [A('ethan', EQ, pose(POSE.panting(), { ex: 'pain', sweat: 1, bob: 4 * Math.sin(T * 9) }), { T, dir: 1, br: 5 })], screen: (lt, T) => heartbeat(T, 1) });
S(BT(92), { p: 'st_quiet', cam: dolly(() => camOn('st_quiet', ...EQ, 1.0, 1.75, -170), () => camOn('st_quiet', ...EQ, 1.1, 1.9, 130)),   // travelling lateral
  actors: (lt, T) => [A('ethan', EQ, pose(POSE.idle(), { ex: 'worried', turn: -.6, look: [-1, 0] }), { T, dir: 1 })], over: (lt, T) => particles('embers', T, { n: 20 }) });
S(BT(93), { p: 'st_quiet', cam: dolly(() => camOn('st_quiet', ...EQ, 1.2, 2.0), () => camOn('st_quiet', ...EQ, 1.0, 1.5)),
  actors: (lt, T) => { const w = walkTo(EQ, [11, -1.2], T, 248.3, 249.9); return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'determined', back: 1, turn: 0 }) : pose(T > 247.1 ? POSE.fist() : POSE.idle(), { ex: 'determined', turn: .3 }), { T, dir: w.moving ? -1 : 1 })] } });
// ------------------------------------------------------------ 94-97  casa da mae: porta escancarada, ninguem
S(BT(94), { p: 'st_mom', cam: dolly([1200, 660, 1.1], [1250, 640, 1.3]),
  actors: (lt, T) => { const a = [-12.0, 7.5], b = [-14.3, 11.6], w = walkTo(a, b, lt, 0, 3.6); return [A('ethan', w.p, pose(walkPose(w.ph, 1, .4), { ex: 'worried', back: 1, turn: 0 }), { T })] },
  over: (lt, T) => particles('leaves', T, { n: 10 }) });
S(BT(95), { p: 'mml_door', cam: dolly([1200, 680, 1.05], [1200, 670, 1.15]),
  actors: (lt, T) => { const w = walkTo([-.6, 2.5], [-.45, 2.0], T, 253.8, 254.9, 1);
    const hd = 1 - eio(clamp((T - 254.6) / .45));   // empurra a porta com a mao ao entrar correndo
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, .7), { ex: 'worried', b: [lerp(-20, -100, hd), -10] }) : pose(POSE.talk2(T), { ex: 'scared', turn: .5 * Math.sin(T * 2) }), { T, dir: 1, talk: [255.15, 257.0] })] } });
S(BT(96), { p: 'mmk', cam: dolly([1250, 680, 1.15], [1150, 680, 1.22]),
  actors: (lt, T) => { const w = walkTo([1.3, .4], [.5, 1.1], T, 257.8, 259.6); return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'sad' }) : pose(T < 257.8 ? POSE.talk2(T) : POSE.idle(), { ex: 'worried', turn: -.4 }), { T, dir: -1, talk: [257.2, 257.75] })] } });
const MML_E = [.05, -.5];   // na frente da mesa de centro (antes ficava entre os pes da mesa)
S(BT(97), { p: 'mml_wide', cam: dolly([1200, 680, 1.15], [1200, 690, 1.3]),
  actors: (lt, T) => [A('ethan', MML_E, pose(POSE.idle(), { ex: 'sad', turn: .1, headY: T > 261.6 ? 10 : 0, lean: T > 261.6 ? 6 : 0, b: [-6, -2], f: [6, 2] }), { T })] });
const WIN_E = [-.3, 1.85], MMC_E = [.45, 1.05];
// mesa e cadeiras da cozinha (quem passa atras delas fica encoberto): tampo, pernas, assentos e encostos
const legs = (x0, x1, y0, y1, z, w = .06, k = .03) => [[x0 + k, x0 + k + w], [x1 - k - w, x1 - k]].flatMap(X_ => [[y0 + k, y0 + k + w], [y1 - k - w, y1 - k]].map(Y_ => [...X_, ...Y_, 0, z]));
const MMC_FURN = [[-1.05, .25, -.33, .53, .64, .76], ...legs(-1.05, .25, -.33, .53, .72),
  ...[[-1.02, -.57], [-.22, .22]].flatMap(([a, b]) => [[a, b, -.73, -.27, .4, .47], [a, b, -.73, -.67, .47, .97], ...legs(a, b, -.73, -.27, .44, .04, .01)])];
const mmcOcc = () => occBoxes('mmc_wide', MMC_FURN);
// ------------------------------------------------------------ 98-104  o bilhete da Emily
function tablePaper(n, T) { const c = [[-.6, -.05, .77], [-.3, -.08, .77], [-.27, .14, .77], [-.57, .17, .77]].map(v => proj(n, ...v));
  X.save(); X.fillStyle = '#efe6cf'; X.strokeStyle = 'rgba(60,50,30,.6)'; X.lineWidth = 2; X.beginPath(); c.forEach((p, i) => i ? X.lineTo(...p) : X.moveTo(...p)); X.closePath(); X.fill(); X.stroke();
  X.strokeStyle = 'rgba(30,42,106,.55)'; X.lineWidth = 2.5; for (let i = 1; i < 5; i++) { const a = [lerp(c[0][0], c[3][0], i / 6), lerp(c[0][1], c[3][1], i / 6)], b = [lerp(c[1][0], c[2][0], i / 6), lerp(c[1][1], c[2][1], i / 6)]; X.beginPath(); X.moveTo(a[0] + 8, a[1]); X.lineTo(lerp(a[0], b[0], .8), lerp(a[1], b[1], .8)); X.stroke() } X.restore() }
S(BT(98), { p: 'mmc_table', cam: dolly([1200, 760, 1.1], [1200, 760, 1.45], eio), under: (lt, T) => tablePaper('mmc_table', T) });
S(BT(99), { p: 'mmc_wide', cam: dolly([1100, 680, 1.25], [1050, 680, 1.4]), occ: (lt, T) => { mmcOcc(); if (T < 266.9) tablePaper('mmc_wide', T) },
  actors: (lt, T) => { const w = walkTo([.9, .9], [-.1, .75], T, 265.0, 266.6); return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried' }) : pose(T < 266.9 ? POSE.grabLow() : POSE.read(), { ex: 'worried', turn: .5, hold: T > 266.9 ? 'note' : null }), { T, dir: -1 })] } });
const NOTE = [['Ethan, estamos vivos.', 268.76, .9], ['Tivemos que ir embora porque as', 270.44, 1.0], ['criaturas estavam chegando perto.', 271.5, 1.0], ['Ouvimos falar de um lugar onde', 272.84, 1.4], ['os sobreviventes estão protegidos.', 274.3, 1.0], ['Por favor, encontra a gente.', 276.18, 1.0], ['A gente te ama.', 277.2, .5], ['                 - Emily', 277.8, .4]];
const noteLines = (T0) => NOTE.map(([s, t, d]) => ({ s, t0: t - T0, d }));
S(BT(100), { p: 'mmc_table', pf: () => 'blur(9px) brightness(.6)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => noteUI(T, lt, { lines: noteLines(BT(100)), s: lerp(1, 1.04, lt / 1.7) }) });
// 101  lembranca: a familia saindo as pressas
S(BT(101), { p: 'mmc_wide', pf: () => 'sepia(.8) brightness(.95)', occ: () => occBoxes('mmc_wide', MMC_FURN, 'sepia(.8) brightness(.95)'), cam: dolly([1150, 680, 1.2], [1100, 680, 1.3]),
  actors: (lt, T) => { const w = walkTo([-.6, .9], [1.0, 1.25], lt, .9, 2.6);   // saem pela direita sem entrar no balcao
    return [A('emily', lt < 1.0 ? [-.6, .9] : w.p, lt < 1.0 ? pose(POSE.read(), { ex: 'worried', turn: .4, hold: 'note' }) : pose(walkPose(w.ph, w.k, .4), { ex: 'scared', f: [70, 30] }), { T, dir: 1 }),
      A('margaret', [w.p[0] + .45, w.p[1] + .2], pose(walkPose(w.ph + .3, w.k, .3), { ex: 'worried' }), { T, dir: 1 }),
      A('noah', [w.p[0] - .5, w.p[1] + .1], pose(walkPose(w.ph * 1.3, w.k, .5), { ex: 'scared' }), { T, dir: 1 }),
      A('lily', [w.p[0] - .3, w.p[1] - .2], pose(walkPose(w.ph * 1.3 + .4, w.k, .5), { ex: 'scared', f: [80, 10] }), { T, dir: 1 })] },
  screen: (lt, T) => { fill('#3a2a10', .12); if (hsh(Math.floor(T * 24)) > .85) fill('#fff', .06); vignette(.9) } });
S(BT(102), { p: 'mmc_table', pf: () => 'blur(9px) brightness(.6)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => noteUI(T, lt, { lines: noteLines(BT(102)), s: lerp(1.04, 1.08, lt / 3.1), dy: -20 }) });
S(BT(103), { p: 'mmc_table', pf: () => 'blur(9px) brightness(.6)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => noteUI(T, lt, { lines: noteLines(BT(103)), heart: 277.6 - BT(103), s: lerp(1.08, 1.12, lt / 2.3), dy: -40 }) });
S(BT(104), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', -.1, .75, 1.2, 1.7), () => camOn('mmc_wide', -.1, .75, 1.3, 2.1)),
  actors: (lt, T) => [A('ethan', [-.1, .75], pose(POSE.chest(), { ex: T > 280.5 ? 'smile' : 'relief', tears: .7, turn: .3, hold: 'note' }), { T, dir: -1, br: 1 })] });
// 105-107  o verso: endereco no centro da cidade
const BACK = [{ s: '' }, { s: 'Encontre a gente aqui:' }, { s: '' }, { s: 'Avenida Liberty, 1200', big: 1, col: '#1e2a6a', t0: 284.2 - BT(105), d: .6 }, { s: 'CENTRO DA CIDADE', big: 1, t0: 285.5 - BT(105), d: .5 }];
S(BT(105), { p: 'mmc_table', pf: () => 'blur(9px) brightness(.6)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => noteUI(T, lt, { lines: NOTE.map(([s]) => ({ s })), back: BACK, flip: 282.3 - BT(105), s: 1.04 }) });
S(BT(106), { p: 'mmc_table', pf: () => 'blur(10px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => {
  const L = lt + BT(106) - BT(105); noteUI(T, L, { lines: NOTE.map(([s]) => ({ s })), back: BACK, flip: .01 - 9, s: lerp(1.1, 1.3, eout(lt / 1.4)) });
  const k = clamp((T - 285.7) / .5); if (k > 0) { X.save(); X.strokeStyle = '#d61f1f'; X.lineWidth = 9; X.beginPath(); X.ellipse(700, 590, 300, 80, -.03, -1.6, -1.6 + k * 6.4); X.stroke(); X.restore() } } });
S(BT(107), { p: 'apt_bp', pf: () => 'blur(9px) brightness(.5) saturate(.4)', cam: [1200, 675, 1.06], shake: lt => lt < .3 ? .5 : .05,
  screen: (lt, T) => { phoneUI(T, 5, { s: 1.25, y: 640, time: '19:48', clock: '19:48', msgs: [{ t0: 0, from: 'MENSAGEM · HÁ 3 DIAS', txt: MSG1, h: 300, red: 1 }] });
    fill('#2a0808', .08 + .05 * Math.sin(T * 12)); if (lt < .15) fill('#fff', .5);
    text('O MESMO LUGAR', W / 2, 140, { size: 80, font: 'Anton', w: 400, ls: 8, col: '#ff3b2e', a: clamp((lt - .4) / .3), stroke: 10 }) } });
// 108  por que iriam para la? quem afasta as pessoas?
S(BT(108), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', -.1, .75, 1.2, 1.7), () => camOn('mmc_wide', -.1, .75, 1.3, 1.9)),
  actors: (lt, T) => [A('ethan', [-.1, .75], pose(T < 291.3 ? POSE.chin() : POSE.shrug(), { ex: 'confused', turn: .3, look: [T < 291.3 ? 0 : Math.sin(T * 2), -.6] }), { T, dir: -1 })] });
// 109-110  olhou la fora: a coluna de fumaca
  // marcas fora da parede da janela e da mesa da cozinha
S(BT(109), { p: 'mmc_win', cam: dolly([1200, 650, 1.04], [1200, 640, 1.1]),
  actors: (lt, T) => { const w = walkTo([.2, 1.4], WIN_E, lt, 0, 1.1); return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { back: 1, turn: 0 }) : pose(POSE.idle(), { back: 1, turn: 0 }), { T })] } });
S(BT(110), { p: 'sky_wide', cam: dolly([1250, 600, 1.15], [1300, 540, 1.4]), handheld: .3,
  over: (lt, T) => { particles('smoke', T, { n: 14, area: [700, 0, 1000, 900], a: .25, size: 220, drift: 200 }); particles('embers', T, { n: 30, area: [800, 200, 800, 900] }) } });
// 111-113  ultima mensagem: numero desconhecido
S(BT(111), { p: 'mmc_win', pf: () => 'blur(8px) brightness(.55)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => phoneUI(T, lt, { y: 560 + 60 * (1 - eout((T - 299.0) / .5)), vib: [299.1 - BT(111), 300.6 - BT(111)], time: '21:13', clock: '21:13', date: 'Quinta-feira, 9 de outubro', batt: '18%', on: T > 299.1,
    msgs: [{ t0: 301.0 - BT(111), from: 'NÚMERO DESCONHECIDO', red: 1, txt: '1 nova mensagem', h: 110 }] }) });
S(BT(112), { p: 'mmc_win', pf: () => 'blur(9px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => { phoneUI(T, 5, { s: lerp(1.05, 1.15, eout(lt / 1.7)), y: 650, time: '21:13', clock: '21:13', batt: '18%', msgs: [{ t0: 0, from: 'NÚMERO DESCONHECIDO', red: 1, txt: '1 nova mensagem', h: 110 }] });
    text('NÚMERO DESCONHECIDO', W / 2, 90, { size: 60, font: 'Anton', w: 400, ls: 10, col: '#ff3b2e', a: clamp((T - 302.4) / .3), stroke: 10 }) } });
S(BT(113), { p: 'mmc_win', pf: () => 'blur(10px) brightness(.45)', cam: [1200, 675, 1.06], shake: (lt, T) => T > 305.4 ? .2 : 0,
  screen: (lt, T) => { phoneUI(T, lt, { s: lerp(1.55, 1.65, lt / 2.9), y: 730, time: '21:13', clock: '21:13', batt: '18%', msgs: [{ t0: 0, from: 'NÚMERO DESCONHECIDO', red: 1, txt: MSG2, type: 305.9 - BT(113) - .1, h: 230 }] });
    if (T > 305.5) fill('#2a0606', .1 * (1 - clamp((T - 305.5) / .6)) + .02) } });
// 114  parado, olhando a tela
S(BT(114), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', ...MMC_E, 1.2, 1.8), () => camOn('mmc_wide', ...MMC_E, 1.3, 2.2)),
  actors: (lt, T) => [A('ethan', MMC_E, pose(POSE.phone(), { ex: 'shock', turn: .2, hold: 'phoneOn', look: [0, .6] }), { T, dir: 1, glow: ['rgba(140,180,255,.9)', .45, 25] })] });
// 115  a familia esta no centro da cidade
S(BT(115), { p: 'sky_wide', cam: dolly([1380, 520, 1.55], [1380, 480, 1.85]), over: (lt, T) => particles('embers', T, { n: 30 }) });
// 116  dois avisos
S(BT(116), { p: 'mmc_win', pf: () => 'blur(12px) brightness(.35)', cam: [1200, 675, 1.06], handheld: .2,
  screen: (lt, T) => { const a = clamp((T - 312.4) / .3), b = clamp((T - 312.7) / .3);
    if (a > 0) { phoneUI(T, 5, { x: W * .3, y: 610, s: .92 * (0.9 + .1 * eout(a)), rot: -.06, time: '19:48', clock: '19:48', msgs: [{ t0: 0, from: 'AVISO 1', red: 1, txt: MSG1, h: 300 }] }) }
    if (b > 0) { phoneUI(T, 5, { x: W * .7, y: 610, s: .92 * (0.9 + .1 * eout(b)), rot: .06, time: '21:13', clock: '21:13', msgs: [{ t0: 0, from: 'AVISO 2', red: 1, txt: MSG2, h: 230 }] }) }
    text('2 AVISOS', W / 2, 110, { size: 78, font: 'Anton', w: 400, ls: 10, col: '#ff3b2e', a: clamp((T - 312.5) / .3), stroke: 10 }) } });
// 117  em quem confiar?
S(BT(117), { p: 'mmc_wide', occ: mmcOcc, cam: dolly(() => camOn('mmc_wide', ...MMC_E, 1.45, 2.6), () => camOn('mmc_wide', ...MMC_E, 1.5, 3.1)),
  actors: (lt, T) => [A('ethan', MMC_E, pose(POSE.idle(), { ex: 'worried', turn: .1, hold: 'phoneOn', look: [Math.sin(T * 2.5), 0] }), { T, dir: 1, glow: ['rgba(140,180,255,.9)', .3, 25] })] });
// 118  o que acontece dentro daquele lugar?
S(BT(118), { p: 'sky_wide', cam: dolly([1350, 600, 1.3], [1380, 460, 2.6], ein), handheld: .3,
  over: (lt, T) => { const q = [1380, 430]; X.save(); X.globalCompositeOperation = 'lighter'; glowAt(q[0], q[1], 260, 'rgba(255,90,40,A)', .15 + .12 * Math.max(0, Math.sin(T * 4))); X.restore(); particles('embers', T, { n: 30 }) },
  });
// 119  achava que os zumbis eram a maior ameaca
S(BT(119), { p: 'cty_hook', cam: dolly([1200, 650, 1.15], [1200, 640, 1.3]),
  actors: (lt, T) => ['zombie', 'zombie2', 'zombie3', 'zombie', 'zombie2'].map((c, i) => { const w = walkTo([20 - i * 2.3, -2.5 + i * 1.3], [22 - i * 2.3, -2.4 + i * 1.3], lt, 0, 2.4); return A(c, w.p, pose(zwalk(w.ph * 1.2 + i * .3)), { T, dir: -1, seed: i * 7, fog: ['#5a6378', .35] }) }),
  over: (lt, T) => particles('dust', T, { n: 50, col: '200,215,255' }) });
// 120-121  alguem observa: o homem da mascara de gas
const WAT = [-15.9, 10.4];
S(BT(120), { p: 'st_mom', cam: dolly([1200, 650, 1.15], () => camOn('st_mom', ...WAT, 1.2, 1.9)),
  actors: (lt, T) => [A('watcher', WAT, pose(POSE.idle(), { turn: .6, glowE: .7 }), { T, dir: 1, fog: ['#141826', .35] })] });
S(BT(121), { p: 'st_mom', cam: dolly(() => camOn('st_mom', ...WAT, 1.5, 3.2), () => camOn('st_mom', ...WAT, 1.55, 4.0)), handheld: .25,
  actors: (lt, T) => [A('watcher', WAT, pose(POSE.idle(), { turn: lerp(.6, .05, eio(clamp((T - 324.2) / .8))), glowE: T > 325.0 ? 1 + .6 * Math.sin(T * 9) : .7 }), { T, dir: 1, fog: ['#141826', .25] })], });
// 122  fim do episodio 1
S(BT(122), { p: null, nocap: 1, screen: (lt, T) => { fill('#000', 1); titleCard(lt, 'FIM DO', 'EPISÓDIO 1', { size: 150, out: 2.25 }); text('CONTINUA...', W / 2, H / 2 + 160, { size: 34, font: 'Inter', w: 800, ls: 12, col: '#b8b0a6', a: clamp((lt - .8) / .4) * clamp((2.25 - lt) / .3) }) } });
