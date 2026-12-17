// ===================== MOTOR: camera, cenarios, personagens, efeitos, legendas =====================
const W = 1920, H = 1080, FPS = 30;
const CV = document.getElementById('c'), X = CV.getContext('2d');
// resolucao de saida: o desenho continua em coordenadas 1920x1080 e e rasterizado nativamente em ?h= (ex.: 1440 -> 2560x1440)
const RS = (+new URLSearchParams(location.search).get('h') || 1080) / 1080;
CV.width = Math.round(W * RS); CV.height = Math.round(H * RS);
if (RS != 1) {
  const P = CanvasRenderingContext2D.prototype, st = P.setTransform, fd = Object.getOwnPropertyDescriptor(P, 'filter');
  X.setTransform = function (a, b, c, d, e, f) { return st.call(this, a * RS, b * RS, c * RS, d * RS, e * RS, f * RS) };
  // desfoque e sombras do canvas nao seguem a transformacao: escala explicita para manter o mesmo visual
  Object.defineProperty(X, 'filter', { get() { return fd.get.call(this) }, set(v) { fd.set.call(this, String(v).replace(/blur\(([\d.]+)px\)/g, (m, n) => `blur(${(+n * RS).toFixed(2)}px)`)) } });
  for (const k of ['shadowBlur', 'shadowOffsetX', 'shadowOffsetY']) { const dd = Object.getOwnPropertyDescriptor(P, k); Object.defineProperty(X, k, { get() { return dd.get.call(this) / RS }, set(v) { dd.set.call(this, v * RS) } }) }
  X.setTransform(1, 0, 0, 1, 0, 0);
}
X.imageSmoothingQuality = 'high';
const OSZ = Math.ceil(1100 * RS);   // personagens rasterizados fora da tela na mesma densidade da saida
const MSK = document.createElement('canvas'); MSK.width = MSK.height = OSZ; const MX = MSK.getContext('2d');
const OFF = document.createElement('canvas'); OFF.width = OSZ; OFF.height = OSZ; const OX = OFF.getContext('2d');
const LWC = document.createElement('canvas'); LWC.width = LWC.height = OSZ; const LX = LWC.getContext('2d');   // light wrap e reflexo no piso
const SMC = document.createElement('canvas'); SMC.width = SMC.height = Math.ceil(OSZ / 3); const SX = SMC.getContext('2d');   // copia reduzida (desfoque barato)
const PL = {};                 // cenarios carregados
const IMG = s => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = s });
async function loadPlates(names) {
  await Promise.all(names.map(async n => {
    // 'nome~s': o mesmo cenario com tom sepia de lembranca (flashback), assado uma vez
    const bn = n.split('~')[0], sep = n.endsWith('~s');
    const [A, B] = await Promise.all([IMG('plates/' + bn + '_A.jpg'), IMG('plates/' + bn + '_B.png')]);
    PL[n] = { A, B, cam: PLCAM[bn] || PLCAM[Object.keys(PLCAM)[0]], name: n };
    if (A) { const th = im => { const c = document.createElement('canvas'); c.width = 160; c.height = 90; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 160, 90); return g.getImageData(0, 0, 160, 90).data };
      let f = typeof PLATE_GRADE == 'function' ? PLATE_GRADE(bn, th(A)) : gradeOf(th(A)); if (sep) f = (f == 'none' ? '' : f + ' ') + 'sepia(.72) saturate(.85) contrast(1.06) brightness(1.02)'; PL[n].grade = f;   // grade de cor assada no cenario (A e B) e luz dos personagens lida do cenario ja graduado
      if (f != 'none') { PL[n].A = await bake(A, f, 'image/jpeg'); if (B) PL[n].B = await bake(B, f, 'image/png') }
      PL[n].th = th(PL[n].A); PL[n].win = brightRect(PL[n].th);
      if (typeof DOF_PX != 'undefined' && DOF_PX) { PL[n].Ad = await bakeBlur(PL[n].A, DOF_PX, 'image/jpeg'); if (PL[n].B) PL[n].Bd = await bakeBlur(PL[n].B, DOF_PX, 'image/png') } }
  }));
}
// ------------- projecao do mundo 3D (Blender) para pixels do cenario -------------
function proj(n, x, y, z = 0) {
  const c = PL[n].cam, M = c.vp;
  const X_ = M[0][0] * x + M[0][1] * y + M[0][2] * z + M[0][3], Y_ = M[1][0] * x + M[1][1] * y + M[1][2] * z + M[1][3], w = M[3][0] * x + M[3][1] * y + M[3][2] * z + M[3][3];
  return [(X_ / w * .5 + .5) * 2400, (1 - (Y_ / w * .5 + .5)) * 1350, w];
}
// no alto (telhado, parapeito): mede 1 m na horizontal, de lado para a camera (o metro vertical fica encurtado quando a camera olha para cima)
function pxmUp(n, x, y, z) { const e = PL[n].cam.eye; if (!e) return pxm(n, x, y); let dx = -(y - e[1]), dy = x - e[0]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  const a = proj(n, x, y, z), b = proj(n, x + dx, y + dy, z); return Math.hypot(a[0] - b[0], a[1] - b[1]) }
function pxm(n, x, y) { const a = proj(n, x, y, 0), b = proj(n, x, y, 1); return Math.hypot(a[0] - b[0], a[1] - b[1]) }   // pixels por metro

// ------------- utilidades de tempo -------------
function key(lt, ks) {   // ks: [[t, valor], ...] (valor numero ou array), interpolacao suave
  if (lt <= ks[0][0]) return ks[0][1]; const L = ks[ks.length - 1]; if (lt >= L[0]) return L[1];
  for (let i = 0; i < ks.length - 1; i++) { const [t0, a, e] = ks[i], [t1, b] = ks[i + 1]; if (lt <= t1) { const u = (e || eio)((lt - t0) / (t1 - t0));
    return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u) } }
}
const seq = (lt, list) => { let r = list[0][1]; for (const [t, v] of list) if (lt >= t) r = v; return r };
// versao pt: T e o tempo da narracao em ingles (a animacao); WF converte para o tempo da voz em portugues, WI faz o inverso
const _wi = (t, a, b) => { const L = WARP; if (t <= L[0][a]) return L[0][b] + (t - L[0][a]); for (let i = 1; i < L.length; i++) if (t <= L[i][a]) { const u = (t - L[i - 1][a]) / (L[i][a] - L[i - 1][a]); return L[i - 1][b] + u * (L[i][b] - L[i - 1][b]) } const Z = L[L.length - 1]; return Z[b] + (t - Z[a]) };
const WF = T => _wi(T, 0, 1), WI = t => _wi(t, 1, 0);
const env = T => { const i = Math.floor(WF(T) * FPS); return ENV[Math.min(ENV.length - 1, Math.max(0, i))] || 0 };
function lip(T, k = 1) { const e = (env(T) + env(T - .033) + env(T + .033)) / 3; return clamp(Math.pow(e, .8) * 1.5 * k) * (.75 + .25 * Math.sin(T * 37)) }
function blinkAt(T, seed) { const p = 3.1 + hsh(seed) * 2.2, ph = ((T + hsh(seed + 3) * 3) % p); return ph < .13 ? Math.sin(ph / .13 * Math.PI) : 0 }

// ------------- grade de luz por cenario (integracao 2D/3D) -------------
// tint: cor multiplicativa; amb: brilho; rim: [cor, lado (-1 esq, 1 dir), forca]; fog: [cor, distancia]
const LIT = {
  day: { tint: '#ffffff', amb: 1, rim: ['#ffd9a8', 1, .25] },
  dusk: { tint: '#ffd2b0', amb: .92, rim: ['#ffb070', -1, .45] },
  duskIn: { tint: '#d9b49a', amb: .72, rim: ['#ff9a55', -1, .35] },
  lantern: { tint: '#e8b07a', amb: .7, rim: ['#ffb060', 1, .5] },
  blue: { tint: '#a9b8d8', amb: .78, rim: ['#9ec4ff', 1, .3] },
  night: { tint: '#8696c0', amb: .6, rim: ['#8fb0ff', 1, .32] },
  nightIn: { tint: '#7f8db5', amb: .58, rim: ['#9db8ff', -1, .3] },
  bath: { tint: '#e8eef4', amb: .95, rim: ['#ffffff', -1, .2] },
  fire: { tint: '#c08a7a', amb: .62, rim: ['#ff7a30', -1, .55] },
  dark: { tint: '#6c7590', amb: .45, rim: ['#a0b8ff', 1, .25] },
};

// ------------- luz amostrada do proprio cenario 3D -------------
// le a imagem do cenario em volta do personagem: cor/brilho do ambiente, lado de onde vem a luz, cor do chao
function envLight(n, px, py, h) {
  const d = PL[n] && PL[n].th; if (!d) return null;
  const sx = 160 / 2400, sy = 90 / 1350;
  const box = (x0, y0, x1, y1) => { x0 = Math.max(0, Math.floor(x0 * sx)); x1 = Math.min(159, Math.ceil(x1 * sx)); y0 = Math.max(0, Math.floor(y0 * sy)); y1 = Math.min(89, Math.ceil(y1 * sy));
    let r = 0, g = 0, b = 0, m = 0, mx = 0, mc = [0, 0, 0];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = (y * 160 + x) * 4, R = d[i], G = d[i + 1], B = d[i + 2]; r += R; g += G; b += B; m++; const l = R * .3 + G * .59 + B * .11; if (l > mx) { mx = l; mc = [R, G, B] } }
    m = Math.max(1, m); return { c: [r / m, g / m, b / m], l: (r * .3 + g * .59 + b * .11) / m / 255, hi: mc, hl: mx / 255 } };
  const w = Math.max(40, h * .55);
  const all = box(px - w * 1.6, py - h * 1.15, px + w * 1.6, py), L = box(px - w * 1.8, py - h, px - w * .2, py), R = box(px + w * .2, py - h, px + w * 1.8, py);
  const fl = box(px - w, py - h * .04, px + w, py + h * .14);
  return { col: all.c, lum: all.l, hi: all.hi, side: R.l > L.l ? 1 : -1, dl: Math.abs(R.l - L.l), floor: fl.c, flum: fl.l };
}
// pisos lisos (madeira encerada, ladrilho): forca do reflexo do personagem
const REFL = n => /^etk|^mmk/.test(n) ? .13 : /^(arh|ete|mml|mmc|gin)/.test(n) ? .08 : /^(etb|arl|rad|rdc)/.test(n) ? .05 : 0;
// ------------- grade de cor por cenario (acabamento de cinema) -------------
// cenas internas muito escuras ganham exposicao; externas lavadas ganham contraste; nada de saturacao exagerada
function gradeOf(d) {
  let m = 0, st = 0; for (let i = 0; i < d.length; i += 4) { const R = d[i] / 255, G = d[i + 1] / 255, B = d[i + 2] / 255; m += .2126 * R + .7152 * G + .0722 * B; st += Math.max(R, G, B) - Math.min(R, G, B) } m /= d.length / 4; st /= d.length / 4;
  const b = m < .32 ? lerp(1.4, 1.0, clamp((m - .08) / .24)) : 1 - .03 * clamp((m - .45) / .15), c = lerp(1.04, 1.14, clamp((m - .2) / .25)), sa = st < .05 ? 1.07 : 1.0;
  return `brightness(${b.toFixed(3)}) contrast(${c.toFixed(3)}) saturate(${sa})`;
}
// maior regiao muito clara do cenario (janela) em pixels do cenario: [x0, y0, x1, y1]
function brightRect(d) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, k = 0;
  for (let y = 0; y < 90; y++) for (let x = 0; x < 160; x++) { const i = (y * 160 + x) * 4; if (d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 > 205) { k++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) } }
  if (k < 20) return null; const fill = k / ((x1 - x0 + 1) * (y1 - y0 + 1)); if (fill < .35) return null;
  return [x0 * 15, y0 * 15, (x1 + 1) * 15, (y1 + 1) * 15];
}
// feixe de luz entrando pela janela (luz volumetrica): poeira no ar dentro do feixe
const BEAM = { arl_wide: ['255,214,170', .1], arl_two: ['255,214,170', .1], arl_win: ['255,214,170', .08], arl_wideb: ['255,214,170', .08], arb_wide: ['200,215,255', .08], etb_win: ['205,220,255', .1],
  etb_wide: ['205,220,255', .08], mmc_win: ['200,215,255', .09], mmc_wide: ['200,215,255', .09], mml_wide: ['200,215,255', .08], etk_wide: ['230,235,245', .07], mmk: ['200,215,255', .08],
  gin_wide: ['255,236,205', .07], gin_win: ['255,236,205', .08], rad_wide: ['255,214,170', .08], rad_two: ['255,214,170', .07] };
function windowBeam(n, T) {
  const P = PL[n], B = BEAM[n]; if (!P || !P.win || !B) return; const [x0, y0, x1, y1] = P.win, w = x1 - x0, h = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  const sx = Math.sign(1200 - cx) || 1, v = [sx * Math.max(w * .55, 160), Math.max(h * 1.5, 380)];
  if (!P.beamC) {   // feixe suave (desfocado) desenhado uma vez em baixa resolucao e reaproveitado
    const c = document.createElement('canvas'); c.width = 480; c.height = 270; const g = c.getContext('2d'); g.scale(.2, .2); g.filter = 'blur(7px)';
    const pts = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ext = pts.map(p => [cx + v[0] + (p[0] - cx) * 1.35, cy + v[1] + (p[1] - cy) * 1.35]), H2 = hull2(pts.concat(ext));
    const gr = g.createLinearGradient(cx, cy, cx + v[0], cy + v[1]); gr.addColorStop(0, `rgba(${B[0]},${B[1]})`); gr.addColorStop(.55, `rgba(${B[0]},${B[1] * .4})`); gr.addColorStop(1, `rgba(${B[0]},0)`);
    g.fillStyle = gr; g.beginPath(); H2.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); P.beamC = c; P.beamA = [Math.min(x0, cx + v[0] - w * .7), y0, Math.abs(v[0]) + w * 1.4, v[1] + h * .9];
  }
  X.save(); X.globalCompositeOperation = 'screen'; X.globalAlpha = .85 + .15 * noise1(T * .4, 7); X.drawImage(P.beamC, 0, 0, 2400, 1350);
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1; particles('dust', T, { n: 18, seed: 5, area: P.beamA, col: B[0], a: .6 }); X.restore();
}
// fundo desfocado (profundidade de campo dos closes, plano com dof: 1): a imagem nitida por baixo segura as bordas
async function bakeBlur(im, px, type) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d');
  if (type == 'image/jpeg') g.drawImage(im, 0, 0); g.filter = `blur(${px}px)`; g.drawImage(im, 0, 0);
  const bl = await new Promise(r => c.toBlob(r, type, .95)); return (await IMG(URL.createObjectURL(bl))) || im }
let DOFK = 0;   // ligado pelo drawShot quando o plano tem dof
// volta a ser <img> (o Chromium desenha imagens decodificadas bem mais rapido que canvas/bitmap reamostrados)
async function bake(im, f, type) { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.filter = f; g.drawImage(im, 0, 0);
  const bl = await new Promise(r => c.toBlob(r, type, .96)); return (await IMG(URL.createObjectURL(bl))) || im }
const rgbs = (c, a = 1) => `rgba(${c.map(v => Math.round(Math.min(255, v))).join(',')},${a})`;

// ------------- desenho de um ator -------------
// a: {ch, at:[x,y] mundo | sc:[x,y] tela-do-cenario, pose, dir, k (escala extra), blur, alpha, seed}
function drawActor(n, a, T, lit) {
  let px, py, s;
  if (a.sc) { px = a.sc[0]; py = a.sc[1]; s = a.s || 1 }
  else { const p = proj(n, a.at[0], a.at[1], a.z || 0); px = p[0]; py = p[1]; s = ((a.z || 0) > 2 ? pxmUp(n, a.at[0], a.at[1], a.z) : pxm(n, a.at[0], a.at[1])) * 1.75 / 285 }
  s *= (a.k || 1);
  const L = lit || LIT.day, sz = OSZ, cx = 550 * RS, cy = 900 * RS;   // render offscreen em escala limitada
  const r = Math.min(s, 2.05) * RS;   // escala de rasterizacao (densidade da saida); acima de 2.05 o boneco nao cabe no OFF (cabeca e bracos cortados) e e ampliado no desenho
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.clearRect(0, 0, sz, sz);
  OX.setTransform(r * (a.dir || 1), 0, 0, r, cx, cy);
  drawChar(OX, a.ch, a.pose, T, { seed: a.seed || 0, noShadow: (!a.sc && a.cast !== 0) || a.noSh });   // noSh: no ar, sem sombra propria
  OX.setTransform(1, 0, 0, 1, 0, 0); OX.globalCompositeOperation = 'source-over'; OX.globalAlpha = 1; OX.filter = 'none';
  MX.globalCompositeOperation = 'copy'; MX.drawImage(OFF, 0, 0);
  // luz: amostra do cenario (cor, brilho, direcao) misturada com a grade manual do plano
  const hp = 285 * s, E = (!a.sc && a.envK !== 0) ? envLight(n, px, py, hp) : null, eK = E ? (a.envK ?? 1) : 0;
  let amb = L.amb, tint = L.tint ? hexrgb(L.tint) : [255, 255, 255], side = L.rim ? L.rim[1] : 1, rimC = L.rim ? L.rim[0] : '#ffffff', rimA = L.rim ? L.rim[2] : 0;
  if (E) {
    amb = clamp(lerp(L.amb, Math.pow(E.lum / .46, .7), .55 * eK), .38, 1.06);
    const mxc = Math.max(1, ...E.col), en = E.col.map(v => v / mxc * 255);   // cor do ambiente normalizada
    tint = tint.map((v, i) => lerp(v, en[i], .45 * eK));
    if (E.dl > .025) side = E.side;
    rimC = rgbs(E.hi.map((v, i) => lerp(v, 255, .35))); rimA = lerp(rimA, clamp(.18 + E.dl * 2.2, .15, .55), eK);
  }
  const dir = a.dir || 1;
  OX.globalCompositeOperation = 'source-atop';
  OX.globalAlpha = (1 - Math.min(1, amb)) * .62; OX.fillStyle = '#0a0c18'; OX.fillRect(0, 0, sz, sz);
  OX.globalCompositeOperation = 'multiply'; OX.globalAlpha = .55; OX.fillStyle = rgbs(tint); OX.fillRect(0, 0, sz, sz);
  OX.globalCompositeOperation = 'destination-in'; OX.globalAlpha = 1; OX.drawImage(MSK, 0, 0);
  OX.globalCompositeOperation = 'source-atop';
  { // volume: lado oposto a luz mais escuro
    const g = OX.createLinearGradient(cx - 70 * r, 0, cx + 70 * r, 0), dk = `rgba(8,10,20,${.2 + (E ? E.dl * 1.2 : .05)})`;
    if (side > 0) { g.addColorStop(0, dk); g.addColorStop(.6, 'rgba(0,0,0,0)') } else { g.addColorStop(.4, 'rgba(0,0,0,0)'); g.addColorStop(1, dk) }
    OX.globalAlpha = 1; OX.fillStyle = g; OX.fillRect(0, 0, sz, sz) }
  if (rimA > 0) {   // luz de recorte do lado da fonte de luz do cenario
    const g = OX.createLinearGradient(cx - side * 120 * r, 0, cx + side * 70 * r, 0);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, rimC); OX.globalAlpha = Math.min(.8, rimA * 1.5) * (a.rimK ?? 1); OX.globalCompositeOperation = 'overlay'; OX.fillStyle = g; OX.fillRect(0, 0, sz, sz);
    OX.globalCompositeOperation = 'destination-in'; OX.globalAlpha = 1; OX.drawImage(MSK, 0, 0); OX.globalCompositeOperation = 'source-atop';
  }
  if (E) {   // luz rebatida do chao (cor do piso nas pernas) + reflexo do ceu/ambiente no alto
    const g = OX.createLinearGradient(0, cy, 0, cy - 150 * r); g.addColorStop(0, rgbs(E.floor, .3 * eK)); g.addColorStop(1, rgbs(E.floor, 0));
    OX.globalAlpha = 1; OX.globalCompositeOperation = 'overlay'; OX.fillStyle = g; OX.fillRect(0, 0, sz, sz);
    const g2 = OX.createLinearGradient(0, cy - 290 * r, 0, cy - 170 * r); g2.addColorStop(0, rgbs(E.hi, .1 * eK)); g2.addColorStop(1, rgbs(E.hi, 0)); OX.fillStyle = g2; OX.fillRect(0, 0, sz, sz);
    OX.globalCompositeOperation = 'destination-in'; OX.drawImage(MSK, 0, 0); OX.globalCompositeOperation = 'source-atop';
  }
  if (E && !a.fog) {   // perspectiva aerea: personagens distantes ganham a cor do ar
    const dist = proj(n, a.at[0], a.at[1])[2], fa = clamp((dist - 14) / 45) * .45;
    if (fa > .01) { OX.globalAlpha = fa; OX.fillStyle = rgbs(E.col); OX.fillRect(0, 0, sz, sz) }
  }
  if (a.glow) { OX.globalCompositeOperation = 'source-atop'; OX.globalAlpha = a.glow[1]; const g = OX.createRadialGradient(cx + a.glow[2] * r, cy - 220 * r, 0, cx + a.glow[2] * r, cy - 220 * r, 160 * r); g.addColorStop(0, a.glow[0]); g.addColorStop(1, 'rgba(0,0,0,0)'); OX.fillStyle = g; OX.fillRect(0, 0, sz, sz) }
  if (a.fog) { OX.globalCompositeOperation = 'source-atop'; OX.globalAlpha = a.fog[1]; OX.fillStyle = a.fog[0]; OX.fillRect(0, 0, sz, sz) }
  OX.globalCompositeOperation = 'source-over'; OX.globalAlpha = 1;
  // caixa do personagem no offscreen (so trabalha nela)
  const bx = Math.max(0, cx - 260 * r) | 0, by = Math.max(0, cy - 340 * r) | 0, bw = Math.min(sz - bx, 520 * r) | 0, bh = Math.min(sz - by, 380 * r) | 0;
  if (E && a.wrap !== 0 && bw > 4 && bh > 4) {   // light wrap: a luz do cenario "abraca" as bordas (o contorno deixa de ser um adesivo preto)
    const wc = E.col.map((v, i) => lerp(v, E.hi[i], .5)), wa = clamp(.1 + E.lum * .32 + E.dl * .4, .08, .32) * (a.wrap ?? 1) * eK;
    const q = 4, sw = Math.ceil(bw / q), sh = Math.ceil(bh / q);
    SX.setTransform(1, 0, 0, 1, 0, 0); SX.globalCompositeOperation = 'copy'; SX.globalAlpha = 1; SX.filter = `blur(${(5 * r / q).toFixed(2)}px)`; SX.drawImage(MSK, bx, by, bw, bh, 0, 0, sw, sh); SX.filter = 'none';
    LX.setTransform(1, 0, 0, 1, 0, 0); LX.save(); LX.beginPath(); LX.rect(bx, by, bw, bh); LX.clip();   // operacoes so na caixa do personagem
    LX.filter = 'none'; LX.globalAlpha = 1; LX.globalCompositeOperation = 'copy'; LX.fillStyle = rgbs(wc); LX.fillRect(bx, by, bw, bh);
    LX.globalCompositeOperation = 'destination-out'; LX.drawImage(SMC, 0, 0, sw, sh, bx, by, bw, bh);
    LX.globalCompositeOperation = 'destination-in'; LX.drawImage(MSK, bx, by, bw, bh, bx, by, bw, bh); LX.restore();
    OX.globalCompositeOperation = 'screen'; OX.globalAlpha = wa; OX.drawImage(LWC, bx, by, bw, bh, bx, by, bw, bh);
    OX.globalCompositeOperation = 'source-over'; OX.globalAlpha = 1;
  }
  const sc = s / r;
  if (a.cast !== 0 && !a.sc) groundShadows(n, a, px, py, s, sc, side, E, cx, cy, sz);
  const rk = (a.refl ?? REFL(n)) * (a.alpha ?? 1);
  if (rk > 0 && !a.sc && !a.rot && !(a.pose.sit > .3) && Math.abs((a.z || 0) - (a.gz ?? (a.z || 0))) < .05 && bw > 4) {   // reflexo suave no piso liso
    const rh = Math.min(sz - cy, 150 * r) | 0;
    const q = 3, sw = Math.ceil(bw / q), sh = Math.ceil(rh / q);
    if (rh > 4) { SX.globalCompositeOperation = 'copy'; SX.globalAlpha = 1; SX.filter = 'none';
      SX.setTransform(1, 0, 0, -1, 0, sh); SX.drawImage(OFF, bx, cy - rh, bw, rh, 0, 0, sw, sh); SX.setTransform(1, 0, 0, 1, 0, 0);   // espelhado: pes no topo
      const g = SX.createLinearGradient(0, 0, 0, sh); g.addColorStop(0, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      SX.globalCompositeOperation = 'destination-in'; SX.fillStyle = g; SX.fillRect(0, 0, sw, sh);
      X.save(); X.translate(px, py); X.globalAlpha = rk; X.drawImage(SMC, 0, 0, sw, sh, (bx - cx) * sc, 0, bw * sc, rh * sc); X.restore() }
  }
  X.save(); X.translate(px, py);
  if (a.blur) X.filter = `blur(${a.blur}px)`;
  X.globalAlpha = a.alpha ?? 1;
  X.drawImage(OFF, -cx * sc, -cy * sc, sz * sc, sz * sc);
  X.restore(); X.filter = 'none'; X.globalAlpha = 1;
  return [px, py, s];
}

// sombras no plano do chao (perspectiva correta): oclusao de contato + silhueta projetada longe da luz
function groundShadows(n, a, px, py, s, sc, side, E, cx, cy, sz) {
  const [wx, wy] = a.at, z = a.gz ?? (a.z || 0), p0 = proj(n, wx, wy, z), e1 = proj(n, wx + 1, wy, z), e2 = proj(n, wx, wy + 1, z);
  const ax = [e1[0] - p0[0], e1[1] - p0[1]], ay = [e2[0] - p0[0], e2[1] - p0[1]];
  const air = Math.max(0, (a.z || 0) - z); px = p0[0]; py = p0[1];   // no ar (pulo): a sombra fica no chao, mais fraca e difusa
  const al = (a.alpha ?? 1) * clamp(1 - air / 1.8), sit = a.pose.sit || 0, lum = E ? E.lum : .5, kc = a.contact ?? 1;
  // oclusao de contato: mancha suave e escura logo sob o personagem
  X.save(); X.translate(px, py); X.transform(ax[0], ax[1], ay[0], ay[1], 0, 0);
  const rr = (CHARS[a.ch].kid ? .2 : .3) * (1 + sit * .7), g = X.createRadialGradient(0, 0, 0, 0, 0, rr);
  g.addColorStop(0, `rgba(0,0,0,${.5 * al * kc})`); g.addColorStop(.55, `rgba(0,0,0,${.22 * al * kc})`); g.addColorStop(1, 'rgba(0,0,0,0)');
  X.fillStyle = g; X.beginPath(); X.arc(0, 0, rr, 0, 7); X.fill(); X.restore();
  if (a.shA === 0) return;   // so a sombra de contato (luz de teto, estilo toon)
  // sombra projetada: direcao no chao que, na tela, aponta para longe da luz (e um pouco para a camera)
  const v = [-side, .3], det = ax[0] * ay[1] - ax[1] * ay[0]; if (Math.abs(det) < 1e-6) return;
  let gx = (v[0] * ay[1] - v[1] * ay[0]) / det, gy = (ax[0] * v[1] - ax[1] * v[0]) / det; const gl = Math.hypot(gx, gy) || 1; gx /= gl; gy /= gl;
  const hm = (CHARS[a.ch].kid ? 1.1 : 1.75) * (a.shLen ?? (E && E.dl > .06 ? .85 : .6)), tip = proj(n, wx + gx * hm, wy + gy * hm, z);
  const hpx = 285 * s, ux = (tip[0] - p0[0]) / hpx, uy = (tip[1] - p0[1]) / hpx;
  const sa = clamp((.1 + lum * .32 + (E ? E.dl * 1.5 : 0)) * (a.shA ?? 1), .08, .38) * al;
  X.save(); X.translate(px, py); X.globalAlpha = sa; X.transform(1, 0, -ux, -uy, 0, 0);
  X.filter = `blur(${Math.max(1.5, 2.5 * s).toFixed(1)}px) brightness(0)`;
  X.drawImage(OFF, -cx * sc, -cy * sc, sz * sc, sz * sc); X.restore();
}
// ------------- particulas e efeitos no espaco do cenario -------------
function particles(kind, T, o = {}) {
  const n = o.n || 60, sd = o.seed || 1, [x0, y0, w, h] = o.area || [0, 0, 2400, 1350];
  X.save();
  for (let i = 0; i < n; i++) {
    const r1 = hsh(i * 3.1 + sd), r2 = hsh(i * 7.7 + sd * 2), r3 = hsh(i * 1.3 + sd * 5);
    if (kind == 'dust') { const x = x0 + ((r1 * w + T * (8 + r3 * 14) + 40 * Math.sin(T * .4 + i)) % w + w) % w, y = y0 + ((r2 * h - T * (3 + r3 * 6) + 30 * Math.sin(T * .3 + i * 2)) % h + h) % h;
      X.fillStyle = `rgba(${o.col || '255,230,190'},${(.25 + .35 * r3) * (o.a ?? 1)})`; X.beginPath(); X.arc(x, y, 1.2 + r3 * 2.4, 0, 7); X.fill() }
    else if (kind == 'spores') { const x = x0 + ((r1 * w + T * (20 + r3 * 30) + 50 * Math.sin(T * .7 + i)) % w + w) % w, y = y0 + ((r2 * h + 40 * Math.sin(T * .5 + i * 3)) % h + h) % h, rr = 3 + r3 * 7;
      const g = X.createRadialGradient(x, y, 0, x, y, rr * 3); g.addColorStop(0, `rgba(160,255,90,${.75 * (o.a ?? 1)})`); g.addColorStop(1, 'rgba(120,255,60,0)'); X.fillStyle = g; X.beginPath(); X.arc(x, y, rr * 3, 0, 7); X.fill() }
    else if (kind == 'embers') { const life = 3 + r3 * 3, ph = ((T + r1 * life) % life) / life, x = x0 + r1 * w + Math.sin(T * 2 + i) * 20, y = y0 + h - ph * h;
      X.fillStyle = `rgba(255,${140 + r2 * 80 | 0},60,${(1 - ph) * .9})`; X.beginPath(); X.arc(x, y, 1.5 + r3 * 2.5, 0, 7); X.fill() }
    else if (kind == 'steam') { const life = 5 + r3 * 4, ph = ((T + r1 * life) % life) / life, x = x0 + r1 * w + Math.sin(T * .6 + i) * 40, y = y0 + h - ph * h * .9, rr = (60 + r2 * 90) * (.6 + ph);
      const g = X.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(240,244,248,${.16 * Math.sin(ph * Math.PI) * (o.a ?? 1)})`); g.addColorStop(1, 'rgba(240,244,248,0)'); X.fillStyle = g; X.beginPath(); X.arc(x, y, rr, 0, 7); X.fill() }
    else if (kind == 'water') { const life = .45 + r3 * .2, ph = ((T + r1 * life) % life) / life, x = x0 + r1 * w, y = y0 + ph * h;
      X.strokeStyle = `rgba(210,230,255,${.55 * (o.a ?? 1)})`; X.lineWidth = 1.6; X.beginPath(); X.moveTo(x, y); X.lineTo(x - 2, y + 26); X.stroke() }
    else if (kind == 'leaves') { const life = 6 + r3 * 5, ph = ((T + r1 * life) % life) / life, x = x0 + ((r1 * w + ph * w * .7) % w), y = y0 + r2 * h * .3 + ph * h * .8 + 20 * Math.sin(T * 2 + i);
      X.save(); X.translate(x, y); X.rotate(T * (1 + r3 * 2) + i); X.fillStyle = ['#8a4a1c', '#a8661e', '#6e3a14', '#b5832a'][i % 4]; X.beginPath(); X.ellipse(0, 0, 9, 4.5, 0, 0, 7); X.fill(); X.restore() }
    else if (kind == 'smoke') { const life = 7 + r3 * 5, ph = ((T + r1 * life) % life) / life, x = x0 + r1 * w + ph * (o.drift || 120), y = y0 + h - ph * h, rr = (o.size || 90) * (.5 + ph * 1.4) * (.6 + r2 * .6);
      const g = X.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${o.col || '40,38,36'},${(o.a ?? .35) * Math.sin(ph * Math.PI)})`); g.addColorStop(1, `rgba(${o.col || '40,38,36'},0)`); X.fillStyle = g; X.beginPath(); X.arc(x, y, rr, 0, 7); X.fill() }
  }
  X.restore();
}
function shards(T, t0, ox, oy, o = {}) {   // estilhacos de vidro voando
  const lt = T - t0; if (lt < 0 || lt > 2.5) return; const n = o.n || 46;
  X.save();
  for (let i = 0; i < n; i++) {
    const a = (o.dir || 0) + (hsh(i + 2) - .5) * (o.spread || 2.4), v = (300 + hsh(i + 5) * 700) * (o.k || 1), rr = 6 + hsh(i + 9) * 22;
    const x = ox + Math.cos(a) * v * lt * (o.sx || 1), y = oy - Math.sin(a) * v * lt * .4 + 900 * lt * lt * (o.k || 1);
    if (y > (o.floor || 9e9)) continue;
    X.save(); X.translate(x, y); X.rotate(lt * (3 + hsh(i) * 10)); X.globalAlpha = clamp(1.6 - lt);
    X.fillStyle = 'rgba(210,235,245,.55)'; X.strokeStyle = 'rgba(255,255,255,.9)'; X.lineWidth = 1.5;
    X.beginPath(); X.moveTo(0, -rr); X.lineTo(rr * .7, rr * .4); X.lineTo(-rr * .5, rr * .6); X.closePath(); X.fill(); X.stroke(); X.restore();
  }
  X.restore();
}
function glowAt(x, y, r, col, a) { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col.replace('A', a)); g.addColorStop(1, col.replace('A', 0)); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill() }
function explosion(x, y, lt, s = 1) {   // bola de fogo + fumaca (cidades bombardeadas)
  if (lt < 0) return; const u = clamp(lt / 2.5);
  X.save(); X.globalCompositeOperation = 'lighter';
  glowAt(x, y, 500 * s * (.4 + u), 'rgba(255,140,50,A)', .55 * (1 - u));
  glowAt(x, y, 160 * s * (.5 + u * .8), 'rgba(255,230,150,A)', .9 * Math.max(0, 1 - u * 1.6));
  X.restore();
  for (let i = 0; i < 9; i++) { const a = hsh(i + x) * 6.28, d = 70 * s * eout(u) * (.4 + hsh(i + 3)), rr = (60 + 50 * hsh(i + 7)) * s * (.4 + u);
    const g = X.createRadialGradient(x + Math.cos(a) * d, y - u * 140 * s + Math.sin(a) * d * .5, 0, x + Math.cos(a) * d, y - u * 140 * s, rr);
    g.addColorStop(0, `rgba(${lerp(255, 50, u) | 0},${lerp(120, 45, u) | 0},${lerp(40, 40, u) | 0},${.8 * (1 - u * .5)})`); g.addColorStop(1, 'rgba(40,35,30,0)'); X.fillStyle = g; X.beginPath(); X.arc(x + Math.cos(a) * d, y - u * 140 * s + Math.sin(a) * d * .5, rr, 0, 7); X.fill() }
}

// ------------- tela (espaco de 1920x1080) -------------
let GRAIN;
function grain(T, a = .05) {
  if (!GRAIN) { GRAIN = document.createElement('canvas'); GRAIN.width = 512; GRAIN.height = 512; const g = GRAIN.getContext('2d'), d = g.createImageData(512, 512);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255 } g.putImageData(d, 0, 0) }
  X.save(); X.globalAlpha = a; X.globalCompositeOperation = 'overlay'; const ox = (hsh(Math.floor(T * FPS)) * 512) | 0, oy = (hsh(Math.floor(T * FPS) + 9) * 512) | 0;
  X.translate(-ox, -oy); X.fillStyle = X.createPattern(GRAIN, 'repeat'); X.fillRect(0, 0, W + 512, H + 512); X.restore();
}
function vignette(a = .55, col = '0,0,0') { const g = X.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, H * 1.05); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${a})`); X.fillStyle = g; X.fillRect(0, 0, W, H) }
function fill(col, a) { if (a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.fillStyle = col; X.fillRect(0, 0, W, H); X.restore() }
function heartbeat(T, a = 1) { const b = T * 1.9 % 1, p = Math.max(Math.exp(-b * 14), .7 * Math.exp(-Math.abs(b - .22) * 16)); vignette(.22 + .32 * p * a, '45,4,8') }

function text(s, x, y, o = {}) {
  X.save(); X.font = `${o.w || 900} ${o.size || 64}px ${o.font || 'Montserrat'}`; X.textAlign = o.align || 'center'; X.textBaseline = 'middle';
  if (o.ls) X.letterSpacing = o.ls + 'px';
  X.globalAlpha = o.a ?? 1;
  if (o.stroke) { X.lineWidth = o.stroke; X.strokeStyle = o.sc || '#000'; X.lineJoin = 'round'; X.strokeText(s, x, y) }
  if (o.shadow) { X.shadowColor = o.shadow; X.shadowBlur = o.sb || 20 }
  X.fillStyle = o.col || '#fff'; X.fillText(s, x, y); X.restore();
}

// ------------- legendas palavra por palavra -------------
let CAPS = null;
function buildCaps() {
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = [] };
  CAPW.forEach((w, i) => { cur.push(w); const end = /[.,?!:;]$/.test(w[0]); const nx = CAPW[i + 1];
    if (end || cur.length >= 3 || (nx && nx[1] - w[2] > .35)) flush() }); flush();
  CAPS = out.map(ws => ({ t0: ws[0][1] - .05, t1: ws[ws.length - 1][2] + .25, ws }));
  for (let i = 0; i < CAPS.length - 1; i++) CAPS[i].t1 = Math.min(CAPS[i].t1, CAPS[i + 1].t0);
}
function captions(T, y = 935) {
  if (!CAPS) buildCaps(); const c = CAPS.find(c => T >= c.t0 && T < c.t1); if (!c) return;
  { const g = GS.find(g => g.at > c.t0 && g.at < c.t1), st = c.ws.map(w => w[1]);   // legenda nao atravessa uma pausa
    if (g && (T < g.at ? st[0] >= g.at - .02 : Math.max(...st) < g.at - .02)) return }
  X.save(); X.font = '900 62px Montserrat'; X.textBaseline = 'middle';
  const words = c.ws.map(w => w[0].toUpperCase()); const sp = 34; const wid = words.map(w => X.measureText(w).width); const tot = wid.reduce((a, b) => a + b, 0) + sp * (words.length - 1);
  let x = W / 2 - tot / 2; const pop = clamp((T - c.t0) / .12);
  words.forEach((w, i) => { const on = T >= c.ws[i][1] - .03 && T < (c.ws[i + 1] ? c.ws[i + 1][1] : c.t1);
    X.save(); X.translate(x + wid[i] / 2, y); const k = (on ? 1.08 : 1) * (.85 + .15 * back(pop)); X.scale(k, k);
    X.lineWidth = 12; X.strokeStyle = '#000'; X.lineJoin = 'round'; X.textAlign = 'center'; X.strokeText(w, 0, 0);
    X.fillStyle = on ? '#ffd83a' : '#ffffff'; X.fillText(w, 0, 0); X.restore(); x += wid[i] + sp });
  X.restore();
}

// ------------- moldura/projecao: o cenario visto pela camera virtual -------------
// cam: {x, y, z, r} -> x,y centro em pixels do cenario (2400x1350), z zoom (1 = cenario inteiro), r rotacao (graus)
function setCam(cam, shake = [0, 0]) {
  const s = (W / 2400) * cam.z; X.setTransform(1, 0, 0, 1, 0, 0);
  X.translate(W / 2 + shake[0], H / 2 + shake[1]); if (cam.r) X.rotate(cam.r * D2R); X.scale(s, s); X.translate(-cam.x, -cam.y);
}
function plateImg(n, layer = 'A', a = 1, f) { const p = PL[n]; const im = layer == 'A' ? (DOFK && p.Ad || p.A) : (DOFK && p.Bd || p.B); if (!im) { if (layer == 'A') { X.save(); X.fillStyle = '#4a4f58'; X.fillRect(0, 0, 2400, 1350); X.fillStyle = '#ccc'; X.font = '700 90px sans-serif'; X.fillText('[' + n + ']', 200, 300); X.restore() } return } X.save(); if (f) X.filter = f; X.globalAlpha = a; X.drawImage(im, 0, 0, 2400, 1350); X.restore() }
// oclusao com profundidade: a caixa so cobre quem esta ATRAS dela (o segmento camera -> pes/quadril/cabeca do
// personagem atravessa a caixa). occDepth(n, caixas) vai no campo occ do plano; drawShot aplica personagem a personagem.
function segBox(C, P, b) { let t0 = 0, t1 = 1; for (let k = 0; k < 3; k++) { const d = P[k] - C[k], lo = b[2 * k], hi = b[2 * k + 1];
  if (Math.abs(d) < 1e-9) { if (C[k] < lo || C[k] > hi) return false; continue } let ta = (lo - C[k]) / d, tb = (hi - C[k]) / d; if (ta > tb) [ta, tb] = [tb, ta];
  t0 = Math.max(t0, ta); t1 = Math.min(t1, tb); if (t0 > t1) return false } return true }
function boxFront(n, a, b) { const C = PL[n].cam.eye; if (!C || !a.at) return true; const z = a.z || 0, h = (CHARS[a.ch] || {}).creature ? .9 : 1.5;
  return [.25, h * .6, h].some(dz => segBox(C, [a.at[0], a.at[1], z + dz], b)) }
const occDepth = (n, boxes) => { const f = () => occBoxes(n, boxes); f.boxes = boxes; return f };
