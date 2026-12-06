// ===================== COLA: plano atual, camera, atores, oclusao, transicoes =====================
let CUR = null;   // plano em desenho
function wt(word, near) {   // tempo da palavra falada mais proxima de 'near'
  let best = null; const w = word.toLowerCase();
  for (const x of WORDS) if (x[0].toLowerCase().replace(/[^a-z0-9']/g, '') == w && (!best || Math.abs(x[1] - near) < Math.abs(best[1] - near))) best = x;
  return best ? best[1] : near;
}
const pose = (...o) => Object.assign(P0(), ...o);
// ator com respiracao, piscar e fala automaticos
function A(ch, at, p, o = {}) {
  const T = o.T, sd = o.seed ?? ch.length * 7;
  const q = { ...p };
  if (o.talk && T >= o.talk[0] && T <= o.talk[1]) q.mouth = Math.max(q.mouth || 0, lip(T, o.lipk || 1));
  if (ch == 'ethan' && !o.raw) { if (T >= MASK_T) q.mask = Math.max(q.mask || 0, 1); if (T >= PACK_T) q.pack = Math.max(q.pack || 0, 1) }
  if (!o.noBlink && !CHARS[ch].zombie) q.blink = Math.max(q.blink || 0, blinkAt(T, sd));
  q.bob = (q.bob || 0) + Math.sin(T * (o.br || 1.6) * 2) * 1.6;
  return { ch, at, pose: q, front: o.front, lit: o.lit ? LIT[o.lit] : undefined, dir: o.dir ?? 1, k: o.k, z: o.z, seed: sd, blur: o.blur, alpha: o.alpha, glow: o.glow, fog: o.fog, sc: o.sc, s: o.s, cast: o.cast, rimK: o.rimK, rot: o.rot, rotY: o.rotY, clip: o.clip };
}
function walkTo(a, b, lt, t0, t1, run = 0) {   // posicao e fase de caminhada entre dois pontos do chao
  const u = clamp((lt - t0) / (t1 - t0)), d = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const uu = run ? u : u;   // velocidade constante
  const p = [lerp(a[0], b[0], uu), lerp(a[1], b[1], uu)];
  const moving = lt > t0 && lt < t1, ph = (uu * d) / (run ? 2.4 : 1.35);
  return { p, ph, moving, k: moving ? Math.min(1, (lt - t0) * 4, (t1 - lt) * 4) : 0 };
}
// direcao na tela entre dois pontos do mundo (1 direita, -1 esquerda)
function sdir(n, a, b) { return proj(n, b[0], b[1])[0] >= proj(n, a[0], a[1])[0] ? 1 : -1 }
// redesenha o cenario recortado num poligono do mundo (oclusao: cama, carro, mesa...)
function occlude(n, pts, a = 1, f) {
  X.save(); X.beginPath(); pts.forEach((q, i) => { const p = proj(n, q[0], q[1], q[2] || 0); i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1]) }); X.closePath(); X.clip();
  plateImg(n, 'A', a, f); X.restore();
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
function F(T) {
  const S = shotAt(T), lt = T - S.t0, d = S.t1 - S.t0, u = lt / d; CUR = S.p;
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (S.p) {
    let cam = typeof S.cam == 'function' ? S.cam(lt, u) : S.cam ? (Array.isArray(S.cam[0]) ? key(lt, S.cam) : S.cam) : [1200, 675, 1];
    cam = { x: cam[0], y: cam[1], z: Math.max(1.04, cam[2]), r: cam[3] || 0 };
    const hw = 1200 / cam.z, hh = 675 / cam.z; cam.x = clamp(cam.x, hw + 12, 2400 - hw - 12); cam.y = clamp(cam.y, hh + 8, 1350 - hh - 8);
    const amp = S.shake ? S.shake(lt, T) : 0, hand = S.handheld ?? .6;
    const sh = [noise1(T * 1.7, 3) * 7 * hand + noise1(T * 25, 5) * amp * 18, noise1(T * 1.3, 4) * 5 * hand + noise1(T * 25, 6) * amp * 14];
    setCam(cam, sh);
    plateImg(S.p, 'A', 1, S.pf ? S.pf(lt) : undefined);
    if (S.under) S.under(lt, T, u);
    const L = LIT[S.lit || litFor(S.p)];
    const acts = S.actors ? S.actors(lt, T, u).filter(Boolean) : [];
    acts.forEach(a => { a._w = a.sc ? (a.sc[1] - 5000) * -1 : proj(S.p, a.at[0], a.at[1])[2] }); acts.sort((a, b) => b._w - a._w);
    const drawA = a => { if (a.clip) { X.save(); X.beginPath(); a.clip(); X.clip() } drawA0(a); if (a.clip) X.restore() };
    const drawA0 = a => { if (a.draw) { a.draw(); return } if (a.rot) { const p = a.sc || proj(S.p, a.at[0], a.at[1], a.z || 0); X.save(); X.translate(p[0], p[1] - (a.rotY || 0)); X.rotate(a.rot * D2R); X.translate(-p[0], -p[1] + (a.rotY || 0)); drawActor(S.p, a, T, a.lit || L); X.restore() } else drawActor(S.p, a, T, a.lit || L) };
    for (const a of acts) if (!a.front) drawA(a);
    if (S.occ) S.occ(lt, T, u);
    if (PL[S.p].B) plateImg(S.p, 'B');
    for (const a of acts) if (a.front) drawA(a);
    if (S.over) S.over(lt, T, u);
    X.setTransform(1, 0, 0, 1, 0, 0);
  }
  if (S.screen) S.screen(lt, T, u);
  // acabamento: vinheta, granulacao, transicoes
  X.setTransform(1, 0, 0, 1, 0, 0);
  vignette(S.vig ?? .5);
  if (S.fin) fill('#000', 1 - clamp(lt / S.fin));
  if (S.fout) fill('#000', clamp((lt - (d - S.fout)) / S.fout));
  if (S.flash) fill('#fff', 1 - clamp(lt / S.flash));
  grain(T, .045);
  if (!S.nocap) captions(T);
}
let TOTAL = 0;
async function init() {
  SHOTS = buildShots(); TOTAL = DUR;
  const need = [...new Set(SHOTS.map(s => s.p).concat(SHOTS.flatMap(s => s.extra || [])).filter(Boolean))];
  await loadPlates(need); await document.fonts.ready;
  for (const f of ['900 40px Montserrat', '400 40px Anton', '600 40px Caveat', '700 40px Inter']) await document.fonts.load(f);
  window.READY = true;
}
init();
