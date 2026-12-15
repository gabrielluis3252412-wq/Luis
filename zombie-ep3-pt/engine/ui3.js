// ===================== TELAS E EFEITOS DO EPISODIO 3 =====================
// Grade de noite, escuridao com lanternas (camada escura com furos de luz), alarme ambar girando, tela do computador
// do hospital (pasta PROJETO GWT, grade de fotos, a foto da criatura, queda de energia), o gravador em close (forma de
// onda que segue a voz da Margaret, interferencia), o mapa da Clara e pequenos detalhes de cena (vela, silhueta na janela).

// ---- noite: azul frio por cima do cenario assado (multiply), mais escuro no alto; k = forca
function nightGrade(k = 1, o = {}) {
  if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'multiply';
  const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `rgba(70,88,150,${.55 * k})`); g.addColorStop(.6, `rgba(95,110,165,${.38 * k})`); g.addColorStop(1, `rgba(60,70,110,${.45 * k})`);
  X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
  if (o.lift) fill('#1a2240', o.lift * k);
}
// ---- camada escura com luzes recortadas (coordenadas do cenario 2400x1350, desenhada dentro do 'over')
const DKC = document.createElement('canvas'); DKC.width = 1200; DKC.height = 675; const DKX = DKC.getContext('2d');
// lights: [{x,y,r,a}] luz redonda; [{beam:[x,y,ang,len,spread], a}] cone de lanterna (ang em graus na tela)
function darkness(a, lights = []) {
  if (a <= 0) return; DKX.setTransform(.5, 0, 0, .5, 0, 0); DKX.globalCompositeOperation = 'source-over'; DKX.clearRect(0, 0, 2400, 1350);
  DKX.fillStyle = `rgba(2,3,8,${clamp(a)})`; DKX.fillRect(0, 0, 2400, 1350); DKX.globalCompositeOperation = 'destination-out';
  for (const L of lights) {
    if (L.beam) { const [x, y, ang, len, sp] = L.beam, r = ang * D2R, g = DKX.createRadialGradient(x, y, 0, x, y, len);
      g.addColorStop(0, `rgba(0,0,0,${L.a ?? .95})`); g.addColorStop(.55, `rgba(0,0,0,${(L.a ?? .95) * .7})`); g.addColorStop(1, 'rgba(0,0,0,0)'); DKX.fillStyle = g;
      DKX.beginPath(); DKX.moveTo(x, y); DKX.arc(x, y, len, r - sp * D2R, r + sp * D2R); DKX.closePath(); DKX.fill();
      const g2 = DKX.createRadialGradient(x, y, 0, x, y, len * .22); g2.addColorStop(0, `rgba(0,0,0,${(L.a ?? .95) * .8})`); g2.addColorStop(1, 'rgba(0,0,0,0)'); DKX.fillStyle = g2; DKX.beginPath(); DKX.arc(x, y, len * .22, 0, 7); DKX.fill() }
    else { const g = DKX.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); g.addColorStop(0, `rgba(0,0,0,${L.a ?? .9})`); g.addColorStop(1, 'rgba(0,0,0,0)'); DKX.fillStyle = g; DKX.beginPath(); DKX.arc(L.x, L.y, L.r, 0, 7); DKX.fill() }
  }
  X.save(); X.drawImage(DKC, 0, 0, 2400, 1350); X.globalCompositeOperation = 'lighter';
  for (const L of lights) if (L.beam && L.haze !== 0) { const [x, y, ang, len, sp] = L.beam, r = ang * D2R, g = X.createRadialGradient(x, y, 0, x, y, len);   // poeira no feixe
    g.addColorStop(0, `rgba(255,240,205,${.16 * (L.a ?? 1)})`); g.addColorStop(1, 'rgba(255,240,205,0)'); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.arc(x, y, len, r - sp * .55 * D2R, r + sp * .55 * D2R); X.closePath(); X.fill() }
  X.restore();
}
// origem do feixe de uma lanterna na mao de um ator (aproximada): ponto do mundo a ~1,15 m, deslocado para o lado em que ele olha
function torchAt(n, at, dir = 1, z = 1.15, fw = .28) { const p = proj(n, at[0], at[1], z), m = pxm(n, at[0], at[1]); return [p[0] + dir * fw * m, p[1]] }

// ---- alarme ambar: giroflex nas caixas de emergencia + pulso na tela inteira (pouco vermelho, cor ambar)
function amberAlarm(n, T, k = 1, pts = []) {
  if (k <= 0) return; const ph = T * 2.4 * Math.PI, pulse = Math.pow(.5 + .5 * Math.sin(ph), 2);
  X.save(); X.globalCompositeOperation = 'lighter';
  for (const [x, y, z] of pts) { const p = proj(n, x, y, z); if (p[2] <= 0) continue; const m = pxm(n, x, y);
    glowAt(p[0], p[1], Math.max(30, m * 1.8), 'rgba(255,150,40,A)', .75 * k * (.35 + .65 * pulse)); glowAt(p[0], p[1], Math.max(8, m * .25), 'rgba(255,230,170,A)', .9 * k);
    const a = ph * .5; X.globalAlpha = .16 * k; X.fillStyle = 'rgba(255,150,50,1)'; X.beginPath(); X.moveTo(p[0], p[1]); X.arc(p[0], p[1], m * 9, a, a + .45); X.closePath(); X.fill(); X.globalAlpha = 1 }
  X.restore();
}
function amberWash(T, k = 1) { if (k <= 0) return; const pulse = Math.pow(.5 + .5 * Math.sin(T * 2.4 * Math.PI), 2);
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalCompositeOperation = 'multiply'; X.fillStyle = `rgba(150,110,80,${.45 * k})`; X.fillRect(0, 0, W, H);
  X.globalCompositeOperation = 'lighter'; X.fillStyle = `rgba(255,140,40,${(.05 + .13 * pulse) * k})`; X.fillRect(0, 0, W, H); X.restore() }

// ---- a tela do monitor dentro do cenario (quadrilatero projetado) com brilho na sala
const MON = [[6.795, -.88, .94], [6.795, -.32, .94], [6.795, -.32, 1.30], [6.795, -.88, 1.30]];
function monitorFx(n, k, col = '70,140,255', o = {}) {
  if (k <= 0) return; const P = MON.map(v => proj(n, ...v)); X.save();
  X.fillStyle = `rgba(${o.inner || '30,70,140'},${.95 * k})`; X.beginPath(); P.forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fill(); X.clip();
  const cx = (P[0][0] + P[2][0]) / 2, cy = (P[0][1] + P[2][1]) / 2, w = Math.abs(P[1][0] - P[0][0]), h = Math.abs(P[3][1] - P[0][1]);
  if (o.folder) { X.fillStyle = `rgba(230,190,90,${k})`; X.fillRect(cx - w * .12, cy - h * .12, w * .24, h * .2); X.fillStyle = `rgba(255,255,255,${.8 * k})`; X.fillRect(cx - w * .2, cy + h * .14, w * .4, h * .05) }
  if (o.grid) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { X.fillStyle = `rgba(${180 + i * 20},${190},${200},${.6 * k})`; X.fillRect(cx - w * .4 + i * w * .28, cy - h * .3 + j * h * .34, w * .24, h * .28) }
  X.fillStyle = 'rgba(255,255,255,.05)'; for (let y = 0; y < h; y += 3) X.fillRect(cx - w, cy - h / 2 + y, w * 2, 1);
  X.restore(); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(cx, cy, Math.max(w, h) * 3.2, `rgba(${col},A)`, .3 * k); X.restore();
}

// ---- tela do computador em close (tela cheia): pasta PROJETO GWT, grade de fotos, a foto da criatura, queda de energia
function crtFrame(fn, o = {}) {   // moldura do monitor e vidro levemente curvo por cima do conteudo
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#050608'; X.fillRect(0, 0, W, H);
  const s = o.s || 1, cx = W / 2 + (o.dx || 0), cy = H / 2 + (o.dy || 0); X.translate(cx, cy); X.scale(s, s);
  const sw = 1700, sh = 960; X.fillStyle = '#16181c'; X.beginPath(); X.roundRect(-sw / 2 - 40, -sh / 2 - 40, sw + 80, sh + 80, 26); X.fill();
  X.save(); X.beginPath(); X.roundRect(-sw / 2, -sh / 2, sw, sh, 18); X.clip(); fn(sw, sh);
  X.fillStyle = 'rgba(0,0,0,.18)'; for (let y = -sh / 2; y < sh / 2; y += 4) X.fillRect(-sw / 2, y, sw, 1.4);   // linhas de varredura
  const g = X.createRadialGradient(0, 0, sh * .3, 0, 0, sw * .75); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); X.fillStyle = g; X.fillRect(-sw / 2, -sh / 2, sw, sh);
  const r = X.createLinearGradient(-sw / 2, -sh / 2, sw / 3, sh / 2); r.addColorStop(0, 'rgba(255,255,255,.07)'); r.addColorStop(.4, 'rgba(255,255,255,0)'); X.fillStyle = r; X.fillRect(-sw / 2, -sh / 2, sw, sh);
  X.restore(); X.restore();
}
function gwtPhoto(T, x, y, w, h, kind, o = {}) {   // foto de vigilancia: cena noturna pequena com um infectado ou uma criatura
  X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip();
  const g = X.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#1d2530'); g.addColorStop(.62, '#2a3038'); g.addColorStop(.63, '#3a3c3e'); g.addColorStop(1, '#2a2b2d'); X.fillStyle = g; X.fillRect(x, y, w, h);
  X.fillStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 4; i++) X.fillRect(x + w * (.05 + i * .25), y + h * (.12 + hsh(i + o.seed) * .1), w * .18, h * .52);   // predios ao fundo
  X.save(); X.translate(x + w * (o.fx ?? .5), y + h * (o.fy ?? .9));
  if (kind == 'creature' || kind == 'creatureRoof') { if (kind == 'creatureRoof') { X.fillStyle = '#16191e'; X.fillRect(-w, -h * .02, w * 2, h) }
    const k = h / 380 * (o.k || 1); X.scale(k * (o.dir || 1), k); drawCreature(X, crPose({ neck: .8, crouch: .35, face: o.face ?? .6, still: 1, look: [0, .5], eyeGlow: o.glow ?? .7, tiltH: o.tilt || 0 }), T * .2, {}) }
  else { const k = h / 420 * (o.k || 1); X.scale(k * (o.dir || 1), k); drawChar(X, kind, pose(POSE.zombie(o.seed || 1), { turn: .3 }), o.seed || 1, { seed: o.seed || 1 }) }
  X.restore();
  X.globalCompositeOperation = 'saturation'; X.fillStyle = '#808080'; X.globalAlpha = .85; X.fillRect(x, y, w, h);   // cinza de camera de seguranca
  X.globalCompositeOperation = 'multiply'; X.globalAlpha = .45; X.fillStyle = '#9fd0a8'; X.fillRect(x, y, w, h); X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  for (let i = 0; i < 70; i++) { X.fillStyle = `rgba(255,255,255,${.08 * hsh(i * 3.3 + Math.floor(T * 12))})`; X.fillRect(x + hsh(i * 1.7 + Math.floor(T * 12)) * w, y + hsh(i * 2.9) * h, 2, 2) }
  X.font = `700 ${Math.max(11, h * .075)}px Inter`; X.fillStyle = 'rgba(235,240,230,.85)'; X.textAlign = 'left'; X.fillText(o.label || 'CAM 04', x + 8, y + h * .1);
  X.textAlign = 'right'; X.fillText(o.time || '02:14:07', x + w - 8, y + h - 8);
  X.restore(); X.strokeStyle = 'rgba(200,210,220,.5)'; X.lineWidth = 2; X.strokeRect(x, y, w, h);
}
// o: {mode: 'boot'|'folder'|'grid'|'photo', t0: inicio do modo, off: instante em que a energia cai (lt), open: 0..1 abertura da pasta}
function gwtUI(T, lt, o = {}) {
  const off = o.off ?? 1e9, dead = lt > off + .35;
  crtFrame((sw, sh) => {
    if (dead) { X.fillStyle = '#000'; X.fillRect(-sw / 2, -sh / 2, sw, sh); return }
    X.fillStyle = '#0b1622'; X.fillRect(-sw / 2, -sh / 2, sw, sh);
    X.fillStyle = '#132a40'; X.fillRect(-sw / 2, -sh / 2, sw, 54); X.font = '700 24px Inter'; X.fillStyle = '#9fc2e6'; X.textAlign = 'left'; X.fillText('SISTEMA DE SEGURANÇA  —  HOSPITAL SÃO LUCAS', -sw / 2 + 26, -sh / 2 + 35);
    X.textAlign = 'right'; X.fillStyle = '#e2b04a'; X.fillText('BATERIA DE EMERGÊNCIA  ' + Math.max(3, 17 - Math.floor(lt * .8)) + '%', sw / 2 - 26, -sh / 2 + 35);
    const m = o.mode || 'folder';
    if (m == 'boot') { X.textAlign = 'left'; X.font = '600 28px Inter'; X.fillStyle = '#8fd0ff';
      ['INICIANDO...', 'MEMÓRIA ............ OK', 'DISCO 1 ............ OK', 'REDE ............. FALHA', 'CARREGANDO ARQUIVOS'].forEach((s, i) => { if (lt > .25 + i * .35) X.fillText(s, -sw / 2 + 80, -sh / 2 + 160 + i * 50) }) }
    if (m == 'folder') { const k = eout(clamp((lt - (o.t0 || 0)) / .5)), op = clamp(o.open || 0);
      X.save(); X.translate(0, -40); X.scale(.8 + .2 * k + .25 * op, .8 + .2 * k + .25 * op); X.globalAlpha = k;
      X.fillStyle = '#d9a63a'; X.beginPath(); X.roundRect(-150, -120, 120, 34, 8); X.fill(); X.fillStyle = '#f0c35a'; X.beginPath(); X.roundRect(-150, -100, 300, 200, 12); X.fill();
      X.fillStyle = '#b3832a'; X.fillRect(-150, -60, 300, 4);
      X.textAlign = 'center'; X.font = '900 64px Montserrat'; X.fillStyle = '#eef3f8'; X.fillText('PROJETO GWT', 0, 190);
      if (lt > (o.sub ?? 1.2)) { X.globalAlpha = k * clamp((lt - (o.sub ?? 1.2)) / .4); X.font = '700 34px Inter'; X.fillStyle = '#9fc2e6'; X.fillText('REGISTROS DE OBSERVAÇÃO', 0, 245) }
      X.restore();
      if (Math.sin(lt * 9) > 0 && lt > .6) { X.fillStyle = 'rgba(255,255,255,.9)'; X.beginPath(); X.moveTo(120, 60); X.lineTo(120, 100); X.lineTo(132, 90); X.lineTo(142, 110); X.lineTo(148, 106); X.lineTo(139, 87); X.lineTo(154, 86); X.closePath(); X.fill() } }
    if (m == 'grid') { const L = [['zombie', 'CAM 02', 1], ['zombie2', 'CAM 07', 2], ['creature', 'OBS 009', 3], ['zombie3', 'CAM 11', 4], ['creature', 'OBS 011', 5], ['zombie', 'CAM 03', 6]];
      X.font = '700 26px Inter'; X.textAlign = 'left'; X.fillStyle = '#9fc2e6'; X.fillText('PROJETO GWT  /  REGISTROS DE OBSERVAÇÃO', -sw / 2 + 40, -sh / 2 + 100);
      L.forEach(([k, lab, sd], i) => { const c = i % 3, r = (i / 3) | 0, a = eout(clamp((lt - (o.t0 || 0) - i * .18) / .35)); if (a <= 0) return; X.save(); X.globalAlpha = a;
        gwtPhoto(T, -sw / 2 + 60 + c * 540, -sh / 2 + 140 + r * 400, 500, 360, k, { seed: sd, label: lab, time: '0' + (1 + sd % 4) + ':' + (10 + sd * 7) + ':0' + sd, fx: k == 'creature' ? .45 : .5, dir: sd % 2 ? 1 : -1, face: .3 });
        X.restore() }) }
    if (m == 'photo') { const z = 1 + .5 * eio(clamp((lt - (o.t0 || 0)) / (o.zd || 4))) + (o.zoom || 0), fy = o.fy ?? 0;
      X.save(); X.scale(z, z); X.translate(0, fy); gwtPhoto(T, -620, -360, 1240, 700, 'creatureRoof', { seed: 9, label: 'OBSERVAÇÃO 014', time: '23:47:31', fx: .5, fy: .78, k: 1.25, face: .85, glow: 1, tilt: 10 * Math.sin(T * .6) }); X.restore();
      X.font = '700 30px Inter'; X.textAlign = 'left'; X.fillStyle = '#e2b04a'; X.fillText('INDIVÍDUO 014  —  COMPORTAMENTO: OBSERVAÇÃO', -sw / 2 + 40, sh / 2 - 34) }
    if (o.glitch) for (let i = 0; i < 9; i++) { const y = -sh / 2 + hsh(i + Math.floor(T * 20)) * sh; X.fillStyle = `rgba(${hsh(i) > .5 ? '120,200,255' : '255,255,255'},${.25 * o.glitch})`; X.fillRect(-sw / 2, y, sw, 2 + hsh(i * 7) * 10) }
  }, o);
  if (lt > off) { const u = clamp((lt - off) / .35);   // apagando: a imagem colapsa numa linha e some
    X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#000'; X.fillRect(0, 0, W, H * .5 * u); X.fillRect(0, H - H * .5 * u, W, H * .5 * u);
    if (u < 1) { X.fillStyle = `rgba(200,230,255,${.8 * (1 - u)})`; X.fillRect(W * .5 * u, H / 2 - 3, W * (1 - u), 6) } X.restore() }
}

// ---- o gravador em close (tela cheia), na mao do Ethan sob a luz da lanterna
// o: {t0: inicio da reproducao (T), play: tocando?, glitch: 0..1, s: escala, ang, ledOff}
function recUI(T, lt, o = {}) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#030305'; X.fillRect(0, 0, W, H);
  const lg = X.createRadialGradient(W * .5, H * .55, 40, W * .5, H * .55, 900); lg.addColorStop(0, 'rgba(255,236,200,.28)'); lg.addColorStop(1, 'rgba(255,236,200,0)'); X.fillStyle = lg; X.fillRect(0, 0, W, H);
  const g = o.glitch || 0, jx = g ? (hsh(Math.floor(T * 30)) - .5) * 40 * g : 0;
  X.translate(W / 2 + jx + (o.dx || 0), H / 2 + 40 + (o.dy || 0)); X.rotate((o.ang ?? -6) * D2R); X.scale(o.s || 1, o.s || 1);
  // mao (dedos por tras) e corpo do aparelho
  X.fillStyle = '#d9c3ad'; X.strokeStyle = '#141018'; X.lineWidth = 6; for (const [x, y] of [[-200, 40], [-200, 150], [-200, 260]]) { X.beginPath(); X.ellipse(x, y, 70, 42, 0, 0, 7); X.fill(); X.stroke() }
  const bg = X.createLinearGradient(-170, 0, 170, 0); bg.addColorStop(0, '#6c7178'); bg.addColorStop(.35, '#c3c8ce'); bg.addColorStop(.6, '#9aa0a7'); bg.addColorStop(1, '#5d6269');
  X.fillStyle = bg; X.beginPath(); X.roundRect(-170, -400, 340, 760, 44); X.fill(); X.stroke();
  X.fillStyle = '#20242a'; X.beginPath(); X.roundRect(-130, -350, 260, 170, 14); X.fill();   // visor
  const on = !o.ledOff, play = o.play && on, el = play ? T - (o.t0 ?? T) : 0;
  if (on) { X.fillStyle = '#9dd6a4'; X.beginPath(); X.roundRect(-118, -338, 236, 146, 8); X.fill(); X.fillStyle = 'rgba(0,40,20,.85)'; X.font = '700 26px Inter'; X.textAlign = 'left';
    X.fillText('REC_0147.WAV', -104, -300); X.textAlign = 'right'; const s = Math.max(0, el) | 0; X.fillText((play ? '▶ ' : '■ ') + '0' + ((s / 60) | 0) + ':' + String(s % 60).padStart(2, '0'), 104, -300);
    for (let i = 0; i < 26; i++) { const e = play ? clamp(env(T - .12 + i * .012) * 1.3 + (g ? hsh(i + Math.floor(T * 25)) * g : 0)) : .04; const hh = 4 + e * 62; X.fillStyle = 'rgba(0,50,25,.85)'; X.fillRect(-104 + i * 8.2, -238 - hh / 2, 5, hh) } }
  X.fillStyle = on ? (play ? (Math.sin(T * 6) > -.4 ? '#5dff8a' : '#2d8a4a') : '#c8a040') : '#2a2a2a'; X.beginPath(); X.arc(110, -375, 9, 0, 7); X.fill();
  if (on && play) { X.save(); X.globalCompositeOperation = 'lighter'; glowAt(110, -375, 40, 'rgba(90,255,140,A)', .5); X.restore() }
  X.fillStyle = '#3a3f46'; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) { X.beginPath(); X.arc(-90 + j * 22, -110 + i * 22, 5, 0, 7); X.fill() }   // grade do alto-falante
  const btn = (x, y, s2) => { X.fillStyle = '#2c3036'; X.beginPath(); X.roundRect(x - 40, y - 26, 80, 52, 12); X.fill(); X.fillStyle = '#c9ced4'; X.font = '700 28px Inter'; X.textAlign = 'center'; X.fillText(s2, x, y + 10) };
  btn(-90, 100, '◀◀'); btn(0, 100, '▶'); btn(90, 100, '▶▶'); btn(-45, 180, '■'); btn(45, 180, '●');
  X.fillStyle = '#1b2a48'; X.beginPath(); X.moveTo(-60, 250); X.lineTo(40, 250); X.lineTo(60, 270); X.lineTo(60, 330); X.lineTo(-60, 330); X.closePath(); X.fill();   // cartao de memoria encaixado
  X.fillStyle = '#d9b44a'; X.fillRect(-48, 262, 40, 12);
  X.restore();
  if (g > 0) { staticFx(T, .45 * g); X.save(); X.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < 6; i++) { const y = hsh(i * 5 + Math.floor(T * 24)) * H, h = 8 + hsh(i) * 50;
    X.drawImage(CV, 0, y * RS, CV.width, h * RS, (hsh(i * 9 + Math.floor(T * 24)) - .5) * 90 * g, y, W, h) } X.restore() }
}

// ---- o mapa da Clara em close: ruas, o centro, o hospital antigo e a passagem de servico marcada a caneta
function mapPaperUI(T, lt, o = {}) {
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = '#120d0a'; X.fillRect(0, 0, W, H);
  const lg = X.createRadialGradient(W * .55, H * .45, 60, W * .55, H * .45, 1100); lg.addColorStop(0, 'rgba(255,200,130,.35)'); lg.addColorStop(1, 'rgba(255,200,130,0)'); X.fillStyle = lg; X.fillRect(0, 0, W, H);
  const z = o.z ? o.z(lt) : 1, fx = o.fx ? o.fx(lt) : 0, fy = o.fy ? o.fy(lt) : 0;
  X.translate(W / 2, H / 2); X.scale(z, z); X.translate(-fx, -fy); X.rotate(-.04);
  const pw = 1500, ph = 980; X.fillStyle = '#e4d7b8'; X.fillRect(-pw / 2, -ph / 2, pw, ph);
  X.strokeStyle = 'rgba(90,70,40,.25)'; X.lineWidth = 3; for (const x of [-pw / 6, pw / 6]) { X.beginPath(); X.moveTo(x, -ph / 2); X.lineTo(x, ph / 2); X.stroke() } X.beginPath(); X.moveTo(-pw / 2, 0); X.lineTo(pw / 2, 0); X.stroke();   // dobras
  X.fillStyle = 'rgba(120,110,95,.22)'; for (let i = 0; i < 26; i++) { const bx = -pw / 2 + 60 + (i % 7) * 205, by = -ph / 2 + 60 + ((i / 7) | 0) * 230; X.fillRect(bx, by, 150 + hsh(i) * 30, 160 + hsh(i + 3) * 30) }   // quarteiroes
  X.strokeStyle = 'rgba(70,60,50,.55)'; X.lineWidth = 9; for (const [a, b, c, d] of [[-pw / 2, 200, pw / 2, 120], [-300, -ph / 2, -220, ph / 2], [260, -ph / 2, 330, ph / 2], [-pw / 2, -260, pw / 2, -300]]) { X.beginPath(); X.moveTo(a, b); X.lineTo(c, d); X.stroke() }
  X.font = '700 30px Inter'; X.fillStyle = 'rgba(50,40,30,.8)'; X.textAlign = 'center'; X.fillText('CENTRO  →', 560, -340);
  X.fillStyle = 'rgba(40,60,110,.25)'; X.fillRect(380, -40, 260, 150); X.strokeStyle = 'rgba(40,60,110,.8)'; X.lineWidth = 4; X.strokeRect(380, -40, 260, 150);
  X.fillStyle = 'rgba(40,60,110,.9)'; X.font = '800 26px Inter'; X.fillText('HOSPITAL', 510, 30); X.fillText('SÃO LUCAS', 510, 62);
  X.fillStyle = 'rgba(40,60,110,.9)'; X.fillRect(498, -30, 24, 8); X.fillRect(506, -38, 8, 24);
  const u = clamp((lt - (o.draw ?? .3)) / 1.6);   // rota a caneta
  X.strokeStyle = '#1e3f8a'; X.lineWidth = 7; X.setLineDash([22, 14]); X.lineCap = 'round'; X.beginPath(); const R = [[-560, 330], [-250, 260], [-250, 150], [300, 110], [650, 60]];
  let left = u * 1.0; X.moveTo(...R[0]); for (let i = 1; i < R.length && left > 0; i++) { const f = Math.min(1, left * (R.length - 1)); X.lineTo(lerp(R[i - 1][0], R[i][0], f), lerp(R[i - 1][1], R[i][1], f)); left -= 1 / (R.length - 1) } X.stroke(); X.setLineDash([]);
  if (lt > (o.mark ?? 1.6)) { const k = clamp((lt - (o.mark ?? 1.6)) / .6); X.strokeStyle = '#1e3f8a'; X.lineWidth = 8; X.beginPath(); X.arc(660, 50, 44, -1.2, -1.2 + 6.3 * k); X.stroke();
    X.font = '600 46px Caveat'; X.fillStyle = `rgba(30,63,138,${k})`; X.textAlign = 'left'; X.fillText('passagem de serviço', 600, 150);
    X.font = '600 38px Caveat'; X.fillText('— R.', 820, 195) }
  X.restore();
  vignette(.7);
}

// ---- detalhes de cena
function candleGlow(n, x, y, z, k = 1) { const p = proj(n, x, y, z); if (p[2] <= 0) return; const m = pxm(n, x, y), f = .85 + .15 * Math.sin(CLK * 13 + x * 7) + .08 * noise1(CLK * 6, x);
  X.save(); X.globalCompositeOperation = 'lighter'; glowAt(p[0], p[1], m * 1.6 * f, 'rgba(255,170,80,A)', .32 * k); glowAt(p[0], p[1], m * .12, 'rgba(255,230,160,A)', .9 * k); X.restore() }
function windowWatcher(n, x, y, z, k = 1, dx = 0) {   // silhueta de cabeca e ombros atras de uma janela iluminada
  if (k <= 0) return; const p = proj(n, x + dx, y, z), m = pxm(n, x, y); X.save(); X.globalAlpha = .85 * k; X.fillStyle = '#120c08';
  X.beginPath(); X.ellipse(p[0], p[1] - m * .32, m * .11, m * .13, 0, 0, 7); X.fill(); X.beginPath(); X.ellipse(p[0], p[1] + m * .02, m * .26, m * .2, 0, Math.PI, 0); X.fill(); X.restore() }
function eyeGlints(n, pts, k = 1) {   // olhos brilhando no escuro (criaturas ao longe)
  if (k <= 0) return; X.save(); X.globalCompositeOperation = 'lighter';
  for (const [x, y, z] of pts) { const p = proj(n, x, y, z), m = pxmUp(n, x, y, z); for (const d of [-.05, .05]) glowAt(p[0] + d * m, p[1], Math.max(4, m * .08), 'rgba(225,238,255,A)', .9 * k) }
  X.restore();
}
