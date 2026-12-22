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
