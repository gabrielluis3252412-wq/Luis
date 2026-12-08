// ===================== COLA: plano atual, camera, atores, oclusao, transicoes =====================
let CUR = null;   // plano em desenho
var SHORT = false;   // modo Short vertical (engine/short.js): sem legendas/fades do episodio, legendas proprias
// ---- linha do tempo da historia: a narracao (tempo T do audio) + pausas sem fala (GAPS) ----
let CLK = 0, INGAP = null;   // CLK: relogio continuo do episodio (respiracao, piscadas, camera na mao)
const GS = (() => { let off = 0; return GAPS.map(([at, d, id]) => { const g = { at, d, id, s: WF(at) + off }; off += d; return g }) })();   // at: tempo ingles; s: inicio no episodio (voz pt)
// fora das pausas: T nunca passa da proxima pausa nem volta para antes da anterior (arredondamento da conversao de tempo:
// um unico quadro do plano vizinho fazia a tela piscar)
function tmap(tau) { let off = 0, pa = -1e9; for (const g of GS) { if (tau < g.s) return { T: Math.min(Math.max(WI(tau - off), pa), g.at - 1e-4) }; if (tau < g.s + g.d) return { T: g.at, g, lt: tau - g.s }; off += g.d; pa = g.at } return { T: Math.max(WI(tau - off), pa) } }
function tinv(T) { let off = 0; for (const g of GS) if (g.at <= T) off += g.d; return WF(T) + off }
function wt(word, near) {   // tempo da palavra falada mais proxima de 'near'
  let best = null; const w = word.toLowerCase();
  for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9']/g, '') == w && (!best || Math.abs(x[1] - near) < Math.abs(best[1] - near))) best = x;
  return best ? best[1] : near;
}
const pose = (...o) => Object.assign(P0(), ...o);
// reacao a um som: a cabeca vira rapido, com leve passada do ponto (em vez de trocar de pose num unico quadro); os olhos chegam antes
const backOut = u => { const c = 1.25; u = clamp(u) - 1; return 1 + (c + 1) * u * u * u + c * u * u };
const sw = (t, t0, a, b, d = .22) => a + (b - a) * backOut((t - t0) / d);
// ator com respiracao, piscar e fala automaticos
function A(ch, at, p, o = {}) {
  const T = o.T, sd = o.seed ?? ch.length * 7;
  const q = { ...p, _ch: ch };
  if (o.talk && !INGAP && T >= o.talk[0] && T <= o.talk[1]) q.mouth = Math.max(q.mouth || 0, lip(T, o.lipk || 1));
  if (ch == 'ethan' && !o.raw) { if (T >= MASK_T) q.mask = Math.max(q.mask || 0, 1); if (T >= PACK_T) q.pack = Math.max(q.pack || 0, 1) }
  if (!o.noBlink && !CHARS[ch].zombie) q.blink = Math.max(q.blink || 0, blinkAt(CLK, sd));
  q.bob = (q.bob || 0) + Math.sin(CLK * (o.br || 1.6) * 2) * 1.6;
  life(q, CLK, sd, o);
  return { ch, at, pose: q, front: o.front, lit: o.lit ? LIT[o.lit] : undefined, dir: o.dir ?? 1, k: o.k, z: o.z, seed: sd, blur: o.blur, alpha: o.alpha, glow: o.glow, fog: o.fog, sc: o.sc, s: o.s, cast: o.cast, gz: o.gz, rimK: o.rimK, rot: o.rot, rotY: o.rotY, clip: o.clip, tk: o.talk && T >= o.talk[0] && T <= o.talk[1] ? 1 : 0 };
}
// ---- vida automatica: respiracao, peso, cabeca, olhar, gestos de fala, nervosismo ----
const NERV = { scared: 1, shock: .8, worried: .55, panic: 1, pain: .7, sad: .3 };
function life(q, T, sd, o) {
  const C = CHARS[q._ch] || {}, k = (o.idle ?? 1) * (1 - clamp(q._walk || 0)), Z = C.zombie;
  if (k <= 0) { return }
  const crouched = q.sit || (Array.isArray(q.lb) && Math.abs(q.lb[1]) > 30) || (Array.isArray(q.lf) && Math.abs(q.lf[1]) > 30);
  const nv = (NERV[q.ex] || 0) * k;
  // troca de peso (lenta) + respiracao
  const w = noise1(T * .22 + sd, sd) * k;
  q.lean = (q.lean || 0) + w * 2.2 + Math.sin(T * 1.7 + sd) * .6 * k;
  if (!crouched && Array.isArray(q.lb) && Array.isArray(q.lf)) { q.lb = [q.lb[0] + w * 5, q.lb[1]]; q.lf = [q.lf[0] + w * 5, q.lf[1]] }
  q.squash = (q.squash || 0) + Math.sin(T * (2.1 + nv * 2) + sd) * (.10 + nv * .1) * k;
  // bracos: balanco leve; mao tremendo quando nervoso
  const arm = (a, s2) => Array.isArray(a) ? [a[0] + (noise1(T * .5 + s2, sd + s2) * 4 + noise1(T * 9, s2) * 2.5 * nv) * k, a[1] + noise1(T * .7, sd + s2 + 9) * 5 * k]
    : a && a.to ? { ...a, to: [a.to[0] + noise1(T * .6, sd + s2) * 2.5 * k + noise1(T * 11, s2) * 2 * nv, a.to[1] + noise1(T * .8, sd + s2 + 3) * 2.5 * k] } : a;
  q.b = arm(q.b, 1); q.f = arm(q.f, 2);
  // cabeca: micro-viradas e inclinacoes; olhar com sacadas (saltos curtos)
  if (!o.lockHead) {
    q.turn = (q.turn ?? .25) + noise1(T * (.35 + nv * .9), sd + 2) * (.06 + nv * .1) * k;
    q.tilt = (q.tilt || 0) + noise1(T * .4, sd + 5) * (2.5 + nv * 2) * k;
    const sc = Math.floor(T * (1.1 + nv * 1.6) + hsh(sd) * 3), jx = (hsh(sc + sd * 3) - .5) * (.45 + nv * .6), jy = (hsh(sc * 1.7 + sd) - .5) * .3;
    q.look = [(q.look?.[0] || 0) + jx * k, (q.look?.[1] || 0) + jy * k];
  }
  if (nv > .5 && !Z) q.shake = Math.max(q.shake || 0, .08 * nv);
  // gestos de fala: aceno de cabeca e enfase com o corpo acompanhando a voz
  if (q.mouth > .05 && !crouched) { const e = clamp(q.mouth); q.tilt += Math.sin(T * 5.3 + sd) * 3.5 * e; q.headY = (q.headY || 0) + Math.sin(T * 7.1) * 1.6 * e; q.lean += e * 2.2 * Math.sin(T * 2.3) }
}
function walkTo(a, b, lt, t0, t1, run = 0) {   // posicao e fase de caminhada entre dois pontos do chao
  const u = clamp((lt - t0) / (t1 - t0)), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const uu = run ? u : u;   // velocidade constante
  const p = [lerp(a[0], b[0], uu), lerp(a[1], b[1], uu)];
  const moving = lt > t0 && lt < t1, ph = (uu * d) / .98;   // metros -> ciclos de passada base (walkPose ajusta p/ corrida)
  return { p, ph, moving, k: moving ? Math.min(1, (lt - t0) * 4, (t1 - lt) * 4) : 0 };
}
// caminhada por varios pontos (desvia de moveis): velocidade constante ao longo da poligonal; d = direcao do trecho atual
function walkPath(pts, lt, t0, t1, run = 0) {
  const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], u = clamp((lt - t0) / (t1 - t0)), s = u * tot;
  let i = 1; while (i < pts.length - 1 && L[i] < s) i++;
  const k = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), a = pts[i - 1], b = pts[i];
  const p = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], moving = lt > t0 && lt < t1;
  return { p, ph: s / .98, moving, k: moving ? Math.min(1, (lt - t0) * 4, (t1 - lt) * 4) : 0, a, b };
}
// altura do chao onde o personagem pisa (calcada, meio-fio, varanda, degraus; ver tools/ground.py), suavizada nas bordas
function groundAt(n, x, y) { const B = GBOX[GPLATE[n]]; if (!B) return 0; let z = 0; for (const b of B) if (x >= b[0] && x <= b[1] && y >= b[2] && y <= b[3] && b[4] > z) z = b[4]; return z }
function groundZ(n, x, y, r = .12) { if (!GPLATE[n]) return 0; return (groundAt(n, x, y) * 2 + groundAt(n, x + r, y) + groundAt(n, x - r, y) + groundAt(n, x, y + r) + groundAt(n, x, y - r)) / 6 }
// direcao na tela entre dois pontos do mundo (1 direita, -1 esquerda)
function sdir(n, a, b) { return proj(n, b[0], b[1])[0] >= proj(n, a[0], a[1])[0] ? 1 : -1 }
// redesenha o cenario recortado num poligono do mundo (oclusao: cama, carro, mesa...)
function occlude(n, pts, a = 1, f) {
  X.save(); X.beginPath(); pts.forEach((q, i) => { const p = proj(n, q[0], q[1], q[2] || 0); i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]) }); X.closePath(); X.clip();
  plateImg(n, 'A', a, f); X.restore();
}
// oclusao por caixas do mundo [x0,x1,y0,y1,z0,z1] (mesa, cadeiras...): redesenha o cenario dentro do contorno projetado de cada caixa
function hull2(P) {
  P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p) }
  for (const p of P.reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p) }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
function occBoxes(n, boxes, f) {
  X.save(); X.beginPath();
  for (const [x0, x1, y0, y1, z0, z1] of boxes) {
    const H = hull2([x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => proj(n, x, y, z)))));
    H.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath() }
  X.clip(); plateImg(n, 'A', 1, f); X.restore();
}
function occludeScreen(n, poly, a = 1, f) {   // mesma ideia, mas com pontos em pixels do cenario
  X.save(); X.beginPath(); poly.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.clip(); plateImg(n, 'A', a, f); X.restore();
}
// porta que abre: recorta a imagem da porta do cenario e gira em torno da dobradica (lado esquerdo)
function doorSwing(n, q, ang, inside = '#0b0a0c', hingeRight = false) {
  const P = q.map(v => proj(n, v[0], v[1], v[2]));   // q: [baixo-esq, baixo-dir, cima-dir, cima-esq]
  const x0 = Math.min(P[0][0], P[3][0]), x1 = Math.max(P[1][0], P[2][0]), y0 = Math.min(P[2][1], P[3][1]), y1 = Math.max(P[0][1], P[1][1]);
  X.save(); X.fillStyle = inside; X.beginPath(); P.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill();
  const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(255,170,90,.06)'); g.addColorStop(1, 'rgba(255,150,80,.16)'); X.fillStyle = g; X.fill(); X.restore();
  if (!PL[n].A) return; const k = Math.cos(ang * D2R), im = PL[n].A, sx = im.width / 2400, sy = im.height / 1350, w = x1 - x0;
  X.save(); X.globalAlpha = 1;
  if (!hingeRight) { X.translate(x0, 0); X.transform(k, -Math.sin(ang * D2R) * .12, 0, 1, 0, 0); X.drawImage(im, x0 * sx, y0 * sy, w * sx, (y1 - y0) * sy, 0, y0, w, y1 - y0);
    X.fillStyle = `rgba(0,0,0,${.35 * (1 - k)})`; X.fillRect(0, y0, w, y1 - y0) }
  else { X.translate(x1, 0); X.transform(k, Math.sin(ang * D2R) * .12, 0, 1, 0, 0); X.drawImage(im, x0 * sx, y0 * sy, w * sx, (y1 - y0) * sy, -w, y0, w, y1 - y0); X.fillStyle = `rgba(0,0,0,${.35 * (1 - k)})`; X.fillRect(-w, y0, w, y1 - y0) }
  X.restore();
}

// ---------------- quadro ----------------
let SHOTS = [];
function shotAt(T) { for (const s of SHOTS) if (T >= s.t0 && T < s.t1) return s; return SHOTS[SHOTS.length - 1] }
function F(tau) {
  CLK = tau; const m = tmap(tau);
  if (m.g) { INGAP = m.g; const L = GSH[m.g.id] || [[0, { p: null, nocap: 1 }]]; let i = 0; while (i < L.length - 1 && m.lt >= L[i + 1][0]) i++;
    const t1 = i < L.length - 1 ? L[i + 1][0] : m.g.d, S = { ...L[i][1], nocap: 1 };
    if (S.ref != null) return drawRef(S, m.lt - L[i][0], t1 - L[i][0]);
    return drawShot(S, m.lt - L[i][0], m.g.at, t1 - L[i][0]) }
  INGAP = null; const S = shotAt(m.T); return drawShot(S, m.T - S.t0, m.T, S.t1 - S.t0);
}
// plano de outro ponto do episodio (cold open / flash-forward): o mesmo plano, no estado da historia daquele instante,
// com enquadramento mais fechado (zoom), empurrao (push) e camera mais nervosa; ref = instante da narracao
function drawRef(o, lt, d) {
  const Tn = o.ref + lt * (o.rate ?? 1), B = shotAt(Tn), c0 = B.cam, k = o.zoom ?? 1;
  const S = { ...B, nocap: 1, fin: o.fin, fout: o.fout, flash: o.flash, vig: o.vig ?? .62,
    shake: (l, T) => Math.max(B.shake ? B.shake(l, T) : 0, o.shake ? o.shake(lt) : 0), handheld: o.handheld ?? Math.max(.9, B.handheld ?? .6),
    over: (l, T, u) => { if (B.over) B.over(l, T, u); if (o.over) o.over(lt) }, screen: (l, T, u) => { if (B.screen) B.screen(l, T, u); if (o.screen) o.screen(lt, d) } };
  S.cam = (l, u) => { let c = typeof c0 == 'function' ? c0(l, u) : c0 ? (Array.isArray(c0[0]) ? key(l, c0) : c0) : [1200, 675, 1]; c = c.slice();
    c[2] *= k * (1 + (o.push || 0) * eio(clamp(lt / d))); c[0] += (o.dx || 0) + (o.pan || 0) * (lt / d - .5); c[1] += o.dy || 0; return c };
  return drawShot(S, Tn - B.t0, Tn, B.t1 - B.t0);
}
function drawShot(S, lt, T, d) {
  const u = lt / d; CUR = S.p;
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (S.p) {
    let cam = typeof S.cam == 'function' ? S.cam(lt, u) : S.cam ? (Array.isArray(S.cam[0]) ? key(lt, S.cam) : S.cam) : [1200, 675, 1];
    cam = { x: cam[0], y: cam[1], z: Math.max(1.04, cam[2]), r: cam[3] || 0 };
    const hw = 1200 / cam.z, hh = 675 / cam.z; cam.x = clamp(cam.x, hw + 12, 2400 - hw - 12); cam.y = clamp(cam.y, hh + 8, 1350 - hh - 8);
    const amp = S.shake ? S.shake(lt, T) : 0, hand = S.handheld ?? .6;
    const sh = [noise1(CLK * 1.7, 3) * 7 * hand + noise1(CLK * 25, 5) * amp * 18, noise1(CLK * 1.3, 4) * 5 * hand + noise1(CLK * 25, 6) * amp * 14];
    setCam(cam, sh);
    plateImg(S.p, 'A', 1, S.pf ? S.pf(lt) : undefined);
    if (S.under) S.under(lt, T, u);
    const L = LIT[S.lit || litFor(S.p)];
    const acts = S.actors ? S.actors(lt, T, u).filter(Boolean) : [];
    for (const a of acts) if (a.z == null && a.at && !a.sc) a.z = groundZ(S.p, a.at[0], a.at[1]);   // pes sobre calcada/degraus
    acts.forEach(a => { a._w = a.sc ? (a.sc[1] - 5000) * -1 : proj(S.p, a.at[0], a.at[1])[2] }); acts.sort((a, b) => b._w - a._w);
    const drawA = a => { if (a.clip) { X.save(); X.beginPath(); a.clip(); X.clip() } drawA0(a); if (a.clip) X.restore() };
    const drawA0 = a => { if (a.draw) { a.draw(); return } if (a.rot) { const p = a.sc || proj(S.p, a.at[0], a.at[1], a.z || 0); X.save(); X.translate(p[0], p[1] - (a.rotY || 0)); X.rotate(a.rot * D2R); X.translate(-p[0], -p[1] + (a.rotY || 0)); drawActor(S.p, a, CLK, a.lit || L); X.restore() } else drawActor(S.p, a, CLK, a.lit || L) };
    for (const a of acts) if (!a.front) drawA(a);
    if (S.occ) S.occ(lt, T, u);
    if (PL[S.p].B) plateImg(S.p, 'B');
    for (const a of acts) if (a.front) drawA(a);
    if (S.beam !== 0) windowBeam(S.p, CLK);   // luz volumetrica da janela (interiores)
    if (S.over) S.over(lt, T, u);
    X.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (S.screen) S.screen(lt, T, u);
  // acabamento: vinheta, granulacao, transicoes
  X.setTransform(1, 0, 0, 1, 0, 0);
  vignette(S.vig ?? .5);
  if (S.fin && !SHORT) fill('#000', 1 - clamp(lt / S.fin));
  if (S.fout && !SHORT) fill('#000', clamp((lt - (d - S.fout)) / S.fout));
  if (S.flash) fill('#fff', 1 - clamp(lt / S.flash));
  grain(CLK, .045);
  if (!S.nocap && !SHORT) captions(T);
}
let TOTAL = 0;
async function init() {
  SHOTS = buildShots(); TOTAL = DUR;
  const ex = Object.values(GSH).flatMap(L => L.map(x => x[1].p)).filter(Boolean);
  const need = [...new Set(SHOTS.map(s => s.p).concat(SHOTS.flatMap(s => s.extra || []), ex).filter(Boolean))];
  await loadPlates(need); await document.fonts.ready;
  for (const f of ['900 40px Montserrat', '400 40px Anton', '600 40px Caveat', '700 40px Inter']) await document.fonts.load(f);
  window.READY = true;
}
init();
