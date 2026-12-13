// ===================== 100 DIAS NO SUPERMERCADO: base do episodio =====================
// Planos: S(inicio, {p: cenario, cam, actors(lt, T, u), occ, occIn, over, screen, ...}); o fim e o inicio do proximo.
// T = tempo da voz (audio/narracao.wav). LT(n)/LE(n) = inicio/fim da fala n (audio/linhas.json, n a partir de 0).
// GAT(id) = instante de uma pausa (gaps.json). Pausas tem planos proprios em GSH[id] = [[inicio, plano], ...].
const SH = [], GSH = {};
const LT = n => LINES[n][0], LE = n => LINES[n][1];
const BT = i => BLOCKS[i - 1][0], BE = i => BLOCKS[i - 1][1];
const GAT = id => GAPS.find(g => g[2] == id)[0];
let MASK_T = 1e9, PACK_T = 1e9, NECK_T = 1e9;   // (so valem para o Ethan, que nao esta neste episodio)
var NOCAP_EP = false;                            // legendas gravadas na imagem, no estilo da referencia
var VIG_DEF = .16, GRAIN_A = .014;              // visual limpo de desenho: quase sem vinheta e granulacao
var PLATE_GRADE = () => 'saturate(1.04)';        // cenarios toon ja saem com a cor certa do Blender
const nrmW = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '');
function wtt(word, near) { let best = null; const w = nrmW(word); for (const x of CAPW) if (nrmW(x[0]) == w && (!best || Math.abs(x[1] - near) < Math.abs(best[1] - near))) best = x; return best ? best[1] : near }
function S(t0, o) { o.t0 = t0; SH.push(o); return o }
function buildShots() { SH.sort((a, b) => a.t0 - b.t0); for (let i = 0; i < SH.length; i++) SH[i].t1 = i < SH.length - 1 ? SH[i + 1].t0 : DURA + 1; return SH }
// luz dos personagens nos cenarios toon: clara e neutra, borda quente leve
Object.assign(LIT, {
  toon: { tint: '#ffffff', amb: 1.0, rim: ['#fff1d6', 1, .18] },
  toonOut: { tint: '#fffaf0', amb: 1.02, rim: ['#fff0c8', -1, .22] },
  love: { tint: '#ffe0ee', amb: 1.02, rim: ['#ff8fc0', 1, .45] },
});
const DOF_PX = 6;   // desfoque do fundo nos closes (plano com dof: 1), como nas referencias
const SHADOW_DEF = { shA: 0, contact: .8 };   // luz de teto difusa: so a sombra suave sob os pes
function litFor(n) { return /^ex_/.test(n) ? 'toonOut' : 'toon' }
// ---- camera ----
const dolly = (a, b, e = eio) => (lt, u) => { const A_ = typeof a == 'function' ? a() : a, B_ = typeof b == 'function' ? b() : b; return A_.map((v, i) => lerp(v, B_[i] ?? v, e(u))) };
const camOn = (n, x, y, z, zoom, dx = 0, dy = 0) => { const p = proj(n, x, y, z); return [p[0] + dx, p[1] + dy, zoom] };
const follow = (n, fp, z, zoom, dx = 0, dy = 0) => (lt, u) => { const p = fp(lt); return camOn(n, p[0], p[1], z, typeof zoom == 'function' ? zoom(lt, u) : zoom, dx, dy) };
const push = (n, at, z, z0, z1, dx = 0, dy = 0) => dolly(() => camOn(n, at[0], at[1], z, z0, dx, dy), () => camOn(n, at[0], at[1], z, z1, dx, dy));
// zoom rapido de comedia num rosto: de 'a' (camera [x,y,z]) para o rosto em t0, em 'dur' s, com leve passada do ponto
function crash(n, at, zh, zoom, t0, dur = .16, base) {
  return (lt, u) => { const A_ = typeof base == 'function' ? base(lt, u) : base, B_ = camOn(n, at[0], at[1], zh, zoom); const k = backOut(clamp((lt - t0) / dur)); return A_.map((v, i) => lerp(v, B_[i], k)) };
}
// caminhada ao longo de pontos; parado usa o.stop(lt) (pose) e o.sdir (lado)
function WK(n, ch, pts, lt, t0, t1, T, o = {}) {
  const w = walkPath(pts, lt, t0, t1), run = o.run || 0;
  const p = w.moving ? pose(walkPose(w.ph * (o.rate || 1), w.k, run), { ex: o.ex || 'neutral' }, o.wp || {}) : pose(o.stop ? o.stop(lt) : POSE.idle(), { ex: o.ex2 || o.ex || 'neutral' }, o.sp || {});
  const L = pts.length, dir = w.moving ? (o.wdir ?? sdir(n, w.a, w.b)) : (o.sdir ?? (o.wdir ?? sdir(n, pts[L - 2], pts[L - 1])));
  return A(ch, w.p, p, { T, dir, ...(o.A || {}) });
}
const TG = (x, y, bend) => ({ to: [x, y], bend });
// ---- sustos e reacoes a sons (preenchidos pelos arquivos dos dias) ----
const STARTLE = [], STARTLE_G = [], REACT = [], HK = {};
// ---- Bob ----
// ator do cachorro: a = {draw} desenhado direto na tela do cenario (escala pela distancia, sombra propria)
function DOG_(n, at, p, o = {}) {
  const pr = proj(n, at[0], at[1], o.z || 0), s = pxm(n, at[0], at[1]) * .62 / 130 * (o.k || 1);
  return { ch: null, at, z: o.z || 0, front: o.front, _bob: 1, draw: () => { X.save(); X.translate(pr[0], pr[1]); X.scale(s * (o.dir || 1), s); drawDog(X, dogPose(p), CLK, { seed: 3, noShadow: o.noShadow }); X.restore() } };
}
// ---- giro (Gustavo rodopiando): fase u 0..1 de uma volta -> {turn, dir, back}
// giro com pausa: de frente (bracos abertos) a maior parte do tempo e uma volta rapida a cada `per` segundos
function spinHold(t, per = 1.7, dur = .55) { const u = ((t % per) + per) % per; return u < dur ? spinPose(u / dur) : { turn: 0, dir: 1, back: 0 } }
function spinPose(u) {
  u = ((u % 1) + 1) % 1;
  if (u < .25) return { turn: u / .25, dir: 1, back: 0 };
  if (u < .5) return { turn: 1 - (u - .25) / .25 * .6, dir: 1, back: 1 };
  if (u < .75) return { turn: .4 + (u - .5) / .25 * .6, dir: -1, back: 1 };
  return { turn: 1 - (u - .75) / .25, dir: -1, back: 0 };
}
