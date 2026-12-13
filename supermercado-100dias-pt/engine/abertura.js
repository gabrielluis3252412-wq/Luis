// ===================== ABERTURA E O COMECO DE TUDO (falas 0 a 17) =====================
// Cenarios: ca_coz (cozinha do Itham), gq_quarto (quarto do Gustavo), rd_casa (rua do Itham, sprite 'car'),
// rd_av (avenida: sprites 'car2' e 'amb'), car_front (carro de frente) e mkj_dinner (jantar do Dia 20: a cena do beijo).

// ---------- jantar do Dia 20 (a cena da abertura volta no Dia 20) ----------
const DN_GU = [-.62, 17.05], DN_IT = [.62, 17.05];
// k: 0 sentados .. 1 Gustavo inclinado com biquinho; push: Itham empurra o rosto dele; tm: instante da voz para a boca
function dinnerActs(lt, T, o = {}) {
  const k = o.k ?? 1, push = o.push ?? 0, tm = o.tm, fall = o.fall ?? 0;
  const gq = { ex: k > .5 ? 'swoon' : 'love', turn: .55, lean: 26 * k * (1 - fall) - 30 * fall, headX: 18 * k * (1 - push * .8), sit: 1 - fall * .2 };
  if (tm != null) gq.mouth = lip(tm);
  const gp = fall > 0 ? POSE.scared() : k > .5 ? { b: TG(30, -60), f: TG(60, -70), lb: [70, 20], lf: [60, 30] } : { b: TG(20, -40), f: TG(40, -48), lb: [70, 20], lf: [60, 30] };
  const ip = push > 0 ? { b: [-12, -6], f: TG(lerp(60, 110, push), -150), lb: [70, 20], lf: [60, 30], lean: -14 * push } : { b: TG(20, -40), f: TG(40, -48), lb: [70, 20], lf: [60, 30], lean: -8 * k };
  const iq = { ex: push > 0 ? 'angry' : k > .5 ? 'shock' : 'annoyed', turn: .45, sit: 1, ...(o.tm2 != null ? { mouth: lip(o.tm2) } : {}) };
  return [A('gustavo', [DN_GU[0] - fall * .1, DN_GU[1]], pose(gp, gq, { bowtie: 1, gel: 1 }), { T, dir: 1, lockHead: 1, noGest: 1, autoTalk: tm == null ? undefined : 0, rot: fall * -28 }),
    A('itham', DN_IT, pose(ip, iq), { T, dir: -1, lockHead: 1, noGest: 1, autoTalk: o.tm2 == null ? undefined : 0 })];
}
// vela e petalas do jantar (por cima do cenario, antes dos personagens)
function dinnerUnder(lt) { const c = proj('mkj_dinner', -.02, 17.42, .74); const f = 1 + Math.sin(CLK * 17) * .12;
  X.save(); const g = X.createRadialGradient(c[0], c[1], 0, c[0], c[1], 260); g.addColorStop(0, 'rgba(255,200,120,.35)'); g.addColorStop(1, 'rgba(255,200,120,0)'); X.fillStyle = g; X.fillRect(c[0] - 260, c[1] - 260, 520, 520);
  X.fillStyle = '#ffb02e'; X.beginPath(); X.ellipse(c[0], c[1] - 10 * f, 7, 15 * f, 0, 0, 7); X.fill(); X.fillStyle = '#fff3b0'; X.beginPath(); X.ellipse(c[0], c[1] - 7 * f, 3.5, 8 * f, 0, 0, 7); X.fill(); X.restore();
  for (let i = 0; i < 26; i++) { const x = -1.6 + hsh(i * 3.3) * 3.2, y = 16.3 + hsh(i * 5.1) * 2.4; if (Math.abs(x) < .7 && y > 16.8 && y < 17.8) continue; const p = proj('mkj_dinner', x, y, 0), s = pxm('mkj_dinner', x, y) * .05;
    X.save(); X.translate(p[0], p[1]); X.rotate(hsh(i) * 6); X.scale(1, .5); X.fillStyle = ['#ff6f9c', '#ff8fb1', '#e94a7a', '#ffd166'][i % 4]; X.beginPath(); X.ellipse(0, 0, s, s * .6, 0, 0, 7); X.fill(); X.lineWidth = 2; X.strokeStyle = INK; X.stroke(); X.restore() } }
const DNCAM = (z, dx = 0, dy = 0) => camOn('mkj_dinner', 0, 17.05, 1.15, z, dx, dy);
const DN_NIGHT = (lt) => { const c = scr('mkj_dinner', -.02, 17.42, .8); nightFX(.42, [{ x: c.x, y: c.y, r: 620 * c.s, k: .9, warm: .25 }], '30,14,50') };

// ---------- falas 0 e 1: o beijo (abre o episodio) ----------
S(0, { p: 'mkj_dinner', dof: 1, cam: dolly(() => DNCAM(1.5, 0, 10), () => DNCAM(1.85, -40, 0)), handheld: .3, under: dinnerUnder,
  actors: (lt, T) => dinnerActs(lt, T, { k: clamp((T - .2) / 1.2) }), over: DN_NIGHT,
  post: (lt, T) => heartsFX(lt, W * .42, H * .42, clamp((T - .8) / .5) * (1 - clamp((T - 4.8) / .2)), { n: 10, r: 320, side: 1 }) });
S(LT(1) - .12, { p: 'mkj_dinner', dof: 1, cam: (lt) => DNCAM(2.0 + lt * .05, 30, 0), shake: (lt) => lt < .3 ? (1 - lt / .3) * .7 : 0, under: dinnerUnder,
  actors: (lt, T) => dinnerActs(lt, T, { k: 1, push: clamp(lt / .15) }), over: DN_NIGHT });
GSH.g_black = [[0, { p: null }]];

// ---------- abertura fria: cortes de 1 s com cenas fortes do episodio (flash-forward) ----------
GSH.g_cold = [
  [0, { ref: 203.25, zoom: 1.12, push: .08, flash: .12 }],
  [1.0, { ref: 471.6, zoom: 1.1, push: .1, flash: .12 }],
  [2.0, { ref: 0, gref: ['g_torrada', .25], zoom: 1.05, flash: .12 }],
  [3.0, { ref: 0, gref: ['g_perseguicao', 1.2], zoom: 1.0, flash: .12 }],
  [4.0, { ref: 0, gref: ['g_cold_dn', 0], flash: .15 }],
];
GSH.g_cold_dn = [[0, { p: 'mkj_dinner', dof: 1, cam: (lt) => DNCAM(1.35 + lt * .1), under: dinnerUnder, actors: (lt, T) => dinnerActs(lt, 0, { k: 0 }), over: DN_NIGHT }]];

// ---------- fala 2 (narrador): o mercado de noite, zumbis no estacionamento; depois o titulo com estrondo ----------
const ZEX = [['zombie', -7, 2, -4.2, .32, .1], ['zombie2', 5, -5, -5.0, .28, .55], ['zombie3', -4, 4, -3.6, .24, .3], ['zombie', 6, -2, -6.0, .2, .8], ['zombie2', -9, -3, -4.8, .26, .2]];
const exNight = (a = .5) => (lt) => { const d = scr('mk_exfront', 0, -.3, 2.5); nightFX(a, [{ x: d.x, y: d.y, r: 700 * d.s, k: .65, warm: .18 }], '16,12,46') };
const shTitle = { p: 'mk_exfront', cam: (lt) => camOn('mk_exfront', -.5, -2, 1.6, 1.12 + lt * .02), handheld: .2, actors: (lt, T) => lotZ('mk_exfront', CLK, ZEX), over: exNight(.55) };
S(LT(2) - .2, { ...shTitle, fin: .4 });
GSH.g_title = [[0, { ...shTitle, shake: (lt) => lt < .45 ? (1 - lt / .45) * .9 : 0, post: (lt) => { fill('#000', .25); epTitle(lt, 1 - clamp((lt - 2.2) / .2)) } }],
  [2.4, { p: 'ca_coz', fin: .3, cam: dolly(() => camOn('ca_coz', .42, 3.4, .85, 2.0), () => camOn('ca_coz', .42, 3.4, .85, 2.2)), handheld: .25,
    actors: (lt, T) => racaoActs(lt, T), over: (lt) => racaoKibble(lt) }]];

// ---------- cozinha do Itham: a racao acabou ----------
const IT_C = [.05, 3.2], BOB_C = [1.05, 3.55], BOWL = [.55, 3.65];
function racaoActs(lt, T) {   // gap: Bob abana o rabo; Itham vira o saco; cai uma bolinha so; Bob olha a bolinha e depois o Itham
  const tip = clamp((lt - .35) / .3), look = lt > 1.4 ? (lt > 1.95 ? 2 : 1) : 0;
  return [A('itham', IT_C, pose(tip > 0 ? { b: [-12, -6], f: TG(70, -120 + 40 * tip), hold: tip > .5 ? 'sackRinv' : 'sackR' } : { b: [-12, -6], f: TG(40, -60), hold: 'sackR' }, { ex: lt > 1.6 ? 'annoyed' : 'neutral', turn: .45, look: [.8, .5] }), { T, dir: 1, lockHead: 1, noGest: 1 }),
    DOG_('ca_coz', BOB_C, { ex: look == 2 ? 'sad' : 'happy', wag: look == 2 ? .1 : 1, sit: 1, look: look == 1 ? [-.6, .8] : look == 2 ? [-.6, -.6] : [-.5, -.4], tiltH: look == 1 ? 14 : 0 }, { dir: -1 })];
}
function racaoKibble(lt) {   // a bolinha cai do saco no pote
  const u = clamp((lt - .75) / .35); if (lt < .75) return; const a = proj('ca_coz', .5, 3.5, 1.2), b = proj('ca_coz', BOWL[0], BOWL[1], .1), y = lerp(a[1], b[1], u * u);
  X.save(); X.fillStyle = '#8a5a2b'; X.beginPath(); X.arc(lerp(a[0], b[0], u), y - (u >= 1 ? Math.abs(Math.sin((lt - 1.1) * 14)) * 6 * Math.exp(-(lt - 1.1) * 6) : 0), 7, 0, 7); X.fill(); X.lineWidth = 2.5; X.strokeStyle = INK; X.stroke(); X.restore();
  if (lt > 1.1 && lt < 1.6) pop(lt - 1.1, b[0] + 60, b[1] - 60, 'plic.', { size: 40, col: '#fff', d: .5 });
}
S(LT(3) - .15, { p: 'ca_coz', cam: dolly(() => camOn('ca_coz', .4, 3.3, 1.0, 1.95), () => camOn('ca_coz', .3, 3.3, 1.05, 2.15)), handheld: .3,
  actors: (lt, T) => [A('itham', IT_C, pose(T > wtt('comprar', 18.5) - .5 ? { b: [-12, -6], f: TG(30, -50), hold: 'sackR' } : { b: TG(-20, -90), f: TG(70, -110), hold: 'sackRinv' }, { ex: T > wtt('acabou', 17) ? 'tired' : 'annoyed', turn: .3 }), { T, dir: 1 }),
    DOG_('ca_coz', BOB_C, { ex: 'sad', wag: .15, sit: 1, look: [-.6, -.5] }, { dir: -1 })],
  over: (lt) => { const b = proj('ca_coz', BOWL[0], BOWL[1], .1); X.fillStyle = '#8a5a2b'; X.beginPath(); X.arc(b[0], b[1], 7, 0, 7); X.fill() } });

// ---------- quarto do Gustavo: o telefone toca ----------
const GQ_A = [40.7, 3.15], GQ_W = [40.32, 4.45], GQ_V = [42.9, 2.0];
let PH_FLIP = () => 0;   // estado da parede de fotos (k, T) -> 0..1
const gqUnder = (tvOn) => (lt, T) => { photoWall('gq_quarto', k => PH_FLIP(k, T, lt)); tvAlert('gq_quarto', CLK, typeof tvOn == 'function' ? tvOn(lt, T) : tvOn) };
const GQCAM = (at, z, dx = 0, dy = 0) => camOn('gq_quarto', at[0], at[1], 1.15, z, dx, dy);
GSH.g_ring = [[0, { p: 'gq_quarto', cam: dolly(() => GQCAM([40.3, 3.6], 1.3), () => GQCAM(GQ_A, 1.6, 0, -30)), handheld: .3, under: gqUnder(1),
  actors: (lt, T) => [A('gustavo', GQ_A, pose({ b: [-12, -6], f: TG(34, -70), hold: 'phoneOn' }, { ex: lt > .6 ? 'love' : 'shock', turn: .1, air: lt > .6 ? 6 * Math.abs(Math.sin(lt * 9)) : 0 }), { T, dir: -1, lockHead: 1, noGest: 1 })],
  post: (lt) => { pop(lt, W * .64, H * .3, 'TRIM TRIM!', { size: 70, col: '#fff', rot: .1 }); if (lt > .6) heartsFX(lt, W * .5, H * .45, clamp((lt - .6) / .3), { n: 8, r: 300, side: 1 }) } }]];

// ---------- falas 4 a 9: telefonema em tela dividida ----------
const RING_T = LT(4);
const flipCall = (k, T) => clamp((T - (RING_T + .35 + k * .1)) / .14);   // ao atender, vira as fotos de costas, uma por uma
function callItham(T, lt) { const s = spkW('itham', T);
  return { p: 'ca_coz', cam: camOn('ca_coz', IT_C[0], IT_C[1], 1.25, 1.75 + .08 * s, 0, 0), handheld: .3,
    actors: (lt2, T2) => [A('itham', IT_C, pose(POSE.phoneEar(), { ex: T2 > LT(6) - .2 && T2 < LE(6) + .3 ? 'suspicious' : T2 > LT(8) - .2 ? 'tired' : 'neutral', turn: -.15 }), { T: T2, dir: 1 }),
      DOG_('ca_coz', BOB_C, { ex: 'neutral', wag: .3, lie: 1, look: [-.5, -.3] }, { dir: -1 })] } }
function callGus(T) { const s = spkW('gustavo', T);
  return { p: 'gq_quarto', cam: camOn('gq_quarto', 40.45, 3.6, 1.25, 1.55 + .08 * s, 0, 0), handheld: .3, under: gqUnder(1),
    actors: (lt2, T2) => { const l5 = T2 > LT(5) - .2 && T2 < LE(5) + .2, l7 = T2 > LT(7) - .2 && T2 < LE(7) + .3, l9 = T2 > LT(9) - .2, fl = T2 < RING_T + 1.6;
      const p = fl ? { over: 'f', b: TG(-70 - 30 * Math.sin(T2 * 18), -150), f: TG(48, -122), hold: 'phone' } : l5 ? { over: 'f', b: TG(4, -52), f: TG(48, -122), hold: 'phone' } : { over: 'f', b: [-12, -6], f: TG(48, -122), hold: 'phone' };
      return [A('gustavo', [40.45, 3.4], pose(p, { ex: fl ? 'grin' : l5 ? 'love' : l7 ? 'grin' : l9 ? 'swoon' : 'smile', turn: -.1, air: l9 ? 5 * Math.abs(Math.sin(T2 * 6)) : 0, cheek: l5 || l9 ? 1 : 0 }), { T: T2, dir: -1 })] },
    over: (lt2, T2) => { if (T2 > LT(7) && T2 < LE(7) + .3) { const p = proj('gq_quarto', 40.45, 3.4, 1.7); sweatDrop(p[0] - 70, p[1] - 10, 1.6, T2 * .9) } } } }
S(RING_T - .3, { split: (lt, T) => [callItham(T), callGus(T)], extra: ['ca_coz', 'gq_quarto'],
  splitK: (lt) => { const T = RING_T - .3 + lt; return eio(clamp(lt / .35)) * (.5 + .05 * (spkW('itham', T) - spkW('gustavo', T))) } });
PH_FLIP = (k, T) => T >= RING_T && T < LE(9) + 1 ? flipCall(k, T) : 0;
// ---------- fala 10: Itham afasta o celular e olha para a camera ----------
S(LT(10) - .15, { p: 'ca_coz', cam: dolly(() => camOn('ca_coz', IT_C[0], IT_C[1], 1.25, 1.75), () => camOn('ca_coz', IT_C[0], IT_C[1], 1.35, 2.15), e => eio(clamp(e * 1.4))), handheld: .2, gaze: 0,
  actors: (lt, T) => { const k = eio(clamp(lt / 1.2)); return [A('itham', IT_C, pose({ b: [-12, -6], f: TG(lerp(48, 40, k), lerp(-122, -60, k)), over: k < .5 ? 'f' : null, hold: 'phone' }, { ex: 'deadpan', turn: lerp(-.15, 0, k), look: [0, 0] }), { T, dir: 1, lockHead: 1 })] } });

// ---------- enquanto isso: Gustavo desvira as fotos, desliga a TV ----------
GSH.g_enquanto = [[0, { p: 'gq_quarto', cam: dolly(() => GQCAM([40.1, 4.1], 1.6), () => GQCAM([40.3, 4.1], 1.75)), handheld: .25, fin: .2,
  under: (lt, T) => { photoWall('gq_quarto', k => 1 - clamp((lt - .4 - k * .1) / .12)); tvAlert('gq_quarto', CLK, lt < 1.9 ? 1 : 1 - clamp((lt - 1.9) / .15)) },
  actors: (lt, T) => [A('gustavo', GQ_W, pose(lt < 1.7 ? { b: TG(-90 - 20 * Math.sin(lt * 16), -140), f: [12, 6] } : { b: [-12, -6], f: [100, -4] }, { ex: lt < 1.7 ? 'smile' : 'smug', turn: lt < 1.7 ? .2 : -.2 }), { T, dir: lt < 1.7 ? -1 : 1, lockHead: 1, noGest: 1 })],
  post: (lt) => bannerCard(lt, 2.6, 'ENQUANTO ISSO, DO OUTRO LADO DA CIDADE...', { size: 54 }) }]];
// ---------- fala 11: perfume demais, beijo na foto, risada de vilao apaixonado ----------
const T11b = wtt('Itham', 51.6), T11c = wtt('Hahahaha', 55.6);
S(LT(11) - .2, { p: 'gq_quarto', cam: (lt, u) => { const T = LT(11) - .2 + lt; return T < T11b - .2 ? camOn('gq_quarto', GQ_V[0] - .3, GQ_V[1], 1.3, 1.7, 0, 0) : T < T11c - .3 ? camOn('gq_quarto', 39.95, 4.5, 1.6, 2.0, 0, 0) : camOn('gq_quarto', 40.2, 3.5, 1.3, 1.45 + (T - T11c) * .06, 0, 20) },
  handheld: .3, lit: 'love', under: (lt, T) => { photoWall('gq_quarto', () => 0); tvAlert('gq_quarto', CLK, 0);
    if (T > T11b + 1.2) onQuad('gq_quarto', [39.9 - .06, 4.9, 1.78], [39.9 + .06, 4.9, 1.78], [39.9 - .06, 4.9, 1.66], 40, 40, g => { g.save(); g.translate(20, 22); g.fillStyle = '#e8325f'; heartPath(g, 13); g.fill(); g.restore() }) },
  actors: (lt, T) => {
    if (T < T11b - .2) return [A('gustavo', GQ_V, pose({ b: [-12, -6], f: TG(60, -150 + 10 * Math.sin(T * 20)), hold: 'perfumeSpray' }, { ex: 'love', turn: .2, cheek: 1 }), { T, dir: 1 })];
    if (T < T11c - .3) { const k = clamp((T - T11b - .7) / .4); return [A('gustavo', GQ_W, pose({ b: TG(30, -90), f: TG(40, -110) }, { ex: k > .5 ? 'swoon' : 'love', turn: .9, lean: 14 * k, headX: 10 * k }), { T, dir: -1, lockHead: 1 })] }
    return [A('gustavo', [40.2, 3.4], pose(POSE.handsHead(), { ex: 'evil', turn: 0, air: 4 * Math.abs(Math.sin(T * 7)) }), { T, dir: 1, lockHead: 1, noGest: 1 })] },
  post: (lt, T) => { if (T < T11b - .2) fill('#ffc6de', .12 * Math.sin(clamp((T - LT(11)) / 2) * Math.PI)); if (T > T11b + .9 && T < T11c - .3) heartsFX(lt, W * .45, H * .4, 1, { n: 10, r: 260, side: 1 });
    if (T > T11c - .3) { fill('#6a2bd8', .1); heartsFX(lt, W / 2, H * .45, .8, { n: 14, r: 420, side: 1 }) } } });
// ---------- trovao + tosse no perfume; depois "ALGUNS MINUTOS... HORAS DEPOIS" na rua do Itham ----------
const RD_IT = [103.45, 8.3], RD_BOB = [104.25, 8.45], RD_GU = [100.85, 3.85], RD_CAR = [100.3, 5.6];
const CAR_SH = [98.2, 102.4, 5.6, 1.9];
function rdCar(dx = 0, dy = 0) { return SPR('rd_casa', 'car', [RD_CAR[0], RD_CAR[1] - 1.1], dx, dy, { sh: CAR_SH }) }
GSH.g_trovao = [
  [0, { p: 'gq_quarto', cam: (lt) => camOn('gq_quarto', 40.2, 3.4, 1.4, 1.6 + lt * .1, 0, 10), shake: (lt) => lt < .5 ? (1 - lt / .5) * .8 : 0, under: gqUnder(0),
    actors: (lt, T) => [A('gustavo', [40.2, 3.4], pose({ b: [-12, -6], f: TG(10, -112) }, { ex: 'pain', turn: .1, lean: 12 + 8 * Math.abs(Math.sin(lt * 11)), squash: .1 * Math.sin(lt * 22) }), { T, dir: 1, lockHead: 1, noGest: 1 })],
    post: (lt) => { fill('#fff', lt < .12 ? .85 : lt < .22 ? 0 : lt < .3 ? .5 : 0); fill('#ffc6de', .25); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28 + lt; X.save(); X.globalAlpha = .45; X.fillStyle = '#ffd6e8'; X.beginPath(); X.arc(W * .52 + Math.cos(a) * 160 * (1 + lt * .4), H * .36 + Math.sin(a) * 90, 60, 0, 7); X.fill(); X.restore() }
      pop(lt - .45, W * .68, H * .25, 'COF! COF!', { size: 72, col: '#fff' }) } }],
  [1.4, { p: 'rd_casa', cam: dolly(() => camOn('rd_casa', 102.4, 7.8, 1.2, 1.3), () => camOn('rd_casa', 102.4, 7.8, 1.2, 1.36)), handheld: .2,
    actors: (lt, T) => { const arr = clamp((lt - 1.75) / .7); return [A('itham', RD_IT, pose(POSE.hug(), { ex: 'annoyed', turn: .2, lf: [-3 + 6 * Math.max(0, Math.sin(lt * 14)), -6 * Math.max(0, Math.sin(lt * 14))] }), { T, dir: -1 }),
      DOG_('rd_casa', RD_BOB, { ex: 'neutral', sit: 1, wag: .3 }, { dir: -1 }), ...(arr > 0 ? [rdCar(1400 * Math.pow(1 - eout(arr), 1.6), arr > .95 ? Math.sin((lt - 2.4) * 30) * 4 : 0)] : [])] },
    post: (lt) => bannerCard(lt, 2.6, 'ALGUNS MINUTOS DEPOIS...', { strike: ['MINUTOS', 'HORAS', .8] }) }]];
// ---------- falas 12 a 17: o carro do Gustavo na porta ----------
const shRd = (cam, acts, extra = {}) => ({ p: 'rd_casa', cam, handheld: .25, actors: acts, ...extra });
const rdIt = (T, o = {}) => A('itham', RD_IT, pose(o.p || POSE.idle(), { ex: o.ex || 'neutral', turn: o.turn ?? .25 }), { T, dir: o.dir ?? -1, ...(o.A || {}) });
const rdGu = (T, o = {}) => A('gustavo', o.at || RD_GU, pose(o.p || POSE.idle(), { ex: o.ex || 'smug', turn: o.turn ?? .25, shades: o.shades ?? 1, rose: o.rose ?? 1 }, o.q || {}), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const rdBob = (o = {}) => DOG_('rd_casa', o.at || RD_BOB, { ex: 'happy', sit: 1, wag: .7, ...o }, { dir: o.dir ?? -1 });
S(LT(12) - .15, shRd(dolly(() => camOn('rd_casa', 102.2, 6.2, 1.1, 1.45), () => camOn('rd_casa', 102.3, 6.2, 1.1, 1.55)),
  (lt, T) => [rdCar(), rdIt(T, { p: POSE.hug(), ex: 'angry' }), rdGu(T, { p: { b: TG(-20, -30), f: TG(30, -25) }, ex: 'smug' }), rdBob()]));
const T13 = wtt('trânsito', 61);
S(LT(13) - .15, shRd((lt) => camOn('rd_casa', RD_GU[0], RD_GU[1], 1.55, 2.3 + lt * .04, 0, -20),
  (lt, T) => { const k = clamp((T - LT(13) - .1) / 1.6); return [rdCar(), rdIt(T, { p: POSE.hug(), ex: 'annoyed' }), rdGu(T, { p: k < 1 ? { b: [-12, -6], f: TG(30, -236 + 20 * (1 - k)) } : POSE.talk2 ? POSE.talk2(lt) : POSE.idle(), ex: k > .5 ? 'wink' : 'smug', shades: 1 - eio(k), rose: 0, A: { lockHead: 1 } })] },
  { post: (lt, T) => { const k = clamp((T - LT(13) - .1) / 1.6); if (k > .5 && k < 1.2) for (let i = 0; i < 3; i++) sparkle(W * .5 + 70 + i * 40, H * .3 - i * 30, 24 * Math.sin((k - .5) * Math.PI / .7), 1) } }));
S(LT(14) - .15, shRd(dolly(() => camOn('rd_casa', 102.2, 6.0, 1.2, 1.5), () => camOn('rd_casa', 102.1, 6.0, 1.2, 1.58)),
  (lt, T) => [rdCar(), rdIt(T, { ex: 'neutral' }), rdGu(T, { ex: 'smug', turn: -.3, shades: 0, rose: 0, q: { look: [.9, -.3] } }), rdBob()]));
S(LT(15) - .12, shRd((lt) => camOn('rd_casa', RD_IT[0], RD_IT[1], 1.5, 2.2, 0, -10), (lt, T) => [rdCar(), rdIt(T, { ex: 'confused', p: POSE.shrug() }), rdBob({ ex: 'alert', look: [-.4, .5] })]));
S(LT(16) - .15, shRd((lt) => camOn('rd_casa', RD_GU[0] + .4, RD_GU[1], 1.5, 2.0, 0, -10), (lt, T) => [rdCar(), rdGu(T, { ex: 'grin', shades: 0, rose: 0, p: T > wtt('entra', 69.6) - .3 ? POSE.point() : { b: TG(-40, -110, 1), f: TG(48, -112, -1) }, q: { lean: Math.sin(lt * 9) * 2 } })],
  { over: (lt, T) => { const p = proj('rd_casa', RD_GU[0], RD_GU[1], 1.62); sweatDrop(p[0] + 90, p[1] - 20, 1.4, lt * .8) } }));
S(LT(17) - .15, shRd(dolly(() => camOn('rd_casa', 103.7, 8.3, 1.0, 2.1), () => camOn('rd_casa', 103.8, 8.3, 1.0, 2.25)),
  (lt, T) => [rdCar(), rdIt(T, { ex: 'happy', p: { b: [-12, -6], f: TG(60, 30) }, turn: .5, dir: 1 }), rdBob({ ex: 'happy', sit: 0, wag: 1, jump: Math.max(0, Math.sin(lt * 7)) * .6 })]));

// ---------- pausa: Bob pula no carro, o carro sai; avenida (ambulancia, gente correndo); Gustavo sorri; o mercado ----------
GSH.g_carro = [
  [0, shRd(dolly(() => camOn('rd_casa', 102.3, 6.2, 1.1, 1.4), () => camOn('rd_casa', 102.0, 6.2, 1.1, 1.3)), (lt, T) => {
    const go = clamp((lt - .95) / .9), bj = clamp(lt / .7);
    const acts = [rdCar(-1700 * go * go, 0)];
    if (bj < 1) acts.push(DOG_('rd_casa', [lerp(RD_BOB[0], 101.6, bj), lerp(RD_BOB[1], 6.4, bj)], { ex: 'happy', run: 1, ph: lt * 3, jump: Math.sin(bj * Math.PI) * .9, wag: 1 }, { dir: -1 }));
    if (lt < .9) acts.push(WK('rd_casa', 'itham', [RD_IT, [102.3, 6.7]], lt, 0, .8, T, { ex: 'happy' }));
    return acts }, { post: (lt) => { if (lt > 1.1) speedLines(lt, .25, W * .2, H * .55) } })],
  [1.8, { p: 'rd_av', cam: (lt) => camOn('rd_av', 72, 4.5, 1.2, 1.12), handheld: .3,
    actors: (lt, T) => [SPR('rd_av', 'car2', [72, 4.5], 1700 - 3400 * (lt / 2.2), 0, { sh: [69.9, 74.1, 5.6, 1.9] }), SPR('rd_av', 'amb', [72.5, .9], -1900 + 3800 * (lt / 2.2), 0, { sh: [70, 75, 1.8, 2.1] }),
      ...['noah', 'clara', 'oldman'].map((c, i) => A(c, [62 + i * 2.2 + lt * 5.5, 8.4 + (i % 2) * .4], pose(walkPose(lt * 2.4 + i * .3, 1, 1), { ex: 'scared' }), { T, dir: 1, autoTalk: 0 }))],
    over: (lt) => { const x = lerp(-1900, 1900, lt / 2.2), p = proj('rd_av', 74.0, 1.3, 2.7), on = Math.sin(CLK * 18) > 0;
      X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createRadialGradient(p[0] + x, p[1], 0, p[0] + x, p[1], 160); g.addColorStop(0, on ? 'rgba(255,60,60,.7)' : 'rgba(60,110,255,.7)'); g.addColorStop(1, 'rgba(0,0,0,0)'); X.fillStyle = g; X.fillRect(p[0] + x - 160, p[1] - 160, 320, 320); X.restore() },
    post: (lt) => pop(lt - .3, W * .3, H * .2, 'IÓÓÓN IÓÓÓN', { size: 54, col: '#fff', d: 1.6 }) }],
  [4.0, { p: 'car_front', cam: (lt) => camOn('car_front', 200, .3, 1.15, 1.42 + lt * .05, 0, 0), handheld: .5,
    actors: (lt, T) => [A('itham', [199.6, .3], pose({ b: TG(20, -40), f: TG(36, -60), hold: 'phone', lb: [70, 20], lf: [60, 30] }, { ex: 'neutral', turn: .1, sit: 1, look: [.3, .4] }), { T, dir: 1, z: .3, cast: 0 }),
      A('gustavo', [200.42, .3], pose({ b: TG(40, -80), f: TG(56, -84), lb: [70, 20], lf: [60, 30] }, { ex: lt > .5 ? 'evil' : 'smug', turn: lt > .5 ? 0 : .3, sit: 1, look: lt > .5 ? [0, 0] : [-.6, 0] }), { T, dir: -1, z: .4, cast: 0, lockHead: lt > .5 ? 1 : 0 }),
      DOG_('car_front', [200, 1.35], { ex: 'happy', sit: 1, wag: 1, bark: .4 }, { z: .2, dir: 1 })],
    over: (lt) => { const on = Math.sin(CLK * 16) > 0, k = Math.sin(clamp(lt / 1.6) * Math.PI); fill(on ? '#ff2a2a' : '#2a5bff', .0); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'overlay'; X.fillStyle = on ? `rgba(255,40,40,${.35 * k})` : `rgba(40,90,255,${.35 * k})`; X.fillRect(0, 0, W, H); X.restore() } }],
  [5.6, { p: 'mk_door', fin: .2, cam: dolly(() => camOn('mk_door', 0, .5, 1.2, 1.25), () => camOn('mk_door', .2, 1.2, 1.2, 1.35)), handheld: .25,
    actors: (lt, T) => { const ins = a => { if (a && a.at[1] > .12) a.front = true; return a };
      return [ins(WK('mk_door', 'itham', [[-.35, -2.6], [-.2, 3.4]], lt, 0, 1.4, T, { ex: 'neutral' })), ins(WK('mk_door', 'gustavo', [[.55, -3.4], [.5, 2.6]], lt, 0, 1.4, T, { ex: 'love', wp: { b: TG(40, -60), f: TG(56, -64) } })),
        (b => { const p = [lerp(.2, .6, lt / 1.4), lerp(-2.3, 3.6, lt / 1.4)]; return DOG_('mk_door', p, { ex: 'happy', run: 1, ph: lt * 3.2, wag: 1 }, { dir: -1, front: p[1] > .12 }) })()] } }],
  [7.0, { p: 'mk_aisle', cam: dolly(() => camOn('mk_aisle', 0, 7.4, 1.1, 1.35), () => camOn('mk_aisle', 0, 6.8, 1.1, 1.45)), handheld: .3, lit: 'love',
    actors: (lt, T) => { const y = lerp(10.6, 8.8, lt / 1.6);
      return [CART('mk_aisle', [.42, y - .55], { dir: -1, load: 3 }), A('gustavo', [.42, y + .15], pose(walkPose(lt * 2.2, 1, 0), { b: TG(60, -60), f: TG(76, -64), ex: 'love', air: 3 * Math.abs(Math.sin(lt * 7)) }), { T, dir: -1, noGest: 1 }),
        A('itham', [-.55, y + .5], pose(walkPose(lt * 2.2 + .5, 1, 0), { ex: 'deadpan' }), { T, dir: 1, noGest: 1 }),
        DOG_('mk_aisle', [-1.05, y - .3], { ex: 'sniff', k: 1, ph: lt * 2.4, wag: 1 }, { dir: 1 })] },
    post: (lt) => heartsFX(lt, W * .62, H * .38, .8, { n: 8, r: 220, side: 1 }) }],
];
