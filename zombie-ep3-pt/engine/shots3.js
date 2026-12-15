// ===================== EPISODIO 3, PARTE 3: blocos 74-126 (o gravador, a voz da mae, o alarme, as tres criaturas, o fim) =====================

// ============================================================ 74-78  no escuro: a gaveta, o gravador, a voz
const E3 = [5.75, -.4], D3 = [4.0, .25], M3 = [4.1, -1.15], EF3 = [4.2, -.5];
const REC_G = ['rgba(120,255,170,.9)', .22, 18];                 // brilho verde do LED do gravador no rosto
const PLAY_T = wtt('reproduzir', 204.6) + .25;                     // o polegar aperta o play
const recGlow = T => T > PLAY_T && T < BT(93) + .7 ? REC_G : undefined;
// luz de rosto nos closes no escuro: a lanterna do Marcos rebatida (e o LED verde quando o gravador toca)
const faceLight = (n, at, z = 1.55, a = .6, r = 620) => { const p = proj(n, at[0], at[1], z); return { x: p[0], y: p[1], r, a } };
const darkOver = (n, o = {}) => (lt, T) => { darkness(o.dk ?? .78, [...(o.torch ? [o.torch(lt, T)] : []), ...(o.lights ? o.lights(lt, T) : [])]); particles('dust', CLK, { n: 20, col: '220,230,255', a: .35 }); if (o.extra) o.extra(lt, T) };
const mBeam = (n, at, ang, dir = 1, sp = 15) => (lt, T) => torchBeam(n, at, dir, ang + 9 * Math.sin(CLK * .8) + 5 * Math.sin(CLK * 2.1), 1500, sp, .9);
// Ethan procurando no escuro
S(GAT('g_dark'), { p: 'hs_wide', cam: dolly([1350, 860, 1.15], [1300, 880, 1.3]), handheld: .5,
  // gancho: um arranhar no teto; a lanterna do Marcos sobe ate o forro e todos olham (nao ha nada)
  over: darkOver('hs_wide', { dk: .8, torch: (lt, T) => { const v = renv(CLK - tinv(HK.scrape) - .15, 1.2); return torchBeam('hs_wide', M_S, 1, lerp(-20 + 26 * Math.sin(CLK * .7), -58 + 6 * Math.sin(CLK * 2.3), v), 1600, 15, .9) } }),
  actors: (lt, T) => [A('ethan', lt < 1.6 ? E3 : WKpos([E3, [5.0, -1.3]], lt, 1.6, 3.0), lt < 1.6 ? pose(lt < .8 ? POSE.grabLow() : POSE.reach(), { ex: 'worried', turn: .25 }) : pose(walkPose((lt - 1.6) * 1.6, 1), { ex: 'worried', turn: -.4 }), { T, dir: lt < 1.6 ? 1 : -1 }),
    A('marcos', M_S, pose(POSE.torch(), { ex: 'stern', turn: .3, hold: 'flashlightOn' }), { T, dir: 1 }),
    A('daniel', D_S, pose(lt % 2 < 1 ? POSE.reach() : POSE.idle(), { ex: 'tired', turn: -.5, back: .6 }), { T, dir: -1 })] });
// a gaveta: a luz da lanterna acha o gravador e o cartao; a mao do Ethan os pega
const DRW = { rec: [3.13, -2.0, .535], card: [3.31, -1.97, .52] };
function drawerProps(n, lt) {
  const take = clamp((lt - 2.1) / .7), p = proj(n, ...DRW.rec), c = proj(n, ...DRW.card);
  const m = Math.hypot(...[0, 1].map(i => proj(n, DRW.rec[0] - .2, DRW.rec[1], DRW.rec[2])[i] - proj(n, DRW.rec[0] + .2, DRW.rec[1], DRW.rec[2])[i])) / .4;   // px por metro na horizontal
  if (take < .6) { X.save(); X.translate(c[0], c[1]); X.rotate(.35); const cw = m * .032, ch = m * .03; X.fillStyle = 'rgba(0,0,0,.4)'; X.fillRect(-cw / 2 + 4, -ch / 2 + 4, cw, ch);
    X.fillStyle = '#1b2a48'; X.fillRect(-cw / 2, -ch / 2, cw, ch); X.fillStyle = '#d9b44a'; X.fillRect(-cw * .35, -ch * .4, cw * .5, ch * .18); X.restore() }
  X.save(); X.translate(p[0] - take * m * .05, p[1] - take * m * .3); X.rotate(-.25 + take * .2);   // gravador deitado (cinza, visor, grade do alto-falante)
  const w = m * .072, h = m * .16 * .72; X.fillStyle = 'rgba(0,0,0,.5)'; X.beginPath(); X.ellipse(w * .15, h * .1, w * .72, h * .6, 0, 0, 7); X.fill();
  const g = X.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, '#5d6269'); g.addColorStop(.4, '#c3c8ce'); g.addColorStop(1, '#4f545b'); X.fillStyle = g; X.strokeStyle = '#141018'; X.lineWidth = 3;
  X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, w * .18); X.fill(); X.stroke();
  X.fillStyle = '#2a3a30'; X.fillRect(-w * .36, -h * .4, w * .72, h * .22); X.fillStyle = '#3a3f46'; for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { X.beginPath(); X.arc(-w * .27 + j * w * .18, -h * .05 + i * h * .09, w * .035, 0, 7); X.fill() }
  X.fillStyle = '#2c3036'; for (let j = 0; j < 3; j++) X.fillRect(-w * .3 + j * w * .22, h * .28, w * .16, h * .08);
  X.restore();
  // a mao e a manga do Ethan entram por baixo, a direita, pegam o gravador e saem
  const r = eio(clamp((lt - 1.2) / .9)) * (1 - eio(clamp((lt - 2.9) / .6))), hx = lerp(p[0] + m * .55, p[0] + m * .015, r) - take * m * .05, hy = lerp(p[1] + m * .5, p[1] + m * .01, r) - take * m * .3;
  if (r > .01) { X.save(); X.lineCap = 'round'; X.strokeStyle = '#2f4f7a'; X.lineWidth = m * .085; X.beginPath(); X.moveTo(hx + m * .7, hy + m * .65); X.lineTo(hx + m * .06, hy + m * .07); X.stroke();
    X.fillStyle = '#e8c4a2'; X.strokeStyle = '#141018'; X.lineWidth = 4; X.beginPath(); X.ellipse(hx, hy, m * .05, m * .04, -.7, 0, 7); X.fill(); X.stroke();
    X.beginPath(); X.ellipse(hx - m * .035, hy - m * .02, m * .02, m * .012, -.4, 0, 7); X.fill(); X.stroke(); X.restore() }
}
S(BT(75), { p: 'hs_drawer', cam: dolly([1220, 660, 1.12], [1290, 620, 1.4]), handheld: .3,
  over: (lt, T) => { drawerProps('hs_drawer', lt); const p = proj('hs_drawer', ...DRW.rec), s = eout(clamp(lt / .5)); darkness(.88, [{ x: p[0] + 40 * Math.sin(CLK * 1.1), y: p[1], r: 520 * s, a: .95 }, { beam: [2300, -100, 125, 1800, 9], a: .5 * s }]); particles('dust', CLK, { n: 22, col: '255,240,210', a: .5 }) } });
S(BT(76), { p: null, screen: (lt, T) => recUI(T, lt, { t0: PLAY_T, play: T > PLAY_T, s: lerp(.92, 1.0, eio(lt / 2.5)), ang: lerp(-10, -6, lt / 2.5) }) });
// reconheceu a voz: close do Ethan, a luz verde no rosto
S(BT(77), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.02, 1.16), handheld: .25,
  over: darkOver('hs_face', { dk: .82, lights: (lt, T) => [faceLight('hs_face', EF3, 1.5, .55, 700)] }),
  actors: (lt, T) => [A('ethan', EF3, pose(POSE.phone(), { ex: lt < 1.1 ? 'scared' : 'shock', turn: 0, hold: 'recorder', look: [0, .35] }), { T, dir: -1, glow: REC_G })] });
S(BT(78), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.18, 1.34), handheld: .2,
  over: darkOver('hs_face', { dk: .82, lights: (lt, T) => [faceLight('hs_face', EF3, 1.5, .55, 700)] }), screen: (lt, T) => fill('#f0e0c0', .5 * clamp((lt - 1.7) / .6)),
  actors: (lt, T) => [A('ethan', EF3, pose(POSE.phone(), { ex: lt < .9 ? 'shock' : 'sad', turn: 0, hold: 'recorder', look: [0, .2], tears: clamp((lt - 1) / 1.2) * .6 }), { T, dir: -1, glow: REC_G })] });

// ============================================================ 79-93  a voz da mae (lembranca em sepia, na mesma sala) cortada com o rosto do Ethan
// Margaret gravou a mensagem ali, de pe, perto da mesa, com o gravador junto da boca, olhando a porta de vez em quando
const MG = [4.2, -.45], MGW = [5.0, -.45];
const mgFx = (a = 1, g = 0) => (lt, T) => { memoryFx(T, a); if (g > 0) staticFx(T, .35 * g); vignette(.55) };
const mgLight = n => (lt, T) => { const p = proj(n, MG[0] + .3, MG[1] - .2, 1.0), f = .9 + .1 * Math.sin(CLK * 11); darkness(.55, [{ x: p[0], y: p[1], r: 900 * f, a: .9 }]); candleGlow(n, 5.6, -.95, .8, 1.3) };
const mgPose = (lt, o = {}) => pose(POSE.phone(), { ex: o.ex || 'worried', turn: o.turn ?? 0, hold: 'recorder', look: o.look || [0, .05], tears: o.tears || 0 });
// a mae olha para a porta (no fundo do quadro), com medo de ser ouvida
const doorGlance = (lt, at, d = .9) => { const k = clamp((lt - at) / .25) * (1 - clamp((lt - at - d) / .3)); return k };
const marg = (n, at, lt, T, o = {}) => { const g = o.glance != null ? doorGlance(lt, o.glance) : 0; return A('margaret', at, mgPose(lt, { ...o, turn: lerp(o.turn ?? 0, -.75, g), look: g > .5 ? [-.9, 0] : o.look }), { T, dir: -1, lit: 'memory', blur: o.blur }) };
S(BT(79), { p: 'hs_face~s', cam: push('hs_face~s', MG, 1.5, 1.02, 1.14), handheld: .2, fin: .25, over: mgLight('hs_face~s'), screen: mgFx(),
  actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'sorrow' })] });
// o rosto do Ethan (mesmo enquadramento da mae: corte casado)
const ethRec = (o = {}) => (lt, T) => [A('ethan', EF3, pose(o.p ? o.p(lt) : POSE.phone(), { ex: o.ex || 'sad', turn: 0, hold: 'recorder', look: o.look || [0, .25], tears: o.tears ?? .7, headY: o.headY || 0 }), { T, dir: -1, glow: REC_G })];
const ethDark = (o = {}) => darkOver('hs_face', { dk: .82, lights: (lt, T) => [faceLight('hs_face', EF3, 1.5, .55, 700)], extra: o.extra });
S(BT(80), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.14, 1.25), handheld: .2, over: ethDark(), actors: ethRec({ ex: 'sad', tears: .7 }) });
S(BT(81), { p: 'hs_wide~s', cam: dolly(() => camOn('hs_wide~s', ...MGW, 1.2, 1.5), () => camOn('hs_wide~s', ...MGW, 1.25, 1.75)), handheld: .2, over: mgLight('hs_wide~s'), screen: mgFx(),
  actors: (lt, T) => [marg('hs_wide~s', MGW, lt, T, { ex: 'sorrow', turn: .3, glance: 1.6 })] });
S(BT(82), { p: 'hs_face~s', cam: push('hs_face~s', MG, 1.5, 1.14, 1.25), handheld: .2, over: mgLight('hs_face~s'), screen: mgFx(),
  actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'sad', tears: .3 })] });
S(BT(83), { p: 'hs_face~s', cam: push('hs_face~s', MG, 1.5, 1.27, 1.43), handheld: .2, over: mgLight('hs_face~s'), screen: mgFx(),
  actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'determined', glance: .2 })] });
// Ethan se aproxima do aparelho
const M84 = [4.95, -1.85];   // Marcos fora da linha da camera ate o Ethan
S(BT(84), { p: 'hs_wide', cam: dolly(() => camOn('hs_wide', 5.3, -.45, 1.35, 1.45), () => camOn('hs_wide', 5.3, -.45, 1.4, 1.85)), handheld: .25,
  over: darkOver('hs_wide', { dk: .7, torch: (lt, T) => torchBeam('hs_wide', M84, 1, -8, 1500, 14, .8), lights: (lt, T) => [faceLight('hs_wide', [5.3, -.45], 1.45, .8, 520)] }),
  actors: (lt, T) => [A('ethan', [5.3, -.45], pose(POSE.phone(), { ex: 'sad', turn: .35, hold: 'recorder', lean: 10 * eio(clamp(lt / 1.6)), headY: 6 * eio(clamp(lt / 1.6)), look: [.3, .5] }), { T, dir: 1, glow: REC_G }),
    A('marcos', M84, pose(POSE.torchLow(), { ex: 'sad', turn: .3, hold: 'flashlightOn' }), { T, dir: 1 }), A('daniel', [4.7, .55], pose(POSE.idle(), { ex: 'sorrow', turn: .3, look: [.5, .1] }), { T, dir: 1 })] });
// "Encontre Emily e as criancas": a foto da familia
S(BT(85), { p: 'hs_face~s', cam: push('hs_face~s', MG, 1.5, 1.18, 1.31), handheld: .2, over: mgLight('hs_face~s'), screen: (lt, T) => { mgFx()(lt, T); const k = clamp((lt - 1.1) / .35);
    if (k > 0) { fill('#000', .55 * k); X.save(); X.translate(W / 2, H / 2); X.rotate(-.04); const s = lerp(.94, 1.04, clamp((lt - 1.1) / 1.4)); X.scale(s, s); X.globalAlpha = k;
      X.fillStyle = '#f4ecd8'; X.fillRect(-420, -300, 840, 600); drawFamilyPhoto(T, -390, -270, 780, 500); X.restore(); memoryFx(T, .5 * k); vignette(.6 * k) } },
  actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'cry', tears: .6 })] });
S(BT(86), { p: 'hs_wide~s', cam: dolly(() => camOn('hs_wide~s', ...MGW, 1.25, 1.7), () => camOn('hs_wide~s', ...MGW, 1.3, 2.0)), handheld: .25, over: mgLight('hs_wide~s'), screen: mgFx(),
  actors: (lt, T) => [marg('hs_wide~s', MGW, lt, T, { ex: 'determined', turn: .3, glance: 1.4 })] });
// "O GWT nao esta apenas transformando pessoas": as fotos do arquivo; "algumas criaturas estao mudando": a criatura da rua estreita
S(BT(87), { p: null, screen: (lt, T) => { gwtUI(T, lt, { mode: 'grid', t0: -3, s: lerp(1.05, 1.18, lt / 3.7), glitch: .15 }); memoryFx(T, .35) } });
S(BT(88), { ref: CRN_T.snap - .6, rate: .35, zoom: 1.05, push: .2, flash: .1 });
S(BT(89), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.25, 1.41), handheld: .2, over: ethDark(), screen: (lt, T) => heartbeat(CLK, .6), actors: ethRec({ ex: 'scared', tears: .8, look: [0, 0] }) });
// interferencia
S(BT(90), { p: null, screen: (lt, T) => recUI(T, lt, { t0: PLAY_T, play: 1, s: lerp(1.0, 1.08, lt / 3), glitch: clamp((lt - .3) / .5) * (.6 + .4 * Math.sin(CLK * 9)) }) });
S(BT(91), { p: 'hs_face~s', cam: push('hs_face~s', MG, 1.5, 1.36, 1.45), handheld: .35, over: mgLight('hs_face~s'), screen: mgFx(1, .9),
  actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'cry', tears: .7, look: [0, 0] })] });
S(BT(92), { p: 'hs_face~s', cam: dolly(() => camOn('hs_face~s', MG[0], MG[1], 1.5, 1.45), () => camOn('hs_face~s', MG[0], MG[1], 1.5, 1.63)), handheld: .4, over: mgLight('hs_face~s'),
  screen: (lt, T) => { mgFx(1, .6 + .4 * clamp((lt - 2.4) / .6))(lt, T); fill('#000', clamp((lt - 2.9) / .3)) },
  actors: (lt, T) => [marg('hs_face~s', MG, lt, T, { ex: 'determined', tears: .7, look: [0, 0], glance: 2.3 })] });
// a gravacao terminou: o LED apaga
S(BT(93), { p: null, screen: (lt, T) => recUI(T, lt, { t0: PLAY_T, play: lt < .7, ledOff: lt > 1.0, s: lerp(1.08, 1.14, lt / 2), glitch: lt < .5 ? .5 * (1 - lt / .5) : 0 }) });
// depois da pausa g_after
S(GAT('g_after'), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.36, 1.49), handheld: .2, over: ethDark(), screen: (lt, T) => vignette(.5),
  actors: ethRec({ ex: 'cry', tears: 1, look: [0, .4] }) });
S(BT(95), { p: 'hs_face', cam: dolly(() => camOn('hs_face', ...D3, 1.6, 1.1, -60), () => camOn('hs_face', ...D3, 1.6, 1.23, -60)), handheld: .6,
  over: darkOver('hs_face', { dk: .78, lights: (lt, T) => [faceLight('hs_face', D3, 1.55, .5, 600)] }),
  actors: (lt, T) => [A('daniel', D3, pose(lt < 1 ? POSE.idle() : POSE.point(), { ex: 'scared', turn: -.25, look: [-.4, 0] }), { T, dir: -1 }),
    A('ethan', [5.3, -.85], pose(POSE.phone(), { ex: 'cry', turn: -.6, hold: 'recorder' }), { T, dir: -1, blur: 7, k: .55 })] });

// ============================================================ 96-104  o alarme, a mensagem automatica, a decisao
const AL_T = BT(96) + .2, AMB = [[-1.23, -6, 2.55], [-1.23, 6, 2.55]];
const alarmK = T => clamp((T - AL_T) / .25);
const amberOver = (n, o = {}) => (lt, T) => { const k = alarmK(T); if (o.dk) darkness(o.dk * (1 - .35 * k * Math.pow(.5 + .5 * Math.sin(CLK * 2.4 * Math.PI), 2)), o.lights ? o.lights(lt, T) : []); if (o.pts) amberAlarm(n, CLK, k, o.pts); particles('dust', CLK, { n: 24, col: '255,190,120', a: .4 }) };
const amberScr = (k0 = 1, extra) => (lt, T) => { amberWash(CLK, alarmK(T) * k0); if (extra) extra(lt, T) };
S(BT(96), { p: 'hc_corr', cam: dolly([1200, 640, 1.12], [1200, 600, 1.4]), handheld: .5, shake: (lt, T) => T > AL_T && T < AL_T + .5 ? .35 : 0,
  over: amberOver('hc_corr', { dk: .72, pts: AMB, lights: (lt, T) => [{ x: 1200, y: 420, r: 300, a: .3 * flick(CLK) }] }), screen: amberScr() });
S(BT(97), { p: 'hs_wide', cam: dolly(() => camOn('hs_wide', 4.9, -.2, 1.6, 1.3), () => camOn('hs_wide', 4.9, -.2, 1.8, 1.45)), handheld: .5,
  over: amberOver('hs_wide', { dk: .7, lights: (lt, T) => [torchBeam('hs_wide', M3, -1, -60, 1500, 14, .8)] }), screen: amberScr(.8),
  actors: (lt, T) => [A('ethan', E3, pose(POSE.phone(), { ex: 'scared', turn: -.3, hold: 'recorder', look: [-.4, -.9] }), { T, dir: -1 }),
    A('daniel', [4.6, .55], pose(POSE.idle(), { ex: 'scared', turn: .2, look: [0, -1] }), { T, dir: 1 }), A('marcos', M3, pose(POSE.torch(), { ex: 'stern', turn: -.2, hold: 'flashlightOn', look: [0, -.9] }), { T, dir: -1 })] });
// a voz automatica: o corredor vazio piscando, os rostos sob a luz ambar
S(BT(98), { p: 'hc_run', cam: dolly([1200, 560, 1.2], [1200, 540, 1.38]), handheld: .3, over: amberOver('hc_run', { dk: .7, pts: AMB }), screen: amberScr() });
S(BT(99), { p: 'hs_face', cam: dolly(() => camOn('hs_face', ...D3, 1.6, 1.06, 150), () => camOn('hs_face', ...D3, 1.6, 1.19, 120)), handheld: .4,
  over: amberOver('hs_face', { dk: .72, lights: (lt, T) => [faceLight('hs_face', D3, 1.55, .5, 600), faceLight('hs_face', M3, 1.55, .45, 600)] }), screen: amberScr(.9),
  actors: (lt, T) => [A('daniel', D3, pose(POSE.idle(), { ex: 'worried', turn: -.4, look: [-.7, -.3] }), { T, dir: -1 }), A('marcos', M3, pose(POSE.torchLow(), { ex: 'suspicious', turn: -.2, hold: 'flashlightOn', look: [0, -.8] }), { T, dir: -1 })] });
S(BT(100), { p: 'hs_face', cam: dolly(() => camOn('hs_face', ...M3, 1.6, 1.15, 60), () => camOn('hs_face', ...M3, 1.6, 1.36, 60)), handheld: .35,
  over: amberOver('hs_face', { dk: .72, lights: (lt, T) => [faceLight('hs_face', M3, 1.55, .5, 600)] }), screen: amberScr(.9),
  actors: (lt, T) => [A('marcos', M3, pose(POSE.torchLow(), { ex: 'stern', turn: -.35, hold: 'flashlightOn', look: [.6, 0] }), { T, dir: -1 }), A('daniel', D3, pose(POSE.idle(), { ex: 'worried', turn: -.4 }), { T, dir: -1, blur: 4 })] });
S(BT(101), { p: 'hs_face', cam: dolly(() => camOn('hs_face', ...EF3, 1.3, 1.02), () => camOn('hs_face', ...EF3, 1.4, 1.09)), handheld: .35,
  over: amberOver('hs_face', { dk: .72, lights: (lt, T) => [faceLight('hs_face', EF3, 1.45, .55, 700)] }), screen: amberScr(.9),
  actors: (lt, T) => [A('ethan', EF3, pose(lt < 1.4 ? POSE.phone() : POSE.pocket(), { ex: 'determined', turn: 0, hold: lt < 1.8 ? 'recorder' : null, look: [0, .6], tears: .5 }), { T, dir: -1 })] });
S(BT(102), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.16, 1.29), handheld: .3,
  over: amberOver('hs_face', { dk: .72, lights: (lt, T) => [faceLight('hs_face', EF3, 1.5, .55, 700)] }), screen: amberScr(.9),
  actors: (lt, T) => [A('ethan', EF3, pose(POSE.fist(), { ex: 'determined', turn: 0, look: [0, 0], tears: .4 }), { T, dir: -1 })] });
S(BT(103), { p: 'hs_face', cam: push('hs_face', EF3, 1.55, 1.31, 1.49), handheld: .3,
  over: amberOver('hs_face', { dk: .72, lights: (lt, T) => [faceLight('hs_face', EF3, 1.5, .55, 700)] }), screen: amberScr(.9, (lt, T) => vignette(.35)),
  actors: (lt, T) => [A('ethan', EF3, pose(POSE.idle(), { ex: 'determined', turn: 0, look: [0, 0], tears: .3 }), { T, dir: -1 })] });
// os tres correm pelo corredor (em direcao a camera)
const RUNC = [[.3, -3.5], [.1, 1.5], [0, 6.5]];
S(BT(104), { p: 'hc_run', cam: dolly([1200, 640, 1.15], [1200, 700, 1.35]), handheld: .9, over: amberOver('hc_run', { dk: .55, pts: AMB }), screen: amberScr(),
  actors: (lt, T) => [WK('hc_run', 'marcos', RUNC.map(p => [p[0] + .45, p[1] + 1.2]), lt, 0, 2.6, T, { run: 1, ex: 'stern', wp: { hold: 'flashlightOn' } }),
    WK('hc_run', 'ethan', RUNC, lt, 0, 2.8, T, { run: 1, ex: 'determined' }), WK('hc_run', 'daniel', RUNC.map(p => [p[0] - .5, p[1] - .9]), lt, 0, 2.9, T, { run: 1, ex: 'scared' })] });

// ============================================================ 105-112  a saida; as tres criaturas no predio em frente
const HX = { e: [22.3, 8.9], d: [21.4, 8.2], m: [23.7, 8.6] };
const exitOver = n => (lt, T) => { particles('dust', CLK, { n: 26, col: '190,205,255', a: .32 }); amberAlarm(n, CLK, .5, [[20.24, 14, 2.8]]) };
S(BT(105), { p: 'hp_look', cam: dolly(() => camOn('hp_look', 21.3, 12.4, 1.4, 1.2), () => camOn('hp_look', 21.8, 11.0, 1.4, 1.3)), handheld: .8, under: (lt, T) => doorSwing('hp_look', SVD, 82, '#06070a'),
  over: exitOver('hp_look'), screen: hpScr(.85),
  actors: (lt, T) => [WK('hp_look', 'marcos', [[20.6, 13.9], [21.4, 11.6], HX.m], lt, 0, 2.3, T, { run: .9, ex: 'stern', wp: { hold: 'flashlight' } }),
    WK('hp_look', 'ethan', [[20.5, 14.0], [21.6, 11.0], HX.e], lt, .3, 2.5, T, { run: .9, ex: 'determined' }), WK('hp_look', 'daniel', [[20.5, 14.0], [21.2, 10.8], HX.d], lt, .6, 2.6, T, { run: .9, ex: 'scared' })] });
// Ethan para e olha o predio em frente
S(BT(106), { p: 'hp_exit', cam: dolly(() => camOn('hp_exit', ...HX.e, 1.4, 1.15, 150), () => camOn('hp_exit', ...HX.e, 1.9, 1.1, 150, -120)), handheld: .4, over: exitOver('hp_exit'), screen: hpScr(.9),
  actors: (lt, T) => [A('ethan', HX.e, pose(POSE.idle(), { ex: lt < .8 ? 'determined' : 'scared', turn: .1, look: [0, lerp(-.2, -1, eio(clamp((lt - .6) / .8)))], back: lt < 1.3 ? .4 : 0 }), { T, dir: -1 }),
    A('daniel', HX.d, pose(POSE.panting(), { ex: 'tired', turn: .2 }), { T, dir: -1, blur: 2 }), A('marcos', HX.m, pose(POSE.torchLow(), { ex: 'stern', turn: -.2, hold: 'flashlight' }), { T, dir: 1, blur: 2 })] });
// as tres no telhado (a primeira na beirada; as outras sobem por tras)
const C3 = [[24.0, -8.03, 0], [22.5, -8.7, 1], [26.0, -8.7, 2]], C3_T = { rise: wtt('silhuetas', 289.6) - .6, gone: BT(111) + .4 };
const roofOcc = n => occDepth(n, [[17, 31, -20, -8.0, 0, 11.4], [23.7, 27.3, -12.1, -9.5, 11.4, 13.8]]);
function cr3(n, T, i, o = {}) {
  const [x, y, k] = C3[i], up = k == 0 ? 1 : eio(clamp((T - C3_T.rise - (k - 1) * .5) / 1.6)), g = eio(clamp((T - C3_T.gone - k * .45) / 1.6));
  const gx = [0, -.9, .9][k], gy = 2.6;   // recuam para tras da casa de maquinas
  return crAt3(n, x + gx * g, y - gy * g, 11.4 - .9 * (1 - up), T, { neck: .7 - .2 * g, crouch: .35 + .3 * g, still: .9, face: k == 0 ? .85 : .6, look: [0, .8], eyeGlow: .8, k: g > 0 && g < 1 ? .4 : 0, ph: g * 1.6 + k,
    tiltH: [0, 8, -10][k] * Math.sin(CLK * .4 + k), breath: 1, ...o }, { dir: k == 2 ? -1 : 1 });
}
const roofEyes = (n, T, k = 1) => eyeGlints(n, C3.map(([x, y, kk]) => [x, y, 11.4 + .62 - .9 * (kk == 0 ? 0 : 1 - eio(clamp((T - C3_T.rise - (kk - 1) * .5) / 1.6)))]), k);
S(BT(107), { p: 'hp_roof', cam: dolly(() => camOn('hp_roof', 24.0, -8.03, 11.6, 1.2), () => camOn('hp_roof', 24.0, -8.03, 11.8, 1.5)), handheld: .3, occ: roofOcc('hp_roof'), over: hpOver('hp_roof'), screen: hpScr(.9),
  actors: (lt, T) => [cr3('hp_roof', T, 0)] });
S(BT(108), { p: 'hp_roof', cam: dolly(() => camOn('hp_roof', 24.0, -8.4, 11.7, 1.25), () => camOn('hp_roof', 24.0, -8.4, 11.8, 1.05)), handheld: .3, occ: roofOcc('hp_roof'), over: hpOver('hp_roof'), screen: hpScr(.9, (lt, T) => heartbeat(CLK, .5)),
  actors: (lt, T) => [0, 1, 2].map(i => cr3('hp_roof', T, i)) });
S(BT(109), { p: 'hp_exit', cam: dolly(() => camOn('hp_exit', 24.0, -8.4, 12, 1.6, 0, 100), () => camOn('hp_exit', 24.0, -8.4, 12, 1.9, 0, 120)), handheld: .35, occ: roofOcc('hp_exit'), over: (lt, T) => { exitOver('hp_exit')(lt, T); roofEyes('hp_exit', T, .7) }, screen: hpScr(.9, (lt, T) => heartbeat(CLK, .7)),
  actors: (lt, T) => [0, 1, 2].map(i => cr3('hp_exit', T, i)) });
// depois da pausa g_three: Marcos percebe; "estamos cercados?"
S(GAT('g_three'), { p: 'hp_exit', cam: dolly(() => camOn('hp_exit', ...HX.m, 1.5, 1.35), () => camOn('hp_exit', ...HX.m, 1.5, 1.5)), handheld: .4, over: exitOver('hp_exit'), screen: hpScr(.9),
  actors: (lt, T) => [A('marcos', HX.m, pose(POSE.torchLow(), { ex: 'scared', turn: .2, hold: 'flashlight', look: [0, -1] }), { T, dir: 1 }), A('ethan', HX.e, pose(POSE.idle(), { ex: 'scared', turn: .1, look: [0, -1] }), { T, dir: -1, blur: 4 })] });
S(BT(110), { p: 'hp_exit', cam: push('hp_exit', HX.m, 1.5, 1.55, 1.85), handheld: .45, over: exitOver('hp_exit'), screen: hpScr(.9, (lt, T) => heartbeat(CLK, .5)),
  actors: (lt, T) => [A('marcos', HX.m, pose(POSE.torchLow(), { ex: 'scared', turn: .45, hold: 'flashlight', look: [-.8, -.4] }), { T, dir: 1 })] });
S(BT(111), { p: 'hp_roof', cam: dolly(() => camOn('hp_roof', 24.0, -8.4, 11.8, 1.1), () => camOn('hp_roof', 24.5, -9.0, 11.8, 1.25)), handheld: .3, occ: roofOcc('hp_roof'), over: hpOver('hp_roof'), screen: hpScr(.9),
  actors: (lt, T) => [0, 1, 2].map(i => cr3('hp_roof', T, i)) });
S(BT(112), { p: 'hp_exit', cam: dolly(() => camOn('hp_exit', 23.0, 8.7, 1.6, 1.15, 0, -200), () => camOn('hp_exit', 23.0, 8.7, 1.6, 1.08, 0, -260)), handheld: .35, occ: roofOcc('hp_exit'), over: exitOver('hp_exit'), screen: hpScr(.9),
  actors: (lt, T) => [...[0, 1, 2].map(i => cr3('hp_exit', T, i)), A('ethan', HX.e, pose(POSE.idle(), { ex: 'scared', turn: .1, look: [0, -1], back: .5 }), { T, dir: -1 }),
    A('daniel', HX.d, pose(POSE.idle(), { ex: 'scared', turn: .2, look: [0, -1], back: .4 }), { T, dir: -1 }), A('marcos', HX.m, pose(POSE.torchLow(), { ex: 'scared', turn: -.1, hold: 'flashlight', look: [0, -1], back: .4 }), { T, dir: 1 })] });

// ============================================================ 113-126  naquela noite... (o fim)
// os tres se afastam do hospital
const LEAVE = [[-1.5, 4.0], [-4.5, 3.1], [-8, 2.0]];
S(BT(113), { p: 'hp_arrive', cam: dolly([760, 860, 1.2], [560, 900, 1.32]), handheld: .3, over: hpOver('hp_arrive'), screen: hpScr(1, (lt, T) => fill('#000', .25 * (1 - clamp(lt / 1)))),
  actors: (lt, T) => [WK('hp_arrive', 'ethan', LEAVE, lt + .5, 0, 7.5, T, { ex: 'sorrow' }), WK('hp_arrive', 'daniel', LEAVE.map(p => [p[0] + .9, p[1] + .7]), lt + .5, .2, 7.8, T, { ex: 'tired' }),
    WK('hp_arrive', 'marcos', LEAVE.map(p => [p[0] - .7, p[1] + .8]), lt + .5, .1, 7.4, T, { ex: 'stern', wp: { hold: 'flashlight' } })] });
// lampejos do que ele descobriu: o projeto, o laboratorio, as criaturas, a familia
S(wtt('descobriu', 303.4) - .1, { ref: GWT_ON + .3, rate: .5, zoom: 1.04, push: .1, flash: .12 });
S(BT(115), { p: null, screen: (lt, T) => { recUI(T, lt + 3, { ledOff: 1, s: lerp(1.0, 1.1, lt / 2.9), ang: -4 }); fill('#000', .2) } });
S(BT(116), { ref: TZ.photo + .2, rate: .5, zoom: 1.03, push: .15, flash: .12 });
S(BT(117), { p: null, screen: (lt, T) => { fill('#0b0908', 1); X.save(); X.translate(W / 2, H / 2); X.rotate(-.03); const s = lerp(1.0, 1.25, eio(lt / 3.6)); X.scale(s, s);
    X.fillStyle = '#f4ecd8'; X.fillRect(-470, -330, 940, 660); drawFamilyPhoto(T, -440, -300, 880, 560); X.restore(); memoryFx(T, .55); vignette(.65); fill('#000', .3 * clamp((lt - 3.2) / .4)) } });
// a pergunta: o Ethan caminhando; a criatura observando do alto
const WAY = [[-.5, -4.4], [4, -4.5], [8, -4.6], [13, -4.7], [24, -5.1]];
const WAY2 = [[11.2, 4.7], [13.5, 3.6], [15.8, 2.7]];
S(BT(118), { p: 'n1_exit', cam: dolly([1000, 860, 1.15], [1080, 820, 1.28]), handheld: .35, occ: truckOcc3('n1_exit'), over: nightOver('n1_exit'), screen: nightScr(1),
  actors: (lt, T) => [WK('n1_exit', 'marcos', WAY.map(p => [p[0] + .9, p[1] + .35]), lt, 0, 24.5, T, { ex: 'stern', wp: { hold: 'flashlight', back: .7 } }), WK('n1_exit', 'ethan', WAY, lt, 0, 25, T, { ex: 'sorrow', wp: { back: .5 } }),
    WK('n1_exit', 'daniel', WAY.map(p => [p[0] - .4, p[1] + .7]), lt, .2, 25.4, T, { ex: 'tired', wp: { back: .5 } })] });
// a criatura segue pela beirada do telhado
const CRF = { x0: 1.0, x1: 9.0, t0: BT(124) + .9 };
const crFollow = (n, T, o = {}) => { const u = clamp((T - CRF.t0) / 4.2), x = lerp(CRF.x0, CRF.x1, u), mv = u > 0 && u < 1;
  return crAt3(n, x, 8.03, 11.4, T, { neck: .7, crouch: mv ? .45 : .3, still: mv ? .2 : .92, face: o.face ?? .4, look: o.look || [.6, .8], eyeGlow: .8, k: mv ? .45 : 0, ph: u * 6, run: 0, breath: 1, ...o }, { dir: 1 }) };
S(BT(119), { p: 'n1_roof', cam: dolly(() => camOn('n1_roof', CRF.x0, 8.03, 11.8, 1.3), () => camOn('n1_roof', CRF.x0, 8.03, 11.9, 1.6)), handheld: .25, over: nightOver('n1_roof', { extra: (lt, T) => eyeGlints('n1_roof', [[CRF.x0 + .25, 8.03, 12.0]], .5) }), screen: nightScr(1),
  actors: (lt, T) => [crFollow('n1_roof', T, { face: .3, look: [.9, .9] })] });
S(BT(120), { p: 'n1_wide', cam: dolly([1200, 690, 1.0], [1180, 820, 1.18]), handheld: .3, occ: truckOcc3('n1_wide'), over: nightOver('n1_wide'), screen: nightScr(1),
  actors: (lt, T) => [crFollow('n1_wide', T), WK('n1_wide', 'ethan', WAY2, lt, 0, 11, T, { ex: 'sorrow' }), WK('n1_wide', 'daniel', WAY2.map(p => [p[0] - .7, p[1] + .5]), lt, .2, 11.3, T, { ex: 'tired' }),
    WK('n1_wide', 'marcos', WAY2.map(p => [p[0] + .8, p[1] - .3]), lt, 0, 10.8, T, { ex: 'stern', wp: { hold: 'flashlight' } })] });
// "a caca-los?": a cabeca vira para a camera
const HUNT_T = wtt('caçá-los', 325.1);
S(BT(121), { p: 'n1_roof', cam: (lt, u) => camOn('n1_roof', CRF.x0, 8.03, 12.0, lerp(1.8, 2.4, eout(clamp((BT(121) + lt - HUNT_T) / .3)))), handheld: .2, over: nightOver('n1_roof'), screen: nightScr(1, (lt, T) => heartbeat(CLK, .8)),
  actors: (lt, T) => [crFollow('n1_roof', T, { face: lerp(.3, 1, clamp((T - HUNT_T) / .2)), look: [lerp(.9, 0, clamp((T - HUNT_T) / .2)), .3], eyeGlow: 1 })] });
const E_END = [8.4, -2.9];
S(wtt('eu', 326.2) - .15, { p: 'n1_faces', cam: push('n1_faces', E_END, 1.5, 1.3, 1.55), handheld: .3, over: nightOver('n1_faces'), screen: nightScr(1),
  actors: (lt, T) => [A('ethan', E_END, pose(POSE.idle(), { ex: 'determined', turn: .3, look: [.2, 0], tears: .3 }), { T, dir: 1 })] });
S(BT(122), { p: 'n1_faces', cam: push('n1_faces', E_END, 1.55, 1.6, 2.0), handheld: .3, over: nightOver('n1_faces'), screen: nightScr(1, (lt, T) => vignette(.3)),
  actors: (lt, T) => [A('ethan', E_END, pose(POSE.fist(), { ex: 'determined', turn: .25, look: [.1, 0] }), { T, dir: 1 })] });
// Ethan ainda nao sabia... mas aquela criatura ja havia comecado a segui-los
S(BT(123), { p: 'n1_exit', cam: dolly([1120, 830, 1.3], [1150, 810, 1.45]), handheld: .3, occ: truckOcc3('n1_exit'), over: nightOver('n1_exit'), screen: nightScr(1),
  actors: (lt, T) => [WK('n1_exit', 'ethan', WAY, lt + 7, 0, 20, T, { ex: 'sorrow', wp: { back: 1, turn: 0 } }), WK('n1_exit', 'daniel', WAY.map(p => [p[0] - .5, p[1] + .5]), lt + 7, .4, 20.5, T, { ex: 'tired', wp: { back: 1, turn: 0 } }),
    WK('n1_exit', 'marcos', WAY.map(p => [p[0] - 1.1, p[1] - .2]), lt + 7, .8, 21, T, { ex: 'stern', wp: { back: 1, turn: 0, hold: 'flashlight' } })] });
S(BT(124), { p: 'n1_up', cam: dolly(() => camOn('n1_up', CRF.x0, 8.03, 11.8, 1.25), () => camOn('n1_up', CRF.x0 + .6, 8.03, 11.8, 1.4)), handheld: .25, over: nightOver('n1_up'), screen: nightScr(1),
  actors: (lt, T) => [crFollow('n1_up', T)] });
S(BT(125), { p: 'n1_up', cam: (lt, u) => { const x = lerp(CRF.x0, CRF.x1, clamp((BT(125) + lt - CRF.t0) / 4.2)); return camOn('n1_up', x + 1.2, 8.03, 11.8, 1.5) }, handheld: .25, over: nightOver('n1_up'), screen: nightScr(1),
  actors: (lt, T) => [crFollow('n1_up', T)] });
// fim
// (o titulo final e o botao DEIXE O LIKE ficam em engine/cold.js)
