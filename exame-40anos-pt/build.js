// Monta story.html (canvas 1920x1080 + fontes + scripts do motor)
const fs = require('fs');
const js = ['data', 'ground', 'rig', 'rig2', 'rig3', 'rig4', 'rig5', 'rig6', 'core', 'ui', 'ep', 'fx', 'cena', 'animais', 'cena1', 'cena2', 'cena3', 'cena4', 'cena5', 'cena6', 'cena7', 'cena8', 'main', 'pos', 'animais_pos', 'polish'].map(n => `<script src="engine/${n}.js"></script>`).join('\n');
fs.writeFileSync(__dirname + '/story.html', `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Montserrat;font-weight:900;src:url(fonts/montserrat900.woff2)}
@font-face{font-family:Anton;font-weight:400;src:url(fonts/anton.woff2)}
@font-face{font-family:Caveat;font-weight:400 700;src:url(fonts/caveat.woff2)}
body{margin:0;background:#000}canvas{display:block}</style></head><body><canvas id="c" width="1920" height="1080"></canvas>
${js}
</body></html>`);
console.log('story.html ok');
