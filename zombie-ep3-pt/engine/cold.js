// ===================== ABERTURA FRIA (20 s antes do inicio original) E O BOTAO "DEIXE O LIKE" NO FINAL =====================
// A abertura e a pausa g_cold (anchor 0 em gaps.json): T fica parado em 0 e lt corre de 0 a 20. Quatro cenas, cortes de 1 a 2 s:
//  1. a perseguicao (0-5 s): um sobrevivente (o irmao da Clara, o que sumiu investigando o hospital) corre pela cidade vazia
//     olhando para tras;
//  2. a criatura (5-10 s): galopa pela beirada do telhado, salta para a rua e alcanca o homem (o mesmo desenho do creature.js);
//  3. o esconderijo (10-16 s): ele entra pela porta de servico do hospital (a mesma que o Ethan usa depois) e se esconde atras
//     de uma maca com a mao na boca; la fora a criatura chega e fareja a porta;
//  4. o misterio (16-20 s): a sala de seguranca vazia, a parede de monitores; a camera da porta em tela cheia: a criatura olha
//     para a lente, salta, chiado, e o corte seco para o gravador da abertura original.
// O final: a cidade a noite (sem tela preta), "FIM DO EPISODIO 3" e o botao DEIXE O LIKE (so um elemento visual).

Object.assign(CHARS, {
  irmao: { shirt: '#7a4b38', shirt2: '#633c2c', pants: '#2c3039', skin: '#f4e9dc', hair: 'short', h: 1.78, jacket: 1, dirt: 1, stubble: 1, packCol: '#3e4a3a', packCol2: '#313b2e' },
});
Object.assign(POSE, {
  hideMouth: () => ({ over: 'f', b: TG(36, -30), f: TG(8, -104), lb: [-62, 118], lf: [82, -125], lean: 6 }),
});
const CO = { glance: (lt, a, b) => clamp(Math.min((lt - a) / .14, (b - lt) / .2)) };
// olhar para tras correndo: a cabeca gira para o lado de onde ele veio (g 0..1), olhos arregalados
const lookBack = (g, to = -.4) => g > .02 ? { turn: lerp(.75, to, g), look: [-g * .9, -.1 * g], ex: g > .35 ? 'panic' : 'scared', tilt: -6 * g } : {};
// o sobrevivente correndo (mochila, suor, boca aberta de cansaco)
const IR = (n, pts, lt, t0, t1, T, o = {}) => WK(n, 'irmao', pts, lt, t0, t1, T, { run: o.run ?? 1, ex: 'scared', A: o.A,
  wp: { lean: 24, pack: 1, sweat: .8, mouth: .45 + .25 * Math.sin(CLK * 9), ...(o.wp || {}) }, sp: { pack: 1, ...(o.sp || {}) }, stop: o.stop, sdir: o.sdir });
// a criatura correndo (galope); x,y,z no mundo; d = distancia percorrida (fase do galope)
const crGal = (n, x, y, z, d, T, o = {}, ao = {}) => crAt3(n, x, y, z, T, { run: 1, k: 0, ph: d / .98, neck: .4, crouch: .32, face: .1, look: [0, .3], eyeGlow: .9, still: .65, breath: 1.4, ...o }, { dir: 1, ...ao });
// centro da cabeca da criatura (para a camera seguir): ~1,4 m a frente e ~0,9 m acima do ponto dos pes
const crHeadCam = (n, p, z, zoom, dir = 1, fw = 1.4) => { const c = proj(n, p[0], p[1], z), m = pxm(n, p[0], p[1]); return [c[0] + dir * fw * m, c[1], zoom] };
const lampGlow = (n, k = 1) => { const p = proj(n, 20.24, 14, 2.8); X.save(); X.globalCompositeOperation = 'lighter'; glowAt(p[0], p[1], 110, 'rgba(255,200,140,A)', .35 * k); X.restore() };
const svdAng = lt => lt < 1.05 ? 0 : lt < 1.3 ? 85 * eout((lt - 1.05) / .25) : lt < 1.55 ? 85 : lerp(85, 3, eio(clamp((lt - 1.55) / .22)));

// ---- monitores de seguranca ----
const pad2 = v => String(Math.floor(v)).padStart(2, '0');
function ccHud(x, y, w, h, label, lt, fs) {   // textos da camera dentro de um retangulo (coordenadas atuais)
  X.font = `700 ${fs}px Inter`; X.fillStyle = 'rgba(232,242,234,.92)'; X.textAlign = 'left'; X.textBaseline = 'alphabetic';
  X.fillText(label, x + fs * 1.1, y + fs * 1.9);
  X.fillText('HOSPITAL SÃO LUCAS', x + fs * 1.1, y + h - fs * 1.1);
  X.textAlign = 'right'; X.fillText('03:12:' + pad2(47 + lt % 12), x + w - fs * 1.1, y + h - fs * 1.1);
  if (Math.floor(CLK * 1.6) % 2 == 0) { X.fillStyle = 'rgba(230,60,50,.95)'; X.beginPath(); X.arc(x + w - fs * 4.6, y + fs * 1.55, fs * .38, 0, 7); X.fill() }
  X.fillStyle = 'rgba(232,242,234,.92)'; X.fillText('REC', x + w - fs * 1.1, y + fs * 1.9);
  X.strokeStyle = 'rgba(232,242,234,.6)'; X.lineWidth = fs * .12; const c = fs * 1.6, m = fs * .55;   // cantoneiras do visor
  for (const [cx, cy, sx, sy] of [[x + m, y + m, 1, 1], [x + w - m, y + m, -1, 1], [x + m, y + h - m, 1, -1], [x + w - m, y + h - m, -1, -1]]) {
    X.beginPath(); X.moveTo(cx, cy + sy * c); X.lineTo(cx, cy); X.lineTo(cx + sx * c, cy); X.stroke() }
}
function ccGrade(x, y, w, h, k = 1) {   // camera de seguranca: cinza esverdeado, linhas, barra rolando
  X.save(); X.globalCompositeOperation = 'saturation'; X.globalAlpha = .93 * k; X.fillStyle = '#808080'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'multiply'; X.globalAlpha = .5 * k; X.fillStyle = '#a6ccb2'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'screen'; X.globalAlpha = .07 * k; X.fillStyle = '#9fd8b0'; X.fillRect(x, y, w, h);
  X.globalCompositeOperation = 'source-over'; X.globalAlpha = 1;
  const st = Math.max(2, h / 270); X.fillStyle = 'rgba(0,0,0,.16)'; for (let yy = y; yy < y + h; yy += st * 2) X.fillRect(x, yy, w, st * .7);
  const ry = y + ((CLK * .13) % 1.2 - .1) * h, g = X.createLinearGradient(0, ry - h * .06, 0, ry + h * .06);
  g.addColorStop(0, 'rgba(220,255,230,0)'); g.addColorStop(.5, 'rgba(220,255,230,.06)'); g.addColorStop(1, 'rgba(220,255,230,0)'); X.fillStyle = g; X.fillRect(x, ry - h * .06, w, h * .12);
  X.restore();
}
function noiseRect(x, y, w, h, a = 1, sc = 1) {   // chiado (padrao de granulacao do core.js)
  if (!GRAIN) grain(0, 0); X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.globalAlpha = a;
  const ox = hsh(Math.floor(CLK * 30)) * 512, oy = hsh(Math.floor(CLK * 30) + 5) * 512; X.translate(x - ox * sc, y - oy * sc); X.scale(sc, sc);
  X.fillStyle = X.createPattern(GRAIN, 'repeat'); X.fillRect(0, 0, w / sc + 1024, h / sc + 1024); X.restore();
}
// uma tela da parede de monitores (sala de seguranca, plano n): conteudo = cenario c visto pela camera de seguranca,
// mapeado no quadrilatero projetado do monitor (afim pelos cantos). acts = atores do cenario c
const MW = (i, j) => { const y = -1.2 + i * .9, z = 1.75 + j * .55; return [[7.172, y + .35, z - .2], [7.172, y - .35, z - .2], [7.172, y - .35, z + .2], [7.172, y + .35, z + .2]] };
function feedQuad(n, i, j) { const P = MW(i, j).map(v => proj(n, ...v)); const s = P.slice().sort((a, b) => a[1] - b[1]), top = s.slice(0, 2).sort((a, b) => a[0] - b[0]), bot = s.slice(2).sort((a, b) => a[0] - b[0]); return { tl: top[0], tr: top[1], bl: bot[0], br: bot[1] } }
function feed(n, i, j, c, o = {}) {
  const q = feedQuad(n, i, j); X.save(); X.beginPath(); X.moveTo(...q.tl.slice(0, 2)); X.lineTo(...q.tr.slice(0, 2)); X.lineTo(...q.br.slice(0, 2)); X.lineTo(...q.bl.slice(0, 2)); X.closePath(); X.clip();
  X.transform((q.tr[0] - q.tl[0]) / 2400, (q.tr[1] - q.tl[1]) / 2400, (q.bl[0] - q.tl[0]) / 1350, (q.bl[1] - q.tl[1]) / 1350, q.tl[0], q.tl[1]);
  if (c) { X.fillStyle = '#000'; X.fillRect(0, 0, 2400, 1350); plateImg(c, 'A', o.dim ?? .9); const L = LIT[litFor(c)]; for (const a of (o.acts || [])) { if (a.z == null) a.z = 0; drawActor(c, a, CLK, a.lit || L) }
    if (o.after) o.after(); X.save(); X.globalCompositeOperation = 'multiply'; X.fillStyle = 'rgba(80,95,140,.5)'; X.fillRect(0, 0, 2400, 1350); X.restore(); ccGrade(0, 0, 2400, 1350); noiseRect(0, 0, 2400, 1350, .1, 2) }
  else { X.fillStyle = '#111'; X.fillRect(0, 0, 2400, 1350); noiseRect(0, 0, 2400, 1350, .75, 3); X.fillStyle = 'rgba(0,0,0,.45)'; X.fillRect(0, 560, 2400, 230); X.font = '700 120px Inter'; X.textAlign = 'center'; X.fillStyle = 'rgba(230,240,232,.85)'; X.fillText('SEM SINAL', 1200, 720) }
  if (o.label) ccHud(0, 0, 2400, 1350, o.label, o.lt || 0, 70);
  X.restore();
  X.save(); X.globalCompositeOperation = 'lighter'; const cx = (q.tl[0] + q.br[0]) / 2, cy = (q.tl[1] + q.br[1]) / 2; glowAt(cx, cy, Math.abs(q.tr[0] - q.tl[0]) * 1.1, 'rgba(120,170,150,A)', .12); X.restore();
}
// tela do monitor em close: a moldura escura do monitor (inset em px; < 0 = ja fora da tela) e o vidro por cima
function bezel(inset) {
  if (inset < -20) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const iy = inset * .62, r = 34; X.fillStyle = '#0a0b0d'; X.beginPath(); X.rect(0, 0, W, H); X.roundRect(inset, iy, W - 2 * inset, H - 2 * iy, r); X.fill('evenodd');
  X.strokeStyle = 'rgba(160,175,190,.18)'; X.lineWidth = 3; X.beginPath(); X.roundRect(inset - 4, iy - 4, W - 2 * inset + 8, H - 2 * iy + 8, r + 4); X.stroke();
  const g = X.createLinearGradient(0, 0, W * .55, H); g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(.35, 'rgba(255,255,255,0)'); X.fillStyle = g; X.fillRect(inset, iy, W - 2 * inset, H - 2 * iy);
  X.restore();
}
function staticBurst(k) {   // chiado tomando a tela, com rasgos horizontais
  if (k <= 0) return; X.save(); X.setTransform(1, 0, 0, 1, 0, 0); fill('#0b0c0d', k * .85); noiseRect(0, 0, W, H, k, 2.2);
  for (let i = 0; i < 14; i++) { const y = hsh(i * 3.1 + Math.floor(CLK * 30)) * H, h = 4 + hsh(i * 7.7 + Math.floor(CLK * 30)) * 40; X.fillStyle = `rgba(${hsh(i) > .5 ? '230,240,235' : '0,0,0'},${.5 * k})`; X.fillRect(0, y, W, h) }
  X.restore();
}

// ---- posicoes das cenas ----
const CO1 = [[13.5, -5.7], [9.0, -5.6], [4.6, -5.4]];          // n1_exit: corre na direcao da camera
const CO2 = [[.7, 16.0], [-.5, 6.2]];                              // nr_wide: a viela com entulho
const CO3 = [[.45, 14.6], [-.35, 7.0]];                            // nr_wide: rosto em movimento
const CO4 = [[-31.0, .0], [-23.0, 1.4]];                           // hp_wide: rumo ao hospital
const CO5 = [[23.7, 9.3], [22.0, 11.5], [20.85, 13.55]];           // hp_look: ate a porta de servico
const IRH = [-.5, -5.3];                                           // hc_corr: atras da maca
const CRD = [[23.9, 9.7], [22.6, 11.3], [21.45, 12.95]];           // hp_look: a criatura chega a porta
const HIDE_OCC = occDepth('hc_corr', [[-1.12, -.38, -7.85, -5.75, 0, .87]]);
const roofX = lt => lerp(-2.6, 4.6, lt / 1.25);
// a criatura na camera da porta (hp_cctv): fareja a porta, ergue a cabeca para a lente, salta na camera
function crCctv(n, lt, T) {
  const up = eout(clamp((lt - .75) / .14)), lunge = clamp((lt - 1.88) / .32), sn = 1 - up;
  const p = [lerp(21.55, 24.2, ein(lunge)), lerp(12.85, 10.0, ein(lunge))], z = 2.6 * Math.sin(Math.PI * .5 * lunge);
  return crAt3(n, p[0], p[1], z, T, { k: 0, neck: lerp(.95, 1, up), crouch: lerp(.45, .2, up) + .3 * lunge, rear: .55 * up * (1 - lunge), face: lerp(.15, 1, up), look: [0, lerp(.4, -.9, up)],
    headR: -22 * up, tiltH: 14 * up * Math.sin(CLK * 1.3) + 10 * sn * Math.sin(CLK * 3), headX: 5 * sn * Math.sin(CLK * 16), eyeGlow: lerp(.5, 1, up), still: .4 + .5 * up, jaw: .5 * lunge, run: lunge > 0 ? 1 : 0, ph: lunge * 3, breath: 1.6 }, { dir: -1 });
}

G('g_cold',
  // 1. a perseguicao
  [0, { p: 'n1_exit', cam: follow('n1_exit', lt => WKpos(CO1, lt, 0, 1.75), 1.15, (lt, u) => lerp(1.55, 1.95, u)), handheld: 1.2, fin: .14, occ: truckOcc3('n1_exit'),
    over: nightOver('n1_exit', { bk: .35 }), screen: nightScr(1), actors: (lt, T) => [IR('n1_exit', CO1, lt, 0, 1.75, T, { wp: lookBack(CO.glance(lt, .72, 1.22)) })] }],
  [1.55, { p: 'nr_wide', cam: dolly([1200, 690, 1.3], [1190, 730, 1.55]), handheld: 1.0, over: nrOver('nr_wide'), screen: nrScr(.8),
    actors: (lt, T) => [IR('nr_wide', CO2, lt, 0, 1.7, T, { wp: lookBack(CO.glance(lt, .85, 1.32)) })] }],
  [3.05, { p: 'nr_wide', cam: follow('nr_wide', lt => WKpos(CO3, lt, 0, 2.1), 1.58, (lt, u) => lerp(2.7, 3.15, u)), handheld: 1.0, over: nrOver('nr_wide'), screen: nrScr(.8, lt => heartbeat(CLK, .45)),
    actors: (lt, T) => [IR('nr_wide', CO3, lt, 0, 2.1, T, { wp: { ...lookBack(CO.glance(lt, .5, 1.3)), sweat: 1 } })] }],
  // 2. a criatura: galope pela beirada do telhado e o salto
  [5.0, { p: 'nr_roof', cam: (lt, u) => camOn('nr_roof', roofX(lt) + 1.6, 34.3, 12.0, lerp(1.35, 1.62, u)), handheld: .8, occ: nrRoofOcc, over: nrOver('nr_roof'), screen: nrScr(.85),
    actors: (lt, T) => { const x = roofX(lt), j = clamp((lt - 1.0) / .25); return [crGal('nr_roof', x, 34.3 - 2.2 * j, 11.4 + 1.3 * Math.sin(Math.PI * j) - 1.2 * j * j, x + 2.6, T, { crouch: .32 - .2 * Math.sin(Math.PI * j) })] } }],
  [6.25, { p: 'nr_wide', cam: dolly([1200, 640, 1.3], [1205, 675, 1.58]), handheld: 1.0, shake: lt => lt > .2 && lt < .55 ? .55 : 0, over: nrOver('nr_wide'), screen: nrScr(.8),
    actors: (lt, T) => { const fall = clamp(lt / .22), run = clamp((lt - .32) / 1.25), cp = [lerp(-1.4, .55, run), lerp(28.0, 12.4, run)];
      return [IR('nr_wide', [[.65, 10.8], [-.55, 4.9]], lt, 0, 1.6, T, { wp: lookBack(CO.glance(lt, .75, 1.3)) }),
        crGal('nr_wide', cp[0], cp[1], 3.2 * (1 - fall) * (1 - fall), run * 15.7, T, { crouch: lt < .45 ? .9 - 1.6 * Math.max(0, lt - .22) : .34, run: lt < .32 ? 0 : 1, k: 0, eyeGlow: 1 })] } }],
  [7.75, { p: 'nr_wide', cam: (lt, u) => crHeadCam('nr_wide', WKpos([[-1.3, 14.0], [-.9, 8.4]], lt, 0, 1.05), .95, lerp(3.0, 3.4, u)), handheld: .8, over: nrOver('nr_wide'), screen: nrScr(.85, lt => heartbeat(CLK, .7)),
    actors: (lt, T) => { const p = WKpos([[-1.3, 14.0], [-.9, 8.4]], lt, 0, 1.05); return [crGal('nr_wide', p[0], p[1], 0, lt * 5.4, T, { neck: .3, jaw: .35 + .2 * Math.sin(CLK * 11), eyeGlow: 1, face: .12 })] } }],
  [8.75, { p: 'hp_wide', cam: follow('hp_wide', lt => WKpos(CO4, lt, 0, 1.4), 1.3, (lt, u) => lerp(2.1, 1.65, eio(u))), handheld: 1.1, over: hpOver('hp_wide'), screen: hpScr(),
    actors: (lt, T) => [IR('hp_wide', CO4, lt, 0, 1.4, T, { wp: lookBack(CO.glance(lt, .3, .78), .05) })] }],
  // 3. o esconderijo
  [10.0, { p: 'hp_look', cam: dolly(() => camOn('hp_look', 22.6, 10.6, 1.3, 1.25), () => camOn('hp_look', 21.0, 13.5, 1.3, 1.6)), handheld: .9, under: lt => { const a = svdAng(lt); if (a > .5) doorSwing('hp_look', SVD, a, '#06070a') },
    over: (lt, T) => { lampGlow('hp_look'); hpOver('hp_look')(lt, T) }, screen: hpScr(.85),
    actors: (lt, T) => {
      if (lt < 1.0) return [IR('hp_look', CO5, lt, 0, 1.0, T)];
      if (lt < 1.3) return [A('irmao', [20.85, 13.55], pose(POSE.door(), { ex: 'panic', pack: 1, sweat: .9, turn: .7, lean: 12 }), { T, dir: -1 })];
      const u = clamp((lt - 1.3) / .32), p = [lerp(20.85, 19.7, u), lerp(13.55, 14.05, u)], a = A('irmao', p, pose(walkPose(u * 2.4, 1, 1), { ex: 'panic', pack: 1, lean: 20 }), { T, dir: -1, alpha: 1 - clamp((u - .5) / .4) });
      a.clip = () => { const f0 = proj('hp_look', 20.07, 14.8, 0), f1 = proj('hp_look', 20.07, 14.8, 3.0); X.moveTo(f0[0], f0[1] + 300); X.lineTo(f1[0], f1[1] - 300); X.lineTo(2600, f1[1] - 300); X.lineTo(2600, f0[1] + 300); X.closePath() };
      return [a] } }],
  [11.7, { p: 'hc_corr', cam: push('hc_corr', IRH, 1.0, 1.85, 2.35), handheld: .5, occ: HIDE_OCC,
    over: (lt, T) => { const f = flick(CLK); darkness(.36 + .22 * (1 - f), [{ x: 1200, y: 420, r: 340, a: .45 * f }]); corrLamp('hc_corr', .8); particles('dust', CLK, { n: 26, col: '220,235,255', a: .4 }) },
    screen: (lt, T) => heartbeat(CLK, .8),
    actors: (lt, T) => [A('irmao', IRH, pose(POSE.hideMouth(), { ex: 'scared', pack: 1, sweat: 1, tears: .35, turn: .2, look: [.85 * Math.sin(lt * 1.6), .1] }), { T, dir: 1, br: 3.2 })] }],
  [13.4, { p: 'hc_corr', cam: push('hc_corr', IRH, 1.0, 3.5, 3.95, 0, 0), handheld: .35, occ: HIDE_OCC,
    over: (lt, T) => { const f = flick(CLK); darkness(.3 + .2 * (1 - f), [{ x: 1200, y: 420, r: 340, a: .45 * f }]); corrLamp('hc_corr', .8) },
    screen: (lt, T) => heartbeat(CLK, 1),
    actors: (lt, T) => [A('irmao', IRH, pose(POSE.hideMouth(), { ex: 'scared', pack: 1, sweat: 1, tears: .6, turn: lerp(.2, -.05, eio(clamp((lt - .5) / .3))), look: [lerp(.8, -.2, eio(clamp((lt - .5) / .3))), lerp(.1, -.15, clamp((lt - .5) / .3))] }), { T, dir: 1, br: 3.6 })] }],
  [14.6, { p: 'hp_look', cam: dolly(() => camOn('hp_look', 22.9, 10.5, 1.0, 1.35), () => camOn('hp_look', 21.6, 12.8, 1.0, 1.8)), handheld: .5, under: () => doorSwing('hp_look', SVD, 4, '#06070a'),
    over: (lt, T) => { lampGlow('hp_look', .9); hpOver('hp_look')(lt, T) }, screen: hpScr(.9, lt => heartbeat(CLK, .7)),
    actors: (lt, T) => { const w = walkPath(CRD, lt, 0, 1.0), s = clamp((lt - 1.0) / .2), mv = lt < 1.0;
      return [crAt3('hp_look', w.p[0], w.p[1], 0, T, { k: mv ? .6 : 0, run: 0, ph: w.ph, neck: lerp(.6, .95, s), crouch: .45, face: .12, look: [0, .3], eyeGlow: .75, tiltH: 16 * s * Math.sin(CLK * 1.1), headX: 4 * s * Math.sin(CLK * 15), still: mv ? .25 : .55, breath: 1.5 }, { dir: -1 })] } }],
  // 4. o misterio: a sala de seguranca vazia, a parede de monitores
  [16.0, { p: 'hs_desk', extra: ['hc_cctv'], cam: dolly([1290, 560, 1.12], () => { const q = feedQuad('hs_desk', 1, 0); return [(q.tl[0] + q.br[0]) / 2, (q.tl[1] + q.br[1]) / 2, 2.3] }, e => eio(e) * .92), handheld: .35,
    over: (lt, T) => {
      darkness(.66, [0, 1, 2].flatMap(i => [0, 1].map(j => { const q = feedQuad('hs_desk', i, j); return { x: (q.tl[0] + q.br[0]) / 2, y: (q.tl[1] + q.br[1]) / 2 + 80, r: 520, a: .5 } })));
      const tq = Math.floor(lt * 12) / 12;
      feed('hs_desk', 1, 0, 'hp_cctv', { label: 'CAM 02 — ENTRADA DE SERVIÇO', lt: lt + 2, acts: [crAt3('hp_cctv', ...WKpos(CRD, tq + .2, 0, 1.6), 0, T, { k: .6, ph: tq * 2.6, neck: .8, crouch: .45, face: .12, eyeGlow: .7, still: .3 }, { dir: -1 })] });
      feed('hs_desk', 0, 0, 'hc_cctv', { label: 'CAM 04 — CORREDOR B', lt: lt + 5, acts: [A('irmao', IRH, pose(POSE.hideMouth(), { ex: 'scared', pack: 1 }), { T, dir: 1 })] });
      feed('hs_desk', 1, 1, null);
      feed('hs_desk', 2, 0, 'hp_wide', { label: 'CAM 01 — RUA', lt: lt + 9 });
      feed('hs_desk', 0, 1, 'hp_arrive', { label: 'CAM 03 — EMERGÊNCIA', lt: lt + 1 });
      feed('hs_desk', 2, 1, Math.sin(CLK * 3) > .6 ? null : 'hc_run', { label: 'CAM 05 — CORREDOR A', lt: lt + 3 });
      particles('dust', CLK, { n: 18, col: '200,220,255', a: .35 }) } }],
  [17.4, { p: 'hp_cctv', cam: (lt, u) => camOn('hp_cctv', 21.9, 12.6, .7, lerp(1.4, 1.85, eio(u))), handheld: 0, over: (lt, T) => lampGlow('hp_cctv', .8),
    screen: (lt, T, u) => { ccGrade(0, 0, W, H); ccHud(0, 0, W, H, 'CAM 02 — ENTRADA DE SERVIÇO', lt + 3.4, 34); noiseRect(0, 0, W, H, .09, 2);
      if (lt > 1.2 && lt < 1.3) staticBurst(.35); bezel(lerp(64, -40, eio(clamp(lt / 2.0)))); staticBurst(clamp((lt - 2.2) / .08)) },
    actors: (lt, T) => [crCctv('hp_cctv', Math.floor(lt * 12) / 12, T)] }]);

// ---- o botao DEIXE O LIKE (call-to-action visual, nao e um botao de verdade) ----
// lt = tempo desde a entrada; d = duracao total; o.y = altura do centro (px da tela 1920x1080)
function thumbIcon(x, y, s, fk, col = '#fff') {   // joinha: punho + mao; fk = preenchimento 0..1
  X.save(); X.translate(x, y); X.scale(s / 100, s / 100); X.translate(-50, -52);
  const hand = () => { X.beginPath(); X.moveTo(36, 44); X.lineTo(50, 16); X.quadraticCurveTo(55, 7, 63, 10); X.quadraticCurveTo(70, 14, 67, 25); X.lineTo(63, 38);
    X.lineTo(84, 38); X.quadraticCurveTo(95, 39, 93, 51); X.lineTo(87, 82); X.quadraticCurveTo(84, 91, 74, 91); X.lineTo(36, 91); X.closePath() };
  const cuff = () => { X.beginPath(); X.roundRect(10, 43, 18, 48, 4) };
  X.lineJoin = 'round'; X.lineWidth = 7.5; X.strokeStyle = col;
  if (fk > 0) { X.globalAlpha = fk; X.fillStyle = col; hand(); X.fill(); cuff(); X.fill(); X.globalAlpha = 1 }
  hand(); X.stroke(); cuff(); X.stroke(); X.restore();
}
function likeCTA(lt, d, o = {}) {
  if (lt < 0 || lt > d) return;
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0);
  const inn = back(clamp(lt / .5)), out = 1 - eio(clamp((lt - (d - .45)) / .45)), a = clamp(lt / .25) * out, s = (.4 + .6 * inn) * lerp(.85, 1, out);
  const press = o.press ?? 1.25, pk = clamp((lt - press) / .14), pop = lt > press ? Math.exp(-(lt - press) * 6) * Math.sin(clamp((lt - press) / .32) * Math.PI) : 0;
  const h = 120; X.font = '900 50px Montserrat'; const tw = X.measureText('DEIXE O LIKE').width, w = h + 26 + tw + 52, cx = W / 2, cy = o.y ?? H - 232;
  X.translate(cx, cy); X.scale(s, s); X.globalAlpha = a;
  // brilho atras (pulsa devagar; mais forte no clique)
  const gl = .32 + .1 * Math.sin(lt * 3.2) + .45 * pop;
  const g = X.createRadialGradient(0, 0, 20, 0, 0, w * .75); g.addColorStop(0, `rgba(255,255,255,${.22 * gl})`); g.addColorStop(.5, `rgba(255,70,60,${.12 * gl})`); g.addColorStop(1, 'rgba(255,70,60,0)'); X.fillStyle = g; X.fillRect(-w, -w * .6, w * 2, w * 1.2);
  // pilula de vidro escuro
  X.fillStyle = 'rgba(14,15,19,.78)'; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2); X.fill();
  X.strokeStyle = `rgba(255,255,255,${.22 + .35 * pop})`; X.lineWidth = 2.5; X.stroke();
  const sh = X.createLinearGradient(0, -h / 2, 0, h / 2); sh.addColorStop(0, 'rgba(255,255,255,.12)'); sh.addColorStop(.5, 'rgba(255,255,255,0)'); X.fillStyle = sh; X.beginPath(); X.roundRect(-w / 2 + 3, -h / 2 + 3, w - 6, h / 2, [h / 2, h / 2, 8, 8]); X.fill();
  // reflexo que passa pela pilula
  const sx = lerp(-w * .9, w * .9, clamp((lt - .55) / .7)); if (lt > .55 && lt < 1.25) { X.save(); X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, h / 2); X.clip();
    const sg = X.createLinearGradient(sx - 60, 0, sx + 60, 0); sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(.5, 'rgba(255,255,255,.22)'); sg.addColorStop(1, 'rgba(255,255,255,0)'); X.fillStyle = sg; X.fillRect(sx - 60, -h / 2, 120, h); X.restore() }
  // circulo do icone: fica vermelho quando o joinha "aperta"
  const ix = -w / 2 + h / 2 + 4, ir = h / 2 - 12, rc = mixc('#2a2c33', '#ff3b30', pk);
  X.fillStyle = rc; X.beginPath(); X.arc(ix, 0, ir, 0, 7); X.fill();
  if (pop > .01) { X.strokeStyle = `rgba(255,120,100,${pop})`; X.lineWidth = 4; X.beginPath(); X.arc(ix, 0, ir + 10 + 40 * (1 - pop), 0, 7); X.stroke();
    for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2 + .3, r0 = ir + 12 + 46 * clamp((lt - press) / .45); X.fillStyle = `rgba(255,${150 + 60 * (i % 2)},120,${pop})`; X.beginPath(); X.arc(ix + Math.cos(an) * r0, Math.sin(an) * r0, 5, 0, 7); X.fill() } }
  thumbIcon(ix, -2, (ir * 1.45) * (1 + .28 * pop), pk);
  // texto
  X.font = '900 50px Montserrat'; X.textAlign = 'left'; X.textBaseline = 'middle'; X.fillStyle = '#ffffff';
  X.shadowColor = 'rgba(0,0,0,.4)'; X.shadowBlur = 8; X.fillText('DEIXE O LIKE', ix + ir + 26, 3); X.shadowBlur = 0;
  X.restore();
}

// ---- o final sem tela preta: a cidade a noite, a criatura no telhado (a mesma do inicio do episodio), o titulo e o botao
// b126 ("Fim do episodio 3.") e a pausa g_card usam o mesmo plano, com a camera no relogio do episodio (sem salto no corte)
const endShot = (o = {}) => ({ p: 'n1_wide', nocap: 1, handheld: .2, occ: truckOcc3('n1_wide'), fin: o.fin, fout: o.fout,
  cam: () => { const t = CLK - tinv(BT(126)); return [lerp(1265, 1205, clamp(t / 10)), lerp(700, 640, clamp(t / 10)), lerp(1.1, 1.28, eio(clamp(t / 10)))] },
  over: nightOver('n1_wide', { extra: () => eyeGlints('n1_wide', [[CR1[0] + .25, CR1[1], CR1[2] + .62]], .55 + .35 * Math.sin(CLK * 1.7)) }),
  actors: (lt, T) => [crAt3('n1_wide', ...CR1, T, { neck: .7, crouch: .5, still: .9, face: .85, look: [0, .4], eyeGlow: 1, breath: 1 }, { dir: 1 })],
  screen: (lt, T) => { nightGrade(1); fill('#04060c', .4); titleCard(o.tt ? o.tt(lt) : lt, null, 'FIM DO EPISÓDIO 3', { size: 86, dy: -70 }); if (o.cta) o.cta(lt) } });
S(GAT('g_final'), endShot({ fin: .8, tt: lt => lt - .5 }));
G('g_card', [0, endShot({ tt: lt => lt + 5, cta: lt => likeCTA(lt, 6.05), fout: .45 })]);
