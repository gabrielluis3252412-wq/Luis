// ===================== CENA 3: A PERSEGUICAO ABSURDA (falas 16 a 25) =====================
// Ladeira (lb_*): no alto (z 0, y < 0) o caminhao de mudancas com a traseira aberta para -y (vao em y -9.0, x 501.1..503.3,
// piso do bau a .75 m, rampa de y -11.2 a -9.05); a rua desce de y 0 (z 0) a y 40 (z -10) e para na mureta da piscina (y 44.5);
// o onibus 'bus' (sprite) do outro lado, janelas a z -7.7 no lado de -y (y 60.35).
// Bau por dentro (tk_*): x 800, traseira em y -2.96 (as portas sao desenhadas: truckDoors), la fora a rua a z -.8.
// Onibus por dentro (on_*): corredor ao longo de +y, motorista sentado em (599.35, 10.5), catraca em (600.65, 9.2).
const zr = y => y <= 0 ? 0 : y >= 40 ? -10 : -10 * y / 40;
const SLOPE = Math.atan2(10, 40) / D2R;   // 14 graus
const TKX = 502.2, TKY = -9.0;
const T_RAMP = wtt('entrando', 56.01) - .1, T_IN = wtt('caminhão', 57.25), T_OPEN = wtt('porta', 63.39) - .05;
const T_JUMP = wtt('caminhão,', 69.89) - .25, T_LAND = wtt('carrinho', 71.63) - .2, T_ROLL = T_LAND + .5;
const T_HIT = wtt('piscina,', 80.09) - .1, T_FLY = T_HIT + .15, T_WINB = wtt('caiu', 82.37) + .05;
const CART0 = [499.6, -12.6];
// o medico na rua, de chapeu de festa e lingua de sogra
const DOC_ST = [500.6, -12.4];
const docParty = (n, at, T, o = {}) => P('medico', at, T, { dir: o.dir ?? 1, ex: o.ex || 'mania', p: o.p || { b: TG(-40, -150, 1), f: TG(30, -116, 1), over: 'f' }, hold: o.hold ?? 'lingua', turn: o.turn ?? .3, look: o.look, q: { hat: 3, ...(o.q || {}) }, A: o.A });
// carrinho descendo a ladeira: y(t) acelerando a partir de T_ROLL (relogio da narracao), com as pausas no meio
const CART_Y = tau => { const dt = Math.max(0, tau - tinv(T_ROLL)); return CART0[1] + 1.2 * dt * dt + 1.0 * dt };   // tau: relogio do episodio
const cartAt = () => { const y = Math.min(CART_Y(CLK), 44.1); return [CART0[0] + (y > 0 ? .4 : 0), y] };

// ---------------- fala 16 (narrador): "Itham pedalou tao rapido que acabou entrando dentro de um caminhao de mudancas!" ----------------
{
  const t0 = LT(16) - .2, tR = wtt('rápido', 55.03);
  const path = [[495.5, -12.9], [TKX, -12.7], [TKX, -11.3], [TKX, -9.1], [TKX, -7.6]];
  const pos = (lt) => { const T = t0 + lt; if (T < T_RAMP) { const u = clamp(lt / (T_RAMP - t0)); return walkPath(path.slice(0, 3), u, 0, 1).p } const u = clamp((T - T_RAMP) / (T_IN - T_RAMP)); return walkPath(path.slice(2), u, 0, 1).p };
  S(t0, { p: 'lb_truck', handheld: .35, cam: (lt) => { const T = t0 + lt; return camOn('lb_truck', lerp(499.5, 501.8, eio(clamp(lt / 3))), lerp(-12.5, -10.5, eio(clamp(lt / 3))), 1.2, lerp(1.3, 1.6, eio(clamp((T - tR) / 2))), 0, 0) },
    shake: (lt, T) => T > T_IN ? .45 * Math.exp(-(T - T_IN) * 2.5) : 0,
    actors: (lt, T) => { const p = pos(lt), up = p[1] > -11.3 ? clamp((p[1] + 11.25) / 2.15) * .75 : 0, fast = T > tR - .1 ? 1 : .6, ph = lt * (8 + 10 * fast);
      if (T > T_IN + .05) return [];
      const ang = p[1] > -11.3 && p[1] < -9.05 ? -19 : 0, dir = T < T_RAMP ? 1 : 1;
      const a = A('itham', [p[0], p[1] - .01], pose(rideQ(ph, { lean: 22 }), { ex: fast > .9 ? 'determined' : 'angry', hold: 'pao3', pack: 1 }), { T, dir, z: up, autoTalk: 0, rot: ang * .6, rotY: 0 });
      const b = BIKE('lb_truck', p, { spin: ph * 1.2, z: up, rot: ang * .6 });
      if (p[1] > -9.05) { const clip = () => { const Q = [[TKX - 1.1, TKY, .85], [TKX + 1.1, TKY, .85], [TKX + 1.1, TKY, 3.4], [TKX - 1.1, TKY, 3.4]].map(v => proj('lb_truck', ...v)); Q.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.closePath() }; a.clip = clip; b.clip = clip; a.alpha = .7 }
      return [b, a] },
    over: (lt, T) => { const p = pos(lt), s = scr('lb_truck', p[0], p[1], .8); if (T > tR - .1 && T < T_IN) { dashLines(s.x - 60, s.y, 1.2, 1, 1); const q = proj('lb_truck', p[0], p[1], 0); dustFX(CLK, .6, q[1]) }
      if (T > T_IN) { const q = proj('lb_truck', TKX, TKY, 2.6); pop(T - T_IN, q[0], q[1] - 120, 'CABRUUUM!', { size: 96, d: 1.4 }) } } });
  PUNCH_EP.push([T_IN, null, 1.12, { sh: .5 }]);
}
// ---------------- pausa g_entra (1,2 s): dentro do bau, as portas batem e fica escuro; ele caido com a bicicleta nas caixas ----------------
const IN_IT = [799.85, -.9];
GSH.g_entra = [[0, { p: 'tk_in', handheld: .3, beam: 0, cam: CAM('tk_in', [799.9, -1.3, .75, 1.15, 0, 0], [799.9, -1.3, .75, 1.25, 0, 0]), shake: (lt) => lt > .35 ? .4 * Math.exp(-(lt - .35) * 4) : 0,
  under: (lt) => truckDoors('tk_in', clamp(1 - lt / .35)),
  actors: (lt, T) => [BIKE('tk_in', [800.2, -2.0], { rot: -70, back: -.1 }), A('itham', IN_IT, pose(POSE.sitWall(), { ex: 'dazed', hold: 'pao3', pack: 1, tilt: -10 }), { T, dir: 1, autoTalk: 0 })],
  post: (lt) => { fill('#000', .25 * clamp((lt - .3) / .3)); if (lt > .35) pop(lt - .35, W * .5, H * .3, 'BLAM!', { size: 110, d: .8 }) } }]];
// ---------------- fala 17: Itham "FINALMENTE! ESTOU LIVRE!" (comemora no escuro) ----------------
{
  const t0 = LT(17) - .2, tL = wtt('LIVRE!', 60.92);
  S(t0, { p: 'tk_in', handheld: .3, beam: 0, cam: CAM('tk_in', [IN_IT[0], IN_IT[1], 1.05, 1.25, 0, 0], [IN_IT[0], IN_IT[1], 1.1, 1.4, 0, 0]), under: () => truckDoors('tk_in', 0, 1),
    actors: (lt, T) => { const up = lt < .35 ? lt / .35 : 1, jump = T > tL - .15 ? Math.max(0, Math.sin((T - tL + .15) * 7)) * 30 : 0;
      return [BIKE('tk_in', [800.2, -2.0], { rot: -70, back: -.1 }), IT(IN_IT, T, { ex: 'laugh', p: T > tL - .2 ? { b: TG(-60, -200, 1), f: TG(60, -200, -1) } : { b: TG(-50, -170 + 20 * Math.sin(lt * 9), 1), f: TG(50, -170 + 20 * Math.sin(lt * 9 + 2), -1) },
        hold: 'pao3', turn: .1, q: { pack: 1, air: jump, lean: 6 * Math.sin(lt * 6), tilt: 6 * Math.sin(lt * 6 + 1), squash: up < 1 ? .3 : 0 } })] },
    post: () => fill('#000', .22) });
  PUNCH_EP.push([tL, 'itham', 1.15, { sh: .2 }]);
}
// ---------------- fala 18 (narrador): "Mas, quando abriu a porta do caminhao..." ----------------
const DOC_OUT = [800.15, -4.6];
{
  const t0 = LT(18) - .2;
  S(t0, { p: 'tk_door', handheld: .25, beam: 0, cam: (lt) => { const T = t0 + lt; return camOn('tk_door', 800, -2.6, 1.15, lerp(1.25, 1.55, eio(clamp((T - T_OPEN) / 1.2))), 0, 0) },
    under: (lt, T) => truckDoors('tk_door', eio(clamp((T - T_OPEN) / .5)), 1),
    actors: (lt, T) => { const w = walkPath([[800.2, -.6], [800.05, -2.45]], lt, .1, T_OPEN - t0 - .2, 0); const op = T > T_OPEN - .25;
      const L = [w.moving ? A('itham', w.p, pose(walkPose(w.ph, w.k, 0), { ex: 'happy', hold: 'pao3', pack: 1, back: 1 }), { T, dir: 1, autoTalk: 0 })
        : IT([800.05, -2.45], T, { ex: 'happy', p: op ? POSE.push() : POSE.idle(), hold: 'pao3', q: { pack: 1, back: 1 }, turn: 0 })];
      if (T > T_OPEN + .1) L.push(docParty('tk_door', DOC_OUT, T, { A: { z: -.8 }, dir: 1, turn: 0, q: { hat: 3 } }));
      return L },
    post: (lt, T) => { fill('#000', .18 * (1 - clamp((T - T_OPEN) / .4))); lightFlood(.75 * clamp((T - T_OPEN) / .3) * (1 - .6 * clamp((T - T_OPEN - .5) / 1))) } });
}
// ---------------- pausa g_abre (1,1 s): pela porta aberta, o medico la embaixo, sorrindo, com a lingua de sogra ----------------
GSH.g_abre = [[0, { p: 'tk_door', handheld: .2, beam: 0, cam: CAM('tk_door', [DOC_OUT[0], DOC_OUT[1], .4, 2.3, 0, 0], [DOC_OUT[0], DOC_OUT[1], .45, 2.9, 0, 0]), under: () => truckDoors('tk_door', 1),
  actors: (lt, T) => [docParty('tk_door', DOC_OUT, T, { A: { z: -.8 }, turn: 0, ex: 'grin', p: { b: TG(-20, -60), f: TG(30, -116, 1), over: 'f' } })],
  post: (lt) => lightFlood(.25) }]];
// ---------------- fala 19: medico "SURPRESAAAA!" (confete!) ----------------
const IT_DOOR = [TKX - .2, TKY - .15];
{
  const t0 = LT(19) - .15;
  S(t0, { p: 'lb_truck', handheld: .35, cam: CAM('lb_truck', [501.4, -10.8, 1.3, 1.85, 0, 0], [501.4, -10.8, 1.3, 2.05, 0, 0]), shake: (lt) => .3 * Math.exp(-lt * 2),
    actors: (lt, T) => [IT(IT_DOOR, T, { dir: -1, ex: 'horror', p: POSE.scared(), hold: 'pao3', q: { pack: 1, lean: -10, shake: .4 }, A: { z: .75 } }),
      docParty('lb_truck', DOC_ST, T, { ex: 'mania', p: { b: TG(-60, -190, 1), f: TG(30, -116, 1), over: 'f' }, q: { air: 20 * Math.abs(Math.sin(lt * 5)) } })],
    post: (lt) => confettiFX(lt, 1, W * .42, H * .5) });
  PUNCH_EP.push([LT(19) + .1, 'medico', 1.18, { sh: .4, fl: .2 }]);
}
// ---------------- fala 20: Itham "ESSE HOMEM E UM DEMONIO!" ----------------
{
  const t0 = LT(20) - .15, tD = wtt('DEMÔNIO!', 68.0);
  S(t0, { p: 'lb_truck', handheld: .35, dof: 1, cam: CAM('lb_truck', [IT_DOOR[0], IT_DOOR[1], 2.3, 2.7, 0, 0], [IT_DOOR[0], IT_DOOR[1], 2.3, 3.0, 0, 0]),
    actors: (lt, T) => [IT(IT_DOOR, T, { dir: -1, ex: 'horror', p: POSE.point(), hold: null, holdB: 'pao3', q: { pack: 1, lean: -6, shake: .5 }, A: { z: .75 } })],
    post: (lt) => confettiFX(lt + 1.3, .7, W * .4, H * .5) });
  PUNCH_EP.push([tD, 'itham', 1.2, { sh: .5 }]);
}
// ---------------- fala 21 (narrador): "Itham pulou do caminhao, caiu em cima de um carrinho de supermercado e desceu uma ladeira em velocidade absurda!" ----------------
const itCart = (n, at, z, T, o = {}) => A('itham', [at[0], at[1] - .02], pose(POSE.crouch(), { ex: o.ex || 'horror', hold: 'pao3', pack: 1, back: o.back || 0, b: o.b || TG(-50, -190, 1), f: o.f || TG(50, -190, -1), tilt: o.tilt || 0, tears: o.tears || 0 }, o.q || {}), { T, dir: o.dir ?? 1, z: z + .35, autoTalk: o.talk ?? 0, rot: o.rot, rotY: 0 });
{
  const t0 = LT(21) - .2, tA = wtt('absurda!', 74.77), tL = wtt('ladeira', 73.61) - .45;
  // o pulo (lb_truck): do bau por cima do medico ate o carrinho; o carrinho comeca a andar
  S(t0, { p: 'lb_truck', handheld: .3, cam: (lt) => { const T = t0 + lt; return camOn('lb_truck', lerp(501.2, 500.2, eio(clamp((T - T_JUMP) / 1.5))), -11.6, 1.0, lerp(1.6, 1.4, eio(clamp((T - T_JUMP) / 1.5))), 0, 0) },
    shake: (lt, T) => T > T_LAND ? .4 * Math.exp(-(T - T_LAND) * 3) : 0,
    actors: (lt, T) => { const L = [docParty('lb_truck', DOC_ST, T, { ex: T > T_JUMP + .3 ? 'shock' : 'mania', look: [-.4, -.6], dir: -1, p: { b: TG(-20, -60), f: TG(30, -116, 1), over: 'f' } })];
      const c = cartAt(); L.push(CARTR('lb_truck', c, 0, { dir: -1 }));
      if (T < T_JUMP) L.push(IT(IT_DOOR, T, { dir: -1, ex: 'determined', p: POSE.crouch(), hold: 'pao3', q: { pack: 1 }, A: { z: .75 } }));
      else if (T < T_LAND) { const u = clamp((T - T_JUMP) / (T_LAND - T_JUMP)), x = lerp(IT_DOOR[0], c[0], u), y = lerp(IT_DOOR[1], c[1], u), z = lerp(.75, .4, u) + 2.2 * Math.sin(u * Math.PI);
        L.push(A('itham', [x, y], pose(POSE.armsOut(), { ex: 'horror', hold: 'pao3', pack: 1 }), { T, dir: -1, z, rot: -u * 300, rotY: 70, autoTalk: 0 })) }
      else L.push(itCart('lb_truck', c, 0, T, { dir: -1 }));
      return L },
    over: (lt, T) => { if (T > T_LAND) { const c = cartAt(), p = proj('lb_truck', c[0], c[1], 1.4); pop(T - T_LAND, p[0], p[1] - 100, 'PLOFT!', { size: 80, d: .8 }) } } });
  // do alto: o carrinho despenca ladeira abaixo (visto de tras)
  // (o caminhao some deste plano: o carrinho e desenhado 15 m mais abaixo, para entrar no quadro da camera do alto)
  const topC = () => { const c = cartAt(); return [c[0], c[1] + 15] };
  S(tL, { p: 'lb_top', handheld: .35, cam: (lt) => { const c = topC(); return camOn('lb_top', 500, c[1] + 2, zr(c[1] + 2) + .5, lerp(1.6, 2.0, clamp(lt / 1.3)), 0, 0) },
    actors: (lt, T) => { const c = topC(), z = zr(c[1]); return [itCart('lb_top', c, z, T, { back: 1, f: TG(40, -200, -1), b: TG(-40, -200, 1) }), { ...CARTB('lb_top', c, z), zw: proj('lb_top', c[0], c[1], z)[2] - .01 }] },
    over: (lt) => { const c = topC(), p = proj('lb_top', c[0], c[1], zr(c[1])); dustFX(CLK, .7, p[1]) } });
  // de lado: passa voando pela camera
  S(tA - .4, { p: 'lb_side', handheld: .45, cam: (lt) => { const c = cartAt(); return camOn('lb_side', 500, clamp(c[1], 14, 26), zr(clamp(c[1], 14, 26)) + 1, 1.35, 0, 0) },
    actors: (lt, T) => { const c = cartAt(), z = zr(c[1]); return [CARTR('lb_side', c, z, { dir: 1, rot: SLOPE }), itCart('lb_side', c, z, T, { dir: 1, rot: SLOPE, talk: 1 })] },
    over: (lt) => { const c = cartAt(), s = scr('lb_side', c[0], c[1], zr(c[1]) + .9); dashLines(s.x - 120, s.y, 1.4, 1, 1) } });
  PUNCH_EP.push([tA, null, 1.1, { sh: .4 }]);
}
// ---------------- fala 22: Itham "EU SO QUERIA COMEMORAR MEU ANIVERSARIO!" (chorando no carrinho, camera acompanha) ----------------
{
  const t0 = LT(22) - .2;
  S(t0, { p: 'lb_side', handheld: .5, cam: (lt) => { const c = cartAt(), y = clamp(c[1], 14, 28); return camOn('lb_side', 500, y, zr(y) + 1.1, 2.1, -80, 0) },
    under: (lt) => windFX(CLK, .6, .25),
    actors: (lt, T) => { const c = cartAt(), z = zr(c[1]); return [CARTR('lb_side', c, z, { dir: 1, rot: SLOPE }), itCart('lb_side', c, z, T, { dir: 1, rot: SLOPE, ex: 'cry', tears: 1, talk: 1, f: TG(40, -210 + 15 * Math.sin(lt * 9), -1), b: TG(-40, -200, 1) })] },
    over: (lt) => { const c = cartAt(), s = scr('lb_side', c[0], c[1], zr(c[1]) + .9); dashLines(s.x - 200, s.y, 1.6, 1, 1) } });
}
// ---------------- pausa g_ladeira (1,6 s): la embaixo, a piscina se aproxima ----------------
GSH.g_ladeira = [[0, { p: 'lb_pool', handheld: .4, cam: CAM('lb_pool', [500, 44, -9.4, 1.2, 0, 0], [500, 44, -9.4, 1.35, 0, 0]),
  actors: (lt, T) => { const c = cartAt(), z = zr(c[1]); return [SPR('lb_pool', 'bus', [501, 61.6]), itCart('lb_pool', c, z, T, { back: 1 }), { ...CARTB('lb_pool', c, z), zw: proj('lb_pool', c[0], c[1], z)[2] - .01 }] } }]];
// ---------------- fala 23 (narrador): "O carrinho bateu em uma piscina, Itham saiu voando e caiu dentro de um onibus." ----------------
const BUSWIN = [500.65, 60.36, -7.7];
{
  const t0 = LT(23) - .2;
  S(t0, { p: 'lb_pool', handheld: .35, cam: (lt) => { const T = t0 + lt; const u = eio(clamp((T - T_FLY) / (T_WINB - T_FLY))); return camOn('lb_pool', 500.3, lerp(46, 56, u), lerp(-9.3, -7.6, u) + .9 * Math.sin(u * Math.PI), lerp(1.3, 1.6, u), 0, 0) },
    shake: (lt, T) => T > T_HIT ? .5 * Math.exp(-(T - T_HIT) * 3) : 0,
    actors: (lt, T) => { const L = [SPR('lb_pool', 'bus', [501, 61.6])], c = cartAt();
      if (T < T_HIT) { const z = zr(c[1]); L.push(itCart('lb_pool', c, z, T, { back: 1 }), { ...CARTB('lb_pool', c, z), zw: proj('lb_pool', c[0], c[1], z)[2] - .01 }) }
      else { const kb = clamp((T - T_HIT) / .4); L.push(CARTB('lb_pool', [c[0], 44.1 - .5 * Math.sin(kb * Math.PI)], -10, { rot: 40 * kb }));
        if (T > T_FLY) { const u = clamp((T - T_FLY) / (T_WINB - T_FLY)), x = lerp(c[0], BUSWIN[0], u), y = lerp(44.2, BUSWIN[1] + .3, u), z = lerp(-9.3, BUSWIN[2] - .3, u) + 2.2 * Math.sin(u * Math.PI);
          const a = A('itham', [x, y], pose(POSE.armsOut(), { ex: 'horror', hold: 'pao3', pack: 1, b: TG(-80, -60 + 40 * Math.sin(T * 20)), f: TG(80, -60 + 40 * Math.sin(T * 20 + 2)) }), { T, dir: 1, z, rot: u * 540, rotY: 140, autoTalk: 0, noShadow: 1 });
          if (y > BUSWIN[1]) a.clip = () => { const Q = [[BUSWIN[0] - .58, BUSWIN[1], -8.15], [BUSWIN[0] + .58, BUSWIN[1], -8.15], [BUSWIN[0] + .58, BUSWIN[1], -7.25], [BUSWIN[0] - .58, BUSWIN[1], -7.25]].map(v => proj('lb_pool', ...v)); Q.forEach((q, i) => i ? X.lineTo(q[0], q[1]) : X.moveTo(q[0], q[1])); X.closePath() };
          L.push(a) }
        else L.push(itCart('lb_pool', [c[0], 44.1], -10, T, { back: 1 })) }
      return L },
    over: (lt, T) => { if (T > T_HIT) { const p = proj('lb_pool', 500, 44.5, -9.2); pop(T - T_HIT, p[0], p[1] - 160, 'CRASH!', { size: 100, d: 1.0 }) } } });
  // dentro do onibus: ele entra pela janela e cai no corredor
  S(T_WINB, { p: 'on_int', handheld: .35, cam: CAM('on_int', [600, 5.5, 1.0, 1.25, 0, 0], [600, 5.5, 1.0, 1.4, 0, 0]), shake: (lt) => lt > .5 ? .5 * Math.exp(-(lt - .5) * 3) : .1,
    actors: (lt, T) => { const u = clamp(lt / .55);
      if (u < 1) return [A('itham', [lerp(598.75, 599.9, u), lerp(6.2, 5.6, u)], pose(POSE.armsOut(), { ex: 'horror', hold: 'pao3', pack: 1 }), { T, dir: 1, z: 1.4 * (1 - u * u), rot: 90 + u * 200, rotY: 60, autoTalk: 0 })];
      return [A('itham', [599.95, 5.5], pose(POSE.sitWall(), { ex: 'dazed', hold: 'pao3', pack: 1, tilt: -14 }), { T, dir: 1, autoTalk: 0 })] },
    over: (lt) => { if (lt > .5) { const p = proj('on_int', 599.95, 5.5, 1.2); pop(lt - .5, p[0], p[1] - 100, 'POF!', { size: 80, d: .8 }) } } });
}
// ---------------- pausa g_cai (1 s): zonzo no chao do onibus, estrelinhas; o onibus balanca ----------------
GSH.g_cai = [[0, { p: 'on_int', handheld: .4, cam: CAM('on_int', [599.95, 5.5, .7, 1.9, 0, 0], [599.95, 5.5, .7, 2.1, 0, 0]),
  actors: (lt, T) => [A('itham', [599.95, 5.5], pose(POSE.sitWall(), { ex: 'dazed', hold: 'pao3', pack: 1, tilt: -14 + 6 * Math.sin(lt * 5) }), { T, dir: 1, autoTalk: 0 })],
  over: (lt) => { const p = proj('on_int', 599.95, 5.5, 1.1); dizzyFX(CLK, p[0], p[1] - 40, 70, 1) } }]];
// ---------------- fala 24: motorista "PASSAGEM, SENHOR!" ----------------
const MOT = [599.4, 10.45], IT_BUS = [600.1, 8.5];
const motorista = (T, o = {}) => P('motorista', MOT, T, { dir: o.dir ?? 1, ex: o.ex || 'deadpan', p: o.p, turn: o.turn ?? .5, hold: o.hold, look: o.look || [.6, .1], q: { ...SIT(), ...(o.q || {}) }, A: { z: .1 } });
{
  const t0 = LT(24) - .2;
  S(t0, { p: 'on_mot', handheld: .3, cam: CAM('on_mot', [599.7, 9.8, 1.2, 1.55, 0, 0], [599.6, 10.0, 1.25, 1.8, 0, 0]),
    actors: (lt, T) => [motorista(T, { p: { b: TG(-12, -6), f: TG(95, -60) } }), IT(IT_BUS, T, { dir: -1, ex: 'dazed', p: POSE.idle(), hold: 'pao3', q: { pack: 1, back: 0, tilt: 8 } })] });
}
// ---------------- fala 25: Itham "ME LEVA PRA QUALQUER LUGAR! ATE PRA OUTRO PAIS!" (ajoelhado, oferece um pao) ----------------
{
  const t0 = LT(25) - .15, tO = wtt('OUTRO', 88.8);
  S(t0, { p: 'on_mot', handheld: .3, cam: CAM('on_mot', [599.9, 9.4, 1.0, 1.7, 0, 0], [599.9, 9.4, 1.0, 1.95, 0, 0]),
    actors: (lt, T) => [motorista(T, { ex: T > tO ? 'confused' : 'deadpan', p: T > tO ? { b: TG(-12, -6), f: TG(90, -40) } : { b: TG(-12, -6), f: TG(40, -60, 1) } }),
      IT([600.15, 8.75], T, { dir: -1, ex: 'cry', p: { ...POSE.kneel(), ...(T > tO ? { b: TG(-12, -6), f: TG(90, -90, -1) } : { b: TG(10, -110, -1), f: TG(20, -112, 1) }) }, hold: 'pao3', q: { pack: 1, tears: 1 } })] });
  PUNCH_EP.push([tO, 'itham', 1.15, { sh: .2 }]);
}
// ---------------- pausa g_clinica (1,8 s): o onibus chega na frente da clinica; o medico acena na calcada ----------------
const busIn = lt => -2600 * Math.pow(1 - clamp(lt / 1.2), 2.2);
GSH.g_clinica = [[0, { p: 'fc_ext', handheld: .2, cam: CAM('fc_ext', [697.5, 7.5, 2.0, 1.12, 0, 0], [697.5, 7.5, 2.0, 1.22, 0, 0]),
  actors: (lt, T) => [SPR('fc_ext', 'bus2', [689.5, 4.6], busIn(lt), 0), P('medico', [697.6, 8.2], T, { dir: -1, ex: 'mania', p: GUP.wave(CLK), q: { hat: 3 } })],
  over: (lt) => { if (lt > 1.0) { const p = proj('fc_ext', 690.5, 3.4, .3); dustFX(CLK, .5 * clamp(1 - (lt - 1) / .8), p[1], '220,220,225') } } }]];
