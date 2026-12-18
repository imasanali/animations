import {RIGS} from '../characters/rigs';

/* Рэй в зимней куртке (для улицы): рукава внутри групп рук, корпус — поверх майки, под головой. */
const C = '#6e5236', C2 = '#543d27', T = '#262421';
const sleeveL = `<path d="M136 170 C120 172 114 186 110 200 L101 244 Q99 256 103 268 L111 291 L131 289 L128 256 Q127 250 129 244 L148 192 Z" fill="${C}" stroke="${T}" stroke-width="2.6"/>`
  + `<path d="M109 278 L131 277 L131 292 L111 293 Z" fill="${C2}" stroke="${T}" stroke-width="2.2"/>`
  + `<path d="M118 214 Q124 220 130 216 M112 242 Q118 246 124 243" fill="none" stroke="${C2}" stroke-width="1.6"/>`;
const sleeveR = `<g transform="translate(360 0) scale(-1 1)">${sleeveL}</g>`;
const jacket = `<g stroke="${T}" stroke-width="2.6" stroke-linejoin="round">`
  + `<path d="M126 170 Q150 160 166 166 L172 334 Q150 338 124 330 Q118 250 126 170 Z" fill="${C}"/>`
  + `<path d="M234 170 Q210 160 194 166 L188 334 Q210 338 236 330 Q242 250 234 170 Z" fill="${C}"/>`
  + `<path d="M150 162 Q166 152 172 170 L166 196 Q156 178 146 176 Z M210 162 Q194 152 188 170 L194 196 Q204 178 214 176 Z" fill="#c9a77a"/>`
  + `<path d="M132 252 h26 v26 h-26 z M228 252 h-26 v26 h26 z" fill="${C2}" stroke-width="1.8"/>`
  + `<path d="M124 322 Q148 330 172 328 L172 336 Q148 338 124 330 Z M236 322 Q212 330 188 328 L188 336 Q212 338 236 330 Z" fill="${C2}" stroke-width="1.8"/>`
  + `<path d="M170 200 V328 M190 200 V328" stroke="#8d6c4a" stroke-width="1.5"/>`
  + `</g>`;
const base = RIGS.ray;
const svg = (base.svg as string)
  .replace(/(<g transform="__LA__">[\s\S]*?)(<g id="left-hand">)/, `$1${sleeveL}$2`)
  .replace(/(<g transform="__RA__">[\s\S]*?)(<g id="right-hand">)/, `$1${sleeveR}$2`)
  .replace('<g transform="__HEAD__">', jacket + '<g transform="__HEAD__">');
RIGS.ray_coat = {...base, svg};
export {};
