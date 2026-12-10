// ===================== TRAILER VERTICAL DO EPISODIO 3 (9:16, 1080x1920, ~51 s) =====================
// Carregado so por tools/trailer.js, depois do episodio (story.html?h=1920). Nao e um resumo: sao cenas curtas do proprio
// episodio, sempre na velocidade normal, cortadas nos silencios da narracao, com enquadramento vertical proprio, zoom de
// camera na criatura (CAMMOD no drawShot: os bonecos sao redesenhados nitidos, sem esticar a imagem), transicoes,
// legendas grandes e a cartela final. O audio e montado por tools/trailer_audio.py com a mesma lista (TRL).
// Estrutura: 0-4 gancho (a criatura vira a cabeca; os olhos brilhando) | 4-18,6 a criatura e o misterio | 18,6-33,6 o
// Projeto GWT (telas, foto da criatura, reacoes) | 33,6-43,3 suspense final (a energia cai, o escuro, as silhuetas,
// 'estamos cercados?') | 43,3-50,8 chamada para o episodio completo, com o Ethan assustado.
// Campos de cada trecho: id nome (o audio usa); s inicio no episodio (tau) e d duracao (s); v voz do episodio (1/0); vs inicio da imagem, quando
// difere do audio; hold congela a historia nesse instante (o relogio da respiracao e das piscadas continua);
// cam {f, f1: ponto alvo na tela original no inicio e no fim do trecho, k: zoom de camera [inicio, fim], oy: alvo acima/abaixo do
// centro, tx: recorte a esquerda/direita do alvo};
// x, y, z recorte (centro na tela 1920x1080 e zoom do recorte; numero, [ini, fim] ou [[u, valor], ...]); ex clareia;
// vmax congela a imagem nesse instante (o audio segue); in transicao de entrada (flash, black, glitch); sh tremor no corte; punch zoom curto no corte; cap 0 sem legenda (a tela
// ja mostra o texto falado); black tela preta; cta cartela final.
const TRL = [
{"id": "hook", "s": 164.70, "d": 2.66, "v": 1, "cam": {"f": [1248, 444], "f1": [1440, 380], "k": [1.12, 1.32], "tx": -90, "oy": -60}},
{"id": "olhos1", "s": 169.83, "d": 0.98, "v": 0, "cam": {"f": [1548, 400], "f1": [1472, 380], "k": [1.05, 1.75]}, "in": "flash", "sh": 22},
{"id": "preto1", "black": 1, "d": 0.30},
{"id": "observa", "s": 61.68, "d": 1.45, "v": 1, "cam": {"f": [1428, 296], "f1": [1460, 272], "k": [0.80, 0.90], "tx": -70, "oy": -120}, "in": "black"},
{"id": "esconde", "s": 63.13, "d": 3.17, "v": 1, "x": [650, 720], "y": 630, "z": [1.2, 1.28]},
{"id": "todos", "s": 141.98, "d": 2.14, "v": 1, "x": [900, 880], "y": 630, "z": [1.15, 1.3], "punch": 1},
{"id": "recua", "s": 150.50, "d": 2.17, "v": 1, "cam": {"f": [1204, 356], "f1": [1272, 420], "k": [1.10, 1.30], "tx": -80}, "punch": 1},
{"id": "seguem", "s": 152.67, "d": 2.75, "v": 1, "x": [760, 730], "z": [1.0, 1.06]},
{"id": "influencia", "s": 161.50, "d": 2.95, "v": 1, "x": [836, 952], "z": [1.05, 1.12], "punch": 1},
{"id": "gwt", "s": 201.65, "vs": 201.86, "d": 4.20, "v": 1, "cap": 0, "x": 960, "y": 540, "z": [0.8, 0.9], "in": "glitch"},
{"id": "cameras", "s": 209.20, "d": 1.25, "v": 0, "x": [958, 1510], "y": 376, "z": [1.35, 1.42], "in": "glitch"},
{"id": "foto", "s": 213.48, "d": 4.47, "vmax": 214.0, "v": 1, "x": [[0, 600], [0.55, 1440], [1, 1463]], "y": [[0, 540], [0.55, 300], [1, 300]], "z": [1.1, 1.3], "in": "flash", "sh": 8},
{"id": "marcos", "s": 220.30, "d": 2.45, "v": 1, "x": [[0, 420], [0.70, 440], [0.86, 1600], [1, 1610]], "ex": 0.35, "punch": 1},
{"id": "hospital", "s": 222.92, "d": 2.53, "v": 1, "x": [1556, 1352], "ex": 0.35},
{"id": "energia", "s": 227.98, "d": 1.47, "vmax": 229.25, "v": 1, "x": 944, "y": 760, "z": [1.4, 1.5], "punch": 1},
{"id": "escuro", "s": 234.55, "d": 1.60, "v": 0, "x": 1250, "ex": 0.5, "in": "black", "sh": 10},
{"id": "silhuetas", "s": 328.92, "d": 2.50, "v": 1, "x": [1150, 600], "in": "flash", "sh": 12},
{"id": "predio", "s": 331.42, "d": 0.93, "v": 1, "x": 930},
{"id": "cercados", "s": 336.98, "d": 2.07, "v": 1, "x": 936, "y": 500, "z": [1.0, 1.15], "punch": 1},
{"id": "preto2", "black": 1, "d": 0.35},
{"id": "olhos2", "s": 17.55, "d": 1.10, "v": 0, "x": 700, "y": 520, "z": [1.2, 1.45], "in": "black"},
{"id": "cta", "cta": 1, "hold": 168.8, "d": 7.50, "cam": {"f": [1012, 704], "k": [0.50, 0.56], "oy": -190}, "in": "flash", "sh": 16}
];
const TRW = 1080, TRH = 1920, TRCW = H * 9 / 16;
const TRC = document.createElement('canvas'); TRC.width = TRW; TRC.height = TRH; const TRX = TRC.getContext('2d');
let TR_DUR = 0, TRF = null;
lowerThird = () => {};   // a identificacao do episodio nao entra no trailer

function trKf(v, u, def) {   // numero, [inicio, fim] ou quadros-chave [[u, valor], ...], com entrada e saida suaves
  if (v == null) return def; if (typeof v == 'number') return v;
  if (typeof v[0] == 'number') return lerp(v[0], v[1], eio(clamp(u)));
  let i = 0; while (i < v.length - 2 && u > v[i + 1][0]) i++;
  const [u0, a] = v[i], [u1, b] = v[i + 1]; return lerp(a, b, eio(clamp((u - u0) / (u1 - u0))));
}
function trF(tau, clk) {   // o mesmo F() do episodio, com o relogio (CLK) separado do instante da historia
  CLK = tau; const m = tmap(tau); if (clk != null) CLK = clk;
  if (m.g) { INGAP = m.g; const L = GSH[m.g.id] || [[0, { p: null, nocap: 1 }]]; let i = 0; while (i < L.length - 1 && m.lt >= L[i + 1][0]) i++;
    const t1 = i < L.length - 1 ? L[i + 1][0] : m.g.d, S = { ...L[i][1], nocap: 1 };
    if (S.ref != null) return drawRef(S, m.lt - L[i][0], t1 - L[i][0]);
    return drawShot(S, m.lt - L[i][0], m.g.at, t1 - L[i][0]) }
  INGAP = null; const S = shotAt(m.T); if (S.ref != null) return drawRef(S, m.T - S.t0, S.t1 - S.t0); return drawShot(S, m.T - S.t0, m.T, S.t1 - S.t0);
}
// palavras de cada trecho com voz (CAPW: 'segui-la.' inteiro), em grupos de ate 3 (quebra na pontuacao e nas respiracoes)
function trWords(c) {
  const ws = CAPW.map(w => [w[0], tinv(w[1]), tinv(w[2])]).filter(w => w[1] >= c.s - .03 && w[1] < c.s + c.d - .06), G = []; let cur = [];
  ws.forEach((w, i) => { cur.push(w); const nx = ws[i + 1]; if (/[.,?!:;]$/.test(w[0]) || cur.length >= 3 || (nx && nx[1] - w[2] > .35) || !nx) { G.push(cur); cur = [] } });
  return G.map((g, i) => ({ ws: g, a: g[0][1] - .05, b: Math.min(G[i + 1] ? G[i + 1][0][1] - .05 : g[g.length - 1][2] + .3, c.s + c.d) }));
}
function trPrepare(fps) {
  let t = 0; for (const c of TRL) { c.t0 = t; t += c.d; c.G = c.v && c.cap !== 0 ? trWords(c) : [] } TR_DUR = t;
  for (const c of TRL) if (c.cam) {   // camera do plano no inicio do trecho -> ponto alvo no cenario (2400x1350)
    const at = (tau, f) => { let pc = null; CAMMOD = q => (pc = { ...q }, q); trF(tau, tau); CAMMOD = null;
      const s0 = W / 2400 * pc.z; return [pc.x + (f[0] - W / 2) / s0, pc.y + (f[1] - H / 2) / s0] };
    const tau = c.hold ?? c.vs ?? c.s; c.P0 = at(tau, c.cam.f); c.P1 = c.cam.f1 ? at(tau + c.d - .02, c.cam.f1) : c.P0;
  }
  return Math.round(TR_DUR * fps);
}
function trCaps(c, tau) {
  const g = c.G.find(g => tau >= g.a && tau < g.b); if (!g) return;
  TRX.save(); TRX.font = '900 84px Montserrat'; TRX.textBaseline = 'middle'; TRX.textAlign = 'center';
  const words = g.ws.map(w => w[0].toUpperCase()), sp = 44, wid = words.map(w => TRX.measureText(w).width), lines = []; let cur = [], cw = 0;
  words.forEach((w, i) => { if (cur.length && cw + sp + wid[i] > 840) { lines.push(cur); cur = []; cw = 0 } cw += (cur.length ? sp : 0) + wid[i]; cur.push(i) }); lines.push(cur);
  const pop = clamp((tau - g.a) / .12), y0 = 1300 - (lines.length - 1) * 50;
  lines.forEach((L, li) => { const tot = L.reduce((a, i) => a + wid[i], 0) + sp * (L.length - 1); let x = TRW / 2 - tot / 2;
    for (const i of L) { const on = tau >= g.ws[i][1] - .03 && tau < (g.ws[i + 1] ? g.ws[i + 1][1] : g.b);
      TRX.save(); TRX.translate(x + wid[i] / 2, y0 + li * 100); const k = (on ? 1.07 : 1) * (.85 + .15 * back(pop)); TRX.scale(k, k);
      TRX.shadowColor = 'rgba(0,0,0,.6)'; TRX.shadowBlur = 18; TRX.lineWidth = 17; TRX.strokeStyle = '#000'; TRX.lineJoin = 'round'; TRX.strokeText(words[i], 0, 0);
      TRX.shadowBlur = 0; TRX.fillStyle = on ? '#ffd83a' : '#ffffff'; TRX.fillText(words[i], 0, 0); TRX.restore(); x += wid[i] + sp } });
  TRX.restore();
}
function trText(s, x, y, o = {}) {
  TRX.save(); TRX.font = `${o.w || 400} ${o.size || 60}px ${o.font || 'Anton'}`; TRX.textAlign = 'center'; TRX.textBaseline = 'middle'; TRX.globalAlpha = o.a ?? 1;
  if ('letterSpacing' in TRX) TRX.letterSpacing = (o.ls || 0) + 'px';
  if (o.glow) { TRX.shadowColor = o.glow; TRX.shadowBlur = 40 }
  if (o.stroke) { TRX.lineWidth = o.stroke; TRX.strokeStyle = '#000'; TRX.lineJoin = 'round'; TRX.strokeText(s, x, y) }
  TRX.shadowBlur = 0; TRX.fillStyle = o.col || '#fff'; TRX.fillText(s, x, y); TRX.restore();
}
function trSlam(lt, t0, d = .32) { const p = clamp((lt - t0) / d); return { a: clamp((lt - t0) / .08), k: 1 + .9 * (1 - eout(p)) ** 2 } }
// chamada final: o Ethan assustado, o quadro escurece por baixo e o texto entra batendo, linha por linha
function trCTA(lt, d) {
  const g = TRX.createLinearGradient(0, 700, 0, TRH); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.45, 'rgba(0,0,0,.72)'); g.addColorStop(1, 'rgba(0,0,0,.9)');
  TRX.fillStyle = g; TRX.fillRect(0, 700, TRW, TRH - 700); TRX.fillStyle = `rgba(0,0,0,${.18 * clamp(lt / .6)})`; TRX.fillRect(0, 0, TRW, TRH);
  trText('ELES ESTÃO NOS OBSERVANDO', TRW / 2, 250, { font: 'Inter', w: 800, size: 46, ls: 6, col: '#e8dccb', a: clamp((lt - 1.1) / .5), stroke: 8 });
  const L = [['EPISÓDIO 3', 1090, 176, '#ffd83a', .25], ['COMPLETO', 1265, 150, '#ffffff', .6]];
  for (const [s, y, sz, col, t0] of L) { const q = trSlam(lt, t0); if (lt < t0) continue;
    TRX.save(); TRX.translate(TRW / 2, y); TRX.scale(q.k, q.k); trText(s, 0, 0, { size: sz, ls: 4, col, a: q.a, stroke: 18, glow: 'rgba(0,0,0,.8)' }); TRX.restore() }
  const t2 = .95; if (lt >= t2) {   // 'NO CANAL!' num botao vermelho que pulsa
    const q = trSlam(lt, t2), pul = 1 + .035 * Math.sin((lt - t2) * 6.5) * clamp((lt - t2 - .4) / .3);
    TRX.save(); TRX.translate(TRW / 2, 1440); TRX.scale(q.k * pul, q.k * pul); TRX.globalAlpha = q.a;
    TRX.shadowColor = 'rgba(232,69,46,.65)'; TRX.shadowBlur = 50; TRX.fillStyle = '#e3342a';
    TRX.beginPath(); TRX.roundRect(-330, -88, 660, 176, 34); TRX.fill(); TRX.shadowBlur = 0;
    TRX.lineWidth = 6; TRX.strokeStyle = 'rgba(255,255,255,.85)'; TRX.stroke(); TRX.restore();
    TRX.save(); TRX.translate(TRW / 2, 1446); TRX.scale(q.k * pul, q.k * pul); trText('NO CANAL!', 0, 0, { size: 128, ls: 5, col: '#fff', a: q.a }); TRX.restore();
  }
  TRX.fillStyle = `rgba(0,0,0,${clamp((lt - (d - .3)) / .3)})`; TRX.fillRect(0, 0, TRW, TRH);   // some no preto: o loop do Short volta no gancho
}
function trGlitch(p) {   // corte de tela: faixas deslocadas e um fio de cor
  const n = 9; for (let i = 0; i < n; i++) { const y = Math.floor(hsh(i * 7.3 + p * 13) * TRH), h = 20 + hsh(i * 3.1 + p) * 120, dx = (hsh(i * 5.7 + p * 3) - .5) * 160 * (1 - p);
    TRX.drawImage(TRC, 0, y, TRW, h, dx, y, TRW, h) }
  TRX.save(); TRX.globalCompositeOperation = 'screen'; TRX.globalAlpha = .35 * (1 - p); TRX.fillStyle = '#3cf'; TRX.fillRect(0, Math.floor(hsh(p * 9) * TRH), TRW, 6); TRX.restore();
}
function drawTrailer(k, fps) {
  const t = k / fps; let c = TRL.find(c => t >= c.t0 && t < c.t0 + c.d) || TRL[TRL.length - 1];
  const lt = t - c.t0, u = lt / c.d;
  TRX.setTransform(1, 0, 0, 1, 0, 0); TRX.globalAlpha = 1; TRX.filter = 'none'; TRX.globalCompositeOperation = 'source-over'; TRX.fillStyle = '#000'; TRX.fillRect(0, 0, TRW, TRH);
  if (c.black) return TRC.toDataURL('image/jpeg', .93);
  const tau = Math.min((c.vs ?? c.s) + lt, c.vmax ?? 1e9); TRF = null;
  if (c.cam) {
    const kz = lerp(c.cam.k[0], c.cam.k[1], eio(u)), P = [lerp(c.P0[0], c.P1[0], u), lerp(c.P0[1], c.P1[1], u)], oy = c.cam.oy || 0;
    CAMMOD = q => { const z = Math.max(1.04, q.z * kz), s = W / 2400 * z, hw = 1200 / z, hh = 675 / z;
      const x = clamp(P[0], hw + 12, 2400 - hw - 12), y = clamp(P[1] - oy / s, hh + 8, 1350 - hh - 8);
      TRF = [(P[0] - x) * s + W / 2, (P[1] - y) * s + H / 2]; return { x, y, z, r: q.r } };
  }
  if (c.hold != null) trF(c.hold, c.hold + lt); else trF(tau);
  CAMMOD = null;
  // recorte vertical
  const pz = c.punch ? 1 + .07 * (1 - eout(clamp(lt / .3))) : 1, z = trKf(c.z, u, 1) * pz, cw = TRCW / z, ch = H / z;
  let cx = TRF ? TRF[0] + (c.cam.tx || 0) : trKf(c.x, u, W / 2), cy = trKf(c.y, u, H / 2);
  const shk = (c.sh || 0) * Math.exp(-lt * 5); cx += noise1(t * 31, 2) * shk / RS; cy += noise1(t * 29, 7) * shk / RS;
  cx = cw > W ? W / 2 : clamp(cx, cw / 2, W - cw / 2); cy = ch > H ? H / 2 : clamp(cy, ch / 2, H - ch / 2);   // recorte maior que o quadro: faixas pretas
  TRX.drawImage(CV, (cx - cw / 2) * RS, (cy - ch / 2) * RS, cw * RS, ch * RS, 0, 0, TRW, TRH);
  if (c.ex) { TRX.globalCompositeOperation = 'screen'; TRX.globalAlpha = c.ex; TRX.drawImage(TRC, 0, 0); TRX.globalCompositeOperation = 'source-over'; TRX.globalAlpha = 1 }
  // acabamento do trailer: vinheta vertical
  const vg = TRX.createRadialGradient(TRW / 2, TRH * .45, TRW * .35, TRW / 2, TRH * .5, TRH * .72); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)');
  TRX.fillStyle = vg; TRX.fillRect(0, 0, TRW, TRH);
  if (c.in == 'glitch' && lt < .2) trGlitch(lt / .2);
  if (c.cta) trCTA(lt, c.d); else trCaps(c, (c.s) + lt);
  if (c.in == 'flash' && lt < .16) { TRX.fillStyle = `rgba(255,255,255,${(1 - lt / .16) ** 1.5})`; TRX.fillRect(0, 0, TRW, TRH) }
  if (c.in == 'black' && lt < .25) { TRX.fillStyle = `rgba(0,0,0,${1 - eout(lt / .25)})`; TRX.fillRect(0, 0, TRW, TRH) }
  return TRC.toDataURL('image/jpeg', .93);
}
