// ===================== DIA 35: O DESAPARECIMENTO DE SEU ZE (falas 77 a 88) =====================
// Lousa e planta de emergencia (mkb_lousa2), cantinho de dormir a noite (mkb_corner), corredor escuro (mkb_aisle),
// porta FUNCIONARIOS e relogio da parede (mkb_back).
const L2 = { it: [-11.1, 4.3], ze: [-11.3, 5.55], gu: [-10.95, 4.95] };
const l2A = (ch, at, p, ex, T, o = {}) => A(ch, at, pose(p || POSE.idle(), { ex, turn: o.turn ?? .4, ...(o.q || {}) }), { T, dir: o.dir ?? 1, ...(o.A || {}) });
// planta de emergencia do mercado (insert em tela cheia): o dedo do Itham percorre o caminho ate a porta de carga
function plantaCard(lt, d) {
  const a = clamp(lt / .2) * (1 - clamp((lt - d + .25) / .25)); if (a <= 0) return; const s = backOut(clamp(lt / .3));
  X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = a; X.fillStyle = 'rgba(10,14,30,.55)'; X.fillRect(0, 0, W, H);
  X.translate(W / 2, H * .47); X.rotate(-.02); X.scale(s, s); const w = 1180, h = 700; outl(8);
  X.fillStyle = '#f7f4ea'; X.beginPath(); X.roundRect(-w / 2 - 26, -h / 2 - 70, w + 52, h + 96, 18); X.fill(); X.stroke();
  X.fillStyle = '#2f9a55'; X.fillRect(-w / 2 - 22, -h / 2 - 66, w + 44, 58); X.fillStyle = '#fff'; X.font = '400 44px Anton'; X.textAlign = 'center'; X.fillText('PLANTA DE EMERGÊNCIA', 0, -h / 2 - 20);
  X.fillStyle = '#d8ecff'; X.fillRect(-w / 2, -h / 2, w, h); X.strokeStyle = '#2a5d9a'; X.lineWidth = 10; X.strokeRect(-w / 2, -h / 2, w, h);
  X.lineWidth = 5; for (let i = 0; i < 6; i++) { const x = -w / 2 + 150 + i * 176; X.strokeRect(x - 26, -h / 2 + 110, 52, 330) }   // gondolas
  X.fillStyle = '#2a5d9a'; X.font = '400 30px Anton'; X.fillText('DEPÓSITO', w / 2 - 170, -h / 2 + 60); X.fillText('BANHEIRO', -w / 2 + 170, -h / 2 + 60);
  // porta da frente com X vermelho (zumbis); porta de carga com interrogacao
  X.fillStyle = '#e8452e'; X.fillRect(-90, h / 2 - 16, 180, 22); X.strokeStyle = '#e8152e'; X.lineWidth = 14; X.beginPath(); X.moveTo(-50, h / 2 + 30); X.lineTo(50, h / 2 + 110); X.moveTo(50, h / 2 + 30); X.lineTo(-50, h / 2 + 110); X.stroke();
  X.fillStyle = '#2f9a55'; X.fillRect(w / 2 - 16, -h / 2 + 30, 26, 150); X.fillStyle = INK; X.font = '400 64px Anton'; X.fillText('?', w / 2 + 52, -h / 2 + 130);
  X.font = '400 30px Anton'; X.fillStyle = '#2f9a55'; X.fillText('CARGA', w / 2 - 80, -h / 2 + 210);
  // caminho tracejado ate a carga
  const P = [[-260, h / 2 - 90], [-260, -h / 2 + 470], [500, -h / 2 + 470], [500, -h / 2 + 100]], k = clamp((lt - .5) / 1.3);
  X.setLineDash([22, 18]); X.lineDashOffset = -lt * 60; X.strokeStyle = '#e8452e'; X.lineWidth = 10; X.beginPath(); let tot = 0; const seg = []; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); seg.push(l); tot += l }
  let rem = tot * k, tip = P[0]; X.moveTo(...P[0]); for (let i = 1; i < P.length && rem > 0; i++) { const u = Math.min(1, rem / seg[i - 1]); tip = [lerp(P[i - 1][0], P[i][0], u), lerp(P[i - 1][1], P[i][1], u)]; X.lineTo(...tip); rem -= seg[i - 1] } X.stroke(); X.setLineDash([]);
  X.fillStyle = '#e8452e'; X.beginPath(); X.arc(P[0][0], P[0][1], 18, 0, 7); X.fill(); outl(4); X.stroke(); X.fillStyle = INK; X.font = '400 26px Anton'; X.fillText('VOCÊS ESTÃO AQUI', P[0][0], P[0][1] + 52);
  // o dedo do Itham
  X.save(); X.translate(tip[0] + 14, tip[1] + 18); X.rotate(-.5); outl(7); X.fillStyle = '#fff'; X.beginPath(); X.roundRect(-20, 0, 40, 130, 20); X.fill(); X.stroke(); X.beginPath(); X.roundRect(-40, 90, 80, 120, 30); X.fill(); X.stroke(); X.restore();
  X.restore();
}
S(LT(77) - .15, { p: 'mkb_lousa2', cam: (lt) => camOn('mkb_lousa2', -11.2, 4.4, 1.5, 1.2 + lt * .02), under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => [l2A('itham', [-11.0, 3.6], POSE.point(), 'determined', T, { turn: -.4, dir: -1 }), l2A('seuze', L2.ze, POSE.chin && POSE.chin(), 'worried', T, { dir: -1 })],
  post: (lt) => plantaCard(lt, wtt('Precisamos', 326.6) - LT(77) - .05) });
S(wtt('Precisamos', 326.6) - .1, { p: 'mkb_lousa2', cam: dolly(() => camOn('mkb_lousa2', -11.2, 4.9, 1.2, 1.25), () => camOn('mkb_lousa2', -11.2, 4.9, 1.2, 1.35)), under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => [l2A('itham', L2.it, null, 'determined', T, { dir: 1 }), l2A('seuze', L2.ze, null, 'worried', T, { dir: -1 })] });
S(LT(78) - .12, { p: 'mkb_lousa2', dof: 1, cam: dolly(() => camOn('mkb_lousa2', L2.ze[0], L2.ze[1], 1.45, 1.75, -40, -20), () => camOn('mkb_lousa2', L2.ze[0], L2.ze[1], 1.45, 1.9, -40, -20)), under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => [l2A('itham', L2.it, null, 'determined', T, { dir: 1 }), l2A('seuze', L2.ze, POSE.chin(), 'stern', T, { dir: -1 })] });
// Gustavo aparece do nada entre os dois
S(LT(79) - .12, { p: 'mkb_lousa2', cam: (lt) => camOn('mkb_lousa2', -11.1, 4.95, 1.2, 1.3 + .08 * backOut(clamp(lt / .2))), shake: (lt) => lt < .25 ? .3 : 0, under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => { const t2 = T > wtt('comida', 334.6);
    return [l2A('itham', [L2.it[0], L2.it[1] - .15 * clamp(lt / .2)], lt < .3 ? POSE.scared() : null, lt < 1.2 ? 'shock' : 'annoyed', T, { dir: 1 }), l2A('seuze', [L2.ze[0], L2.ze[1] + .15 * clamp(lt / .2)], lt < .3 ? POSE.scared() : null, lt < 1.2 ? 'shock' : 'deadpan', T, { dir: -1 }),
      { ...l2A('gustavo', L2.gu, t2 ? POSE.armsOut() : POSE.shrug(), t2 ? 'grin' : 'smile', T, { turn: .2 }), alpha: clamp(lt / .12) }] },
  post: (lt) => { if (lt < .7) pop(lt, W * .5, H * .2, 'TCHAN!', { size: 70, col: '#ff8fc0', d: .7 }); }, over: (lt) => { if (lt < .5) { const p = proj('mkb_lousa2', L2.gu[0], L2.gu[1], .9), u = lt / .5; X.save(); X.globalAlpha = 1 - u; X.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; X.beginPath(); X.arc(p[0] + Math.cos(a) * 160 * u, p[1] + Math.sin(a) * 200 * u, 40 + 30 * u, 0, 7); X.fill() } X.restore() } } });
S(LT(80) - .12, { p: 'mkb_lousa2', dof: 1, cam: dolly(() => camOn('mkb_lousa2', L2.it[0], L2.it[1], 1.45, 1.7, 40, -20), () => camOn('mkb_lousa2', L2.it[0], L2.it[1], 1.45, 1.85, 40, -20)), shake: (lt, T) => T > wtt('principal', 339.5) - .1 && T < wtt('principal', 339.5) + .3 ? .25 : 0,
  under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => [l2A('itham', L2.it, POSE.point(), 'angry', T, { dir: 1, turn: .2 }), l2A('gustavo', L2.gu, null, 'love', T, { dir: -1, })] });
S(LT(81) - .12, { p: 'mkb_lousa2', dof: 1, lit: 'love', cam: dolly(() => camOn('mkb_lousa2', L2.gu[0], L2.gu[1], 1.5, 2.0, 0, -30), () => camOn('mkb_lousa2', L2.gu[0], L2.gu[1], 1.5, 2.2, 0, -30)), under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => [l2A('gustavo', L2.gu, POSE.handsFace(), 'swoon', T, { turn: 0, q: { cheek: 1 } })],
  post: (lt) => { fill('#ff5fa0', .05); heartsFX(lt, W * .5, H * .42, 1, { n: 14, r: 360, side: 1 }) } });
// narrador: Gustavo percebe que esta perdendo o controle (luz de vilao, ele olha a planta)
S(LT(82) - .1, { p: 'mkb_lousa2', lit: 'villain', cam: (lt) => camOn('mkb_lousa2', -11.35, 3.9, 1.5, 1.7 + lt * .08, -60, -20), under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => [l2A('gustavo', [-11.15, 3.8], lt < 2 ? { b: TG(-10, -40), f: TG(16, -104) } : POSE.chin(), lt < 2 ? 'worried' : 'suspicious', T, { turn: -.6, dir: -1, q: { look: [-1, -.3] } })],
  over: (lt) => { villainFX(clamp(lt / 1.5)); nightFX(.45, [{ x: W * .4, y: H * .35, r: 900, k: .8 }], '20,10,40') } });
// Seu Ze pega a lanterna e vai para os fundos
S(LT(83) - .12, { p: 'mkb_lousa2', cam: dolly(() => camOn('mkb_lousa2', -11.2, 5.2, 1.3, 1.45), () => camOn('mkb_lousa2', -11.1, 5.4, 1.3, 1.5)), under: lousaUnder({ latas: 30, tally: 35, tent: 3 }, 'mkb_lousa2'),
  actors: (lt, T) => { const go = clamp((T - wtt('Ninguém', 352.4)) / 1.2); return [
    l2A('seuze', [lerp(L2.ze[0], -10.2, go), lerp(L2.ze[1], 6.4, go)], go > 0 ? pose(walkPose(lt * 2, 1, 0), { f: TG(60, -60), hold: 'flashlightOn' }) : { b: [-12, -6], f: TG(60, -60), hold: lt > .4 ? 'flashlightOn' : null }, 'determined', T, { dir: go > 0 ? 1 : -1 }),
    l2A('itham', L2.it, null, 'worried', T, { dir: 1 }), l2A('gustavo', [-11.3, 3.85], POSE.hug(), 'smug', T, { dir: 1 })] } });

// ---------- pausa: os ponteiros do relogio giram; o lugar do Seu Ze continua vazio ----------
function clockSpin(n, k) { const c = proj(n, -6.4, 19.92, 2.75), r = .3 * pxm(n, -6.4, 19.92);
  X.save(); X.translate(c[0], c[1]); outl(7); X.fillStyle = '#ffffff'; X.beginPath(); X.arc(0, 0, r * 1.05, 0, 7); X.fill();
  X.lineWidth = 4; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; X.beginPath(); X.moveTo(Math.cos(a) * r * .85, Math.sin(a) * r * .85); X.lineTo(Math.cos(a) * r * .97, Math.sin(a) * r * .97); X.stroke() }
  const hand = (a, l, w) => { X.lineWidth = w; X.beginPath(); X.moveTo(0, 0); X.lineTo(Math.sin(a) * l, -Math.cos(a) * l); X.stroke() };
  hand(k * 6.283 * 2 + 1, r * .55, 9); hand(k * 6.283 * 24, r * .8, 6); X.fillStyle = '#e8452e'; X.beginPath(); X.arc(0, 0, 8, 0, 7); X.fill(); X.restore() }
GSH.g_relogio = [
  [0, { p: 'mkb_back', lit: 'nightT', cam: (lt) => camOn('mkb_back', -6.4, 19.9, 2.5, 2.0 + lt * .2), over: (lt) => { clockSpin('mkb_back', lt / 1.1); nightFX(.35, [], '12,14,40') } }],
  [1.1, { p: 'mkb_corner', lit: 'lanternT', cam: (lt) => camOn('mkb_corner', 9.7, 3.2, .8, 1.45 + lt * .05), actors: (lt, T) => n10Acts(lt, T, { ze: null, it: 'worried', gu: n10Sit('gustavo', N10.gu, 'smug', { T }) }).filter(a => a && a.ch != 'seuze'),
    over: night10(), post: (lt) => pop(lt - .2, W * .3, H * .3, '?', { size: 90, col: '#fff' }) }]];
// sem o Seu Ze: o colchao dele vazio
const n10NoZe = (lt, T, o) => n10Acts(lt, T, o).filter(a => a && a.ch != 'seuze');
S(LT(84) - .12, { p: 'mkb_corner', lit: 'lanternT', cam: dolly(() => camOn('mkb_corner', N10.it[0], N10.it[1], .9, 1.8, 0, -20), () => camOn('mkb_corner', N10.it[0], N10.it[1], 1.0, 2.0, 0, -20)),
  actors: (lt, T) => n10NoZe(lt, T, { it: 'worried', gu: n10Sit('gustavo', N10.gu, 'neutral', { T }) }), over: night10() });
S(LT(85) - .12, { p: 'mkb_corner', lit: 'lanternT', dof: 1, cam: dolly(() => camOn('mkb_corner', N10.gu[0], N10.gu[1], .9, 2.2, 0, -20), () => camOn('mkb_corner', N10.gu[0], N10.gu[1], .9, 2.4, 0, -20)),
  actors: (lt, T) => { const fake = T > wtt('tragédia', 362.4) - .3, hide = T < wtt('Quer', 361.2);
    return n10NoZe(lt, T, { it: 'worried', gu: n10Sit('gustavo', N10.gu, fake ? 'sad' : hide ? 'grin' : 'shock', { T, p: hide ? { over: 'f', b: [-12, -6], f: TG(10, -104) } : fake ? POSE.handsFace() : POSE.sitWall() }) }) }, over: night10() });

// ---------- pausa: a busca no escuro (lata que cai, Bob fareja ate a porta do banheiro, batidas) ----------
STARTLE_G.push(['g_busca', .95, 1]);
const bsLight = (n, at, ang) => (lt, T) => { const g = scr(n, at[0], at[1], 1.3); nightFX(.7, [{ x: g.x, y: g.y, r: 160, k: .9, cone: [ang, .3, 1500] }], '8,10,30') };
GSH.g_busca = [
  [0, { p: 'mkb_aisle', lit: 'nightT', cam: (lt) => camOn('mkb_aisle', .0, 7.4, 1.0, 1.15 + lt * .05), handheld: .5,
    actors: (lt, T) => { const y = lerp(9.4, 8.2, clamp(lt / 1.6)), jump = lt > .95 ? Math.sin(clamp((lt - .95) / .35) * Math.PI) : 0;
      return [A('itham', [.25, y], pose(lt < .95 ? { ...walkPose(lt * 1.6, .6, 0), f: TG(60, -60), hold: 'flashlightOn' } : POSE.scared(), { ex: lt < .95 ? 'worried' : 'scared', turn: lt > .95 ? .7 : .2 }), { T, dir: -1, z: .25 * jump }),
        DOG_('mkb_aisle', [-.35, y - .2], { ex: lt < .95 ? 'sniff' : 'alert', k: lt < .95 ? 1 : 0, ph: lt * 2, jump: jump * .8 }, { dir: -1 })] },
    over: (lt, T) => { bsLight('mkb_aisle', [.25, 8.6], Math.PI * .5)(lt, T); if (lt > .7 && lt < 1.6) { const u = clamp((lt - .7) / .3), p = proj('mkb_aisle', -1.3, 8.3, lerp(1.3, .08, u * u)), sc = pxm('mkb_aisle', -1.3, 8.3) / 170; X.save(); X.translate(p[0], p[1]); X.rotate(u * 7 + (u >= 1 ? lt * 3 : 0)); X.scale(sc, sc); outl(5); X.fillStyle = '#e8452e'; X.beginPath(); X.roundRect(-16, -22, 32, 44, 6); X.fill(); X.stroke(); X.fillStyle = '#fff'; X.fillRect(-16, -8, 32, 14); X.strokeRect(-16, -8, 32, 14); X.restore() } },
    post: (lt) => { if (lt > .95) pop(lt - .95, W * .3, H * .4, 'CLANG!', { size: 80, col: '#ffd166' }) } }],
  [1.6, { p: 'mkb_back', lit: 'nightT', cam: (lt) => camOn('mkb_back', -8.6, 19.0, .9, 1.3 + lt * .06), handheld: .3,
    actors: (lt, T) => [DOG_('mkb_back', [lerp(-7.4, -8.6, clamp(lt / 1.0)), lerp(18.0, 19.15, clamp(lt / 1.0))], { ex: lt < 1.0 ? 'sniff' : 'growl', k: lt < 1.0 ? 1 : 0, ph: lt * 2.5, bark: lt > 1.1 ? 1 : 0 }, { dir: -1 }),
      A('itham', [-7.3, 18.9], pose({ b: [-12, -6], f: TG(60, -60), hold: 'flashlightOn' }, { ex: 'worried', turn: -.3 }), { T, dir: -1 })],
    over: bsLight('mkb_back', [-7.3, 18.9], -Math.PI * .85), post: (lt) => { if (lt > 1.1) pop(lt - 1.1, W * .32, H * .5, 'AU! AU!', { size: 64, col: '#fff' }) } }],
  [3.2, { p: 'mkb_back', lit: 'nightT', cam: (lt) => camOn('mkb_back', -9.0, 19.9, 1.1, 1.8 + lt * .1), shake: () => .2, under: (lt) => doorFx('mkb_back', 0, lt),
    over: bsLight('mkb_back', [-7.4, 18.4], -Math.PI * .6), post: (lt) => { pop(lt - .1, W * .58, H * .35, 'TOC! TOC! TOC!', { size: 64, col: '#fff' }) } }]];
// a porta FUNCIONARIOS: k = 0 fechada .. 1 aberta (abre para fora, dobradica a esquerda); tremida quando batem
function doorFx(n, k, t = 0, knock = 1) {
  const x0 = -9.525, x1 = -8.475, y = 19.9, h = 2.1, an = k * 1.75, sh = knock && k == 0 ? Math.sin(t * 40) * .008 * (Math.sin(t * 6) > 0) : 0;
  const Q = (pts, fill) => { X.beginPath(); pts.map(v => proj(n, ...v)).forEach((p, i) => i ? X.lineTo(p[0], p[1]) : X.moveTo(p[0], p[1])); X.closePath(); X.fillStyle = fill; X.fill(); outl(6); X.stroke() };
  X.save();
  if (k > 0) { Q([[x0, y, 0], [x1, y, 0], [x1, y, h], [x0, y, h]], '#1e2230');   // vao escuro (banheiro)
    const p = proj(n, -9.0, y + .4, .45), s = pxm(n, -9.0, y + .4) / 170; X.save(); X.translate(p[0], p[1]); X.scale(s, s); X.fillStyle = '#d9dde8'; outl(5); X.beginPath(); X.roundRect(-40, -60, 80, 60, 20); X.fill(); X.stroke(); X.beginPath(); X.roundRect(-30, -130, 60, 70, 10); X.fill(); X.stroke(); X.restore() }
  const ex = x0 + Math.cos(an) * 1.05, ey = y - Math.sin(an) * 1.05;
  Q([[x0 + sh, y, 0], [ex + sh, ey, 0], [ex + sh, ey, h], [x0 + sh, y, h]], '#e0913f');
  const hp = proj(n, lerp(x0, ex, .86), lerp(y, ey, .86) - .02, 1.0); X.fillStyle = INK; X.beginPath(); X.arc(hp[0], hp[1], 7, 0, 7); X.fill();
  X.restore();
}
const BK = { it: [-7.35, 19.1], bob: [-8.05, 18.75], ze: [-9.0, 19.55], gu: [-7.2, 17.6] };
S(LT(86) - .12, { p: 'mkb_back', lit: 'nightT', cam: dolly(() => camOn('mkb_back', -8.8, 19.3, 1.2, 1.5), () => camOn('mkb_back', -8.8, 19.3, 1.2, 1.65)), shake: () => .12, under: (lt) => doorFx('mkb_back', 0, lt),
  actors: (lt, T) => [A('itham', BK.it, pose({ b: [-12, -6], f: TG(60, -60), hold: 'flashlightOn' }, { ex: 'shock', turn: -.6 }), { T, dir: -1 }), DOG_('mkb_back', BK.bob, { ex: 'alert', sit: 1, wag: 1, look: [-1, -.3] }, { dir: -1 })],
  over: bsLight('mkb_back', BK.it, -Math.PI * .7), post: (lt) => pop(lt - .3, W * .3, H * .3, '(abafado)', { size: 40, col: '#cfd8ff', rot: -.05 }) });
GSH.g_abre = [[0, { p: 'mkb_back', lit: 'nightT', cam: (lt) => camOn('mkb_back', -8.8, 19.3, 1.2, 1.55), under: (lt) => doorFx('mkb_back', eio(clamp(lt / .35)), lt, 0),
  actors: (lt, T) => { const out = clamp((lt - .4) / .6); return [A('itham', BK.it, pose(lt < .35 ? POSE.reach() : POSE.scared(), { ex: 'shock', turn: -.6 }), { T, dir: -1 }), DOG_('mkb_back', BK.bob, { ex: 'happy', wag: 1, jump: out > .5 ? .4 : 0 }, { dir: -1 }),
    out > 0 ? A('seuze', [BK.ze[0], lerp(19.85, BK.ze[1], out)], pose({ b: TG(-50, -40), f: TG(50, -40) }, { ex: 'angry', messy: 1, turn: .1 }), { T, dir: 1, alpha: clamp(out * 3) }) : null] },
  over: bsLight('mkb_back', BK.it, -Math.PI * .7) }]];
S(LT(87) - .12, { p: 'mkb_back', lit: 'nightT', dof: 1, cam: dolly(() => camOn('mkb_back', BK.ze[0], BK.ze[1], 1.45, 2.1, 0, -20), () => camOn('mkb_back', BK.ze[0], BK.ze[1], 1.45, 2.3, 0, -20)), shake: () => .15, under: (lt) => doorFx('mkb_back', 1, lt, 0),
  actors: (lt, T) => [A('seuze', BK.ze, pose({ b: TG(-50, -40), f: TG(60 + 20 * Math.sin(lt * 9), -90) }, { ex: 'angry', messy: 1, turn: .2 }), { T, dir: 1 })],
  over: (lt) => { const z = scr('mkb_back', BK.ze[0], BK.ze[1], 1.5); nightFX(.4, [{ x: z.x, y: z.y, r: 900 * z.s, k: .9, warm: .2 }], '12,14,40');
    const h = proj('mkb_back', BK.ze[0], BK.ze[1], 1.55), sc = pxm('mkb_back', BK.ze[0], BK.ze[1]) / 170;
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (lt * 1.4 + i / 3) % 1; X.save(); X.globalAlpha = .75 * (1 - u); X.fillStyle = '#e8ecf4'; outl(3); X.beginPath(); X.arc(h[0] + sx * sc * (70 + 50 * u), h[1] - sc * (20 + 90 * u), sc * (12 + 22 * u), 0, 7); X.fill(); X.stroke(); X.restore() } } });
// Gustavo atras deles: close com sorriso de vilao
S(LT(88) - .12, { p: 'mkb_back', lit: 'villain', dof: 1, cam: dolly(() => camOn('mkb_back', BK.gu[0], BK.gu[1], 1.5, 1.9, 60, -10), () => camOn('mkb_back', BK.gu[0], BK.gu[1], 1.5, 2.15, 60, -10)), under: (lt) => doorFx('mkb_back', 1, lt, 0),
  actors: (lt, T) => [A('seuze', BK.ze, pose(POSE.idle(), { ex: 'angry', messy: 1, turn: .4 }), { T, dir: 1, blur: 4 }), A('itham', BK.it, pose(POSE.idle(), { ex: 'relief', turn: .4 }), { T, dir: 1, blur: 4 }),
    A('gustavo', BK.gu, pose({ b: [-12, -6], f: TG(16, -96) }, { ex: 'evil', turn: -.5, q: undefined, look: [-1, -.2] }), { T, dir: -1, noGest: 1, lockHead: 1 })],
  over: (lt) => { villainFX(1); nightFX(.5, [{ x: W * .45, y: H * .4, r: 700, k: .85 }], '20,8,40') } });
// ---------- pausa: Bob olha desconfiado; o sorriso do Gustavo some; DIA 50 ----------
GSH.g_bob35 = [
  [0, { p: 'mkb_back', lit: 'nightT', dof: 1, cam: (lt) => camOn('mkb_back', BK.bob[0], BK.bob[1], .5, 2.2 + lt * .1, -40, -40), under: (lt) => doorFx('mkb_back', 1, lt, 0),
    actors: (lt, T) => [DOG_('mkb_back', BK.bob, { ex: lt < .3 ? 'happy' : 'growl', sit: 1, look: [lt < .3 ? -1 : 1, 0], tiltH: lt > .3 ? .3 : 0 }, { dir: lt < .3 ? -1 : 1 })],
    post: (lt) => { if (lt > .35) pop(lt - .35, W * .62, H * .3, 'HMMM...', { size: 54, col: '#fff' }) } }],
  [1.0, { p: 'mkb_back', lit: 'nightT', dof: 1, cam: (lt) => camOn('mkb_back', BK.gu[0], BK.gu[1], 1.5, 2.15, 60, -10),
    actors: (lt, T) => [A('gustavo', BK.gu, pose(lt < .3 ? { b: [-12, -6], f: TG(16, -96) } : POSE.idle(), { ex: lt < .3 ? 'evil' : 'shock', turn: -.2, look: [1, .3] }), { T, dir: -1, noGest: 1, lockHead: 1 })],
    post: (lt) => { if (lt > .3) { X.save(); X.fillStyle = '#9ad7ff'; const p = [W * .58, H * .3 + lt * 60]; X.beginPath(); X.ellipse(p[0], p[1], 10, 16, 0, 0, 7); X.fill(); outl(3); X.stroke(); X.restore() } } }],
  [1.6, { p: 'mkv_wide', fin: .2, cam: dolly([1200, 650, 1.06], [1190, 660, 1.12]), handheld: .2, post: (lt) => dayStamp(lt, 2.1, 50, 'METADE DO DESAFIO') }]];
