// ===================== CENA 4: SEU ZE E A COBRA (falas 21 a 29) =====================
// Loja do Itham (o mercado do supermercado, cameras mk_*): portas da frente em y 0 (x -1.6..1.6; no mk_door o +x fica a
// esquerda da tela), a grade desce por fora do vidro (shutter). Banheiro da loja (set_animais.py, x 240, cameras bn_*):
// porta na parede esquerda (x 237.75, y .8), vaso em (239.0, 2.82) com assento em z .45, pia com ralo em (240.95, 2.93, .925).
// A Julia sai do vaso, morde o Seu Ze, fica pendurada no traseiro dele e foge pelo ralo da pia sem ninguem ver.
const L_IT = [1.05, .62], L_ZE = [-.55, 1.45];
const INL = a => a && ({ ...a, front: true });   // dentro da loja: desenhado depois da camada B (vidro)
const B_DOOR = [237.75, .8], B_SEAT = [239.0, 2.74], B_WATER = [239.0, 2.80, .455], B_RALO = [240.95, 2.93, .925];
const B_ZE = [238.95, 1.55], B_IT = [238.05, 1.0];
const T_NHAC = 1.0;   // segundo da pausa g_mordida em que a cobra morde
// Seu Ze varrendo (vassoura indo e vindo)
const sweep = (t) => ({ b: TG(-10 + 26 * Math.sin(t * 6), 18, -1), f: TG(34 + 26 * Math.sin(t * 6), 8, 1), lean: 10 });
const BUTT = (k = 1) => ({ b: TG(-34, 8 + 3 * Math.sin(CLK * 20) * k, -1), f: TG(-26, 12 + 3 * Math.sin(CLK * 20 + 1) * k, 1) });   // as duas maos no traseiro
// Julia pendurada no traseiro: ze = ator do Seu Ze (at, z, dir); sw = balanco; dangle = quanto o rabo desce (1 = ate o chao)
function julButt(n, ze, T, o = {}) {
  const d = ze.dir || 1, k = .62, u = 1 / k, sw = (o.sw ?? 1) * Math.sin(CLK * (o.f || 13)) * 16, dg = o.dangle ?? 1, hy = -(o.hy ?? 126);
  const pts = [[-d * 28 + sw, hy + 120 * dg], [-d * 44 + sw * .7, hy + 80 * dg], [-d * 52 + sw * .35, hy + 38 * dg], [-d * 46, hy + 10], [-d * 36, hy + 1], [-d * 27, hy]].map(p => [p[0] * u, p[1] * u]);
  const a = JUL(n, ze.at, T, { mode: 'path', path: pts, ex: o.ex || 'smug', look: [d * .6, .2], w: 19, tongue: 0 }, { z: ze.z || 0, dir: 1, k, noShadow: 1 });
  a.zw = proj(n, ze.at[0], ze.at[1])[2] - .02; return a;   // sempre na frente do Seu Ze
}
// volta correndo pelo banheiro: devolve [x, y], dir e fase
function zeLoop(n, t, sp = 2.5) {
  const a = t * sp, c = [239.35, 1.85], r = [.78, .42], at = [c[0] + r[0] * Math.cos(a), c[1] + r[1] * Math.sin(a)], b = [c[0] + r[0] * Math.cos(a + .05), c[1] + r[1] * Math.sin(a + .05)];
  return { at, dir: sdir(n, at, b), ph: a * Math.hypot(r[0], r[1]) / .98 * .62 / .7 };
}
function zeRun(n, T, t, o = {}) {
  const L = zeLoop(n, t), hop = Math.abs(Math.sin(t * 9)) * .12;
  const ze = A('seuze', L.at, pose(walkPose(L.ph * 1.4, 1, 1), { ex: o.ex || 'cry', turn: .2 }, BUTT(), { tears: 1, sweat: 1 }), { T, dir: L.dir, z: hop, gz: 0, noSh: 0 });
  return [ze, julButt(n, ze, T, { sw: 1.4, f: 15, dangle: .9 })];
}

// ---------------- fala 21 (narrador): a grade da loja desce; o Seu Ze varre ----------------
{
  const t0 = GAT('g_sai');
  S(LT(21) - .2, { p: 'mk_door', handheld: .25, fin: .25, cam: CAM('mk_door', [.25, .95, 1.25, 1.22, 0, 0], [.2, .95, 1.2, 1.36, 0, 0]),
    occ: (lt) => shutter('mk_door', clamp((lt - .7) / 2.6)),
    actors: (lt, T) => { const up = lt > .45 && lt < 3.4;
      return [INL(IT(L_IT, T, { ex: up ? 'neutral' : 'smile', dir: -1, p: up ? { b: [-12, -6], f: TG(-58, -176, 1) } : POSE.idle(), look: up ? [-.4, -.8] : [0, 0], A: { autoTalk: 0 } })),
        INL(ZE(L_ZE, T, { ex: 'stern', dir: 1, p: sweep(CLK), hold: 'broom', A: { autoTalk: 0 } }))] },
    over: (lt) => { if (lt > .7 && lt < 3.3) { const p = proj('mk_door', 0, -.3, 2.2); pop((lt - .7) % 1.3, p[0], p[1] - 60, 'CREEEC...', { size: 46, col: '#fff', d: 1.2 }) } } });
}
// ---------------- fala 22 (Itham): "Pronto, Seu Ze! Acho que terminamos por hoje." ----------------
S(LT(22) - .15, { p: 'mk_door', handheld: .2, occ: () => shutter('mk_door', 1), cam: CAM('mk_door', [.3, 1.1, 1.3, 1.55, 0, 0], [.3, 1.1, 1.3, 1.68, 0, 0]),
  actors: (lt, T) => [INL(IT(L_IT, T, { ex: 'smile', dir: -1, p: lt < .8 ? GUP.clap(CLK) : POSE.explain(CLK) })), INL(ZE(L_ZE, T, { ex: 'stern', dir: 1, p: { b: TG(-10, 18, -1), f: TG(34, 8, 1) }, hold: 'broom' }))] });
// ---------------- fala 23 (Seu Ze): "Finalmente! Vou ali no banheiro rapidinho." (espreguica e sai) ----------------
{
  const tV = wtt('Vou', 119.96), tR = wtt('rapidinho.', 120.66);
  S(LT(23) - .15, { p: 'mk_door', handheld: .2, occ: () => shutter('mk_door', 1), cam: CAM('mk_door', [-.4, 1.5, 1.3, 1.75, 0, 0], [-.5, 1.7, 1.3, 1.6, 0, 0]),
    actors: (lt, T) => { const go = T - tR, w = walkPath([L_ZE, [-1.1, 2.4], [-1.6, 3.6]], go, .1, 1.9);
      const ze = T < tV - .1 ? ZE(L_ZE, T, { ex: 'happy', dir: 1, p: POSE.stretch(), q: { tilt: -6, blink: 1 }, A: { noBlink: 1 } })
        : go < .1 ? ZE(L_ZE, T, { ex: 'smile', dir: -1, p: { b: [-12, -6], f: TG(-60, -96, 1) } })
        : A('seuze', w.p, pose(walkPose(w.ph, w.k), { ex: 'smile' }), { T, dir: sdir('mk_door', w.a, w.b) });
      return [INL(IT(L_IT, T, { ex: 'smile', dir: -1, p: POSE.idle() })), INL(ze)] } });
}
// ---------------- fala 24 (narrador): entra no banheiro assobiando; a Julia espia de dentro do vaso ----------------
{
  const tS = wtt('mas', 123.92) - .15;
  S(LT(24) - .15, { p: 'bn_wide', handheld: .2, cam: CAM('bn_wide', [238.7, 1.6, .9, 1.25, 0, 0], [238.9, 2.0, .8, 1.4, 0, 0]),
    actors: (lt, T) => [WK('bn_wide', 'seuze', [[237.2, .8], [238.0, 1.0], [238.7, 1.8], [238.95, 2.35]], lt, 0, 2.2, T, { ex: 'happy', ex2: 'happy', A: { autoTalk: 0 } })],
    over: (lt) => { const a = proj('bn_wide', 238.4, 1.4, 1.75); notesFX(lt, a[0] + 120 * clamp(lt / 2), a[1], 1) } });
  // close no vaso: a agua borbulha e a Julia espia com cara de quem vai aprontar
  S(tS, { p: 'bn_vaso', handheld: .15, cam: (lt) => { const p = proj('bn_vaso', ...B_WATER); return [p[0], p[1] - 120, lerp(1.25, 1.5, eio(clamp(lt / 2.5)))] },
    actors: (lt, T) => { const e = clamp((lt - .5) / .5) * (1 - clamp((lt - 2.2) / .35)); if (e <= 0) return [];
      const a = JUL('bn_vaso', [B_WATER[0], B_WATER[1]], T, { mode: 'path', path: [[0, 40], [0, 12], [2, -26 * e], [6, -48 * e], [12, -56 * e]], ex: lt > 1.2 ? 'smug' : 'suspicious', look: [.3, .2], dirHead: 0, tongue: lt > 1.4 && lt < 1.7 ? 1 : 0 }, { z: B_WATER[2], dir: -1, k: .62, noShadow: 1 });
      const pr = proj('bn_vaso', ...B_WATER); a.clip = () => X.rect(-4000, -4000, 9000, 4000 + pr[1] + 4); return [a] },
    over: (lt) => { const p = proj('bn_vaso', ...B_WATER), s = pxm('bn_vaso', B_WATER[0], B_WATER[1]);
      X.save(); X.strokeStyle = 'rgba(255,255,255,.75)'; X.lineWidth = 4; for (let i = 0; i < 3; i++) { const r = ((lt * .9 + i / 3) % 1); X.globalAlpha = (1 - r) * .8; X.beginPath(); X.ellipse(p[0], p[1], s * .05 + r * s * .12, (s * .05 + r * s * .12) * .32, 0, 0, 7); X.stroke() }
      X.globalAlpha = 1; X.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const b = (lt * 1.3 + i * .27) % 1; X.beginPath(); X.arc(p[0] + Math.sin(i * 2.1) * s * .07, p[1] - b * s * .1, s * .008 * (1 + i % 2), 0, 7); X.fill() } X.restore() } });
}
// ---------------- pausa g_mordida (1,8 s): senta, le o jornal assobiando... NHAC! ----------------
STARTLE_G.push(['g_mordida', T_NHAC, 1]);
GSH.g_mordida = [[0, { p: 'bn_wide', handheld: .2, cam: (lt) => lt < T_NHAC ? camOn('bn_wide', B_SEAT[0], B_SEAT[1], .8, lerp(1.6, 1.8, lt / T_NHAC), 0, 0) : camOn('bn_wide', B_SEAT[0], B_SEAT[1], 1.1, 1.5, 0, -40),
  shake: (lt) => lt > T_NHAC && lt < T_NHAC + .5 ? (1 - (lt - T_NHAC) / .5) * .8 : 0,
  actors: (lt, T) => { if (lt < T_NHAC) return [ZE(B_SEAT, T, { ex: 'happy', dir: -1, p: SIT({ b: TG(18, -58), f: TG(40, -62) }), hold: 'jornal', q: { tilt: 4 * Math.sin(lt * 5) }, A: { autoTalk: 0 } })];
    const j = clamp((lt - T_NHAC) / .3), z = Math.sin(j * Math.PI * .5) * .75 + (lt > T_NHAC + .3 ? Math.sin((lt - T_NHAC - .3) * 10) * .04 : 0);
    const ze = A('seuze', B_SEAT, pose(POSE.armsOut(), { ex: 'shock', turn: .1 }, { tears: 0, sweat: 1, shake: 1 }), { T, dir: -1, z, gz: 0, autoTalk: 0 });
    return [ze, julButt('bn_wide', ze, T, { sw: .4, dangle: 1.3, ex: 'angry' })] },
  over: (lt) => { if (lt < T_NHAC) { const a = proj('bn_wide', B_SEAT[0] - .1, B_SEAT[1], 1.55); notesFX(lt, a[0], a[1], .8) }
    if (lt > T_NHAC && lt < T_NHAC + .75) { const p = proj('bn_wide', B_SEAT[0] + .25, B_SEAT[1], 1.2); pop(lt - T_NHAC, p[0] + 330, p[1] - 120, 'NHAC!', { size: 92, col: '#fff', rot: -.1, d: .75 }) } } }]];
// ---------------- fala 25 (Seu Ze): "AI! UMA COBRA MORDEU MINHA BUNDA! AI, AI, AI! SOCORRO!" (corre em volta) ----------------
{
  const t0 = GAT('g_mordida');
  S(t0, { p: 'bn_wide', handheld: .35, cam: (lt) => { const L = zeLoop('bn_wide', lt), p = proj('bn_wide', L.at[0], L.at[1], .9), c = proj('bn_wide', 239.35, 1.85, .9); return [lerp(c[0], p[0], .35), lerp(c[1], p[1], .35), 1.3] },
    shake: (lt) => .12,
    actors: (lt, T) => zeRun('bn_wide', T, lt) });
  PUNCH_EP.push([wtt('BUNDA!', 129.29), 'seuze', 1.35, { sh: .5 }]);
}
// ---------------- fala 26 (Itham, chegando na porta): "O QUE FOI, SEU ZE?!" ----------------
{
  const t0 = LT(26) - .15, base = LT(26) - .15 - GAT('g_mordida');
  S(t0, { p: 'bn_wide', handheld: .3, cam: CAM('bn_wide', [238.6, 1.4, .95, 1.2, 0, 0], [238.6, 1.4, .95, 1.3, 0, 0]),
    actors: (lt, T) => [...zeRun('bn_wide', T, base + lt), WK('bn_wide', 'itham', [[237.1, .8], [B_IT[0], B_IT[1]]], lt, 0, .55, T, { run: 1, ex: 'shock', stop: () => POSE.armsOut(), sdir: 1 })] });
}
// ---------------- fala 27 (Seu Ze): "FOI MINHA COBRA! ELA ME MORDEU!" (para, chorando, aponta para a cobra pendurada) ----------------
S(LT(27) - .15, { p: 'bn_wide', handheld: .25, cam: CAM('bn_wide', [B_ZE[0] - .2, B_ZE[1], 1.0, 1.8, 0, 0], [B_ZE[0] - .2, B_ZE[1], 1.0, 2.0, 0, 0]),
  actors: (lt, T) => { const ze = ZE(B_ZE, T, { ex: 'cry', dir: -1, p: { b: TG(-34, 8, -1), f: TG(-70, -10 + 6 * Math.sin(CLK * 8), 1) }, q: { tears: 1, shake: .4 } });
    return [IT(B_IT, T, { ex: 'shock', dir: 1, p: POSE.armsOut() }), ze, julButt('bn_wide', ze, T, { sw: .5, f: 5, ex: 'smug' })] } });
// ---------------- fala 28 (Itham): "COMO ASSIM?! E A SUA PROPRIA COBRA!" ----------------
S(LT(28) - .15, { p: 'bn_wide', handheld: .25, cam: CAM('bn_wide', [B_IT[0] + .3, B_IT[1], 1.2, 1.75, 0, 0], [B_IT[0] + .3, B_IT[1], 1.2, 1.9, 0, 0]),
  actors: (lt, T) => { const ze = ZE(B_ZE, T, { ex: 'cry', dir: -1, p: BUTT(.3), q: { tears: 1 } });
    return [IT(B_IT, T, { ex: lt < 1.0 ? 'shock' : 'angry', dir: 1, p: lt < 1.0 ? POSE.handsHead() : POSE.point() }), ze, julButt('bn_wide', ze, T, { sw: .4, f: 5, ex: 'smug' })] } });
PUNCH_EP.push([wtt('PRÓPRIA', 138.42), 'itham', 1.3, { sh: .3 }]);
// ---------------- fala 29 (narrador): enquanto ele reclama, a Julia solta, desliza ate a pia e some pelo ralo ----------------
{
  const t0 = LT(29) - .2, tP = wtt('aproveitou', 142.81) + .35;
  const snAt = (lt) => { const m = clamp((lt - .75) / 2.6); return [lerp(B_ZE[0] + .25, 240.75, m), lerp(B_ZE[1] + .1, 2.72, m)] };
  S(t0, { p: 'bn_wide', handheld: .2, cam: (lt) => { const a = proj('bn_wide', B_ZE[0] - .3, B_ZE[1], 1.05), sn = snAt(lt), b = proj('bn_wide', sn[0], sn[1], .3), k = clamp((lt - .6) / 2); return [lerp(a[0], b[0], .2 + .5 * eio(k)), lerp(a[1], b[1], .15 + .45 * k), lerp(1.3, 1.55, eio(k))] },
    actors: (lt, T) => { const ze = ZE(B_ZE, T, { ex: 'angry', dir: -1, p: { b: TG(-34, 8, -1), f: TG(44 + 20 * Math.sin(CLK * 6), -60 + 20 * Math.sin(CLK * 4), 1) }, A: { autoTalk: 0 } });
      const it = IT(B_IT, T, { ex: 'tired', dir: 1, p: POSE.chin(), A: { autoTalk: 0 } }), acts = [it, ze];
      if (lt < .35) acts.push(julButt('bn_wide', ze, T, { sw: .3, f: 5, ex: 'smug' }));
      else { const f = clamp((lt - .35) / .25), at = snAt(lt);
        acts.push(f < 1 ? JUL('bn_wide', [B_ZE[0] + .2, B_ZE[1] + .08], T, { mode: 'coil', ex: 'surprised', up: .4 }, { z: .7 * (1 - f * f), k: .62, dir: 1, noShadow: f < .9 })
          : JUL('bn_wide', at, T, { mode: 'slither', L: 260, speed: 8, ex: 'smug', up: .5, look: [-.6, 0] }, { k: .62, dir: 1 })) }
      return acts },
    over: (lt) => { if (lt > .35 && lt < .9) { const p = proj('bn_wide', B_ZE[0] + .2, B_ZE[1] + .08, 0); pop(lt - .6, p[0] + 40, p[1] - 30, 'ploft', { size: 40, col: '#fff', d: .4 }) } } });
  // close na pia: o corpo passa pela borda e escorrega para dentro do ralo, a ponta do rabo por ultimo
  const TRK = [[240.74, 2.70, -.35], [240.77, 2.70, .4], [240.8, 2.72, .8], [240.82, 2.735, .935], [240.88, 2.83, .925], [240.93, 2.9, .925], [B_RALO[0], B_RALO[1], B_RALO[2]]];
  S(tP, { p: 'bn_pia', handheld: .15, cam: (lt) => { const p = proj('bn_pia', ...B_RALO); return [p[0] - 120, p[1] + 80, lerp(1.0, 1.12, eio(clamp(lt / 3)))] },
    actors: (lt, T) => {
      const P = TRK.map(v => proj('bn_pia', ...v)), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const tot = L[L.length - 1], pr = P[P.length - 1], k = .62, s = pxm('bn_pia', B_RALO[0], B_RALO[1]) * 1.75 / 285 * k, Ls = 290 * s;
      const head = tot - 900 + (lt < 1.3 ? lt * 700 : 910 + (lt - 1.3) * 1500), a0 = head - Ls, a1 = Math.min(head, tot); if (a0 >= tot) return [];
      const at = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const u = clamp((d - L[i - 1]) / Math.max(1, L[i] - L[i - 1])); return [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)] };
      const pts = []; for (let i = 0; i <= 44; i++) { const d = lerp(a0, a1, i / 44), q = at(Math.max(0, d)), q2 = at(Math.max(0, d) + 30), tx = q2[0] - q[0], ty = q2[1] - q[1], tl = Math.hypot(tx, ty) || 1;
        const w = Math.sin(d / (24 * s) - CLK * 9) * 14 * clamp((tot - d) / (90 * s)); pts.push([(q[0] - pr[0]) / s - ty / tl * w, (q[1] - pr[1]) / s + tx / tl * w - (d < 0 ? d / s : 0)]) }
      return [JUL('bn_pia', [B_RALO[0], B_RALO[1]], T, { mode: 'path', path: pts, ex: 'smug', look: [.5, -.3], noHead: head > tot - 4, dirHead: 0 }, { z: B_RALO[2], k, dir: 1, noShadow: 1 })] },
    over: (lt) => { const p = proj('bn_pia', ...B_RALO), s = pxm('bn_pia', B_RALO[0], B_RALO[1]);   // o ralo por cima (o corpo some dentro)
      if (lt > 1.27) { X.save(); X.fillStyle = '#1c1c22'; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.ellipse(p[0], p[1], s * .04, s * .04 * .42, 0, 0, 7); X.fill();
      X.strokeStyle = '#c9ced8'; X.lineWidth = 10; X.beginPath(); X.ellipse(p[0], p[1], s * .045, s * .045 * .42, 0, 0, 7); X.stroke(); X.restore() }
      const tS = 1.3 + 290 * pxm('bn_pia', B_RALO[0], B_RALO[1]) * 1.75 / 285 * .62 / 1500; if (lt > tS - .2 && lt < tS + .6) pop(lt - tS + .2, p[0] + 160, p[1] - 160, 'SLURP!', { size: 70, col: '#fff', d: .8 }) } });
}
