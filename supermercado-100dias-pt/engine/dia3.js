// ===================== FIM DO DIA 1 (falas 45 a 47) e DIA 3: O PRIMEIRO CAFE DA MANHA (falas 48 a 54) =====================
// Cenarios: mk_caixa (normal), mkb_* (barricada: tabuas nas vitrines, cantinho de dormir, lousa, deposito).

// ---------- lousa "COMIDA POR DIA" (parede esquerda, x = -11.83): st = { title 0..1, tally n, tent n (tentativas com X), latas } ----------
const LOUSA_Q = [[-11.82, 4.5, 2.68], [-11.82, 6.5, 2.68], [-11.82, 4.5, 1.52]];
function lousaDraw(n, st = {}) {
  onQuad(n, ...LOUSA_Q, 800, 464, (g, w, h) => {
    g.fillStyle = '#2f5d46'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 9; i++) g.fillRect(hsh(i) * w, hsh(i * 3) * h, 120, 30);
    g.fillStyle = '#f4f4ec'; g.strokeStyle = '#f4f4ec'; g.lineCap = 'round';
    const tk = st.title ?? 1; if (tk > 0) { g.save(); g.beginPath(); g.rect(0, 0, 40 + 720 * tk, 120); g.clip(); g.font = '700 74px Caveat'; g.textAlign = 'left'; g.fillText('COMIDA POR DIA', 40, 86); g.restore() }
    if (st.latas != null) { g.font = '700 50px Caveat'; g.fillText('LATAS: ' + st.latas, 40, 170) }
    const nt = st.tally || 0; g.lineWidth = 6;
    for (let i = 0; i < nt; i++) { const grp = Math.floor(i / 5), k = i % 5, gx = 40 + (grp % 10) * 74, gy = 200 + Math.floor(grp / 10) * 80;
      g.beginPath(); if (k < 4) { g.moveTo(gx + k * 13, gy); g.lineTo(gx + k * 13 + 2, gy + 56) } else { g.moveTo(gx - 8, gy + 44); g.lineTo(gx + 54, gy + 10) } g.stroke() }
    if (st.tent != null) { const ty = nt > 50 ? 378 : 330, my = nt > 50 ? 428 : 400; g.font = '700 46px Caveat'; g.fillText('TENTATIVAS DO GUSTAVO:', 40, ty);
      for (let i = 0; i < st.tent; i++) { const x = (nt > 50 ? 560 : 60) + i * (nt > 50 ? 80 : 120), y = nt > 50 ? ty - 14 : my; g.lineWidth = 9; g.strokeStyle = '#ff6b6b'; g.beginPath(); g.moveTo(x - 26, y - 26); g.lineTo(x + 26, y + 26); g.moveTo(x + 26, y - 26); g.lineTo(x - 26, y + 26); g.stroke() } g.strokeStyle = '#f4f4ec' }
  });
}
const lousaUnder = (st, n = 'mkb_lousa') => (lt, T) => lousaDraw(n, typeof st == 'function' ? st(lt, T) : st);

// ---------- fala 45: Seu Ze organiza a defesa ----------
const T45 = { bar: wtt('Barricada', 219.8) - .3, e: wtt('E', 222.1) - .15 };
S(LT(45) - .15, { p: 'mk_caixa', cam: push('mk_caixa', ZE1, 1.3, 1.5, 1.7, 40, -10), occIn: [CK3],
  shake: (lt) => lt > .05 && lt < .35 ? (1 - (lt - .05) / .3) * .5 : 0,
  actors: (lt, T) => [...lotZ('mk_caixa', T, ZLOT), IN(zeAt(T, { ex: 'determined', p: lt < .5 ? { b: [-12, -6], f: TG(50, -30) } : POSE.explain(lt), turn: .25 })), IN(itAt(T, { ex: 'neutral', at: [-1.45, 4.3] })), IN(guAt(T, { ex: 'smile', at: [-4.0, 4.6] })), IN(bobSleep('mk_caixa'))],
  post: (lt) => { if (lt < .6) pop(lt, W * .3, H * .32, 'TUM!', { size: 64, col: '#fff', d: .6 }) } });
S(T45.bar, { p: 'mk_caixa', cam: dolly(() => camOn('mk_caixa', -3.4, 2.2, 1.2, 1.25), () => camOn('mk_caixa', -3.6, 2.0, 1.3, 1.32)), occIn: [CK3],
  actors: (lt, T) => [...lotZ('mk_caixa', T, ZLOT), IN(zeAt(T, { ex: 'determined', p: { b: [-12, -6], f: [100, -4] }, turn: .5 })), IN(itAt(T, { ex: 'worried' })), IN(guAt(T, { ex: 'worried' })), IN(bobSleep('mk_caixa'))] });
S(T45.e, { p: 'mk_caixa', dof: 1, cam: dolly(() => camOn('mk_caixa', ZE1[0], ZE1[1], 1.5, 2.3, 30, -10), () => camOn('mk_caixa', ZE1[0], ZE1[1], 1.5, 2.45, 30, -10)), occIn: [CK3],
  actors: (lt, T) => [IN(zeAt(T, { ex: 'angry', p: { b: [-12, -6], f: TG(40 + 14 * Math.sin(lt * 14), -150) }, turn: .1 }))] });

// ---------- pausa: montagem da barricada (musica animada e tensa) ----------
const CKB = [-4.16, -1.84, 2.6, 3.4, 0, .96];
STARTLE_G.push(['g_montagem', 4.6, .7]);
GSH.g_montagem = [
  [0, { p: 'mkb_caixa', flash: .1, occIn: [CKB], cam: (lt) => camOn('mkb_caixa', -5.0, .8, 1.4, 1.9 + lt * .05), handheld: .4,
    actors: (lt, T) => { const hit = lt > .62; return [IN(A('gustavo', [-5.0, .85], pose(hit ? { b: TG(-40, -150), f: TG(30, -150), lf: [-30, -60] } : { b: TG(40, -150), f: TG(70, -150 + 70 * Math.abs(Math.sin(lt * 10))), hold: 'hammer' }, { ex: hit ? 'pain' : 'determined', back: hit ? 0 : 1, turn: hit ? 0 : .2, air: hit ? 30 * Math.abs(Math.sin(lt * 12)) : 0 }), { T, dir: 1, lockHead: 1, noGest: 1 }))] },
    post: (lt) => { if (lt > .62) pop(lt - .62, W * .62, H * .28, 'AI, AI, AI!', { size: 70, col: '#fff' }); else if (Math.sin(lt * 10) > .9) pop(.1, W * .56, H * .3, 'TOC!', { size: 50, col: '#fff', d: .2 }) } }],
  [1.1, { p: 'mkb_door', flash: .08, cam: (lt) => camOn('mkb_door', -.8, 1.4, 1.2, 1.45 + lt * .05), handheld: .5, shake: () => .15,
    actors: (lt, T) => [IN(A('itham', [-.45, 1.72], pose(POSE.push(), { ex: 'determined', back: 1 }), { T, dir: 1, noGest: 1 })), IN(A('seuze', [-1.2, 1.75], pose(POSE.push(), { ex: 'determined', back: 1 }), { T, dir: -1, noGest: 1 }))] }],
  [2.1, { p: 'mkb_corner', flash: .08, cam: (lt) => camOn('mkb_corner', 7.5, 3.4, .5, 1.9), handheld: .3,
    actors: (lt, T) => [A('itham', [7.25, 3.75], pose(POSE.kneel(), { ex: 'happy', turn: .4 }), { T, dir: 1, noGest: 1 }), canPile('mkb_corner', [7.75, 3.35], 0, CLK, 2 + Math.floor(lt * 4))] }],
  [3.1, { p: 'mkb_lousa', flash: .08, cam: (lt) => camOn('mkb_lousa', -11.8, 5.6, 2.0, 1.06), handheld: .3, under: lousaUnder((lt) => ({ title: clamp(lt / .9) })),
    actors: (lt, T) => [A('seuze', [-11.4, 6.5], pose({ b: [-12, -6], f: TG(70, -150 + 12 * Math.sin(lt * 20)) }, { ex: 'stern', turn: .9 }), { T, dir: -1, lockHead: 1, noGest: 1 })] }],
  [4.1, { p: 'mkb_caixa', flash: .08, cam: (lt) => camOn('mkb_caixa', -6.0, .3, 1.5, 2.5), handheld: .5, shake: (lt) => lt > .5 && lt < .9 ? .6 : .1,
    over: (lt) => { for (const [x, z, a] of [[-6.4, 1.25, .5], [-5.6, 1.8, .3], [-6.9, 2.0, .7]]) { const p = proj('mkb_caixa', x, .24, z); zHands(p[0], p[1], 1.1, CLK + x, a + Math.PI * .25, 2) } } }],
];
// ---------- fala 46: a racao no deposito ----------
const DP_IT = [7.45, 25.9], DP_BOB = [8.3, 25.6];
S(LT(46) - .15, { p: 'mkb_dpwide', cam: dolly(() => camOn('mkb_dpwide', 7.4, 26.2, 1.0, 1.5), () => camOn('mkb_dpwide', 7.4, 26.2, 1.0, 1.65)), handheld: .3,
  actors: (lt, T) => [A('itham', DP_IT, pose(POSE.armsOut(), { ex: 'happy', turn: .5, air: 6 * Math.abs(Math.sin(lt * 5)) }), { T, dir: -1, noGest: 1 }),
    DOG_('mkb_dpwide', DP_BOB, { ex: 'happy', wag: 1, jump: Math.abs(Math.sin(lt * 7)), bark: Math.max(0, Math.sin(lt * 7)) }, { dir: -1 })],
  post: (lt) => sparkle(W * .3, H * .42, 26 * Math.abs(Math.sin(lt * 3)), 1) });
// ---------- fala 47 (narrador): abraca o saco; "o maior pesadelo" (Gustavo a dois centimetros) ----------
const T47 = { ou: wtt('Ou', 232.8) - .2, pes: wtt('pesadelo', 234.7) - .55 };
S(LT(47) - .2, { p: 'mkb_dpwide', cam: dolly(() => camOn('mkb_dpwide', 7.7, 25.8, 1.0, 1.35), () => camOn('mkb_dpwide', 7.7, 25.8, 1.0, 1.45)), handheld: .25,
  actors: (lt, T) => [A('itham', DP_IT, pose({ b: TG(30, -70), f: TG(40, -76), hold: 'sackR' }, { ex: 'relief', turn: .3 }), { T, dir: 1 }),
    DOG_('mkb_dpwide', [lerp(8.6, 8.1, Math.abs(Math.sin(lt * 1.5))), 25.4], { ex: 'happy', wag: 1, run: 1, ph: lt * 3, jump: Math.abs(Math.sin(lt * 6)) * .6 }, { dir: Math.sin(lt * 1.5) > 0 ? -1 : 1 })] });
const susIt = (T, o = {}) => A('itham', DP_IT, pose({ b: TG(30, -70), f: TG(40, -76), hold: 'sackR' }, { ex: o.ex || 'relief', turn: .2, air: o.air || 0 }), { T, dir: 1, lockHead: 1, noGest: 1 });
S(T47.ou, { p: 'mkb_dpwide', dof: 1, cam: (lt) => camOn('mkb_dpwide', DP_IT[0], DP_IT[1], 1.5, 2.3 + lt * .05, 40, -30), handheld: .15,
  actors: (lt, T) => { const up = clamp((T - T47.pes) / .35);
    return [susIt(T), ...(up > 0 ? [A('gustavo', [DP_IT[0] + .2, DP_IT[1] + .25], pose(POSE.idle(), { ex: 'love', turn: -.3, headX: -20 }), { T, dir: -1, lockHead: 1, noGest: 1, z: lerp(-.6, 0, eout(up)) })] : [])] } });
STARTLE_G.push(['g_susto', .15, 1]);
GSH.g_susto = [
  [0, { p: 'mkb_dpwide', dof: 1, cam: (lt) => camOn('mkb_dpwide', DP_IT[0], DP_IT[1], 1.5, 2.2, 40, -30), shake: (lt) => lt < .5 ? (1 - lt / .5) * .8 : 0, smooth: 0,
    actors: (lt, T) => { const j = Math.sin(clamp(lt / .7) * Math.PI);
      return [A('itham', DP_IT, pose(POSE.handsHead(), { ex: 'shock', air: 110 * j, turn: 0 }), { T, dir: 1, lockHead: 1, noGest: 1, noStartle: 1 }), A('gustavo', [DP_IT[0] + .2, DP_IT[1] + .25], pose(POSE.handsFace(), { ex: 'love', turn: -.2 }), { T, dir: -1, lockHead: 1, noGest: 1 })] },
    post: (lt) => { pop(lt, W * .32, H * .22, 'AAAAAH!', { size: 96, col: '#fff', rot: -.1 }); shockMarks(W * .45, H * .3, 1 - clamp(lt / .8), 1.2) } }],
  [1.2, { p: 'mkb_corner', fin: .2, cam: dolly(() => camOn('mkb_corner', 9.2, 3.3, .7, 1.4), () => camOn('mkb_corner', 9.3, 3.3, .7, 1.5)), handheld: .2,
    actors: (lt, T) => cornerSleep(T), post: (lt) => dayStamp(lt, 2.5, 3, 'O PRIMEIRO CAFÉ DA MANHÃ') }],
];

// ---------- DIA 3: cantinho de dormir (caixas de papelao e colchonetes) ----------
const CN_IT = [9.95, 3.25], CN_BOB = [9.45, 3.0], CN_GU = [8.55, 3.75];
function cornerSleep(T, o = {}) {
  const w = o.wake || 0;
  return [A('itham', CN_IT, pose(POSE.sitWall(), { ex: w > .5 ? 'tired' : 'sleepy', turn: .35, tilt: 10 * (1 - w), bags: o.bags || 0 }), { T, dir: -1, noGest: 1, autoTalk: o.talk ? undefined : 0, cast: 0 }),
    DOG_('mkb_corner', CN_BOB, { ex: o.bobEx || 'sleep', lie: 1, wag: 0 }, { dir: 1 })];
}
const cornerCam = (x, y, z, zm, dx = 0, dy = 0) => camOn('mkb_corner', x, y, z, zm, dx, dy);
const hopIn = (lt, t1) => { const u = clamp(lt / t1); return [lerp(6.8, CN_GU[0], u), lerp(4.6, CN_GU[1], u)] };
S(LT(48) - .2, { p: 'mkb_corner', cam: dolly(() => cornerCam(8.9, 3.6, .9, 1.35), () => cornerCam(9.1, 3.5, .9, 1.55)), handheld: .25,
  actors: (lt, T) => { const at = hopIn(lt, 2.6), hop = lt < 2.6;
    return [...cornerSleep(T, { wake: clamp((T - wtt('especial', 238.6)) / .5) }), A('gustavo', at, pose({ b: TG(40, -70), f: TG(56, -74), hold: 'tray' }, { ex: 'love', turn: .3, apronG: 1, air: hop ? 26 * Math.abs(Math.sin(lt * 7)) : 0, lf: hop ? [-20 * Math.abs(Math.sin(lt * 7)), -20] : [-3, 0] }), { T, dir: 1, noGest: 1 })] },
  post: (lt) => heartsFX(lt, W * .38, H * .35, .6, { n: 6, r: 200, side: 1 }) });
const guTray = (T, o = {}) => A('gustavo', CN_GU, pose({ b: TG(40, -70), f: TG(56, -74), hold: o.hold || 'tray' }, { ex: o.ex || 'love', turn: .3, apronG: 1, ...(o.q || {}) }), { T, dir: 1, ...(o.A || {}) });
S(LT(49) - .12, { p: 'mkb_corner', dof: 1, cam: (lt) => cornerCam(CN_IT[0], CN_IT[1], .85, 2.4 + lt * .05, 0, -10),
  actors: (lt, T) => [...cornerSleep(T, { wake: 1, talk: 1 }), guTray(T)] });
S(LT(50) - .12, { p: 'mkb_corner', cam: dolly(() => cornerCam(9.0, 3.5, 1.1, 1.75), () => cornerCam(8.9, 3.6, 1.2, 1.95)), lit: 'love',
  actors: (lt, T) => [...cornerSleep(T, { wake: 1 }), guTray(T, { ex: 'grin', q: { air: 4 * Math.abs(Math.sin(lt * 6)) } })],
  post: (lt) => { for (let i = 0; i < 5; i++) sparkle(W * (.35 + .07 * i), H * (.32 + .05 * Math.sin(i * 2)), 22 * Math.abs(Math.sin(lt * 3 + i)), 1) } });
// close na torrada: um carvao preto soltando fumaca
function toastCU(lt) { const s = 1 + lt * .05; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.translate(W / 2, H * .58); X.scale(s, s); outl(8);
  X.fillStyle = '#fff'; X.beginPath(); X.ellipse(0, 40, 420, 120, 0, 0, 7); X.fill(); X.stroke(); X.fillStyle = '#eef1f5'; X.beginPath(); X.ellipse(0, 40, 330, 86, 0, 0, 7); X.fill();
  X.save(); X.translate(0, -60); X.scale(1, .82); X.fillStyle = '#17140f'; heartPath(X, 190); X.fill(); X.stroke(); X.fillStyle = '#2b2219'; for (let i = 0; i < 14; i++) { X.beginPath(); X.arc((hsh(i) - .5) * 220, (hsh(i * 2) - .5) * 180 - 20, 10 + hsh(i * 5) * 12, 0, 7); X.fill() } X.restore();
  for (let i = 0; i < 5; i++) { const u = (lt * .7 + i / 5) % 1; X.globalAlpha = Math.sin(u * Math.PI) * .7; X.fillStyle = '#b8b8b8'; X.beginPath(); X.arc(-120 + i * 60 + Math.sin(u * 7 + i) * 30, -200 - u * 330, 40 + u * 60, 0, 7); X.fill() }
  X.restore() }
GSH.g_torrada = [[0, { p: 'mkb_corner', dof: 1, cam: (lt) => cornerCam(CN_GU[0], CN_GU[1], 1.2, 2.6), post: (lt) => { fill('#000', .25); toastCU(lt); pop(lt - .4, W * .76, H * .22, 'TOSSE...', { size: 46, col: '#fff', d: .8 }) } }]];
S(LT(51) - .12, { p: 'mkb_corner', cam: (lt) => cornerCam(9.3, 3.5, 1.0, 1.9 + lt * .05),
  actors: (lt, T) => [A('itham', CN_IT, pose(T > wtt('pão', 245.3) - .2 ? { b: [-12, -6], f: [100, 10] } : POSE.sitWall(), { ex: 'angry', turn: .35 }), { T, dir: -1, cast: 0 }), DOG_('mkb_corner', CN_BOB, { ex: 'alert', lie: 1 }, { dir: 1 }), guTray(T, { ex: 'smile' })] });
S(LT(52) - .12, { p: 'mkb_corner', lit: 'love', cam: dolly(() => cornerCam(CN_GU[0], CN_GU[1], 1.45, 2.1, 30, -40), () => cornerCam(CN_GU[0], CN_GU[1], 1.45, 2.3, 30, -40)), dof: 1,
  actors: (lt, T) => [guTray(T, { ex: T > wtt('pão', 249.7) - .3 ? 'swoon' : 'love', q: { cheek: 1, tilt: Math.sin(lt * 2) * 5 } })],
  post: (lt) => heartsFX(lt, W * .5, H * .42, .9, { n: 12, r: 360, side: 1 }) });
// ---------- pausa: silencio constrangedor (grilo); Bob cheira a torrada, espirra e vai embora ----------
GSH.g_grilo = [[0, { p: 'mkb_corner', cam: (lt) => cornerCam(9.2, 3.5, .9, 1.6), handheld: .1,
  actors: (lt, T) => { const sn = lt > 1.1, go = clamp((lt - 1.35) / .65);
    return [A('itham', CN_IT, pose(POSE.sitWall(), { ex: 'deadpan', turn: .35 }), { T, dir: -1, cast: 0, noGest: 1 }), guTray(T, { ex: 'grin', hold: 'trayEmpty', A: { noGest: 1 } }),
      { ...canPile('mkb_corner', [8.9, 3.3], 0, 0, 0), draw: () => { const p = proj('mkb_corner', 8.95, 3.35, 0), s = pxm('mkb_corner', 8.95, 3.35) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s * 2, s * 2); drawProp2(X, 'toast', 1, 1); X.restore() } },
      DOG_('mkb_corner', [lerp(9.2, 9.0, clamp(lt / .5)) - go * 1.6, lerp(3.0, 3.25, clamp(lt / .5)) + go * .8], { ex: sn && go < .1 ? 'shock' : 'sniff', k: 1, ph: lt * 2, run: go > 0 ? 1 : 0, wag: .2, tiltH: sn ? 20 : 0 }, { dir: go > 0 ? -1 : -1 })] },
  post: (lt) => { if (lt < 1.0) pop(lt - .1, W * .78, H * .2, 'cri... cri...', { size: 40, col: '#fff', rot: 0, d: .9 }); if (lt > 1.1) pop(lt - 1.1, W * .44, H * .4, 'ATCHIM!', { size: 64, col: '#fff', d: .7 }) } }]];
S(LT(53) - .12, { p: 'mkb_corner', cam: dolly(() => cornerCam(CN_IT[0], CN_IT[1], 1.0, 2.0, 0, -20), () => cornerCam(CN_IT[0], CN_IT[1], 1.0, 2.15, 0, -20)),
  actors: (lt, T) => [A('itham', CN_IT, pose({ over: 'both', b: TG(10, -96), f: TG(-6, -98) }, { ex: 'cry', turn: .1, tilt: 6 }), { T, dir: -1, cast: 0, noGest: 1 }), DOG_('mkb_corner', CN_BOB, { ex: 'sad', lie: 1 }, { dir: 1 })] });
S(LT(54) - .12, { p: 'mkb_caixa', dof: 1, cam: dolly(() => camOn('mkb_caixa', ZE1[0], ZE1[1], 1.5, 2.2, 30, -10), () => camOn('mkb_caixa', ZE1[0], ZE1[1], 1.5, 2.3, 30, -10)), occIn: [CKB],
  actors: (lt, T) => [IN(zeAt(T, { ex: T > wtt('Você', 255.7) - .2 ? 'stern' : 'deadpan', turn: .3, p: T > wtt('Você', 255.7) - .2 ? POSE.point() : POSE.idle() }))] });
// ---------- pausa: Itham compara as duas opcoes (Gustavo mandando beijinhos x infectados na janela); DIA 10 ----------
STARTLE_G.push(['g_compara', 2.0, .6]);
GSH.g_compara = [
  [0, { p: 'mkb_corner', dof: 1, cam: (lt) => cornerCam(CN_IT[0], CN_IT[1], 1.0, 2.3), actors: (lt, T) => [A('itham', CN_IT, pose(POSE.sitWall(), { ex: 'deadpan', turn: .6, look: [1, 0] }), { T, dir: -1, cast: 0, lockHead: 1, noGest: 1 })] }],
  [.55, { p: 'mkb_corner', dof: 1, lit: 'love', cam: (lt) => cornerCam(CN_GU[0], CN_GU[1], 1.45, 2.3, 30, -40), actors: (lt, T) => [guTray(T, { ex: 'wink', hold: 'trayEmpty', q: { cheek: 1 }, A: { noGest: 1 } })],
    post: (lt) => { heartsFX(lt, W * .46, H * .38, 1, { n: 8, r: 260, side: 1 }); pop(lt, W * .62, H * .3, 'MUAH!', { size: 56, col: '#ff8fc0' }) } }],
  [1.25, { p: 'mkb_corner', dof: 1, cam: (lt) => cornerCam(CN_IT[0], CN_IT[1], 1.0, 2.3), actors: (lt, T) => [A('itham', CN_IT, pose(POSE.sitWall(), { ex: 'deadpan', turn: -.5, look: [-1, 0] }), { T, dir: -1, cast: 0, lockHead: 1, noGest: 1 })] }],
  [1.75, { p: 'mkb_caixa', cam: (lt) => camOn('mkb_caixa', -6.0, .3, 1.5, 2.5), handheld: .5, shake: (lt) => lt > .25 && lt < .6 ? .7 : .1,
    over: (lt) => { for (const [x, z, a] of [[-6.4, 1.25, .5], [-5.6, 1.8, .3], [-6.9, 2.0, .7]]) { const p = proj('mkb_caixa', x, .24, z); zHands(p[0], p[1], 1.1, CLK + x, a + Math.PI * .25, 2) } },
    post: (lt) => { if (lt > .25) pop(lt - .25, W * .5, H * .3, 'BAM!', { size: 80, col: '#fff', d: .5 }) } }],
  [2.6, { p: 'mkb_wide', fin: .2, cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), lit: 'nightT', handheld: .2,
    actors: (lt, T) => [], over: () => nightFX(.55, [], '12,16,46'), post: (lt) => dayStamp(lt, 2.4, 10, 'UMA NOVA AMEAÇA') }],
];
