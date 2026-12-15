// ===================== ABERTURA FRIA (20 s antes do inicio original) E O BOTAO "DEIXE O LIKE" NO FINAL =====================
// E SO UMA PREVIA, uma cena a parte que nao muda nada da historia (pedido do usuario): o policial nao e nenhum personagem
// do episodio e nada do que acontece aqui entra na trama. E a pausa g_cold (anchor 0 em gaps.json): T parado em 0, lt de 0 a 20.
//  1. a perseguicao (0-5,7 s): um policial corre pela rua e pela viela com a lanterna, gritando "socorro"; a criatura (o mesmo
//     desenho do creature.js) galopa pela beirada do telhado, salta para a rua e corre atras dele;
//  2. a queda (5,7-12,7 s): o rosto em panico, a cabeca da criatura correndo; ele tropeca na frente de uma porta de aco meio
//     aberta (o vao embaixo e preto) e cai; sentado no chao, olha para tras: nada; no escuro do vao, dois olhos se abrem;
//  3. o arrasto (12,7-15,1 s): a cabeca dela sai do escuro, morde o tornozelo e ela o arrasta para dentro do vao, gritando;
//  4. o silencio (15,1-20 s): a lanterna caida apontando para o vao, o bone no chao; os olhos no escuro; ela salta na camera.
// O final do episodio fica como era ("FIM DO EPISODIO 3" na tela preta); o botao DEIXE O LIKE entra por cima.

Object.assign(CHARS, {
  policial: { shirt: '#3d5d94', shirt2: '#31507f', pants: '#1c2232', skin: '#f0e2d0', hair: 'cap', h: 1.80, uniform: 1, radio: 1, police: 1 },
  policial2: { shirt: '#3d5d94', shirt2: '#31507f', pants: '#1c2232', skin: '#f0e2d0', hair: 'short', h: 1.80, uniform: 1, radio: 1, police: 1 },   // sem o bone (caiu na queda)
});
Object.assign(POSE, {
  propBack: () => ({ b: [-38, 12], f: [-28, 20], lb: [82, 6], lf: [70, 24], lean: -12, sit: 1 }),         // sentado no chao, apoiado nas maos
  fallReach: () => ({ b: [80, -30], f: [100, -25], lb: [-28, 30], lf: [40, -20], lean: 26 }),             // caindo de frente, bracos adiante
  dragged: k => ({ b: [160 + 24 * Math.sin(k), 30 + 30 * Math.sin(k + 1)], f: [176 + 22 * Math.sin(k + 2.2), 20 + 34 * Math.sin(k + 3)], lb: [86, 2], lf: [80, 8], lean: -4, sit: 1 }),
});
const CO = { glance: (lt, a, b) => clamp(Math.min((lt - a) / .14, (b - lt) / .2)) };
// olhar para tras correndo: a cabeca gira para o lado de onde ele veio (g 0..1), olhos arregalados
const lookBack = (g, to = -.4) => g > .02 ? { turn: lerp(.75, to, g), look: [-g * .9, -.1 * g], ex: 'scared', tilt: -6 * g } : {};
// os gritos do policial (lt da abertura): a boca abre nesses trechos (o audio.py poe a voz nos mesmos tempos)
const COP_V = [[.45, 1.25], [5.75, 7.0], [11.95, 12.75], [12.85, 14.95]];
const copScream = lt => { for (const [a, b] of COP_V) if (lt > a - .05 && lt < b) return clamp(Math.min((lt - a + .05) / .08, (b - lt) / .1)); return 0 };
const scrFace = (L, o = {}) => { const s = copScream(L); return s > .1 ? { ex: 'shock', mouth: .75 + .25 * s * Math.abs(Math.sin(CLK * 13)), ...o } : o };
// o policial correndo (lanterna acesa na mao, suor); L = lt da abertura (para os gritos)
const PR = (n, pts, lt, t0, t1, T, L, o = {}) => WK(n, 'policial', pts, lt, t0, t1, T, { run: o.run ?? 1, ex: 'scared', A: o.A,
  wp: { lean: 22, sweat: .8, mouth: .45 + .25 * Math.sin(CLK * 9), hold: 'flashlightOn', ...(o.wp || {}), ...scrFace(L) } });
// a criatura correndo (galope); x,y,z no mundo; d = distancia percorrida (fase do galope)
const crGal = (n, x, y, z, d, T, o = {}, ao = {}) => crAt3(n, x, y, z, T, { run: 1, k: 0, ph: d / .98, neck: .4, crouch: .32, face: .1, look: [0, .3], eyeGlow: .9, still: .65, breath: 1.4, ...o }, { dir: 1, ...ao });
// centro da cabeca da criatura (para a camera seguir): ~1,4 m a frente e ~0,9 m acima do ponto dos pes
const crHeadCam = (n, p, z, zoom, dir = 1, fw = 1.4) => { const c = proj(n, p[0], p[1], z), m = pxm(n, p[0], p[1]); return [c[0] + dir * fw * m, c[1], zoom] };
// personagem girado em torno de um ponto (caindo/deitado): w = ponto do mundo que fica fixo, hp = altura do pivo (unidades do boneco)
function pivotA(n, ch, w, p, T, rot, hp, o = {}) {
  const q = proj(n, w[0], w[1], w[2] || 0), s = pxm(n, w[0], w[1]) * 1.75 / 285 * (o.k || 1), hh = hp * s;
  const a = A(ch, [w[0], w[1]], p, { T, ...o }); a.sc = [q[0], q[1] + hh]; a.s = s; a.k = 1; a.rot = rot; a.rotY = hh; return a;
}

// ---- a porta de aco meio aberta (nr_side / nr_low): o vao preto, a escuridao que vaza para o chao, o recorte de quem entra
const VQ = [[-3.42, -8.4, 0], [-3.42, -8.4, 1.17], [-3.42, -5.6, 1.37], [-3.42, -5.6, 0]];
function voidDark(n, k = 1, holes = []) {   // escurece o vao e o chao na frente dele (por cima dos atores); holes = luzes [{x,y,r,a}]
  if (k <= 0) return; const P = VQ.map(v => proj(n, ...v)), F = [[-3.42, -8.6, 0], [-3.42, -5.4, 0], [-2.35, -5.4, 0], [-2.35, -8.6, 0]].map(v => proj(n, ...v));
  DKX.setTransform(.5, 0, 0, .5, 0, 0); DKX.globalCompositeOperation = 'source-over'; DKX.clearRect(0, 0, 2400, 1350);
  const poly = Q => { DKX.beginPath(); Q.forEach((q, i) => i ? DKX.lineTo(q[0], q[1]) : DKX.moveTo(q[0], q[1])); DKX.closePath() };
  DKX.fillStyle = `rgba(1,1,3,${.95 * k})`; poly(P); DKX.fill();
  const w0 = [(P[0][0] + P[3][0]) / 2, (P[0][1] + P[3][1]) / 2], w1 = [(F[2][0] + F[3][0]) / 2, (F[2][1] + F[3][1]) / 2], g = DKX.createLinearGradient(w0[0], w0[1], w1[0], w1[1]);
  g.addColorStop(0, `rgba(1,1,3,${.88 * k})`); g.addColorStop(.6, `rgba(1,1,3,${.35 * k})`); g.addColorStop(1, 'rgba(1,1,3,0)'); DKX.fillStyle = g; poly(F); DKX.fill();
  DKX.globalCompositeOperation = 'destination-out';
  for (const L of holes) { const r = DKX.createRadialGradient(L.x, L.y, 0, L.x, L.y, L.r); r.addColorStop(0, `rgba(0,0,0,${L.a ?? .8})`); r.addColorStop(1, 'rgba(0,0,0,0)'); DKX.fillStyle = r; DKX.beginPath(); DKX.arc(L.x, L.y, L.r, 0, 7); DKX.fill() }
  DKX.globalCompositeOperation = 'source-over'; X.drawImage(DKC, 0, 0, 2400, 1350);
}
// recorte: so o que esta abaixo da borda da porta e a esquerda do batente direito (o resto fica atras da parede)
const voidClip = n => () => { const a = proj(n, -3.42, -8.4, 1.17), b = proj(n, -3.42, -5.6, 1.37), c = proj(n, -3.42, -5.6, 0), sl = (b[1] - a[1]) / (b[0] - a[0]);
  X.moveTo(-600, a[1] - sl * (a[0] + 600)); X.lineTo(b[0], b[1]); X.lineTo(c[0], c[1]); X.lineTo(c[0], 1800); X.lineTo(-600, 1800); X.closePath() };
// a lanterna caida no chao: ang = direcao do feixe no mundo (graus; 0 = +y, 90 = +x); on 0..1
function groundTorch(n, x, y, ang, on = 1, z = .045) {
  const a = ang * D2R, dx = Math.sin(a), dy = Math.cos(a), p0 = proj(n, x - dx * .13, y - dy * .13, z), p1 = proj(n, x + dx * .13, y + dy * .13, z), m = pxm(n, x, y);
  if (on > .02) {   // o feixe no chao: cone aditivo da lente ate ~5 m, e a mancha de luz onde ele bate
    const f = proj(n, x + dx * 5, y + dy * 5, .05), ux = f[0] - p1[0], uy = f[1] - p1[1], L = Math.hypot(ux, uy) || 1, nx = -uy / L, ny = ux / L, sp = .3 * L;
    X.save(); X.globalCompositeOperation = 'lighter'; const g = X.createLinearGradient(p1[0], p1[1], f[0], f[1]);
    g.addColorStop(0, `rgba(255,236,190,${.42 * on})`); g.addColorStop(.5, `rgba(255,230,180,${.16 * on})`); g.addColorStop(1, 'rgba(255,230,180,0)'); X.fillStyle = g;
    X.beginPath(); X.moveTo(p1[0] + nx * m * .03, p1[1] + ny * m * .03); X.lineTo(f[0] + nx * sp, f[1] + ny * sp); X.lineTo(f[0] - nx * sp, f[1] - ny * sp); X.lineTo(p1[0] - nx * m * .03, p1[1] - ny * m * .03); X.closePath(); X.fill();
    glowAt(p1[0], p1[1], Math.max(10, m * .22), 'rgba(255,245,215,A)', .7 * on); X.restore() }
  X.save(); X.lineCap = 'round'; X.strokeStyle = INK; X.lineWidth = Math.max(5, m * .085); X.beginPath(); X.moveTo(p0[0], p0[1]); X.lineTo(p1[0], p1[1]); X.stroke();
  X.strokeStyle = '#2b2f36'; X.lineWidth = Math.max(3, m * .06); X.stroke();
  X.fillStyle = on > .02 ? '#fff6d8' : '#8a8f96'; X.beginPath(); X.arc(p1[0], p1[1], Math.max(3, m * .045), 0, 7); X.fill(); X.restore();
}
// o bone do policial caido no chao
function copCap(n, x, y, ang = 0) {
  const p = proj(n, x, y, .05), m = pxm(n, x, y), s = m / 300; X.save(); X.translate(p[0], p[1]); X.scale(s, s); X.rotate(ang * D2R);
  X.strokeStyle = INK; X.lineWidth = 4 / Math.max(s, .2) * .25 + 3; X.fillStyle = '#171c26'; X.beginPath(); X.ellipse(30, 10, 34, 9, 0, 0, 7); X.fill(); X.stroke();
  X.fillStyle = '#1f2632'; X.beginPath(); X.moveTo(-48, 10); X.bezierCurveTo(-48, -34, 40, -34, 40, 10); X.closePath(); X.fill(); X.stroke();
  X.fillStyle = '#d9b04a'; X.beginPath(); X.roundRect(-14, -22, 18, 15, 3); X.fill(); X.restore();
}

// ---- posicoes ----
const CO1 = [[13.5, -5.7], [9.0, -5.6], [4.6, -5.4]];          // n1_exit: corre na direcao da camera
const CO2 = [[.7, 16.0], [-.5, 6.2]];                              // nr_wide: a viela com entulho
const CO3 = [[.45, 14.6], [-.35, 7.0]];                            // nr_wide: rosto em movimento
const roofX = lt => lerp(-2.6, 4.6, lt / 1.25);
const MAN = [-3.05, -9.35];        // nr_side: onde ele fica sentado depois da queda (quadril)
const TORCH = [-2.55, -7.75];      // onde a lanterna cai
const CAP = [-2.35, -8.55];        // o bone
// os olhos dela no escuro do vao: a cabeca fica ~1,55 m a esquerda do ponto dos pes e ~0,5 m do chao (pose baixa, de frente)
const CRLOW = { neck: 1, crouch: .9, face: 1, look: [0, -.1], headY: 118 };
function crGlints(n, y, z, k = 1) { if (k <= 0) return; const m = pxm(n, -3.4, y); X.save(); X.globalCompositeOperation = 'lighter';
  for (const d of [-.13, .13]) { const p = proj(n, -3.4, y + d, z); glowAt(p[0], p[1], Math.max(5, m * .07), 'rgba(225,238,255,A)', .95 * k); glowAt(p[0], p[1], Math.max(2, m * .022), 'rgba(255,255,255,A)', k) } X.restore() }
const RUN7 = [[-2.75, -2.6], [-3.0, -8.35]];
const sideCam = (y, z, zoom, dx = 0, dy = 0) => camOn('nr_side', -3.0, y, z, zoom, dx, dy);

// ---- o policial nas cenas da porta de aco (nr_side) ----
// a queda: corre da direita para a esquerda, tropeca, cai de frente e escorrega; a lanterna e o bone voam
function copFall(n, lt, T, L) {
  if (lt < .8) return [PR(n, RUN7, lt, 0, .8, T, L, { wp: lookBack(CO.glance(lt, .2, .62), -.1) })];
  const u = clamp((lt - .8) / .24), sl = clamp((lt - 1.04) / .3), y = -8.35 - .35 * eout(u) - .3 * eout(sl);
  return [pivotA(n, lt > .97 ? 'policial2' : 'policial', [-3.0, y], pose(POSE.fallReach(), { ex: 'shock', mouth: .7, sweat: 1, turn: .2 }), T, -84 * ein(u * .6 + .4 * eout(u)) - 3 * Math.sin(Math.PI * sl), 0, { dir: -1 })];
}
const torchFly = lt => { const u = clamp((lt - .84) / .3); return { x: lerp(-3.0, TORCH[0], u), y: lerp(-8.6, TORCH[1], u), z: .045 + 1.0 * (1 - u) + .7 * Math.sin(Math.PI * u), ang: -60 + 720 * eout(u) + 20 * Math.sin(lt * 9) * (1 - clamp((lt - 1.14) / .2)) } };
const capFly = lt => { const u = clamp((lt - .95) / .3); return { x: lerp(-3.0, CAP[0], u), y: lerp(-9.1, CAP[1], u), z: .05 + 1.45 * (1 - u) + .3 * Math.sin(Math.PI * u), ang: lerp(-80, 25, eout(u)) } };
// sentado no chao, apoiado nas maos, ofegante
const copSit = (T, o = {}, L = 0) => A('policial2', MAN, pose(POSE.propBack(), { ex: 'scared', turn: .55, look: [.9, .05], sweat: 1, mouth: .35 + .2 * Math.sin(CLK * 7), lean: -12 + 3 * Math.sin(CLK * 6), ...o, ...scrFace(L) }), { T, dir: 1, br: 3.6, noBlink: o.noBlink });
// a criatura no vao (de frente para a esquerda; a cabeca ~1,35 m a esquerda do ponto dos pes), recortada pela porta
const crVoid = (n, y, T, o = {}) => { const a = crAt3(n, -3.32, y, 0, T, { k: 0, neck: .85, crouch: .75, face: .35, look: [-.4, .3], eyeGlow: 1, still: .7, breath: 1.6, ...o }, { dir: -1 }); a.clip = voidClip(n); return a };
// o arrasto: a criatura recua para dentro do vao com o tornozelo dele na boca; ele deitado de costas, os bracos para tras
const dragY = lt => lt < .15 ? lerp(-5.9, -7.05, back(lt / .15)) : lt < 1.9 ? lerp(-7.05, -5.0, eio((lt - .15) / 1.75)) : lerp(-5.0, -2.6, ein((lt - 1.9) / .35));
function copDrag(n, lt, T, L) {
  const cy = dragY(lt), jaw = lt < .12 ? lerp(.2, 1, lt / .12) : lerp(1, .3, clamp((lt - .12) / .05));
  const cr = crVoid(n, cy, T, { neck: lt < .15 ? lerp(.85, 1, lt / .15) : 1, crouch: .85, jaw, face: .25, look: [-.6, .5], tiltH: 10 * Math.sin(CLK * 9), headY: (lt < .15 ? lerp(70, 128, eout(lt / .15)) : 128) + 6 * Math.sin(CLK * 14) * (lt > .15 ? 1 : 0), k: lt > .2 ? .5 : 0, ph: -cy * 1.2 });
  if (lt < .15) return [copSit(T, { ex: 'shock', mouth: .9, turn: .3, look: [.5, .5] }, L), cr];
  const fy = cy - 1.2, yank = clamp((lt - .15) / .08), rot = lerp(-25, -82, eout(yank)) + 4 * Math.sin(CLK * 11);
  const m = pivotA(n, 'policial2', [-3.05, fy, .12], pose(POSE.dragged(CLK * 9), { ex: 'shock', mouth: .8 + .2 * Math.abs(Math.sin(CLK * 13)), sweat: 1, turn: .45, look: [-.2, -.6] }), T, rot, 0, { dir: 1, noBlink: 1 });
  m.clip = voidClip(n); m.alpha = 1 - clamp((lt - 2.18) / .08);
  return [m, cr];
}
// a lanterna no arrasto: chutada, gira e para apontando para o vao
const torchAng = lt => lt < .55 ? 0 : lerp(0, -430, eout(clamp((lt - .55) / .9)));
const beamHit = n => proj(n, -3.42, -7.35, .32);   // onde o feixe bate no escuro do vao
// ultima cena: a criatura no vao (pes em y) e o ponto da cabeca dela na tela (~1,2 m a esquerda, rente ao chao)
const crY17 = lt => lerp(-5.95, -6.45, eio(clamp((lt - 1.0) / .8)));
const crHead17 = lt => proj('nr_side', -3.4, crY17(lt) - 1.55, lerp(.52, .62, clamp((lt - 1.95) / .3)));
const h0x = () => proj('nr_side', -3.42, -7.1, .45)[0], h0y = () => proj('nr_side', -3.42, -7.1, .45)[1];

G('g_cold',
  // 1. a perseguicao
  [0, { p: 'n1_exit', cam: follow('n1_exit', lt => WKpos(CO1, lt, 0, 1.75), 1.15, (lt, u) => lerp(1.55, 1.95, u)), handheld: 1.2, fin: .14, occ: truckOcc3('n1_exit'),
    over: nightOver('n1_exit', { bk: .35 }), screen: nightScr(1), actors: (lt, T) => [PR('n1_exit', CO1, lt, 0, 1.75, T, lt, { wp: lookBack(CO.glance(lt, .9, 1.4)) })] }],
  [1.6, { p: 'nr_wide', cam: dolly([1200, 690, 1.3], [1190, 730, 1.55]), handheld: 1.0, over: nrOver('nr_wide'), screen: nrScr(.8),
    actors: (lt, T) => [PR('nr_wide', CO2, lt, 0, 1.6, T, 1.6 + lt, { wp: lookBack(CO.glance(lt, .75, 1.22)) })] }],
  // a criatura: galope pela beirada do telhado e o salto
  [3.0, { p: 'nr_roof', cam: (lt, u) => camOn('nr_roof', roofX(lt) + 1.6, 34.3, 12.0, lerp(1.35, 1.62, u)), handheld: .8, occ: nrRoofOcc, over: nrOver('nr_roof'), screen: nrScr(.85),
    actors: (lt, T) => { const x = roofX(lt), j = clamp((lt - 1.0) / .25); return [crGal('nr_roof', x, 34.3 - 2.2 * j, 11.4 + 1.3 * Math.sin(Math.PI * j) - 1.2 * j * j, x + 2.6, T, { crouch: .32 - .2 * Math.sin(Math.PI * j) })] } }],
  [4.25, { p: 'nr_wide', cam: dolly([1200, 640, 1.3], [1205, 675, 1.58]), handheld: 1.0, shake: lt => lt > .2 && lt < .55 ? .55 : 0, over: nrOver('nr_wide'), screen: nrScr(.8),
    actors: (lt, T) => { const fall = clamp(lt / .22), run = clamp((lt - .32) / 1.15), cp = [lerp(-1.4, .55, run), lerp(28.0, 13.4, run)];
      return [PR('nr_wide', [[.65, 10.8], [-.55, 4.9]], lt, 0, 1.6, T, 4.25 + lt, { wp: lookBack(CO.glance(lt, .65, 1.2)) }),
        crGal('nr_wide', cp[0], cp[1], 3.2 * (1 - fall) * (1 - fall), run * 14.6, T, { crouch: lt < .45 ? .9 - 1.6 * Math.max(0, lt - .22) : .34, run: lt < .32 ? 0 : 1, k: 0, eyeGlow: 1 })] } }],
  // 2. o rosto gritando "socorro"; a cabeca dela correndo
  [5.7, { p: 'nr_wide', cam: follow('nr_wide', lt => WKpos(CO3, lt, 0, 1.9), 1.58, (lt, u) => lerp(2.7, 3.15, u)), handheld: 1.0, over: nrOver('nr_wide'), screen: nrScr(.8, lt => heartbeat(CLK, .5)),
    actors: (lt, T) => [PR('nr_wide', CO3, lt, 0, 1.9, T, 5.7 + lt, { wp: { ...lookBack(CO.glance(lt, .05, .55)), sweat: 1 } })] }],
  [7.0, { p: 'nr_wide', cam: (lt, u) => crHeadCam('nr_wide', WKpos([[-1.3, 14.0], [-.9, 8.4]], lt, 0, 1.05), .95, lerp(3.0, 3.4, u)), handheld: .8, over: nrOver('nr_wide'), screen: nrScr(.85, lt => heartbeat(CLK, .7)),
    actors: (lt, T) => { const p = WKpos([[-1.3, 14.0], [-.9, 8.4]], lt, 0, 1.05); return [crGal('nr_wide', p[0], p[1], 0, lt * 5.4, T, { neck: .3, jaw: .35 + .2 * Math.sin(CLK * 11), eyeGlow: 1, face: .12 })] } }],
  // a queda na frente da porta de aco
  [7.95, { p: 'nr_side', cam: (lt, u) => sideCam(lerp(-3.6, -7.6, eio(clamp(lt / 1.15))), .8, lerp(1.25, 1.42, u)), handheld: 1.0, shake: lt => lt > 1.02 && lt < 1.3 ? .6 : 0, over: (lt, T) => { const t = torchFly(lt), c = capFly(lt);
      if (lt > .84) { groundTorch('nr_side', t.x, t.y, t.ang, t.z > .1 ? .12 : 1, t.z); copCap('nr_side', c.x, c.y, c.ang) } nrOver('nr_side')(lt, T) }, screen: nrScr(.85),
    under: () => voidDark('nr_side'),   // aqui ele passa NA FRENTE do vao: o escuro fica por baixo dele
    actors: (lt, T) => copFall('nr_side', lt, T, 7.95 + lt) }],
  // sentado no chao: olha para tras, para a viela... nada
  [9.3, { p: 'nr_side', cam: (lt, u) => sideCam(-9.0, .55, lerp(2.5, 2.75, eio(u))), handheld: .6, over: (lt, T) => { groundTorch('nr_side', ...TORCH, 0, .9 + .1 * Math.sin(CLK * 3)); copCap('nr_side', ...CAP, 25); voidDark('nr_side'); nrOver('nr_side')(lt, T) },
    screen: nrScr(.85, lt => heartbeat(CLK, .9)),
    actors: (lt, T) => [copSit(T, { turn: lerp(.2, .75, eio(clamp((lt - .2) / .5))), look: [lerp(.2, 1, eio(clamp((lt - .2) / .5))), .05] }, 9.3 + lt)] }],
  // no escuro do vao, dois olhos se abrem (ele nao ve)
  [10.8, { p: 'nr_side', cam: (lt, u) => sideCam(-7.9, .65, lerp(1.55, 1.7, u)), handheld: .5, over: (lt, T) => { groundTorch('nr_side', ...TORCH, 0, 1); copCap('nr_side', ...CAP, 25); voidDark('nr_side'); crGlints('nr_side', -5.85 - 1.55, .44, clamp((lt - .35) / .25) * (Math.abs(lt - .8) < .04 ? .15 : 1)); nrOver('nr_side')(lt, T) },
    screen: nrScr(.85, lt => heartbeat(CLK, .6)),
    actors: (lt, T) => [copSit(T, { turn: .75, look: [1, .05] }, 10.8 + lt), crVoid('nr_side', -5.85, T, { ...CRLOW, still: 1 })] }],
  // ele ouve, vira para o vao... "SOCORRO!"
  [11.8, { p: 'nr_side', cam: (lt, u) => sideCam(-9.0, .6, lerp(2.7, 3.0, eio(u))), handheld: .5, over: (lt, T) => { groundTorch('nr_side', ...TORCH, 0, 1); voidDark('nr_side'); nrOver('nr_side')(lt, T) },
    screen: nrScr(.85, lt => heartbeat(CLK, 1)),
    actors: (lt, T) => [copSit(T, { turn: lerp(.75, .25, eio(clamp(lt / .3))), look: [lerp(1, .55, eio(clamp(lt / .3))), lerp(.05, .55, eio(clamp(lt / .3)))], ex: 'shock', lean: -18 }, 11.8 + lt)] }],
  // 3. o arrasto para dentro do escuro
  [12.7, { p: 'nr_side', cam: (lt, u) => sideCam(lerp(-7.6, -6.6, eio(clamp((lt - .2) / 2))), .55, lerp(1.6, 1.45, eio(u))), handheld: .9, shake: lt => lt < .3 ? 1.1 - lt * 2 : lt > 1.95 && lt < 2.3 ? .7 : .2,
    flash: .05, over: (lt, T) => { groundTorch('nr_side', ...TORCH, torchAng(lt), lt > .5 && lt < 1.5 ? .6 : 1); copCap('nr_side', ...CAP, 25); const h = beamHit('nr_side'), on = clamp((lt - 1.3) / .3);
      const hd = proj('nr_side', -3.3, dragY(lt) - 1.2, .25), hk = clamp(lt / .08) * (1 - clamp((lt - 1.2) / .5));   // a cabeca dela na luz da lanterna, na mordida
      voidDark('nr_side', 1, [{ x: h[0], y: h[1], r: 170, a: .35 * on }, { x: hd[0], y: hd[1], r: 120, a: .7 * hk }]); nrOver('nr_side')(lt, T) },
    screen: nrScr(.85), actors: (lt, T) => copDrag('nr_side', lt, T, 12.7 + lt) }],
  // 4. o silencio: a lanterna caida apontando para o vao, o bone
  [15.1, { p: 'nr_low', cam: dolly([1200, 690, 1.05], [1260, 640, 1.3]), handheld: .3, over: (lt, T) => { const f = .75 + .25 * flick(CLK * .7); groundTorch('nr_low', ...TORCH, -70, f); copCap('nr_low', ...CAP, 25);
      const h = proj('nr_low', -3.42, -7.35, .32); voidDark('nr_low', 1, [{ x: h[0], y: h[1], r: 150, a: .35 * f }]); particles('dust', CLK, { n: 26, col: '255,236,200', a: .4 }) },
    screen: nrScr(.85) }],
  // os olhos no escuro; a cabeca dela, rente ao chao, entra na luz da lanterna; ela salta na camera
  [17.3, { p: 'nr_side', cam: (lt, u) => { const lu = clamp((lt - 1.95) / .3), h = crHead17(lt); return [lerp(h0x(), h[0], eout(lu)), lerp(h0y(), h[1], eout(lu)), lerp(2.1, 2.75, eio(clamp(lt / 1.9))) + 2.6 * eout(lu) * eout(lu)] }, handheld: .35, shake: lt => lt > 1.95 ? 1.4 : 0,
    over: (lt, T) => { const f = lt > 1.6 && lt < 1.75 ? .3 : 1; groundTorch('nr_side', ...TORCH, -70, f); const h = crHead17(lt), em = clamp((lt - 1.0) / .8);
      voidDark('nr_side', 1, [{ x: h[0], y: h[1], r: 60 + 120 * em, a: .85 * em * f }]); crGlints('nr_side', crY17(lt) - 1.55, .46, clamp((lt - .5) / .3) * (1 - em) * (Math.abs(lt - .95) < .04 ? .1 : 1)) },
    screen: nrScr(.85, lt => { heartbeat(CLK, 1); if (lt > 2.2) fill('#f4f1ea', clamp((2.3 - lt) / .1) * clamp((lt - 2.2) / .04)); fill('#000', clamp((lt - 2.3) / .02)) }),
    actors: (lt, T) => { const em = clamp((lt - 1.0) / .8), lu = clamp((lt - 1.95) / .3);
      const a = crAt3('nr_side', -3.4 + .9 * ein(lu), crY17(lt), 0, T, { k: 0, neck: lerp(.7, 1, em), crouch: .9, face: 1, look: [0, -.1], eyeGlow: 1, still: .9, jaw: lerp(.1, .4, em) + .6 * lu, tiltH: 18 * em * (1 - lu), headY: lerp(120, 95, em) - 60 * eout(lu) + 6 * Math.sin(CLK * 2) }, { dir: -1 });
      a.clip = voidClip('nr_side'); return [a] } }]);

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

// ---- o final: o MESMO do episodio original (tela preta, "FIM DO EPISODIO 3"); so o botao entra por cima, depois da ultima cena.
// O b126 comeca no fim da pausa g_final (GAT), para nao piscar o plano anterior por 0,1 s.
S(GAT('g_final'), { p: null, nocap: 1, screen: (lt, T) => { fill('#000', 1); titleCard(lt, null, 'FIM DO EPISÓDIO 3', { size: 86 }) } });
G('g_card', [0, { p: null, nocap: 1, fout: .45, screen: lt => { fill('#000', 1); titleCard(lt + 3.1, null, 'FIM DO EPISÓDIO 3', { size: 86 }); likeCTA(lt, 6.05) } }]);
