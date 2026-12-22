import {RIGS} from '../characters/rigs';
import '../ep03/coat';

/* Рэй побрился: без щетины и тени на подбородке, синяки бледнее, без красных прожилок */
const shave = (svg: string) => svg
  .replace(/<g fill="#2f2722" opacity="0\.34">[\s\S]*?<\/g>/, '')
  .replace(/<g fill="#241e1a" opacity="0\.48">[\s\S]*?<\/g>/, '')
  .replace(/fill="#6e5678" opacity="0\.45"/g, 'fill="#6e5678" opacity="0.25"')
  .replace(/fill="#8b4a5e" opacity="0\.28"/g, 'fill="#8b4a5e" opacity="0.14"')
  .replace(/<line x1="(153|203)" y1="105" x2="(157|207)" y2="105" stroke="#c95b5b"[^>]*\/>/g, '');
for (const [src, dst] of [['ray', 'ray_shaved'], ['ray_coat', 'ray_shaved_coat']] as const) {
  if (!RIGS[dst] && RIGS[src]) RIGS[dst] = {...RIGS[src], svg: shave(RIGS[src].svg)};
}
export {};

/* Чистая футболка: без пятен */
const clean = (svg: string) => svg.replace(/<g stroke="none"> <path d="M161 218[\s\S]*?<\/g>/, '');
for (const [src, dst] of [['ray_shaved', 'ray_clean'], ['ray_shaved_coat', 'ray_clean_coat']] as const) {
  if (!RIGS[dst] && RIGS[src]) RIGS[dst] = {...RIGS[src], svg: clean(RIGS[src].svg)};
}
/* Бородач с записи камеры: похож на прежнего Рэя, но с густой бородой и усами */
if (!RIGS.beardman && RIGS.ray) {
  const B = '#2c231d';
  const beard = `<path d="M140 108 Q141 132 153 146 Q166 160 180 160 Q194 160 207 146 Q219 132 220 108 Q214 126 204 134 Q193 126 180 127 Q167 126 156 134 Q146 126 140 108 Z" fill="${B}" stroke="#262421" stroke-width="2.2" stroke-linejoin="round"/>`
    + `<g fill="none" stroke="#4a3a2e" stroke-width="1.1" opacity="0.8"><path d="M150 138 L152 144 M160 147 L161 153 M172 151 L172 157 M188 151 L188 157 M200 147 L199 153 M210 138 L208 144"/></g>`;
  const stache = `<path d="M160 128 Q170 120 181 125 Q192 120 202 128 Q196 133 186 131 Q181 129 176 131 Q166 133 160 128 Z" fill="${B}" stroke="#262421" stroke-width="1.8" stroke-linejoin="round"/>`;
  let svg = shave(RIGS.ray.svg);
  svg = svg.replace('<g id="mouth">__MOUTH__</g>', `${beard}<g id="mouth">__MOUTH__</g>${stache}`);
  RIGS.beardman = {...RIGS.ray, svg};
}
