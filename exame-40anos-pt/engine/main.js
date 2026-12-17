// ===================== COLA: plano atual, camera, atores, oclusao, transicoes =====================
let CUR = null;   // plano em desenho
var SHORT = false;   // modo Short vertical (engine/short.js): sem legendas/fades do episodio, legendas proprias
var CAMMOD = null;   // trailer (engine/trailer.js): muda a camera do plano (zoom e centro), depois dos limites do cenario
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
// quem esta falando agora (audio/vozes.json): a boca do personagem mexe sozinha com a voz dele
function spkAt(T) { for (const s of VOZ) if (T >= s[0] && T < s[1]) return s[2]; return null }
function A(ch, at, p, o = {}) {
  if (typeof SHADOW_DEF != 'undefined') o = { ...SHADOW_DEF, ...o };   // sombra padrao do episodio (toon: curta e clara)
  const T = o.T, sd = o.seed ?? ch.length * 7;
  if (!o.talk && o.autoTalk !== 0 && !INGAP && T != null && spkAt(T) == ch) o = { ...o, talk: [T - .5, T + .5] };
  const q = { ...p, _ch: ch };
  if (o.talk && !INGAP && T >= o.talk[0] && T <= o.talk[1]) q.mouth = Math.max(q.mouth || 0, lip(T, o.lipk || 1));
  if (ch == 'ethan' && !o.raw) { if (T >= MASK_T) q.mask = Math.max(q.mask || 0, 1); if (T >= PACK_T) q.pack = Math.max(q.pack || 0, 1); if (T >= NECK_T && !(q.mask > .5)) q.maskNeck = 1 }
  if (ch == 'daniel' && !o.raw) q.pack = Math.max(q.pack || 0, 1);
  if (!o.noBlink && !CHARS[ch].zombie && !CHARS[ch].noBlink) q.blink = Math.max(q.blink || 0, blinkAt(CLK, sd));
  q.bob = (q.bob || 0) + Math.sin(CLK * (o.br || 1.6) * 2) * 1.6;
  life(q, CLK, sd, { ...o, T });
  startle(q, ch, o);
  react(q, ch, o);
  return { ch, at, pose: q, front: o.front, lit: o.lit ? LIT[o.lit] : undefined, dir: o.dir ?? 1, k: o.k, z: o.z, seed: sd, blur: o.blur, alpha: o.alpha, glow: o.glow, fog: o.fog, sc: o.sc, s: o.s, cast: o.cast, gz: o.gz, rimK: o.rimK, rot: o.rot, rotY: o.rotY, clip: o.clip, shA: o.shA, shLen: o.shLen, contact: o.contact, noSh: o.noSh, tk: o.talk && T >= o.talk[0] && T <= o.talk[1] ? 1 : 0 };
}
// ---- vida automatica: respiracao, peso, cabeca, olhar, gestos de fala, nervosismo ----
const NERV = { scared: 1, shock: .8, worried: .55, panic: 1, pain: .7, sad: .3 };
function life(q, T, sd, o) {
  const C = CHARS[q._ch] || {}, k = (o.idle ?? 1) * (1 - clamp(q._walk || 0)), Z = C.zombie;
  if (k <= 0 || C.creature) { return }
  const crouched = q.sit || (Array.isArray(q.lb) && Math.abs(q.lb[1]) > 30) || (Array.isArray(q.lf) && Math.abs(q.lf[1]) > 30);
  const nv = (NERV[q.ex] || 0) * k;
  // troca de peso (lenta) + respiracao
  const w = noise1(T * .22 + sd, sd) * k;
  q.lean = (q.lean || 0) + w * 3 + Math.sin(T * 1.7 + sd) * .6 * k;
  if (!crouched && Array.isArray(q.lb) && Array.isArray(q.lf)) { q.lb = [q.lb[0] + w * 7, q.lb[1]]; q.lf = [q.lf[0] + w * 7, q.lf[1]] }
  q.headX = (q.headX || 0) + w * 1.5;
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
  if (!Z && !C.gas && !crouched && o.T != null && !INGAP) talkGest(q, o.T, sd, o, k);   // tambem no Short (3a versao): sem isso os bonecos ficavam parados
  if (!Z && !C.gas && !crouched && !o.noGest) gesture(q, T, sd, o, k);
}
// ---- gestos espontaneos: quem esta parado de bracos soltos de vez em quando faz um gesto do seu estado de espirito
// (pensa com a mao no queixo, coca a cabeca, se abraca de medo, poe a mao na cintura, segura as alcas da mochila, olha em
// volta). Entra e sai devagar; nunca durante a fala do personagem nem quando a pose do plano ja usa os bracos.
const GEST = {
  chin: { over: 'f', b: T(12, -44, -1), f: T(10, -94, 1), tilt: -5, look: [.4, -.5] },
  scratch: { over: 'f', f: T(48, -156), tilt: -7, look: [.3, -.4] },
  hips: { b: T(-34, -22, -1), f: T(34, -22, 1), lean: -2 },
  hug: { b: T(14, -52, -1), f: T(-18, -58, 1), squash: -.3, tilt: 4 },
  wipe: { over: 'f', f: T(18, -130, 1), tilt: 8, look: [0, .6] },
  fist: { f: T(14, -46, 1), b: T(-20, -10) },
  straps: { b: T(-12, -66, -1), f: T(12, -66, 1) },
  around: { look: 1 },
};
const MOOD_G = { neutral: ['chin', 'hips', 'scratch', 'around'], worried: ['hug', 'chin', 'around', 'scratch'], scared: ['hug', 'around', 'hug'],
  shock: ['around', 'hug'], panic: ['around'], confused: ['scratch', 'chin'], sad: ['hug', 'wipe'], sorrow: ['hug', 'wipe'], cry: ['wipe', 'hug'],
  determined: ['fist', 'hips'], angry: ['fist', 'hips'], relief: ['hips', 'chin'], happy: ['hips'], smile: ['hips'], whisper: ['around'], pain: ['hug'] };
const IDLE_B = [-12, -6], IDLE_F = [12, 6];
function gesture(q, T, sd, o, k) {
  if (q.hold || q.holdB || q.over || q.sit || o.noGest || o.rot || (q.inf || 0) > .4 || q.back) return;
  if (!Array.isArray(q.b) || !Array.isArray(q.f) || Math.abs(q.b[0] - IDLE_B[0]) > 16 || Math.abs(q.f[0] - IDLE_F[0]) > 16 || Math.abs(q.b[1] - IDLE_B[1]) > 18 || Math.abs(q.f[1] - IDLE_F[1]) > 18) return;
  const L = 5.2 + hsh(sd * 1.3) * 1.6, ph = T / L + hsh(sd * 7.1) * 3, slot = Math.floor(ph), v = (ph - slot) * L;
  if (hsh(slot * 3.7 + sd * 11.3) < .42) return;   // nem todo intervalo tem gesto
  const dur = 1.5 + hsh(slot + sd) * 1.3, t0 = .5 + hsh(slot * 2.3 + sd) * (L - dur - 1.2);
  let g = clamp(Math.min((v - t0) / .55, (t0 + dur - v) / .55)); if (g <= 0) return;
  g = eio(g) * k;
  if (o.talk && o.T != null) { const dd = o.T < o.talk[0] ? o.talk[0] - o.T : o.T > o.talk[1] ? o.T - o.talk[1] : 0; g *= clamp((dd - .15) / .6) }   // longe da propria fala
  if (g <= .01) return;
  const opts = (MOOD_G[q.ex] || MOOD_G.neutral).concat(q.pack > .5 ? ['straps', 'straps'] : []);
  const G = GEST[opts[Math.floor(hsh(slot * 5.9 + sd * 2.1) * opts.length)]];
  if (G.look === 1) {   // olha em volta: cabeca para um lado, depois para o outro
    const dir = hsh(slot + sd * 3) < .5 ? -1 : 1, u = clamp((v - t0) / dur), sgn = u < .5 ? dir : -dir;
    q.turn = (q.turn ?? .25) + sgn * .45 * g; q.look = [(q.look?.[0] || 0) + sgn * .9 * g, q.look?.[1] || 0]; q.tilt = (q.tilt || 0) + sgn * 3 * g; return;
  }
  const ch = q._ch || 'ethan';
  for (const [f, sdd] of [['b', -1], ['f', 1]]) if (G[f]) {
    const a = armAng(ch, q, sdd), b = armAng(ch, { ...q, [f]: G[f] }, sdd);
    q[f] = [lerp(a[0], angWrap(b[0], a[0]), g), lerp(a[1], angWrap(b[1], a[1]), g)];
  }
  if (G.over && g > .5) q.over = G.over;
  for (const f of ['tilt', 'lean', 'squash']) if (G[f]) q[f] = (q[f] || 0) + G[f] * g;
  if (G.look) q.look = [lerp(q.look?.[0] || 0, G.look[0], g * .7), lerp(q.look?.[1] || 0, G.look[1], g * .7)];
}
// ---- sustos: barulhos fortes da trilha de efeitos fazem quem esta em cena se encolher, arregalar os olhos e tremer ----
// [instante da narracao, forca]; nas pausas: [id, instante dentro da pausa, forca]
// episodio 3: a cabeca da criatura virando de repente, a energia caindo, o alarme
// STARTLE, STARTLE_G (sustos), HK e REACT (reacao aos sons) ficam no arquivo do episodio (engine/ep.js)
let _stl = null;
function startleK() {
  if (!_stl) _stl = STARTLE.map(([t, k]) => [tinv(t), k]).concat(STARTLE_G.map(([id, t, k]) => { const g = GS.find(x => x.id == id); return g ? [g.s + t, k] : [-99, 0] }));
  let s = 0; for (const [t, k] of _stl) { const dt = CLK - t; if (dt > 0 && dt < 2.5) s = Math.max(s, k * (dt < .07 ? dt / .07 : Math.exp(-(dt - .07) / .5))) }
  return s;
}
function startle(q, ch, o) {
  const C = CHARS[ch] || {}; if (C.zombie || C.gas || C.creature || o.noStartle || o.rot) return;
  let e = startleK(); if (e < .01) return;
  e *= (NERV[q.ex] || 0) > .7 ? .6 : 1; e *= 1 - .7 * clamp(q._walk || 0);
  const crouched = q.sit || (Array.isArray(q.lb) && Math.abs(q.lb[1]) > 30);
  q.shake = Math.max(q.shake || 0, .4 * e); q.lean = (q.lean || 0) - 6 * e; q.tilt = (q.tilt || 0) - 4 * e;
  if (!crouched) { q.squash = (q.squash || 0) + .5 * e; q.air = (q.air || 0) + 3 * e }
  if (e > .3 && !['scared', 'shock', 'panic', 'pain', 'cry', 'zombie', 'empty'].includes(q.ex)) q.ex = 'shock';
  if (!q.hold && !q.holdB && !q.over) for (const [f, sdd, tg] of [['b', -1, T(-40, -46)], ['f', 1, T(40, -46)]]) {   // ombros e maos sobem
    const a = armAng(ch, q, sdd), b = armAng(ch, { ...q, [f]: tg }, sdd), m = .5 * e;
    if (Array.isArray(a) && Array.isArray(b)) q[f] = [lerp(a[0], angWrap(b[0], a[0]), m), lerp(a[1], angWrap(b[1], a[1]), m)];
  }
}
// ===================== vida 2: maos na fala, olhares entre os personagens, reacao aos sons =====================
// Nada aleatorio: cada movimento vem da voz (quem fala, palavras fortes, fim de frase) ou de um som da trilha.
// ---- gestos de fala: quem fala com os bracos livres acompanha a frase com as maos. Um gesto por bloco de fala, escolhido
// pelo sentido da frase (familia: mao no peito; pergunta: palmas abertas; urgencia: chama com a mao; aviso: mao baixa) e,
// nos outros blocos, alternando entre poucos gestos (alguns blocos ficam sem gesto). A mao sobe um pouco antes de cada
// palavra longa e desce nela (a batida da fala). Entra e sai devagar; nervoso, o gesto e menor.
const TGS = {   // [x, y, bend] alvo da mao em repouso do gesto e na subida da batida (b = braco de tras, f = da frente)
  open: { f: [50, -46, -1], fu: [56, -60, -1] },
  both: { b: [36, -38, -1], bu: [40, -50, -1], f: [50, -44, -1], fu: [56, -58, -1] },
  chest: { f: [8, -60, 1], fu: [10, -66, 1] },
  low: { f: [46, -26, -1], fu: [50, -34, -1] },
  call: { f: [58, -56, -1], fu: [40, -70, -1] },
  ask: { b: [32, -32, -1], bu: [36, -42, -1], f: [48, -38, -1], fu: [54, -50, -1] },
};
const TG_RX = [[/fam[ií]lia|esposa|filhos|minha|meu irm|preciso|eu vou|vamos encontrar/i, 'chest'], [/\?/, 'ask'],
  [/agora|sair daqui|n[ãa]o podemos|venha ver|cuidado/i, 'call'], [/ningu[ée]m sabe|dizem que|n[ãa]o sei/i, 'low']];
const TG_ROT = ['open', 'both', null, 'low', 'open', null, 'both'];
const TG_TYPE = BLOCKS.map((b, i) => { for (const [rx, g] of TG_RX) if (rx.test(b[2])) return g; return TG_ROT[Math.floor(hsh(i * 3.1 + 7) * TG_ROT.length)] });
const STRESS = WORDS.filter(w => w[0].replace(/[^a-zA-ZÀ-ú]/g, '').length >= 5).map(w => w[1]);
function blockAt(T) { let lo = 0, hi = BLOCKS.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (BLOCKS[m][0] <= T) lo = m; else hi = m - 1 } return lo }
function speechIn(ch, a, b) {   // trecho [s0, s1] em que 'ch' fala dentro de [a, b]
  let s0 = 1e9, s1 = -1e9; for (const s of VOZ) if (s[2] == ch && s[1] > a && s[0] < b) { s0 = Math.min(s0, Math.max(a, s[0])); s1 = Math.max(s1, Math.min(b, s[1])) }
  return s1 > s0 ? [s0, s1] : null;
}
function beatAt(T) {   // 0..1: a mao sobe antes da palavra forte e cai nela
  let lo = 0, hi = STRESS.length - 1, v = 0; while (lo < hi) { const m = (lo + hi) >> 1; if (STRESS[m] < T - .5) lo = m + 1; else hi = m }
  for (let i = lo; i < STRESS.length && STRESS[i] < T + .4; i++) { const x = (T - (STRESS[i] - .34)) / .44; if (x > 0 && x < 1) v = Math.max(v, Math.sin(Math.PI * x)) }
  return v;
}
function talkGest(q, T, sd, o, k) {
  if (q.holdB || q.over || q.sit || o.noGest || o.rot || q.back || (q.inf || 0) > .4) return;
  const ch = q._ch, i = blockAt(T), B = BLOCKS[i];
  let e = 0, g = null;
  for (const j of [i - 1, i, i + 1]) {   // o bloco atual e os vizinhos (o gesto comeca um pouco antes e termina um pouco depois)
    if (j < 0 || j >= BLOCKS.length || !TG_TYPE[j]) continue;
    const s = speechIn(ch, BLOCKS[j][0], BLOCKS[j][1]); if (!s || s[1] - s[0] < .6) continue;
    const same = (jj, dd) => jj >= 0 && jj < BLOCKS.length && TG_TYPE[jj] == TG_TYPE[j] && speechIn(ch, BLOCKS[jj][0], BLOCKS[jj][1]) && Math.abs((dd < 0 ? BLOCKS[jj][1] : BLOCKS[jj][0]) - (dd < 0 ? s[0] : s[1])) < .35;
    const a = same(j - 1, -1) ? 1 : (T - s[0] + .25) / .5, b = same(j + 1, 1) ? 1 : (s[1] - T + .1) / .55, v = eio(clamp(Math.min(a, b)));
    if (v > e) { e = v; g = TG_TYPE[j] }
  }
  if (e <= .01 || !g) return;
  const G = TGS[g], nerv = (NERV[q.ex] || 0) > .7 ? .55 : 1, bt = beatAt(T) * (g == 'chest' ? .5 : 1);
  e *= k * nerv;
  const idle = (a, ref) => Array.isArray(a) && Math.abs(a[0] - ref[0]) < 18 && Math.abs(a[1] - ref[1]) < 20;
  for (const [f, sdd, A0, Au] of [['f', 1, G.f, G.fu], ['b', -1, G.b, G.bu]]) {
    if (!A0 || (f == 'f' && q.hold) || !idle(q[f], f == 'f' ? IDLE_F : IDLE_B)) continue;
    const tg = { to: [lerp(A0[0], Au[0], bt), lerp(A0[1], Au[1], bt)], bend: A0[2] };
    const a = armAng(ch, q, sdd), b = armAng(ch, { ...q, [f]: tg }, sdd);
    q[f] = [lerp(a[0], angWrap(b[0], a[0]), e), lerp(a[1], angWrap(b[1], a[1]), e)];
  }
  q.lean = (q.lean || 0) + (g == 'call' ? 3 : 1.5) * e * bt;   // o corpo acompanha a batida
  if (g == 'chest') q.tilt = (q.tilt || 0) - 3 * e;
  q._tg = e;
}
// ---- reacao aos sons: [instante do episodio (tau), lado da tela de onde vem o som (-1 esquerda, 1 direita), altura do
// olhar (-1 para cima), forca, segura (s)]. Quem esta em cena vira os olhos e a cabeca para o som (rapido), segura e volta
// devagar; o rosto fica preocupado. Os instantes vem da trilha de efeitos (audio.py usa os mesmos).
const REACT_T = [];   // preenchido abaixo, depois que os tempos dos ganchos existem
function renv(dt, hold) { return dt < 0 || dt > hold + 1.4 ? 0 : dt < .2 ? backOut(dt / .2) : dt < hold ? 1 : 1 - eio((dt - hold) / 1.4) }
function reactK(t) {
  if (!REACT_T.length) for (const [T0, sd, up, k, h] of REACT) REACT_T.push([tinv(T0), sd, up, k, h]);
  let best = null; for (const r of REACT_T) { const v = renv(t - r[0], r[4]) * r[3]; if (v > .001 && (!best || v > best[0])) best = [v, r] }
  return best;
}
function react(q, ch, o) {
  const C = CHARS[ch] || {}; if (C.zombie || C.gas || C.creature || o.noReact || o.rot || INGAP && !o.reactGap) return;
  const r = reactK(CLK); if (!r || r[0] < .01) return;
  const [v, [, side, up]] = r, d = o.dir ?? 1, loc = side * d;
  if (q.back) { q.turn = (q.turn || 0) + loc * .35 * v; q.tilt = (q.tilt || 0) + loc * 4 * v; return }
  const wk = clamp(q._walk || 0);   // andando: o corpo segue, so a cabeca e os olhos procuram o som
  q.turn = lerp(q.turn ?? .25, loc * .7, .6 * v * (1 - .65 * wk));
  q.look = [lerp(q.look?.[0] || 0, loc * 1, .9 * v), lerp(q.look?.[1] || 0, up * .8, .8 * v)];
  q.headY = (q.headY || 0) - 2 * v; q.lean = (q.lean || 0) - 2.5 * v;
  if (v > .4 && ['neutral', 'tired', 'stern', 'smile', 'happy', 'determined', 'sad', 'suspicious'].includes(q.ex)) q.ex = 'worried';
}
// ---- olhares: quem ouve olha para quem fala (os olhos primeiro, a cabeca acompanha em parte) e acena de leve no fim das
// frases; quem fala olha de relance para quem ouve. So entre personagens no mesmo plano; S.gaze = 0 desliga num plano.
function segStart(ch, T) { let s0 = null; for (const s of VOZ) if (s[2] == ch && s[0] <= T + .2 && s[0] > (s0 ?? -1e9)) s0 = s[0]; return s0 }
function spkW(ch, T) {   // 0..1 suave: quanto 'ch' esta falando na janela [T-1.1, T+.2] (antecipa um pouco e demora a soltar)
  const a = T - 1.1, b = T + .2; let ov = 0; for (const s of VOZ) if (s[2] == ch && s[1] > a && s[0] < b) ov += Math.min(b, s[1]) - Math.max(a, s[0]);
  return eio(clamp(ov / (b - a) * 1.7));
}
const CALM = ['neutral', 'worried', 'sad', 'sorrow', 'tired', 'stern', 'suspicious', 'determined', 'confused', 'smile', 'relief'];
function gazeActs(S, acts, T) {
  if (INGAP || S.gaze === 0 || T == null) return;   // tambem no Short (3a versao)
  const H = acts.filter(a => a.ch && a.pose && a.at && CHARS[a.ch] && !CHARS[a.ch].zombie && !CHARS[a.ch].creature && !CHARS[a.ch].gas && !a.rot && (a.alpha ?? 1) > .3);
  if (H.length < 2) return;
  const P = H.map(a => a.sc || proj(S.p, a.at[0], a.at[1], a.z || 0)), W = H.map(a => spkW(a.ch, T)), g = S.gaze ?? 1;
  H.forEach((a, i) => {
    const q = a.pose; if (q.back > .5) return;
    let j = -1, w = 0;
    H.forEach((b, k) => { if (k != i && b.ch != a.ch && W[k] > w) { w = W[k]; j = k } });
    let wt = .85 * w * (1 - W[i]);
    if (j >= 0 && (NERV[q.ex] || 0) > .7) { const s0 = segStart(H[j].ch, T); wt *= s0 == null ? .3 : Math.max(.3, 1 - clamp((T - s0 - 1.3) / .8) * .7) }
    if (W[i] > .3) {   // quem fala: relance para quem esta mais perto na tela
      let dm = 1e9; H.forEach((b, k) => { if (k != i && b.ch != a.ch) { const d = Math.abs(P[k][0] - P[i][0]); if (d < dm) { dm = d; j = k } } });
      wt = .4 * W[i];
    }
    if (j < 0 || wt < .02) return;
    const dx = P[j][0] - P[i][0]; if (Math.abs(dx) < 30) return;
    const loc = Math.sign(dx) * (a.dir || 1), dy = clamp((P[j][1] - P[i][1]) / 400, -.6, .6);
    wt *= g;
    q.turn = lerp(q.turn ?? .25, loc * .55, .5 * wt);
    q.look = [lerp(q.look?.[0] || 0, loc * .95, wt), lerp(q.look?.[1] || 0, dy, .5 * wt)];
    // aceno de quem ouve no fim de cada frase de quem fala (conversa calma)
    if (W[i] < .2 && w > .5 && CALM.includes(q.ex)) {
      const bi = blockAt(T); for (const k of [bi - 1, bi]) { if (k < 0) continue; const be = BLOCKS[k][1], x = (T - be - .05) / .55;
        if (x > 0 && x < 1 && spkAt(be - .2) == H[j].ch && hsh(k * 1.7 + i) < .7) { const n = Math.sin(Math.PI * x); q.headY = (q.headY || 0) + 5 * n * g; q.look[1] += .25 * n } }
    }
  });
}
// ---- ganchos de suspense (PARTE 5): acontecimentos pequenos, coerentes com a historia, nos trechos mais calmos
// HK.truck: farois de um transporte passam pelas frestas da janela do abrigo enquanto a Clara fala das pessoas levadas
// HK.clang: um estrondo metalico no fundo do corredor do hospital, a lampada apaga por um instante; os tres olham para tras
// HK.scrape: no escuro, um arranhar no teto; a lanterna do Marcos sobe e todos olham (nao ha nada)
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
    // pontos ao longo das 12 arestas; os que ficam atras da camera (w <= 0) saem (caixa que atravessa o plano da camera)
    const C = [x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => [x, y, z]))), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], Q = [];
    for (const [i, j] of E) for (let k = 0; k <= 10; k++) { const p = proj(n, lerp(C[i][0], C[j][0], k / 10), lerp(C[i][1], C[j][1], k / 10), lerp(C[i][2], C[j][2], k / 10)); if (p[2] > .08) Q.push(p) }
    if (Q.length < 3) continue; const H = hull2(Q);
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
    if (S.freeze != null) CLK = m.g.s + S.freeze;   // congelamento (disco arranhado): tudo para no instante dado
    if (S.ref != null) return drawRef(S, m.lt - L[i][0], t1 - L[i][0]);
    return drawShot(S, m.lt - L[i][0], m.g.at, t1 - L[i][0]) }
  INGAP = null; const S = shotAt(m.T); if (S.ref != null) return drawRef(S, m.T - S.t0, S.t1 - S.t0); return drawShot(S, m.T - S.t0, m.T, S.t1 - S.t0);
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
// ---- fluidez: as poses de cada personagem sao a media ponderada (gaussiana) de 5 instantes em volta do quadro atual.
// Uma troca de pose de um quadro para o outro (T < x ? pose A : pose B) vira uma transicao suave de ~0,35 s, a pessoa
// comeca a se mexer um pouco antes (antecipacao) e termina devagar (assentamento). A caminhada em si nao e borrada:
// o peso da suavizacao cai com a fracao do tempo em que o personagem esta andando.
const SM_OFF = [-.2, -.1, .1, .2], SM_W = [.135, .607, .607, .135];
const SM_NUM = ['lean', 'squash', 'bob', 'tilt', 'headX', 'headY', 'tears', 'sweat', 'inf', 'shake', 'air', 'sit'];
const SM_D0 = P0();
function smoothActs(S, acts, lt, T, d) {
  if (S.smooth === 0 || !acts.some(a => a.ch && a.pose)) return;
  const lock = S.t0 != null && Math.abs(T - lt - S.t0) < 1e-4;   // T anda junto com lt (plano da narracao); nas pausas T fica parado
  const keys = L => { const n = {}; return L.map(a => a && a.ch && a.pose ? a.ch + '#' + (n[a.ch] = (n[a.ch] || 0) + 1) : null) };
  const k0 = keys(acts), samp = [];
  for (let i = 0; i < SM_OFF.length; i++) {
    const l2 = clamp(lt + SM_OFF[i], 0, Math.max(0, d - 1e-3)); if (Math.abs(l2 - lt) < 1e-4) continue;
    const L2 = S.actors(l2, lock ? T + (l2 - lt) : T, l2 / d).filter(Boolean), k2 = keys(L2), m = {};
    L2.forEach((a, j) => { if (k2[j]) m[k2[j]] = a }); samp.push([SM_W[i], m]);
  }
  acts.forEach((a, j) => {
    if (!k0[j]) return;
    const ws = [1], As = [a];
    for (const [w, m] of samp) { const b = m[k0[j]]; if (b && b.pose && !b.sc == !a.sc) { ws.push(w); As.push(b) } }
    if (As.length < 2) return;
    const W = ws.reduce((x, y) => x + y, 0), P = As.map(b => b.pose), q = a.pose;
    const avg = f => P.reduce((s, p, i) => s + ws[i] * f(p, i), 0) / W;
    const wk = clamp(avg(p => p._walk || 0) * 1.15);   // andando: quase nada de suavizacao (passada nitida)
    const mix = (cur, v) => lerp(v, cur, wk);
    for (const f of SM_NUM) q[f] = mix(q[f] ?? SM_D0[f], avg(p => p[f] ?? SM_D0[f]));
    // virar: no espaco do mundo (dir * turn), assim ao inverter o lado o corpo passa de frente em vez de espelhar de uma vez
    const dir = a.dir || 1, wt = avg((p, i) => clamp(p.turn ?? .25, -1, 1) * (As[i].dir || 1));
    q.turn = wt * dir;
    if (P.every(p => Array.isArray(p.look))) q.look = [avg(p => p.look[0]), avg(p => p.look[1])];
    for (const [f, sd] of [['b', -1], ['f', 1]]) {
      const ang = P.map(p => armAng(a.ch, p, sd)); if (!ang.every(x => Array.isArray(x))) continue;
      const r = ang[0], v = [avg((p, i) => angWrap(ang[i][0], r[0])), avg((p, i) => angWrap(ang[i][1], r[1]))];
      q[f] = wk > .02 && Array.isArray(q[f]) ? [mix(q[f][0], v[0]), mix(q[f][1], v[1])] : wk > .02 ? q[f] : v;
    }
    for (const f of ['lb', 'lf']) if (P.every(p => Array.isArray(p[f]))) { const v = [avg(p => p[f][0]), avg(p => p[f][1])]; q[f] = [mix(q[f][0], v[0]), mix(q[f][1], v[1])] }
    // posicao: suaviza partida e chegada das caminhadas (e pequenos saltos); deslocamentos grandes ficam como estao
    if (a.at && As.every(b => b.at)) { const v = [avg((p, i) => As[i].at[0]), avg((p, i) => As[i].at[1])]; if (Math.hypot(v[0] - a.at[0], v[1] - a.at[1]) < .6) a.at = v }
    if (a.sc && As.every(b => b.sc)) { const v = [avg((p, i) => As[i].sc[0]), avg((p, i) => As[i].sc[1])]; if (Math.hypot(v[0] - a.sc[0], v[1] - a.sc[1]) < 120) a.sc = v }
    if (a.rot != null && As.every(b => b.rot != null)) a.rot = avg((p, i) => As[i].rot);
  });
}
function drawShot(S, lt, T, d) {
  const u = lt / d; CUR = S.p;
  X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.filter = 'none'; X.fillStyle = '#000'; X.fillRect(0, 0, W, H);
  if (S.p) {
    let cam = typeof S.cam == 'function' ? S.cam(lt, u) : S.cam ? (Array.isArray(S.cam[0]) ? key(lt, S.cam) : S.cam) : [1200, 675, 1];
    cam = { x: cam[0], y: cam[1], z: Math.max(1.04, cam[2]), r: cam[3] || 0 };
    const hw = 1200 / cam.z, hh = 675 / cam.z; cam.x = clamp(cam.x, hw + 12, 2400 - hw - 12); cam.y = clamp(cam.y, hh + 8, 1350 - hh - 8);
    if (CAMMOD) cam = CAMMOD(cam, S);
    const amp = S.shake ? S.shake(lt, T) : 0, hand = S.handheld ?? .6;
    const sh = [noise1(CLK * 1.7, 3) * 7 * hand + noise1(CLK * 25, 5) * amp * 18, noise1(CLK * 1.3, 4) * 5 * hand + noise1(CLK * 25, 6) * amp * 14];
    setCam(cam, sh); DOFK = S.dof ? 1 : 0;
    plateImg(S.p, 'A', 1, S.pf ? S.pf(lt) : undefined);
    if (S.under) S.under(lt, T, u);
    const L = LIT[S.lit || litFor(S.p)];
    const acts = S.actors ? S.actors(lt, T, u).filter(Boolean) : [];
    if (S.actors) { smoothActs(S, acts, lt, T, d); gazeActs(S, acts, T) }
    for (const a of acts) if (a.z == null && a.at && !a.sc) a.z = groundZ(S.p, a.at[0], a.at[1]);   // pes sobre calcada/degraus
    acts.forEach(a => { a._w = a.zw != null ? a.zw : a.sc ? (a.sc[1] - 5000) * -1 : proj(S.p, a.at[0], a.at[1])[2] }); acts.sort((a, b) => b._w - a._w);
    const drawA = a => { if (a.clip) { X.save(); X.beginPath(); a.clip(); X.clip() } drawA0(a); if (a.clip) X.restore() };
    const drawA0 = a => { if (a.draw) { a.draw(); return } if (a.rot) { const p = a.sc || proj(S.p, a.at[0], a.at[1], a.z || 0); X.save(); X.translate(p[0], p[1] - (a.rotY || 0)); X.rotate(a.rot * D2R); X.translate(-p[0], -p[1] + (a.rotY || 0)); drawActor(S.p, a, CLK, a.lit || L); X.restore() } else drawActor(S.p, a, CLK, a.lit || L) };
    const OB = S.occ && S.occ.boxes;
    for (const a of acts) if (!a.front) { drawA(a); if (OB && a.at && !a.sc) { const B = OB.filter(b => boxFront(S.p, a, b)); if (B.length) occBoxes(S.p, B) } }
    if (S.occ && !OB) S.occ(lt, T, u);
    if (PL[S.p].B) plateImg(S.p, 'B');
    // atores de dentro (desenhados depois do vidro): cada um e coberto so pelas caixas que estao na frente dele
    const OI = S.occIn && (typeof S.occIn == 'function' ? S.occIn(lt) : S.occIn);
    for (const a of acts) if (a.front) { drawA(a); if (OI && a.at && !a.sc) { const B = OI.filter(b => boxFront(S.p, a, b)); if (B.length) occBoxes(S.p, B) } }
    if (S.beam !== 0) windowBeam(S.p, CLK);   // luz volumetrica da janela (interiores)
    if (S.over) S.over(lt, T, u);
    X.setTransform(1, 0, 0, 1, 0, 0); DOFK = 0;
  }
  if (S.screen) S.screen(lt, T, u);
  // acabamento: vinheta, granulacao, transicoes
  X.setTransform(1, 0, 0, 1, 0, 0);
  vignette(S.vig ?? (typeof VIG_DEF != 'undefined' ? VIG_DEF : .5));
  if (S.fin && !SHORT) fill('#000', 1 - clamp(lt / S.fin));
  if (S.fout && !SHORT) fill('#000', clamp((lt - (d - S.fout)) / S.fout));
  if (S.flash) fill('#fff', 1 - clamp(lt / S.flash));
  grain(CLK, typeof GRAIN_A != 'undefined' ? GRAIN_A : .045);
  if (S.post) { X.setTransform(1, 0, 0, 1, 0, 0); S.post(lt, T, u) }
  if (!S.nocap && !SHORT && !(typeof NOCAP_EP != 'undefined' && NOCAP_EP)) captions(T);
}
let TOTAL = 0;
async function init() {
  SHOTS = buildShots(); TOTAL = DUR;
  const ex = Object.values(GSH).flatMap(L => L.flatMap(x => [x[1].p, ...(x[1].extra || [])])).filter(Boolean);
  const need = [...new Set(SHOTS.map(s => s.p).concat(SHOTS.flatMap(s => s.extra || []), ex).filter(Boolean))];
  await loadPlates(need); await document.fonts.ready;
  for (const f of ['900 40px Montserrat', '400 40px Anton', '600 40px Caveat', '700 40px Inter']) await document.fonts.load(f);
  window.READY = true;
}
init();
