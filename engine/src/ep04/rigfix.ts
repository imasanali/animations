import {RIGS} from '../characters/rigs';

/* Дана: аккуратные ресницы — три коротких у внешнего уголка вместо «веера» по всему веку */
const LASH = /<path d="M[\d.]+ [\d.]+ Q[\d.]+ [\d.]+ [\d.]+ [\d.]+" stroke="#262421" stroke-width="1\.[5-8]" \/>\s*/g;
const lashes = ['M151.5 101.5 Q147.5 99.5 145 99.5', 'M153.5 99 Q150.5 95.5 148.5 94.5', 'M156.5 97.5 Q155 94 153.5 92.5']
  .map((d) => {
    const m = d.replace(/([\d.]+) ([\d.]+)/g, (_, x, y) => `${(360 - Number(x)).toFixed(1)} ${y}`);
    return `<path d="${d}" fill="none" stroke="#262421" stroke-width="2" stroke-linecap="round"/><path d="${m}" fill="none" stroke="#262421" stroke-width="2" stroke-linecap="round"/>`;
  }).join('');
for (const n of ['dana', 'dana_work', 'dana_coat']) {
  const r = RIGS[n]; if (!r || r._lashfix) continue;
  const i = r.svg.indexOf('__LIDS__');
  const head = r.svg.slice(0, i).replace(LASH, '');
  const k = head.lastIndexOf('</g>');
  RIGS[n] = {...r, _lashfix: true, lashes, svg: head + r.svg.slice(i)};
}

/* Ресницы остальных — тоже поверх век (иначе веко срезает их в моргании) */
const LASH2 = /<path d="(?:M[\d.]+ [\d.]+ Q[\d.]+ [\d.]+ [\d.]+ [\d.]+ ?){2,3}" stroke="#262421" stroke-width="1\.[4-6]" \/>\s*/g;
for (const n of ['lily', 'lily_pj', 'patterson', 'tasha']) {
  const r = RIGS[n]; if (!r || r.lashes) continue;
  const i = r.svg.indexOf('__LIDS__'); const head = r.svg.slice(0, i);
  const found = head.match(LASH) ?? []; const found2 = head.match(LASH2) ?? [];
  const all = [...found, ...found2]; if (!all.length) continue;
  let h = head; for (const m of all) h = h.replace(m, '');
  RIGS[n] = {...r, lashes: all.join('').replace(/\/>/g, ' fill="none" stroke-linecap="round"/>'), svg: h + r.svg.slice(i)};
}

/* Миссис Паттерсон в зимнем пальто (сливовое, длинные рукава, шарф) */
if (!RIGS.patterson_coat) {
  const C = '#7b4a78', C2 = '#5e3559', T = '#262421';
  const sleeveL = `<path d="M108 238 L131 242 L127 258 Q126 268 130 289 L113 291 L106 262 Q105 250 108 238 Z" fill="${C}" stroke="${T}" stroke-width="2.4"/>`
    + `<path d="M112 281 L130 280 L130 291 L113 292 Z" fill="#efe6d6" stroke="${T}" stroke-width="2"/>`;
  const sleeveR = `<g transform="translate(360 0) scale(-1 1)">${sleeveL}</g>`;
  const scarf = `<g stroke="${T}" stroke-width="2.4" stroke-linejoin="round">`
    + `<path d="M150 170 Q180 186 210 170 L212 184 Q180 200 148 184 Z" fill="#d6372f"/>`
    + `<path d="M196 182 L206 182 L210 232 L196 234 Z" fill="#d6372f"/>`
    + `<path d="M197 220 h12 M198 226 h12" stroke="#f3ece0" stroke-width="2"/></g>`;
  let svg: string = RIGS.patterson.svg;
  const g = svg.indexOf('id="patCoat"'); const ge = svg.indexOf('Gradient>', g);
  svg = svg.slice(0, g) + svg.slice(g, ge).replace(/stop-color="[^"]+"/g, ((k) => () => `stop-color="${[C, C, C2][Math.min(2, k++)]}"`)(0)) + svg.slice(ge);
  svg = svg
    .replace(/(<g transform="__LA__"><g id="left-arm">[\s\S]*?)(<\/g> <g id="left-hand">)/, `$1${sleeveL}$2`)
    .replace(/(<g transform="__RA__"><g id="right-arm">[\s\S]*?)(<\/g> <g id="right-hand">)/, `$1${sleeveR}$2`)
    .replace('<g transform="__HEAD__">', scarf + '<g transform="__HEAD__">');
  RIGS.patterson_coat = {...RIGS.patterson, svg};
}
/* Дана в пальто: длинные рукава до запястья */
if (RIGS.dana_coat && !RIGS.dana_coat._sleeves) {
  const C = '#7e3533', T = '#262421';
  const sleeveL = `<path d="M136 172 C121 174 116 186 112 200 L103 244 Q101 256 105 268 L112 289 L130 287 L127 256 Q126 250 128 244 L146 192 Z" fill="${C}" stroke="${T}" stroke-width="2.6"/>`
    + `<path d="M110 277 L130 276 L130 289 L112 290 Z" fill="#efe4cf" stroke="${T}" stroke-width="2.2"/>`;
  const sleeveR = `<g transform="translate(360 0) scale(-1 1)">${sleeveL}</g>`;
  const svg = (RIGS.dana_coat.svg as string)
    .replace(/(<g transform="__LA__">[\s\S]*?)(<g id="left-hand">)/, `$1${sleeveL}$2`)
    .replace(/(<g transform="__RA__">[\s\S]*?)(<g id="right-hand">)/, `$1${sleeveR}$2`);
  RIGS.dana_coat = {...RIGS.dana_coat, _sleeves: true, svg};
}
export {};
