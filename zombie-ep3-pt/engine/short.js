// ===================== SHORT VERTICAL (9:16, 1080x1920) =====================
// Carregado so por tools/short.js, depois do episodio. O quadro do episodio e desenhado em 1920 de altura (story.html?h=1920)
// e recortado na vertical acompanhando os personagens de cada plano. Legendas grandes e cartela final sao desenhadas aqui.
// Trechos (tempo da voz): o Daniel avisando que a criatura ainda olha para eles; ela so observa, estudando; a cabeca que
// vira para o Ethan; o Projeto GWT e a foto da mesma criatura; a energia acaba; o gravador na gaveta; a mensagem da mae;
// 'estao aprendendo'; o laboratorio; termina na pergunta 'Minha familia esta envolvida nisso?'. Os cortes caem nos
// silencios da narracao; nenhum trecho contem pausa.
const SH_SEGS = [[24.785, 34.62], [36.985, 44.41], [135.675, 140.815], [169.055, 175.23], [180.465, 185.265], [190.82, 196.47], [199.76, 210.685], [210.7, 225.255], [227.725, 240.605], [243.555, 249.83], [249.975, 252.245]];
const SH_END = 1.9;                            // cartela final (s)
const SH_NAR = SH_SEGS.reduce((a, [x, y]) => a + y - x, 0), SH_DUR = SH_NAR + SH_END;
const VW = 1080, VH = 1920, CW = H * 9 / 16;   // CW: largura do recorte no quadro logico 1920x1080
const SVC = document.createElement('canvas'); SVC.width = VW; SVC.height = VH; const SVX = SVC.getContext('2d');
function shT(t) { let o = 0; for (const [a, b] of SH_SEGS) { if (t < o + b - a) return WI(a + t - o); o += b - a } return null }   // tempo do Short (SH_SEGS no tempo da voz pt) -> tempo ingles da animacao (null: cartela)
const blockOf = S => { const i = BLOCKS.findIndex(b => Math.abs(b[0] - S.t0) < 1e-6); return i < 0 ? 0 : i + 1 };

// enquadramento especial por bloco: x fixo (logico) ou funcao (lt, T) -> x; 'fit' mostra o quadro inteiro
// telas do computador do Projeto GWT: o recorte abre para a tela caber inteira (fundo desfocado em cima e embaixo)
const VHINT = { 65: { x: W / 2, z: 1.5 }, 66: { x: W / 2, z: 1.8 }, 67: { x: W / 2, z: 2.6 }, 69: { x: W / 2, z: 2.1 }, 72: { x: W / 2, z: 2.6 }, 87: { x: W / 2, z: 2.6 } };
const CAPY = { 65: 1440, 66: 1440, 67: 1440, 68: 1440, 69: 1440, 70: 1440, 72: 1440, 87: 1440 };   // legenda abaixo da tela do computador
function camOf(S, lt, u) {   // mesma camera de drawShot (sem tremor)
  let c = typeof S.cam == 'function' ? S.cam(lt, u) : S.cam ? (Array.isArray(S.cam[0]) ? key(lt, S.cam) : S.cam) : [1200, 675, 1];
  const cam = { x: c[0], y: c[1], z: Math.max(1.04, c[2]) }, hw = 1200 / cam.z; cam.x = clamp(cam.x, hw + 12, 2400 - hw - 12); return cam;
}
// para onde olhar: personagens no quadro, pesados pelo tamanho na tela, quem fala e o protagonista
function focusAt(tau) {
  CLK = tau; const m = tmap(tau); INGAP = null; const S = shotAt(m.T), lt = m.T - S.t0, d = S.t1 - S.t0, u = lt / d, b = blockOf(S), h = VHINT[b];
  if (h == 'fit' || (!S.p && !h)) return { id: S.t0, fit: 1 };
  if (typeof h == 'function') return { id: S.t0, x: h(lt, m.T, S, u) };
  if (typeof h == 'number') return { id: S.t0, x: h };
  if (h && typeof h == 'object') return { id: S.t0, x: h.x, z: h.z };
  const cam = camOf(S, lt, u), k = (W / 2400) * cam.z, it = [];
  for (const a of S.actors ? S.actors(lt, m.T, u).filter(Boolean) : []) {
    if ((a.alpha ?? 1) < .3 || !(a.at || a.sc)) continue;
    let px, s; if (a.sc) { px = a.sc[0]; s = a.s || 1 } else { px = proj(S.p, a.at[0], a.at[1], a.z || 0)[0]; s = pxm(S.p, a.at[0], a.at[1]) * 1.75 / 285 }
    if (a.rot) px += .65 * (255 * s - (a.rotY || 0)) * Math.sin(a.rot * D2R);   // deitado/girando: puxa para a cabeca (centro ~255 u acima dos pes)
    const x = (px - cam.x) * k + W / 2; if (x < W * .08 || x > W * .92) continue;   // ombro em primeiro plano na borda: fora
    const C = CHARS[a.ch] || {}, w = clamp(s * (a.k || 1) * cam.z, .3, 3) * (a.ch == 'ethan' ? 1.6 : 1) * (C.zombie ? .9 : 1) * (1 + 3 * (a.tk || 0));
    it.push([x, w, 110 * s * (a.k || 1) * k]);   // diametro da cabeca na tela (px logicos)
  }
  if (!it.length) return { id: S.t0, x: W / 2 };
  const mw = Math.max(...it.map(v => v[1])), main = it.filter(v => v[1] >= mw * .35), x0 = Math.min(...main.map(v => v[0])), x1 = Math.max(...main.map(v => v[0]));
  const z = clamp(Math.max(...main.map(v => v[2])) / (CW * .94), 1, W / CW);   // close: a cabeca maior que o recorte -> abre o quadro
  return { id: S.t0, z, x: x1 - x0 < CW * z * .75 ? (x0 + x1) / 2 : it.find(v => v[1] == mw)[0] };   // cabem juntos: os dois; senao, o principal
}
let SH_FX = null, SH_FPS = 60;
function shPrepare(fps) {   // trilha do recorte para todos os quadros, suavizada dentro de cada plano (corte seco entre planos)
  SH_FPS = fps; const N = Math.round(SH_DUR * fps), raw = [];
  for (let k = 0; k < N; k++) { const T = shT(k / fps); raw.push(T == null ? null : focusAt(tinv(T))) }
  const out = raw.map(r => r && { ...r }), R = Math.round(.35 * fps);
  for (let k = 0; k < N; k++) {
    const r = raw[k]; if (!r || r.fit) continue; let s = 0, n = 0;
    let sz = 0; for (let j = k - R; j <= k + R; j++) if (raw[j] && raw[j].id === r.id && !raw[j].fit) { s += raw[j].x; sz += raw[j].z || 1; n++ }
    out[k].z = sz / n; out[k].x = clamp(s / n, CW * out[k].z / 2, W - CW * out[k].z / 2);
  }
  SH_FX = out; return N;
}
// legendas grandes no meio-baixo (fora da area dos botoes do Shorts), palavra atual em amarelo
function vcaps(T) {
  if (!CAPS) buildCaps(); const c = CAPS.find(c => T >= c.t0 && T < c.t1); if (!c) return;
  SVX.save(); SVX.font = '900 84px Montserrat'; SVX.textBaseline = 'middle'; SVX.textAlign = 'center';
  const words = c.ws.map(w => w[0].toUpperCase()), sp = 46, wid = words.map(w => SVX.measureText(w).width), lines = []; let cur = [], cw = 0;
  words.forEach((w, i) => { if (cur.length && cw + sp + wid[i] > 860) { lines.push(cur); cur = []; cw = 0 } cw += (cur.length ? sp : 0) + wid[i]; cur.push(i) }); lines.push(cur);
  const bi = BLOCKS.findIndex(b => T >= b[0] && T < b[1]) + 1, pop = clamp((T - c.t0) / .12), y0 = (CAPY[bi] || 1210) - (lines.length - 1) * 50;
  lines.forEach((L, li) => { const tot = L.reduce((a, i) => a + wid[i], 0) + sp * (L.length - 1); let x = VW / 2 - tot / 2;
    for (const i of L) { const on = T >= c.ws[i][1] - .03 && T < (c.ws[i + 1] ? c.ws[i + 1][1] : c.t1);
      SVX.save(); SVX.translate(x + wid[i] / 2, y0 + li * 100); const k = (on ? 1.06 : 1) * (.85 + .15 * back(pop)); SVX.scale(k, k);
      SVX.shadowColor = 'rgba(0,0,0,.6)'; SVX.shadowBlur = 18; SVX.lineWidth = 17; SVX.strokeStyle = '#000'; SVX.lineJoin = 'round'; SVX.strokeText(words[i], 0, 0);
      SVX.shadowBlur = 0; SVX.fillStyle = on ? '#ffd83a' : '#ffffff'; SVX.fillText(words[i], 0, 0); SVX.restore(); x += wid[i] + sp } });
  SVX.restore();
}
function vtext(s, x, y, o = {}) { SVX.save(); SVX.font = `${o.w || 900} ${o.size || 60}px ${o.font || 'Montserrat'}`; SVX.textAlign = o.align || 'center'; SVX.textBaseline = 'middle'; SVX.globalAlpha = o.a ?? 1;
  if ('letterSpacing' in SVX) SVX.letterSpacing = (o.ls || 0) + 'px'; if (o.stroke) { SVX.lineWidth = o.stroke; SVX.strokeStyle = '#000'; SVX.lineJoin = 'round'; SVX.strokeText(s, x, y) } SVX.fillStyle = o.col || '#fff'; SVX.fillText(s, x, y); SVX.restore() }
const TAGS = [[24.785, 27.9, 'ETHAN CARTER', 'EPISÓDIO 3', '#e8452e', '#ffb4a6'], [210.7, 213.7, 'MARGARET', 'A MÃE DO ETHAN', '#d9a441', '#f3d9a8']];
function nameTag(T) {   // identificacao dos personagens, no terco de cima: Ethan (no inicio) e a Margaret (a gravacao)
  for (const [t0, t1, n1, n2, c1, c2] of TAGS) {
    const lt = T - t0; if (lt < 0 || T >= t1) continue; const a = clamp(lt / .3) * clamp((t1 - T) / .3), w = 640 * eout(lt / .5);
    SVX.save(); SVX.globalAlpha = a; SVX.fillStyle = 'rgba(0,0,0,.6)'; SVX.fillRect(80, 300, w, 150); SVX.fillStyle = c1; SVX.fillRect(80, 300, 12, 150); SVX.restore();
    vtext(n1, 122, 352, { size: 74, font: 'Anton', w: 400, align: 'left', ls: 3, a }); vtext(n2, 124, 414, { size: 30, font: 'Inter', w: 700, align: 'left', ls: 6, col: c2, a });
  }
}
function vframe(T, k) {   // quadro do episodio no instante T da narracao, recortado (ou inteiro, com fundo desfocado)
  F(tinv(T)); const f = SH_FX[k] || { x: W / 2 };
  if (f.fit) {
    const sw = CV.height * VW / VH; SVX.filter = 'blur(30px) brightness(.4)'; SVX.drawImage(CV, (CV.width - sw) / 2, 0, sw, CV.height, -60, -60, VW + 120, VH + 120); SVX.filter = 'none';
    const h = VW * 9 / 16; SVX.drawImage(CV, 0, 0, CV.width, CV.height, 0, (VH - h) / 2 - 140, VW, h);
  } else if ((f.z || 1) > 1.03) {   // close: recorte mais largo, com o fundo desfocado em cima e embaixo
    const sw = CW * f.z, h = VH / f.z;
    SVX.filter = 'blur(30px) brightness(.45)'; SVX.drawImage(CV, (f.x - CW / 2) * RS, 0, CW * RS, CV.height, -60, -60, VW + 120, VH + 120); SVX.filter = 'none';
    SVX.drawImage(CV, (f.x - sw / 2) * RS, 0, sw * RS, CV.height, 0, (VH - h) / 2 - 80, VW, h);
  } else SVX.drawImage(CV, (f.x - CW / 2) * RS, 0, CW * RS, CV.height, 0, 0, VW, VH);
}
function endCard(lt) {   // cartela final: o ultimo quadro escurecido + convite para o episodio completo
  const Tl = WI(SH_SEGS[SH_SEGS.length - 1][1] - .02); vframe(Tl, Math.max(0, Math.round(SH_NAR * SH_FPS) - 1));
  const a = clamp(lt / .25); SVX.save(); SVX.globalAlpha = .72 * a; SVX.fillStyle = '#000'; SVX.fillRect(0, 0, VW, VH); SVX.restore();
  const p = back(clamp(lt / .35)), q = back(clamp((lt - .35) / .35));
  SVX.save(); SVX.translate(VW / 2, 820); SVX.scale(.7 + .3 * p, .7 + .3 * p); vtext('O QUE VAI', 0, -70, { size: 120, font: 'Anton', w: 400, ls: 4, a, stroke: 14 }); vtext('ACONTECER?', 0, 70, { size: 140, font: 'Anton', w: 400, ls: 6, col: '#ffd83a', a, stroke: 16 }); SVX.restore();
  vtext('ASSISTA AO EPISÓDIO COMPLETO', VW / 2, 1080, { size: 42, a: clamp((lt - .35) / .25) * q, stroke: 10 });
  vtext('NO CANAL', VW / 2, 1150, { size: 40, col: '#e8dccb', a: clamp((lt - .45) / .25), stroke: 8 });
}
function drawShort(k, fps) {
  const t = k / fps, T = shT(t); SVX.setTransform(1, 0, 0, 1, 0, 0); SVX.filter = 'none'; SVX.globalAlpha = 1; SVX.fillStyle = '#000'; SVX.fillRect(0, 0, VW, VH);
  if (T == null) endCard(t - SH_NAR); else { vframe(T, k); nameTag(T); vcaps(T) }
  return SVC.toDataURL('image/jpeg', .93);
}
