// ===================== ROTEIRO, PARTE 2: blocos 38-71 (ataque, Arthur, mascara, suprimentos) =====================
const WIN_A = [[-1.75, 3.0, .85], [-.25, 3.0, .85], [-.25, 3.0, 2.05], [-1.75, 3.0, 2.05]];
// porta de madeira desenhada (fechando): q = [baixo-dobradica, baixo-livre, cima-livre, cima-dobradica], f = fracao fechada
function woodDoor(n, q, f) {
  const P = q.map(v => proj(n, ...v)), L = (a, b) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  const b2 = L(P[0], P[1]), t2 = L(P[3], P[2]);
  X.save(); X.beginPath(); X.moveTo(...P[0]); X.lineTo(...b2); X.lineTo(...t2); X.lineTo(...P[3]); X.closePath();
  const g = X.createLinearGradient(P[0][0], 0, b2[0], 0); g.addColorStop(0, '#4a3220'); g.addColorStop(1, '#6e4c30'); X.fillStyle = g; X.fill();
  X.strokeStyle = 'rgba(20,12,6,.8)'; X.lineWidth = 4; X.stroke(); X.restore();
}
const LAMP = (T, k = 1) => { const q = proj('arl_wideb', .3, .7, .95) };

// ------------------------------------------------------------ 38  algo se movendo la fora
S(BT(38), { p: 'arl_wide', cam: dolly([1300, 640, 1.15], [1250, 630, 1.3]),
  actors: (lt, T) => { const w = walkTo([-3.2, 3.8], [1.0, 3.8], T, 94.4, 96.4);
    return [behindGlass('arl_wide', WIN_A, 'zombie', w.p, pose(zwalk(w.ph)), T, { dir: 1, alpha: .75, blur: 2.5 }),
      ...livingDuo(T, { aP: pose(POSE.idle(), { ex: T > 94.2 ? 'scared' : 'worried', turn: sw(T, 94.2, -.4, .1), look: [sw(T, 94.2, 0, -1, .1), 0] }), eP: pose(T > 94.4 ? POSE.scared() : POSE.idle(), { ex: T > 94.2 ? 'scared' : 'worried', turn: sw(T, 94.2, .4, -.2) }) })] } });
// 39a  a macaneta comeca a girar
S(BT(39), { p: 'arl_door', cam: dolly([1200, 700, 1.3], [1260, 720, 1.7], eout), handheld: .3,
  over: (lt, T) => { const q = proj('arl_door', 3.42, .38, 1.0), r = pxm('arl_door', 3.42, .38) * .045; const a = T < 97.2 ? 0 : Math.sin((T - 97.2) * 5) * .7 * clamp((T - 97.2) * 2); knob(q[0], q[1], r, a, 1) },
  screen: (lt, T) => fill('#000', .1) });
// 39b  Arthur recua
S(98.9, { p: 'arl_two', cam: dolly([1350, 680, 1.3], [1250, 680, 1.4]),
  actors: (lt, T) => { const w = walkTo([1.6, 1.1], [.9, 1.5], T, 99.1, 100.1);
    return livingDuo(T, { aAt: w.p, aP: pose(POSE.defend(), { ex: 'scared', turn: .5, lean: -8 }), eP: pose(POSE.scared(), { ex: 'scared', turn: .5 }) }) } });
// 40a  "Fique quieto"
S(BT(40), { p: 'arl_cuA', cam: dolly([1200, 620, 1.2], [1200, 600, 1.35]),
  actors: (lt, T) => [A('arthur', [1.1, 1.5], pose(POSE.shh(), { ex: 'whisper', turn: -.2 }), { T, dir: 1, talk: [100.5, 101.1], lipk: .5 })] });
// 40b  antes que pudessemos reagir
S(101.6, { p: 'arl_two', cam: dolly([1100, 640, 1.2], [1000, 630, 1.4]), handheld: .9,
  actors: (lt, T) => livingDuo(T, { aP: pose(POSE.scared(), { ex: 'scared', turn: .5, look: [1, 0] }), eP: pose(POSE.scared(), { ex: 'scared', turn: .5, look: [1, 0] }) }),
  screen: (lt, T) => heartbeat(T, .5) });
// 41  algo atravessa a janela
const CRASH = 103.3;
S(BT(41), { p: 'arl_win', cam: dolly([1200, 650, 1.15], [1200, 640, 1.22]), handheld: .3 });
S(CRASH, { p: 'arl_winb', cam: dolly([1200, 650, 1.3], [1200, 660, 1.1], eout), flash: .25, shake: lt => Math.max(0, 1 - lt * 1.5),
  actors: (lt, T) => [A('zombie', [-1.0, 2.6 - eout(lt / .6) * .5], pose(POSE.lunge(), { turn: .1, air: 30 * Math.max(0, 1 - lt * 2), shake: .6 }), { T, dir: 1, z: .1 })],
  over: (lt, T) => { const q = proj('arl_winb', -1.0, 3.0, 1.45); shards(T, CRASH, q[0], q[1], { n: 60, k: 1.4, spread: 3.2, dir: -1.57 }); particles('dust', T, { n: 40 }) } });
// 42  criatura horrivel nos encontrou (camera baixa)
S(BT(42), { p: 'arl_lowb', cam: dolly([1200, 560, 1.1], [1200, 520, 1.35], eout), shake: () => .12,
  actors: (lt, T) => { const up = eout(clamp(lt / 1.2));
    return [A('zombie', [-.95, 2.3], pose(POSE.zombie(T * 2), { lean: lerp(55, 14, up), turn: .1, tilt: 18 * Math.sin(T * 1.5) }), { T, dir: 1, glow: ['rgba(140,255,80,.9)', .25 * Math.sin(T * 3) + .25, 0] })] },
  over: (lt, T) => particles('dust', T, { n: 30, col: '255,220,170' }) });
// 43  Arthur tenta fugir, a criatura ataca
const ATT = 109.9, AR_F = [1.5, .72], ZB_F = [1.15, 1.22], EPOT = [-2.05, 1.95], EHIT = [.55, 1.52];   // marcas fora da mesa de centro e da mesinha do vaso
S(BT(43), { p: 'arl_wideb', cam: dolly([1150, 650, 1.2], [1250, 660, 1.35]), shake: (lt, T) => T > ATT && T < ATT + .6 ? .8 : .1,
  actors: (lt, T) => { const aw = walkPath([[.2, 1.4], [1.15, 1.32], AR_F], T, 108.1, 109.6), zw = walkPath([[-.8, 2.2], [.3, 1.58], ZB_F], T, 108.0, ATT);   // contornam a mesa de centro
    const fall = clamp((T - ATT) / .35), out = [];
    if (fall <= 0) out.push(A('arthur', aw.p, pose(aw.moving ? walkPose(aw.ph * 1.3, 1, .4) : POSE.defend(), { ex: 'scared', turn: -.6 }), { T, dir: -1 }));
    else out.push(pivotA('arl_wideb', 'arthur', [...AR_F, 0], pose(POSE.defend(), { ex: 'pain', turn: -.3 }), T, lerp(0, 75, eout(fall)), 0, {}));
    out.push(A('zombie', zw.p, pose(T > ATT - .3 ? POSE.lunge() : zwalk(zw.ph * 1.4), { turn: .2, lean: T > ATT ? 40 : 18 }), { T, dir: 1 }));
    out.push(A('ethan', [-1.9, 1.2], pose(POSE.scared(), { ex: 'shock', turn: .5 }), { T, dir: 1, raw: 1 }));
    return out } });
// 44  vaso de flores na cabeca da criatura
const HIT = 112.58;
S(BT(44), { p: 'arl_wideb', cam: (lt, u) => lerp2([900, 620, 1.35], [1150, 640, 1.45], eio(u)), shake: (lt, T) => T > HIT && T < HIT + .5 ? 1 : .1,
  actors: (lt, T) => { const ew = walkTo([-1.9, 1.2], EPOT, T, 110.8, 111.5), ew2 = walkTo(EPOT, EHIT, T, 111.7, HIT - .1), at = T < 111.6 ? ew.p : ew2.p, mov = ew.moving || ew2.moving;
    const has = T > 111.45, sw = T < HIT - .35 ? 'swing0' : 'swing1';
    const ep = mov && T < 111.6 ? pose(walkPose(ew.ph, ew.k, .5), { ex: 'determined' }) : pose(has ? (T > 111.7 ? POSE[sw]() : POSE.idle()) : POSE.reach(), { ex: 'angry', turn: .5, hold: has && T < HIT + .05 ? 'pot' : null });
    const zf = clamp((T - HIT) / .4);
    return [pivotA('arl_wideb', 'arthur', [...AR_F, 0], pose(POSE.defend(), { ex: 'pain', turn: -.3 }), T, 75, 0, {}),
      zf > 0 ? pivotA('arl_wideb', 'zombie', [...ZB_F, 0], pose(POSE.zombie(T)), T, lerp(0, -80, eout(zf)), 0, {}) : A('zombie', ZB_F, pose(POSE.lunge(), { lean: 40, turn: .2 }), { T, dir: 1 }),
      A('ethan', at, ep, { T, dir: 1, raw: 1 })] },
  under: (lt, T) => { if (T < 111.45) { const q = proj('arl_wideb', -2.4, 2.45, .7); X.save(); X.translate(q[0], q[1]); const k = pxm('arl_wideb', -2.4, 2.45) / 285 * 1.75; X.scale(k * 2.4, k * 2.4); drawProp(X, 'pot', T, 1); X.restore() } },
  over: (lt, T) => { if (T > HIT) { const q = proj('arl_wideb', ZB_F[0], ZB_F[1], 1.5); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(q[0], q[1], 200, 'rgba(255,240,200,A)', .8 * (1 - clamp((T - HIT) / .3))); X.restore(); shards(T, HIT, q[0], q[1], { n: 30, k: .8 }) } } });
// 45  tempo para fugir
S(BT(45), { p: 'arl_hdoor', cam: dolly([1300, 660, 1.2], [1000, 650, 1.3]),
  actors: (lt, T) => { const a = [-1.5, 1.5], b = [-3.2, 1.8], w = walkTo(a, b, T, 113.7, 115.3, 1), d = sdir('arl_hdoor', a, b);
    const o = [.35, -.35];
    return [A('ethan', [w.p[0] + o[0], w.p[1] + o[1] * .3], pose(walkPose(w.ph, w.k, .6), { ex: 'scared', f: [70, 20] }), { T, dir: d, raw: 1 }),
      A('arthur', w.p, pose(walkPose(w.ph * .9, w.k, .3), { ex: 'pain', b: [70, 30] }), { T, dir: d })] } });

// ------------------------------------------------------------ 46-52  corredor: Arthur ferido
const ARH = [.2, .95], ETK = [-.5, .3];
S(BT(46), { p: 'arh_wide', cam: dolly([1150, 700, 1.15], [1150, 690, 1.3]),
  actors: (lt, T) => [A('arthur', ARH, pose(POSE.sitWall(), { ex: 'pain', turn: .3, sweat: 1, tilt: -8 }), { T, dir: 1 }),
    A('ethan', ETK, pose(POSE.kneel(), { ex: 'worried', turn: -.4 }), { T, dir: -1, raw: 1 })] });
S(BT(47), { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -.95, 1.2, .8, 1.1, 0), camOn('arh_cu', -.95, 1.2, .85, 1.24, 0), eio(u)),
  actors: (lt, T) => { const kn = eio(clamp((T - 117.0) / .6)), st = eio(clamp((T - 118.5) / .35)), pull = eout(clamp((T - 118.75) / .3));
    // Ethan se ajoelha, estende a mao para o ombro de Arthur; Arthur levanta a mao e o faz parar (Ethan recua)
    const ep = mixPose(mixPose(pose(POSE.idle()), pose(POSE.kneel(), { f: { to: [96, -58] } }), kn), pose(POSE.kneel(), { f: [40, 40], lean: -4 }), pull);
    return [A('arthur', [-1.3, 1.0], mixPose(pose(POSE.sitWall(), { ex: 'pain', turn: .4, tilt: -6 }), pose(POSE.sitWall(), { ex: 'pain', turn: .5, tilt: -2, f: [95, 75] }), st), { T, dir: 1 }),
      A('ethan', [-.6, 1.45], pose(ep, { ex: T > 118.8 ? 'shock' : 'worried', turn: -.5 }), { T, dir: -1, raw: 1 })] } });
S(BT(48), { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -.95, 1.2, .85, 1.17, 0), camOn('arh_cu', -1.05, 1.15, .9, 1.35, 0), eio(u)),
  actors: (lt, T) => [A('arthur', [-1.3, 1.0], pose(POSE.sitWall(), { ex: 'sorrow', turn: .4, tilt: -6 }), { T, dir: 1, talk: [119.7, 121.2] }),
    A('ethan', [-.6, 1.45], pose(POSE.kneel(), { ex: 'cry', tears: 1, turn: -.5, f: [40, 40], tilt: -6 + 3 * Math.sin(T * 5) }), { T, dir: -1, raw: 1 })] });
S(BT(49), { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -1.3, 1.0, .95, 1.56, 0), camOn('arh_cu', -1.3, 1.0, 1.0, 1.79, 0), eio(u)),
  actors: (lt, T) => [A('arthur', [-1.3, 1.0], pose(POSE.sitWall(), { ex: 'smile', turn: .3, tilt: -8, sweat: .6 }), { T, dir: 1, talk: [121.6, 123.7] })] });
S(BT(50), { p: 'arh_wide', cam: dolly([1150, 690, 1.25], [1000, 690, 1.3]),
  actors: (lt, T) => [A('arthur', ARH, pose(T > 126.2 ? POSE.point() : POSE.sitWall(), { ex: 'determined', turn: sw(T, 126.2, .3, .6), sit: 1, lb: [82, 6], lf: [72, 22] }), { T, dir: T > 126.2 ? -1 : 1, talk: [124.2, 125.5] }),
    A('ethan', ETK, pose(POSE.kneel(), { ex: 'cry', tears: .6, turn: sw(T, 126.4, -.4, .6) }), { T, dir: T > 126.4 ? -1 : -1, raw: 1 })] });
S(BT(51), { p: 'arh_end', cam: dolly([1200, 680, 1.12], [1200, 670, 1.25]),
  actors: (lt, T) => [A('arthur', ARH, pose(POSE.sitWall(), { ex: 'worried', turn: -.3 }), { T, dir: 1, talk: [127.85, 129.3] }),
    A('ethan', ETK, pose(POSE.kneel(), { ex: 'worried', turn: -.6, look: [-1, 0] }), { T, dir: -1, raw: 1 })] });
S(BT(52), { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -1.3, 1.0, .9, 1.25, 0), camOn('arh_cu', -1.3, 1.0, .9, 1.4, 0), eio(u)),
  actors: (lt, T) => [A('arthur', [-1.3, 1.0], pose(POSE.sitWall(), { ex: 'worried', turn: .4, tilt: -6, shake: T > 132.9 ? .8 : 0 }), { T, dir: 1, talk: [129.7, 132.9] })],
  over: (lt, T) => particles('spores', T, { n: 14, a: .5, seed: 7 }) });
// 53  pega a mascara e a bolsa no quarto
const ARB_E = [.3, .7];
S(BT(53), { p: 'arb_wide', cam: dolly([1250, 680, 1.12], [1150, 690, 1.25]),
  actors: (lt, T) => { const w = walkTo([1.05, -.35], ARB_E, T, 133.25, 134.6, 1), grab = T > 134.9;   // ja entra andando (antes: 7 quadros parado na pose de pegar)   // para ao lado da cama (nao dentro dela)
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k, .8), { ex: 'determined' }) : pose(grab ? POSE.hold2() : POSE.grabLow(), { ex: 'determined', turn: grab ? -.3 : .5, hold: grab ? 'mask' : null, holdB: grab ? 'bag' : null }), { T, dir: w.moving ? sdir('arb_wide', [1.05, -.35], ARB_E) : 1, raw: 1 })] } });
// 54  ao voltar, Arthur tremia
S(BT(54), { p: 'arh_wide', cam: dolly([1050, 690, 1.15], [1150, 690, 1.3]),
  actors: (lt, T) => { const w = walkTo([-2.0, 1.0], [-.7, .55], T, 136.0, 137.1);
    return [A('arthur', ARH, pose(POSE.sitWall(), { ex: 'pain', turn: .3, shake: T > 137.3 ? 1.2 : .3, inf: .1 }), { T, dir: 1 }),
      A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'worried', hold: 'mask', holdB: 'bag' }) : pose(POSE.idle(), { ex: 'shock', turn: .6, hold: 'mask', holdB: 'bag' }), { T, dir: 1, raw: 1 })] } });
// 55-56  o corpo mudando: virando um deles
S(BT(55), { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -1.3, 1.0, .9, 1.17, 0), camOn('arh_cu', -1.3, 1.0, .95, 1.48, 0), eio(u)),
  actors: (lt, T) => [A('arthur', [-1.3, 1.0], pose(POSE.sitWall(), { ex: 'pain', turn: .4, tilt: -6 + 10 * Math.sin(T * 6), shake: 1.4, inf: lerp(.15, .65, clamp(lt / 3.3)) }), { T, dir: 1 })],
  screen: (lt, T) => fill('#204010', .1 + .05 * Math.sin(T * 10)) });
S(BT(56), { p: 'arh_cu', cam: (lt, u) => lerp2(camOn('arh_cu', -1.3, 1.0, 1.0, 1.56, 0), camOn('arh_cu', -1.3, 1.0, 1.05, 1.95, 0), eout(u)), shake: lt => lt > 1.4 ? .5 : .15,
  actors: (lt, T) => [A('arthur', [-1.3, 1.0], pose(POSE.sitWall(), { turn: .2, tilt: lt > 1.4 ? 14 : -8 + 14 * Math.sin(T * 9), shake: lt < 1.4 ? 1.6 : .3, inf: lerp(.65, 1, clamp(lt / 1.4)), mouth: lt > 1.4 ? .7 : 0 }), { T, dir: 1, glow: ['rgba(150,255,90,.9)', .35, 0] })],
  screen: (lt, T) => fill('#204010', .14) });
// 57a  recua...
S(BT(57), { p: 'arh_wide', cam: dolly([1150, 690, 1.25], [1300, 690, 1.2]),
  actors: (lt, T) => { const w = walkTo([-.7, .55], [1.8, .1], T, 144.2, 145.3), up = clamp((T - 144.5) / .7);
    return [A('arthur', ARH, pose(up > .5 ? zwalk(T) : POSE.sitWall(), { inf: 1, sit: 1 - up }), { T, dir: 1, glow: ['rgba(150,255,90,.9)', .25, 0] }),
      A('ethan', w.p, pose(walkPose(-w.ph, w.k * .8), { ex: 'scared', turn: -.6, hold: 'mask', holdB: 'bag' }), { T, dir: -1, raw: 1 })] } });
// 57b  ...fecha a porta entre eles e corre
const HD = [[-3.47, 1.3, 0], [-3.47, 2.3, 0], [-3.47, 2.3, 2.1], [-3.47, 1.3, 2.1]];
S(145.3, { p: 'arl_hdoor', cam: dolly([900, 660, 1.4], [1100, 660, 1.2]), shake: (lt, T) => [145.95, 146.35].some(t => T > t && T < t + .25) ? .9 : .1,
  actors: (lt, T) => { const f = eio(clamp((T - 145.35) / .55)), z = A('arthur', [-3.9, 1.9], pose(POSE.lunge(), { inf: 1, turn: .2 }), { T, dir: 1, glow: ['rgba(150,255,90,.9)', .3, 0] });
    const P = HD.map(v => proj('arl_hdoor', ...v)); z.clip = () => { const L = (a, b) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; const b2 = L(P[0], P[1]), t2 = L(P[3], P[2]); X.moveTo(...b2); X.lineTo(P[1][0], P[1][1]); X.lineTo(P[2][0], P[2][1]); X.lineTo(...t2); X.closePath() };
    const w = walkPath([[-2.76, 1.52], [-.6, 1.45], [1.5, 1.45], [2.5, .8]], T, 146.6, 147.4, 1);   // corre entre a mesa de centro e o sofa ate a porta da frente
    if (T >= 146.6) return [z, A('ethan', w.p, pose(walkPose(w.ph, w.k, 1), { ex: 'scared' }), { T, dir: 1, raw: 1, front: 1 })];
    // o Ethan fica NA FRENTE da porta: pega a borda livre e a empurra ate fechar, andando junto com ela; fechada, escora a
    // porta com as duas maos e o corpo enquanto o Arthur bate do outro lado (os sustos de 145,95 e 146,35 fazem ele tremer)
    const ep = [lerp(-2.68, -2.76, f), lerp(.76, 1.52, f)], q = proj('arl_hdoor', ep[0], ep[1], 0), sc = pxm('arl_hdoor', ep[0], ep[1]) * 1.75 / 285;
    const edge = h => { const b2 = [lerp(P[0][0], P[1][0], f), lerp(P[0][1], P[1][1], f)], t2 = [lerp(P[3][0], P[2][0], f), lerp(P[3][1], P[2][1], f)]; return [lerp(b2[0], t2[0], h / 2.1), lerp(b2[1], t2[1], h / 2.1)] };
    const loc = (e, dx) => T_((e[0] - q[0]) / sc + dx, (e[1] - q[1]) / sc + 95), held = T > 145.92;
    const wp = walkPose(f * .77 / .98, clamp(4 * Math.min(f, 1 - f)));
    return [z, A('ethan', ep, pose(POSE.push(), { ex: 'scared', turn: .55, look: [1, 0], lean: held ? 20 : 12, b: loc(edge(.8), held ? -16 : -4), f: loc(edge(.98), held ? -2 : 0),
      lb: held ? [-24, 0] : f > .02 && f < .98 ? wp.lb : [-14, 0], lf: held ? [22, 0] : f > .02 && f < .98 ? wp.lf : [14, 0] }), { T, dir: 1, raw: 1, front: 1 })] },
  occ: (lt, T) => woodDoor('arl_hdoor', HD, eio(clamp((T - 145.35) / .55))) });

// ------------------------------------------------------------ 58-64  na rua: duvidas, mascara
const EM = [-7.4, 1.6];
function groundBag(n, w) {   // mochila largada no chao (mesma escala do personagem)
  const q = proj(n, w[0], w[1], 0), s = pxm(n, w[0], w[1]) * 1.75 / 285;
  X.save(); X.fillStyle = 'rgba(0,0,0,.35)'; X.filter = 'blur(4px)'; X.beginPath(); X.ellipse(q[0], q[1], 34 * s, 9 * s, 0, 0, 7); X.fill(); X.filter = 'brightness(.8)';
  X.translate(q[0], q[1] - 24 * s); X.scale(s, s); drawProp(X, 'bag', 0, 1); X.restore() }
const EMB = [-7.4 + .45, 1.6 + .15];
S(BT(58), { p: 'st_mid', cam: dolly(() => camOn('st_mid', ...EM, 1.0, 1.3), () => camOn('st_mid', ...EM, 1.1, 1.5)), under: () => groundBag('st_mid', EMB),
  actors: (lt, T) => [A('ethan', EM, pose(POSE.handsHead(), { ex: 'shock', shake: .4, holdB: null }), { T, raw: 1, br: 3.5 })],
  over: (lt, T) => particles('leaves', T, { n: 10 }) });
S(BT(59), { p: 'st_mid', cam: dolly(() => camOn('st_mid', ...EM, 1.3, 1.8), () => camOn('st_mid', ...EM, 1.35, 2.0)),
  actors: (lt, T) => [A('ethan', EM, pose(POSE.chin(), { ex: 'confused', turn: .3, holdB: 'bag' }), { T, raw: 1 })] });
S(BT(60), { p: 'st_lawn', pf: () => 'sepia(.85) contrast(1.1) brightness(.95)', cam: dolly([1150, 690, 1.35], [1000, 690, 1.4]),
  actors: (lt, T) => { const w = walkTo([-1.5, -10.8], [1.2, -10.8], lt, 0, 2.06); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { ex: 'worried' }), { T, dir: sdir('st_lawn', [-1.5, -10.8], [1.2, -10.8]), raw: 1 })] },
  screen: (lt, T) => { fill('#3a2a10', .12); if (hsh(Math.floor(T * 24)) > .85) fill('#fff', .06); vignette(.9) } });
S(BT(61), { p: 'st_mid', cam: dolly(() => camOn('st_mid', ...EM, 1.1, 1.4), () => camOn('st_mid', ...EM, 1.3, 1.7)),
  actors: (lt, T) => [A('ethan', EM, pose(POSE.idle(), { ex: 'worried', turn: .1 * Math.sin(T * 2), look: [Math.sin(T * 1.5), -1], holdB: 'bag', headY: -6 }), { T, raw: 1 })],
  over: (lt, T) => particles('spores', T, { n: 36, seed: 11 }) });
S(BT(62), { p: 'st_mid', cam: dolly(() => camOn('st_mid', ...EM, 1.2, 2.0), () => camOn('st_mid', ...EM, 1.25, 2.3)),
  actors: (lt, T) => [A('ethan', EM, pose(POSE.read(), { ex: T > 158.4 ? 'worried' : 'confused', turn: .2, look: [0, 1], headY: 8 }), { T, raw: 1 })],
  over: (lt, T) => particles('spores', T, { n: 16, seed: 12, a: .6 }) });
S(BT(63), { p: 'st_sky', cam: dolly([1220, 680, 1.12], [1260, 640, 1.28]),
  actors: (lt, T) => [A('ethan', [-16.6, -.7], pose(POSE.idle(), { back: 1, turn: 0, holdB: 'bag' }), { T, raw: 1 })],
  over: (lt, T) => particles('embers', T, { n: 40, area: [800, 100, 1600, 900] }) });
S(BT(64), { p: 'st_mid', cam: dolly(() => camOn('st_mid', ...EM, 1.4, 2.2), () => camOn('st_mid', ...EM, 1.3, 1.8)),
  actors: (lt, T) => { const m = clamp((T - 163.3) / 1.0);
    return [A('ethan', EM, pose(T < 164.5 ? POSE.maskOn() : POSE.fist(), { ex: T < 164.5 ? 'worried' : 'determined', mask: m, turn: .15 }), { T, raw: 1 })] } });

// ------------------------------------------------------------ 65-66  a familia (foto)
function familyCard(T, lt, o = {}) {
  const z = o.zoom || 1, cx = o.cx ?? .5;
  X.save(); X.fillStyle = '#0b0b0d'; X.fillRect(0, 0, W, H);
  const w = 1250 * z, h = 820 * z, x = W / 2 - w * cx, y = H / 2 - h / 2 - 30;
  X.save(); X.translate(W / 2, H / 2); X.rotate(-.015); X.translate(-W / 2, -H / 2);
  X.fillStyle = '#f4efe4'; X.shadowColor = 'rgba(0,0,0,.6)'; X.shadowBlur = 50; X.fillRect(x - 24, y - 24, w + 48, h + 110); X.shadowColor = 'transparent';
  drawFamilyPhoto(T, x, y, w, h);
  const lab = [['EMILY', .4, 166.8, '#e3679a'], ['NOAH', .52, 168.46, '#43a0f0'], ['LILY', .82, 168.96, '#ff7fbd'], ['MARGARET', .16, 172.0, '#9a86b8']];
  for (const [s, fx, t, c] of lab) { const a = clamp((T - t + .1) / .25); if (a <= 0) continue;
    const px = x + fx * w, py = y + h * .3 - 20 * (1 - eout(a));
    X.fillStyle = c; X.globalAlpha = a; X.beginPath(); X.moveTo(px, py + 42); X.lineTo(px - 12, py + 24); X.lineTo(px + 12, py + 24); X.fill(); X.globalAlpha = 1;
    text(s, px, py, { size: 52, font: 'Anton', w: 400, col: '#fff', a, stroke: 10, sc: c, ls: 3 }) }
  X.restore(); X.restore();
}
S(BT(65), { p: null, screen: (lt, T) => familyCard(T, lt, { zoom: lerp(1, 1.06, lt / 3.6) }) });
S(BT(66), { p: null, screen: (lt, T) => familyCard(T, lt, { zoom: lerp(1.1, 1.5, eio(lt / 2.3)), cx: lerp(.5, .2, eio(lt / 2.3)) }) });

// ------------------------------------------------------------ 67-71  suprimentos em casa
S(BT(67), { p: 'st_ethan', cam: dolly(() => camOn('st_ethan', -4.3, -9.5, 1.1, 1.3), () => camOn('st_ethan', -4.3, -11, 1.3, 1.5)),
  actors: (lt, T) => { const w = walkTo([-4.3, -8.3], [-4.3, -11.0], T, 173.4, 175.3);
    return [A('ethan', w.p, w.moving ? pose(walkPose(w.ph, w.k), { ex: 'determined', back: 1, turn: 0 }) : pose(POSE.idle(), { ex: 'determined', back: 1, turn: 0, holdB: 'bag' }), { T, raw: 0 })] } });
S(BT(68), { p: 'ete_open', cam: dolly([1200, 640, 1.2], [1200, 660, 1.35]),
  actors: (lt, T) => { const w = walkTo([0, 2.2], [.1, 1.1], T, 175.6, 177.7);
    // mao empurrando a borda da porta enquanto entra, depois solta e espia o comodo
    const hd = 1 - eio(clamp((T - 176.5) / .5)), wp = walkPose(w.ph, w.k * .6);
    return [A('ethan', w.p, pose(wp, POSE.crouchPeek(), { lb: wp.lb, lf: wp.lf, ex: 'worried', turn: lerp(.15, -.35, hd), look: [hd > .5 ? -1 : Math.sin(T * 2), 0],
      b: hd > .02 ? [lerp(-20, -95, hd), lerp(-10, -15, hd)] : POSE.crouchPeek().b }), { T, dir: 1 })] } });
S(BT(69), { p: 'etk_fridgeo', cam: dolly([1200, 650, 1.04], [1220, 640, 1.12]),
  actors: (lt, T) => [A('ethan', [.95, 1.75], pose(T < 178.9 ? POSE.reach() : POSE.hold2(), { ex: 'determined', turn: .7, hold: T > 178.9 ? 'bottle' : null, holdB: T > 179.2 ? 'can' : null }), { T, dir: 1, glow: ['rgba(220,240,255,.9)', .35, 60] })],
  over: (lt, T) => { const q = proj('etk_fridgeo', 1.75, 1.7, 1.0); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(q[0], q[1], 420, 'rgba(200,225,255,A)', .16); X.restore() } });
S(BT(70), { p: 'etk_wideo', cam: dolly([1150, 680, 1.15], [1150, 670, 1.3]),
  actors: (lt, T) => { const on = clamp((T - 181.6) / .7);
    return [A('ethan', [.4, .9], pose(on > 0 ? POSE.idle() : POSE.grabLow(), { ex: 'determined', turn: .4, pack: on, holdB: on > 0 ? null : 'bag' }), { T, dir: 1 })] },
  over: (lt, T) => { const q = proj('etk_wideo', .55, .9, .4); for (let i = 0; i < 5; i++) { const ph = clamp((T - 180.0 - i * .3) / .45); if (ph <= 0 || ph >= 1) continue;
    X.save(); X.translate(q[0] + 160 * (1 - ph), q[1] - 160 * Math.sin(ph * Math.PI)); X.rotate(ph * 6); X.fillStyle = ['#d33', '#3a8', '#46c', '#eb3', '#ddd'][i]; X.strokeStyle = INK; X.lineWidth = 3; X.fillRect(-12, -18, 24, 36); X.strokeRect(-12, -18, 24, 36); X.restore() } } });
S(BT(71), { p: 'st_leave', cam: dolly([1200, 690, 1.25], [1200, 680, 1.35]),
  actors: (lt, T) => { const w = walkTo([9, -2.4], [6.2, -2.0], lt, 0, 2.3); return [A('ethan', w.p, pose(walkPose(w.ph, 1), { back: 1, turn: 0 }), { T })] },
  over: (lt, T) => particles('leaves', T, { n: 16 }) });
