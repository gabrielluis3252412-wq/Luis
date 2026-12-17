// ===================== EFEITOS DE COMEDIA E LEGENDAS (100 dias no supermercado) =====================
// Tudo desenhado na tela (coordenadas 1920x1080) depois do quadro, no estilo da referencia: contorno preto, cores chapadas.
const outl = (w = 6) => { X.lineWidth = w; X.strokeStyle = INK; X.lineJoin = 'round'; X.lineCap = 'round' };
// ---- coracao (forma) ----
function heartPath(g, s) { g.beginPath(); g.moveTo(0, s * .35); g.bezierCurveTo(-s * 1.1, -s * .25, -s * .55, -s * 1.05, 0, -s * .45); g.bezierCurveTo(s * .55, -s * 1.05, s * 1.1, -s * .25, 0, s * .35); g.closePath() }
// coracoes subindo em volta de um ponto da tela (cx, cy), por 'k' (0..1 de intensidade)
function heartsFX(t, cx, cy, k = 1, o = {}) {
  const n = o.n || 14, R0 = o.r || 260;
  for (let i = 0; i < n; i++) {
    const life = 1.8 + hsh(i * 3.3) * 1.2, ph = ((t + hsh(i * 7.1) * life) % life) / life;
    const ang = o.side ? (i % 2 ? 0 : Math.PI) + (hsh(i * 1.7) - .5) * 1.1 : hsh(i * 1.7) * Math.PI * 2, rr = R0 * (o.side ? .75 + hsh(i * 5.3) * .5 : .45 + hsh(i * 5.3) * .7);   // side: so dos lados (nao cobre o rosto)
    const x = cx + Math.cos(ang) * rr + Math.sin(t * 2 + i) * 18, y = cy + Math.sin(ang) * rr * .55 - ph * 220;
    const s = (18 + hsh(i * 9.1) * 22) * (ph < .15 ? backOut(ph / .15) : 1) * (o.s || 1), a = k * (ph > .75 ? (1 - ph) / .25 : 1);
    if (a <= .01) continue;
    X.save(); X.translate(x, y); X.rotate(Math.sin(t * 3 + i) * .3); X.globalAlpha = a;
    heartPath(X, s); X.fillStyle = ['#ff4d8d', '#ff7aa8', '#e8325f', '#ff9ec0'][i % 4]; X.fill(); outl(4); X.stroke();
    X.fillStyle = 'rgba(255,255,255,.7)'; X.beginPath(); X.ellipse(-s * .35, -s * .45, s * .16, s * .1, -.6, 0, 7); X.fill(); X.restore();
  }
}
// petalas de rosa caindo pela tela inteira
function petalsFX(t, k = 1, n = 26) {
  for (let i = 0; i < n; i++) {
    const sp = 140 + hsh(i * 2.1) * 120, y = ((t * sp + hsh(i * 4.4) * 1300) % 1300) - 110, x = hsh(i * 8.8) * 2000 - 40 + Math.sin(t * 1.4 + i) * 60;
    X.save(); X.translate(x, y); X.rotate(t * (1 + hsh(i) * 2) + i); X.scale(1, .55 + .45 * Math.sin(t * 3 + i)); X.globalAlpha = k * .95;
    X.fillStyle = ['#ff6f9c', '#ff8fb1', '#e94a7a'][i % 3]; X.beginPath(); X.ellipse(0, 0, 16, 10, 0, 0, 7); X.fill(); outl(2.5); X.stroke(); X.restore();
  }
}
// brilhinhos (estrelas de 4 pontas)
function sparkle(x, y, s, a = 1) { X.save(); X.translate(x, y); X.globalAlpha = a; X.fillStyle = '#fff6b0'; X.beginPath();
  for (let i = 0; i < 8; i++) { const r = i % 2 ? s * .28 : s, an = i * Math.PI / 4; X.lineTo(Math.cos(an) * r, Math.sin(an) * r) } X.closePath(); X.fill(); outl(2.5); X.stroke(); X.restore() }
// gota de suor ao lado da cabeca (posicao na tela do cenario: depois do setCam)
function sweatDrop(x, y, s = 1, t = 0) { const dy = (t % 1) * 30 * s; X.save(); X.translate(x, y + dy); X.scale(s, s); X.globalAlpha = 1 - clamp(((t % 1) - .7) / .3);
  X.fillStyle = '#7fd3ff'; X.beginPath(); X.moveTo(0, -22); X.bezierCurveTo(14, 0, 14, 16, 0, 16); X.bezierCurveTo(-14, 16, -14, 0, 0, -22); X.fill(); outl(3.5); X.stroke();
  X.fillStyle = '#fff'; X.beginPath(); X.ellipse(-4, 4, 3, 5, 0, 0, 7); X.fill(); X.restore() }
// linhas de velocidade (zoom de susto): raios do centro, somem em ~.35 s
function speedLines(t, a = 1, cx = W / 2, cy = H / 2, col = '#ffffff') {
  if (a <= 0) return; X.save(); X.globalAlpha = a;
  for (let i = 0; i < 46; i++) { const an = hsh(i * 3.7) * Math.PI * 2, r0 = 330 + hsh(i * 1.3 + Math.floor(t * 20)) * 250, r1 = 1300;
    X.strokeStyle = i % 3 ? col : 'rgba(20,20,24,.85)'; X.lineWidth = 3 + hsh(i) * 8; X.beginPath(); X.moveTo(cx + Math.cos(an) * r0, cy + Math.sin(an) * r0 * .7); X.lineTo(cx + Math.cos(an) * r1, cy + Math.sin(an) * r1 * .7); X.stroke() }
  X.restore() }
// marcas de impacto ("!") em volta da cabeca
function shockMarks(x, y, a = 1, s = 1) { X.save(); X.globalAlpha = a; X.translate(x, y); X.scale(s, s); outl(6);
  for (const [dx, dy, r] of [[-120, -40, -.5], [-95, -110, -.2], [100, -100, .25], [125, -30, .5]]) { X.save(); X.translate(dx, dy); X.rotate(r); X.beginPath(); X.moveTo(0, -24); X.lineTo(0, 10); X.stroke(); X.restore() }
  X.restore() }

// ---- transicao dos dias: a etiquetadora carimba "DIA N" e a plaquinha amarela de oferta entra embaixo ----
function labelGun(x, y, s, rec) {   // etiquetadora de preco (laranja), bico para a esquerda
  X.save(); X.translate(x + rec * 26, y); X.scale(s, s); outl(7);
  X.fillStyle = '#9aa1ab'; X.beginPath(); X.moveTo(40, 40); X.lineTo(95, 175); X.lineTo(150, 165); X.lineTo(112, 30); X.closePath(); X.fill(); X.stroke();   // cabo
  X.fillStyle = '#ff8a1f'; X.beginPath(); X.roundRect(-150, -70, 300, 125, 34); X.fill(); X.stroke();   // corpo
  X.fillStyle = '#ffb347'; X.beginPath(); X.roundRect(-128, -58, 210, 36, 16); X.fill();
  X.fillStyle = '#fff'; X.beginPath(); X.roundRect(-118, -12, 150, 44, 8); X.fill(); X.stroke();   // visor
  X.fillStyle = INK; X.font = '900 26px Montserrat'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('R$ 0,00', -43, 11);
  X.fillStyle = '#e8e8ea'; X.beginPath(); X.moveTo(-150, -20); X.lineTo(-205, -6); X.lineTo(-205, 26); X.lineTo(-150, 36); X.closePath(); X.fill(); X.stroke();   // bico
  X.fillStyle = '#d9d9de'; X.beginPath(); X.arc(70, 120 - rec * 18, 22, 0, 7); X.fill(); X.stroke();   // gatilho
  X.restore();
}
function dayStamp(lt, d, num, sub) {
  const cx = W / 2, cy = H * .43, out = clamp((lt - (d - .32)) / .32);
  // a etiquetadora entra pela direita, carimba em .42 s e sai
  const gx = lt < .42 ? lerp(W + 380, cx + 300, eio(clamp(lt / .42))) : lerp(cx + 300, W + 420, eio(clamp((lt - .78) / .45)));
  const rec = lt > .42 && lt < .62 ? Math.sin((lt - .42) / .2 * Math.PI) : 0;
  if (lt > .42) {   // etiqueta
    const k = backOut(clamp((lt - .42) / .16)) * (1 + out * .25);
    X.save(); X.globalAlpha = 1 - out; X.translate(cx, cy); X.rotate(-.05); X.scale(k, k);
    X.shadowColor = 'rgba(0,0,0,.35)'; X.shadowOffsetY = 14; X.shadowBlur = 0;
    X.fillStyle = '#fff'; X.beginPath(); X.roundRect(-330, -135, 660, 270, 30); X.fill(); X.shadowColor = 'transparent';
    outl(10); X.stroke();
    X.fillStyle = '#ff8a1f'; X.beginPath(); X.roundRect(-330, -135, 660, 58, [30, 30, 0, 0]); X.fill(); outl(10); X.beginPath(); X.moveTo(-330, -77); X.lineTo(330, -77); X.stroke();
    X.fillStyle = '#fff'; X.font = '900 34px Montserrat'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText('★  SOBREVIVÊNCIA  ★', 0, -105);
    X.fillStyle = INK; X.font = '400 190px Anton'; X.fillText('DIA ' + num, 0, 40);
    for (let i = -5; i <= 5; i++) { X.fillStyle = '#f2f2f2'; X.beginPath(); X.arc(i * 60, 135, 9, Math.PI, 0); X.fill() }   // serrilhado de etiqueta
    X.restore();
  }
  if (lt > .7 && sub) {   // plaquinha amarela de oferta com o subtitulo
    const k = backOut(clamp((lt - .7) / .2)), y = cy + 220 + (1 - k) * 140;
    X.save(); X.globalAlpha = (1 - out) * clamp((lt - .7) / .08); X.translate(cx, y); X.rotate(.035);
    X.font = '900 56px Montserrat'; const w = X.measureText(sub).width + 90;
    X.fillStyle = '#ffd21f'; X.beginPath(); X.roundRect(-w / 2, -50, w, 100, 14); X.fill(); outl(8); X.stroke();
    X.fillStyle = '#d7263d'; X.textAlign = 'center'; X.textBaseline = 'middle'; X.fillText(sub, 0, 4); X.restore();
  }
  if (gx < W + 400) labelGun(gx, cy - 30, 1.05, rec);
  if (lt > .42 && lt < .6) { X.save(); X.globalAlpha = 1 - (lt - .42) / .18; X.strokeStyle = '#fff'; X.lineWidth = 8; X.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2, r = 360 + (lt - .42) * 900; X.beginPath(); X.moveTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r * .55); X.lineTo(cx + Math.cos(an) * (r + 70), cy + Math.sin(an) * (r + 70) * .55); X.stroke() } X.restore() }
}

// ---- legendas no estilo da referencia: 1 ou 2 palavras por vez, grandes, brancas, contorno preto grosso ----
let CAPS2 = null;
function buildCaps2() {
  const out = []; let cur = [];
  const flush = () => { if (cur.length) out.push(cur); cur = [] };
  CAPW.forEach((w, i) => {
    if (w[3] == 'narr' && typeof CAP_NARR != 'undefined' && !CAP_NARR) return;
    cur.push(w); const nx = CAPW[i + 1], txt = cur.map(x => x[0]).join(' ');
    const end = /[.,?!:;…]$/.test(w[0]) || !nx || nx[3] != w[3] || nx[1] - w[2] > .3;
    if (end || cur.length >= 2 || txt.length >= 9 || (nx && (txt + ' ' + nx[0]).length > 13)) flush();
  }); flush();
  CAPS2 = out.map(ws => ({ t0: ws[0][1] - .04, t1: ws[ws.length - 1][2] + .12, txt: ws.map(w => w[0]).join(' ') }));
  for (let i = 0; i < CAPS2.length - 1; i++) CAPS2[i].t1 = Math.min(Math.max(CAPS2[i].t1, CAPS2[i + 1].t0 - .25), CAPS2[i + 1].t0);
}
captions = function (T, y = 880) {
  if (!CAPS2) buildCaps2(); const c = CAPS2.find(c => T >= c.t0 && T < c.t1); if (!c) return;
  const g = GS.find(g => g.at > c.t0 && g.at < c.t1); if (g && T >= g.at - .02) return;   // nao atravessa pausa
  let s = c.txt; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  let fs = 96; X.font = `900 ${fs}px Montserrat`; let w = X.measureText(s).width; if (w > 1500) { fs *= 1500 / w; X.font = `900 ${fs}px Montserrat` }
  const k = .78 + .22 * backOut(clamp((T - c.t0) / .11));
  X.translate(W / 2, y); X.scale(k, k); X.textAlign = 'center'; X.textBaseline = 'middle';
  X.lineJoin = 'round'; X.miterLimit = 2;
  X.fillStyle = 'rgba(0,0,0,.35)'; X.lineWidth = 20; X.strokeStyle = 'rgba(0,0,0,.35)'; X.strokeText(s, 0, 7);
  X.lineWidth = 18; X.strokeStyle = '#0c0c0f'; X.strokeText(s, 0, 0);
  X.fillStyle = '#ffffff'; X.fillText(s, 0, 0); X.restore();
};
