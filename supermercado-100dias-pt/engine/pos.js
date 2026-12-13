// ===================== depois do main.js: tela dividida (telefonema) =====================
// S.split = [plano da esquerda, plano da direita]; S.splitK(lt) = fracao da tela da esquerda
let OFFX = 0;
const _setCam0 = setCam;
setCam = function (cam, shake = [0, 0]) { _setCam0(cam, [shake[0] + OFFX, shake[1]]) };
// o cantinho de dormir ganhou uma camera mais perto (de frente para os colchoes): os zooms dos planos dele valem 68%
const ZK_PLATE = { mkb_corner: .68, mkv_corner: .68 };
const camZK = (cam, S) => { const k = ZK_PLATE[S.p]; if (!k) return cam; const z = Math.max(1.04, cam.z * k), hw = 1200 / z, hh = 675 / z; return { ...cam, z, x: clamp(cam.x, hw + 12, 2400 - hw - 12), y: clamp(cam.y, hh + 8, 1350 - hh - 8) } };
CAMMOD = camZK;
const _drawShot0 = drawShot;
drawShot = function (S, lt, T, d) {
  if (!S.split) return _drawShot0(S, lt, T, d);
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  const k = S.splitK ? S.splitK(lt) : .5, xs = W * k, SP = typeof S.split == 'function' ? S.split(lt, T) : S.split;
  [[SP[0], 0, xs], [SP[1], xs, W - xs]].forEach(([sub, x0, w], i) => {
    if (!sub || w < 4) return;
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.beginPath(); X.rect(x0, 0, w, H); X.clip();
    OFFX = x0 + w / 2 - W / 2; _drawShot0({ ...sub, t0: S.t0, nocap: 1, vig: .1, fin: 0, fout: 0 }, lt, T, d); OFFX = 0; X.restore();
  });
  // divisoria: faixa branca inclinada com contorno preto
  X.setTransform(1, 0, 0, 1, 0, 0);
  if (k > .02 && k < .98) { X.fillStyle = '#fff'; X.beginPath(); X.moveTo(xs - 10, -10); X.lineTo(xs + 22, -10); X.lineTo(xs + 10, H + 10); X.lineTo(xs - 22, H + 10); X.closePath(); X.fill(); outl(6); X.stroke() }
  if (S.fin) fill('#000', 1 - clamp(lt / S.fin)); if (S.fout) fill('#000', clamp((lt - (d - S.fout)) / S.fout));
  if (S.post) S.post(lt, T, lt / d);
  if (!S.nocap) captions(T);
};


// ---- abertura fria com planos das pausas: gref = [id da pausa, instante dentro dela] (o mesmo plano, mais fechado)
const _drawRef0 = drawRef;
drawRef = function (o, lt, d) {
  if (!o.gref) return _drawRef0(o, lt, d);
  const [id, off] = o.gref, L = GSH[id]; if (!L) { X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#300'; X.fillRect(0, 0, W, H); return }
  const g = GS.find(x => x.id == id) || { at: 0, d: 99, id, s: 0 };
  const tl = off + lt * (o.rate ?? 1); let i = 0; while (i < L.length - 1 && tl >= L[i + 1][0]) i++;
  const B = L[i][1], t1 = i < L.length - 1 ? L[i + 1][0] : g.d, c0 = B.cam, k = o.zoom ?? 1;
  const S = { ...B, nocap: 1, fin: o.fin, fout: o.fout, flash: o.flash, vig: o.vig ?? .5, handheld: o.handheld ?? Math.max(.8, B.handheld ?? .6), post: o.nopost ? null : B.post };
  if (B.split) return drawShot(S, tl - L[i][0], g.at, t1 - L[i][0]);
  S.cam = (l, u) => { let c = typeof c0 == 'function' ? c0(l, u) : c0 ? (Array.isArray(c0[0]) ? key(l, c0) : c0) : [1200, 675, 1]; c = c.slice();
    c[2] *= k * (1 + (o.push || 0) * eio(clamp(lt / d))); c[0] += (o.dx || 0); c[1] += o.dy || 0; return c };
  const sv = INGAP; INGAP = g; drawShot(S, tl - L[i][0], g.at, t1 - L[i][0]); INGAP = sv;
};
