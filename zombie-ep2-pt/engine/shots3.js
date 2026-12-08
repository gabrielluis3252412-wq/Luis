// ===================== ROTEIRO DE PLANOS, PARTE 3: blocos 89-134 (radio, fuga, caminhao, Emily, anoitecer, criatura, sirenes) =====================
Object.assign(LIT, {
  duskLate: { tint: '#dcbcb4', amb: .82, rim: ['#ff9a60', -1, .42] },
  creature: { tint: '#ccd0dc', amb: .84, rim: ['#ffc9a0', -1, .3] },
});
// anoitecer: o ceu escurece aos poucos (grade 2D por cima do cenario assado) e as luzes de emergencia piscam
const DUSK_K = T => .42 + .4 * clamp((T - 289) / 40);
const duskScr = (extra) => (lt, T) => { duskGrade(DUSK_K(T)); if (extra) extra(lt, T) };
const duskOver = (n, bk = 1) => (lt, T) => { beacons(n, CLK, bk * clamp((T - 291.6) / 1.2)); particles('dust', CLK, { n: 25, col: '255,200,170', a: .35 }) };

// ------------------------------------------------------------ 89-92  o radio; um deles vem na nossa direcao; a porta lateral
S(BT(89), { p: 'rad_win', cam: dolly(() => camOn('rad_win', -3.5, -.4, .8, 1.5), () => camOn('rad_win', -3.5, -.4, .8, 1.85)), under: (lt, T) => winMen('rad_win', T, { radio: 1 })(),
  actors: (lt, T) => [A('ethan', E_HIDE, pose(POSE.crouch(), { ex: 'scared', turn: .5, hold: 'notebook', look: [1, -.5] }), { T, dir: 1 }), A('daniel', D_HIDE, pose(POSE.crouch(), { ex: 'worried', turn: .5, look: [-1, -.4] }), { T, dir: -1 })],
  over: (lt, T) => { const p = proj('rad_win', -5.4, -.6, 1.25); radioWaves(p[0], p[1], CLK * 1.4, .35, .35) }, screen: (lt, T) => staticFx(CLK, .05) });
S(BT(90), { p: 'rdc_wide', cam: dolly(() => camOn('rdc_wide', -5.3, -.4, 1.5, 1.6), () => camOn('rdc_wide', -5.0, 1.2, 1.5, 1.9)), shake: () => .04,
  actors: (lt, T) => [uniW('rdc_wide', 'uni1', [[-5.5, -.4], [-5.3, 1.3], [-4.7, 2.0]], lt, .4, 3.0, T, { wp: { turn: .1 }, stop: () => POSE.reach(), sp: { turn: -.6 }, talk: 0 }),
    A('uni2', [-4.9, -1.3], pose(POSE.hold2(), { ex: 'stern', turn: .1, hold: 'folder', look: [-.5, .3] }), { T, dir: 1, blur: 2.5 })] });
S(BT(91), { p: 'rad_side', cam: dolly([1300, 900, 1.12], [1220, 860, 1.3]), handheld: .8,
  actors: (lt, T) => { const e = walkPath([[.6, -.5], [2.6, -1.5], [3.85, -1.6]], lt, .9, 2.6, 1), d = walkPath([[1.4, -.9], [3.0, -1.6], [3.9, -1.6]], lt, .3, 1.7, 1);
    return [A('ethan', e.p, e.moving ? pose(walkPose(e.ph, e.k, 1), { ex: 'scared', back: .6 }) : lt < .9 ? pose(POSE.hold2(), { ex: 'scared', hold: lt < .55 ? 'notebook' : null, turn: -.8, back: .3 }) : pose(POSE.idle(), { ex: 'scared', back: 1 }), { T, dir: e.moving ? sdir('rad_side', e.a, e.b) : 1, alpha: 1 - clamp((lt - 2.55) / .2) }),
      A('daniel', d.p, d.moving ? pose(walkPose(d.ph, d.k, 1), { ex: 'worried', back: .6 }) : lt > 1.7 ? pose(POSE.push(), { ex: 'worried', back: 1 }) : pose(POSE.idle(), { ex: 'worried', turn: -.5 }), { T, dir: d.moving ? sdir('rad_side', d.a, d.b) : 1, alpha: 1 - clamp((lt - 2.0) / .2) })] } });
const SDOOR = [[33.07, -15.5, 0], [33.07, -14.5, 0], [33.07, -14.5, 2.2], [33.07, -15.5, 2.2]];
S(BT(92), { p: 'alley_door', cam: dolly([1350, 700, 1.15], [1100, 760, 1.3]), handheld: 1.1, shake: (lt, T) => lt < .45 ? .35 : .08,
  under: (lt, T) => doorSwing('alley_door', SDOOR, 80 * eout(clamp(lt / .35)), '#16130f', false),
  actors: (lt, T) => [['daniel', 0], ['ethan', .35]].map(([ch, d]) => { const w = walkPath([[33.3, -15.0], [35.2, -15.7], [36.9, -18.0]], lt, .15 + d, 1.9 + d, 1);
    return A(ch, w.p, pose(walkPose(w.ph, w.moving ? 1 : 0, 1), { ex: 'scared', turn: .2 }), { T, dir: sdir('alley_door', w.a, w.b) }) }) });

// ------------------------------------------------------------ 93-95  atras do caminhao; as botas passando
const E_H = [39.15, -29.0], D_H = [39.75, -30.1];
const TRUCK = [[36.0, 38.4, -30.0, -23.3, .85, 3.45], [36.15, 38.25, -30.0, -28.3, .6, 2.6]];
const truckOcc = n => occDepth(n, TRUCK);
const hidden = (T, o = {}) => [A('ethan', E_H, pose(POSE.crouch(), { ex: o.ex || 'scared', turn: .55, look: o.look || [-1, -.2], ...(o.e || {}) }), { T, dir: -1, br: o.br || 2.4 }),
  A('daniel', D_H, pose(POSE.crouchPeek(), { ex: o.dex || 'worried', turn: .55, look: [-1, -.1], ...(o.d || {}) }), { T, dir: -1, br: o.br || 2.4 })];
const BOOT_T0 = 250.0;   // os homens descem o beco pelo outro lado do caminhao (1,3 m/s)
const bootsPass = (n, T, t0 = BOOT_T0) => [['uni1', 34.3, 0], ['uni2', 34.65, .9]].map(([ch, x, d]) => { const y = lerp(-16, -34, clamp((T - t0 - d) / 14));
  return A(ch, [x, y], pose(walkPose((T - t0 - d) * 1.25 / .98, 1), { ex: 'stern', turn: .3, look: [-.6, .2], hold: ch == 'uni2' ? 'folder' : null }), { T, dir: sdir(n, [x, -18], [x, -30]), autoTalk: 0 }) });
S(GAT('g_run'), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.4, -29.5, .8, 1.3), () => camOn('alley_hide', 39.4, -29.5, .8, 1.5)),
  actors: (lt, T) => hidden(T, { ex: 'scared', e: { lean: 20 } }), over: (lt, T) => particles('dust', CLK, { n: 25, col: '255,235,210', a: .45 }) });
S(BT(94), { p: 'alley_under', occ: truckOcc('alley_under'), cam: dolly([1150, 760, 1.12], [1000, 760, 1.25]), shake: () => .05,
  actors: (lt, T) => bootsPass('alley_under', T) });
S(BT(94) + 1.7, { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 38.0, -27.5, .9, 1.25), () => camOn('alley_hide', 38.0, -27.5, .9, 1.4)),
  actors: (lt, T) => [...bootsPass('alley_hide', T), ...hidden(T, { look: [-1, -.3] })] });
S(BT(95), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.4, -29.4, .85, 1.7), () => camOn('alley_hide', 39.4, -29.4, .85, 2.1)),
  actors: (lt, T) => [...bootsPass('alley_hide', T), ...hidden(T, { ex: 'scared', e: { shake: .1 }, br: 3.2 })], screen: (lt, T) => heartbeat(CLK, .7) });

// ------------------------------------------------------------ 96-106  as mensagens de Emily; a chamada nao completa
const EMILY = { name: 'Emily', col: '#e3679a', msgs: [
  { t: BT(97) - .05, txt: 'Ethan, não entre pela entrada principal.', type: 1.6 },
  { t: BT(98) - .05, txt: 'Eles sabem que estamos aqui.', type: 1.1 },
  { t: wtt('noah', 266.2) - .1, txt: 'Noah e Lily estão comigo.', type: 1.0 },
  { t: BT(99) - .05, txt: 'Estamos tentando sair.', type: .9 },
  { t: BT(102) - .05, txt: 'Tem alguma coisa errada aqui.', type: 1.1 },
  { t: BT(103) - .05, txt: 'Eles não estão deixando ninguém sair.', type: 1.5 }] };
const chatShot = (z0, z1, o = {}) => ({ p: 'alley_hide', pf: () => 'blur(10px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3,
  screen: (lt, T) => phoneUI(T, lt + 1, { s: lerp(z0, z1, eio(clamp(lt / 3))) * .9, y: 600, time: '17:41', batt: '9%', chat: EMILY, vib: o.vib }) });
const E_PH = [39.15, -29.0];
S(GAT('g_hide'), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.3, -29.4, .9, 1.6), () => camOn('alley_hide', 39.3, -29.4, .9, 2.0)), shake: (lt, T) => T > wtt('vibrou', 259.4) && T < wtt('vibrou', 259.4) + .8 ? .12 : 0,
  actors: (lt, T) => { const v = T > wtt('vibrou', 259.4); return hidden(T, { ex: v ? 'worried' : 'scared', e: v ? { hold: 'phoneOn', b: T_(18, -58), f: T_(40, -62), look: [.2, .6] } : {} }).map((a, i) => i == 0 && v ? { ...a, glow: ['rgba(140,180,255,.9)', .4, 25] } : a) } });
S(BT(97), chatShot(1.35, 1.5));
S(BT(98), chatShot(1.5, 1.62));
S(BT(100), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.2, -29.0, .95, 2.1), () => camOn('alley_hide', 39.2, -29.0, .95, 2.45)),
  actors: (lt, T) => hidden(T, { ex: 'relief', e: { hold: 'phoneOn', b: T_(18, -58), f: T_(40, -62), look: [.2, .6], tears: .5 } }).map((a, i) => i == 0 ? { ...a, glow: ['rgba(140,180,255,.9)', .4, 25] } : a) });
S(BT(101), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.2, -29.0, .95, 2.45), () => camOn('alley_hide', 39.2, -29.0, .95, 2.6)), shake: (lt, T) => T > 274.6 && T < 275.3 ? .1 : 0,
  actors: (lt, T) => hidden(T, { ex: 'worried', e: { hold: 'phoneOn', b: T_(18, -58), f: T_(40, -62), look: [.2, .6], tears: .3 } }).map((a, i) => i == 0 ? { ...a, glow: ['rgba(140,180,255,.9)', .4, 25] } : a) });
S(BT(102), chatShot(1.5, 1.7));
S(BT(104), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.2, -29.0, .95, 2.2), () => camOn('alley_hide', 39.2, -29.0, .95, 2.4)),
  actors: (lt, T) => hidden(T, { ex: 'worried', e: { b: [-12, -6], f: T_(48, -122), over: 'f', hold: 'phoneOn', look: [.3, .2] } }) });
S(BT(104) + .8, { p: 'alley_hide', pf: () => 'blur(10px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => callUI(T, lt, { s: 1.4, y: 700, time: '17:42', batt: '9%' }) });
S(GAT('g_call'), { p: 'alley_hide', pf: () => 'blur(10px) brightness(.5)', cam: [1200, 675, 1.06], handheld: .3, screen: (lt, T) => callUI(T, lt + 6, { s: 1.45, y: 700, fail: 6.15, time: '17:42', batt: '9%' }) });
S(BT(105), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', 39.5, -29.6, .9, 1.55), () => camOn('alley_hide', 39.5, -29.6, .9, 1.75)),
  actors: (lt, T) => hidden(T, { ex: 'sad', dex: 'worried', e: { look: [.4, .5] }, d: { b: T_(18, -58), f: T_(40, -62), hold: 'phoneOn', look: [.3, .6] } }) });
S(BT(106), { p: 'alley_hide', occ: truckOcc('alley_hide'), cam: dolly(() => camOn('alley_hide', ...D_H, .9, 2.1), () => camOn('alley_hide', ...D_H, .9, 2.4)),
  actors: (lt, T) => hidden(T, { ex: 'sad', dex: 'determined', d: { look: [-1, -.1] } }) });

// ------------------------------------------------------------ 107-111  o ceu escurecendo; luzes piscando; o ruido
S(BT(107), { p: 'dsk_street', cam: dolly([1200, 700, 1.15], [1250, 690, 1.35]), over: duskOver('dsk_street', 0), screen: duskScr(),
  actors: (lt, T) => duo('dsk_street', T, lt + 2, [[-17, -.35], [-9.6, -.45]], 0, 8.5, { off: [-.3, .8], ex: 'worried', wp: { back: .9, turn: 0 } }) });
S(BT(108), { p: 'dsk_street', cam: dolly([1250, 650, 1.3], [1250, 600, 1.15]), over: duskOver('dsk_street'), screen: duskScr(),
  actors: (lt, T) => duo('dsk_street', T, lt + 3.93, [[-17, -.35], [-9.6, -.45]], 0, 8.5, { off: [-.3, .8], ex: 'worried', wp: { back: .9, turn: 0, look: [Math.sin(CLK * .9), -.6] } }) });
const D2E = [2.7, -1.4], D2D = [4.6, -2.0];   // os dois na rua de baixo do predio da criatura (de frente para a camera = de frente para o predio)
const two = (lt, T, o = {}) => { const w = walkTo([o.x0 ?? 6.5, -1.4], D2E, lt + (o.l || 0), o.t0 ?? 0, o.t1 ?? 3.2), wd = walkTo([(o.x0 ?? 6.5) + 1.9, -2.0], D2D, lt + (o.l || 0), (o.t0 ?? 0) - .2, (o.t1 ?? 3.2) - .6);
  return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried', turn: .1 }) : pose(o.ep ? o.ep() : POSE.idle(), { ex: o.ex || 'worried', turn: o.et ?? .15, look: o.el || [0, 0] }, o.e || {}), { T, dir: w.moving ? sdir('dsk_two', w.p, D2E) : 1, lit: 'duskLate' }),
    A('daniel', wd.p, wd.moving ? pose(walkPose(wd.ph, wd.k), { ex: 'tired', turn: .1 }) : pose(o.dp ? o.dp() : POSE.idle(), { ex: o.dex || 'suspicious', turn: o.dt ?? -.15, look: o.dl || [0, 0] }, o.d || {}), { T, dir: wd.moving ? sdir('dsk_two', wd.p, D2D) : -1, lit: 'duskLate' })] };
S(BT(109), { p: 'dsk_two', cam: dolly([1250, 700, 1.15], [1220, 720, 1.3]), over: duskOver('dsk_two'), screen: duskScr(), actors: (lt, T) => two(lt, T, { x0: 6.2, t1: 4.6, el: [Math.sin(CLK), -.2] }) });
S(BT(110), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', 3.7, -1.7, 1.3, 1.4), () => camOn('dsk_two', 3.7, -1.7, 1.3, 1.65)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => two(lt, T, { x0: 6.2, l: 2.13, t1: 4.6, ex: 'scared', dex: 'worried', el: [sw(T, 297.4, 0, .8), -.1], dl: [sw(T, 297.2, 0, -.6), -.1], dt: sw(T, 299.6, -.15, .35) }) });
S(BT(111), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', ...D2D, 1.55, 2.1), () => camOn('dsk_two', ...D2D, 1.55, 2.4)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => two(9, T, { ex: 'scared', dex: 'whisper', dt: .35, dl: [1, -.1], el: [-1, 0] }) });

// ------------------------------------------------------------ 112-124  a criatura no telhado
const CR_Y = 8.03, CR_Z = 11.4;   // borda da frente do telhado (bloco do telhado: y 8..20, z ate 11,4)
// criatura andando no parapeito (x ao longo do tempo); o = pose extra; dir 1 = cabeca para a direita na tela
function crAt(n, x, T, o = {}, ao = {}) {
  const q = pose(crPose(o), {}); const a = A('creature', [x, o.y ?? CR_Y], q, { T, dir: ao.dir ?? 1, z: o.z ?? CR_Z, lit: 'creature', autoTalk: 0, k: ao.k });
  return { ...a, envK: 0, cast: 0, fog: ao.fog, blur: ao.blur };
}
const crWalk = (n, x0, x1, T, t0, t1, o = {}, ao = {}) => { const u = clamp((T - t0) / (t1 - t0)), x = lerp(x0, x1, u), mv = T > t0 && T < t1;
  return crAt(n, x, T, { k: mv ? Math.min(1, (T - t0) * 3, (t1 - T) * 3) : 0, ph: Math.abs(x - x0) / .98, ...o }, { dir: x1 >= x0 ? 1 : -1, ...ao }) };
// linha do tempo da criatura (tempo da narracao). Comportamento: agachada e imovel; anda devagar e em silencio; para e
// observa quase imovel (so olhadas rapidas); vira a cabeca de repente para os dois quando Ethan da um passo; inclina a
// cabeca devagar; some num movimento rapido e inesperado
const CR_X0 = -2.2, CR_X1 = 3.6;
const CR_T = { walk0: 308.9, walk1: 316.6, stop: 316.6, step: wtt('passo', 322.3), tilt: wtt('inclinou', 323.4), back: wtt('desapareceu', 336.0) };
function creature(n, T, ao = {}) {
  const u = clamp((T - CR_T.walk0) / (CR_T.walk1 - CR_T.walk0)), e = .1;   // velocidade com rampa nas pontas (os pes nao deslizam)
  const sm = u < e ? u * u / (2 * e) : u > 1 - e ? 1 - e - (1 - u) * (1 - u) / (2 * e) : u - e / 2, x = lerp(CR_X0, CR_X1, sm / (1 - e));
  const k = T > CR_T.walk0 && T < CR_T.walk1 ? (u < e ? u / e : u > 1 - e ? (1 - u) / e : 1) : 0;
  const pre = T < 306.55 ? 1 : 0, obs = eio((T - CR_T.stop) / 1.5), snap = clamp((T - CR_T.step - .12) / .16), snap2 = eio((T - CR_T.step - .12) / .5);
  const tl = T > CR_T.tilt ? 22 * eio((T - CR_T.tilt) / .8) - 9 * eio((T - CR_T.tilt - 3.5) / 3) : 0;
  const g1 = clamp((T - CR_T.back) / .15), g2 = eio((T - CR_T.back - .3) / .55);
  return crAt(n, x + .8 * g2, T, { k: k * .9, ph: (x - CR_X0) / .98 + 3.2 * g2, run: g2 > 0 && g2 < 1 ? 1 : 0, still: pre ? .7 : lerp(.5 * obs, .85, snap),
    neck: pre ? .25 : lerp(.5 + .35 * obs, .76, snap2) - .3 * g1, crouch: pre ? .75 : .22 + .13 * obs + .5 * clamp((T - CR_T.back) / .3),
    face: (.35 * obs + .55 * snap) * (1 - g1), tiltH: tl * (1 - g1), headX: 6 * snap2 * (1 - g1), look: [0, .6 * obs], eyeGlow: .5 * obs, breath: 1.2,
    y: CR_Y + 2.8 * g2, z: CR_Z - .5 * g2 }, { dir: 1, ...ao });
}
const PARAPET = [[-4.0, 10.0, 8.0, 20.0, 10.6, 11.4]];
const crOcc = n => occDepth(n, PARAPET);
S(GAT('g_listen'), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', ...D2E, 1.55, 1.9), () => camOn('dsk_two', ...D2E, 1.55, 2.3)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => two(9, T, { ex: 'scared', dex: 'worried', dt: .3, dl: [1, -.3], el: [sw(T, 302.4, -1, .2), sw(T, 302.4, 0, -1)], e: { headY: -6 * clamp((T - 302.4) / .6) } }) });
S(BT(113), { p: 'dsk_up', cam: dolly([1250, 780, 1.12], [1230, 720, 1.4]), over: duskOver('dsk_up'), screen: duskScr(), handheld: .5,
  actors: (lt, T) => [creature('dsk_up', T, { k: 1.3 })] });
S(GAT('g_creature'), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', 3.6, -1.7, 1.3, 1.45), () => camOn('dsk_two', 3.6, -1.7, 1.3, 1.75)), over: duskOver('dsk_two'), screen: duskScr(), shake: () => .05,
  actors: (lt, T) => two(9, T, { ex: 'shock', dex: 'scared', dt: .3, dl: [.3, -1], el: [0, -1], e: { headY: -8 }, d: { headY: -8 } }) });
S(BT(115), { p: 'dsk_roof', cam: (lt, u) => { const c = creature('dsk_roof', BT(115) + lt); return camOn('dsk_roof', c.at[0] + .4, CR_Y, CR_Z + .7, 1.35) }, over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [creature('dsk_roof', T)] });
S(BT(116), { p: 'dsk_roof', cam: (lt, u) => { const c = creature('dsk_roof', BT(116) + lt); return camOn('dsk_roof', c.at[0] + lerp(-.8, .9, u), CR_Y, CR_Z + .6, 2.1) }, over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [creature('dsk_roof', T)] });
S(BT(117), { p: 'dsk_up', cam: dolly([1250, 760, 1.3], [1250, 740, 1.5]), over: duskOver('dsk_up'), screen: duskScr(), actors: (lt, T) => [creature('dsk_up', T, { k: 1.3 })] });
S(BT(118), { p: 'dsk_roof', cam: dolly(() => camOn('dsk_roof', 3.7, CR_Y, CR_Z + .75, 1.4), () => camOn('dsk_roof', 3.9, CR_Y, CR_Z + .85, 1.65)), over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [creature('dsk_roof', T)] });
S(BT(119), { p: 'dsk_roof', cam: dolly(() => camOn('dsk_roof', 4.3, CR_Y, CR_Z + 1.0, 2.0), () => camOn('dsk_roof', 4.6, CR_Y, CR_Z + 1.15, 2.5)), over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [creature('dsk_roof', T)] });
S(BT(120), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', ...D2E, 1.5, 1.8), () => camOn('dsk_two', ...D2E, 1.5, 1.95)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => { const st = wtt('passo', 322.3), u = clamp((T - st) / .5), L = two(9, T, { ex: 'scared', dex: 'scared', dt: .3, dl: [.3, -1], el: [0, -1], e: { headY: -8 }, d: { headY: -8 } });
    L[0].at = [D2E[0] - .1 * u, D2E[1] - .45 * u]; if (u > 0 && u < 1) L[0].pose = { ...L[0].pose, ...walkPose(-u * .5, .6), ex: 'scared', look: [0, -1], headY: -8 }; return L } });
S(CR_T.tilt - .4, { p: 'dsk_roof', cam: dolly(() => camOn('dsk_roof', 4.85, CR_Y, CR_Z + 1.25, 2.8), () => camOn('dsk_roof', 4.9, CR_Y, CR_Z + 1.3, 3.4)), over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [creature('dsk_roof', T)] });
S(BT(121) + 1.6, { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', 3.6, -1.8, 1.4, 1.6), () => camOn('dsk_two', 3.6, -1.8, 1.4, 1.8)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => { const L = two(9, T, { ex: 'scared', dex: 'scared', dt: .3, dl: [.3, -1], el: [0, -1], e: { headY: -8 }, d: { headY: -8 } }); L[0].at = [D2E[0] - .1, D2E[1] - .45]; return L } });
S(GAT('g_watch'), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', ...D2D, 1.55, 2.0), () => camOn('dsk_two', ...D2D, 1.55, 2.35)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => { const L = two(9, T, { ex: 'scared', dex: 'whisper', dt: .55, dl: [-1, -.4], el: [0, -1], e: { headY: -8 }, d: { headY: -3 } }); L[0].at = [D2E[0] - .1, D2E[1] - .45]; L[1] = { ...L[1], pose: { ...L[1].pose } }; return L } });
S(BT(123), { p: 'dsk_roof', cam: dolly(() => camOn('dsk_roof', 3.9, CR_Y, CR_Z + .9, 1.75), () => camOn('dsk_roof', 4.1, CR_Y, CR_Z + 1.0, 2.05)), over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [creature('dsk_roof', T)] });
S(BT(124), { p: 'dsk_up', cam: dolly([1250, 740, 1.45], [1250, 760, 1.6]), occ: crOcc('dsk_up'), over: duskOver('dsk_up'), screen: duskScr(), actors: (lt, T) => [creature('dsk_up', T, { k: 1.3 })] });

// ------------------------------------------------------------ 125-134  sirenes; luzes no centro; o comeco
const CITY_R = [760, 60, 900, 800], CITY_T0 = wtt('luzes', 343.6);
const cityOver = (lt, T) => { cityLights(T, CITY_T0, CITY_R, { n: 220, beams: T > CITY_T0 + .5 ? 4 : 0 }); beacons('dsk_city', CLK) };
S(GAT('g_gone'), { p: 'dsk_street', cam: dolly(() => camOn('dsk_street', -15.3, -1.5, 1.3, 1.45), () => camOn('dsk_street', -15.3, -1.5, 1.3, 1.7)), shake: (lt, T) => T > 338.3 && T < 339 ? .12 : 0, over: duskOver('dsk_street'),
  screen: duskScr((lt, T) => sirenWash(CLK, .1 * clamp((T - 338.2) / .6))),
  actors: (lt, T) => [A('ethan', [-15.6, -1.0], pose(POSE.idle(), { ex: 'scared', turn: sw(T, 338.4, .5, .05), look: [-.4, -.2] }), { T, dir: 1, lit: 'duskLate' }), A('daniel', [-15.0, -2.1], pose(POSE.idle(), { ex: 'worried', turn: sw(T, 338.6, .5, .1), look: [-.4, -.2] }), { T, dir: 1, lit: 'duskLate' })] });
S(BT(126), { p: 'dsk_city', cam: dolly([1200, 560, 1.1], [1200, 520, 1.2]), over: cityOver, screen: duskScr((lt, T) => sirenWash(CLK, .08)) });
S(GAT('g_sirens'), { p: 'dsk_street', cam: dolly(() => camOn('dsk_street', -15.3, -1.5, 1.35, 1.6), () => camOn('dsk_street', -15.3, -1.5, 1.35, 1.85)), over: duskOver('dsk_street'), screen: duskScr((lt, T) => sirenWash(CLK, .08)),
  actors: (lt, T) => [A('ethan', [-15.6, -1.0], pose(POSE.idle(), { ex: 'worried', turn: -.6, look: [-1, -.3] }), { T, dir: 1, lit: 'duskLate' }), A('daniel', [-15.0, -2.1], pose(POSE.idle(), { ex: 'suspicious', turn: -.7, look: [-1, -.3] }), { T, dir: 1, lit: 'duskLate' })] });
S(BT(129), { p: 'dsk_two', cam: dolly(() => camOn('dsk_two', ...D2E, 1.55, 2.2), () => camOn('dsk_two', ...D2E, 1.55, 2.5)), over: duskOver('dsk_two'), screen: duskScr(),
  actors: (lt, T) => [A('ethan', D2E, pose(POSE.idle(), { ex: 'sad', turn: .2, look: [.3, 0] }), { T, dir: 1, lit: 'duskLate' })] });
S(BT(130) + .9, { p: 'gas_road', cam: dolly([1150, 660, 1.2], [1220, 650, 1.35]), handheld: .4, screen: (lt, T) => { duskGrade(.7); fill('#203050', .12) },
  actors: (lt, T) => hordeOut('gas_road', T, { x0: -40, x1: 16, n: 14, t0: 3 }), over: (lt, T) => particles('dust', CLK, { n: 30, col: '255,235,210', a: .4 }) });
S(BT(131), { p: 'dsk_roof', flash: .25, cam: dolly(() => camOn('dsk_roof', 4.85, CR_Y, CR_Z + 1.1, 3.0), () => camOn('dsk_roof', 4.9, CR_Y, CR_Z + 1.15, 3.6)), over: duskOver('dsk_roof'), screen: duskScr(),
  actors: (lt, T) => [crAt('dsk_roof', CR_X1, T, { neck: .8, crouch: .5, face: .9, still: .8, tiltH: 12, look: [0, .6], eyeGlow: .9, breath: 1.3 })] });
S(BT(132), { p: 'dsk_city', cam: dolly([1200, 520, 1.2], [1200, 500, 1.4]), over: cityOver, screen: duskScr((lt, T) => sirenWash(CLK, .06)) });
S(BT(133), { p: 'dsk_up', cam: dolly([1250, 700, 1.2], [1250, 660, 1.55]), screen: duskScr(),
  over: (lt, T) => { duskOver('dsk_up')(lt, T); if (lt > 2.6) { const p = proj('dsk_up', 8.6, CR_Y + .2, CR_Z + .3), k = clamp((lt - 2.6) / .5); for (const dx of [-7, 7]) glowAt(p[0] + dx, p[1], 12, 'rgba(225,238,255,A)', .9 * k) } } });
S(BT(134), { p: 'dsk_city', cam: dolly([1200, 520, 1.4], [1200, 500, 1.5]), over: cityOver, nocap: 1, screen: (lt, T) => { duskGrade(.9); fill('#000', .55 * clamp(lt / .6)); titleCard(lt, null, 'FIM DO EPISÓDIO 2', { size: 130 }) } });
