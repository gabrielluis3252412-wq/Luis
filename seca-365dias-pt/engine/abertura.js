// ===================== ABERTURA: previa (flash-forward), titulo e a camera descendo do ceu (fala 0) =====================
// A previa usa planos do proprio episodio (ref = instante da narracao; gref = [pausa, instante dentro dela]) com as vozes
// originais daqueles trechos (audio.py copia a voz de cada corte com 'voz'). Nada da chuva do final aparece aqui.
const COLD = [
  [0,     { ref: 0, gref: ['g_acude', .6], zoom: 1.06, push: .1, flash: .18 }],          // o acude rachado (sem voz: vento)
  [1.75,  { ref: LT(45) - .15, zoom: 1.08, push: .06, flash: .12, voz: 1 }],             // a fila: "Ei! Desse jeito essa agua nao vai dar..."
  [5.2,   { ref: 0, gref: ['g_corda', .2], zoom: 1.04, push: .14, flash: .12 }],          // a corda descendo no poco
  [6.75,  { ref: LT(110) - .2, zoom: 1.08, push: .05, flash: .12, voz: 1 }],             // Antonio: "Se nao chover logo..."
  [10.0,  { ref: 0, gref: ['g_cidade', .9], zoom: 1.08, push: .08, flash: .12 }],        // Santa Esperanca abandonada
  [11.55, { ref: LT(98) - .15, zoom: 1.1, push: .06, flash: .12, voz: 1 }],              // Gabriel segura a mao da mae
];
const TITLE_AT = 14.35;   // volta para o Dia 1: ceu limpo de manha e o titulo
const shCeu = { p: 'c1_ceu', handheld: .15, cam: (lt) => [1200 + lt * 6, 470 + lt * 4, 1.42],
  post: (lt) => sunGlare(W * .76, H * .11, .9) };
GSH.g_cold = [...COLD, [TITLE_AT, { ...shCeu, fin: .25, post: (lt) => { sunGlare(W * .76, H * .11, .9); fill('#000', .12); epTitle365(lt - .35, 1 - clamp((lt - 4.2) / .35)) } }]];
// cartela do Dia 1: o mesmo ceu, a camera ja comecando a descer
dayShot(1, { ...shCeu, cam: (lt) => [1200 + (lt + 4.6) * 6, 470 + (lt + 4.6) * 4, 1.42], post: (lt) => sunGlare(W * .76, H * .11, .9) });

// ---------- fala 0 (narrador): a camera desce do ceu ate a casa do Gabriel ----------
// 1) ceu -> telhados (vai descendo pelo cenario); 2) a rua do alto; 3) a rua: gente andando, a casa azul do Gabriel
S(0, { p: 'c1_ceu', handheld: .15, cam: (lt) => { const k = eio(clamp(lt / 3.0)); return [1200 + 30 * k + 28, lerp(500, 900, k), lerp(1.42, 1.3, k)] },
  post: (lt) => sunGlare(W * .76 - lt * 40, H * .11 + lt * 130, .9 - lt * .12) });
const RUA_GENTE = [['mor1', -14, 8.9, 4, 8.9, .9, .1], ['mor4', 14, 8.8, -6, 8.8, .7, .5], ['kid2', -6, .3, 12, .3, 1.2, .2], ['mor5', 20, -.2, 2, -.2, .8, .7], ['mor2', -20, 9.0, -8, 9.0, .6, .3]];
S(wtt('Paraíba', 2.5) + .5, { p: 'c1_alto', handheld: .2, cam: CAM('c1_alto', [4, 9, 0, 1.08, -60, -40], [2, 9.5, 0, 1.3, 0, 0]),
  actors: (lt, T) => WALKERS('c1_alto', T, RUA_GENTE) });
S(wtt('ninguém', 5.0) - .15, { p: 'c1_rua', handheld: .25, cam: CAM('c1_rua', [2, 9, 1.4, 1.08, 80, 0], [-1.2, 9.6, 1.3, 1.34, 0, 0]),
  actors: (lt, T) => WALKERS('c1_rua', T, RUA_GENTE), post: CALOR(.2) });
