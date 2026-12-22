// Compositor 16:9: cenario 3D reprojetado (distorce.py) + bonecos palito 2D + efeitos + legendas -> ffmpeg
// node render/monta.js --still=t1,t2 --out=pasta | --from=s --to=s --out=arq.mp4   [--esc=0.5] [--cen=pasta das chaves]
const fs = require('fs'), path = require('path'), { spawn } = require('child_process');
const E = require('./engine'), PR = require('./props'), PL = require('./palito');
const { createCanvas, W, H, clamp, lerp, sstep, circ, ell, rr, rgba, hash, noise1, outBack, easeInOut, mulberry } = E;
const ROOT = path.join(__dirname, '..');
const arg = Object.fromEntries(process.argv.slice(2).map((a) => { const m = a.match(/^--([^=]+)=?(.*)$/); return [m[1], m[2]]; }));
const ESC = +(arg.esc || 1), CEN = arg.cen || path.join(ROOT, 'cenarios3d', 'chaves');
const OW = Math.round(W * ESC / 2) * 2, OH = Math.round(H * ESC / 2) * 2;
const TL = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'timeline.json'), 'utf8')), FPS = TL.fps, EV = TL.events, TOTAL = TL.total;
const { S } = require('./roteiro3d');

// ---------- planos ----------
const shots = [];
EV.forEach((ev, i) => {
  const end = i + 1 < EV.length ? EV[i + 1].start : TOTAL, L = S[i];
  if (!L) throw new Error('evento sem direcao: ' + i);
  L.forEach((sb, k) => { const at = (x) => x > 1 ? ev.start + (x - 1) : ev.start + x * ev.dur; shots.push({ ev: i, sub: k, t0: k ? at(sb.at) : (i ? ev.start : 0), t1: k + 1 < L.length ? at(L[k + 1].at) : end, ...sb }); });
});
if (arg.sfx !== undefined) { fs.writeFileSync(path.join(ROOT, 'data', 'planos.json'), JSON.stringify(shots.map((s) => ({ ev: s.ev, sub: s.sub, t0: s.t0, t1: s.t1, tin: s.tin || '', sfx: s.sfx || [], mus: s.mus || '' })))); console.log(shots.length, 'planos; medio', (TOTAL / shots.length).toFixed(2), 's'); process.exit(0); }
const shotIdx = (T) => { let k = 0; for (let i = 0; i < shots.length; i++) if (shots[i].t0 <= T + 1e-6) k = i; return k; };

// ---------- boca ----------
function mouthAt(ev, T) {
  if (!ev || ev.type !== 'line') return 0; const lt = T - ev.start; if (lt < 0 || lt > ev.dur || !ev.env) return 0;
  const i = Math.floor(lt * FPS), g = (j) => ev.env[clamp(j, 0, ev.env.length - 1)] || 0; return clamp(((g(i - 1) + 2 * g(i) + g(i + 1)) / 4 - .08) * 1.25);
}

// ---------- camera ----------
const VW = {}; const view = (v) => VW[v] || (VW[v] = JSON.parse(fs.readFileSync(path.join(CEN, v + '.json'), 'utf8')));
const vsub = (a, b) => a.map((x, i) => x - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nrm = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function camera(sp, tremor, T) {
  const J = view(sp.v), k = J.keys, u = clamp(sp.u ?? .5); let i = 0; while (i < k.length - 2 && k[i + 1].u <= u) i++; const t = clamp((u - k[i].u) / (k[i + 1].u - k[i].u));
  let pos = k[i].pos.map((x, j) => lerp(x, k[i + 1].pos[j], t)), alvo = k[i].alvo.map((x, j) => lerp(x, k[i + 1].alvo[j], t)); const w = nrm(vsub(alvo, pos));
  if (sp.dz) { pos = pos.map((x, j) => x + w[j] * sp.dz); alvo = alvo.map((x, j) => x + w[j] * sp.dz); }
  const r = nrm(cross(w, [0, 0, 1])), up = cross(r, w), z = sp.z || 1, f = J.lente / 36 * z; const c = { v: sp.v, u, pos, alvo, f, cx: 0, cy: 0 };
  c.P = (x, y, q) => { const d = vsub([x, y, q], pos), D = Math.max(.05, dot(d, w)); return [W / 2 + (c.cx + f * dot(d, r) / D) * W, H / 2 + (c.cy - f * dot(d, up) / D) * W, f * W / D]; };
  if (sp.foco) { const p = c.P(...sp.foco), al = sp.em || [.5, .45]; c.cx = al[0] - p[0] / W; c.cy = (al[1] * H - p[1]) / W; }
  const a = tremor || 0; c.cx += noise1(T * .5) * .0016 + a * (hash(Math.floor(T * 30)) - .5) * .022; c.cy += noise1(T * .43 + 9) * .0014 + a * (hash(Math.floor(T * 30) + 71) - .5) * .022;
  const lx = Math.max(0, .56 * z - .5), ly = lx * 9 / 16; c.cx = clamp(c.cx, -lx, lx); c.cy = clamp(c.cy, -ly, ly); return c;
}

// ---------- servidor de fundos ----------
class Fundo {
  constructor() { this.p = spawn('python3', [path.join(ROOT, 'cenarios3d', 'distorce.py'), CEN, OW, OH], { stdio: ['pipe', 'pipe', 'inherit'] }); this.q = []; this.buf = null; this.n = 0; this.livres = []; this.p.stdout.on('data', (d) => this.rec(d)); }
  pede(c, plano, blur) { const nb = OW * OH * 4 * (plano === null ? 1 : 2); this.p.stdin.write(JSON.stringify({ v: c.v, u: c.u, pos: c.pos, alvo: c.alvo, f: c.f, cx: c.cx, cy: c.cy, plano, blur: blur || 0 }) + '\n'); return new Promise((ok) => this.q.push({ nb, ok })); }
  rec(d) { while (d.length) { const j = this.q[0]; if (!this.buf) { this.buf = this.livres.pop() || Buffer.allocUnsafe(OW * OH * 8); this.n = 0; } const m = Math.min(d.length, j.nb - this.n); d.copy(this.buf, this.n, 0, m); this.n += m; d = d.subarray(m); if (this.n === j.nb) { const b = this.buf; this.buf = null; this.q.shift(); j.ok(b); } } }
  devolve(b) { this.livres.push(b); }
  fim() { this.p.stdin.end(); }
}

// ---------- aparencia por lugar ----------
const AMB = { casa: ['#5a68ff', .2], campo: ['#8fb0ff', .1], celeiro: ['#8fb0ff', .1], cel_noite: ['#3a40c0', .3], mv_celeiro: ['#3a40c0', .3], mv_titulo: ['#5a68ff', .22], cel: ['#ff9a3a', .14], bk: ['#ffb070', .08], mv: ['#ffb070', .08], sala: ['#ff9ab0', .07], frio: ['#5f8cff', .2], estudio: ['#7fb0ff', .06], corte: ['#6f6aff', .12], mv_corte: ['#6f6aff', .1] };
const amb = (v) => AMB[v] || AMB[v.split('_').slice(0, 1)[0]] || ['#ffffff', 0];
const lampB = [-9.3, -7.6, -4.4, -1.8, .6, 3.4, 5.6, 8.2, 10.6].map((x) => [x, .7, 3.0, '#ffcf8a', 1.5]);
const LUZ = { casa: [[-.75, 1.65, 2.08, '#ffc266', 1.4], [0, 1.8, 3.85, '#ffd98a', .9], [1.6, 2.3, 1.5, '#ff9a4a', 2]], bk: lampB.concat([[-1.45, 1.6, 1.05, '#ffb75a', .7]]), cel: [[-.6, 2.6, 1.1, '#ffb75a', 1.2], [1.7, 2.6, 2.6, '#ffb75a', 1.4], [-3.3, 3.2, 2.8, '#dbe8ff', 1.7]], cel_noite: [[2.47, 2.7, 2.9, '#ffb75a', 2.2]], sala: [[3, 1.7, 1.8, '#ffb75a', 1.5]], frio: [[-.2, 2.4, 2, '#cfe2ff', 1.6]], corte: [[-2.6, 1, -3.5, '#ffc06a', 1.7], [2.6, 1, -3.5, '#ffc06a', 1.7]], estudio: [] };
const luzes = (v) => v.startsWith('mv_') ? { mv_titulo: LUZ.casa, mv_celeiro: LUZ.cel_noite, mv_corte: LUZ.corte, mv_estantes: lampB, mv_passeio: lampB, mv_escada: [1, 4, 7, 10].map((i) => [1.3, .4, -.45 - i, '#ffc266', .9]) }[v] : LUZ[v] || LUZ[v.split('_')[0]] || [];
const TVS = { bk: [4.15, 5.35, .74, 1.44, 1.54], sala: [-3.91, -2.29, .69, 1.62, 1.64] };
const DENTRO = (v) => /^(cel_[^n]|bk|sala|frio|estudio|mv_est|mv_pas|mv_esc)/.test(v);

function halo(ctx, x, y, r, cor, a) { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(cor, a)); g.addColorStop(.25, rgba(cor, a * .45)); g.addColorStop(1, rgba(cor, 0)); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }

// neve com profundidade: longe pequena e lenta, perto grande e desfocada
let floco; function neve(ctx, T, q, vento, camx) {
  if (!floco) { floco = createCanvas(64, 64); const c = floco.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.45, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  for (const [n, s, v, al, par, sd] of [[170, 9, 170, .75, .3, 1], [110, 17, 300, .85, .7, 2], [34, 40, 560, .6, 1.5, 3], [9, 110, 900, .28, 2.6, 4]]) {
    const N = Math.round(n * q); ctx.globalAlpha = al;
    for (let i = 0; i < N; i++) { const a = hash(i * 3.1 + sd * 77), b = hash(i * 5.7 + sd * 31), sp = v * (.7 + hash(i + sd) * .6); const MW = W + 300; let x = (a * MW - T * vento * sp * 1.7 - camx * par * W + Math.sin(T * 1.3 + i) * 26) % MW; if (x < 0) x += MW; const y = ((b * (H + 200) + T * sp) % (H + 200)) - 100, z = s * (.6 + .8 * hash(i * 1.7 + sd)); ctx.drawImage(floco, x - 150 - z / 2 * (1 + vento * .8), y - z / 2, z * (1 + vento * .8), z); }
  } ctx.globalAlpha = 1;
}
function poeira(ctx, T, cor) { for (let i = 0; i < 46; i++) { const x = (hash(i) * W + Math.sin(T * .3 + i) * 80 + T * 12 * (hash(i + 5) - .5) * 4 + W * 4) % W, y = (hash(i + 9) * H + H * 4 - T * 14 * hash(i + 2)) % H; ctx.globalAlpha = .28 * (.5 + .5 * Math.sin(T * 1.5 + i * 2)); ctx.fillStyle = cor; circ(ctx, x, y, 2 + hash(i + 3) * 4); ctx.fill(); } ctx.globalAlpha = 1; }

// ---------- legendas ----------
const TAG = { ITHAM: ['ITHAM', '#e8403a'], JULIA: ['JULIA', '#d93a86'], LUIS: ['LUIS', '#2a9a52'], NARRADOR: ['NARRADOR', '#4a4470'], JORNALISTA: ['JORNALISTA', '#2f62d0'], RADIO: ['RÁDIO', '#e07b18'], VOZ: ['???', '#111018'] };
const caps = {}; function blocos(i) {
  if (caps[i]) return caps[i]; const out = []; let c = [];
  for (const w of EV[i].words) { c.push(w); const t = c.map((x) => x[0]).join(' '); if (t.length >= 30 || (/[.!?…]$/.test(w[0]) && t.length > 5) || (/,$/.test(w[0]) && t.length > 16)) { out.push(c); c = []; } } if (c.length) out.push(c); return (caps[i] = out);
}
function legenda(ctx, T) {
  const i = EV.findIndex((e) => e.type === 'line' && T >= e.start - .05 && T < e.start + e.dur + .12); if (i < 0) return; const ev = EV[i], lt = T - ev.start, B = blocos(i); let k = 0; B.forEach((b, j) => { if (b[0][1] <= lt + .06) k = j; }); const b = B[k];
  const ap = clamp((lt - b[0][1] + .1) / .12), y = 1318 + (1 - ap) * 18; let px = 76; ctx.font = `${px}px MontBlack`; const wd = (w) => ctx.measureText(w).width; let sp = px * .44, tot = b.reduce((a, w) => a + wd(w[0]) + sp, -sp); if (tot > W - 420) { px = Math.floor(px * (W - 420) / tot); ctx.font = `${px}px MontBlack`; sp = px * .44; tot = b.reduce((a, w) => a + wd(w[0]) + sp, -sp); }
  let x = W / 2 - tot / 2; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.globalAlpha = ap;
  ctx.strokeStyle = '#17131f'; ctx.lineWidth = px * .27; let q = x; for (const w of b) { ctx.strokeText(w[0], q, y + 4); q += wd(w[0]) + sp; }
  q = x; for (const w of b) { const on = lt >= w[1] - .03 && lt < w[2] + .05; ctx.fillStyle = on ? '#ffd93b' : '#ffffff'; if (on) { ctx.save(); const m = wd(w[0]); ctx.translate(q + m / 2, y); ctx.scale(1.04, 1.04); ctx.strokeText(w[0], -m / 2, 4); ctx.fillText(w[0], -m / 2, 0); ctx.restore(); } else ctx.fillText(w[0], q, y); q += wd(w[0]) + sp; }
  const [nm, cor] = TAG[ev.who]; ctx.font = '34px MontBlack'; const tw = ctx.measureText(nm).width; const ty = y - px * .5 - 44; rr(ctx, W / 2 - tw / 2 - 24, ty - 27, tw + 48, 54, 27); ctx.fillStyle = cor; ctx.fill(); ctx.strokeStyle = '#17131f'; ctx.lineWidth = 6; ctx.stroke(); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.fillText(nm, W / 2, ty + 2); ctx.globalAlpha = 1;
}
function cartao(ctx, ev, lt, i) {
  const k = clamp(lt / .5), out = i === 83 ? 1 : clamp((ev.dur - lt) / .25), a = Math.min(1, out + .001);
  ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const fit = (t, s, f, mx) => { ctx.font = `${s}px ${f}`; const m = ctx.measureText(t).width; if (m > mx) { s *= mx / m; ctx.font = `${s}px ${f}`; } return s; };
  const pop = (t, y, s, f, c1, c2, at, rot = 0) => { const q = outBack(clamp((lt - at) / .42)); if (q <= 0) return; ctx.save(); ctx.translate(W / 2, y); ctx.rotate(rot + Math.sin(lt * 2) * .006); ctx.scale(q, q); s = fit(t, s, f, W - 320); const cap = s * .11; for (let d = Math.round(cap); d >= 0; d -= 3) { ctx.strokeStyle = d ? '#5a1030' : '#17131f'; ctx.lineWidth = s * .16; if (d) ctx.strokeStyle = '#17131f'; ctx.strokeText(t, d * .5, d); } const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.fillStyle = g; ctx.fillText(t, 0, 0); ctx.restore(); };
  if (i === 0) { pop('SUA MULHER TE TRAIU', 330, 210, 'Anton', '#ffffff', '#bfe0ff', .25, -.02); pop('NO APOCALIPSE DA NEVE...', 560, 160, 'Anton', '#ffffff', '#9fd0ff', .7, -.02); pop('TENTE SOBREVIVER!', 1130, 230, 'Anton', '#ffe45a', '#ff8a1f', 1.5, .015); }
  else { ctx.fillStyle = 'rgba(16,12,40,.35)'; ctx.fillRect(0, 0, W, H); const fr = sstep(0, .3, lt); ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-.025); ctx.fillStyle = i === 83 ? '#17131f' : '#e8403a'; ctx.fillRect(-W * .7 * fr, ev.sub ? -190 : -150, W * 1.4 * fr, ev.sub ? 400 : 300); ctx.fillStyle = '#ffd34d'; ctx.fillRect(-W * .7 * fr, ev.sub ? 210 : 150, W * 1.4 * fr, 22); ctx.fillRect(-W * .7 * fr, ev.sub ? -212 : -172, W * 1.4 * fr, 22); ctx.restore(); pop(ev.title, ev.sub ? H / 2 - 40 : H / 2 + 4, 230, 'Anton', '#ffffff', '#ffe9b0', .15, -.025); if (ev.sub) pop(ev.sub, H / 2 + 128, 84, 'MontBlack', '#ffe45a', '#ffc02e', .4, -.025); }
  ctx.restore();
}

// ---------- transicoes ---------- p: -1..0 (saindo do plano) e 0..1 (entrando)
const DURT = { fade: .45, iris: .5, neve: .42, tarja: .4, flash: .35, corte: 0, chicote: .16 };
function transicao(ctx, tipo, p, foco) {
  const a = 1 - Math.abs(p); if (tipo === 'fade') { ctx.fillStyle = `rgba(8,6,20,${a})`; ctx.fillRect(0, 0, W, H); }
  else if (tipo === 'flash') { if (p >= 0) { ctx.fillStyle = `rgba(255,255,255,${a * a})`; ctx.fillRect(0, 0, W, H); } }
  else if (tipo === 'iris') { const r = Math.pow(Math.abs(p), 1.4) * 1600; ctx.fillStyle = '#120d22'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.moveTo(foco[0] + Math.max(.1, r), foco[1]); ctx.arc(foco[0], foco[1], Math.max(.1, r), 0, Math.PI * 2); ctx.fill('evenodd'); ctx.strokeStyle = '#ffd34d'; ctx.lineWidth = 16; circ(ctx, foco[0], foco[1], Math.max(.1, r + 6)); ctx.stroke(); }
  else if (tipo === 'neve') { const x = lerp(-1.25, 1.25, (p + 1) / 2) * W * 1.02; for (const [c, o] of [['#b9d2ff', 60], ['#ffffff', 0]]) { ctx.fillStyle = c; ctx.fillRect(x - o, -10, W, H + 20); for (let i = 0; i < 11; i++) { const y = i * 150 - 30; circ(ctx, x - o + 10, y, 130 + hash(i) * 60); ctx.fill(); circ(ctx, x + W + o - 10, y + 60, 130 + hash(i + 4) * 60); ctx.fill(); } } }
  else if (tipo === 'tarja') { ['#ffd34d', '#ff8a3a', '#e8403a', '#6f4ad6'].forEach((c, i) => { const q = clamp((p + 1) / 2 * 1.36 - i * .12), x = lerp(-1.3, 1.3, easeInOut(q)) * W; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + W + 260, 0); ctx.lineTo(x + W, H); ctx.lineTo(x - 260, H); ctx.fill(); }); }
}

// ---------- quadro ----------
const base = createCanvas(OW, OH), bx = base.getContext('2d'), cam2 = createCanvas(OW, OH), cx2 = cam2.getContext('2d'), fgc = createCanvas(OW, OH), fx = fgc.getContext('2d'), fin = createCanvas(OW, OH), out = fin.getContext('2d');
function spec(T) {
  const si = shotIdx(T), sh = shots[si], ev = EV[sh.ev], d = sh.t1 - sh.t0, lt = T - sh.t0, u = clamp(lt / d), m = mouthAt(ev, T);
  const K = { u, lt, d, T, m, k: (keys, ease = easeInOut) => E.kf(keys, u, ease), at: (a, b) => sstep(a, b, u), t: (a, b) => sstep(a, b, lt), ev, W, H };
  K.mini = (ctx, st, x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); PL.boneco(ctx, Object.assign({ mudo: 1 }, st), T, 0, 0); ctx.restore(); };
  const sp = sh.f(K); const cam = camera(sp, sp.tremor, T); let plano = sp.plano; if (plano === undefined) plano = sp.cast && sp.cast.length ? Math.min(...sp.cast.map((c) => (c.y || 0) - ((c.z || 0) < .1 ? .3 : 0))) + .02 : null; return { T, si, sh, ev, K, sp, cam, plano };
}
const FALA = { ITHAM: 'itham', JULIA: 'julia', LUIS: 'luis', JORNALISTA: 'reporter' };
function desenha(q, buf) {
  const { T, sh, si, ev, K, sp, cam, plano } = q, P = cam.P, n = OW * OH * 4; const arr = (o) => new Uint8ClampedArray(buf.buffer, buf.byteOffset + o, n); const ID = require('@napi-rs/canvas').ImageData;
  bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over'; bx.putImageData(new ID(arr(0), OW, OH), 0, 0); if (plano !== null) fx.putImageData(new ID(arr(n), OW, OH), 0, 0);
  bx.setTransform(ESC, 0, 0, ESC, 0, 0); const ctx = bx, v = sp.v;
  // tela da TV
  const tv = TVS[v.startsWith('bk') ? 'bk' : v.startsWith('sala') ? 'sala' : '']; if (tv && sp.tv) { const a = P(tv[0], tv[4], tv[3]), b = P(tv[1], tv[4], tv[2]); if (b[0] > 0 && a[0] < W) { ctx.save(); rr(ctx, a[0], a[1], b[0] - a[0], b[1] - a[1], 14); ctx.clip(); ctx.translate(a[0], a[1]); const w = b[0] - a[0], h = b[1] - a[1]; sp.tv(ctx, w, h, T); ctx.fillStyle = 'rgba(0,0,20,.10)'; for (let y = 0; y < h; y += 9) ctx.fillRect(0, y, w, 4); ctx.fillStyle = 'rgba(255,255,255,.13)'; ctx.beginPath(); ctx.moveTo(w * .05, 0); ctx.lineTo(w * .4, 0); ctx.lineTo(w * .2, h); ctx.lineTo(-w * .1, h); ctx.fill(); ctx.restore(); ctx.globalCompositeOperation = 'lighter'; halo(ctx, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, w * 1.5, '#7ac0ff', .16 + .05 * noise1(T * 8)); ctx.globalCompositeOperation = 'source-over'; } }
  if (sp.antes) sp.antes(ctx, P, T);
  // personagens
  cx2.setTransform(1, 0, 0, 1, 0, 0); cx2.globalCompositeOperation = 'source-over'; cx2.clearRect(0, 0, OW, OH); cx2.setTransform(ESC, 0, 0, ESC, 0, 0);
  const cast = (sp.cast || []).slice().sort((a, b) => (b.y || 0) - (a.y || 0)); const fala = ev.type === 'line' && FALA[ev.who];
  for (const c of cast) {
    const z = c.z || 0, [x, y, s0] = P(c.x, c.y || 0, z + (c.pulo || 0)), s = s0 / 100 * (c.s || 1);
    if (!c.semSombra && z < .5) { const g = P(c.x, c.y || 0, z), r = s0 * .42 * (c.s || 1) * (1 - Math.min(.5, (c.pulo || 0))); ctx.save(); ctx.translate(g[0], g[1]); ctx.scale(1, .22); const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, 'rgba(20,10,50,.5)'); gr.addColorStop(.6, 'rgba(20,10,50,.28)'); gr.addColorStop(1, 'rgba(20,10,50,0)'); ctx.fillStyle = gr; ctx.fillRect(-r, -r, r * 2, r * 2); ctx.restore(); }
    cx2.save(); cx2.translate(x, y); cx2.scale(s, s); if (c.fn) c.fn(cx2, T); else PL.boneco(cx2, c, T, c.id === fala && !c.mudo ? K.m : 0, sp.vento || 0); cx2.restore();
  }
  if (cast.length) {
    const [ac, aa] = sp.amb || amb(v); cx2.globalCompositeOperation = 'source-atop'; cx2.fillStyle = rgba(ac, aa); cx2.fillRect(0, 0, W, H); if (sp.dourado) { const g = cx2.createLinearGradient(0, H, 0, H * .2); g.addColorStop(0, `rgba(255,200,80,${.5 * sp.dourado})`); g.addColorStop(1, 'rgba(255,200,80,0)'); cx2.fillStyle = g; cx2.fillRect(0, 0, W, H); } cx2.globalCompositeOperation = 'source-over';
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(cam2, 0, 0); if (plano !== null) ctx.drawImage(fgc, 0, 0); ctx.setTransform(ESC, 0, 0, ESC, 0, 0);
  }
  // luz viva
  ctx.globalCompositeOperation = 'lighter'; const fl = sp.pisca ? (hash(Math.floor(T * 14)) > .45 ? 1 : .1) : 1; for (const [x, y, z, c, r] of luzes(v)) { const p = P(x, y, z); if (p[0] > -400 && p[0] < W + 400) halo(ctx, p[0], p[1], p[2] * r * .75, c, (.3 + .05 * noise1(T * 5 + x * 9)) * fl * (sp.escuro ? 1 - sp.escuro * .4 : 1)); } if (sp.brilho) halo(ctx, W / 2, H * .5, W * .7, '#ffd070', sp.brilho); ctx.globalCompositeOperation = 'source-over';
  if (sp.escuro) { ctx.fillStyle = `rgba(14,10,52,${clamp(sp.escuro + (sp.pisca && fl < .5 ? .3 : 0))})`; ctx.fillRect(0, 0, W, H); if (sp.foco && sp.luzFoco !== 0) { ctx.globalCompositeOperation = 'lighter'; const p = P(...sp.foco); halo(ctx, p[0], p[1], 900, '#ffb870', .13); ctx.globalCompositeOperation = 'source-over'; } }
  if (sp.depois) sp.depois(ctx, P, T);
  if (sp.neve) { ctx.save(); if (v.includes('corte')) { ctx.beginPath(); ctx.rect(0, 0, W, Math.max(0, P(0, .1, 0)[1])); ctx.clip(); } neve(ctx, T, sp.neve, sp.vento || 0, cam.pos[0] * .12 - cam.cx); ctx.restore(); } else if (DENTRO(v) && !v.startsWith('estudio')) poeira(ctx, T, v.startsWith('frio') ? '#e6f2ff' : '#ffe2a8');
  if (sp.nevoa) { const g = ctx.createLinearGradient(0, H * .25, 0, H); g.addColorStop(0, 'rgba(225,236,255,0)'); g.addColorStop(1, `rgba(225,236,255,${sp.nevoa})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  // cor final
  const md = sp.clima; if (md === 'lembranca') { ctx.fillStyle = 'rgba(255,176,90,.16)'; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * 1.05); g.addColorStop(0, 'rgba(255,225,180,0)'); g.addColorStop(1, 'rgba(255,225,180,.42)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  else { const f = md === 'suspense' ? .62 : md === 'malvado' ? .5 : .3, c = md === 'malvado' ? '120,0,30' : '10,6,40'; const g = ctx.createRadialGradient(W / 2, H * .48, H * (md === 'suspense' ? .3 : .5), W / 2, H * .5, H * 1.08); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${f})`); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (sp.clarao) { ctx.fillStyle = `rgba(230,236,255,${sp.clarao})`; ctx.fillRect(0, 0, W, H); }
  // saida com chicote
  out.setTransform(1, 0, 0, 1, 0, 0); const nx = shots[si + 1], tin = sh.tin || 'corte', tout = nx ? nx.tin || 'corte' : 'fade'; const pin = DURT[tin] ? (T - sh.t0) / DURT[tin] : 1, pout = DURT[tout] ? (T - sh.t1) / DURT[tout] : -1;
  const des = tin === 'chicote' && pin < 1 ? (1 - pin) * W * .5 : tout === 'chicote' && pout > -1 ? -(1 + pout) * W * .5 : 0;
  if (Math.abs(des) > 2) { out.globalAlpha = 1; for (let i = 0; i < 7; i++) { out.globalAlpha = 1 / (i + 1); const d = des * (.25 + i * .22) * ESC; out.drawImage(base, d, 0); out.drawImage(base, d - Math.sign(d) * OW, 0); } out.globalAlpha = 1; } else out.drawImage(base, 0, 0);
  out.setTransform(ESC, 0, 0, ESC, 0, 0);
  if (ev.type === 'card' && !sp.semCartao) cartao(out, ev, T - ev.start, sh.ev);
  const fo = sp.foco ? P(...sp.foco) : [W / 2, H / 2]; if (pin < 1 && tin !== 'chicote') transicao(out, tin, clamp(pin), [clamp(fo[0], 300, W - 300), clamp(fo[1], 300, H - 300)]); if (pout > -1 && tout !== 'chicote') transicao(out, tout, clamp(pout, -1, 0), [clamp(fo[0], 300, W - 300), clamp(fo[1], 300, H - 300)]);
  if (sp.preto) { out.fillStyle = `rgba(4,3,12,${sp.preto})`; out.fillRect(0, 0, W, H); }
  legenda(out, T); if (T < .5) { out.fillStyle = `rgba(4,3,12,${1 - T * 2})`; out.fillRect(0, 0, W, H); } return fin;
}
(async () => {
  const F = new Fundo();
  if (arg.still) { fs.mkdirSync(arg.out, { recursive: true }); for (const s of arg.still.split(',')) { const T = s.includes('e') ? (() => { const [a, b] = s.slice(1).split('_'); const ev = EV[+a]; return ev.start + (+b || .5) * ev.dur; })() : +s; const q = spec(T), b = await F.pede(q.cam, q.plano, q.sp.blur); desenha(q, b); F.devolve(b); fs.writeFileSync(path.join(arg.out, `${s}.jpg`), fin.encodeSync('jpeg', 90)); } F.fim(); return; }
  const f0 = Math.round(+(arg.from || 0) * FPS), f1 = Math.round(+(arg.to || TOTAL) * FPS); const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${OW}x${OH}`, '-r', FPS, '-i', '-', '-c:v', 'libx264', '-preset', arg.preset || 'veryfast', '-crf', arg.crf || '18', '-threads', arg.threads || '2', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-g', '60', arg.out], { stdio: ['pipe', 'inherit', 'inherit'] });
  const fila = []; let nx = f0; const mais = () => { while (fila.length < 2 && nx < f1) { const q = spec(nx++ / FPS); fila.push([q, F.pede(q.cam, q.plano, q.sp.blur)]); } }; mais(); let c = 0; const t0 = Date.now();
  while (fila.length) { const [q, pr] = fila[0], b = await pr; fila.shift(); mais(); desenha(q, b); F.devolve(b); const d = Buffer.from(fin.data()); if (!ff.stdin.write(d)) await new Promise((r) => ff.stdin.once('drain', r)); if (++c % 150 === 0) console.log(`${c}/${f1 - f0} ${((Date.now() - t0) / c).toFixed(0)} ms/q`); }
  ff.stdin.end(); await new Promise((r) => ff.on('close', r)); F.fim(); console.log('pronto', arg.out, c);
})();
