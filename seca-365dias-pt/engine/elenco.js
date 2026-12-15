// ===================== 365 DIAS SEM CHUVA: atalhos do elenco, da camera e das cartelas =====================
// Entra depois do seca.js e antes dos arquivos dos dias (abertura, parte1..parte5).
//
// P(ch, at, T, o): ator generico. o.p = pose (POSE.x()), o.ex = expressao, o.turn, o.dir (1 olha para a direita),
//   o.look = [x, y], o.hold / o.holdB = objeto na mao da frente / de tras, o.q = campos extras da pose, o.A = opcoes do A().
function P(ch, at, T, o = {}) {
  const q = { ex: o.ex || 'neutral', turn: o.turn ?? .25 };
  if (o.look) q.look = o.look; if (o.hold) q.hold = o.hold; if (o.holdB) q.holdB = o.holdB;
  return A(ch, at, pose(o.p || POSE.idle(), q, o.q || {}), { T, dir: o.dir ?? 1, ...(o.A || {}) });
}
const GB = (at, T, o) => P('gabriel', at, T, o), LC = (at, T, o) => P('lucia', at, T, o), ZE = (at, T, o) => P('ze', at, T, o), AT = (at, T, o) => P('antonio', at, T, o);
// camera de um enquadramento a outro: k = [x, y, z (altura no mundo), zoom, dx, dy] (dx/dy em pixels do cenario)
function CAM(n, k0, k1 = k0, e = eio) { return dolly(() => camOn(n, ...k0), () => camOn(n, ...k1), e) }
const MID = (a, b, k = .5) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
// sentado numa cadeira ou banco de ~45 cm (a pose de sentar do motor deixa o quadril a ~32 cm)
const SIT = (o = {}) => ({ ...CHAIR_SIT, air: 22, ...o });
// Seu Ze se abanando com o papelao (a mao balanca e o papelao gira no proprio desenho)
const abana = (lt, k = 1) => ({ f: TG(54 + 6 * Math.sin(lt * 13) * k, -112 + 8 * Math.sin(lt * 13 + 1) * k, -1), hold: 'papelao' });
// risada (sem som de risada: os ombros sacodem, olhos fechados, boca aberta)
function riso(lt, k = 1) {
  return { ex: 'laugh', squash: .28 * Math.sin(lt * 21) * k, tilt: (-5 + 3 * Math.sin(lt * 9)) * k, headY: 3.5 * Math.sin(lt * 21) * k, mouth: (.45 + .35 * Math.abs(Math.sin(lt * 15))) * k, lean: -4 * k };
}
const gapD = id => GAPS.find(g => g[2] == id)[1];
// cartela do dia: plano de fundo (o lugar do dia, com camera lenta) + folhinha por cima
function dayShot(num, base, o = {}) {
  const id = 'g_d' + num, d = gapD(id);
  GSH[id] = [[0, { ...base, nocap: 1, post: (lt, T, u) => { if (base.post) base.post(lt, T, u); dayCard(lt, o.d ?? d, num) } }], ...(o.more || [])];
}
// sol forte, calor e poeira por cima dos exteriores, pela fase da seca (1 = comeco, 2 = seca braba, 3 = cidade vazia)
const CALOR = (a = .45) => (lt, T) => heatFX(CLK, a);
const POEIRA = (a = .6, w = 1) => (lt, T) => { dustFX(CLK, a, w); heatFX(CLK, .3) };
// figurantes parados: [ch, x, y, dir, expressao, objeto na mao, pose]
function EXTRAS(n, T, list) {
  return list.map(([ch, x, y, dir, ex, hold, p], i) => A(ch, [x, y], pose(p ? p(CLK + i) : POSE.idle(), { ex: ex || 'neutral', turn: .3 }, hold ? { hold } : {}), { T, dir, autoTalk: 0, seed: 11 + i * 7 }));
}
// figurantes andando entre dois pontos, ida e volta (relogio do episodio: tambem andam nas pausas): [ch, x0, y0, x1, y1, velocidade (m/s), fase, objeto]
function WALKERS(n, T, list) {
  return list.map(([ch, x0, y0, x1, y1, sp, ph, hold], i) => {
    const L = Math.hypot(x1 - x0, y1 - y0), u = ((CLK * sp / L + ph) % 2 + 2) % 2, k = u < 1 ? u : 2 - u, x = lerp(x0, x1, k), y = lerp(y0, y1, k);
    const fw = u < 1, a = fw ? [x0, y0] : [x1, y1], b = fw ? [x1, y1] : [x0, y0];
    return A(ch, [x, y], pose(walkPose(CLK * sp / .98 + i * .37, 1), { ex: 'neutral' }, hold ? { hold } : {}), { T, dir: sdir(n, a, b), autoTalk: 0, seed: 23 + i * 5 });
  });
}
// olhar para cima (ceu): cabeca levantada
const UP = (k = 1) => ({ look: [.2 * k, -.9 * k], headY: -4 * k, tilt: -8 * k });
