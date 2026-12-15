// ===================== EPISODIO 3, PARTE 1: blocos 1-42 (abertura, a criatura no telhado, o abrigo) =====================
// Cada plano: S(inicio, {p: cenario, cam, actors(lt,T,u), under, occ, over, screen, ...}); o fim e o inicio do proximo.
// Tempo T = tempo da voz (portugues nativo, sem conversao). GAT(id) = instante de uma pausa: plano que comeca ali nao
// deixa sobrar nenhum quadro do plano anterior dentro da pausa. Plano com ref = trecho de outro ponto do episodio
// (abertura com cortes rapidos), desenhado por drawRef.
const SH = [];
const BT = i => BLOCKS[i - 1][0], BE = i => BLOCKS[i - 1][1];
const GAT = id => GAPS.find(g => g[2] == id)[0];
let MASK_T = 1e9, PACK_T = 0, NECK_T = 0;   // ep3: mochila nas costas e mascara no pescoco o tempo todo
var NOCAP_EP = true;   // pedido do episodio 3: nada de legenda gravada na imagem (as legendas vao em .srt no YouTube)
function wtt(word, near) { let best = null; const w = word.toLowerCase(); for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9à-ú']/g, '') == w && (!best || Math.abs(x[1] - near) < Math.abs(best[1] - near))) best = x; return best ? best[1] : near }
function S(t0, o) { o.t0 = t0; SH.push(o); return o }
function buildShots() {
  SH.sort((a, b) => a.t0 - b.t0);
  for (let i = 0; i < SH.length; i++) SH[i].t1 = i < SH.length - 1 ? SH[i + 1].t0 : DURA + 1;
  return SH;
}
Object.assign(LIT, {
  night3: { tint: '#8d9cc4', amb: .66, rim: ['#a8c0ff', 1, .36] },
  sodium: { tint: '#c8a27c', amb: .7, rim: ['#ffb060', 1, .45] },
  candle: { tint: '#e2aa7c', amb: .74, rim: ['#ffb468', -1, .48] },
  hosp: { tint: '#b4c2cc', amb: .78, rim: ['#d8ecff', 1, .3] },
  secur: { tint: '#8494b8', amb: .62, rim: ['#9cc4ff', 1, .45] },
  amber: { tint: '#d8a478', amb: .66, rim: ['#ffa040', -1, .55] },
  memory: { tint: '#f0e0c0', amb: .95, rim: ['#fff0d0', 1, .2] },
  creatureN: { tint: '#b4bccc', amb: .78, rim: ['#a8c0ff', -1, .32] },
});
function litFor(n) {
  if (!n) return 'night3';
  if (/~s$/.test(n)) return 'memory';
  if (/^si_/.test(n)) return 'candle';
  if (/^nr_/.test(n)) return 'sodium';
  if (/^hc_/.test(n)) return 'hosp';
  if (/^hs_/.test(n)) return 'secur';
  if (/^dsk/.test(n)) return 'dusk';
  return 'night3';
}
// camera: interpola de a para b ao longo do plano
const dolly = (a, b, e = eio) => (lt, u) => { const A_ = typeof a == 'function' ? a() : a, B_ = typeof b == 'function' ? b() : b; return A_.map((v, i) => lerp(v, B_[i] ?? v, e(u))) };
const camOn = (n, x, y, z, zoom, dx = 0, dy = 0) => { const p = proj(n, x, y, z); return [p[0] + dx, p[1] + dy, zoom] };
const follow = (n, fp, z, zoom, dx = 0, dy = 0) => (lt, u) => { const p = fp(lt); return camOn(n, p[0], p[1], z, typeof zoom == 'function' ? zoom(lt, u) : zoom, dx, dy) };
// empurrao lento num ponto do mundo (o rosto de alguem): zoom z0 -> z1 ao longo do plano
const push = (n, at, z, z0, z1, dx = 0, dy = 0) => dolly(() => camOn(n, at[0], at[1], z, z0, dx, dy), () => camOn(n, at[0], at[1], z, z1, dx, dy));
// caminhada ao longo de pontos; parado usa o.stop(lt) (pose) e o.sdir (lado)
function WK(n, ch, pts, lt, t0, t1, T, o = {}) {
  const w = walkPath(pts, lt, t0, t1), run = o.run || 0;
  const p = w.moving ? pose(walkPose(w.ph * (o.rate || 1), w.k, run), { ex: o.ex || 'neutral' }, o.wp || {}) : pose(o.stop ? o.stop(lt) : POSE.idle(), { ex: o.ex2 || o.ex || 'neutral' }, o.sp || {});
  const L = pts.length, dir = w.moving ? (o.wdir ?? sdir(n, w.a, w.b)) : (o.sdir ?? (o.wdir ?? sdir(n, pts[L - 2], pts[L - 1])));
  return A(ch, w.p, p, { T, dir, ...(o.A || {}) });
}
const ZK = ['zombie', 'zombie2', 'zombie3'];
const TG = (x, y, bend) => ({ to: [x, y], bend });   // alvo de braco (o nome T e o tempo dentro dos planos)
// criatura num ponto do mundo (telhado): o = pose da criatura (crPose), ao = opcoes do ator
function crAt3(n, x, y, z, T, o = {}, ao = {}) {
  const a = A('creature', [x, y], pose(crPose(o), {}), { T, dir: ao.dir ?? 1, z, lit: 'creatureN', autoTalk: 0, k: ao.k });
  return { ...a, envK: 0, cast: 0, fog: ao.fog, blur: ao.blur, alpha: ao.alpha };
}
// pose dos personagens novos
Object.assign(POSE, {
  sitChair: () => ({ b: T(20, -20), f: T(40, -26), lb: [80, -76], lf: [70, -66], lean: 4, sit: 1 }),
  torch: () => ({ b: [-12, -6], f: T(52, -70), lb: [3, 0], lf: [-3, 0] }),             // lanterna apontada para a frente
  torchLow: () => ({ b: [-12, -6], f: T(40, -40), lb: [3, 0], lf: [-3, 0] }),
  holdOut: () => ({ b: [-12, -6], f: T(78, -66), lb: [-4, 0], lf: [8, 0], lean: 5 }),    // entrega algo
  mapRead: () => ({ b: T(14, -60), f: T(36, -64), lb: [3, 0], lf: [-3, 0], tilt: 6 }),
  crouchRun: () => ({ lean: 30 }),
  type: ph => ({ b: T(30, -54 - 6 * Math.max(0, Math.sin(ph * 11))), f: T(50, -56 - 6 * Math.max(0, Math.sin(ph * 13 + 1))), lb: [3, 0], lf: [-3, 0], lean: 10 }),
  earHand: () => ({ over: 'f', b: [-12, -6], f: T(40, -128), lb: [3, 0], lf: [-3, 0], tilt: 8 }),
  pocket: () => ({ b: [-12, -6], f: T(18, -12), lb: [3, 0], lf: [-3, 0] }),
});

// ============================================================ 1-3  ABERTURA: a voz da Margaret sobre cortes do proprio episodio
// Sem a abertura muda de 11 s: a primeira coisa que se ouve ja e a voz da mae, e cada corte e uma imagem forte que o
// episodio vai explicar (o gravador no escuro, o rosto do Ethan, a criatura virando a cabeca, as tres silhuetas).
const TZ = { rec: 205.0, face: 214.0, snap: 136.55, three: 289.6, photo: 183.2 };
S(0, { ref: TZ.rec, rate: .7, zoom: 1.12, push: .12, flash: .16, nocap: 1 });   // vem do chiado da abertura fria (engine/cold.js): clarao, sem preto
S(BT(2), { ref: TZ.face, rate: .5, zoom: 1.1, push: .2, nocap: 1, flash: .06 });
S(BT(3), { ref: TZ.snap, rate: .45, zoom: 1.15, push: .25, nocap: 1, flash: .08 });
S(wtt('muito', 4.6), { ref: TZ.three, rate: .5, zoom: 1.05, push: .3, nocap: 1, flash: .08 });
S(wtt('errado', 5.3), { ref: TZ.photo, rate: .6, zoom: 1.0, push: .2, nocap: 1, flash: .06, fout: .35 });

// ============================================================ 4-6  titulo sobre a cidade a noite (sirenes)
const BEAC = (n, k = 1) => beacons(n, CLK, k);
const nightOver = (n, o = {}) => (lt, T) => { BEAC(n, o.bk ?? .8); particles('dust', CLK, { n: 22, col: '190,205,255', a: .32 }); if (o.extra) o.extra(lt, T) };
const nightScr = (k = 1, extra) => (lt, T) => { nightGrade(k); sirenWash(CLK, .045); if (extra) extra(lt, T) };
const CR1 = [3.6, 8.03, 11.4];   // a criatura agachada na borda do telhado (mesmo predio do Ep. 2)
// comportamento da criatura na cena 1 (tempo da narracao): agachada e imovel; acompanha os dois com a cabeca; inclina a
// cabeca quando o Ethan se mexe (estudando); quando os dois fogem, gira a cabeca devagar seguindo
function cr1(n, T, o = {}, ao = {}) {
  const st = clamp((T - BT(17)) / 2.5), run = clamp((T - BT(19) - .6) / 3.2);
  const tl = 14 * eio(clamp((T - wtt('estudando', 42.1)) / .9)) * (1 - run) + (o.tl || 0);
  return crAt3(n, CR1[0], CR1[1], CR1[2], T, { neck: .55 + .15 * st, crouch: .6 - .1 * st, still: .85, face: lerp(.38 + .3 * st, .9, eio(run)), tiltH: tl, headX: 4 * eio(run),
    look: [lerp(0, .9, eio(run)), .55], eyeGlow: .55 + .3 * st, breath: 1.1, ...o }, { dir: 1, ...ao });
}
S(BT(4), { p: 'n1_wide', cam: dolly([1250, 760, 1.06], [1160, 560, 1.42]), handheld: .45, fin: .25,
  over: nightOver('n1_wide', { extra: (lt, T) => eyeGlints('n1_wide', [[CR1[0] + .25, CR1[1], CR1[2] + .62]], .6 + .3 * Math.sin(CLK * 2)) }), screen: nightScr(1),
  actors: (lt, T) => [cr1('n1_wide', T)] });
S(BT(5), { p: 'n1_up', cam: dolly(() => camOn('n1_up', ...CR1, 1.25), () => camOn('n1_up', CR1[0], CR1[1], CR1[2] + .5, 1.6)), handheld: .35,
  over: nightOver('n1_up'), actors: (lt, T) => [cr1('n1_up', T)],
  screen: nightScr(1, (lt, T) => { fill('#000', .28 * clamp(lt / .4)); titleCard(lt, 'EPISÓDIO 3', null, { dy: 300 }); if (T > BT(6) - .1) titleCard(T - BT(6) + .1, null, 'ELES ESTÃO NOS OBSERVANDO', { size: 92, dy: 280 }) }) });

// ============================================================ 7-18  atras do caminhao: a criatura observa
const E1 = [9.0, -3.05], D1 = [9.25, -3.95];
const TRUCK3 = [[9.3, 14.3, -2.8, -.4, .85, 3.45], [13.3, 15.0, -2.75, -.45, .6, 2.5], ...[10.4, 12.2].flatMap(x => [-2.65, -.55].map(y => [x - .5, x + .5, y - .16, y + .16, 0, 1.0]))];
const truckOcc3 = n => occDepth(n, TRUCK3);
// os dois agachados atras do caminhao, olhando o telhado (o: ex/olhar/pose extra de cada um)
const hide1 = (n, T, o = {}) => [
  A('ethan', E1, pose(o.ep || POSE.crouchPeek(), { ex: o.ex || 'scared', turn: o.et ?? .35, look: o.el || [-.5, -.75], back: o.back ? 1 : 0 }, o.e || {}), { T, dir: o.edir ?? -1, lit: 'night3', blur: o.eblur }),
  A('daniel', D1, pose(o.dp || POSE.crouch(), { ex: o.dex || 'worried', turn: o.dt ?? .3, look: o.dl || [-.6, -.7], back: o.back ? 1 : 0 }, o.d || {}), { T, dir: o.ddir ?? -1, lit: 'night3', blur: o.dblur }),
];
S(BT(7), { p: 'n1_exit', cam: dolly([1500, 700, 1.12], [1300, 720, 1.3]), handheld: .5, over: nightOver('n1_exit'), screen: nightScr(1),
  occ: truckOcc3('n1_exit'), actors: (lt, T) => hide1('n1_exit', T, { edir: -1, ddir: -1 }) });
S(BT(8), { p: 'n1_hide', cam: dolly([1050, 740, 1.04], [1010, 760, 1.16]), handheld: .5, occ: truckOcc3('n1_hide'), over: nightOver('n1_hide'), screen: nightScr(1),
  actors: (lt, T) => [...hide1('n1_hide', T, { back: 1 }), cr1('n1_hide', T)] });
S(BT(9), { p: 'n1_roof', cam: dolly(() => camOn('n1_roof', ...CR1, 1.3), () => camOn('n1_roof', CR1[0], CR1[1], CR1[2] + .6, 1.9)), handheld: .4, over: nightOver('n1_roof'), screen: nightScr(1, (lt, T) => heartbeat(CLK, .6)),
  actors: (lt, T) => [cr1('n1_roof', T)] });
// depois da pausa g_watch: o sussurro do Daniel
S(GAT('g_watch'), { p: 'n1_faces', cam: push('n1_faces', D1, .95, 1.9, 2.25), handheld: .4, occ: truckOcc3('n1_faces'), over: nightOver('n1_faces'), screen: nightScr(.9),
  actors: (lt, T) => hide1('n1_faces', T, { dex: 'whisper', dt: .15, dl: [.4, -.2], ex: 'scared', et: .1, el: [-.2, -.6], eblur: 3, edir: 1, ddir: 1 }) });
S(BT(11), { p: 'n1_faces', cam: push('n1_faces', E1, .95, 2.1, 2.4), handheld: .4, occ: truckOcc3('n1_faces'), over: nightOver('n1_faces'), screen: nightScr(.9),
  actors: (lt, T) => hide1('n1_faces', T, { ex: 'scared', et: .05, el: [-.1, -.7], dex: 'worried', dt: .4, dl: [-.4, -.3], dblur: 3, edir: 1, ddir: 1 }) });
S(BT(12), { p: 'n1_faces', cam: push('n1_faces', D1, .95, 2.0, 2.15), handheld: .4, occ: truckOcc3('n1_faces'), over: nightOver('n1_faces'), screen: nightScr(.9),
  actors: (lt, T) => hide1('n1_faces', T, { dex: 'worried', dt: .2, dl: [-.3, -.6], ex: 'scared', et: .3, el: [.4, -.2], eblur: 3, edir: 1, ddir: 1 }) });
S(BT(13), { p: 'n1_up', cam: dolly(() => camOn('n1_up', ...CR1, 1.9), () => camOn('n1_up', CR1[0], CR1[1], CR1[2] + .4, 2.3)), handheld: .35, over: nightOver('n1_up'), screen: nightScr(1),
  actors: (lt, T) => [cr1('n1_up', T)] });
S(BT(14), { p: 'n1_faces', cam: push('n1_faces', E1, .98, 2.4, 2.9), handheld: .3, occ: truckOcc3('n1_faces'), over: nightOver('n1_faces'), screen: nightScr(.9),
  actors: (lt, T) => hide1('n1_faces', T, { ex: 'suspicious', et: 0, el: [-.1, -.7], dblur: 4, edir: 1, ddir: 1 }) });
S(BT(15), { p: 'n1_roof', cam: dolly(() => camOn('n1_roof', ...CR1, 1.7), () => camOn('n1_roof', CR1[0], CR1[1], CR1[2] + .5, 2.1)), handheld: .3, over: nightOver('n1_roof'), screen: nightScr(1),
  actors: (lt, T) => [cr1('n1_roof', T)] });
S(BT(16), { p: 'n1_roof', cam: dolly(() => camOn('n1_roof', CR1[0] + .3, CR1[1], CR1[2] + .6, 2.6), () => camOn('n1_roof', CR1[0] + .3, CR1[1], CR1[2] + .65, 3.1)), handheld: .25, over: nightOver('n1_roof'), screen: nightScr(1, (lt, T) => heartbeat(CLK, .5)),
  actors: (lt, T) => [cr1('n1_roof', T)] });
// estudando cada movimento: o Ethan se mexe um pouco e a cabeca dela acompanha
S(BT(17), { p: 'n1_hide', cam: dolly([1050, 720, 1.08], [1030, 700, 1.2]), handheld: .4, occ: truckOcc3('n1_hide'), over: nightOver('n1_hide'), screen: nightScr(1),
  actors: (lt, T) => { const L = hide1('n1_hide', T, { back: 1 }); L[0].at = [E1[0] + .18 * eio(clamp((lt - .6) / .8)), E1[1] + .1 * eio(clamp((lt - .6) / .8))]; return [...L, cr1('n1_hide', T, { headX: 5 * eio(clamp((lt - 1.0) / .6)) })] } });
// depois da pausa g_study: "Precisamos sair daqui."
S(GAT('g_study'), { p: 'n1_faces', cam: push('n1_faces', E1, .98, 2.2, 2.5), handheld: .4, occ: truckOcc3('n1_faces'), over: nightOver('n1_faces'), screen: nightScr(.9),
  actors: (lt, T) => hide1('n1_faces', T, { ex: 'determined', et: .45, el: [.6, 0], dex: 'worried', dt: .3, dl: [-.5, -.1], edir: 1, ddir: 1 }) });

// ============================================================ 19-22  fogem pela rua lateral; o predio do abrigo
const ESC = [[9.0, -3.05], [12.5, -4.4], [17, -4.9], [24, -5.1]];
S(BT(19), { p: 'n1_exit', cam: dolly([1180, 720, 1.18], [1300, 700, 1.38]), handheld: .7, occ: truckOcc3('n1_exit'), over: nightOver('n1_exit'), screen: nightScr(1),
  actors: (lt, T) => [WK('n1_exit', 'ethan', ESC, lt, .2, 3.4, T, { run: .7, ex: 'scared', wp: { lean: 22 } }), WK('n1_exit', 'daniel', ESC.map(p => [p[0] + .7, p[1] - .4]), lt, .45, 3.6, T, { run: .7, ex: 'worried', wp: { lean: 22 } })] });
S(BT(20), { p: 'n1_up', cam: dolly(() => camOn('n1_up', ...CR1, 2.2), () => camOn('n1_up', CR1[0] + .3, CR1[1], CR1[2] + .5, 2.7)), handheld: .3, over: nightOver('n1_up'), screen: nightScr(1),
  actors: (lt, T) => [cr1('n1_up', T)] });
const SHW = [[10, 5.5], [6, 5.7], [2, 6.0]];
S(BT(21), { p: 'sh_walk', cam: dolly([1500, 760, 1.12], [1420, 740, 1.3]), handheld: .5, over: nightOver('sh_walk', { bk: 0 }), screen: nightScr(1),
  actors: (lt, T) => [WK('sh_walk', 'ethan', SHW, lt + 1.2, 0, 9, T, { ex: 'worried' }), WK('sh_walk', 'daniel', SHW.map(p => [p[0] + .9, p[1] - .55]), lt + 1.2, 0, 9.4, T, { ex: 'tired' })] });
const WIN1 = [2.8, 7.95, 4.75];
S(BT(22), { p: 'sh_wide', cam: dolly([1150, 640, 1.18], [1180, 560, 1.5]), handheld: .4, over: (lt, T) => { candleGlow('sh_wide', WIN1[0], 7.9, 5.2, 1.2); windowWatcher('sh_wide', ...WIN1, clamp((lt - 1.2) / .4) * clamp((3.4 - lt) / .3), .15 * Math.sin(lt)) ; particles('dust', CLK, { n: 18, col: '190,205,255', a: .3 }) },
  screen: nightScr(1), actors: (lt, T) => [WK('sh_wide', 'ethan', [[-7.5, 5.5], [-1.4, 6.0]], lt, 0, 3.5, T, { ex: 'worried', sp: { look: [.3, -.8] } }), WK('sh_wide', 'daniel', [[-8.6, 5.1], [-2.3, 5.4]], lt, 0, 3.6, T, { ex: 'suspicious', sp: { look: [.3, -.8] } })] });

// ============================================================ 23-25  o Marcos abre a porta (lanterna na cara)
const SDQ = [[-.55, 7.92, 0], [.55, 7.92, 0], [.55, 7.92, 2.24], [-.55, 7.92, 2.24]];
const M_DOOR = [.1, 8.05], E_D = [-1.05, 6.45], D_D = [-.1, 6.2];
const DOOR_T = BT(23) + .9;
const doorAng = T => 82 * eout(clamp((T - DOOR_T) / .9));
const doorClip = n => () => { SDQ.forEach((v, i) => { const p = proj(n, ...v); i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]) }); X.closePath() };
const marcosDoor = (n, T, o = {}) => { const a = A('marcos', M_DOOR, pose(POSE.torch(), { ex: o.ex || 'stern', turn: o.mt ?? .05, hold: 'flashlightOn', look: o.ml || [0, .1] }), { T, dir: o.mdir ?? 1, lit: 'night3' }); a.clip = doorClip(n); return a };
const doorBeam = (n, T, k = 1) => { const o = torchAt(n, M_DOOR, 1, 1.25, .2); darkness(.42 * k, [{ beam: [o[0], o[1], 100, 1500, 24], a: .9 * k }]) };
const duoDoor = (n, T, o = {}) => [A('ethan', E_D, pose(o.ep || POSE.idle(), { ex: o.ex || 'scared', turn: o.et ?? -.35, look: o.el || [.6, -.2] }), { T, dir: 1, lit: 'night3', glow: ['rgba(255,240,205,.9)', .25 * (o.g ?? 1), 30] }),
  A('daniel', D_D, pose(o.dp || POSE.idle(), { ex: o.dex || 'suspicious', turn: o.dt ?? -.4, look: o.dl || [-.2, -.2] }), { T, dir: -1, lit: 'night3' })];
S(BT(23), { p: 'sh_door', cam: dolly([1180, 760, 1.1], [1150, 700, 1.25]), handheld: .45, under: (lt, T) => { if (T > DOOR_T) doorSwing('sh_door', SDQ, doorAng(T), '#120b07') },
  over: (lt, T) => { if (T > DOOR_T + .2) doorBeam('sh_door', T, clamp((T - DOOR_T - .2) / .3)) }, screen: nightScr(.9),
  actors: (lt, T) => [...duoDoor('sh_door', T, { g: clamp((T - DOOR_T - .3) / .3) }), ...(T > DOOR_T + .25 ? [marcosDoor('sh_door', T)] : [])] });
S(BT(24), { p: 'sh_door', cam: push('sh_door', M_DOOR, 1.55, 1.9, 2.25), handheld: .35, under: (lt, T) => doorSwing('sh_door', SDQ, 82, '#120b07'), over: (lt, T) => doorBeam('sh_door', T), screen: nightScr(.85),
  actors: (lt, T) => [...duoDoor('sh_door', T), marcosDoor('sh_door', T, { ex: 'stern', ml: [-.5, 0] })] });
S(BT(25), { p: 'sh_door', cam: push('sh_door', E_D, 1.5, 1.95, 2.25, 60), handheld: .35, under: (lt, T) => doorSwing('sh_door', SDQ, 82, '#120b07'), over: (lt, T) => doorBeam('sh_door', T, .9), screen: nightScr(.85),
  actors: (lt, T) => [...duoDoor('sh_door', T, { ex: 'worried', et: -.2, el: [.7, -.1], ep: POSE.stop() }), marcosDoor('sh_door', T, { ex: 'suspicious', ml: [-.4, 0] })] });

// ============================================================ 26-42  dentro do abrigo: Clara, o mapa, o olhar entre Daniel e Marcos
const C_ = [1.6, 1.75], E_I = [.5, -1.0], D_I = [-.55, -1.45], M_I = [-1.55, -.45];
const SURV = (n, T, o = {}) => [
  A('oldman', [-4.05, -1.15], pose(POSE.sitWall(), { ex: o.oex || 'tired', turn: .35, look: [.8, -.1] }), { T, dir: 1, z: .24, lit: 'candle' }),
  A('shwoman', [-4.05, 1.0], pose(POSE.sitWall(), { ex: o.wex || 'worried', turn: .4, look: [.7, 0], ...(o.hug ? { b: TG(14, -52, -1), f: TG(-18, -58, 1) } : {}) }), { T, dir: 1, z: .24, lit: 'candle' }),
  A('shboy', [-3.55, 1.55], pose(POSE.idle(), { ex: 'scared', turn: .5, look: [.6, -.2] }), { T, dir: 1, lit: 'candle' }),
  A('shteen', [3.55, -3.45], pose(POSE.idle(), { ex: 'neutral', back: 1, turn: 0, b: TG(-30, -60), f: TG(30, -64), lean: 4 }), { T, dir: 1, lit: 'candle' }),
];
const candlesSI = n => { for (const [x, y, z] of [[-5.1, .0, .56], [-1.3, 3.6, .69], [4.9, 3.5, 1.09], [1.9, -3.5, .64]]) candleGlow(n, x, y, z); candleGlow(n, .95, .75, 1.0, 1.4) };
const siOver = n => (lt, T) => { candlesSI(n); particles('dust', CLK, { n: 26, col: '255,215,170', a: .45 }) };
const clara = (T, o = {}) => A('clara', o.at || C_, pose(o.p || POSE.idle(), { ex: o.ex || 'stern', turn: o.t ?? -.2, look: o.l || [-.5, .05], hold: o.hold }), { T, dir: o.dir ?? -1, lit: 'candle', blur: o.blur });
const ethI = (T, o = {}) => A('ethan', o.at || E_I, pose(o.p || POSE.idle(), { ex: o.ex || 'worried', turn: o.t ?? .3, look: o.l || [.5, -.05], hold: o.hold }), { T, dir: o.dir ?? 1, lit: 'candle', blur: o.blur });
const danI = (T, o = {}) => A('daniel', o.at || D_I, pose(o.p || POSE.idle(), { ex: o.ex || 'suspicious', turn: o.t ?? .3, look: o.l || [.5, -.05] }), { T, dir: o.dir ?? 1, lit: 'candle', blur: o.blur });
const marI = (T, o = {}) => A('marcos', o.at || M_I, pose(o.p || POSE.torchLow(), { ex: o.ex || 'stern', turn: o.t ?? .3, look: o.l || [.5, 0], hold: o.hold ?? 'flashlight' }), { T, dir: o.dir ?? 1, lit: 'candle', blur: o.blur });
const SI_FURN = [[-.4, 1.4, .1, 1.1, .7, .78], [-.4, -.34, .14, .2, 0, .76], [1.34, 1.4, .14, .2, 0, .76], [-.4, -.34, 1.0, 1.06, 0, .76], [1.34, 1.4, 1.0, 1.06, 0, .76]];
const siOcc = n => occDepth(n, SI_FURN);
S(BT(26), { p: 'si_door', cam: dolly([1150, 700, 1.08], [1250, 680, 1.25]), handheld: .5, occ: siOcc('si_door'), over: siOver('si_door'),
  actors: (lt, T) => [WK('si_door', 'marcos', [[-3.3, -3.4], [-1.55, -.45]], lt, 0, 2.2, T, { ex: 'stern', A: { lit: 'candle' }, stop: () => POSE.torchLow(), sp: { hold: 'flashlight', turn: .3 } }),
    WK('si_door', 'ethan', [[-3.5, -3.9], [-1.4, -1.6], E_I], lt, .3, 2.9, T, { ex: 'worried', A: { lit: 'candle' }, sp: { look: [.6, -.1] } }), clara(T, { ex: 'stern', l: [-.6, 0], t: -.3 }), ...SURV('si_door', T)] });
S(BT(27), { p: 'si_wide', cam: dolly([1500, 820, 1.1], [1250, 820, 1.3]), handheld: .4, occ: siOcc('si_wide'), over: siOver('si_wide'),
  actors: (lt, T) => [clara(T, { dir: 1, t: .5, l: [.6, 0] }), ethI(T, { dir: -1, t: -.2, l: [-.5, 0] }), danI(T, { dir: -1, t: -.2 }), marI(T, { dir: -1, t: -.3 }), ...SURV('si_wide', T)] });
S(BT(28), { p: 'si_table', cam: push('si_table', C_, 1.5, 1.7, 1.95, -60), handheld: .35, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: 'neutral', l: [-.6, 0] }), ethI(T, { blur: 5, t: .6 })] });
S(BT(29), { p: 'si_wide', cam: push('si_wide', E_I, 1.5, 2.3, 2.75), handheld: .35, occ: siOcc('si_wide'), over: siOver('si_wide'),
  actors: (lt, T) => [ethI(T, { dir: -1, ex: T > wtt('preciso', 73.0) ? 'determined' : 'sad', t: -.25, l: [-.6, 0] }), danI(T, { dir: -1, t: -.2, blur: 3 }), clara(T, { dir: 1, t: .5, blur: 3 })] });
S(BT(30), { p: 'si_table', cam: push('si_table', C_, 1.5, 2.0, 2.3, -60), handheld: .3, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: 'stern', l: [-.4, .2], t: -.1 }), ethI(T, { blur: 5, t: .6 })] });
S(BT(31), { p: 'si_table', cam: push('si_table', C_, 1.5, 2.1, 2.35, -60), handheld: .3, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: 'stern', l: [-.6, 0], t: -.15 }), ethI(T, { blur: 5, t: .6 })] });
// gancho: os farois de um transporte passam la fora; a luz entra pelas frestas das tabuas da janela e corre pela parede do
// fundo (os sobreviventes olham para a janela; ninguem fala nada). Raios do farol (na rua, y=-9) pelas frestas das duas
// janelas tapadas (x=.6 e 3.6, parede y=-4) ate a parede do fundo (x=-5.5) ou a da direita (y=4).
const TRUCK_D = 2.6;
let TLC = null, TLB = null;   // canvas pequenos (1/6 da tela) para desfocar a luz dos farois sem custo
function truckLight(n, a = 1) {
  const u = (CLK - tinv(HK.truck)) / TRUCK_D; if (u <= 0 || u >= 1) return;
  const S0 = [lerp(22, -4, u), -9, 1.15], env = Math.sin(Math.PI * u) * a, k = 6;
  if (!TLC) { TLC = document.createElement('canvas'); TLB = document.createElement('canvas'); TLC.width = TLB.width = Math.ceil(W / k); TLC.height = TLB.height = Math.ceil(H / k) }
  const c = TLC.getContext('2d'), M = X.getTransform(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, TLC.width, TLC.height);
  c.globalCompositeOperation = 'lighter';
  for (const wx of [.6, 3.6]) for (const z0 of [1.08, 1.47, 1.86, 2.25]) {   // frestas entre as tabuas
    const C = [[wx - .62, z0], [wx + .62, z0], [wx + .62, z0 + .13], [wx - .62, z0 + .13]].map(([x, z]) => [x, -4.0, z]);
    const hit = q => { const d = [q[0] - S0[0], q[1] - S0[1], q[2] - S0[2]]; let t = 1e9;
      if (d[0] < 0) t = Math.min(t, (-5.45 - q[0]) / d[0]); if (d[1] > 0) t = Math.min(t, (3.95 - q[1]) / d[1]); if (d[2] > 0) t = Math.min(t, (2.95 - q[2]) / d[2]);
      return [q[0] + d[0] * t, q[1] + d[1] * t, q[2] + d[2] * t] };
    const P = C.map(hit).map(q => proj(n, q[0], q[1], q[2])); if (P.some(q => q[2] < .05)) continue;
    const Q = P.map(q => [(M.a * q[0] + M.c * q[1] + M.e) / k, (M.b * q[0] + M.d * q[1] + M.f) / k]);
    c.fillStyle = `rgba(255,236,204,${.42 * env})`; c.beginPath(); Q.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fill();
  }
  const b = TLB.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.clearRect(0, 0, TLB.width, TLB.height); b.filter = 'blur(2.2px)'; b.drawImage(TLC, 0, 0); b.filter = 'none';
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter'; X.drawImage(TLB, 0, 0, W, H); X.restore();
}
S(BT(32), { p: 'si_wide', cam: dolly(() => camOn('si_wide', -3.9, .2, .9, 2.1), () => camOn('si_wide', -3.9, .3, .9, 2.4)), handheld: .35, occ: siOcc('si_wide'),
  under: () => truckLight('si_wide'), over: (lt, T) => { siOver('si_wide')(lt, T); const u = (CLK - tinv(HK.truck)) / TRUCK_D; if (u > 0 && u < 1) fill('#ffe8c8', .05 * Math.sin(Math.PI * u)) },
  actors: (lt, T) => [...SURV('si_wide', T, { hug: 1, wex: 'sad', oex: 'sad' })] });
const ETH_Q = wtt('que', 82.4);
S(BT(33), { p: 'si_table', cam: (lt, u) => BT(33) + lt < ETH_Q ? camOn('si_table', C_[0], C_[1], 1.5, 2.2, -60) : camOn('si_table', E_I[0], E_I[1], 1.45, 1.6), handheld: .3, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: T < ETH_Q ? 'stern' : 'sad', l: [-.6, 0] }), ethI(T, { blur: T < ETH_Q ? 5 : 0, t: .6, ex: 'worried' })] });
S(BT(34), { p: 'si_table', cam: push('si_table', C_, 1.45, 2.3, 2.5, -60), handheld: .3, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: 'sad', l: [-.2, .6], t: -.05 })] });
S(BT(35), { p: 'si_wide', cam: dolly([1400, 860, 1.3], [1300, 840, 1.45]), handheld: .35, occ: siOcc('si_wide'), over: siOver('si_wide'),
  actors: (lt, T) => [clara(T, { dir: 1, t: .5, l: [.6, 0], ex: 'sad' }), ethI(T, { dir: -1, t: -.25, l: [-.6, 0] }), danI(T, { dir: -1, t: -.2, ex: 'tired', l: [-.2, .4] }), marI(T, { dir: -1, t: -.3 }), ...SURV('si_wide', T, { oex: 'sad' })] });
S(BT(36), { p: 'si_two', cam: dolly([1200, 760, 1.15], [1150, 760, 1.32]), handheld: .35, occ: siOcc('si_two'), over: siOver('si_two'),
  actors: (lt, T) => { const g = clamp((lt - .4) / .7), tk = lt > 1.5; return [clara(T, { p: g > 0 && !tk ? POSE.holdOut() : POSE.idle(), hold: tk ? null : 'map', dir: -1, t: -.3, ex: 'stern' }),
    ethI(T, { p: tk ? POSE.mapRead() : POSE.idle(), hold: tk ? 'map' : null, t: .3, blur: 2 })] } });
S(BT(37), { p: 'si_table', cam: push('si_table', C_, 1.5, 2.05, 2.4, -60), handheld: .3, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: 'sad', l: [-.3, .5] }), ethI(T, { blur: 5, t: .6, p: POSE.mapRead(), hold: 'map' })] });
S(BT(38), { p: null, screen: (lt, T) => mapPaperUI(T, lt, { z: l => lerp(1.0, 1.35, eio(l / 3.4)), fx: l => lerp(0, 380, eio(l / 3.4)), fy: l => lerp(0, 60, eio(l / 3.4)), draw: .2, mark: 1.9 }) });
S(BT(39), { p: 'si_table', cam: push('si_table', C_, 1.5, 2.2, 2.55, -60), handheld: .3, occ: siOcc('si_table'), over: siOver('si_table'),
  actors: (lt, T) => [clara(T, { ex: 'worried', l: [-.6, .05] }), ethI(T, { blur: 5, t: .6, p: POSE.mapRead(), hold: 'map' })] });
S(BT(40), { p: 'si_wide', cam: push('si_wide', E_I, 1.45, 2.4, 2.8), handheld: .3, occ: siOcc('si_wide'), over: siOver('si_wide'),
  actors: (lt, T) => [ethI(T, { dir: -1, p: POSE.mapRead(), hold: 'map', ex: 'determined', t: -.1, l: [0, .7] }), danI(T, { dir: -1, t: -.2, blur: 3 })] });
// o olhar: Ethan em primeiro plano desfocado; Daniel e Marcos se olham ao fundo
S(BT(41), { p: 'si_door', cam: dolly(() => camOn('si_door', -1.05, -.95, 1.5, 1.7), () => camOn('si_door', -1.05, -.95, 1.5, 2.0)), handheld: .3, occ: siOcc('si_door'), over: siOver('si_door'),
  actors: (lt, T) => { const g = clamp((lt - 1.0) / .35); return [ethI(T, { p: POSE.mapRead(), hold: 'map', blur: 6, t: .2, l: [lerp(0, -.8, clamp((lt - 2.2) / .3)), .5] }),
    danI(T, { t: lerp(.3, -.6, g), dir: 1, ex: 'suspicious', l: [lerp(.4, -.9, g), 0] }), marI(T, { t: lerp(.2, .7, g), dir: 1, ex: 'suspicious', l: [lerp(0, .9, g), 0] })] } });
// depois da pausa g_glance: os tres saem do abrigo (Marcos vai junto, com a lanterna)
const SHX = [[-.3, 6.4], [-6, 5.9], [-13, 5.6]];
S(GAT('g_glance'), { p: 'sh_wide', cam: dolly([1120, 700, 1.22], [1000, 720, 1.35]), handheld: .45, under: (lt, T) => doorSwing('sh_wide', SDQ, 82, '#120b07'), screen: nightScr(1),
  over: (lt, T) => { candleGlow('sh_wide', WIN1[0], 7.9, 5.2, 1.2); const m = WKpos(SHX.map(p => [p[0] - .9, p[1] + .3]), lt, .1, 3.1); const o = torchAt('sh_wide', m, -1, 1.15, .25); darkness(.28, [{ beam: [o[0], o[1], 180, 700, 18], a: .7 }]) },
  actors: (lt, T) => [WK('sh_wide', 'marcos', SHX.map(p => [p[0] - .9, p[1] + .3]), lt, .1, 3.1, T, { ex: 'stern', wp: { hold: 'flashlightOn' }, sp: { hold: 'flashlightOn' } }), WK('sh_wide', 'ethan', SHX, lt, .4, 3.3, T, { ex: 'determined', wp: { hold: 'map' } }), WK('sh_wide', 'daniel', SHX.map(p => [p[0] + .9, p[1] - .5]), lt, .6, 3.4, T, { ex: 'tired' })] });
// posicao no caminho (para luzes que acompanham alguem)
function WKpos(pts, lt, t0, t1) { return walkPath(pts, lt, t0, t1).p }
