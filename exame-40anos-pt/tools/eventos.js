// Lista os eventos visuais do episodio (onomatopeias, baloes de pensamento, cortes de plano) com o instante no tempo do episodio.
// Uso: node tools/eventos.js [fps=12] [inicio] [fim] -> audio/eventos.json (base para sincronizar os efeitos no audio.py)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
(async () => {
  const [fps, a0, a1] = [+(process.argv[2] || 12), +(process.argv[3] || 0), process.argv[4]];
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 640, height: 360 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + path.join(__dirname, '..', 'story.html')); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const ev = await pg.evaluate(([fps, a0, a1]) => {
    const dt = 1 / fps, E = [], END = a1 ? +a1 : DUR; let now = 0, last = '';
    const _pop = pop; pop = function (lt, x, y, txt, o) { if (lt >= 0 && lt < dt) E.push([+now.toFixed(3), 'pop', txt]); return _pop.apply(this, arguments) };
    if (typeof dayCard != 'undefined') { const _dc = dayCard; dayCard = function (lt, d, num, o) { if (lt >= 0 && lt < dt) E.push([+now.toFixed(3), 'dia', String(num)]); return _dc.apply(this, arguments) } }
    const _th = thought; thought = function (lt) { if (lt >= 0 && lt < dt) E.push([+now.toFixed(3), 'balao', '']); return _th.apply(this, arguments) };
    for (let t = a0; t < END; t += dt) { now = t; const m = tmap(t); let k, p;
      if (m.g) { const L = GSH[m.g.id] || [[0, {}]]; let i = 0; while (i < L.length - 1 && m.lt >= L[i + 1][0]) i++; k = m.g.id + '#' + i; p = L[i][1].p }
      else { const S = shotAt(m.T); k = 'S' + SHOTS.indexOf(S); p = S.p }
      if (k != last) { E.push([+t.toFixed(3), 'corte', k + ' ' + (p || '')]); last = k }
      F(t) }
    const NM = ['T_TOCA','T_PICK','T_HANG','T_PACK','T_BREAD','T_CAR','T_WIN','T_BUMP','T_BIKE','T_RAMP','T_IN','T_OPEN','T_JUMP','T_LAND','T_ROLL','T_HIT','T_FLY','T_WINB','T_CONV','T_ENT','T_RESP','T_COR','T_SHUT','T_EXIT','T_CAMB'];
    const TM = {}; for (const k of NM) { try { TM[k] = eval(k) } catch (e) {} }
    const PU = (typeof PUNCH_EP != 'undefined' ? PUNCH_EP : []).map(p => [+tinv(p[0]).toFixed(3), p[1], p[3] || {}]);
    return { E, TM, PU } }, [fps, a0, a1]);
  fs.writeFileSync(path.join(__dirname, '..', 'audio', 'eventos.json'), JSON.stringify(ev.E, null, 0).replace(/\],\[/g, '],\n['));
  fs.writeFileSync(path.join(__dirname, '..', 'audio', 'tempos.json'), JSON.stringify({ T: ev.TM, punch: ev.PU }));
  console.log(ev.E.length, 'eventos', ev.PU.length, 'zooms'); await b.close();
})();
