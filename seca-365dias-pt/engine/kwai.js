// ===================== VERSAO KWAI (9:16, 1080x1920, ate 5 min): 365 Dias Sem Chuva =====================
// Carregado so por tools/short.js com SH_JS=engine/kwai.js (no lugar do engine/short.js), depois do episodio. E o mesmo
// motor do Short (quadro do episodio recortado na vertical acompanhando os personagens, zooms nas piadas, titulo fixo,
// dia da seca, legendas grandes), mas conta a historia inteira em 4:56: abre com o grito da fila do Dia 45 (o gancho da previa do episodio) e vai do Dia 1 a chuva do Dia 365, com as piadas do
// Seu Ze dia a dia, a mao da mae no Dia 180, a nuvem de algodao e o final com o narrador e o Seu Ze. Sem cartela de
// pergunta: no escurecer do fim entra "GOSTOU DA HISTORIA? / SIGA PARA MAIS!".
// SH_EDL: lista de edicao no tempo do EPISODIO (tau, o mesmo do frames/ e do audio/mix_final.wav), numa linha so
// (o tools/kwai_audio.py le com regex). Os cortes caem nos silencios entre as falas (conferido palavra a palavra).
const SH_EDL = [["c", 0.0, 5.6], ["c", 21.6, 31.1], ["c", 69.45, 85.3], ["c", 106.6, 115.85], ["c", 154.95, 166.25], ["c", 242.1, 254.1], ["c", 277.1, 293.0], ["c", 321.98, 329.85], ["c", 343.05, 349.0], ["c", 352.6, 363.55], ["c", 385.95, 399.45], ["c", 422.45, 436.7], ["c", 447.3, 459.4], ["c", 474.7, 480.4], ["c", 498.1, 513.5], ["c", 525.65, 537.95], ["c", 584.45, 594.55], ["c", 686.0, 712.2], ["c", 721.8, 727.3], ["c", 737.2, 747.6], ["c", 752.7, 778.6], ["c", 785.65, 793.3], ["c", 794.9, 827.39]];
const VW = 1080, VH = 1920, CW = H * 9 / 16;   // CW: largura do recorte no quadro logico 1920x1080
const SVC = document.createElement('canvas'); SVC.width = VW; SVC.height = VH; const SVX = SVC.getContext('2d');
const SVT = document.createElement('canvas'); SVT.width = VW; SVT.height = VH; const SVTX = SVT.getContext('2d');   // copia do quadro (efeitos que releem a imagem)
const shCopy = () => { SVTX.globalCompositeOperation = 'copy'; SVTX.drawImage(SVC, 0, 0); SVTX.globalCompositeOperation = 'source-over'; return SVT };
// linha do tempo do Short: cada item com inicio (t0) e duracao (d)
const SHL = (() => { let t = 0; return SH_EDL.map((e, i) => { const d = e[0] == 'c' ? e[2] - e[1] : e[0] == 'frz' ? e[2] : e[0] == 'rew' ? e[3] : e[1]; const o = { k: e[0], e, i, t0: t, d }; t += d; return o }) })();
const SH_DUR = SHL.reduce((a, s) => a + s.d, 0);
const shItem = t => SHL.find(s => t < s.t0 + s.d) || SHL[SHL.length - 1];
const tauVoice = T => tinv(T);   // tempo da voz -> episodio (para marcar zooms e gestos pela fala)

// ---------------- edicao: zooms rapidos, empurroes lentos e tremor ----------------
// zoom rapido (crash zoom) no instante de uma palavra (tempo da voz): [T, zoom, tremor, clarao]
const SH_CRASH = [[44.88, 1.25, .9, 1], [50.28, 1.18, .7, 0], [78.11, 1.25, 1, 1], [119.07, 1.22, .8, 0], [193.09, 1.2, .7, 0], [221.79, 1.25, .9, 1],
  [271.55, 1.15, .6, 0], [286.02, 1.18, .7, 0], [306.9, 1.15, .6, 0], [313.3, 1.22, .8, 1], [358.92, 1.2, .7, 0], [364.86, 1.25, .9, 1], [425.95, 1.25, .9, 1],
  [464.89, 1.3, 1, 1], [470.78, 1.18, .7, 0], [564.6, 1.15, .6, 0], [566.63, 1.25, .9, 1], [593.72, 1.15, .6, 0], [612.82, 1.2, .8, 0], [640.95, 1.15, .6, 0]];
// empurrao lento por trecho (indice do SH_EDL): [zoom no comeco, zoom no fim]
const SH_PUSH = { 0: [1, 1.08], 14: [1, 1.1], 17: [1, 1.08], 20: [1, 1.06], 22: [1, 1] };   // os outros: [1, 1.05]
let SH_CR = null;   // crash zooms convertidos para tau
function shEdit(item, tau) {   // zoom extra, tremor e clarao do Short no instante tau de um trecho
  if (!SH_CR) SH_CR = SH_CRASH.map(([T, z, s, f]) => [tauVoice(T), z, s, f]);
  const a = item.e[1], b = item.e[2], u = (tau - a) / (b - a), P = SH_PUSH[item.i] || [1, 1.05];
  let z = lerp(P[0], P[1], eio(clamp(u))), sh = 0, fl = 0, lines = 0;
  for (const [tc, zc, s, f] of SH_CR) { if (tc < a - .05 || tc > b) continue; const lt = tau - tc + .06; if (lt < 0) continue;
    z *= 1 + (zc - 1) * back(clamp(lt / .14)); sh = Math.max(sh, s * Math.max(0, 1 - lt / .45)); if (f) fl = Math.max(fl, .55 * (1 - clamp(lt / .14))); lines = Math.max(lines, 1 - clamp(lt / .35)) }
  return { z, sh, fl, lines };
}

// ---------------- gestos so do Short (tempo da voz): [de, ate, personagem, T => pose] ----------------
const SH_GEST = [];
const _shGaze = gazeActs;
gazeActs = function (S, acts, T) {   // depois do olhar entre personagens: aplica o gesto do Short
  _shGaze(S, acts, T); if (!SHORT || T == null || INGAP) return;
  for (const [t0, t1, ch, fn] of SH_GEST) { const w = clamp((T - t0) / .14) * clamp((t1 - T) / .16); if (w <= 0) continue;
    for (const a of acts) if (a && a.ch == ch && a.pose) a.pose = mixPose(a.pose, { ...a.pose, ...fn(T), _ch: ch }, eio(w)) }
};

// ---------------- enquadramento vertical: para onde olhar ----------------
function camOf(S, lt, u) {   // mesma camera do drawShot (sem tremor)
  let c = typeof S.cam == 'function' ? S.cam(lt, u) : S.cam ? (Array.isArray(S.cam[0]) ? key(lt, S.cam) : S.cam) : [1200, 675, 1];
  const cam = { x: c[0], y: c[1], z: Math.max(1.04, c[2]) }, hw = 1200 / cam.z, hh = 675 / cam.z; cam.x = clamp(cam.x, hw + 12, 2400 - hw - 12); cam.y = clamp(cam.y, hh + 8, 1350 - hh - 8); return cam;
}
function shotFor(tau) {   // o plano que o F() desenharia em tau (inclusive os planos das pausas)
  const m = tmap(tau);
  if (m.g) { const L = GSH[m.g.id] || [[0, { p: null }]]; let i = 0; while (i < L.length - 1 && m.lt >= L[i + 1][0]) i++;
    const t1 = i < L.length - 1 ? L[i + 1][0] : m.g.d; return { S: L[i][1], lt: m.lt - L[i][0], d: t1 - L[i][0], T: m.g.at, g: m.g, id: m.g.id + i } }
  const S = shotAt(m.T); return { S, lt: m.T - S.t0, d: S.t1 - S.t0, T: m.T, g: null, id: S.t0 };
}
// enquadramento manual (tau): [de, ate, x logico do centro (ou funcao de tau, ou 'fit' = quadro inteiro), y da cabeca]
const SH_FOCUS = [];
// reacao: neste trecho do audio, mostra outro instante do episodio [de, ate, tau mostrado]
const SH_VIS = [];
const visTau = tau => { for (const [a, b, s] of SH_VIS) if (tau >= a && tau < b) return s + tau - a; return tau };
function focusAt(tau) {
  CLK = tau; const sf = shotFor(tau), S = sf.S, u = sf.lt / sf.d; INGAP = sf.g;
  for (const [a, b, x, y] of SH_FOCUS) if (tau >= a && tau < b) {
    INGAP = null; if (x == 'fit') return { id: sf.id, fit: 1 };
    if (x.w) { const cam = camOf(S, sf.lt, u), k = (W / 2400) * cam.z, [px, py] = proj(S.p, ...x.w); return { id: sf.id + 'm', x: (px - cam.x) * k + W / 2, y: y ?? (py - cam.y) * k + H / 2 } }
    return { id: sf.id + 'm', x: typeof x == 'function' ? x(tau) : x, y: y ?? H * .45 } }
  if (S.ref != null || !S.p) { INGAP = null; return { id: sf.id, fit: 1 } }
  const cam = camOf(S, sf.lt, u), k = (W / 2400) * cam.z, it = [];
  for (const a of S.actors ? S.actors(sf.lt, sf.T, u).filter(Boolean) : []) {
    if ((a.alpha ?? 1) < .3 || !(a.at || a.sc) || (!a.ch && !a._bob)) continue;
    let px, py, s; if (a.sc) { px = a.sc[0]; py = a.sc[1]; s = a.s || 1 } else { [px, py] = proj(S.p, a.at[0], a.at[1], a.z || 0); s = pxm(S.p, a.at[0], a.at[1]) * 1.75 / 285 }
    if (a.rot) px += .65 * (255 * s - (a.rotY || 0)) * Math.sin(a.rot * D2R);   // deitado/girando: puxa para a cabeca
    const x = (px - cam.x) * k + W / 2, hy = (py - 227 * s * (a.k || 1) * (a.ch ? 1 : .4) - cam.y) * k + H / 2; if (x < W * .08 || x > W * .92) continue;
    const C = CHARS[a.ch] || {}, w = clamp(s * (a.k || 1) * cam.z, .3, 3) * (a.ch == 'gabriel' || a.ch == 'ze' ? 1.4 : 1) * (C.zombie ? .9 : 1) * (1 + 3 * (a.tk || 0));
    it.push([x, w, 110 * s * (a.k || 1) * k, hy]);   // [x, peso, diametro da cabeca na tela, y da cabeca]
  }
  INGAP = null;
  if (!it.length) return { id: sf.id, x: W / 2, y: H * .45 };
  const mw = Math.max(...it.map(v => v[1])), main = it.filter(v => v[1] >= mw * .35), x0 = Math.min(...main.map(v => v[0])), x1 = Math.max(...main.map(v => v[0]));
  const z = clamp(Math.max(...main.map(v => v[2])) / (CW * .94), 1, W / CW), top = it.find(v => v[1] == mw);   // close: a cabeca maior que o recorte -> abre o quadro
  const both = x1 - x0 < CW * z * .75;
  return { id: sf.id, z, x: both ? (x0 + x1) / 2 : top[0], y: both ? Math.min(...main.map(v => v[3])) : top[3] };
}
let SH_FX = null, SH_FPS = 60;
const KW_CTA = 3.4;   // segundos finais com o convite "SIGA PARA MAIS!" (enquanto a imagem escurece)
function shTauAt(t) {   // tempo do Short -> {item, tau} (tau null: cartela)
  const it = shItem(t), lt = t - it.t0;
  if (it.k == 'c') return { it, lt, tau: it.e[1] + lt, vis: visTau(it.e[1] + lt) };
  if (it.k == 'frz') return { it, lt, tau: it.e[1] };
  if (it.k == 'rew') return { it, lt, tau: rewTau(it, lt) };
  return { it, lt, tau: null };
}
// rebobinar: pedacos curtos de cenas do episodio tocando de tras para frente, cada vez mais para o comeco
const REW_AT = [0];   // (sem rebobinar neste Short)
function rewTau(it, lt) { const u = clamp(lt / it.d), n = REW_AT.length, k = Math.min(n - 1, Math.floor(u * n)), v = u * n - k;
  return k == n - 1 ? lerp(REW_AT[k], it.e[2], v) : REW_AT[k] - v * 1.4 }
function shPrepare(fps) {   // trilha do recorte para todos os quadros, suavizada dentro de cada plano (corte seco entre planos e entre trechos)
  SH_FPS = fps; const N = Math.round(SH_DUR * fps), raw = [];
  for (let k = 0; k < N; k++) { const r = shTauAt(k / fps); raw.push(r.tau == null || r.it.k == 'rew' ? null : { ...focusAt(r.vis ?? r.tau), seg: r.it.i + (r.vis != null && r.vis != r.tau ? .5 : 0) }) }
  const out = raw.map(r => r && { ...r }), R = Math.round(.35 * fps);
  for (let k = 0; k < N; k++) {
    const r = raw[k]; if (!r || r.fit) continue; let s = 0, sy = 0, n = 0, sz = 0;
    for (let j = k - R; j <= k + R; j++) if (raw[j] && raw[j].id === r.id && raw[j].seg === r.seg && !raw[j].fit) { s += raw[j].x; sy += raw[j].y; sz += raw[j].z || 1; n++ }
    out[k].z = sz / n; out[k].x = clamp(s / n, CW * out[k].z / 2, W - CW * out[k].z / 2); out[k].y = sy / n;
  }
  SH_FX = out; return N;
}

// ---------------- legendas, textos e identificacao ----------------
function vcaps(T) {   // legendas grandes no meio-baixo (fora da area dos botoes do Shorts), palavra atual em amarelo
  if (!CAPS) buildCaps(); const c = CAPS.find(c => T >= c.t0 && T < c.t1); if (c) drawCap(c, T);
}
// gancho do comeco: o grito da fila do Dia 45 que abre o episodio (na previa nao ha palavras transcritas; tempos do episodio,
// tirados da mesma fala no Dia 45 deslocada para a previa)
const KW_HOOK = [[1.85, 2.65, [['Ei!', 1.9]]], [2.65, 3.7, [['Desse', 2.7], ['jeito', 2.94], ['essa', 3.18], ['água', 3.46]]],
  [3.7, 4.18, [['não', 3.7], ['vai', 3.88], ['dar', 4.02]]], [4.18, 5.35, [['para', 4.18], ['todo', 4.4], ['mundo,', 4.58], ['não!', 4.8]]]].map(([t0, t1, ws]) => ({ t0, t1, ws }));
function hookCap(tau) { const c = KW_HOOK.find(c => tau >= c.t0 && tau < c.t1); if (c) drawCap(c, tau) }
function drawCap(c, T) {
  SVX.save(); SVX.font = '900 84px Montserrat'; SVX.textBaseline = 'middle'; SVX.textAlign = 'center';
  const words = c.ws.map(w => w[0].toUpperCase()), sp = 46, wid = words.map(w => SVX.measureText(w).width), lines = []; let cur = [], cw = 0;
  words.forEach((w, i) => { if (cur.length && cw + sp + wid[i] > 860) { lines.push(cur); cur = []; cw = 0 } cw += (cur.length ? sp : 0) + wid[i]; cur.push(i) }); lines.push(cur);
  const pop_ = clamp((T - c.t0) / .12), y0 = 1210 - (lines.length - 1) * 50;
  lines.forEach((L, li) => { const tot = L.reduce((a, i) => a + wid[i], 0) + sp * (L.length - 1); let x = VW / 2 - tot / 2;
    for (const i of L) { const on = T >= c.ws[i][1] - .03 && T < (c.ws[i + 1] ? c.ws[i + 1][1] : c.t1);
      SVX.save(); SVX.translate(x + wid[i] / 2, y0 + li * 100); const k = (on ? 1.08 : 1) * (.85 + .15 * back(pop_)); SVX.scale(k, k);
      SVX.shadowColor = 'rgba(0,0,0,.6)'; SVX.shadowBlur = 18; SVX.lineWidth = 17; SVX.strokeStyle = '#000'; SVX.lineJoin = 'round'; SVX.strokeText(words[i], 0, 0);
      SVX.shadowBlur = 0; SVX.fillStyle = on ? '#ffd83a' : '#ffffff'; SVX.fillText(words[i], 0, 0); SVX.restore(); x += wid[i] + sp } });
  SVX.restore();
}
function vtext(s, x, y, o = {}) { SVX.save(); SVX.font = `${o.w || 900} ${o.size || 60}px ${o.font || 'Montserrat'}`; SVX.textAlign = o.align || 'center'; SVX.textBaseline = 'middle'; SVX.globalAlpha = o.a ?? 1;
  if ('letterSpacing' in SVX) SVX.letterSpacing = (o.ls || 0) + 'px'; if (o.stroke) { SVX.lineWidth = o.stroke; SVX.strokeStyle = '#000'; SVX.lineJoin = 'round'; SVX.strokeText(s, x, y) } SVX.fillStyle = o.col || '#fff'; SVX.fillText(s, x, y); SVX.restore() }
// identificacao dos personagens no terco de cima (tempo da voz)
const TAGS = [[39.45, 42.4, 'SEU ZÉ', 'O VIZINHO QUE NÃO AGUENTA O CALOR', '#3fae5a', '#c4f0cf'], [45.75, 48.4, 'GABRIEL', 'SÓ QUER SOBREVIVER À SECA', '#3a8dde', '#b8dcff'],
  [333.7, 336.3, 'DONA LÚCIA', 'A MÃE DE GABRIEL', '#d9568a', '#ffd0e2'], [337.6, 340.2, 'ANTÔNIO', 'O AGRICULTOR DE LAGOA NOVA', '#c98a3a', '#f3d9b0']];
function nameTag(T) {
  for (const [t0, t1, n1, n2, c1, c2] of TAGS) {
    const lt = T - t0; if (lt < 0 || T >= t1) continue; const a = clamp(lt / .3) * clamp((t1 - T) / .3), w = 640 * eout(lt / .5);
    SVX.save(); SVX.globalAlpha = a; SVX.fillStyle = 'rgba(0,0,0,.6)'; SVX.fillRect(80, 300, w, 150); SVX.fillStyle = c1; SVX.fillRect(80, 300, 12, 150); SVX.restore();
    vtext(n1, 122, 352, { size: 74, font: 'Anton', w: 400, align: 'left', ls: 3, a }); vtext(n2, 124, 414, { size: 30, font: 'Inter', w: 700, align: 'left', ls: 6, col: c2, a });
  }
}
const SH_DAYS = [null, 1, 1, 7, 15, 45, 60, 90, 90, 90, 120, 120, 150, 180, 180, 210, 240, 330, 364, 364, 365, 365, 365];   // dia da seca de cada trecho do SH_EDL
function header(it, lt, ha = 1) {   // titulo fixo em cima + o dia do trecho (entra com pulo so quando o dia muda); ha: opacidade
  if (ha <= 0) return; SVX.save(); SVX.globalAlpha = ha; SVX.fillStyle = 'rgba(0,0,0,.35)'; SVX.fillRect(0, 108, VW, 92); SVX.restore();
  SVX.save(); SVX.font = '400 66px Anton'; SVX.textBaseline = 'middle'; if ('letterSpacing' in SVX) SVX.letterSpacing = '3px';
  const a1 = '365 DIAS ', a2 = 'SEM CHUVA', w1 = SVX.measureText(a1).width, w2 = SVX.measureText(a2).width; SVX.restore();
  vtext(a1, VW / 2 - (w1 + w2) / 2, 156, { size: 66, font: 'Anton', w: 400, align: 'left', ls: 3, stroke: 10, a: ha });
  vtext(a2, VW / 2 - (w1 + w2) / 2 + w1, 156, { size: 66, font: 'Anton', w: 400, align: 'left', ls: 3, col: '#ffd83a', stroke: 10, a: ha });
  const d = SH_DAYS[it.i]; if (d == null) return; const p = d === SH_DAYS[it.i - 1] ? 1 : back(clamp(lt / .3)), s = .5 + .5 * p, txt = 'DIA ' + d;
  SVX.save(); SVX.globalAlpha = ha; SVX.translate(VW / 2, 262); SVX.rotate(-.04); SVX.scale(s, s); SVX.font = '400 58px Anton'; const w = SVX.measureText(txt).width + 70;
  SVX.fillStyle = '#d9342b'; SVX.beginPath(); SVX.roundRect(-w / 2, -42, w, 84, 16); SVX.fill(); SVX.lineWidth = 6; SVX.strokeStyle = '#fff'; SVX.stroke(); SVX.restore();
  SVX.save(); SVX.translate(VW / 2, 262); SVX.rotate(-.04); SVX.scale(s, s); vtext(txt, 0, 2, { size: 58, font: 'Anton', w: 400, ls: 4, a: ha }); SVX.restore();
}
function bigText(l1, l2, y, a, p, o = {}) {   // titulo em duas linhas (Anton, contorno grosso), entra com pulo
  SVX.save(); SVX.translate(VW / 2 + (o.jx || 0), y + (o.jy || 0)); SVX.rotate(o.rot ?? -.03); const s = .6 + .4 * back(p); SVX.scale(s, s);
  vtext(l1, 0, -78, { size: o.s1 || 118, font: 'Anton', w: 400, ls: 3, a, stroke: 16 }); vtext(l2, 0, 74, { size: o.s2 || 150, font: 'Anton', w: 400, ls: 4, col: '#ffd83a', a, stroke: 18 }); SVX.restore();
}

// ---------------- quadro do episodio recortado na vertical ----------------
function vframe(f, ed) {   // f: enquadramento {x, y, z, fit}; ed: zoom extra e tremor da edicao
  const zx = ed ? ed.z : 1, shk = ed ? ed.sh : 0, t = CLK;
  if (f.fit) {
    const sw = CV.height * VW / VH; SVX.filter = 'blur(30px) brightness(.4)'; SVX.drawImage(CV, (CV.width - sw) / 2, 0, sw, CV.height, -60, -60, VW + 120, VH + 120); SVX.filter = 'none';
    const h = VW * 9 / 16 * zx; SVX.drawImage(CV, 0, 0, CV.width, CV.height, (VW - VW * zx) / 2, (VH - h) / 2 - 140, VW * zx, h); return;
  }
  let ze = zx / (f.z || 1); if (ze > .8 && ze < 1) ze = 1;   // close pouco maior que o recorte: preenche (corta um pouco dos lados da cabeca)
  const jx = noise1(t * 26, 3) * 16 * shk, jy = noise1(t * 26, 7) * 12 * shk;
  if (ze >= 1) {   // recorte de altura inteira, com zoom da edicao: o rosto fica no terco de cima
    const cw = CW / ze, ch = H / ze, cx = clamp(f.x + jx / ze, cw / 2, W - cw / 2), cy = clamp((f.y ?? H / 2) + (.5 - .36) * ch + jy / ze, ch / 2, H - ch / 2);
    SVX.drawImage(CV, (cx - cw / 2) * RS, (cy - ch / 2) * RS, cw * RS, ch * RS, 0, 0, VW, VH);
  } else {   // close maior que o recorte: quadro mais largo, com o fundo desfocado em cima e embaixo
    const sw = CW / ze, h = VH * ze, cx = clamp(f.x + jx, sw / 2, W - sw / 2);
    SVX.filter = 'blur(30px) brightness(.45)'; SVX.drawImage(CV, (cx - CW / 2) * RS, 0, CW * RS, CV.height, -60, -60, VW + 120, VH + 120); SVX.filter = 'none';
    SVX.drawImage(CV, (cx - sw / 2) * RS, 0, sw * RS, CV.height, 0, (VH - h) / 2 - 80 + jy, VW, h);
  }
}
function speedLines(a, seed) {   // linhas de velocidade em volta (zoom rapido)
  if (a <= .02) return; SVX.save(); SVX.globalAlpha = .85 * a; SVX.fillStyle = '#fff';
  for (let i = 0; i < 46; i++) { const ang = hsh(i + seed * 13) * Math.PI * 2, r0 = 520 + hsh(i * 3 + seed) * 380, r1 = 1300, w = .006 + hsh(i * 7) * .012;
    SVX.beginPath(); SVX.moveTo(VW / 2 + Math.cos(ang - w) * r1, VH * .42 + Math.sin(ang - w) * r1); SVX.lineTo(VW / 2 + Math.cos(ang) * r0, VH * .42 + Math.sin(ang) * r0); SVX.lineTo(VW / 2 + Math.cos(ang + w) * r1, VH * .42 + Math.sin(ang + w) * r1); SVX.fill() }
  SVX.restore();
}
function vhs(lt, k) {   // efeito de fita rebobinando: linhas, faixas deslocadas, cor lavada e o simbolo de voltar
  const src = shCopy(), fr = Math.floor(lt * 60);
  for (let i = 0; i < 5; i++) { const y = (hsh(fr * 7 + i) * VH) | 0, h = 18 + hsh(i * 9 + fr) * 60, dx = (hsh(i + fr) - .5) * 120; SVX.drawImage(src, 0, y, VW, h, dx, y, VW, h) }
  SVX.save(); SVX.globalAlpha = .18; SVX.fillStyle = '#000'; for (let y = 0; y < VH; y += 6) SVX.fillRect(0, y, VW, 2); SVX.restore();
  SVX.save(); SVX.globalCompositeOperation = 'screen'; SVX.globalAlpha = .12; SVX.fillStyle = '#3a6bff'; SVX.fillRect(0, 0, VW, VH); SVX.restore();
  SVX.save(); SVX.globalAlpha = .9 * k; SVX.fillStyle = '#fff'; SVX.translate(90, 210); for (const x of [0, 52]) { SVX.beginPath(); SVX.moveTo(x + 52, -34); SVX.lineTo(x, 0); SVX.lineTo(x + 52, 34); SVX.closePath(); SVX.fill() } SVX.restore();
  vtext('VOLTANDO NO TEMPO...', 210, 210, { size: 44, font: 'Inter', w: 800, align: 'left', a: k, stroke: 8 });
}
function endCard(lt) {   // cartela final: o ultimo quadro escurecido + a pergunta + convite para o episodio completo
  const L = SHL[SHL.length - 2], tau = L.e[2] - .02; F(visTau(tau)); vframe(SH_FX[Math.max(0, Math.round((L.t0 + L.d) * SH_FPS) - 1)] || { x: W / 2 }, null);
  const a = clamp(lt / .25); SVX.save(); SVX.globalAlpha = .72 * a; SVX.fillStyle = '#000'; SVX.fillRect(0, 0, VW, VH); SVX.restore();
  bigText('SERÁ QUE A', 'CHUVA VEM?', 820, a, clamp(lt / .35), { s1: 110, s2: 160 });
  vtext('ASSISTA AO EPISÓDIO COMPLETO', VW / 2, 1100, { size: 42, a: clamp((lt - .35) / .25), stroke: 10 });
  vtext('NO CANAL', VW / 2, 1170, { size: 40, col: '#e8dccb', a: clamp((lt - .45) / .25), stroke: 8 });
}
function drawShort(k, fps) {
  const t = k / fps, r = shTauAt(t), it = r.it; SVX.setTransform(1, 0, 0, 1, 0, 0); SVX.filter = 'none'; SVX.globalAlpha = 1; SVX.globalCompositeOperation = 'source-over'; SVX.fillStyle = '#000'; SVX.fillRect(0, 0, VW, VH);
  if (r.tau == null) endCard(r.lt);
  else if (it.k == 'c') {
    F(r.vis); const ed = shEdit(it, r.tau), m = tmap(r.tau); vframe(SH_FX[k] || { x: W / 2 }, ed); speedLines(ed.lines * .9, it.i);
    if (ed.fl > 0) { SVX.save(); SVX.globalAlpha = ed.fl; SVX.fillStyle = '#fff'; SVX.fillRect(0, 0, VW, VH); SVX.restore() }
    const ce = t - (SH_DUR - KW_CTA); header(it, r.lt, 1 - clamp(ce / .4)); if (!m.g) { nameTag(m.T); vcaps(m.T) } else if (it.i == 0) hookCap(r.tau)
    if (ce > 0) bigText('GOSTOU DA HISTÓRIA?', 'SIGA PARA MAIS!', 860, clamp(ce / .3), clamp(ce / .4), { s1: 92, s2: 128 });
  } else if (it.k == 'frz') {   // congelado: cor lavada, zoom lento e a pergunta
    F(r.tau); const f = SH_FX[k] || SH_FX[Math.round(it.t0 * fps) - 1] || { x: W / 2 }, p = clamp(r.lt / it.d);
    vframe(f, { z: 1.3 * (1 + .04 * p), sh: Math.max(0, .9 - r.lt * 5) }); const img = shCopy(); SVX.save(); SVX.filter = 'saturate(.25) contrast(1.1)'; SVX.drawImage(img, 0, 0); SVX.restore(); SVX.filter = 'none';
    SVX.save(); const g = SVX.createRadialGradient(VW / 2, VH * .45, VH * .2, VW / 2, VH * .45, VH * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.6)'); SVX.fillStyle = g; SVX.fillRect(0, 0, VW, VH); SVX.restore();
    if (r.lt < .08) { SVX.save(); SVX.globalAlpha = .6 * (1 - r.lt / .08); SVX.fillStyle = '#fff'; SVX.fillRect(0, 0, VW, VH); SVX.restore() }
    bigText('COMO ELE VEIO', 'PARAR AQUI?', 470, 1, clamp((r.lt - .05) / .3));
  } else if (it.k == 'rew') {   // rebobinando ate o comeco
    F(r.tau); const f = focusAt(r.tau); vframe({ ...f, x: clamp(f.x, CW * (f.z || 1) / 2, W - CW * (f.z || 1) / 2) }, { z: 1.12, sh: .5 }); vhs(r.lt, 1);
    const fo = clamp((it.d - r.lt) / .25); bigText('COMO ELE VEIO', 'PARAR AQUI?', 470, fo, 1, { jx: (hsh(Math.floor(r.lt * 30)) - .5) * 10 });
  }
  return SVC.toDataURL('image/jpeg', .93);
}
