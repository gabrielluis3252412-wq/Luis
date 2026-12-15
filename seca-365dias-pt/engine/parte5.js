// ===================== PARTE 5: DIA 330, 364 E 365 (falas 135 a 161) =====================
// Lagoa Nova: l2_* (Dia 330, seco), l3_* (Dia 364, fim de tarde laranja), l4_* (Dia 365, ceu nublado e chao molhado).
// Casa da familia: fachada em y 16 (x 11 a 18), porta em x 13.1, alpendre ate y 13.5, banco em 14.3, 14.55 (assento .45),
// cadeira de fio em 16.9, 14.6. Terreiro (l*_praca) e o povoado inteiro do alto (l4_alto, 3200x1800, afastamento final).

// ---------- DIA 330: a noticia no radio e a nuvem de algodao ----------
const RADM = [501.95, .22, .41];   // radio em cima da mesa baixa (l2_int)
function radioMesa(n) { const p = proj(n, ...RADM), s = pxm(n, RADM[0], RADM[1]) * 1.75 / 285; X.save(); X.translate(p[0], p[1]); X.scale(s, s); X.strokeStyle = INK; X.lineWidth = 4.5; X.lineJoin = 'round'; drawProp2(X, 'radio', CLK, 1); X.restore() }
const radioSom = (n, a, chiado) => (lt) => { const p = proj(n, RADM[0], RADM[1], RADM[2] + .32); radioWaves(...scrP(p), CLK, a, 1, chiado) };
const intRadio = (n, num = 330) => (lt) => { radioMesa(n); folhinha(n, 'lagoa', num) };
const gbRadio = (T, o = {}) => gbBanco(T, { at: GMZ, ex: 'neutral', p: SIT({ b: TG(30, -60), f: TG(84, -40) }), q: { look: [.5, .3] }, ...o });
const NOTICIA = wtt('notícia', 545.7);
dayShot(330, { p: 'l2_int', cam: CAM('l2_int', [501.8, .3, .6, 1.9, 0, 0], [501.8, .3, .6, 2.05, 0, 0]), under: intRadio('l2_int'), over: radioSom('l2_int', .7, 1),
  actors: (lt, T) => [gbRadio(T, { A: { autoTalk: 0 } })] });
S(LT(135) - .15, { p: 'l2_int', cam: CAM('l2_int', [501.4, .2, 1.0, 1.35, 0, 0], [501.6, .2, .8, 1.6, 0, 0]), under: intRadio('l2_int'),
  over: (lt, T) => radioSom('l2_int', .7, T < NOTICIA ? 1 : .3)(lt), actors: (lt, T) => [gbRadio(T, { ex: T > NOTICIA ? 'confused' : 'tired', A: { autoTalk: 0 } })] });
const NUVENS = wtt('nuvens', 552.9);
S(LT(136) - .15, { p: 'l2_int2', dof: 1, cam: CAM('l2_int2', [501.4, -.1, .9, 1.7, 0, 0], [501.4, -.1, .9, 1.95, 0, 0]), under: intRadio('l2_int2'), over: radioSom('l2_int2', .9, 0),
  actors: (lt, T) => [gbRadio(T, { ex: T > NUVENS ? 'shock' : 'suspicious', q: T > NUVENS ? { squash: .05, look: [.5, .3] } : { look: [.5, .3], tilt: 8 }, A: { autoTalk: 0 } })] });
GSH.g_corre = [[0, { p: 'l2_int', handheld: .3, cam: CAM('l2_int', [502.0, .4, 1.1, 1.3, 0, 0], [502.4, .6, 1.1, 1.36, 0, 0]), under: intRadio('l2_int'),
  actors: (lt, T) => [WK('l2_int', 'gabriel', [GMZ, [502.6, .8], [504.6, 1.6]], lt, 0, .8, T, { run: 1, ex: 'happy', sdir: 1 })] }]];
// la fora: Seu Ze na cadeira de fio do alpendre
const ZCF = [16.7, 14.3], ZST = [16.3, 13.8], GZT = [15.4, 13.6], PORTA_L = [13.1, 15.7];
const zeCadeira = (T, o = {}) => ZE(ZCF, T, { dir: -1, turn: .4, ex: 'tired', ...o, p: o.p || SIT({ over: 'both', b: TG(10, -60, -1), f: TG(20, -64, 1) }) });
S(LT(137) - .15, { p: 'l2_ext', cam: CAM('l2_ext', [15.2, 14.2, 1.3, 1.45, 0, 0], [15.6, 14.0, 1.3, 1.6, 0, 0]),
  actors: (lt, T) => [WK('l2_ext', 'gabriel', [PORTA_L, [14.2, 14.0], GZT], lt, 0, 1.1, T, { run: 1, ex: 'happy', sdir: 1, stop: () => ({ b: TG(-30, -150), f: TG(60, -170) }) }),
    zeCadeira(T, { A: { autoTalk: 0 } })], post: CALOR(.2) });
const PULA = LT(138) + .05;
S(LT(138) - .2, { p: 'l2_ext', handheld: .3, cam: CAM('l2_ext', [16.5, 14.1, 1.3, 1.95, 0, 0], [16.5, 14.1, 1.3, 2.1, 0, 0]), shake: (lt, T) => T > PULA && T < PULA + .4 ? .5 : 0,
  actors: (lt, T) => [T < PULA ? zeCadeira(T, { ex: 'shock' }) : ZE(ZST, T, { dir: -1, turn: .5, ex: 'shock', p: POSE.handsHead(), q: { air: Math.max(0, Math.sin(clamp((T - PULA) / .35) * Math.PI)) * 40 } })], post: CALOR(.2) });
// pausa g_saem: os dois vao para o terreiro olhando o ceu
const ZTE = [12.4, 11.2], GTE = [13.3, 11.5];
GSH.g_saem = [[0, { p: 'l2_ext', cam: CAM('l2_ext', [14.4, 12.6, 1.4, 1.3, 0, 0], [13.6, 12.0, 1.4, 1.38, 0, 0]),
  actors: (lt, T) => [WK('l2_ext', 'ze', [ZST, ZTE], lt, 0, 1.5, T, { ex: 'hope', sdir: -1, stop: () => UP(.8) }), WK('l2_ext', 'gabriel', [GZT, GTE], lt, .1, 1.5, T, { ex: 'hope', sdir: -1 })], post: CALOR(.2) }]];
// o ceu: a nuvenzinha no horizonte (desenhada; o plano l2_ceu e baixo, olhando para cima)
const NUV = (k = 1, x = .36, y = .36) => (lt) => { const dx = Math.sin(CLK * .2) * 10; cloudPuff(W * x + dx, H * y, .9 * k, 1) };
const ceuDuo = (T, o = {}) => [ZE([10.0, 9.4], T, { dir: -1, turn: 0, ex: 'happy', p: o.zp || POSE.pointUp(), q: { back: 1 }, A: { autoTalk: 0 } }), GB([10.9, 9.1], T, { dir: -1, turn: 0, ex: 'hope', q: { back: 1 }, A: { autoTalk: 0 } })];
S(LT(139) - .15, { p: 'l2_ceu', cam: CAM('l2_ceu', [-30, -40, 18, 1.15, 0, 120], [-30, -40, 18, 1.22, 0, 100]), actors: (lt, T) => ceuDuo(T), post: (lt) => { NUV(1)(lt); heatFX(CLK, .25) } });
const GOLHA = (T, o = {}) => GB(GTE, T, { dir: -1, turn: .55, ex: 'suspicious', q: UP(.6), ...o });
const ZOLHA = (T, o = {}) => ZE(ZTE, T, { dir: 1, turn: .55, ex: 'happy', q: UP(.5), ...o });
S(LT(140) - .1, { p: 'l2_ext', dof: 1, cam: CAM('l2_ext', [GTE[0], GTE[1], 1.55, 1.95, 0, 0], [GTE[0], GTE[1], 1.55, 2.05, 0, 0]), actors: (lt, T) => [GOLHA(T)], post: CALOR(.2) });
S(LT(141) - .1, { p: 'l2_ext', dof: 1, cam: CAM('l2_ext', [ZTE[0], ZTE[1], 1.5, 1.95, 0, 0], [ZTE[0], ZTE[1], 1.5, 2.1, 0, 0]),
  actors: (lt, T) => [ZOLHA(T, { ex: 'happy', p: lt > .1 ? POSE.fist() : POSE.idle(), q: { air: lt > .1 && lt < .5 ? Math.sin((lt - .1) / .4 * Math.PI) * 26 : 0 } })], post: CALOR(.2) });
S(LT(142) - .15, { p: 'l2_ceu', dof: 1, cam: CAM('l2_ceu', [-30, -40, 18, 1.5, -180, 60], [-30, -40, 18, 1.7, -200, 50]), post: (lt) => { NUV(1.8, .5, .45)(lt); heatFX(CLK, .2) } });
S(LT(143) - .15, { p: 'l2_ext', dof: 1, cam: CAM('l2_ext', [12.85, 11.35, 1.45, 1.55, 0, 0], [12.85, 11.35, 1.45, 1.68, 0, 0]),
  actors: (lt, T) => [ZOLHA(T, { ex: 'angry', turn: .6, p: POSE.chest(), q: { tilt: -8 } }), GOLHA(T, { ex: 'smile', turn: .45, q: {} })], post: CALOR(.2) });
GSH.g_riem330 = [[0, { p: 'l2_ext', cam: CAM('l2_ext', [12.85, 11.35, 1.4, 1.6, 0, 0], [12.85, 11.35, 1.4, 1.4, 0, 0]),
  actors: (lt, T) => [ZOLHA(T, { q: lt < 1.1 ? riso(lt, .8) : UP(.6), ex: lt < 1.1 ? 'laugh' : 'hope', A: { autoTalk: 0 } }), GOLHA(T, { q: lt < 1.1 ? riso(lt + .3) : UP(.6), ex: lt < 1.1 ? 'laugh' : 'hope', A: { autoTalk: 0 } })], post: CALOR(.2), fout: .4 }]];

// ---------- DIA 364: fim de tarde no banco do alpendre ----------
const ZBN = [13.85, 14.3], GBN = [14.75, 14.3];
const bancoZe = (T, o = {}) => ZE(ZBN, T, { dir: 1, turn: .45, ex: 'tired', ...o, p: o.p || SIT({ over: 'both', b: TG(10, -60, -1), f: TG(20, -64, 1) }) });
const bancoGb = (T, o = {}) => GB(GBN, T, { dir: -1, turn: .45, ex: 'tired', ...o, p: o.p || SIT({ over: 'both', b: TG(10, -60, -1), f: TG(20, -64, 1) }) });
const POR = (a = .9) => (lt) => { sunGlare(W * .12, H * .42, a, 340) };
dayShot(364, { p: 'l3_ceu', cam: CAM('l3_ceu', [-30, -40, 18, 1.12, 0, 60], [-30, -40, 18, 1.18, 0, 40]), post: POR(1) });
S(LT(144) - .15, { p: 'l3_ceu', cam: CAM('l3_ceu', [-30, -40, 18, 1.18, 0, 40], [-30, -40, 18, 1.24, 0, 30]), post: POR(1) });
S(wtt('seca', 570.95) - .5, { p: 'l3_ext', cam: CAM('l3_ext', [14.3, 14.4, 1.0, 1.15, 0, 0], [14.3, 14.4, 1.0, 1.32, 0, 0]),
  actors: (lt, T) => [bancoZe(T, { A: { autoTalk: 0 } }), bancoGb(T, { A: { autoTalk: 0 } })] });
S(LT(145) - .15, { p: 'l3_banco', dof: 1, cam: CAM('l3_banco', [ZBN[0], ZBN[1], 1.05, 1.5, 0, 0], [ZBN[0], ZBN[1], 1.05, 1.62, 0, 0]), actors: (lt, T) => [bancoZe(T), bancoGb(T, { A: { autoTalk: 0 } })] });
S(LT(146) - .15, { p: 'l3_banco', dof: 1, cam: CAM('l3_banco', [GBN[0], GBN[1], 1.05, 1.6, 0, 0], [GBN[0], GBN[1], 1.05, 1.72, 0, 0]), actors: (lt, T) => [bancoGb(T, { ex: 'sorrow' })] });
S(LT(147) - .15, { p: 'l3_ext', dof: 1, cam: CAM('l3_ext', [14.3, 14.3, 1.0, 1.5, 0, 0], [14.3, 14.3, 1.0, 1.65, 0, 0]),
  actors: (lt, T) => [bancoZe(T, { ex: 'sorrow', q: { look: [.4, -.4] } }), bancoGb(T, { ex: 'sorrow', A: { autoTalk: 0 } })] });
S(LT(148) - .15, { p: 'l3_banco', dof: 1, cam: CAM('l3_banco', [GBN[0], GBN[1], 1.05, 1.7, 0, 0], [GBN[0], GBN[1], 1.05, 1.8, 0, 0]), actors: (lt, T) => [bancoGb(T, { ex: 'tired' })] });
S(LT(149) - .15, { p: 'l3_banco', dof: 1, cam: CAM('l3_banco', [ZBN[0], ZBN[1], 1.05, 1.62, 0, 0], [ZBN[0], ZBN[1], 1.05, 1.75, 0, 0]),
  actors: (lt, T) => [bancoZe(T, { ex: T > wtt('Mas', 587.0) ? 'smile' : 'tired' })] });
S(LT(150) - .15, { p: 'l3_banco', dof: 1, cam: CAM('l3_banco', [GBN[0], GBN[1], 1.05, 1.75, 0, 0], [GBN[0], GBN[1], 1.05, 1.9, 0, 0]), actors: (lt, T) => [bancoGb(T, { ex: 'hope', q: UP(.6) })] });
S(LT(151) - .15, { p: 'l3_ext', cam: CAM('l3_ext', [14.3, 14.3, 1.0, 1.55, 0, 0], [14.3, 14.3, 1.0, 1.4, 0, 0]),
  actors: (lt, T) => [bancoZe(T, { ex: T > wtt('São', 593.5) - .2 ? 'smile' : 'neutral', q: T > wtt('São', 593.5) - .2 ? UP(.4) : {}, p: T > wtt('Já', 592.4) ? SIT({ b: [-12, -6], f: TG(60, -150) }) : undefined }), bancoGb(T, { ex: 'smile', A: { autoTalk: 0 } })] });
// a noite cai (o ceu escurece e aparecem as estrelas)
GSH.g_noite = [[0, { p: 'l3_ceu', cam: CAM('l3_ceu', [-30, -40, 18, 1.24, 0, 30], [-30, -40, 18, 1.3, 0, 10]), post: (lt) => { const k = clamp(lt / 2.6); POR((1 - k) * (1 - k))(lt); fill('#0c1430', .72 * Math.sqrt(eio(k)));
  X.save(); X.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { X.globalAlpha = clamp((k - .4) * 2) * (.4 + .6 * hsh(i * 3.1)) * (.75 + .25 * Math.sin(CLK * 3 + i)); X.beginPath(); X.arc(hsh(i * 7.7) * W, hsh(i * 1.9) * H * .6, 1.5 + hsh(i) * 2, 0, 7); X.fill() } X.restore() }, fout: .5 }]];

// ---------- DIA 365: a primeira chuva ----------
const GPT = [13.6, 14.9], LPT = [13.1, 15.75], GRV = [13.9, 12.6], LRV = [13.15, 15.2], ZRV = [15.4, 11.6];
const VENTO365 = (lt) => dustFX(CLK, .35, -1.2, 40);
// relampagos e trovoes (instantes do episodio; o som usa os mesmos)
const gapS = id => GS.find(g => g.id == id).s;   // inicio da pausa no relogio do episodio
const RAIO = () => [gapS('g_trovao') + .45, gapS('g_trovao') + 1.55];
const flash = () => { for (const t of RAIO()) lightning(CLK, t, .9) };
dayShot(365, { p: 'l4_ceu', cam: CAM('l4_ceu', [-30, -40, 18, 1.12, 0, 60], [-30, -40, 18, 1.2, 60, 40]), post: (lt) => { VENTO365(lt) } }, { d: 2.4, more: [
  [2.4, { p: 'l4_porta', cam: CAM('l4_porta', [13.6, 14.6, 1.4, 1.3, 0, 0], [13.6, 14.4, 1.4, 1.42, 0, 0]),
    actors: (lt, T) => [WK('l4_porta', 'gabriel', [[13.1, 15.8], GPT, [13.8, 14.0]], lt, 0, 1.8, T, { ex: 'confused', sdir: 1, stop: () => ({ look: [.3, -.6], headY: -3 }) })], post: VENTO365 }]] });
S(LT(152) - .15, { p: 'l4_porta', cam: CAM('l4_porta', [13.3, 15.0, 1.45, 1.55, 0, 0], [13.3, 15.0, 1.45, 1.7, 0, 0]),
  actors: (lt, T) => [LC(LPT, T, { dir: 1, turn: .5, ex: 'shock', p: POSE.pointUp(), q: { look: [.3, -.6] } }), GB([13.8, 14.0], T, { dir: -1, turn: .3, ex: 'confused' })], post: VENTO365 });
GSH.g_trovao = [[0, { p: 'l4_ceu', shake: (lt) => lt > 1.6 && lt < 2.2 ? .25 : 0, cam: CAM('l4_ceu', [-30, -40, 18, 1.2, 60, 40], [-30, -40, 18, 1.32, 60, 30]), post: (lt) => { flash(); VENTO365(lt) } }]];
S(LT(153) - .15, { p: 'l4_ext', dof: 1, cam: CAM('l4_ext', [GRV[0], GRV[1], 1.55, 1.85, 0, 0], [GRV[0], GRV[1], 1.55, 2.05, 0, 0]),
  actors: (lt, T) => [GB(GRV, T, { dir: -1, turn: .55, ex: T > wtt('Acho', 599.1) ? 'hope' : 'shock', q: UP(.8) })], post: VENTO365 });
// os primeiros pingos no chao seco (g_gotas): manchas escuras no terreiro, na frente do alpendre
const GOTAS = (n) => () => { const L = []; for (let i = 0; i < 26; i++) { const x = 12.2 + hsh(i * 3.7) * 4.2, y = 11.2 + hsh(i * 1.3) * 2.6, p = proj(n, x, y, 0);
  L.push([p[0], p[1], hsh(i * 9.1) * 2.6, 10 + hsh(i * 5.5) * 8]) } return L };
const T_GOTAS = () => gapS('g_gotas');
GSH.g_gotas = [[0, { p: 'l4_ext', cam: CAM('l4_ext', [14.0, 12.0, .2, 1.9, 0, 0], [14.0, 12.0, .2, 2.05, 0, 0]),
  over: (lt) => firstDrops(CLK, T_GOTAS(), GOTAS('l4_ext')) }],
  [1.6, { p: 'l4_porta', dof: 1, cam: CAM('l4_porta', [LRV[0], LRV[1], 1.5, 2.0, 0, 0], [LRV[0], LRV[1], 1.5, 2.1, 0, 0]),
    actors: (lt, T) => [LC(LRV, T, { dir: 1, turn: .55, ex: 'moved', p: { over: 'both', b: TG(-10, -150, -1), f: TG(12, -154, 1) }, q: { tears: .5 }, A: { autoTalk: 0 } })], post: (lt) => rainFX(CLK, .08) }]];
S(LT(154) - .15, { p: 'l4_porta', dof: 1, cam: CAM('l4_porta', [LRV[0], LRV[1], 1.5, 2.1, 0, 0], [LRV[0], LRV[1], 1.5, 2.25, 0, 0]),
  actors: (lt, T) => [LC(LRV, T, { dir: 1, turn: .55, ex: 'cry' in EX ? 'cry' : 'moved', p: T > wtt('É', 602.0) ? POSE.hug() : { over: 'both', b: TG(-10, -150, -1), f: TG(12, -154, 1) }, q: { tears: .8 } })], post: (lt) => rainFX(CLK, .18) });
// a mao estendida (g_mao365)
GSH.g_mao365 = [[0, { p: 'l4_ext', dof: 1, cam: CAM('l4_ext', [GRV[0], GRV[1], 1.25, 2.2, 0, 0], [GRV[0], GRV[1], 1.25, 2.4, 0, 0]),
  actors: (lt, T) => [GB(GRV, T, { dir: -1, turn: .5, ex: 'moved', p: { b: [-12, -6], f: TG(90, -110) }, q: { look: [.6, .2] }, A: { autoTalk: 0 } })],
  over: (lt) => { const p = proj('l4_ext', GRV[0] - .5, GRV[1] - .2, 1.15); X.save(); for (let i = 0; i < 4; i++) { const u = (lt * 1.6 + i * .27) % 1; X.globalAlpha = 1 - u; X.strokeStyle = '#dff1ff'; X.lineWidth = 3; X.beginPath(); X.ellipse(p[0] + (i - 1.5) * 14, p[1], 4 + u * 18, (4 + u * 18) * .4, 0, 0, 7); X.stroke() } X.restore() },
  post: (lt) => rainFX(CLK, .25) }]];
S(LT(155) - .15, { p: 'l4_ext', dof: 1, cam: CAM('l4_ext', [GRV[0], GRV[1], 1.55, 2.0, 0, 0], [GRV[0], GRV[1], 1.55, 2.2, 0, 0]),
  actors: (lt, T) => [GB(GRV, T, { dir: -1, turn: .55, ex: 'moved', q: { tears: .5, ...(T > wtt('finalmente', 605.9) ? UP(.5) : {}) } })], post: (lt) => rainFX(CLK, .32) });
// Seu Ze chega correndo de bracos abertos (fala 156)
S(LT(156) - .2, { p: 'l4_ext', handheld: .4, cam: CAM('l4_ext', [14.6, 12.2, 1.4, 1.35, 0, 0], [14.6, 12.2, 1.4, 1.5, 0, 0]),
  actors: (lt, T) => [WK('l4_ext', 'ze', [[18.6, 10.6], ZRV], lt, 0, 1.4, T, { run: 1, ex: 'happy', sdir: -1, wp: POSE.armsOut(), stop: () => ({ ...POSE.armsOut(), ...UP(.7) }) }),
    GB(GRV, T, { dir: 1, turn: .4, ex: 'happy' , A: { autoTalk: 0 } }), LC([13.0, 13.2], T, { dir: 1, turn: .4, ex: 'happy', A: { autoTalk: 0 } })], post: (lt) => rainFX(CLK, .42) });
// a chuva (g_chuva, 10 s): os tres rindo, o povo saindo de casa; a chuva engrossa e depois vai parando
const chuvaK = (lt) => lt < 3.5 ? lerp(.3, .75, eio(clamp(lt / 3.5))) : lt < 6.5 ? .75 : lerp(.75, 0, eio(clamp((lt - 6.5) / 3.3)));
const POVO_RUA = [['mor1', 2.0, -1.0, 1, 'happy', null, () => POSE.armsOut()], ['mor4', -1.6, 2.6, 1, 'happy', null, () => POSE.pointUp()], ['kid1', -.2, -1.6, 1, 'happy', null, (t) => Math.sin(t * 8) > 0 ? POSE.armsOut() : POSE.pointUp()],
  ['mor6', 3.2, 1.4, -1, 'moved', null, () => POSE.chest()], ['kid2', 1.2, -2.6, -1, 'laugh', null, (t) => POSE.armsOut()], ['mor2', -3.0, -1.0, 1, 'happy', null, () => POSE.handsFace()]];
GSH.g_chuva = [[0, { p: 'l4_ext', cam: CAM('l4_ext', [14.2, 12.4, 1.4, 1.4, 0, 0], [14.2, 12.4, 1.4, 1.55, 0, 0]),
  actors: (lt, T) => [ZE(ZRV, T, { dir: -1, turn: .45, p: POSE.armsOut(), q: riso(lt, .9), A: { autoTalk: 0 } }), GB(GRV, T, { dir: 1, turn: .4, q: riso(lt + .2), A: { autoTalk: 0 } }), LC([13.0, 13.2], T, { dir: 1, turn: .4, q: { ...riso(lt + .5, .7), tears: .6 }, A: { autoTalk: 0 } })],
  post: (lt) => rainFX(CLK, chuvaK(lt)) }],
  [3.4, { p: 'l4_praca', cam: CAM('l4_praca', [1.0, -1.5, 1.4, 1.15, 0, 0], [1.0, -1.5, 1.4, 1.3, 0, 0]), actors: (lt, T) => EXTRAS('l4_praca', T, POVO_RUA), post: (lt) => rainFX(CLK, chuvaK(lt + 3.4)) }],
  [6.4, { p: 'l4_ext', cam: CAM('l4_ext', [14.2, 12.3, .8, 1.5, 0, 0], [14.2, 12.3, 1.2, 1.38, 0, 0]),
    actors: (lt, T) => [ZE(ZRV, T, { dir: -1, turn: .3, ex: 'hope', q: UP(.8), A: { autoTalk: 0 } }), GB(GRV, T, { dir: 1, turn: .3, ex: 'smile', q: { look: [0, .8] }, A: { autoTalk: 0 } }), LC([13.0, 13.2], T, { dir: 1, turn: .4, ex: 'smile', A: { autoTalk: 0 } })],
    post: (lt) => rainFX(CLK, chuvaK(lt + 6.4), { ground: H * .7 }) }]];
const pingoFim = (lt) => { if (lt < 1.2) rainFX(CLK, .03 * (1 - lt / 1.2)) };
S(LT(157) - .15, { p: 'l4_ext', dof: 1, cam: CAM('l4_ext', [ZRV[0], ZRV[1], 1.5, 1.9, 0, 0], [ZRV[0], ZRV[1], 1.5, 2.05, 0, 0]),
  actors: (lt, T) => [ZE(ZRV, T, { dir: -1, turn: .5, ex: T > wtt('Já', 612.7) - .1 ? 'confused' : 'neutral', q: UP(.7), p: T > wtt('Já', 612.7) - .1 ? POSE.shrug() : POSE.armsOut() })], post: pingoFim });
S(LT(158) - .1, { p: 'l4_ext', dof: 1, cam: CAM('l4_ext', [GRV[0], GRV[1], 1.55, 1.95, 0, 0], [GRV[0], GRV[1], 1.55, 2.1, 0, 0]), actors: (lt, T) => [GB(GRV, T, { dir: 1, turn: .5, ex: 'smile' })] });
S(LT(159) - .15, { p: 'l4_ext', cam: CAM('l4_ext', [14.6, 12.1, 1.4, 1.5, 0, 0], [14.6, 12.1, 1.4, 1.62, 0, 0]),
  actors: (lt, T) => [ZE(ZRV, T, { dir: -1, turn: .4, ex: 'annoyed', p: T > wtt('Mas', 616.6) ? POSE.explain(CLK) : POSE.idle(), q: T < wtt('Mas', 616.6) ? UP(.5) : {} }), GB(GRV, T, { dir: 1, turn: .4, ex: 'smile' })] });
GSH.g_ri159 = [[0, { p: 'l4_ext', dof: 1, cam: CAM('l4_ext', [GRV[0], GRV[1], 1.55, 2.0, 0, 0], [GRV[0], GRV[1], 1.55, 2.12, 0, 0]), actors: (lt, T) => [GB(GRV, T, { dir: 1, turn: .5, q: riso(lt, .7), A: { autoTalk: 0 } })] }]];
// encerramento: os tres diante do povoado; a camera se afasta (l4_ext e depois l4_alto); o povo olhando o ceu
const TRES_FIM = (T) => [LC([13.4, 12.9], T, { dir: 1, turn: .35, ex: 'smile', A: { autoTalk: 0 } }), GB(GRV, T, { dir: 1, turn: .35, ex: 'smile', A: { autoTalk: 0 } }), ZE(ZRV, T, { dir: -1, turn: .3, ex: 'hope', q: UP(.6), A: { autoTalk: 0 } })];
const POVO_FIM = [['mor1', 6.0, 4.0, -1, 'smile', null, () => POSE.pointUp()], ['mor4', -2.0, 3.0, 1, 'smile', null], ['kid1', 1.0, 6.5, 1, 'happy', null, () => POSE.armsOut()], ['mor6', 8.5, 1.5, -1, 'smile', null], ['mor2', -4.0, 8.0, 1, 'hope', null]];
GSH.g_pre_fim = [[0, { p: 'l4_ext', cam: CAM('l4_ext', [14.3, 12.6, 1.3, 1.5, 0, 0], [14.3, 12.6, 1.3, 1.42, 0, 0]), actors: (lt, T) => TRES_FIM(T) }]];
const TROCA_ALTO = wtt('Gabriel', 627.1) - .4;
S(LT(160) - .15, { p: 'l4_ext', cam: CAM('l4_ext', [14.3, 12.8, 1.3, 1.42, 0, 0], [14.3, 13.2, 1.3, 1.05, 0, 0], (u) => u), actors: (lt, T) => TRES_FIM(T) });
S(TROCA_ALTO, { p: 'l4_alto', cam: CAM('l4_alto', [13.8, 12.8, 1.0, 1.9, 0, 0], [8, 8, 1.0, 1.05, 0, 0], (u) => 1 - Math.pow(1 - u, 1.6)),
  actors: (lt, T) => [...TRES_FIM(T), ...EXTRAS('l4_alto', T, POVO_FIM)] });
GSH.g_fim = [[0, { p: 'l4_alto', cam: (lt) => camOn('l4_alto', 8, 8, 1.0, lerp(1.05, 1.0, clamp(lt / 6)), 0, -lt * 6), nocap: 1,
  actors: (lt, T) => [LC([13.4, 12.9], T, { dir: 1, turn: .35, ex: 'smile', A: { autoTalk: 0 } }), GB(GRV, T, { dir: 1, turn: .35, q: riso(lt, .8), A: { autoTalk: 0 } }), ZE(ZRV, T, { dir: -1, turn: .3, ex: 'hope', q: UP(.6), A: { autoTalk: 0 } }), ...EXTRAS('l4_alto', T, POVO_FIM)],
  post: (lt) => endFade(lt, gapD('g_fim')) }]];

// ---------- zoom nas piadas e nos momentos fortes (lido pelo polish.js) ----------
const PUNCH_SECA = [
  [wtt('dignidade', 425.95), 'ze', 1.18, { hold: 2.4 }],                  // E minha dignidade...
  [wtt('café', 464.9) - .25, 'ze', 1.22, { sh: .25 }],                     // Acabou o cafe.
  [wtt('reunião', 470.3), 'ze', 1.15, {}],                                 // Uma reuniao oficial?
  [wtt('cinco', 506.8) - .3, 'ze', 1.15, {}],                              // chuva que dure mais de cinco minutos
  [wtt('estrague', 566.0), 'ze', 1.2, { sh: .3 }],                         // Nao estrague minha esperanca, rapaz!
  [wtt('AVE', 607.07), 'ze', 1.12, { sh: .35 }],                           // AVE MARIA!
  [wtt('acabou', 612.8) - .2, 'ze', 1.18, {}],                             // Ja acabou?
  [wtt('isso', 424.7) - .1, 'gabriel', 1.1, {}],                           // So isso?
  [wtt('disso', 467.4) - .5, 'gabriel', 1.12, {}],                         // O senhor me chamou so por causa disso?
  [wtt('algodão', 564.6) - .3, null, 1.12, { push: 1.2 }],                 // aquilo parece algodao
];
