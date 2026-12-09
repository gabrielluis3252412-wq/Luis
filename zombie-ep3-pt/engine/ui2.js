// ===================== TELAS E EFEITOS DO EPISODIO 2 =====================
// caderno (nomes, datas, locais, codigos; MARGARET CARTER circulado), tela de chamada, ondas de radio, luzes de
// emergencia piscando, luzes do centro acendendo, holofotes, estatica, lembranca em sepia, cartela de data.

// ---- caderno aberto em close (duas paginas, letra apressada); o: {k (abertura 0..1), lines (quantas linhas ja visiveis),
//      hl (destaque do nome 0..1), zoom, dx, dy}
const NB_L = [
  ['14/10  ·  SETOR 3  ·  ESCOLA CENTRAL', 'R. ALVES — 41 — B', 'J. MENDES — 37 — C', 'T. NAKAMURA — 29 — A', 'L. OKAFOR — 52 — C', 'COD. 7-K / TRANSP. 02'],
  ['15/10  ·  PONTE NORTE  ·  HOSPITAL', 'S. RIVERA — 33 — B', 'MARGARET CARTER — 64 — C', 'D. PRICE — 45 — A', 'H. COLE — 58 — C', 'COD. 9-X / TRANSP. 03'],
];
function notebookUI(T, lt, o = {}) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const z = o.zoom || 1; X.translate(W / 2 + (o.dx || 0), 560 + (o.dy || 0)); X.rotate(o.rot ?? .02); X.scale(z, z);
  const k = clamp(o.k ?? 1);
  X.shadowColor = 'rgba(0,0,0,.55)'; X.shadowBlur = 50; X.shadowOffsetY = 20;
  X.fillStyle = '#3d1c17'; rrect(-640, -370, 1280, 740, 18); X.fill(); X.shadowColor = 'transparent';   // capa
  for (const s of [-1, 1]) {   // paginas
    if (s < 0 && k < 1) { X.save(); X.scale(lerp(-1, 1, k), 1) }
    X.fillStyle = '#efe7d0'; X.beginPath(); X.moveTo(0, -350); X.lineTo(s * 615, -352); X.lineTo(s * 618, 352); X.lineTo(0, 350); X.closePath(); X.fill();
    const g = X.createLinearGradient(0, 0, s * 140, 0); g.addColorStop(0, 'rgba(90,70,40,.28)'); g.addColorStop(1, 'rgba(90,70,40,0)'); X.fillStyle = g; X.fill();
    X.strokeStyle = 'rgba(120,140,190,.28)'; X.lineWidth = 2; for (let i = 0; i < 11; i++) { X.beginPath(); X.moveTo(s * 40, -280 + i * 58); X.lineTo(s * 595, -280 + i * 58); X.stroke() }
    if (s < 0 && k < 1) { X.restore(); }
  }
  X.strokeStyle = 'rgba(60,40,20,.5)'; X.lineWidth = 4; X.beginPath(); X.moveTo(0, -350); X.lineTo(0, 350); X.stroke();
  if (k > .95) {
    X.textAlign = 'left'; let n = 0; const tot = o.lines ?? 99;
    NB_L.forEach((col, ci) => col.forEach((s, i) => { n++; if (n > tot) return; const x = ci ? 50 : -585, y = -300 + i * 100 + (i ? 30 : 0);
      const isM = s.startsWith('MARGARET'); X.font = (i == 0 ? '700 40px Caveat' : '600 52px Caveat'); X.fillStyle = i == 0 ? '#5a2a20' : '#1e2a5a';
      if (isM && o.hl) { X.save(); X.globalAlpha = .35 * o.hl; X.fillStyle = '#ffe35a'; X.fillRect(x - 8, y - 30, 520, 58); X.restore(); X.fillStyle = '#1e2a5a' }
      X.fillText(s, x, y + noise1(i + ci * 7, 3) * 3) }));
    if (o.hl) { const u = clamp(o.hl * 1.2); X.save(); X.strokeStyle = '#b3261e'; X.lineWidth = 7; X.beginPath(); X.ellipse(300, -100 + 30, 300, 50, -.02, -1.6, -1.6 + u * 6.5); X.stroke(); X.restore() }
  }
  // polegares segurando
  X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#f6f3ec'; X.strokeStyle = INK; X.lineWidth = 6;
  for (const s of [-1, 1]) { X.beginPath(); X.ellipse(W / 2 + s * 610 * z, 860, 34, 50, s * .4, 0, 7); X.fill(); X.stroke() }
  X.restore();
}

// ---- tela de chamada: ligando para Emily -> chamada nao completada
function callUI(T, lt, o = {}) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); const s = o.s || 1; X.translate(o.x ?? W / 2, o.y ?? 560); X.rotate(o.rot ?? -.03); X.scale(s, s);
  X.strokeStyle = INK; X.lineWidth = 20; X.lineCap = 'round'; X.beginPath(); X.moveTo(160, 700); X.lineTo(60, 330); X.stroke();
  X.save(); X.globalCompositeOperation = 'lighter'; const gg = X.createRadialGradient(0, 0, 50, 0, 0, 700); gg.addColorStop(0, 'rgba(120,170,255,.2)'); gg.addColorStop(1, 'rgba(120,170,255,0)'); X.fillStyle = gg; X.fillRect(-900, -700, 1800, 1400); X.restore();
  X.fillStyle = '#111215'; X.strokeStyle = INK; X.lineWidth = 8; rrect(-200, -400, 400, 800, 54); X.fill(); X.stroke();
  X.save(); rrect(-182, -382, 364, 764, 40); X.clip(); const bg = X.createLinearGradient(0, -382, 0, 382); bg.addColorStop(0, '#22314f'); bg.addColorStop(1, '#0b1020'); X.fillStyle = bg; X.fillRect(-182, -382, 364, 764);
  X.fillStyle = '#fff'; X.font = '700 26px Inter'; X.textAlign = 'left'; X.fillText(o.time || '17:41', -150, -345); X.textAlign = 'right'; X.fillText('▮▯▯  ' + (o.batt || '9%'), 160, -345);
  X.fillStyle = '#e3679a'; X.beginPath(); X.arc(0, -170, 70, 0, 7); X.fill(); X.fillStyle = '#fff'; X.font = '800 64px Inter'; X.textAlign = 'center'; X.fillText('E', 0, -148);
  X.font = '800 44px Inter'; X.fillText('Emily', 0, -50);
  const fail = o.fail != null && lt > o.fail;
  if (!fail) { const dots = '.'.repeat(1 + Math.floor(lt * 2.5) % 3); X.font = '500 28px Inter'; X.fillStyle = '#c9d6e6'; X.fillText('Chamando' + dots, 0, 0) }
  else { const a = clamp((lt - o.fail) / .25); X.globalAlpha = a; X.fillStyle = '#ff5a4a'; X.font = '800 30px Inter'; X.fillText('Chamada não', 0, -4); X.fillText('completada', 0, 34);
    X.fillStyle = '#c9d6e6'; X.font = '500 22px Inter'; X.fillText('Sem serviço', 0, 84); X.globalAlpha = 1 }
  X.fillStyle = '#e0403a'; X.beginPath(); X.arc(0, 250, 50, 0, 7); X.fill(); X.save(); X.translate(0, 250); X.rotate(2.36); X.fillStyle = '#fff'; X.font = '800 44px Inter'; X.fillText('✆', 0, 16); X.restore();
  X.restore(); X.fillStyle = '#f6f3ec'; X.strokeStyle = INK; X.lineWidth = 6; X.beginPath(); X.ellipse(196, 120, 34, 48, -.3, 0, 7); X.fill(); X.stroke(); X.beginPath(); X.ellipse(-205, 60, 26, 40, .2, 0, 7); X.fill(); X.stroke();
  X.restore();
}

// ---- ondas de radio saindo da antena (espaco do cenario)
function radioWaves(x, y, T, a = 1, s = 1) {
  X.save(); X.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 4; i++) { const ph = ((T * .55 + i / 4) % 1), r = (30 + ph * 420) * s; X.strokeStyle = `rgba(150,215,255,${.55 * (1 - ph) * a})`; X.lineWidth = 5 * s * (1 - ph * .6);
    X.beginPath(); X.arc(x, y, r, -Math.PI * .9, -Math.PI * .1); X.stroke() }
  glowAt(x, y, 40 * s, 'rgba(255,90,70,A)', .8 * a * (.5 + .5 * Math.sin(T * 6)));
  X.restore();
}

// ---- luzes de emergencia das fachadas (posicoes 3D vindas do Blender: BEACONS), piscando cada uma no seu ritmo
function beacons(n, T, k = 1) {
  if (!BEACONS.length || k <= 0) return; X.save(); X.globalCompositeOperation = 'lighter';
  BEACONS.forEach(([x, y, z], i) => { const p = proj(n, x, y, z); if (p[2] <= 0 || p[0] < -200 || p[0] > 2600 || p[1] < -200 || p[1] > 1550) return;
    const r = pxm(n, x, y) * .9, on = Math.pow(Math.max(0, Math.sin(T * (5 + hsh(i) * 3) + i * 1.7)), 3) * k;
    glowAt(p[0], p[1], Math.max(14, r * 4), 'rgba(255,150,40,A)', .55 * on); glowAt(p[0], p[1], Math.max(5, r * 1.1), 'rgba(255,235,180,A)', .95 * on);
    if (on > .2) { X.globalAlpha = .12 * on; X.fillStyle = 'rgba(255,140,40,1)'; X.beginPath(); X.moveTo(p[0], p[1]); X.lineTo(p[0] - r * 9, p[1] + r * 14); X.lineTo(p[0] + r * 9, p[1] + r * 14); X.closePath(); X.fill(); X.globalAlpha = 1 } });
  X.restore();
}

// ---- luzes do centro acendendo ao mesmo tempo (pontos nas torres) e holofotes varrendo o ceu; rect em pixels do cenario
function cityLights(T, t0, rect, o = {}) {
  const lt = T - t0; if (lt < 0) return; const [x0, y0, w, h] = rect; X.save(); X.globalCompositeOperation = 'lighter';
  const n = o.n || 160;
  for (let i = 0; i < n; i++) { const d = hsh(i * 2.3) * .5, on = clamp((lt - d) / .08); if (on <= 0) continue;
    const x = x0 + hsh(i * 7.1) * w, y = y0 + h * (1 - Math.pow(hsh(i * 3.7), .7)), fl = .8 + .2 * Math.sin(T * 9 + i);
    X.fillStyle = `rgba(255,${200 + (hsh(i) * 50 | 0)},150,${.9 * on * fl})`; X.fillRect(x, y, 5 + hsh(i * 9) * 5, 4 + hsh(i * 4) * 4) }
  glowAt(x0 + w / 2, y0 + h * .6, w * .7, 'rgba(255,200,130,A)', .25 * clamp(lt / .6));
  if (o.beams) for (let j = 0; j < o.beams; j++) { const bx = x0 + w * (.2 + .6 * hsh(j + 3)), by = y0 + h * .5, ang = -Math.PI / 2 + Math.sin(T * (.35 + .1 * j) + j * 2) * .5;
    const L = 1400, a = .2 * clamp((lt - .3 - j * .2) / .5); if (a <= 0) continue; const g = X.createLinearGradient(bx, by, bx + Math.cos(ang) * L, by + Math.sin(ang) * L);
    g.addColorStop(0, `rgba(220,235,255,${a})`); g.addColorStop(1, 'rgba(220,235,255,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(bx, by);
    X.lineTo(bx + Math.cos(ang - .04) * L, by + Math.sin(ang - .04) * L); X.lineTo(bx + Math.cos(ang + .04) * L, by + Math.sin(ang + .04) * L); X.closePath(); X.fill() }
  X.restore();
}
// luz vermelha/azul de sirene girando na tela inteira (fraca)
function sirenWash(T, a = .1) { const k = Math.max(0, Math.sin(T * 7)); fill('#ff3a20', a * .5 * k); fill('#3a6aff', a * .5 * Math.max(0, -Math.sin(T * 7))) }
// estatica de radio (linhas na tela)
function staticFx(T, a = .3) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 40; i++) { const y = hsh(i + Math.floor(T * 30) * 7) * H; X.fillStyle = `rgba(255,255,255,${a * hsh(i * 3 + Math.floor(T * 30))})`; X.fillRect(0, y, W, 1 + hsh(i) * 3) } X.restore() }
// lembranca: tom sepia por cima de tudo (o cenario ja vem assado em sepia; aqui so os personagens e o acabamento)
function memoryFx(T, a = 1) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .55 * a; X.fillStyle = '#808080'; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'multiply'; X.globalAlpha = .28 * a; X.fillStyle = '#e0b878'; X.fillRect(0, 0, W, H); X.restore();
  if (hsh(Math.floor(T * 24)) > .86) fill('#fff', .05 * a); vignette(.85 * a, '30,20,8') }
// cartela de data/hora
function dateCard(lt, l1, l2, d = 2.3) { fill('#000', 1); const a = clamp((lt - .3) / .5) * clamp((d - lt) / .4);
  text(l1, W / 2, H / 2 - 20, { size: 46, font: 'Inter', w: 800, ls: 14, col: '#e8dccb', a }); if (l2) text(l2, W / 2, H / 2 + 50, { size: 34, font: 'Inter', w: 700, ls: 10, col: '#b7a990', a }) }
// grade do anoitecer: ceu escurecendo (gradiente frio em cima, quente no horizonte)
function duskGrade(k = 1) { if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(20,30,70,${.42 * k})`); g.addColorStop(.55, `rgba(40,30,60,${.22 * k})`); g.addColorStop(1, `rgba(10,10,25,${.3 * k})`);
  X.globalCompositeOperation = 'multiply'; X.fillStyle = g; X.globalAlpha = 1; X.fillRect(0, 0, W, H); X.restore() }

// ---- conversa no celular (dentro do phoneUI, coordenadas da tela do aparelho): cabecalho com o contato e baloes que
// sobem a cada mensagem nova; c = {name, col, msgs: [{t, txt, type}]} com t no tempo da narracao
function chatUI(T, lt, c) {
  X.save(); X.globalAlpha = 1; X.fillStyle = 'rgba(255,255,255,.07)'; X.fillRect(-182, -330, 364, 84);
  X.fillStyle = c.col || '#e3679a'; X.beginPath(); X.arc(-122, -288, 28, 0, 7); X.fill(); X.fillStyle = '#fff'; X.font = '800 30px Inter'; X.textAlign = 'center'; X.fillText((c.name || '?')[0], -122, -277);
  X.textAlign = 'left'; X.font = '800 30px Inter'; X.fillText(c.name || '', -80, -284); X.font = '500 19px Inter'; X.fillStyle = '#9fd39a'; X.fillText('online', -80, -258);
  X.beginPath(); X.rect(-182, -244, 364, 560); X.clip();
  X.fillStyle = 'rgba(255,255,255,.09)'; rrect(-164, 196, 328, 54, 27); X.fill();   // campo de digitar (a legenda do video passa por cima dele)
  X.fillStyle = 'rgba(255,255,255,.35)'; X.font = '500 22px Inter'; X.textAlign = 'left'; X.fillText('Mensagem', -138, 231);
  const vis = c.msgs.filter(m => T >= m.t); let y = 176;   // a mensagem mais nova fica acima da legenda
  X.font = '600 25px Inter';
  const lay = vis.map(m => { const ws = m.txt.split(' '), L = []; let line = ''; for (const w of ws) { const t = line ? line + ' ' + w : w; if (X.measureText(t).width > 262 && line) { L.push(line); line = w } else line = t } if (line) L.push(line); return { m, L, h: L.length * 33 + 34 } });
  for (let i = lay.length - 1; i >= 0; i--) { const { m, L, h } = lay[i], a = clamp((T - m.t) / .3), sl = (1 - eout(a)) * 30;
    y -= h; const bw = Math.min(300, Math.max(...L.map(l => X.measureText(l).width)) + 38);
    X.globalAlpha = a; X.fillStyle = '#eef0f5'; rrect(-164, y + sl, bw, h, 22); X.fill();
    X.fillStyle = '#121418'; X.textAlign = 'left'; const n = m.type ? Math.floor(clamp((T - m.t) / m.type) * m.txt.length) : 1e9; let used = 0;
    L.forEach((l, j) => { const show = l.slice(0, Math.max(0, n - used)); used += l.length + 1; X.fillText(show, -146, y + sl + 42 + j * 33) });
    y -= 16 }
  X.restore();
}
