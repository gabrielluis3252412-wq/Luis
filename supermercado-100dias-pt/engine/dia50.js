// ===================== DIA 50: METADE DO DESAFIO (falas 89 a 95) e DIA 65: O PLANO DE GUSTAVO (falas 96 a 103) =====================
// Mercado vazio (mkv_*): prateleiras quase vazias, todos com olheiras. Lousa (mkv_lousa2), cantinho (mkv_corner),
// deposito com a bancada e o radio velho (mkv_dpbench, mkv_dpwide).
const V2 = { it: [-11.05, 4.35], ze: [-10.7, 5.3], gu: [-11.25, 5.75] };
const v2A = (ch, at, p, ex, T, o = {}) => A(ch, at, pose(p || POSE.idle(), { ex, turn: o.turn ?? .4, bags: 1, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
const LS50 = lousaUnder({ latas: 6, tally: 50, tent: 3 }, 'mkv_lousa2');
// saco de batatas (Gustavo jogado em cima dele)
const potatoSack = (n, at) => ({ at, z: 0, _prop: 1, draw: () => { const p = proj(n, at[0], at[1], 0), s = pxm(n, at[0], at[1]) / 170 * .62; X.save(); X.translate(p[0], p[1]); X.scale(s, s); outl(6);
  X.fillStyle = '#c8955a'; X.beginPath(); X.moveTo(-95, 0); X.bezierCurveTo(-120, -60, -100, -120, -60, -128); X.lineTo(60, -132); X.bezierCurveTo(105, -118, 118, -55, 92, 0); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#a8763f'; X.beginPath(); X.ellipse(-62, -126, 26, 10, -.2, 0, 7); X.fill(); X.stroke();
  X.fillStyle = INK; X.font = '400 30px Anton'; X.textAlign = 'center'; X.fillText('BATATAS', 0, -50); X.restore() } });
// ---------- fala 89 (narrador): a comida acaba, as noites ficam dificeis, a paciencia acaba ----------
S(LT(89) - .15, { p: 'mkv_aisle2', cam: dolly(() => camOn('mkv_aisle2', -4.8, 8.6, 1.0, 1.1), () => camOn('mkv_aisle2', -4.8, 9.2, 1.0, 1.25)),
  actors: (lt, T) => [DOG_('mkv_aisle2', [-4.6, lerp(8.4, 9.0, lt / 2.5)], { ex: 'sniff', k: 1, ph: lt * 2, wag: 0 }, { dir: -1 })],
  post: (lt) => pop(lt - .6, W * .7, H * .35, 'R$ 0,00', { size: 50, col: '#ffd166', rot: .08 }) });
const v50Night = (n) => { const l = scr(n, N10.lamp[0], N10.lamp[1], .25); nightFX(.6, [{ x: l.x, y: l.y, r: 900 * l.s, k: .9, warm: .3 }], '12,14,40') };
const v50Sit = (ch, at, ex, T, o = {}) => A(ch, at, pose(o.p || POSE.sitWall(), { ex, turn: o.turn ?? .35, bags: 1, ...(o.q || {}) }), { T, dir: o.dir ?? -1, cast: 0, lit: 'lanternT', noGest: 1, ...(o.A || {}) });
S(wtt('noites', 376.7) - .2, { p: 'mkv_corner', lit: 'lanternT', cam: dolly(() => camOn('mkv_corner', 9.9, 3.3, .8, 1.5), () => camOn('mkv_corner', 9.9, 3.3, .8, 1.7)), shake: () => .06,
  actors: (lt, T) => [v50Sit('seuze', N10.ze, 'tired', T, { dir: 1 }), v50Sit('itham', N10.it, 'scared', T, { q: { look: [.6, -.4] } }), v50Sit('gustavo', N10.gu, 'sleepy', T, { q: { tilt: 14 } }),
    DOG_('mkv_corner', N10.bob, { ex: 'alert', sit: 1, look: [.8, -.2] }, { dir: 1 })],
  over: () => v50Night('mkv_corner'), post: (lt) => pop(lt - .3, W * .72, H * .25, 'grrraaah...', { size: 44, col: '#b6ffb0', rot: -.06 }) });
S(wtt('paciência', 379.0) - .3, { p: 'mkv_lousa2', cam: (lt) => camOn('mkv_lousa2', V2.it[0], V2.it[1], 1.45, 1.55 + lt * .12, 20, -10), under: LS50, shake: (lt) => lt > 1.4 ? .08 : 0,
  actors: (lt, T) => [v2A('itham', V2.it, POSE.hug(), 'annoyed', T, { q: { blink: lt > 1.4 ? .5 + .5 * Math.sin(lt * 30) : 0 } }), v2A('gustavo', [-10.85, 4.95], { b: TG(40, -40), f: TG(50, -60 + 14 * Math.sin(lt * 18)), hold: 'guitar' }, 'swoon', T, { dir: -1 })],
  over: (lt) => { const p = proj('mkv_lousa2', -10.85, 4.95, 1.6); notesFX(lt, p[0], p[1] - 60) } });
// ---------- falas 90 a 94: na frente da lousa, cinquenta riscos ----------
S(LT(90) - .12, { p: 'mkv_lousa2', cam: dolly(() => camOn('mkv_lousa2', -11.2, 4.9, 1.6, 1.25), () => camOn('mkv_lousa2', -11.2, 4.9, 1.6, 1.35)), under: LS50,
  actors: (lt, T) => { const dn = T > wtt('faltam', 384.7) - .2; return [v2A('itham', V2.it, dn ? { b: [-6, 4], f: [6, 4] } : { b: [-12, -6], f: TG(30, -150 + 10 * Math.sin(lt * 5)) }, dn ? 'tired' : 'smile', T, { q: { lean: dn ? 10 : 0, tilt: dn ? 8 : 0 } })] },
  post: (lt, T) => { if (T < wtt('faltam', 384.7) - .2) pop(lt - .2, W * .62, H * .25, 'eba...', { size: 46, col: '#fff' }) } });
const zeLie = (T, ex = 'tired') => A('seuze', [-10.65, 5.25], pose(POSE.idle(), { ex, bags: 1, turn: 0, look: [0, -1] }), { T, dir: 1, rot: -86, rotY: 0, noGest: 1, lockHead: 1, cast: 0 });
S(LT(91) - .12, { p: 'mkv_lousa2', dof: 1, cam: (lt) => camOn('mkv_lousa2', -10.65, 5.25, .5, 1.75 + lt * .06, -160, 40), under: LS50, actors: (lt, T) => [zeLie(T)] });
S(LT(92) - .12, { p: 'mkv_lousa2', cam: dolly(() => camOn('mkv_lousa2', -10.75, 4.5, .85, 1.3), () => camOn('mkv_lousa2', -10.75, 4.5, .85, 1.42)), under: LS50,
  actors: (lt, T) => [potatoSack('mkv_lousa2', [-10.75, 4.6]), v2A('gustavo', [-10.75, 4.5], { b: TG(-60, -20), f: TG(10, -150), lb: [82, 6], lf: [72, 22] }, 'sad', T, { q: { sit: 1, lean: -22, tilt: -10 }, A: { z: .08, noGest: 1 } })],
  post: (lt) => { X.save(); X.globalAlpha = .9; X.fillStyle = '#9ad7ff'; X.beginPath(); X.ellipse(W * .52, H * .38 + (lt * 120) % 120, 10, 16, 0, 0, 7); X.fill(); X.restore() } });
S(LT(93) - .12, { p: 'mkv_lousa2', dof: 1, cam: (lt) => camOn('mkv_lousa2', V2.it[0], V2.it[1], 1.5, 2.0 + lt * .05, 30, -20), under: LS50,
  actors: (lt, T) => [v2A('itham', V2.it, POSE.hug(), 'smug', T, { turn: .3 })] });
S(LT(94) - .12, { p: 'mkv_lousa2', cam: dolly(() => camOn('mkv_lousa2', -10.75, 4.5, .9, 1.4), () => camOn('mkv_lousa2', -10.75, 4.5, .9, 1.52)), under: LS50,
  actors: (lt, T) => [potatoSack('mkv_lousa2', [-10.75, 4.6]), v2A('gustavo', [-10.75, 4.5], { b: TG(-40, -30), f: TG(40 + 26 * Math.sin(lt * 16), -110), lb: [82, 6], lf: [72, 22] }, 'annoyed', T, { q: { sit: 1, lean: 6, tilt: 6 }, A: { z: .08, noGest: 1 } })] });
// ---------- pausa e fala 95: de noite, Gustavo planeja no caderno de coracoes; Bob abre um olho ----------
const sleepers = (n, T, o = {}) => [A('seuze', N10.ze, pose(POSE.sitWall(), { ex: 'sleepy', turn: .35, tilt: 14, bags: 1 }), { T, dir: 1, cast: 0, lit: 'lanternT', noGest: 1, autoTalk: 0 }),
  A('itham', N10.it, pose(POSE.sitWall(), { ex: 'sleepy', turn: .35, tilt: 12, bags: 1 }), { T, dir: -1, cast: 0, lit: 'lanternT', noGest: 1, autoTalk: 0 }),
  DOG_(n, N10.bob, { ex: o.bobEye ? 'alert' : 'sleep', lie: 1, wag: 0, look: o.bobEye ? [.9, -.2] : [0, 0] }, { dir: 1 })];
const guPlan = (T, o = {}) => A('gustavo', N10.gu, pose({ ...POSE.sitWall(), b: TG(40, -40), f: TG(60, -70), hold: o.hold || 'notebookOpen' }, { ex: o.ex || 'grin', turn: .3, look: [-.3, .6], bags: 1 }), { T, dir: -1, cast: 0, lit: 'lanternT', noGest: 1, autoTalk: 0 });
const guLight = (n) => { const g = scr(n, N10.gu[0], N10.gu[1], 1.1); return { x: g.x, y: g.y, r: 420 * g.s, k: .95, warm: .35 } };
GSH.g_noite50 = [[0, { p: 'mkv_corner', lit: 'lanternT', fin: .3, cam: (lt) => camOn('mkv_corner', 9.9, 3.3, .8, 1.4 + lt * .05),
  actors: (lt, T) => [...sleepers('mkv_corner', T), guPlan(T)], over: () => nightFX(.72, [guLight('mkv_corner')], '8,10,34'), post: (lt) => pop(lt - .3, W * .6, H * .32, 'zzz', { size: 44, col: '#cfd8ff' }) }]];
// caderno: coracoes e, um a um, os desenhos da cadeira, da corda e da porta do banheiro
function planoNB(lt) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(6,8,24,.86)'; X.fillRect(0, 0, W, H);
  const g = X.createRadialGradient(W / 2, H * .5, 50, W / 2, H * .5, 900); g.addColorStop(0, 'rgba(255,224,160,.35)'); g.addColorStop(1, 'rgba(255,224,160,0)'); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.translate(W / 2, H * .5); X.rotate(-.04); outl(7);
  for (const sd of [-1, 1]) { X.fillStyle = '#fff8f0'; X.beginPath(); X.roundRect(sd < 0 ? -760 : 0, -430, 760, 860, 18); X.fill(); X.stroke() }
  X.strokeStyle = 'rgba(120,150,220,.4)'; X.lineWidth = 3; for (let i = 0; i < 13; i++) for (const sd of [-1, 1]) { X.beginPath(); X.moveTo(sd < 0 ? -730 : 30, -360 + i * 62); X.lineTo(sd < 0 ? -30 : 730, -360 + i * 62); X.stroke() }
  const heart = (x, y, s, c) => { X.save(); X.translate(x, y); X.scale(s, s); X.fillStyle = c; X.beginPath(); X.moveTo(0, 12); X.bezierCurveTo(-26, -8, -14, -30, 0, -16); X.bezierCurveTo(14, -30, 26, -8, 0, 12); X.fill(); X.restore() };
  for (let i = 0; i < 26; i++) heart(-720 + hsh(i * 3.1) * 1440, -400 + hsh(i * 7.7) * 800, .9 + hsh(i) * 1.1, i % 2 ? '#ff7aa8' : '#e23a5a');
  X.fillStyle = '#a3161a'; X.font = '700 70px Caveat'; X.textAlign = 'center'; X.fillText('PLANO: ITHAM ♥ GUSTAVO', 0, -340);
  X.strokeStyle = '#1e2a6a'; X.lineWidth = 9; X.lineCap = 'round'; X.lineJoin = 'round';
  const draw = (k, fn) => { if (k <= 0) return; X.save(); X.beginPath(); X.rect(-760, -460, 1520 * k, 920); X.clip(); fn(); X.restore() };
  const k1 = clamp((lt - .3) / 1.2), k2 = clamp((lt - 1.8) / 1.2), k3 = clamp((lt - 3.3) / 1.2);
  draw(k1, () => { X.beginPath(); X.moveTo(-600, 40); X.lineTo(-600, -140); X.moveTo(-600, 40); X.lineTo(-420, 40); X.lineTo(-420, 220); X.moveTo(-600, 40); X.lineTo(-600, 220); X.moveTo(-520, 220); X.lineTo(-520, 40); X.stroke(); X.beginPath(); X.arc(-510, 260, 22, 0, 7); X.arc(-590, 260, 22, 0, 7); X.stroke();
    X.font = '700 52px Caveat'; X.fillStyle = '#1e2a6a'; X.fillText('cadeira', -510, 340) });
  draw(k2, () => { for (const r of [90, 66, 42]) { X.beginPath(); X.ellipse(-60, 80, r, r * .7, 0, 0, 7); X.stroke() } X.beginPath(); X.moveTo(30, 80); X.bezierCurveTo(90, 160, 30, 230, 110, 260); X.stroke();
    X.font = '700 52px Caveat'; X.fillText('corda', -60, 340) });
  draw(k3, () => { X.strokeRect(300, -160, 230, 400); X.beginPath(); X.arc(500, 50, 12, 0, 7); X.stroke(); X.font = '700 40px Caveat'; X.fillText('BANHEIRO', 415, -190); X.font = '700 52px Caveat'; X.fillText('só abre por fora!', 415, 330);
    X.strokeStyle = '#e23a5a'; X.lineWidth = 8; X.beginPath(); X.arc(415, 40, 190 * clamp((lt - 4.2) / .4), 0, 6.283 * clamp((lt - 4.2) / .4)); X.stroke() });
  // lapis
  const tip = lt < 1.8 ? [-560 + 140 * k1, -100 + 300 * k1] : lt < 3.3 ? [-120 + 200 * k2, 60 + 200 * k2] : [300 + 230 * k3, -100 + 360 * k3];
  X.save(); X.translate(tip[0], tip[1]); X.rotate(-.7); outl(6); X.fillStyle = '#ffd34d'; X.fillRect(-14, -200, 28, 170); X.strokeRect(-14, -200, 28, 170); X.fillStyle = '#f2c79a'; X.beginPath(); X.moveTo(-14, -30); X.lineTo(14, -30); X.lineTo(0, 0); X.closePath(); X.fill(); X.stroke(); X.restore();
  X.restore();
}
const T95 = LT(95);
S(T95 - .15, { p: 'mkv_corner', lit: 'lanternT', cam: dolly(() => camOn('mkv_corner', 10.2, 3.3, .9, 1.45), () => camOn('mkv_corner', 10.5, 3.3, .9, 1.75)),
  actors: (lt, T) => [...sleepers('mkv_corner', T), guPlan(T, { ex: 'grin' })], over: () => nightFX(.72, [guLight('mkv_corner')], '8,10,34') });
S(wtt('percebeu', 399.0) - .3, { p: 'mkv_corner', lit: 'lanternT', post: (lt) => planoNB(lt) });
S(wtt('isso', 405.8) - .3, { p: 'mkv_corner', lit: 'villain', dof: 1, cam: (lt) => camOn('mkv_corner', N10.gu[0], N10.gu[1], .95, 2.0 + lt * .1, 0, -30),
  actors: (lt, T) => [guPlan(T, { ex: 'determined', hold: 'notebook' })], over: () => { villainFX(.8); nightFX(.6, [guLight('mkv_corner')], '14,6,34') } });
S(wtt('disposto', 407.9) - .5, { p: 'mkv_corner', lit: 'lanternT', dof: 1, cam: (lt) => camOn('mkv_corner', N10.bob[0], N10.bob[1], .25, 2.2 + lt * .05, 0, -10),
  actors: (lt, T) => [DOG_('mkv_corner', N10.bob, { ex: lt < .5 ? 'sleep' : 'alert', lie: 1, wag: 0, look: [.9, -.2] }, { dir: 1 })], over: () => nightFX(.62, [guLight('mkv_corner')], '8,10,34') });

// ---------- DIA 65: o radio ----------
const BN = { it: [11.7, 25.6] };
const benchRadio = (lt, on) => { const p = proj('mkv_dpbench', 12.42, 25.35, 1.12), s = pxm('mkv_dpbench', 12.6, 25.35);
  if (on) { X.save(); const g = X.createRadialGradient(p[0], p[1], 0, p[0], p[1], s * .5); g.addColorStop(0, 'rgba(255,240,160,.55)'); g.addColorStop(1, 'rgba(255,240,160,0)'); X.fillStyle = g; X.fillRect(p[0] - s * .5, p[1] - s * .5, s, s);
    X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 6; for (let i = 0; i < 3; i++) { const r = s * (.12 + ((lt * .8 + i / 3) % 1) * .3); X.globalAlpha = 1 - ((lt * .8 + i / 3) % 1); X.beginPath(); X.arc(p[0], p[1], r, -.9, .9); X.stroke() } X.restore() }
  const l = proj('mkv_dpbench', 12.42, 25.1, 1.24); X.save(); X.fillStyle = on ? '#7dff6a' : '#333'; outl(3); X.beginPath(); X.arc(l[0], l[1], 9, 0, 7); X.fill(); X.stroke(); X.restore() };
const itBench = (T, ex, p, o = {}) => A('itham', BN.it, pose(p || { b: TG(40, -70), f: TG(70, -64) }, { ex, turn: .25, bags: 1, ...(o.q || {}) }), { T, dir: 1, ...(o.A || {}) });
GSH.g_dia65 = [
  [0, { p: 'mkv_dpdoor', fin: .2, cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, post: (lt) => dayStamp(lt, 2.3, 65, 'O PLANO DE GUSTAVO') }],
  [2.3, { p: 'mkv_dpbench', cam: (lt) => camOn('mkv_dpbench', 12.2, 25.4, 1.2, 1.25 + lt * .06), handheld: .3, under: (lt) => benchRadio(lt, lt > 1.4),
    actors: (lt, T) => [itBench(T, 'determined', { b: TG(50, -80 + 8 * Math.sin(lt * 20)), f: TG(70, -70 - 8 * Math.sin(lt * 23)) }, { q: { look: [1, .5] } })],
    over: (lt) => { const m = proj('mkv_dpbench', BN.it[0] + .06, BN.it[1] - .02, 1.32), s = pxm('mkv_dpbench', BN.it[0], BN.it[1]) / 170; X.save(); X.translate(m[0], m[1]); X.scale(s, s); outl(4); X.fillStyle = '#e8452e'; X.fillRect(10, -6, 50, 12); X.strokeRect(10, -6, 50, 12); X.fillStyle = '#c9ced8'; X.fillRect(60, -3, 60, 6); X.strokeRect(60, -3, 60, 6); X.restore() },
    post: (lt) => { pop(lt - .1, W * .72, H * .25, 'CHHHH...', { size: 50, col: '#fff', rot: .05 }); if (lt > 1.4) for (let i = 0; i < 3; i++) sparkle(W * (.58 + i * .03), H * .32 - i * 20, 24 * Math.abs(Math.sin(lt * 5 + i)), 1) } }]];
S(LT(96) - .12, { p: 'mkv_dpbench', cam: (lt) => camOn('mkv_dpbench', 12.0, 25.4, 1.25, 1.3 + .1 * backOut(clamp(lt / .3))), shake: (lt) => lt < .5 ? .3 : 0, under: (lt) => benchRadio(lt, 1),
  actors: (lt, T) => [itBench(T, 'happy', POSE.pointUp ? { b: TG(-40, -160), f: TG(40, -160) } : null, { q: { air: 30 * Math.abs(Math.sin(lt * 6)) } })] });
// deposito inteiro: os quatro em volta do radio
const DPV = { it: [11.45, 25.0], ze: [11.6, 26.1], gu: [10.4, 24.6], bob: [11.0, 25.3] };
const dpvActs = (lt, T, o = {}) => [A('seuze', DPV.ze, pose(o.zeP || POSE.idle(), { ex: o.ze || 'worried', turn: .5, bags: 1 }), { T, dir: 1 }), A('itham', DPV.it, pose(o.itP || POSE.idle(), { ex: o.it || 'worried', turn: .5, bags: 1 }), { T, dir: 1 }),
  A('gustavo', DPV.gu, pose(o.guP || POSE.idle(), { ex: o.gu || 'neutral', turn: .5, bags: 1 }), { T, dir: 1 }), DOG_('mkv_dpwide', DPV.bob, { ex: o.bob || 'alert', sit: 1, wag: 1, look: [1, -.3] }, { dir: 1 })];
const dpvRadio = (lt) => { const p = proj('mkv_dpwide', 12.42, 25.35, 1.15); X.save(); X.strokeStyle = 'rgba(255,255,255,.85)'; X.lineWidth = 5; for (let i = 0; i < 3; i++) { const u = (lt * .8 + i / 3) % 1; X.globalAlpha = 1 - u; X.beginPath(); X.arc(p[0], p[1], 20 + u * 90, Math.PI * .6, Math.PI * 1.4); X.stroke() } X.restore() };
S(LT(97) - .12, { p: 'mkv_dpwide', cam: dolly(() => camOn('mkv_dpwide', 11.2, 25.3, 1.2, 1.5), () => camOn('mkv_dpwide', 11.2, 25.3, 1.2, 1.62)), over: dpvRadio,
  actors: (lt, T) => dpvActs(lt, T, { ze: 'determined', zeP: POSE.point(), it: 'happy' }) });
// a voz do radio: close no radio com a onda; cortes para os rostos esperancosos
const RV = (lt) => { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); const y = H * .82, k = env(lt + LT(98)); X.strokeStyle = 'rgba(125,255,106,.9)'; X.lineWidth = 6; X.beginPath(); for (let x = W * .3; x <= W * .7; x += 8) { const a = Math.sin(x * .05 + lt * 20) * 60 * k * Math.sin((x - W * .3) / (W * .4) * Math.PI); x == W * .3 ? X.moveTo(x, y + a) : X.lineTo(x, y + a) } X.stroke(); X.restore() };
S(LT(98) - .12, { p: 'mkv_dpbench', dof: 0, cam: dolly(() => camOn('mkv_dpbench', 12.6, 25.35, 1.15, 1.6), () => camOn('mkv_dpbench', 12.6, 25.35, 1.15, 1.9)), under: (lt) => benchRadio(lt, 1) });
S(wtt('vacina', 419.6) - .3, { p: 'mkv_dpwide', dof: 1, cam: dolly(() => camOn('mkv_dpwide', DPV.it[0], DPV.it[1], 1.5, 2.2, 0, -20), () => camOn('mkv_dpwide', DPV.it[0], DPV.it[1], 1.5, 2.4, 0, -20)), over: dpvRadio,
  actors: (lt, T) => dpvActs(lt, T, { it: 'relief', ze: 'relief', gu: 'shock' }) });
S(wtt('Pedimos', 421.9) - .3, { p: 'mkv_dpwide', dof: 1, cam: dolly(() => camOn('mkv_dpwide', DPV.gu[0], DPV.gu[1], 1.5, 2.1, 20, -20), () => camOn('mkv_dpwide', DPV.gu[0], DPV.gu[1], 1.5, 2.3, 20, -20)), over: dpvRadio,
  actors: (lt, T) => dpvActs(lt, T, { it: 'relief', ze: 'relief', gu: 'worried' }) });
S(LT(99) - .12, { p: 'mkv_dpwide', cam: dolly(() => camOn('mkv_dpwide', DPV.it[0], DPV.it[1], 1.0, 1.7), () => camOn('mkv_dpwide', DPV.it[0], DPV.it[1], 1.0, 1.85)), lit: 'dawn',
  actors: (lt, T) => [A('itham', [DPV.it[0], DPV.it[1]], pose({ ...POSE.kneel(), b: TG(50, -40), f: TG(70, -46) }, { ex: 'happy', turn: .3, bags: 1 }), { T, dir: 1 }), DOG_('mkv_dpwide', [DPV.it[0] + .35, DPV.it[1] - .05], { ex: 'happy', wag: 1, jump: .3 * Math.abs(Math.sin(lt * 4)) }, { dir: -1 })],
  post: (lt) => heartsFX(lt, W * .5, H * .45, .5, { n: 6, r: 220, side: 1 }) });
S(LT(100) - .12, { p: 'mkv_dpwide', dof: 1, cam: (lt) => camOn('mkv_dpwide', DPV.gu[0], DPV.gu[1], 1.5, 2.3 + lt * .05, 20, -20),
  actors: (lt, T) => [A('gustavo', DPV.gu, pose({ b: [-6, 4], f: [6, 4] }, { ex: 'sorrow', turn: .2, bags: 1, lean: 8 }), { T, dir: 1, noGest: 1 })] });
S(LT(101) - .12, { p: 'mkv_dpwide', cam: (lt) => camOn('mkv_dpwide', 10.95, 24.8, 1.3, 1.85 + .12 * backOut(clamp(lt / .2))), shake: (lt) => lt < .3 ? .3 : 0,
  actors: (lt, T) => [A('itham', DPV.it, pose(POSE.point(), { ex: 'angry', turn: -.4, bags: 1 }), { T, dir: -1 }), A('gustavo', DPV.gu, pose(POSE.scared(), { ex: 'shock', turn: .3, bags: 1 }), { T, dir: 1 })] });
S(LT(102) - .12, { p: 'mkv_dpwide', dof: 1, cam: dolly(() => camOn('mkv_dpwide', DPV.gu[0], DPV.gu[1], 1.45, 2.1, 20, -20), () => camOn('mkv_dpwide', DPV.gu[0], DPV.gu[1], 1.45, 2.25, 20, -20)),
  actors: (lt, T) => { const cry = T > wtt('feliz', 434.5) - .3; return [A('gustavo', DPV.gu, pose(cry ? { over: 'f', b: [-12, -6], f: TG(14, -100), hold: 'toalha' } : POSE.armsOut(), { ex: cry ? 'cry' : 'grin', turn: .2, bags: 1 }), { T, dir: 1 })] },
  post: (lt, T) => { if (T > wtt('feliz', 434.5)) pop(T - wtt('feliz', 434.5), W * .62, H * .3, 'FOOON!', { size: 60, col: '#fff', rot: .06 }) } });
S(LT(103) - .12, { p: 'mkv_dpwide', lit: 'villain', dof: 1, cam: (lt) => camOn('mkv_dpwide', DPV.gu[0], DPV.gu[1], 1.5, 2.2 + lt * .08, 20, -30),
  actors: (lt, T) => [A('gustavo', DPV.gu, pose(POSE.chin(), { ex: 'suspicious', turn: -.4, bags: 1, look: [-1, 0] }), { T, dir: 1, noGest: 1, lockHead: 1 })], over: (lt) => { villainFX(clamp(lt / 1.2)); nightFX(.4, [{ x: W * .5, y: H * .4, r: 800, k: .8 }], '20,8,40') } });
// ---------- pausa: a mao do Gustavo pega um rolo de corda na prateleira de camping; DIA 75 ----------
function ropeGrab(lt) { const k = eio(clamp((lt - .3) / .6)), up = eio(clamp((lt - 1.0) / .5));
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = 'rgba(20,10,30,.25)'; X.fillRect(0, 0, W, H);
  // prateleira
  X.fillStyle = '#e9edf2'; X.fillRect(0, H * .62, W, 40); outl(7); X.strokeRect(-10, H * .62, W + 20, 40); X.fillStyle = '#ffd34d'; X.fillRect(0, H * .62 + 40, W, 26); X.strokeRect(-10, H * .62 + 40, W + 20, 26);
  // rolo de corda
  const cx = W * .55, cy = H * .62 - 70 - up * 260; X.save(); X.translate(cx, cy); X.scale(4, 4); drawProp2(X, 'rope', 1, 1); X.restore();
  // mao (vinda da esquerda)
  const hx = lerp(-200, cx - 40, k), hy = lerp(H * .5, cy + 10, k); X.lineWidth = 46; X.strokeStyle = INK; X.beginPath(); X.moveTo(-100, H * .9); X.quadraticCurveTo(W * .2, H * .6, hx, hy); X.stroke(); X.lineWidth = 32; X.strokeStyle = '#ffffff'; X.stroke();
  X.fillStyle = '#ffffff'; outl(7); X.beginPath(); X.arc(hx, hy, 46, 0, 7); X.fill(); X.stroke();
  X.restore() }
GSH.g_corda = [[0, { p: 'mkv_aisle2', dof: 1, lit: 'villain', cam: (lt) => camOn('mkv_aisle2', -6.0, 7.5, 1.0, 2.4 + lt * .1), post: (lt) => { ropeGrab(lt); villainFX(.7) } }],
  [1.7, { p: 'mkv_wide', fin: .2, cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, post: (lt) => dayStamp(lt, 2.4, 75, 'A PRISÃO') }]];
