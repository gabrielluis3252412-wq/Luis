// ===================== CENA 1: O PIOR ANIVERSARIO (abertura e falas 0 a 5) =====================
// Cozinha do Itham (blender/set_casas.py, cameras ca_*) decorada para a festa: baloes, faixa "FELIZ 40 ANOS!", bolo com
// as velas 4 e 0 na mesa redonda (2.75, 2.9), telefone amarelo na mesa. O Itham e o sogro de chapeu de festa.
// Consultorio do medico (cs_mesa): ele na cadeira atras da mesa (X2 + 1.1, 4.05), telefone vermelho na mesa.
const K_IT = [1.7, 2.2], K_SO = [3.55, 2.05], K_CAKE = [2.75, 2.95], K_PH = [2.3, 2.75], K_BREAD = [2.5, 2.52], K_PACK = [1.95, 2.8];
const X2C = 20, D_SEAT = [X2C + 1.1, 4.1];
const T_TOCA = wtt('toca...', 13.31) - .25, T_PICK = LE(3) + .05;   // telefone toca / o Itham atende
const T_HANG = wtt('desligou', 23.85) + .15, T_PACK = wtt('mochila,', 25.83) + .1, T_BREAD = wtt('pães', 26.81) + .1;
// decoracao da cozinha (desenhada em todos os planos ca_*)
function festa(n, T, o = {}) {
  festaWall(n);
}
function festaProps(n, T, o = {}) {
  const L = [CAKE(n, K_CAKE, .765, { out: o.cakeOut }), BALLOONS(n, [3.0, 3.95, .95], [[-.25, 1.15, 0], [.05, 1.35, 1], [.32, 1.1, 2]], { back: .3 }), BALLOONS(n, [-.2, 4.55, .95], [[-.2, 1.1, 3], [.15, 1.3, 4], [.4, 1.05, 0]]),
    PHONEK(n, K_PH, .765, { ring: o.ring || 0, off: T > T_PICK && T < T_HANG })];
  if (T < T_BREAD) L.push(breadOnTable(n));
  if (T < T_PACK) L.push(packOnChair(n));
  return L;
}
function breadOnTable(n) {
  return { at: [K_BREAD[0], K_BREAD[1] + .02], z: 0, _prop: 1, draw: () => { const p = proj(n, K_BREAD[0], K_BREAD[1], .78), s = S_(n, K_BREAD[0], K_BREAD[1]); X.save(); X.translate(p[0], p[1]); X.scale(s, s);
    outl(3.5); X.fillStyle = '#c98a4a'; X.beginPath(); X.ellipse(0, -6, 46, 14, 0, 0, 7); X.fill(); X.stroke();   // cesta
    for (let i = 0; i < 3; i++) { X.save(); X.translate(-14 + i * 14, -18 - (i % 2) * 6); X.rotate(-.3 + i * .25); X.fillStyle = '#e0a458'; X.beginPath(); X.ellipse(0, 0, 30, 10, 0, 0, 7); X.fill(); X.stroke(); X.restore() }
    X.restore() } };
}
function packOnChair(n) {
  return { at: [K_PACK[0], K_PACK[1] + .05], z: 0, _prop: 1, draw: () => { const p = proj(n, K_PACK[0], K_PACK[1], .48), s = S_(n, K_PACK[0], K_PACK[1]); X.save(); X.translate(p[0], p[1]); X.scale(s, s);
    outl(4); X.fillStyle = '#4e5d33'; X.beginPath(); X.roundRect(-34, -78, 68, 78, 14); X.fill(); X.stroke(); X.fillStyle = '#3f4c28'; X.beginPath(); X.roundRect(-24, -40, 48, 30, 8); X.fill(); X.stroke(); X.restore() } };
}
const KC = (x, y, z, zoom, dx = 0, dy = 0) => camOn('ca_coz', x, y, z, zoom, dx, dy);
const itK = (T, o = {}) => IT(o.at || K_IT, T, { dir: o.dir ?? 1, ex: o.ex || 'worried', p: o.p, turn: o.turn ?? .3, hold: o.hold, holdB: o.holdB, look: o.look, q: { hat: 1, pack: T > T_PACK ? 1 : 0, ...(o.q || {}) }, A: o.A });
const soK = (T, o = {}) => P('sogro', o.at || K_SO, T, { dir: o.dir ?? -1, ex: o.ex || 'smirk', p: o.p, turn: o.turn ?? .3, hold: o.hold, look: o.look, q: { hat: 2, ...(o.q || {}) }, A: o.A });
// o medico no consultorio, sentado atras da mesa (cs_mesa); a mesa cobre as pernas
const DESK_OCC = occDepth('cs_mesa', [[X2C + .24, X2C + 1.96, 2.86, 3.74, 0, .78]]);
const medMesa = (T, o = {}) => P('medico', D_SEAT, T, { dir: o.dir ?? -1, ex: o.ex || 'mania', p: o.p || POSE.phoneEar(), hold: o.hold ?? 'fone', turn: o.turn ?? .15, look: o.look, q: { ...SIT(), ...(o.q || {}) }, A: { z: .02, ...(o.A || {}) } });

// ---------------- abertura (6,4 s sem fala): cortes rapidos do proprio episodio e o titulo ----------------
GSH.g_open = [
  [0, { ref: wtt('ladeira', 73.61) + .2, zoom: 1.08, push: .12, flash: .2, shake: () => .25 }],
  [1.05, { ref: wtt('SURPRESAAAA!', 65.3) + .35, zoom: 1.05, push: .1, flash: .15 }],
  [2.05, { ref: wtt('MALDITOOOO!', 112.3) + .5, zoom: 1.0, push: .08, flash: .15 }],
  [3.0, { ref: wtt('melancias', 47.26) + .1, zoom: 1.05, push: .1, flash: .15 }],
  [3.95, { p: 'ca_coz', flash: .25, handheld: .2, cam: CAM('ca_coz', [1.9, 2.6, 1.3, 1.18, 0, 0], [2.2, 2.6, 1.2, 1.3, 0, 0]),
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => [...festaProps('ca_coz', 0), itK(0, { ex: 'worried', p: POSE.idle(), look: [.8, .3] }), soK(0, { ex: 'happy', p: GUP.clap(CLK) })],
    post: (lt) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(10,16,40,.45)'; X.fillRect(0, 0, W, H); X.restore(); epTitle40(lt) } }],
];

// ---------------- fala 0: Itham "Meu Deussss! Hoje completei 40 anos! Vou ter que fazer o exame de prostata!" ----------------
{
  const t0 = GAT('g_open'), tD = wtt('Deussss!', 1.08), t40 = wtt('40', 3.1), tV = wtt('Vou', 4.66), tP = wtt('próstata!', 5.8);
  S(t0, { p: 'ca_coz', handheld: .25, cam: (lt) => { const T = t0 + lt; return KC(lerp(2.2, 2.1, eio(clamp(T / 4))), 2.5, 1.15, lerp(1.25, 1.5, eio(clamp((T - .2) / 4))), 0, 0) },
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => { const a = T < tD + .9, b = T > t40 - .3 && T < tV - .2;
      return [...festaProps('ca_coz', T), itK(T, { ex: a ? 'horror' : b ? 'cry' : 'scared', p: a ? POSE.handsHead() : b ? POSE.point() : POSE.scared(), look: b ? [.9, .4] : [.2, 0], q: { lean: a ? -6 : 0, tears: b ? .6 : 0 } }),
        soK(T, { ex: T > t40 ? 'smirk' : 'happy', p: T > t40 ? GUP.hips() : GUP.clap(CLK), look: [-1, 0] })] } });
  // close: "Vou ter que fazer o exame de prostata!" (maos no rosto, os joelhos tremem)
  S(tV - .15, { p: 'ca_coz', handheld: .3, dof: 1, cam: CAM('ca_coz', [K_IT[0], K_IT[1], 1.45, 2.3, 60, 0], [K_IT[0], K_IT[1], 1.5, 2.6, 50, 0]),
    shake: (lt, T) => T > tP ? .3 * Math.exp(-(T - tP) * 3) : 0,
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => [...festaProps('ca_coz', T), itK(T, { ex: T > tP - .1 ? 'horror' : 'scared', p: T > tP - .1 ? POSE.handsFace() : POSE.scared(), q: { shake: T > tP ? 1 : .4, sweat: 1 } })],
    over: (lt, T) => { const p = proj('ca_coz', K_IT[0], K_IT[1], 1.7); if (T > tP) sweatDrop(p[0] + 70, p[1] - 40, 1.8, T - tP) } });
  PUNCH_EP.push([tP, 'itham', 1.25, { sh: .5 }]);
}
// ---------------- fala 1: sogro "Cuidado para nao rebolar na hora! HAHAHAHA!" ----------------
{
  const t0 = LT(1) - .2, tR = wtt('rebolar', 7.88), tH = wtt('HAHAHAHA!', 8.96);
  S(t0, { p: 'ca_coz', handheld: .25, cam: CAM('ca_coz', [2.65, 2.2, 1.25, 1.75, 0, 0], [2.65, 2.2, 1.25, 1.95, 0, 0]),
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => { const nud = T < tR - .1, reb = T >= tR - .1 && T < tH - .05, ha = T >= tH - .05, ls = lt * 1;
      const sq = reb ? { lean: 10 * Math.sin(lt * 13), tilt: 6 * Math.sin(lt * 13 + 1), turn: -.5 + .3 * Math.sin(lt * 13), bob: 4 * Math.abs(Math.sin(lt * 13)) } : {};
      return [...festaProps('ca_coz', T),
        itK(T, { ex: ha ? 'annoyed' : 'deadpan', p: POSE.idle(), q: { lean: nud ? -4 * Math.max(0, Math.sin(lt * 6)) : 0, ...(ha ? ROLL(.8) : {}) } }),
        soK(T, { at: [K_SO[0] - (nud ? .35 : .15), K_SO[1]], ex: ha ? 'laugh' : 'smirk', p: nud ? { b: TG(-30, -20, -1), f: TG(-60, -70, 1), lean: -14 } : reb ? { b: TG(-34, -22, -1), f: TG(34, -22, 1) } : { b: TG(-20, -40), f: TG(40, -90, -1) }, q: { ...sq, ...(ha ? riso(ls) : {}) } })] } });
  PUNCH_EP.push([tR, 'sogro', 1.18, { sh: .2 }]);
}
// ---------------- fala 2: Itham "NAO! EU NAO VOU!" (cruza os bracos e vira a cara) ----------------
{
  const t0 = LT(2) - .15, tV = wtt('VOU!', 11.88);
  S(t0, { p: 'ca_coz', handheld: .3, dof: 1, cam: CAM('ca_coz', [K_IT[0] + .2, K_IT[1], 1.45, 2.4, 0, 0], [K_IT[0] + .2, K_IT[1], 1.45, 2.55, 0, 0]),
    shake: (lt, T) => T > tV ? .25 * Math.exp(-(T - tV) * 4) : 0,
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => [...festaProps('ca_coz', T), itK(T, { dir: -1, ex: 'angry', p: POSE.hug(), turn: -.5, look: [-.6, -.2], q: { tilt: -8, headY: T > tV ? -3 : 0 } }), soK(T, { ex: 'smirk', p: GUP.hips() })] });
  PUNCH_EP.push([tV, 'itham', 1.2, { sh: .4 }]);
}
// ---------------- fala 3 (narrador): "O telefone toca... era o medico!" ----------------
{
  const t0 = LT(3) - .2, tM = wtt('médico!', 14.41);
  S(t0, { p: 'ca_coz', handheld: .25, cam: (lt) => { const T = t0 + lt; return KC(lerp(2.5, 2.35, eio(clamp(lt / 1.5))), 2.6, .95, lerp(1.6, 2.3, eio(clamp((T - T_TOCA) / .5))), 0, 0) },
    shake: (lt, T) => T > T_TOCA ? .12 : 0,
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => { const r = T > T_TOCA ? 1 : 0;
      return [...festaProps('ca_coz', T, { ring: r }), itK(T, { ex: r ? 'shock' : 'angry', p: r ? POSE.scared() : POSE.hug(), dir: r ? 1 : -1, look: r ? [.7, .5] : [-.5, 0] }), soK(T, { ex: r ? 'shock' : 'smirk', p: r ? POSE.scared() : GUP.hips(), look: [-.8, .5] })] },
    over: (lt, T) => { if (T > T_TOCA) { const p = proj('ca_coz', K_PH[0], K_PH[1], .9); pop(T - T_TOCA, p[0] + 40, p[1] - 140, 'TRIIIM!', { size: 80, rot: -.08 }) } } });
  // o medico atende do outro lado, sorrindo demais
  S(tM - .1, { p: 'cs_mesa', handheld: .25, occ: DESK_OCC, cam: CAM('cs_mesa', [D_SEAT[0], D_SEAT[1], 1.1, 1.12, 0, 0], [D_SEAT[0], D_SEAT[1], 1.15, 1.3, 0, 0]),
    actors: (lt, T) => [medMesa(T, { ex: 'mania', p: { ...POSE.phoneEar(), b: TG(60 + 10 * Math.sin(lt * 9), -150, -1) } })],
    over: (lt) => { const p = proj('cs_mesa', D_SEAT[0], D_SEAT[1], 1.42); sparkle(p[0] - 30, p[1] - 10, 22 * clamp(lt / .3), 1 - clamp((lt - .6) / .3)) } });
}
// ---------------- fala 4: medico "Oi, Itham! Hoje e o dia do seu exame! Estou muito ansioso! HAHAHAHA!" (tela dividida) ----------------
{
  const t0 = LT(4) - .2, tA = wtt('ansioso!', 19.33), tH = wtt('HAHAHAHA!', 20.07);
  const medSub = { p: 'cs_mesa', handheld: .25, occ: DESK_OCC, cam: (lt) => { const T = t0 + lt; return camOn('cs_mesa', D_SEAT[0], D_SEAT[1], 1.15, lerp(1.25, 1.45, eio(clamp(lt / 5))), 0, 0) },
    actors: (lt, T) => { const ha = T > tH - .05, an = T > tA - .1 && !ha;
      return [medMesa(T, { ex: ha ? 'laugh' : 'mania', p: { ...POSE.phoneEar(), b: an ? TG(-60, -150 + 20 * Math.sin(lt * 14), 1) : TG(50 + 10 * Math.sin(lt * 4), -120, -1) }, q: { ...(ha ? riso(lt) : {}), shake: an ? .8 : 0 } })] } };
  const itSub = { p: 'ca_coz', handheld: .25, cam: (lt) => KC(K_IT[0] + .1, K_IT[1], 1.45, lerp(2.2, 2.5, eio(clamp(lt / 5))), 0, 0), under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => [...festaProps('ca_coz', T), itK(T, { ex: T > tA ? 'horror' : 'shock', p: POSE.phoneEar(), hold: 'foneK', q: { shake: T > tA ? .6 : .2 } })] };
  S(t0, { split: [medSub, itSub], splitK: (lt) => .5 + .02 * Math.sin(lt * 2), post: (lt) => { if (lt < .5) fill('#fff', .6 * (1 - lt / .5)) } });
  PUNCH_EP.push([tA, null, 1.08, { sh: .2 }]);
}
// ---------------- fala 5: Itham "ANIMADO PRA QUE, DESGRACADO?!" (close, furioso) ----------------
{
  const t0 = LT(5) - .15, tD = wtt('DESGRAÇADO?!', 22.42);
  S(t0, { p: 'ca_coz', handheld: .35, dof: 1, cam: CAM('ca_coz', [K_IT[0] + .05, K_IT[1], 1.55, 2.9, 20, 0], [K_IT[0] + .05, K_IT[1], 1.55, 3.2, 20, 0]),
    shake: (lt, T) => T > tD ? .4 * Math.exp(-(T - tD) * 2.5) : .1,
    under: (lt, T) => festa('ca_coz', T),
    actors: (lt, T) => [...festaProps('ca_coz', T), itK(T, { ex: 'angry', p: { ...POSE.phoneEar(), b: TG(60, -110 + 15 * Math.sin(lt * 10), -1) }, hold: 'foneK', q: { lean: 8, shake: .5, headX: 3 * Math.sin(lt * 30) } })] });
  PUNCH_EP.push([tD, 'itham', 1.3, { sh: .7, fl: .3 }]);
}
