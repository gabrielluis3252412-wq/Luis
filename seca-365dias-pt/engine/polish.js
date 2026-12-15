// ===================== polimento do episodio (v2): zoom nas piadas, tremor, flash e gestos =====================
// Carregado depois do pos.js. So vale no episodio: no Short (SHORT = true) e na abertura fria (drawRef) nada muda.
// O zoom so acontece dentro do plano da fala (o mesmo objeto de SHOTS): nunca atravessa um corte nem entra nas pausas.
//
// PUNCH: [T da palavra (relogio da narracao), quem (personagem; null = centro da tela), zoom, opcoes]
//   push: s  -> empurrao lento (eio) de s segundos a partir de T, em vez do zoom rapido
//   sh        -> tremor que decai (0..1)      fl -> flash branco (0..1)      ln -> linhas de velocidade (0..1)
//   hold: s   -> tempo maximo segurando o zoom (o padrao vai ate o fim da fala + .2 s)
const PUNCH = [
  // preenchido em seca_punch.js (depois de conferir as falas)
]; CLK = sv;
  const a = A.find(a => a.ch == p.who && (a.alpha ?? 1) > .3 && (a.at || a.sc)); if (!a) return null;
  let px, py, s; if (a.sc) { px = a.sc[0]; py = a.sc[1]; s = a.s || 1 } else { [px, py] = proj(S.p, a.at[0], a.at[1], a.z || 0); s = pxm(S.p, a.at[0], a.at[1]) * 1.75 / 285 }
  return p.f = [px, py - 227 * s * (a.k || 1)];
}
function punchFor(S, T) { for (const p of PUNCH) { puInit(p); if (p.S === S && T >= p.t0 && T <= p.t1) return p } return null }

let PCUR = null;   // zoom ativo neste quadro: { p, S, e, t, hx, hy }
const _camPol = CAMMOD;
CAMMOD = (cam, S) => {
  if (_camPol) cam = _camPol(cam, S);
  const c = PCUR; if (!c || c.S !== S || c.e <= 0) return cam;
  const p = c.p, f = puFocus(p) || [cam.x, cam.y], m = 1 + (p.z - 1) * c.e, z = cam.z * m, k = (W / 2400) * z;
  let x = f[0] + (cam.x - f[0]) / m, y = f[1] + (cam.y - f[1]) / m;   // zoom em volta da cabeca (ela fica parada na tela)
  if (p.who) { const b = .35 * clamp(c.e); x = lerp(x, f[0], b); y = lerp(y, f[1] + .08 * H / k, b) }   // e puxa um pouco para o centro
  if (p.sh && c.t > 0) { const a = p.sh * Math.exp(-c.t / .28); x += noise1(CLK * 24, 21) * a * 26 / k; y += noise1(CLK * 24, 22) * a * 20 / k }
  const hw = 1200 / z, hh = 675 / z; x = clamp(x, hw + 12, 2400 - hw - 12); y = clamp(y, hh + 8, 1350 - hh - 8);
  c.hx = (f[0] - x) * k + W / 2; c.hy = (f[1] - y) * k + H / 2;
  return { ...cam, x, y, z };
};
function punchFX(c) {   // depois do quadro e antes da legenda: linhas de velocidade e flash na chegada do zoom
  const p = c.p, t = c.t; X.setTransform(1, 0, 0, 1, 0, 0);
  if (p.ln && t >= 0 && t < .35) speedLines(CLK, p.ln * (1 - t / .35), c.hx ?? W / 2, c.hy ?? H / 2);
  if (p.fl && t >= 0 && t < .1) fill('#fff', p.fl * (1 - t / .1));
}
const _dsPol = drawShot;
drawShot = function (S, lt, T, d) {
  PCUR = null;
  if (SHORT || INGAP || !S || !S.p || S.split || T == null) return _dsPol(S, lt, T, d);
  const p = punchFor(S, T); if (!p) return _dsPol(S, lt, T, d);
  const t = T - p.T, fx = (p.ln && t >= 0 && t < .35) || (p.fl && t >= 0 && t < .1);
  const c = { p, e: puEnv(p, T), t }, S2 = fx ? { ...S, post: (a, b, u) => { if (S.post) S.post(a, b, u); punchFX(c) } } : S;
  c.S = S2; PCUR = c; _dsPol(S2, lt, T, d); PCUR = null;
};

// ---------------- gestos do episodio: [de, ate (T), personagem, pose parcial (funcao de T)] ----------------
// Os do Gustavo sao os mesmos do Short (ja conferidos la); o Short usa os dele (SH_GEST), entao aqui so vale fora do Short.
const EP_GEST = [
];
const _gzPol = gazeActs;
gazeActs = function (S, acts, T) {
  _gzPol(S, acts, T); if (SHORT || T == null || INGAP) return;
  for (const [t0, t1, ch, fn] of EP_GEST) { const w = clamp((T - t0) / .14) * clamp((t1 - T) / .16); if (w <= 0) continue;
    for (const a of acts) if (a && a.ch == ch && a.pose) a.pose = mixPose(a.pose, { ...a.pose, ...fn(T), _ch: ch }, eio(w)) }
};
