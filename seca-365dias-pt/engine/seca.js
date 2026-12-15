// ===================== 365 DIAS SEM CHUVA: efeitos, cartelas e telas do episodio =====================
// Entra depois do cena.js (usa onQuad, scr, pop, bannerCard...) e antes dos arquivos dos dias.

// sprites (renderizados sozinhos no Blender, mesma camera do cenario): carro de som, baldes, ventilador, caminhao-pipa, carroca
SPRITES = { c1_rua: ['carsom'], c1_coz: ['baldes'], c1_quarto: ['fan'], c2_praca: ['pipa'], c2_fila: ['pipa'], c2_filarev: ['pipa'],
            l2_praca: ['carroca'], l4_praca: ['carroca'] };
// luz dos personagens: dia de sol forte (borda quente), fim de tarde laranja, ceu nublado
Object.assign(LIT, {
  sol:    { tint: '#fffaf0', amb: 1.02, rim: ['#fff0c8', -1, .26] },
  casa:   { tint: '#fff6ea', amb: 1.0, rim: ['#ffe2b0', 1, .2] },
  tarde:  { tint: '#ffd9b4', amb: .98, rim: ['#ff9a4a', 1, .55] },
  nublado: { tint: '#e6ecf4', amb: .96, rim: ['#dfe8ff', -1, .12] },
  noite:  { tint: '#b8c2e8', amb: .84, rim: ['#9db8ff', 1, .3] },
});
litFor = function (n) {
  if (/^l3_/.test(n)) return 'tarde';
  if (/^l4_/.test(n)) return /int/.test(n) ? 'casa' : 'nublado';
  if (/(sala|coz|quarto|casaze|merc|_int)/.test(n)) return 'casa';
  return 'sol';
};
var PLATE_GRADE = n => /^l4_/.test(n) ? 'saturate(.92) contrast(1.02)' : /^c3_/.test(n) ? 'saturate(.82) sepia(.12)' : /^(c2_|l2_)/.test(n) ? 'saturate(.98) sepia(.05)' : 'saturate(1.04)';

// ---------------- cartela do dia: folhinha (calendario de arrancar) ----------------
const DAY_SUB = { 1: 'O COMEÇO DA SECA', 7: 'O CALOR AUMENTA', 15: 'O RACIONAMENTO', 30: 'UM MÊS SEM CHUVA', 45: 'A FILA DO CAMINHÃO-PIPA', 60: 'O AÇUDE SECO',
  90: 'A DECISÃO', 120: 'A CHEGADA A LAGOA NOVA', 150: 'UMA NOVA ROTINA', 180: 'SEIS MESES DE SECA', 210: 'A VOLTA A SANTA ESPERANÇA', 240: 'A PIOR FASE',
  270: 'NOVE MESES', 300: 'DEZ MESES', 330: 'FALTAM 35 DIAS', 364: 'QUASE UM ANO', 365: 'A PRIMEIRA CHUVA' };
const DAY_LIST = Object.keys(DAY_SUB).map(Number);
function sunIcon(g, x, y, r, t = 0) {
  g.save(); g.translate(x, y); g.rotate(t * .4); outl(5); g.strokeStyle = INK; g.fillStyle = '#ffc21f';
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; g.beginPath(); g.moveTo(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25); g.lineTo(Math.cos(a + .16) * r * 1.75, Math.sin(a + .16) * r * 1.75); g.lineTo(Math.cos(a + .32) * r * 1.25, Math.sin(a + .32) * r * 1.25); g.closePath(); g.fill(); g.stroke() }
  g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(0, 0, r * 1.12, 0, 7); g.fill(); g.stroke(); g.restore();
}
function cloudIcon(g, x, y, r, col = '#d7dde8', rain = 0, t = 0) {
  g.save(); g.translate(x, y); outl(5);
  if (rain) { g.strokeStyle = '#3d8fe0'; g.lineWidth = 6; for (let i = 0; i < 4; i++) { const ph = ((t * 2 + i * .27) % 1); g.globalAlpha = 1 - ph; g.beginPath(); g.moveTo(-r * .9 + i * r * .6, r * .6 + ph * r * .9); g.lineTo(-r * 1.0 + i * r * .6, r * .9 + ph * r * .9); g.stroke() } g.globalAlpha = 1; outl(5) }
  g.fillStyle = col; g.beginPath(); for (const [dx, dy, rr] of [[-r * .7, r * .15, r * .55], [0, -r * .2, r * .75], [r * .7, r * .15, r * .55]]) { g.moveTo(dx + rr, dy); g.arc(dx, dy, rr, 0, 7) }
  g.rect(-r * .7, r * .1, r * 1.4, r * .6); g.fill(); g.stroke();
  g.fillStyle = col; g.fillRect(-r * .66, r * .02, r * 1.32, r * .64); g.beginPath(); g.moveTo(-r * 1.25, r * .7); g.lineTo(r * 1.25, r * .7); g.stroke(); g.restore();
}
// gota com o nivel d'agua (cheia no comeco, quase vazia no fim)
function dropIcon(g, x, y, r, lvl) {
  g.save(); g.translate(x, y); const path = () => { g.beginPath(); g.moveTo(0, -r * 1.35); g.bezierCurveTo(r * .5, -r * .6, r, -r * .1, r, r * .3); g.arc(0, r * .3, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .1, -r * .5, -r * .6, 0, -r * 1.35); g.closePath() };
  path(); g.fillStyle = '#f2ead8'; g.fill(); g.save(); path(); g.clip(); const top = r * 1.3 - lvl * r * 2.65; g.fillStyle = '#3d8fe0'; g.fillRect(-r * 1.2, top, r * 2.4, r * 3); g.fillStyle = 'rgba(255,255,255,.45)'; g.fillRect(-r * 1.2, top, r * 2.4, r * .12); g.restore();
  outl(5); path(); g.stroke(); g.restore();
}
// lt: tempo na pausa; d: duracao; num: dia
function dayCard(lt, d, num, o = {}) {
  const sub = o.sub ?? DAY_SUB[num] ?? '', prev = o.prev ?? DAY_LIST[DAY_LIST.indexOf(num) - 1];
  const out = clamp((lt - (d - .34)) / .34), inn = backOut(clamp(lt / .34));
  if (out >= 1) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  fill('#1a1208', .32 * clamp(lt / .25) * (1 - out));
  const cx = W / 2, cy = H * .47, cw = 560, ch = 640, age = clamp(num / 365), rain = num >= 365;
  const paper = rain ? '#fbfbf7' : `rgb(${Math.round(lerp(253, 243, age))},${Math.round(lerp(251, 226, age))},${Math.round(lerp(244, 186, age))})`;
  X.translate(cx, cy + (1 - inn) * 260 + out * 40); X.rotate(-.035 + out * .05); const sc = lerp(.7, 1, inn) * (1 - out * .15); X.scale(sc, sc); X.globalAlpha = 1 - out;
  // bloco de folhas (as de baixo aparecem pela borda)
  X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowOffsetY = 18;
  for (let i = 3; i >= 0; i--) { X.fillStyle = i ? '#e9e1cf' : paper; X.beginPath(); X.roundRect(-cw / 2 + i * 3, -ch / 2 + 60 + i * 7, cw, ch - 60, 18); X.fill(); X.shadowColor = 'transparent'; outl(7); X.stroke() }
  // cabecalho vermelho com argolas
  X.fillStyle = rain ? '#3d7fd0' : '#d8402f'; X.beginPath(); X.roundRect(-cw / 2, -ch / 2, cw, 118, [18, 18, 0, 0]); X.fill(); outl(8); X.stroke();
  for (const sx of [-1, 1]) { X.fillStyle = '#ddd'; X.beginPath(); X.arc(sx * 150, -ch / 2 + 4, 16, 0, 7); X.fill(); outl(5); X.stroke() }
  X.fillStyle = '#fff'; X.font = '900 38px Montserrat'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(rain ? 'CHOVEU!' : 'SEM CHUVA', 0, -ch / 2 + 64);
  // numero do dia
  X.fillStyle = INK; X.font = '400 92px Anton'; X.fillText('DIA', 0, -95);
  const nk = backOut(clamp((lt - .32) / .25)); X.save(); X.translate(0, 60); X.scale(nk, nk); X.font = '400 230px Anton'; X.fillText(String(num), 0, 0); X.restore();
  // circulo de caneta vermelha em volta do numero (desenhado a mao)
  const ck = clamp((lt - .55) / .4); if (ck > 0) { X.strokeStyle = 'rgba(214,40,40,.9)'; X.lineWidth = 9; X.lineCap = 'round'; X.beginPath();
    const n0 = String(num).length, rx = 70 + n0 * 52, a0 = -2.4; for (let i = 0; i <= 40 * ck; i++) { const a = a0 + i / 40 * 6.9, wob = 1 + Math.sin(i * .7) * .03; X.lineTo(Math.cos(a) * rx * wob, 60 + Math.sin(a) * 112 * wob) } X.stroke() }
  // subtitulo (letra de caneta) e icones
  if (sub) { X.fillStyle = rain ? '#2d6fc0' : '#b3261e'; X.font = '700 52px Caveat'; let fs = 52; while (X.measureText(sub).width > cw - 60 && fs > 30) { fs -= 2; X.font = `700 ${fs}px Caveat` } X.fillText(sub, 0, 232) }
  if (rain) cloudIcon(X, cw / 2 - 72, -ch / 2 + 172, 34, '#c9d2e2', 1, CLK); else sunIcon(X, cw / 2 - 70, -ch / 2 + 170, 26, CLK);
  dropIcon(X, -cw / 2 + 72, -ch / 2 + 176, 26, rain ? .25 : clamp(1 - num / 330, .04, 1));
  X.restore();
  // a folha do dia anterior sendo arrancada (sai voando para cima, girando)
  if (prev && lt < .7) {
    const k = clamp(lt / .7), e = k * k;
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1 - k; X.translate(cx + e * 520, cy - 40 - e * 620 + (1 - inn) * 260); X.rotate(.08 + e * 1.4); X.scale(1 - e * .3, 1 - e * .3);
    X.fillStyle = '#f7f1e2'; X.beginPath(); X.roundRect(-cw / 2, -ch / 2 + 118, cw, ch - 118, 14); X.fill(); outl(7); X.stroke();
    X.fillStyle = INK; X.font = '400 200px Anton'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(String(prev), 0, 70); X.restore();
  }
}

// ---------------- titulo do episodio ----------------
function epTitle365(lt, a = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.textAlign = 'center'; X.textBaseline = 'middle'; X.lineJoin = 'round';
  const part = (t0, fn) => { const k = clamp((lt - t0) / .25); if (k <= 0) return; X.save(); X.globalAlpha = a * Math.min(1, k * 2); fn(backOut(k)); X.restore() };
  part(0, k => { X.translate(W / 2 + Math.sin(lt * 30) * 7 * Math.exp(-lt * 3), 360); X.rotate(-.03); X.scale(1 + (1 - k) * .9, 1 + (1 - k) * .9);
    X.font = '400 300px Anton'; X.lineWidth = 62; X.strokeStyle = INK; X.strokeText('365', 0, 0);
    const g = X.createLinearGradient(0, -130, 0, 130); g.addColorStop(0, '#ffd23f'); g.addColorStop(1, '#ff7a1f'); X.fillStyle = g; X.fillText('365', 0, 0);
    X.strokeStyle = 'rgba(120,50,10,.55)'; X.lineWidth = 5; for (const [x0, y0, pts] of [[-190, -40, [[-150, 10], [-170, 50], [-140, 90]]], [40, -110, [[70, -60], [50, -20], [90, 30]]], [170, 20, [[200, 60], [180, 100]]]]) {   // rachaduras de terra seca
      X.beginPath(); X.moveTo(x0, y0); for (const [x, y] of pts) X.lineTo(x, y); X.stroke() } });
  part(.18, k => { X.translate(W / 2, 560); X.scale(1 + (1 - k) * .6, 1 + (1 - k) * .6); X.font = '400 150px Anton'; X.lineWidth = 34; X.strokeStyle = INK; X.strokeText('DIAS SEM CHUVA', 0, 0); X.fillStyle = '#ffffff'; X.fillText('DIAS SEM CHUVA', 0, 0) });
  part(.4, k => { X.translate(W / 2, 712); X.rotate(.02); X.scale(k, k); X.font = '900 58px Montserrat'; const s = 'SOBREVIVENDO NO NORDESTE', w = X.measureText(s).width + 80;
    X.fillStyle = '#ffd23f'; X.beginPath(); X.roundRect(-w / 2, -50, w, 100, 14); X.fill(); outl(8); X.stroke(); X.fillStyle = '#b3261e'; X.fillText(s, 0, 4) });
  X.restore();
}

// ---------------- sol, calor, poeira, chuva ----------------
// brilho do sol forte (coordenadas de tela)
function sunGlare(x, y, a = 1, r = 260) {
  if (a <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'lighter';
  let g = X.createRadialGradient(x, y, 0, x, y, r * 2.4); g.addColorStop(0, `rgba(255,248,214,${.85 * a})`); g.addColorStop(.18, `rgba(255,230,160,${.45 * a})`); g.addColorStop(1, 'rgba(255,200,120,0)');
  X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.translate(x, y); X.rotate(CLK * .05); X.fillStyle = `rgba(255,245,200,${.13 * a})`;
  for (let i = 0; i < 12; i++) { X.rotate(Math.PI / 6); X.beginPath(); X.moveTo(0, 0); X.lineTo(r * 3.2, -r * .14); X.lineTo(r * 3.2, r * .14); X.closePath(); X.fill() }
  X.globalCompositeOperation = 'source-over'; X.fillStyle = `rgba(255,252,235,${a})`; X.beginPath(); X.arc(0, 0, r * .34, 0, 7); X.fill(); X.restore();
}
// ar quente: tom quente na tela e ondas subindo do chao (de desenho)
function heatFX(T, a = 1, yH = H * .62) {
  if (a <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(255,190,90,${.05 * a})`); g.addColorStop(1, `rgba(255,140,40,${.12 * a})`); X.fillStyle = g; X.fillRect(0, 0, W, H);
  X.strokeStyle = `rgba(255,250,235,${.28 * a})`; X.lineWidth = 3; X.lineCap = 'round';
  for (let i = 0; i < 9; i++) { const u = ((T * .35 + hsh(i * 3.1)) % 1), x0 = hsh(i * 7.7) * W, y0 = yH + 120 - u * 260; X.globalAlpha = Math.sin(u * Math.PI);
    X.beginPath(); for (let k = 0; k <= 12; k++) { const x = x0 + k * 14, y = y0 + Math.sin(k * .9 + T * 5 + i) * 6; k ? X.lineTo(x, y) : X.moveTo(x, y) } X.stroke() }
  X.restore();
}
// tracinhos de calor saindo de uma cabeca (comedia)
function hotMarks(x, y, T, a = 1, s = 1) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = `rgba(255,120,40,${.85 * a})`; X.lineWidth = 6 * s; X.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const u = ((T * .9 + i / 3) % 1), px = x + (i - 1) * 34 * s, py = y - u * 80 * s; X.globalAlpha = a * Math.sin(u * Math.PI);
    X.beginPath(); for (let k = 0; k <= 6; k++) { const yy = py - k * 7 * s, xx = px + Math.sin(k * 1.3 + T * 8 + i) * 7 * s; k ? X.lineTo(xx, yy) : X.moveTo(xx, yy) } X.stroke() }
  X.restore();
}
// poeira levada pelo vento (particulas e redemoinhos); wind > 0 para a direita
function dustFX(T, a = 1, wind = 1, n = 70) {
  if (a <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; i < n; i++) { const sp = 120 + hsh(i * 1.3) * 260, x = ((hsh(i * 4.7) * W + T * sp * wind) % (W + 200) + W + 200) % (W + 200) - 100, y = H * (.35 + hsh(i * 2.9) * .65) + Math.sin(T * 1.5 + i) * 18;
    const r = 2 + hsh(i * 9.1) * 5; X.fillStyle = `rgba(214,170,110,${(.25 + hsh(i) * .35) * a})`; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill() }
  X.fillStyle = `rgba(222,180,120,${.10 * a})`; X.fillRect(0, 0, W, H);   // ar empoeirado
  X.restore();
}
// chuva: k = intensidade 0..1; gotas riscando, respingos no chao e ar molhado
function rainFX(T, k, o = {}) {
  if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  X.fillStyle = `rgba(80,100,135,${.14 * k})`; X.fillRect(0, 0, W, H);
  const n = Math.round(40 + 340 * k), sl = o.slant ?? .18; X.strokeStyle = `rgba(225,235,255,${.55})`; X.lineCap = 'round';
  for (let i = 0; i < n; i++) { const sp = 1500 + hsh(i * 3.3) * 700, L = 34 + hsh(i * 5.1) * 40, x0 = hsh(i * 1.7) * (W + 300) - 150, ph = hsh(i * 7.3) * (H + 200);
    const y = ((ph + T * sp) % (H + 200)) - 100, x = x0 + y * sl; X.lineWidth = 2 + hsh(i * 2.2) * 2; X.globalAlpha = .35 + hsh(i * 4.4) * .45;
    X.beginPath(); X.moveTo(x, y); X.lineTo(x + L * sl, y + L); X.strokeStyle = 'rgba(55,75,105,.32)'; X.lineWidth += 2.5; X.stroke(); X.strokeStyle = 'rgba(225,235,255,.55)'; X.lineWidth -= 2.5; X.stroke() }
  // respingos (aneis que abrem no chao)
  const ns = Math.round(10 + 50 * k), yg = o.ground ?? H * .62;
  X.strokeStyle = 'rgba(235,242,255,.8)'; X.lineWidth = 2.5;
  for (let i = 0; i < ns; i++) { const per = .45 + hsh(i * 3.7) * .4, u = ((T / per + hsh(i * 9.9)) % 1), cyc = Math.floor(T / per + hsh(i * 9.9));
    const x = hsh(i * 13.1 + cyc * 1.7) * W, y = yg + hsh(i * 5.3 + cyc * 2.3) * (H - yg); X.globalAlpha = (1 - u) * .8;
    X.beginPath(); X.ellipse(x, y, 6 + u * 26, (6 + u * 26) * .3, 0, 0, 7); X.stroke() }
  X.restore();
}
// gotas grossas caindo uma a uma no chao seco (primeiros pingos): manchas escuras que ficam
function firstDrops(T, t0, ptsFn) {
  const L = ptsFn(); X.save();
  for (let i = 0; i < L.length; i++) { const [x, y, ti, r] = L[i]; const u = T - t0 - ti; if (u < -.3) continue;
    if (u < 0) { X.strokeStyle = 'rgba(230,240,255,.85)'; X.lineWidth = 4; X.beginPath(); X.moveTo(x, y + u * 1800 - 40); X.lineTo(x, y + u * 1800); X.stroke(); continue }
    X.fillStyle = 'rgba(80,50,30,.45)'; X.beginPath(); X.ellipse(x, y, r * Math.min(1, .4 + u * 4), r * .38 * Math.min(1, .4 + u * 4), 0, 0, 7); X.fill();
    if (u < .3) { X.strokeStyle = `rgba(235,242,255,${1 - u / .3})`; X.lineWidth = 3; X.beginPath(); X.ellipse(x, y, r * (1 + u * 6), r * .35 * (1 + u * 6), 0, 0, 7); X.stroke() } }
  X.restore();
}
// nuvenzinha de algodao (Dia 330) e nuvens de chuva chegando
function cloudPuff(x, y, s = 1, a = 1, col = '#ffffff') {
  if (a <= 0) return; X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s); outl(5); X.fillStyle = col;
  X.beginPath(); for (const [dx, dy, r] of [[-38, 6, 26], [-12, -14, 34], [22, -6, 28], [44, 8, 20]]) { X.moveTo(dx + r, dy); X.arc(dx, dy, r, 0, 7) } X.fill(); X.stroke();
  X.fillStyle = col; X.beginPath(); for (const [dx, dy, r] of [[-38, 6, 24], [-12, -14, 32], [22, -6, 26], [44, 8, 18]]) { X.moveTo(dx + r, dy); X.arc(dx, dy, r, 0, 7) } X.fill();
  X.fillRect(-56, 4, 110, 24); X.beginPath(); X.moveTo(-64, 28); X.lineTo(64, 28); X.stroke(); X.restore();
}
// clarao de relampago (o trovao vem no som)
function lightning(T, tt, a = 1) { const u = T - tt; if (u < 0 || u > .5) return; const k = (u < .06 ? 1 : u < .12 ? .3 : u < .18 ? .8 : 1 - (u - .18) / .32) * a; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = `rgba(235,240,255,${.5 * Math.max(0, k)})`; X.fillRect(0, 0, W, H); X.restore() }
// ondas de som saindo do radio/TV
function radioWaves(x, y, T, a = 1, s = 1, chiado = 0) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.strokeStyle = INK; X.lineCap = 'round';
  for (let i = 0; i < 3; i++) { const u = ((T * 1.2 + i / 3) % 1); X.globalAlpha = a * (1 - u); X.lineWidth = 5 * s;
    for (const sd of [-1, 1]) { X.beginPath(); X.arc(x, y, (24 + u * 60) * s, sd > 0 ? -.6 : Math.PI - .6 + 0, sd > 0 ? .6 : Math.PI + .6); X.stroke() } }
  if (chiado) { X.globalAlpha = a * chiado; X.lineWidth = 3 * s; for (let i = 0; i < 4; i++) { const xx = x + (hsh(Math.floor(T * 12) + i) - .5) * 140 * s, yy = y - 40 * s - hsh(i * 3 + Math.floor(T * 12)) * 40 * s; X.beginPath(); X.moveTo(xx, yy); X.lineTo(xx + 8 * s, yy - 10 * s); X.lineTo(xx + 2 * s, yy - 12 * s); X.lineTo(xx + 10 * s, yy - 22 * s); X.stroke() } }
  X.restore();
}

// ---------------- telas e quadros no cenario ----------------
// TV de tubo da sala (set_cidade.py, tv_tubo em 497.4, 4.15, .91): telejornal da estiagem
const TV1 = { x: 497.4, y: 3.83, z: .93, w: .6, h: .44 };
function tvNews(n, T, on = 1) {
  const { x, y, z, w, h } = TV1;
  onQuad(n, [x - w / 2, y, z + h / 2], [x + w / 2, y, z + h / 2], [x - w / 2, y, z - h / 2], 320, 236, (g, W_, H_) => {
    if (on <= 0) { g.fillStyle = '#0d0f14'; g.fillRect(0, 0, W_, H_); return }
    const bg = g.createLinearGradient(0, 0, 0, H_); bg.addColorStop(0, '#f2a04a'); bg.addColorStop(1, '#c4582a'); g.fillStyle = bg; g.fillRect(0, 0, W_, H_);
    sunIcon(g, W_ * .78, H_ * .28, 18, T);   // o sol ao fundo do estudio
    g.fillStyle = '#7a3a1a'; g.beginPath(); g.moveTo(0, H_ * .62); for (let i = 0; i <= 8; i++) g.lineTo(i * W_ / 8, H_ * .62 + Math.sin(i * 1.7) * 6); g.lineTo(W_, H_); g.lineTo(0, H_); g.fill();
    g.save(); g.translate(W_ * .3, H_ * .98); const s = W_ / 720; g.scale(s, s);   // a reporter no estudio
    drawChar(g, 'reporter', pose(POSE.explain ? POSE.explain() : POSE.idle(), { ex: 'stern', turn: .1, mouth: spkAt(T) == 'reporter' ? lip(T, 1) : 0 }), T, { seed: 4, noShadow: 1 }); g.restore();
    g.fillStyle = '#e8322f'; g.fillRect(0, H_ - 62, W_, 34); g.fillStyle = '#fff'; g.font = '900 17px Montserrat'; g.textAlign = 'left'; g.fillText('ESTIAGEM PREOCUPA O NORDESTE', 10, H_ - 39);
    g.fillStyle = '#ffd166'; g.fillRect(0, H_ - 28, W_, 28); g.fillStyle = '#16365e'; g.font = '800 14px Montserrat';
    const msg = 'PREVISÃO: SEM CHUVA NOS PRÓXIMOS MESES  •  ECONOMIZE ÁGUA  •  ', off = (T * 50) % 470; g.fillText(msg + msg, 8 - off, H_ - 9);
    g.fillStyle = '#e8322f'; g.beginPath(); g.roundRect(10, 10, 66, 22, 4); g.fill(); g.fillStyle = '#fff'; g.font = '900 13px Montserrat'; g.fillText('AO VIVO', 17, 26);
    g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(0, 0, W_, H_ / 2); for (let i = 0; i < H_; i += 4) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, i, W_, 1.5) }   // linhas de tubo
    if (on < 1) { g.fillStyle = `rgba(10,10,14,${1 - on})`; g.fillRect(0, 0, W_, H_) }
  });
}
// folhinha da parede (quarto e casa de Lagoa Nova): contagem de dias sem chuva
const FOLH = { quarto: { x: 521.6, y: 2.985, z: 1.9, w: .4, h: .52 }, sala: { x: 496.0, y: 4.545, z: 1.85, w: .42, h: .55 }, lagoa: { x: 500.5, y: 3.355, z: 1.75, w: .42, h: .55 } };
function folhinha(n, which, num) {
  const f = FOLH[which]; onQuad(n, [f.x - f.w / 2, f.y, f.z + f.h / 2], [f.x + f.w / 2, f.y, f.z + f.h / 2], [f.x - f.w / 2, f.y, f.z - f.h / 2], 100, 130, (g, w, h) => {
    g.fillStyle = '#fbf6ea'; g.fillRect(0, 0, w, h); g.fillStyle = num >= 365 ? '#3d7fd0' : '#d8402f'; g.fillRect(0, 0, w, 32); g.fillStyle = '#fff'; g.font = '900 12px Montserrat'; g.textAlign = 'center'; g.fillText(num >= 365 ? 'CHOVEU!' : 'SEM CHUVA', w / 2, 21);
    g.fillStyle = INK; g.font = '400 64px Anton'; g.fillText(String(num), w / 2, 100); g.strokeStyle = 'rgba(214,40,40,.85)'; g.lineWidth = 4; g.beginPath(); g.ellipse(w / 2, 78, 40, 32, 0, 0, 7); g.stroke() });
}
// cartaz do racionamento no poste em frente a casa do Gabriel (rua, poste em x 1)
function racionamento(n, a = 1) {
  if (a <= 0) return; X.save(); X.globalAlpha = a;
  onQuad(n, [.78, 8.36, 2.0], [1.22, 8.36, 2.0], [.78, 8.36, 1.42], 110, 145, (g, w, h) => {
    g.fillStyle = '#fffdf3'; g.fillRect(0, 0, w, h); g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(1, 1, w - 2, h - 2);
    g.fillStyle = '#d8402f'; g.fillRect(0, 0, w, 34); g.fillStyle = '#fff'; g.font = '900 18px Montserrat'; g.textAlign = 'center'; g.fillText('ATENÇÃO!', w / 2, 24);
    g.fillStyle = INK; g.font = '900 13px Montserrat'; ['RACIONAMENTO', 'DE ÁGUA', '', 'PREFEITURA DE', 'SANTA ESPERANÇA'].forEach((s, i) => g.fillText(s, w / 2, 58 + i * 18));
    g.fillStyle = '#3d8fe0'; g.beginPath(); g.moveTo(w / 2, 102); g.quadraticCurveTo(w / 2 + 10, 116, w / 2, 122); g.quadraticCurveTo(w / 2 - 10, 116, w / 2, 102); g.fill() });
  X.restore();
}
// lousa de preco da banca da feira (Dia 30): o preco da melancia riscado e aumentado
const LOUSA = { x: 1023.1, y: .96, z: 1.1, w: .5, h: .36 };
function lousaPreco(n, k) {
  const { x, y, z, w, h } = LOUSA; onQuad(n, [x - w / 2, y, z + h / 2], [x + w / 2, y, z + h / 2], [x - w / 2, y, z - h / 2], 150, 108, (g, W_, H_) => {
    g.fillStyle = '#20382c'; g.fillRect(0, 0, W_, H_); g.fillStyle = '#f4f1e6'; g.font = '700 22px Caveat'; g.textAlign = 'center'; g.fillText('MELANCIA', W_ / 2, 28);
    g.font = '700 34px Caveat'; g.fillText('R$ 5', W_ / 2 - 34, 72);
    if (k > 0) { g.strokeStyle = '#ff6b5a'; g.lineWidth = 4; g.beginPath(); g.moveTo(W_ / 2 - 70, 70); g.lineTo(W_ / 2 - 70 + 76 * clamp(k * 2), 58); g.stroke() }
    if (k > .5) { g.fillStyle = '#ffd23f'; g.font = '700 38px Caveat'; g.globalAlpha = clamp((k - .5) * 3); g.fillText('R$ 15', W_ / 2 + 40, 92) } });
}
// foto da familia num dia de chuva (insert em tela cheia): mao segurando a foto
function photoInsert(lt, d, o = {}) {
  const a = clamp(lt / .3) * (1 - clamp((lt - d + .3) / .3)); if (a <= 0) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); fill('#1c140c', .55 * a); X.globalAlpha = a;
  const s = 1 + (o.push ?? .06) * eio(clamp(lt / d)); X.translate(W / 2, H / 2 + 20); X.rotate(-.04 + Math.sin(lt * .8) * .01); X.scale(s, s);
  X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowOffsetY = 20; X.fillStyle = '#fbf6ea'; X.beginPath(); X.roundRect(-430, -300, 860, 600, 10); X.fill(); X.shadowColor = 'transparent'; outl(8); X.stroke();
  X.save(); X.beginPath(); X.rect(-400, -270, 800, 470); X.clip(); X.translate(-400, -270); fotoFamilia(X, 0, 0, 800, 470); X.restore(); outl(6); X.strokeRect(-400, -270, 800, 470);
  if (o.sepia) { X.globalCompositeOperation = 'multiply'; X.fillStyle = 'rgba(255,226,180,.55)'; X.fillRect(-430, -300, 860, 600); X.globalCompositeOperation = 'source-over' }
  X.fillStyle = '#5a4630'; X.font = '700 40px Caveat'; X.textAlign = 'center'; X.fillText(o.caption ?? 'nós três, no dia da chuva', 0, 250);
  // polegares segurando
  for (const sd of [-1, 1]) { X.fillStyle = '#f3e6d6'; X.beginPath(); X.ellipse(sd * 380, 290, 44, 70, sd * .4, 0, 7); X.fill(); outl(6); X.stroke() }
  X.restore();
}
// caixa d'agua vista de cima (Dia 7): Dona Lucia levanta a tampa e o nivel esta baixo
function caixaInsert(lt, d, lvl) {
  const a = clamp(lt / .25) * (1 - clamp((lt - d + .25) / .25)); if (a <= 0) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; fill('#2a6fb8', 1);
  const cx = W / 2, cy = H / 2 + 30, R0 = 470, s = 1 + .05 * eio(clamp(lt / d)); X.translate(cx, cy); X.scale(s, s);
  X.fillStyle = '#1f5fa8'; X.beginPath(); X.arc(0, 0, R0, 0, 7); X.fill(); outl(12); X.stroke();
  X.fillStyle = '#174b86'; X.beginPath(); X.arc(0, 0, R0 * .93, 0, 7); X.fill();
  const r = R0 * (.42 + .45 * lvl); X.fillStyle = '#4aa3e8'; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); outl(5); X.stroke();
  X.strokeStyle = 'rgba(255,255,255,.55)'; X.lineWidth = 4; for (let i = 0; i < 3; i++) { const u = ((CLK * .5 + i / 3) % 1); X.globalAlpha = a * (1 - u); X.beginPath(); X.arc(-r * .2, r * .1, r * (.15 + u * .7), 0, 7); X.stroke() } X.globalAlpha = a;
  X.strokeStyle = 'rgba(255,255,255,.35)'; X.lineWidth = 6; X.setLineDash([22, 16]); X.beginPath(); X.arc(0, 0, R0 * .88, 0, 7); X.stroke(); X.setLineDash([]);   // marca do nivel de antes
  X.fillStyle = '#fff'; X.font = '700 46px Caveat'; X.textAlign = 'center'; X.fillText('nível de antes', 0, -R0 * .88 + 54);
  X.restore();
}
// fim: fade lento para o preto, com o titulo pequeno
function endFade(lt, d) { const k = clamp((lt - (d - 3.2)) / 3.0); fill('#000', eio(k)) }
