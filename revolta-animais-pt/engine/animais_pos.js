// ===================== A REVOLTA DOS ANIMAIS: ganchos no motor (depois do main.js e do pos.js, antes do polish.js) =====================
// ---------------- camera: congelamento (abertura) ----------------
// S.frz = instante do relogio do episodio em que tudo para (respiracao, piscadas, camera na mao); a camera do plano continua
const _dsFrz = drawShot;
drawShot = function (S, lt, T, d) {
  if (S && S.frz != null) { const sv = CLK; CLK = S.frz; _dsFrz(S, lt, T, d); CLK = sv; return }
  return _dsFrz(S, lt, T, d);
};

// ---------------- olhares para os animais ----------------
// os humanos que ouvem olham para o animal que esta falando (o gazeActs do motor so conhece os humanos);
// os animais que ouvem viram o olhar para quem fala (humano ou animal)
const _gzAni = gazeActs;
gazeActs = function (S, acts, T) {
  _gzAni(S, acts, T);
  if (INGAP || S.gaze === 0 || T == null) return;
  const sp = spkAt(T); if (!sp || sp == 'narr') return;
  const pos = a => a.sc || proj(S.p, a.at[0], a.at[1], a.z || 0);
  const who = acts.find(a => (a.key && a.key == sp) || (a.ch && a.ch == sp)); if (!who || !who.at && !who.sc) return;
  const P0 = pos(who), w = spkW(sp, T);
  for (const a of acts) {
    if (a === who || !(a.at || a.sc)) continue;
    const p = pos(a), dx = P0[0] - p[0]; if (Math.abs(dx) < 30) continue;
    if (a.ch && a.pose && who.ani && !a.rot && CHARS[a.ch]) {   // humano olhando para o animal
      const q = a.pose; if (q.back > .5) continue; const loc = Math.sign(dx) * (a.dir || 1), dy = clamp((P0[1] - p[1]) / 400, -.6, .6);
      q.turn = lerp(q.turn ?? .25, loc * .55, .45 * w); q.look = [lerp(q.look?.[0] || 0, loc * .95, .85 * w), lerp(q.look?.[1] || 0, dy, .5 * w)];
    }
  }
};
