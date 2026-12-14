// node lineup.js <dir> <out.png> name1 name2 ...  — ряд персонажей + крупно головы
const {chromium} = require('playwright');
const fs = require('fs');
const [dir, out, ...names] = process.argv.slice(2);
const src = n => `data:image/svg+xml;base64,${fs.readFileSync(dir + '/' + n + '.svg').toString('base64')}`;
(async () => {
  const b = await chromium.launch();
  const W = 360 * names.length;
  const p = await b.newPage({viewport: {width: W, height: 520}});
  await p.setContent(`<body style="margin:0;background:#fff;display:flex">${names.map(n => `<img src="${src(n)}" style="width:360px;height:520px">`).join('')}</body>`);
  await p.screenshot({path: out});
  await p.setViewportSize({width: W, height: 560});
  await p.setContent(`<body style="margin:0;background:#fff;display:flex">${names.map(n => `<div style="width:360px;height:560px;overflow:hidden"><img src="${src(n)}" style="width:1080px;height:1560px;margin-left:-360px;margin-top:${n === 'lily' ? -560 : -80}px"></div>`).join('')}</body>`);
  await p.screenshot({path: out.replace('.png', '_faces.png')});
  await b.close();
})();
