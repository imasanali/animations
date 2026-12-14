// usage: node tools/stills.mjs <composition> <outdir> frame1 frame2 ...  (bundles once, renders many stills)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path';
const [comp, out, ...frames] = process.argv.slice(2);
const bx = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts')});
const composition = await selectComposition({serveUrl, id: comp, browserExecutable: bx});
for (const f of frames) {
  await renderStill({serveUrl, composition, frame: Number(f), output: `${out}/f${String(f).padStart(5, '0')}.png`, browserExecutable: bx, scale: 0.35});
}
console.log('done', frames.length);
