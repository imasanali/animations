import {build, Person} from '../ep07/townsfolk';

/* Новые люди Ep8: каждый свой (форма лица, нос, причёска, очки, одежда, кожа) */
const PICK = '<path d="M196 134 L226 126" stroke="#e8d2a0" stroke-width="3" stroke-linecap="round"/>';
const SCAR = '<path d="M206 82 L214 96" stroke="#9a5a4a" stroke-width="2.4" stroke-linecap="round"/>';
const TEETH = '<path d="M168 134 Q180 140 192 134" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>';
export const CAST8: Record<string, Person> = {
  vince: {iris: '#3a2414', skin: 'tan', face: 'square', nose: 'hook', hair: 'slick', hc: '#1a1614', hc2: '#9a9aa2', brow: '#1a1614', beard: 'stubble', bc: '#2a2220', glasses: 'shades', gc: '#c9a04a',
    top: 'overcoat', c: '#c49a6c', c2: '#a8805a', pants: '#2a2a30', shoes: '#111114', extra: PICK},
  rosie: {iris: '#5a7a9a', skin: 'pale', face: 'heart', nose: 'long', hair: 'bun', hc: '#d6d6dc', hc2: '#a8a8b2', brow: '#9a9aa4', glasses: 'cateye', gc: '#c23b6a', lashes: true, lip: '#c2455a',
    top: 'uniform', c: '#9fd8c4', c2: '#7fbfa8', pants: '#9fd8c4', shoes: '#fbfaf5', earrings: '#e8ebee'},
  goon_big: {iris: '#3a2414', skin: 'light', face: 'square', nose: 'wide', hair: 'shaved', hc: '#6a5a4a', brow: '#4a3a2a', stache: 'thin', bc: '#4a3a2a',
    top: 'leather', c: '#26262c', c2: '#4a4a52', pants: '#2f3a55', shoes: '#111114', extra: SCAR},
  goon_beard: {iris: '#2a1a10', skin: 'brown', face: 'round', nose: 'wide', hair: 'short', hc: '#141010', beard: 'full', bc: '#141010',
    top: 'track', c: '#7a1f2a', c2: '#5a1620', pants: '#7a1f2a', shoes: '#f2f2ee'},
  trent: {iris: '#3c8fd6', skin: 'light', face: 'oval', nose: 'small', hair: 'short', hc: '#c9a050', hc2: '#a8803a', brow: '#8a6a3a',
    top: 'suit', c: '#f6f6f2', c2: '#1f2f5a', pants: '#1f2f5a', shoes: '#1a1512', extra: TEETH},
};
for (const [k, p] of Object.entries(CAST8)) build(k, p);
export {};
