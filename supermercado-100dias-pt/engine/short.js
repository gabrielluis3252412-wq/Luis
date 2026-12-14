// ===================== SHORT VERTICAL (9:16, 1080x1920), 3a versao =====================
// Carregado so por tools/short.js, depois do episodio. O quadro do episodio e desenhado em alta (story.html?h=...) e
// recortado na vertical acompanhando os personagens; por cima entram a edicao do Short (zooms rapidos, tremor,
// congelamento, rebobinar, linhas de velocidade), as legendas grandes e a cartela final.
// 3a versao (pedido do usuario: gancho forte, mais movimento, humor e ritmo; ~70 s):
//  - gancho: o Itham amarrado gritando "GUSTAVO! VOCE ENLOUQUECEU?!", congelamento com disco arranhado
//    ("COMO ELE VEIO PARAR AQUI?") e rebobinar ate o beijo do comeco;
//  - a historia em cortes curtos: o beijo, o ataque, a risada do Gustavo, os cem dias, a torrada queimada, de volta ao
//    Itham amarrado, o Seu Ze, o corredor ("TIRA, TIRA!"), "MINUTOS DEPOIS..." e o final em suspense na porta do banheiro;
//  - gestos novos so do Short (Gustavo mais dramatico): risada com a mao na boca e a outra na cintura, "Calma" com as
//    maos, maos no rosto no "xuxuzinho", estalar os dedos antes do corredor e bater a poeira das maos no "Pronto".
// SH_EDL: lista de edicao no tempo do EPISODIO (tau, o mesmo do frames/ e do audio/mix_final.wav), numa linha so
// (o tools/short_audio.py le com regex): ["c", a, b] trecho; ["frz", tau, dur] congelado; ["rew", de, ate, dur]
// rebobinar; ["card", dur] cartela final.
const SH_EDL = [["c", 586.70, 589.42], ["frz", 589.40, 0.6], ["rew", 589.40, 4.75, 1.0], ["c", 4.75, 12.80], ["c", 108.33, 115.36], ["c", 181.42, 185.18], ["c", 190.75, 192.25], ["c", 229.32, 233.35], ["c", 233.52, 234.68], ["c", 243.95, 248.62], ["c", 251.70, 252.35], ["c", 252.84, 256.20], ["c", 290.85, 298.45], ["c", 589.52, 591.00], ["c", 594.02, 595.72], ["c", 598.95, 601.42], ["c", 609.24, 612.02], ["c", 620.82, 623.20], ["c", 625.20, 630.55], ["c", 630.60, 632.40], ["c", 632.42, 635.85], ["c", 642.55, 643.78], ["c", 643.86, 644.90], ["card", 2.3]];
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
const SH_CRASH = [[472.84, 1.30, 1, 1], [5.20, 1.22, .8, 0], [78.32, 1.18, .6, 0], [82.26, 1.32, 1, 1], [194.08, 1.12, 1, 1], [205.04, 1.18, .6, 0],
  [245.29, 1.25, .8, 0], [478.54, 1.25, .9, 0], [483.48, 1.22, .7, 0], [505.41, 1.18, 1, 0], [506.77, 1.34, 1.2, 1], [509.57, 1.06, .8, 0], [513.04, 1.18, .6, 0]];
// empurrao lento por trecho (indice do SH_EDL): [zoom no comeco, zoom no fim]
const SH_PUSH = { 0: [1, 1.05], 3: [1, 1.08], 5: [1, 1.06], 6: [1.15, 1.2], 7: [1, 1.15], 11: [1.25, 1.42], 12: [1, 1.05], 13: [1.05, 1.12], 15: [1.15, 1.3], 16: [1, 1.2], 20: [1, 1.14], 21: [1, 1.08], 22: [1.08, 1.12] };
let SH_CR = null;   // crash zooms convertidos para tau
function shEdit(item, tau) {   // zoom extra, tremor e clarao do Short no instante tau de um trecho
  if (!SH_CR) SH_CR = SH_CRASH.map(([T, z, s, f]) => [tauVoice(T), z, s, f]);
  const a = item.e[1], b = item.e[2], u = (tau - a) / (b - a), P = SH_PUSH[item.i] || [1, 1];
  let z = lerp(P[0], P[1], eio(clamp(u))), sh = 0, fl = 0, lines = 0;
  for (const [tc, zc, s, f] of SH_CR) { if (tc < a - .05 || tc > b) continue; const lt = tau - tc + .06; if (lt < 0) continue;
    z *= 1 + (zc - 1) * back(clamp(lt / .14)); sh = Math.max(sh, s * Math.max(0, 1 - lt / .45)); if (f) fl = Math.max(fl, .55 * (1 - clamp(lt / .14))); lines = Math.max(lines, 1 - clamp(lt / .35)) }
  return { z, sh, fl, lines };
}

// ---------------- gestos do Gustavo so do Short (tempo da voz) ----------------
const SH_GEST = [
  [145.42, 146.50, T => ({ over: 'f', f: TG(30, -106), b: TG(-34, -16), tilt: -9 })],                                                  // risada: mao na boca, outra na cintura
  [474.00, 474.47, T => ({ b: TG(48, -40 + 9 * Math.sin(T * 19)), f: TG(58, -44 - 9 * Math.sin(T * 19)) })],                 // "Calma": maos batendo no ar
  [474.47, 475.30, T => ({ over: 'both', b: TG(-4, -104), f: TG(16, -106), tilt: 11 })],                                    // "meu xuxuzinho": maos no rosto
  [494.55, 496.25, T => ({ b: TG(44, -62 + 4 * Math.sin(T * 26)), f: TG(38, -58 - 4 * Math.sin(T * 26)) })],   // esfrega as maos / estala os dedos
  [510.45, 511.45, T => ({ over: 'both', b: TG(26 + 13 * Math.sin(T * 21), -58), f: TG(38 - 13 * Math.sin(T * 21), -62) })]   // bate a poeira das maos
];
const _shGaze = gazeActs;
gazeActs = function (S, acts, T) {   // depois do olhar entre personagens: aplica o gesto do Short no Gustavo
  _shGaze(S, acts, T); if (!SHORT || T == null || INGAP) return;
  for (const [t0, t1, fn] of SH_GEST) { const w = clamp((T - t0) / .14) * clamp((t1 - T) / .16); if (w <= 0) continue;
    for (const a of acts) if (a && a.ch == 'gustavo' && a.pose) a.pose = mixPose(a.pose, { ...a.pose, ...fn(T), _ch: 'gustavo' }, eio(w)) }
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
// - o beijo (os pes ficam longe da cabeca inclinada), o Seu Ze no balcao, a torrada, o Itham no "pao queimado",
//   o "MINUTOS DEPOIS..." (a placa e o Itham amarrado, com o Gustavo entrando pela esquerda)
const SH_FOCUS = [[4.75, 9.62, tau => lerp(760, 990, clamp((tau - 4.75) / 4.8)), 650], [9.62, 12.9, 1450, 560], [229.3, 233.4, 1010, 480],
  [294.58, 295.88, 960, 540], [295.88, 298.5, tau => lerp(840, 740, clamp((tau - 295.9) / 2.5)), 520], [630.58, 632.40, tau => lerp(960, 840, clamp((tau - 630.6) / 1.8)), 420],
  [642.5, 644.92, { w: [-9.0, 19.9, 1.05] }]];   // { w: ponto 3D }: segue a porta do banheiro enquanto a camera do episodio desliza
// reacao: neste trecho do audio, mostra outro instante do episodio (o Itham preocupado no "agora somos so nos dois!")
const SH_VIS = [[635.0, 635.86, 618.25]];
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
    const C = CHARS[a.ch] || {}, w = clamp(s * (a.k || 1) * cam.z, .3, 3) * (a.ch == 'itham' ? 1.6 : 1) * (C.zombie ? .9 : 1) * (1 + 3 * (a.tk || 0));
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
function shTauAt(t) {   // tempo do Short -> {item, tau} (tau null: cartela)
  const it = shItem(t), lt = t - it.t0;
  if (it.k == 'c') return { it, lt, tau: it.e[1] + lt, vis: visTau(it.e[1] + lt) };
  if (it.k == 'frz') return { it, lt, tau: it.e[1] };
  if (it.k == 'rew') return { it, lt, tau: rewTau(it, lt) };
  return { it, lt, tau: null };
}
// rebobinar: pedacos curtos de cenas do episodio tocando de tras para frente, cada vez mais para o comeco
const REW_AT = [588.6, 548, 470, 412, 346, 297.2, 247.2, 234.2, 183.5, 113.2, 68, 34, 8.2];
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
  if (!CAPS) buildCaps(); const c = CAPS.find(c => T >= c.t0 && T < c.t1); if (!c) return;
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
const TAGS = [[0.15, 2.6, 'GUSTAVO', 'O AMIGO APAIXONADO', '#ff6fa8', '#ffc2dc'], [5.1, 7.9, 'ITHAM', 'SÓ QUERIA COMPRAR RAÇÃO', '#3a8dde', '#b8dcff'], [189.85, 192.6, 'SEU ZÉ', 'O DONO DO MERCADO', '#3fae5a', '#c4f0cf']];
function nameTag(T) {
  for (const [t0, t1, n1, n2, c1, c2] of TAGS) {
    const lt = T - t0; if (lt < 0 || T >= t1) continue; const a = clamp(lt / .3) * clamp((t1 - T) / .3), w = 640 * eout(lt / .5);
    SVX.save(); SVX.globalAlpha = a; SVX.fillStyle = 'rgba(0,0,0,.6)'; SVX.fillRect(80, 300, w, 150); SVX.fillStyle = c1; SVX.fillRect(80, 300, 12, 150); SVX.restore();
    vtext(n1, 122, 352, { size: 74, font: 'Anton', w: 400, align: 'left', ls: 3, a }); vtext(n2, 124, 414, { size: 30, font: 'Inter', w: 700, align: 'left', ls: 6, col: c2, a });
  }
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
  bigText('SERÁ QUE O ITHAM', 'SOBREVIVE?', 820, a, clamp(lt / .35), { s1: 104, s2: 160 });
  vtext('ASSISTA AO EPISÓDIO COMPLETO', VW / 2, 1100, { size: 42, a: clamp((lt - .35) / .25), stroke: 10 });
  vtext('NO CANAL', VW / 2, 1170, { size: 40, col: '#e8dccb', a: clamp((lt - .45) / .25), stroke: 8 });
}
function drawShort(k, fps) {
  const t = k / fps, r = shTauAt(t), it = r.it; SVX.setTransform(1, 0, 0, 1, 0, 0); SVX.filter = 'none'; SVX.globalAlpha = 1; SVX.globalCompositeOperation = 'source-over'; SVX.fillStyle = '#000'; SVX.fillRect(0, 0, VW, VH);
  if (r.tau == null) endCard(r.lt);
  else if (it.k == 'c') {
    F(r.vis); const ed = shEdit(it, r.tau), m = tmap(r.tau); vframe(SH_FX[k] || { x: W / 2 }, ed); speedLines(ed.lines * .9, it.i);
    if (ed.fl > 0) { SVX.save(); SVX.globalAlpha = ed.fl; SVX.fillStyle = '#fff'; SVX.fillRect(0, 0, VW, VH); SVX.restore() }
    if (!m.g) { nameTag(m.T); vcaps(m.T) }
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
