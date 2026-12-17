// ===================== CENA 5: O PLOT TWIST (falas 33 a 41) e o final =====================
// Clinica (cl_*): o sogro sentado na fileira de cadeiras do fundo (SOG_SEAT), lendo uma revista. O Itham sai do consultorio
// zonzo. Depois o sogro foge pela porta de vidro (x -5.97, y -1.6) e pela fachada (fc_ext), com o medico atras.
const T_EXIT = wtt('saiu', 122.87), T_CAMB = wtt('cambaleando', 124.11);
const IT_SOG = [-1.75, 4.45];
const sogro = (n, at, T, o = {}) => P('sogro', at, T, { dir: o.dir ?? 1, ex: o.ex || 'smirk', p: o.p || POSE.read(), hold: o.hold === undefined ? 'revista' : o.hold, turn: o.turn ?? .3, look: o.look, q: { ...(o.stand ? {} : SIT()), ...(o.q || {}) }, A: o.A });
// cambaleio: anda torto, o corpo pende de um lado para o outro
const wobble = (lt, k = 1) => ({ tilt: 12 * Math.sin(lt * 4) * k, lean: 8 + 6 * Math.sin(lt * 4 + 1) * k, headX: 5 * Math.sin(lt * 4) * k });

// ---------------- fala 33 (narrador): "Itham finalmente saiu do consultorio, cambaleando dramaticamente!" ----------------
{
  const t0 = LT(33) - .2;
  S(t0, { p: 'cl_porta', handheld: .15, cam: CAM('cl_porta', [3.2, 5.6, 1.2, 1.3, 0, 0], [2.9, 5.4, 1.2, 1.45, 0, 0]),
    under: (lt, T) => { posterTilt('cl_porta', -13); doorOpen('cl_porta', 85 * eio(clamp((T - LT(33)) / 1.2))) },
    actors: (lt, T) => { const w = walkPath([[3.25, 6.3], [3.2, 5.5], [2.2, 4.9]], T - LT(33), .8, 3.4, 0);
      const a = A('itham', w.p, pose(w.moving ? walkPose(w.ph * .8, w.k * .7, 0) : POSE.idle(), { ex: 'dazed', pack: 1, hold: null, b: TG(-50, -20), f: TG(40, -10), ...wobble(lt) }), { T, dir: w.p[0] < 3.1 ? -1 : 1, autoTalk: 0 });
      if (w.p[1] > 5.97) a.clip = doorClip('cl_porta', 85);
      return [a] },
    over: (lt, T) => { if (T > T_EXIT - .3) { const p = proj('cl_porta', MID([3.2, 5.5], [2.2, 4.9], clamp((T - LT(33) - .8) / 2.6))[0], MID([3.2, 5.5], [2.2, 4.9], clamp((T - LT(33) - .8) / 2.6))[1], 2.0); dizzyFX(CLK, p[0], p[1], 60, 1) } } });
  // a sala de espera: ele atravessa cambaleando ate o sogro, que le revista
  S(T_CAMB + .45, { p: 'cl_espera', handheld: .2, cam: CAM('cl_espera', [0, 4.6, 1.1, 1.2, 0, 0], [-.8, 4.6, 1.1, 1.3, 0, 0]),
    under: () => posterTilt('cl_espera', -13),
    actors: (lt, T) => { const w = walkPath([[1.8, 4.7], [.2, 4.3], IT_SOG], lt, 0, 2.2, 0);
      return [A('itham', w.p, pose(w.moving ? walkPose(w.ph * .8, w.k * .7, 0) : POSE.idle(), { ex: 'dazed', pack: 1, b: TG(-50, -20), f: TG(40, -10), ...wobble(lt) }), { T, dir: -1, autoTalk: 0 }),
        sogro('cl_espera', SOG_SEAT, T, { ex: 'neutral' })] },
    over: (lt) => { const p = proj('cl_espera', ...walkPath([[1.8, 4.7], [.2, 4.3], IT_SOG], lt, 0, 2.2, 0).p, 2.0); dizzyFX(CLK, p[0], p[1], 50, 1) } });
}
const twoSog = (o) => ({ p: 'cl_sogro', handheld: .2, ...o });
const itS = (T, o = {}) => IT(o.at || IT_SOG, T, { dir: o.dir ?? -1, ex: o.ex || 'dazed', p: o.p, hold: o.hold ?? null, holdB: o.holdB, turn: o.turn ?? .3, look: o.look, q: { pack: 1, ...(o.q || {}) } });
// ---------------- fala 34: sogro "E ai, fez o exame?" ----------------
S(LT(34) - .2, twoSog({ cam: CAM('cl_sogro', [-2.2, 5.0, 1.0, 1.35, 0, 0], [-2.2, 5.0, 1.0, 1.5, 0, 0]),
  actors: (lt, T) => [sogro('cl_sogro', SOG_SEAT, T, { ex: 'smirk', p: lt > .2 ? { b: TG(18, -30), f: TG(40, -40) } : POSE.read(), look: [1, -.2], turn: .5 }), itS(T, { q: wobble(lt, .4) })] }));
// ---------------- fala 35: Itham "Fiz... e nunca mais quero completar aniversario!" (olhar perdido) ----------------
S(LT(35) - .15, twoSog({ dof: 1, cam: CAM('cl_sogro', [IT_SOG[0], IT_SOG[1], 1.5, 2.6, 0, 0], [IT_SOG[0], IT_SOG[1], 1.5, 2.9, 0, 0]),
  actors: (lt, T) => [itS(T, { ex: T > wtt('nunca', 130.19) ? 'cry' : 'dazed', look: [0, 0], turn: .05, q: { tears: T > wtt('nunca', 130.19) ? .8 : 0, shake: .15 } })] }));
// ---------------- fala 36: sogro "HAHAHAHA!" ----------------
S(LT(36) - .15, twoSog({ cam: CAM('cl_sogro', [SOG_SEAT[0], SOG_SEAT[1], 1.0, 2.0, 0, 0], [SOG_SEAT[0], SOG_SEAT[1], 1.0, 2.2, 0, 0]),
  actors: (lt, T) => [sogro('cl_sogro', SOG_SEAT, T, { ex: 'laugh', p: { b: TG(-20, -40), f: TG(50, 10 + 20 * Math.abs(Math.sin(lt * 10))) }, hold: null, q: riso(lt) })] }));
// ---------------- fala 37: Itham "Ta rindo do que?! Voce tambem tem 40 anos!" ----------------
{
  const t0 = LT(37) - .15, tV = wtt('Você', 135.57);
  S(t0, twoSog({ cam: CAM('cl_sogro', [-2.1, 4.9, 1.1, 1.6, 0, 0], [-2.1, 4.9, 1.1, 1.75, 0, 0]),
    actors: (lt, T) => [sogro('cl_sogro', SOG_SEAT, T, { ex: T > tV + .4 ? 'confused' : 'laugh', p: { b: TG(-20, -40), f: TG(50, 10) }, hold: null, q: T > tV + .4 ? {} : riso(lt, .6) }),
      itS(T, { ex: T > tV - .2 ? 'evil' : 'annoyed', p: T > tV - .2 ? POSE.point() : GUP.hips() })] }));
  PUNCH_EP.push([wtt('40', 136.35), 'itham', 1.2, { sh: .2 }]);
}
// ---------------- fala 38: sogro "O QUE?!" ----------------
S(LT(38) - .1, twoSog({ dof: 1, cam: CAM('cl_sogro', [SOG_SEAT[0], SOG_SEAT[1], 1.25, 2.8, 0, 0], [SOG_SEAT[0], SOG_SEAT[1], 1.25, 3.0, 0, 0]), shake: (lt) => .35 * Math.exp(-lt * 3),
  actors: (lt, T) => [sogro('cl_sogro', SOG_SEAT, T, { ex: 'horror', p: POSE.handsFace(), hold: null, q: { shake: .4 } })] }));
PUNCH_EP.push([LT(38), 'sogro', 1.15, { sh: .5, fl: .2 }]);
// ---------------- fala 39: Itham "E JA MARQUEI SUA CONSULTA!" (o papel; o medico aparece na porta com a prancheta) ----------------
{
  const t0 = LT(39) - .15, tC = wtt('CONSULTA!', 139.35);
  S(t0, twoSog({ cam: CAM('cl_sogro', [-2.0, 4.8, 1.2, 1.7, 0, 0], [-2.0, 4.8, 1.2, 1.85, 0, 0]),
    actors: (lt, T) => [sogro('cl_sogro', SOG_SEAT, T, { ex: 'horror', p: POSE.scared(), hold: null, look: [1, -.3] }), itS(T, { ex: 'evil', p: { b: TG(-12, -6), f: TG(70, -150, -1) }, hold: 'consulta' })] }));
  S(tC - .1, { p: 'cl_espera', handheld: .2, cam: CAM('cl_espera', [2.4, 5.2, 1.3, 1.5, 0, 0], [2.6, 5.3, 1.3, 1.65, 0, 0]),
    under: (lt) => { posterTilt('cl_espera', -13); doorOpen('cl_espera', 80 * eio(clamp(lt / .3))) },
    actors: (lt, T) => [medC('cl_espera', [DOOR_CL[0] + .05, 5.75], T, { dir: -1, ex: 'mania', hold: 'prancheta', p: { b: TG(-60, -170 + 15 * Math.sin(lt * 12), 1), f: TG(40, -60) }, turn: .2 }),
      sogro('cl_espera', SOG_SEAT, T, { ex: 'horror', p: POSE.scared(), hold: null }), itS(T, { ex: 'smug', hold: 'consulta', p: { b: TG(-12, -6), f: TG(70, -150, -1) } })] });
}
// ---------------- fala 40: sogro "ITHAAAAAM!" ----------------
S(LT(40) - .1, twoSog({ dof: 1, handheld: .5, cam: CAM('cl_sogro', [SOG_SEAT[0], SOG_SEAT[1] - .2, 1.5, 3.0, 0, 0], [SOG_SEAT[0], SOG_SEAT[1] - .2, 1.6, 3.4, 0, 0]), shake: () => .5,
  actors: (lt, T) => [sogro('cl_sogro', [SOG_SEAT[0], SOG_SEAT[1] - .2], T, { stand: 1, ex: 'horror', p: POSE.handsHead(), hold: null, q: { shake: 1, air: 30 * Math.sin(clamp(lt / .5) * Math.PI) } })] }));
PUNCH_EP.push([LT(40), 'sogro', 1.15, { sh: .8, fl: .3 }]);
// ---------------- pausa g_corre (2 s): o sogro foge pela sala, o medico atras com a prancheta; o Itham da tchauzinho ----------------
GSH.g_corre = [[0, { p: 'cl_espera', handheld: .35, cam: CAM('cl_espera', [-.8, 3.0, 1.1, 1.12, 0, 0], [-1.6, 2.6, 1.1, 1.2, 0, 0]),
  under: () => posterTilt('cl_espera', -13),
  actors: (lt, T) => { const s = walkPath([[-2.54, 4.8], [-3.6, 2.0], [-5.7, -1.6]], lt, 0, 1.6, 1), m = walkPath([[3.0, 5.4], [-.5, 3.0], [-3.9, .2]], lt, .2, 2.0, 1);
    return [A('sogro', s.p, pose(walkPose(s.ph, s.k, 1), { ex: 'horror', b: TG(-60, -190, 1), f: TG(60, -190, -1) }), { T, dir: -1, autoTalk: 0 }),
      A('medico', m.p, pose(walkPose(m.ph, m.k, 1), { ex: 'mania', hold: 'prancheta' }), { T, dir: -1, autoTalk: 0 }),
      IT(IT_SOG, T, { dir: 1, ex: 'smug', p: GUP.wave(CLK), hold: 'consulta', q: { pack: 1 } })] },
  over: (lt) => { const p = proj('cl_espera', -3.6, 2.2, 1.0); dustFX(CLK, .5, p[1] + 100) } }]];
// ---------------- fala 41 (narrador): "E assim comecou a segunda temporada: SOBREVIVENDO AO SOGRO NO CONSULTORIO!" ----------------
{
  const t0 = LT(41) - .2, tF = wtt('SOBREVIVENDO', 144.84) - .35;
  S(t0, { p: 'fc_ext', handheld: .3, cam: CAM('fc_ext', [700, 8.2, 1.4, 1.2, 0, 0], [698, 8.2, 1.4, 1.3, 0, 0]),
    actors: (lt, T) => { const s = walkPath([[700, 9.0], [698.5, 8.2], [688, 8.0]], lt, 0, 3.6, 1), m = walkPath([[700, 9.2], [699, 8.3], [690, 8.1]], lt, .7, 4.4, 1);
      return [A('sogro', s.p, pose(walkPose(s.ph, s.k, 1), { ex: 'horror', b: TG(-60, -190, 1), f: TG(60, -190, -1) }), { T, dir: -1, autoTalk: 0 }),
        A('medico', m.p, pose(walkPose(m.ph, m.k, 1), { ex: 'mania', hold: 'prancheta' }), { T, dir: -1, autoTalk: 0 }),
        IT([701.6, 8.6], T, { dir: -1, ex: 'laugh', p: GUP.wave(CLK), hold: 'consulta', q: { pack: 1, ...riso(lt, .5) } })] },
    post: (lt, T) => { if (T > tF) fimCard40(T - tF, 99) } });
}
// ---------------- pausa g_fim (5 s): cartela final ----------------
GSH.g_fim = [[0, { p: 'fc_ext', handheld: .2, frz: null, cam: CAM('fc_ext', [698, 8.2, 1.4, 1.3, 0, 0], [698, 8.2, 1.4, 1.35, 0, 0]),
  actors: (lt, T) => [IT([701.6, 8.6], T, { dir: -1, ex: 'laugh', p: GUP.wave(CLK), hold: 'consulta', q: { pack: 1 } })],
  post: (lt) => fimCard40(lt + 3, 99), fout: 1.0 }]];
