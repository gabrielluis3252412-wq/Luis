// Registra a posicao de cada personagem no mundo 3D ao longo do episodio (para a auditoria de colisao no Blender).
// Uso: node tools/paths.js out.json [passo_s]
const { chromium } = require('playwright'), fs = require('fs');
(async () => {
  const out = process.argv[2], dt = +(process.argv[3] || .1);
  const b = await chromium.launch({ args: ['--allow-file-access-from-files', '--disable-web-security'] }); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  pg.on('pageerror', e => console.log('ERR', e.message));
  await pg.goto('file://' + __dirname + '/../story.html'); await pg.waitForFunction(() => window.READY, null, { timeout: 120000 });
  const rec = await pg.evaluate(dt => {
    const R = [], ids = new WeakMap(); let nid = 0, cur = null, tau = 0;
    const dS = drawShot; window.drawShot = (S, lt, T, d) => { if (!ids.has(S)) ids.set(S, ++nid); cur = ids.get(S); return dS(S, lt, T, d) };
    const dA = drawActor; window.drawActor = (n, a, t, lit) => {
      if (a.at) R.push([+tau.toFixed(3), cur, n, a.ch, +a.at[0].toFixed(3), +a.at[1].toFixed(3), +(a.z || 0).toFixed(3), a.sc ? 1 : 0, a.pose && a.pose._walk ? 1 : 0]);
      return dA(n, a, t, lit) };
    for (tau = 0; tau < DUR; tau += dt) F(tau);
    return R }, dt);
  fs.writeFileSync(out, JSON.stringify(rec)); console.log('ok', rec.length); await b.close();
})();
