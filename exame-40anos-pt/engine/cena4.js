// ===================== CENA 4: O EXAME FINALMENTE ACONTECE (falas 26 a 32) =====================
// Fachada (fc_ext): onibus 'bus2' parado em x 689.5 (porta da frente em x 692.7, lado de -y), calcada da clinica y 7..9.5.
// Clinica (cl_*): sala de espera, cadeiras no fundo (assentos em x -4.4 + k * .62, y 5.55), a PORTA DO CONSULTORIO em
// (3.2, 5.95) com a placa. Consultorio (cs_*, X2 = 20): porta na parede esquerda (x 16.03, y .52..1.48), quadro em x 17.7.
// REGRA DO PEDIDO: o exame nunca aparece. Depois que a porta fecha, a camera fica do lado de fora.
const XS = 20, CS_DOOR = [XS - 3.96, 1.48, .52];
const T_CONV = wtt('convencido', 93.44), T_ENT = wtt('entrou', 95.74) - .3, T_RESP = wtt('respirou', 97.28), T_COR = wtt('coragem!', 99.66);
const T_SHUT = GAT('g_fecha');
const PAC_SEAT = [-3.16, 5.3], SOG_SEAT = [-2.54, 5.3];
const DOOR_CL = [3.2, 5.55];
const medC = (n, at, T, o = {}) => P('medico', at, T, { dir: o.dir ?? -1, ex: o.ex || 'smile', p: o.p, turn: o.turn ?? .3, hold: o.hold, holdB: o.holdB, look: o.look, q: o.q, A: o.A });
const paciente = (T, o = {}) => P('paciente', o.at || PAC_SEAT, T, { dir: o.dir ?? 1, ex: o.ex || 'neutral', p: o.p || POSE.read(), hold: o.hold ?? 'jornal', turn: o.turn ?? .2, look: o.look, q: { ...(o.sit === 0 ? {} : SIT()), ...(o.q || {}) }, A: o.A });
// forca do tremor da porta (gritos de dentro: falas 30 a 32), relogio da narracao
const doorK = T => { let k = 0; for (const n of [30, 31, 32]) { const a = LT(n), b = LE(n); if (T > a - .05 && T < b + .3) k = Math.max(k, spkW(n == 31 ? 'medico' : 'itham', T) * (n == 31 ? .55 : 1)) } return clamp(k) * (.75 + .25 * Math.sin(T * 9)) };
const posterAng = T => -9 * clamp((T - wtt('PENSAVAAAAAAA!', 114.86)) / .4) - 4 * clamp((T - wtt('MÃEEEE!', 120.25)) / .3);

// ---------------- fala 26 (narrador): chegada na clinica, a entrada no consultorio, respirar fundo, coragem ----------------
{
  const t0 = LT(26) - .2;
  // a fachada: o Itham desce do onibus, derrotado; o medico abraca e leva para dentro; o onibus vai embora
  S(t0, { p: 'fc_ext', handheld: .2, cam: CAM('fc_ext', [695.5, 6.5, 1.5, 1.3, 0, 0], [696.5, 7.2, 1.5, 1.55, 0, 0]),
    actors: (lt, T) => { const w = walkPath([[692.7, 3.0], [695.0, 6.0], [696.6, 7.6]], lt, .2, 1.9, 0), conv = T > T_CONV - .2;
      const it = w.moving ? A('itham', w.p, pose(walkPose(w.ph, w.k * .8, 0), { ex: 'sad', hold: 'pao3', pack: 1, tilt: 8 }), { T, dir: 1, autoTalk: 0 })
        : IT([696.6, 7.6], T, { dir: 1, ex: conv ? 'sorrow' : 'sad', p: conv ? POSE.shrug() : POSE.idle(), hold: 'pao3', q: { pack: 1, tilt: conv ? 10 : 6, lean: conv ? 6 : 3, headY: conv ? 4 * Math.max(0, Math.sin(lt * 4)) : 0 } });
      return [SPR('fc_ext', 'bus2', [689.5, 4.6], T > T_CONV ? 2600 * Math.pow(clamp((T - T_CONV) / 2.2), 2) : 0, 0), it,
        medC('fc_ext', [697.5, 7.9], T, { ex: 'mania', p: conv ? { b: TG(-60, -150, 1), f: TG(30, -60) } : GUP.wave(CLK), q: { hat: 3 }, dir: -1 })] } });
  // o consultorio por dentro: a porta abre e ele entra devagar, espiando
  S(T_ENT, { p: 'cs_porta', handheld: .2, cam: CAM('cs_porta', [XS - 3.2, 1.1, 1.2, 1.35, 0, 0], [XS - 3.0, 1.2, 1.2, 1.5, 0, 0]),
    under: (lt) => doorX('cs_porta', CS_DOOR[0], CS_DOOR[1], CS_DOOR[2], 95 * eio(clamp(lt / .5))),
    actors: (lt, T) => { const w = walkPath([[XS - 4.4, 1.0], [XS - 3.3, 1.05], [XS - 2.2, 1.6]], lt, .25, T_RESP - T_ENT - .1, 0);
      return [A('itham', w.p, pose(w.moving ? walkPose(w.ph, w.k * .7, 0) : POSE.idle(), { ex: 'scared', hold: 'pao3', pack: 1, look: [.6, -.1], lean: 6 }), { T, dir: 1, autoTalk: 0, k: 1 }),
        medC('cs_porta', [lerp(XS - 4.6, XS - 3.4, clamp((lt - .9) / 1)), 1.0], T, { dir: 1, ex: 'happy', p: POSE.idle() })] } });
  // respira fundo e tenta ter coragem (os joelhos tremem)
  S(T_RESP - .2, { p: 'cs_wide', handheld: .2, cam: CAM('cs_wide', [XS - .8, 2.0, 1.3, 1.55, 0, 0], [XS - .8, 2.0, 1.35, 1.8, 0, 0]),
    actors: (lt, T) => { const inh = clamp((T - T_RESP) / .6) * (1 - clamp((T - T_RESP - 1.1) / .5)), cor = T > T_COR - .3;
      return [IT([XS - .8, 2.0], T, { dir: 1, ex: cor ? 'determined' : inh > .5 ? 'relief' : 'scared', p: cor ? POSE.fist() : inh > .2 ? { b: TG(-40, -30), f: TG(40, -30), lean: -6 } : POSE.idle(),
        hold: null, q: { pack: 1, squash: -.35 * inh, headY: -6 * inh, shake: cor ? .5 : 0, sweat: cor ? 1 : 0 } }),
        medC('cs_wide', [XS + 1.1, 4.1], T, { dir: -1, ex: 'smile', p: POSE.idle(), q: SIT(), A: { z: .02 } })] },
    occ: occDepth('cs_wide', [[XS + .24, XS + 1.96, 2.86, 3.74, 0, .78]]) });
}
// ---------------- fala 27: medico "Pode ficar tranquilo, Itham. Vou explicar tudo antes de comecar!" (o quadro com 3 passos) ----------------
{
  const t0 = LT(27) - .2, k1 = wtt('explicar', 102.7), k2 = wtt('tudo', 103.16), k3 = wtt('começar!', 104.2);
  const kOf = T => clamp((T - k1 + .1) / .3) + clamp((T - k2 + .1) / .3) + clamp((T - k3 + .1) / .3);
  S(t0, { p: 'cs_quadro', handheld: .2, cam: CAM('cs_quadro', [XS - 1.9, 4.2, 1.35, 1.45, 0, 0], [XS - 1.9, 4.2, 1.35, 1.6, 0, 0]),
    under: (lt, T) => boardSteps('cs_quadro', kOf(T)),
    actors: (lt, T) => { const k = kOf(T), i = Math.min(2, Math.floor(k)), ptY = [-150, -125, -100][i];
      return [medC('cs_quadro', [XS - 1.05, 4.25], T, { dir: -1, ex: 'smile', hold: 'marcador', p: T > k1 - .3 ? { b: TG(-12, -6), f: TG(95, ptY, -1) } : POSE.explain(CLK), turn: .5 }),
        IT([XS + .15, 3.75], T, { dir: -1, ex: 'worried', p: POSE.hug(), hold: null, q: { pack: 1, sweat: .6 } })] } });
}
// ---------------- fala 28: Itham "Ta bom... eu sou um homem de 40 anos! Eu consigo!" (peito estufado, pernas tremendo) ----------------
{
  const t0 = LT(28) - .2, tS = wtt('sou', 106.45), tC = wtt('consigo!', 108.59);
  S(t0, { p: 'cs_wide', handheld: .25, cam: CAM('cs_wide', [XS - .6, 2.4, 1.35, 1.9, 0, 0], [XS - .6, 2.4, 1.4, 2.2, 0, 0]),
    actors: (lt, T) => { const ch = T > tS - .2, c = T > tC - .2;
      return [IT([XS - .9, 2.3], T, { dir: 1, ex: c ? 'determined' : ch ? 'smug' : 'worried', p: c ? POSE.pointUp() : ch ? GUP.hips() : POSE.hug(), hold: null,
        q: { pack: 1, lean: ch ? -8 : 0, squash: ch ? -.15 : 0, shake: .35 + (c ? .3 : 0), sweat: 1 } }),
        medC('cs_wide', [XS + .4, 2.7], T, { dir: -1, ex: 'happy', p: c ? GUP.clap(CLK) : POSE.idle() })] } });
  PUNCH_EP.push([tC, 'itham', 1.18, { sh: .3 }]);
}
// ---------------- pausa g_fecha (2,2 s): do lado de fora, a porta do consultorio fecha (o medico sorri e fecha) ----------------
GSH.g_fecha = [
  [0, { p: 'cl_espera', handheld: .15, cam: CAM('cl_espera', [2.6, 5.2, 1.3, 1.6, 0, 0], [2.8, 5.3, 1.3, 1.75, 0, 0]),
    under: (lt) => doorOpen('cl_espera', 70 * (1 - eio(clamp((lt - .55) / .4)))),
    actors: (lt, T) => [paciente(T), (lt < .85 ? Object.assign(medC('cl_espera', [DOOR_CL[0] - .1, 6.25], T, { dir: -1, ex: 'mania', p: GUP.wave(CLK) }), { clip: doorClip('cl_espera', 70 * (1 - eio(clamp((lt - .55) / .4)))) }) : null)],
    over: (lt) => { if (lt > .95) { const p = proj('cl_espera', 3.2, 5.95, 2.4); pop(lt - .95, p[0], p[1] - 60, 'BLAM!', { size: 80, d: .6 }) } } }],
  [1.15, { p: 'cl_porta', handheld: .05, cam: CAM('cl_porta', [3.2, 5.9, 1.25, 1.12, 0, 0], [3.2, 5.9, 1.25, 1.18, 0, 0]) }],
];
// ---------------- fala 29 (narrador): "Alguns instantes depois..." ----------------
S(LT(29) - .2, { p: 'cl_porta', handheld: .05, cam: CAM('cl_porta', [3.2, 5.9, 1.25, 1.18, 0, 0], [3.2, 5.9, 1.25, 1.24, 0, 0]),
  post: (lt, T) => banner(lt, LE(29) - LT(29) + .4, 'ALGUNS INSTANTES DEPOIS...', { y: 150 }) });
// ---------------- pausa g_silencio (1,5 s): nada se mexe ----------------
GSH.g_silencio = [[0, { p: 'cl_porta', handheld: .03, cam: CAM('cl_porta', [3.2, 5.9, 1.3, 1.24, 0, 0], [3.2, 5.9, 1.3, 1.3, 0, 0]) }]];
// ---------------- fala 30: Itham (de dentro) "MALDITOOOO! ISSO E PIOR DO QUE EU PENSAVAAAAAAA!" ----------------
{
  const t0 = LT(30) - .08, tP = wtt('PENSAVAAAAAAA!', 114.86);
  S(t0, { p: 'cl_porta', handheld: .2, cam: (lt) => { const z = lt < .15 ? lerp(1.3, 1.9, backOut(lt / .15)) : 1.9 + .05 * lt; return camOn('cl_porta', 3.2, 5.9, 1.2, z, 0, 0) },
    shake: (lt, T) => .35 * doorK(T) + (T > tP ? .3 * Math.exp(-(T - tP) * 2) : 0),
    under: (lt, T) => { posterTilt('cl_porta', posterAng(T)); doorShake('cl_porta', doorK(T)) },
    post: (lt) => { if (lt < .12) fill('#fff', .5 * (1 - lt / .12)) } });
}
// ---------------- fala 31: medico (de dentro) "CALMA, HOMEM! NAO PRECISA DESESPERAR!" / o senhor da sala de espera arregala os olhos ----------------
{
  const t0 = LT(31) - .15;
  S(t0, { p: 'cl_espera', handheld: .2, cam: CAM('cl_espera', [-.4, 4.4, 1.2, 1.2, 0, 0], [-.6, 4.6, 1.2, 1.32, 0, 0]),
    shake: (lt, T) => .15 * doorK(T),
    under: (lt, T) => { posterTilt('cl_espera', posterAng(T)); doorShake('cl_espera', doorK(T)) },
    actors: (lt, T) => [paciente(T, { ex: lt > .4 ? 'shock' : 'neutral', look: [1, -.1], turn: .6, q: { shake: lt > .4 ? .5 : 0 } })] });
}
// ---------------- fala 32: Itham (de dentro) "EU QUERO MINHA MAEEEE!" / o senhor sai de fininho ----------------
{
  const t0 = LT(32) - .15;
  S(t0, { p: 'cl_espera', handheld: .2, cam: CAM('cl_espera', [-1.6, 3.6, 1.1, 1.25, 0, 0], [-2.4, 3.0, 1.1, 1.35, 0, 0]),
    shake: (lt, T) => .15 * doorK(T),
    under: (lt, T) => { posterTilt('cl_espera', posterAng(T)); doorShake('cl_espera', doorK(T)) },
    actors: (lt, T) => { const w = walkPath([[-3.16, 4.9], [-4.4, 2.4], [-5.6, -.6]], lt, .45, 2.4, 0);
      if (lt < .4) return [paciente(T, { ex: 'scared', look: [1, -.1], turn: .6, p: POSE.scared() })];
      return [A('paciente', w.p, pose(walkPose(w.ph * .7, w.k * .6, 0), { ex: 'scared', hold: 'jornal', over: 'f', b: TG(20, -60), f: TG(14, -100, 1), lean: 18, look: [1, 0] }), { T, dir: -1, autoTalk: 0 })] } });
}
// ---------------- pausa g_pausa (3 s): pausa comica - a sala vazia, o jornal no chao, o passarinho na janela ----------------
GSH.g_pausa = [
  [0, { p: 'cl_espera', handheld: .05, cam: CAM('cl_espera', [-1.0, 4.0, 1.0, 1.2, 0, 0], [-1.0, 4.0, 1.0, 1.24, 0, 0]),
    under: (lt) => posterTilt('cl_espera', -13),
    over: (lt) => { const p = proj('cl_espera', -3.0, 4.6, 0); X.save(); X.translate(p[0], p[1]); X.scale(S_('cl_espera', -3, 4.6), S_('cl_espera', -3, 4.6)); X.rotate(.2);
      outl(3); X.fillStyle = '#f4f1e8'; X.beginPath(); X.moveTo(-50, 0); X.lineTo(40, -6); X.lineTo(56, 10); X.lineTo(-40, 16); X.closePath(); X.fill(); X.stroke(); X.restore() } }],
  [1.45, { p: 'cl_sogro', handheld: .05, cam: CAM('cl_sogro', [-3.0, 5.9, 1.55, 2.4, 0, 0], [-3.0, 5.9, 1.55, 2.6, 0, 0]),
    over: (lt) => { const p = proj('cl_sogro', -2.75, 5.86, 1.4), s = S_('cl_sogro', -2.75, 5.86) * 1.4; birdAt(p[0], p[1], s, lt, -1); if (lt > .4 && lt < 1.3) pop(lt - .4, p[0] + 40 * s, p[1] - 80 * s, 'piu!', { size: 60, d: .9, col: '#ffffff', rot: .1 }) } }],
];
