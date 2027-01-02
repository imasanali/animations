import {RIGS} from '../characters/rigs';
import {gradSet, curls} from '../ep07/townsfolk';

/* дети на школьной сцене: геометрия ребёнка, но у каждого свои кожа, причёска и одежда */
const O = '#262421';
type Kid = {skin: [string, string]; blush: string; top: [string, string, string]; pants: [string, string]; shoe: [string, string]; hair: string};
const KIDS: Record<string, Kid> = {
  /* мальчик: тёмная кожа, короткая стрижка, синий свитер */
  kid_sam: {skin: ['#7a4a2c', '#5e3820'], blush: '#4a2a18', top: ['#2f6db5', '#24548c', '#1a3f6a'], pants: ['#3a3f48', '#2a2e36'], shoe: ['#e8e8e8', '#c8c8c8'],
    hair: `<path d="M140 90 Q138 56 180 52 Q222 56 220 90 Q212 72 180 70 Q148 72 140 90 Z" fill="#141010" stroke="${O}" stroke-width="2.4"/>`},
  /* мальчик: светлая кожа, рыжий ёжик, зелёный свитер, очки */
  kid_leo: {skin: ['#f3cfb0', '#e0b090'], blush: '#d89a80', top: ['#3f8f4a', '#2f7a3a', '#1f5a2a'], pants: ['#6a4a2a', '#4f371f'], shoe: ['#c23b3b', '#9a2a2a'],
    hair: `<path d="M138 92 L144 62 L156 74 L162 50 L176 68 L184 46 L194 66 L206 50 L210 72 L222 62 L222 92 Q200 72 180 72 Q160 72 138 92 Z" fill="#d8642a" stroke="${O}" stroke-width="2.4"/>`
      + `<g fill="none" stroke="${O}" stroke-width="3"><circle cx="164" cy="118" r="13"/><circle cx="198" cy="118" r="13"/><path d="M177 118 H185"/></g>`},
  /* девочка: смуглая кожа, две чёрные косы, жёлтое платье-свитер */
  kid_ava: {skin: ['#c98e62', '#ad744c'], blush: '#9a5a3a', top: ['#f0c030', '#d8a420', '#b08418'], pants: ['#e05a8a', '#b8406a'], shoe: ['#5a3a8a', '#44286a'],
    hair: curls([[134, 120, 11], [132, 140, 11], [134, 160, 10], [226, 120, 11], [228, 140, 11], [226, 160, 10]], '#1c1512')
      + `<path d="M138 96 Q136 54 180 50 Q224 54 222 96 Q214 70 180 68 Q146 70 138 96 Z" fill="#1c1512" stroke="${O}" stroke-width="2.4"/><circle cx="216" cy="70" r="9" fill="#e05a8a" stroke="${O}" stroke-width="2"/>`},
};
for (const [name, k] of Object.entries(KIDS)) {
  if (!RIGS.lily || RIGS[name]) continue;
  let svg: string = RIGS.lily.svg;
  svg = gradSet(svg, 'lilySkin', k.skin);
  svg = gradSet(svg, 'lilySweater', k.top);
  svg = gradSet(svg, 'lilyDenim', k.pants);
  svg = gradSet(svg, 'lilyShoe', k.shoe);
  svg = svg.replace(/#a8735a/gi, k.blush);
  for (const id of ['pigtails', 'beanie']) svg = svg.replace(`id="${id}"`, `id="${id}" style="display:none"`);
  svg = svg.replace('<g id="mouth">', `<g id="kid-hair">${k.hair}</g><g id="mouth">`);
  RIGS[name] = {...RIGS.lily, svg};
}
export const STAGE_KIDS = Object.keys(KIDS);
