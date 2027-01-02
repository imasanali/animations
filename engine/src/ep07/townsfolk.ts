import {RIGS} from '../characters/rigs';

/*
 * Горожане Ep7: отдельные люди, собранные из взрослого рига (суставы и мимика общие),
 * но со своей формой лица, носом, причёской/головным убором, бородой, очками, одеждой и кожей.
 */
const O = '#262421';
type Skin = [string, string, string]; // светлый, тень, линии
const SKIN: Record<string, Skin> = {
  pale: ['#f6d6bf', '#e2b597', '#b0785a'],
  light: ['#efc4a0', '#d9a67f', '#a8714c'],
  tan: ['#d9a47a', '#c08a5e', '#8a5a3a'],
  brown: ['#a8704c', '#8f5c3c', '#5e3a22'],
  dark: ['#7a4e34', '#633e28', '#3e2416'],
};
const FACE: Record<string, string> = {
  oval: 'M140 92 Q140 54 180 54 Q220 54 220 92 Q222 124 207 141 Q194 153 180 154 Q166 153 153 141 Q138 124 140 92 Z',
  round: 'M136 98 Q136 54 180 54 Q224 54 224 98 Q224 134 204 148 Q192 156 180 156 Q168 156 156 148 Q136 134 136 98 Z',
  square: 'M139 90 Q139 54 180 54 Q221 54 221 90 L222 128 Q219 146 200 152 Q190 156 180 156 Q170 156 160 152 Q141 146 138 128 Z',
  long: 'M144 90 Q144 50 180 50 Q216 50 216 90 Q218 130 204 148 Q192 160 180 160 Q168 160 156 148 Q142 130 144 90 Z',
  heart: 'M139 90 Q139 54 180 54 Q221 54 221 90 Q221 118 206 136 Q192 152 180 154 Q168 152 154 136 Q139 118 139 90 Z',
};
const NOSE: Record<string, string> = {
  small: '<path d="M177 114 Q180 119 184 115" stroke="#262421" stroke-width="2.2"/>',
  long: '<path d="M181 98 Q177 112 175 120 Q181 125 188 121" stroke="#262421" stroke-width="2.3"/>',
  wide: '<path d="M172 116 Q170 121 175 122 Q180 124 185 122 Q190 121 188 116" stroke="#262421" stroke-width="2.2"/><path d="M180 104 L180 112" stroke="#262421" stroke-width="1.6" opacity=".6"/>',
  hook: '<path d="M179 100 Q186 108 186 116 Q184 121 178 120" stroke="#262421" stroke-width="2.3"/>',
  button: '<circle cx="180" cy="117" r="5" fill="none" stroke="#262421" stroke-width="2"/>',
};
export const curls = (pts: [number, number, number][], c: string, s = O) => pts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="2.2"/>`).join('');
/* причёски: front — поверх лица, back — за головой */
const HAIR: Record<string, (c: string, c2: string) => {front: string; back?: string}> = {
  bald: (c) => ({front: `<path d="M139 104 Q136 86 142 76 L147 80 Q142 90 143 104 Z M221 104 Q224 86 218 76 L213 80 Q218 90 217 104 Z" fill="${c}"/><path d="M160 64 Q172 58 186 60" fill="none" stroke="#fff" stroke-width="3" opacity=".5" stroke-linecap="round"/>`}),
  afro: (c, c2) => ({back: curls([[136, 70, 22], [150, 48, 22], [172, 38, 23], [196, 38, 23], [216, 50, 22], [228, 72, 21], [130, 94, 17], [232, 96, 17]], c), front: `<path d="M142 84 Q148 62 180 60 Q212 62 218 84 Q206 72 180 72 Q156 72 142 84 Z" fill="${c2}"/>`}),
  slick: (c, c2) => ({front: `<path d="M139 90 Q137 48 180 44 Q223 48 221 90 Q218 66 198 60 Q172 56 150 66 Q141 74 139 90 Z" fill="${c}"/><path d="M152 62 Q176 50 206 56" fill="none" stroke="${c2}" stroke-width="2" opacity=".8"/>`}),
  messy: (c) => ({front: `<path d="M139 92 L132 74 L146 72 L140 54 L158 60 L160 40 L174 54 L184 36 L192 54 L208 40 L208 58 L226 56 L216 72 L228 78 L221 94 Q214 70 180 68 Q148 70 139 92 Z" fill="${c}"/>`}),
  perm: (c) => ({back: curls([[140, 80, 15], [220, 80, 15], [136, 102, 13], [224, 102, 13]], c), front: curls([[148, 64, 14], [164, 52, 15], [182, 48, 15], [200, 52, 15], [214, 64, 14], [156, 74, 11], [204, 74, 11], [180, 62, 11]], c)}),
  curly: (c, c2) => ({back: `<path d="M120 170 Q100 110 122 60 Q146 22 180 22 Q216 22 238 60 Q260 110 240 170 Q230 182 218 172 L216 100 H144 L142 172 Q130 182 120 170 Z" fill="${c}"/>` + curls([[118, 120, 14], [242, 120, 14], [124, 150, 13], [236, 150, 13]], c), front: curls([[150, 62, 15], [168, 50, 15], [188, 48, 15], [206, 56, 15], [140, 80, 12], [220, 80, 12]], c) + `<path d="M150 70 Q180 58 210 70" fill="none" stroke="${c2}" stroke-width="2"/>`}),
  bob: (c, c2) => ({back: `<path d="M132 146 Q122 100 134 66 Q150 38 180 38 Q210 38 226 66 Q238 100 228 146 Q220 152 214 146 L212 100 H148 L146 146 Q140 152 132 146 Z" fill="${c}"/>`, front: `<path d="M138 98 Q138 48 180 44 Q222 48 222 98 Q214 72 196 66 Q178 80 146 82 Q140 88 138 98 Z" fill="${c}"/><path d="M196 66 Q178 78 150 80" fill="none" stroke="${c2}" stroke-width="2"/>`}),
  pony: (c, c2) => ({back: `<path d="M214 70 Q250 72 252 116 Q254 150 238 170 Q234 136 228 116 Q224 100 214 92 Z" fill="${c}"/><rect x="214" y="68" width="14" height="16" rx="5" fill="${c2}" stroke="${O}" stroke-width="2"/>`, front: `<path d="M140 90 Q139 48 180 46 Q221 48 220 90 Q210 64 180 62 Q150 64 140 90 Z" fill="${c}"/><path d="M150 70 Q180 56 212 68" fill="none" stroke="${c2}" stroke-width="2" opacity=".6"/>`}),
  long: (c, c2) => ({back: `<path d="M134 196 L132 98 Q134 44 180 42 Q226 44 228 98 L226 196 Q204 204 180 198 Q156 204 134 196 Z" fill="${c}"/>`, front: `<path d="M139 96 Q140 48 180 46 Q220 48 221 96 Q214 68 184 58 Q178 72 152 80 Q143 86 139 96 Z" fill="${c}"/><path d="M184 58 L182 50" stroke="${c2}" stroke-width="2"/>`}),
  short: (c, c2) => ({front: `<path d="M139 90 Q138 50 180 48 Q222 50 221 90 Q216 70 200 66 Q180 62 160 66 Q144 70 139 90 Z" fill="${c}"/><path d="M150 64 Q164 58 176 60 M186 60 Q200 58 212 64" fill="none" stroke="${c2}" stroke-width="1.6"/>`}),
  bun: (c, c2) => ({back: `<circle cx="180" cy="40" r="24" fill="${c}"/><path d="M160 30 L204 52" stroke="#e0a83a" stroke-width="5"/><path d="M204 52 L210 55" stroke="#f0d0a0" stroke-width="5"/>`, front: `<path d="M139 92 Q137 52 180 50 Q223 52 221 92 Q214 66 180 64 Q146 66 139 92 Z" fill="${c}"/><path d="M152 70 Q170 60 190 62 M170 58 Q196 56 212 72" fill="none" stroke="${c2}" stroke-width="2"/>`}),
  shaved: (c) => ({front: `<path d="M141 86 Q142 56 180 54 Q218 56 219 86" fill="none" stroke="${c}" stroke-width="5" opacity=".35"/><path d="M160 64 Q172 58 184 60" stroke="#fff" stroke-width="4" opacity=".45" fill="none"/>`}),
  /* головные уборы */
  cap: (c, c2) => ({front: `<path d="M139 88 L138 80 Q136 40 180 38 Q224 40 222 80 L221 88 Z" fill="${c}"/><path d="M128 86 Q180 70 232 86 Q234 98 180 94 Q126 98 128 86 Z" fill="${c}"/><path d="M134 90 Q180 82 226 90" fill="none" stroke="${c2}" stroke-width="2"/><circle cx="180" cy="40" r="5" fill="${c2}" stroke="${O}" stroke-width="2"/><circle cx="180" cy="64" r="11" fill="#fff" stroke="${O}" stroke-width="2"/><text x="180" y="69" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="13" fill="${c}">L</text>`}),
  beanie: (c, c2) => ({front: `<path d="M137 92 Q134 34 180 32 Q226 34 223 92 Z" fill="${c}"/><rect x="133" y="76" width="94" height="20" rx="8" fill="${c2}" stroke="${O}" stroke-width="2.2"/><path d="M150 40 L150 76 M165 34 L165 76 M180 32 L180 76 M195 34 L195 76 M210 40 L210 76" stroke="${c2}" stroke-width="2" opacity=".7"/>`}),
  flatcap: (c, c2) => ({front: `<path d="M139 92 Q137 70 142 64 Q150 42 182 42 Q216 44 224 64 Q228 72 221 92 Z" fill="${c2}"/><path d="M136 76 Q140 46 182 44 Q222 46 230 70 L236 80 Q184 90 134 84 Z" fill="${c}"/><path d="M142 66 Q180 58 222 64" fill="none" stroke="${O}" stroke-width="1.5" opacity=".5"/>`}),
};
const BEARD: Record<string, (c: string) => string> = {
  full: (c) => `<path d="M141 108 Q142 150 180 164 Q218 150 219 108 Q212 134 198 140 Q190 132 180 133 Q170 132 162 140 Q148 134 141 108 Z" fill="${c}" stroke="${O}" stroke-width="2.2"/>`,
  goatee: (c) => `<path d="M168 142 Q180 150 192 142 Q192 158 180 161 Q168 158 168 142 Z" fill="${c}" stroke="${O}" stroke-width="2"/>`,
  stubble: (c) => `<g fill="${c}" opacity=".45">${Array.from({length: 26}).map((_, i) => `<circle cx="${150 + (i * 37) % 62}" cy="${132 + ((i * 13) % 22)}" r="1.4"/>`).join('')}</g>`,
};
const STACHE: Record<string, (c: string) => string> = {
  big: (c) => `<path d="M158 128 Q170 116 180 124 Q190 116 202 128 Q198 136 186 132 Q180 130 174 132 Q162 136 158 128 Z" fill="${c}" stroke="${O}" stroke-width="2"/>`,
  thin: (c) => `<path d="M164 127 Q180 121 196 127 Q180 126 164 127 Z" fill="${c}" stroke="${O}" stroke-width="1.6"/>`,
};
const GLASSES: Record<string, (c: string) => string> = {
  shades: (c) => `<g stroke="${c}" stroke-width="3"><path d="M145 96 H176 Q176 116 160 116 Q146 116 145 96 Z" fill="#0d0d10"/><path d="M184 96 H215 Q214 116 200 116 Q184 116 184 96 Z" fill="#0d0d10"/><path d="M176 99 H184 M145 97 L137 94 M215 97 L223 94"/></g><path d="M151 101 L160 99" stroke="#fff" stroke-width="2.4" opacity=".6"/>`,
  cateye: (c) => `<g fill="rgba(255,255,255,.18)" stroke="${c}" stroke-width="3.4" stroke-linejoin="round"><path d="M142 92 Q160 90 176 96 Q176 114 160 115 Q146 114 144 102 Z"/><path d="M218 92 Q200 90 184 96 Q184 114 200 115 Q214 114 216 102 Z"/><path d="M176 100 H184"/></g>`,
  round: (c) => `<g fill="rgba(255,255,255,.18)" stroke="${c}" stroke-width="3"><circle cx="162" cy="104" r="15"/><circle cx="198" cy="104" r="15"/></g><path d="M177 102 Q180 99 183 102 M147 102 L140 98 M213 102 L220 98" fill="none" stroke="${c}" stroke-width="3"/>`,
  square: (c) => `<g fill="rgba(255,255,255,.18)" stroke="${c}" stroke-width="3.4"><rect x="146" y="93" width="31" height="22" rx="5"/><rect x="183" y="93" width="31" height="22" rx="5"/></g><path d="M177 101 L183 101 M146 99 L140 96 M214 99 L220 96" stroke="${c}" stroke-width="3"/>`,
};
/* одежда поверх торса (в координатах рига) */
const TOP: Record<string, (c: string, c2: string) => string> = {
  hoodie: (c, c2) => `<path d="M146 160 Q180 186 214 160 Q222 176 214 186 Q180 202 146 186 Q138 176 146 160 Z" fill="${c2}" stroke="${O}" stroke-width="2.4"/><path d="M170 182 L168 220 M190 182 L192 220" stroke="#f2f2ee" stroke-width="3"/><path d="M152 262 H208 L214 296 H146 Z" fill="${c2}" stroke="${O}" stroke-width="2.2" opacity=".9"/>`,
  puffer: (c, c2) => `<g fill="none" stroke="${c2}" stroke-width="2.4">${[196, 226, 256, 286].map((y) => `<path d="M134 ${y} Q180 ${y + 8} 226 ${y}"/>`).join('')}</g><path d="M180 166 V312" stroke="${O}" stroke-width="2.4"/><path d="M156 156 Q180 170 204 156 L206 176 Q180 188 154 176 Z" fill="${c}" stroke="${O}" stroke-width="2.4"/>`,
  cardigan: (c, c2) => `<path d="M160 164 L180 230 L200 164 Q206 166 210 168 L188 312 H172 L150 168 Q154 166 160 164 Z" fill="${c2}" stroke="${O}" stroke-width="2.2"/>${[240, 266, 292].map((y) => `<circle cx="180" cy="${y}" r="3.4" fill="#f2e6c8" stroke="${O}" stroke-width="1.5"/>`).join('')}`,
  parka: (c, c2) => `<path d="M150 158 Q156 146 166 152 Q172 144 180 150 Q188 144 194 152 Q204 146 210 158 Q214 172 204 178 Q180 190 156 178 Q146 172 150 158 Z" fill="#efe6d6" stroke="${O}" stroke-width="2.2"/><path d="M180 180 V312" stroke="${c2}" stroke-width="3"/><rect x="140" y="250" width="28" height="22" rx="4" fill="${c2}" stroke="${O}" stroke-width="1.8"/><rect x="192" y="250" width="28" height="22" rx="4" fill="${c2}" stroke="${O}" stroke-width="1.8"/>`,
  coat: (c, c2) => `<path d="M160 162 L180 196 L200 162 L208 166 L190 206 L196 312 H164 L170 206 L152 166 Z" fill="${c2}" stroke="${O}" stroke-width="2.2"/>${[220, 252, 284].map((y) => `<circle cx="160" cy="${y}" r="4" fill="${c2}" stroke="${O}" stroke-width="1.6"/><circle cx="200" cy="${y}" r="4" fill="${c2}" stroke="${O}" stroke-width="1.6"/>`).join('')}`,
  suit: (c, c2) => `<path d="M162 162 L180 210 L198 162 Q190 160 180 162 Q170 160 162 162 Z" fill="#f6f6f2" stroke="${O}" stroke-width="2"/><path d="M152 164 L180 236 L164 312 H140 L136 180 Z M208 164 L180 236 L196 312 H220 L224 180 Z" fill="${c2}" stroke="${O}" stroke-width="2.2"/><path d="M152 164 L166 196 L158 200 L170 214 M208 164 L194 196 L202 200 L190 214" fill="none" stroke="${O}" stroke-width="2"/><rect x="196" y="236" width="20" height="5" fill="#f6f6f2" stroke="none"/>`,
  overcoat: (c, c2) => `<path d="M158 160 L180 200 L202 160 L214 168 L192 226 L198 312 H162 L168 226 L146 168 Z" fill="#2a2a30" stroke="${O}" stroke-width="2"/><path d="M146 166 L170 230 L160 240 L176 250 L180 312 M214 166 L190 230 L200 240 L184 250 L180 312" fill="${c2}" stroke="${O}" stroke-width="2.2"/><path d="M160 186 Q180 214 200 186" fill="none" stroke="#e6b83a" stroke-width="5" stroke-dasharray="6 3"/><path d="M160 186 Q180 214 200 186" fill="none" stroke="#a37a00" stroke-width="1.4"/><circle cx="180" cy="206" r="6" fill="#e6b83a" stroke="#a37a00" stroke-width="1.6"/>`,
  leather: (c, c2) => `<path d="M160 160 L180 186 L200 160 L206 176 L186 196 V312 H174 V196 L154 176 Z" fill="#3a3a40" stroke="${O}" stroke-width="2"/><path d="M180 196 V312" stroke="#bbb" stroke-width="2.4" stroke-dasharray="3 3"/><path d="M146 168 L162 200 L152 204 L166 226 M214 168 L198 200 L208 204 L194 226" fill="none" stroke="${c2}" stroke-width="2.6"/>`,
  track: (c, c2) => `<path d="M162 160 Q180 172 198 160 L200 176 Q180 186 160 176 Z" fill="${c2}" stroke="${O}" stroke-width="2"/><path d="M180 176 V312" stroke="${O}" stroke-width="2.2"/><path d="M137 190 L142 312 M223 190 L218 312" stroke="#f6f6f2" stroke-width="6"/><path d="M188 206 H196" stroke="#e6b83a" stroke-width="5"/>`,
  uniform: (c, c2) => `<path d="M156 160 Q168 178 180 168 Q192 178 204 160 L212 172 Q196 192 180 182 Q164 192 148 172 Z" fill="#fbfaf5" stroke="${O}" stroke-width="2.2"/>${[206, 236, 266].map((y) => `<circle cx="180" cy="${y}" r="3.6" fill="#fbfaf5" stroke="${O}" stroke-width="1.5"/>`).join('')}<rect x="190" y="212" width="30" height="16" rx="3" fill="#fbfaf5" stroke="${O}" stroke-width="1.8"/><text x="205" y="224" text-anchor="middle" font-family="Rubik" font-weight="900" font-size="8" fill="#c23b3b" stroke="none">ROSIE</text><path d="M146 262 H214 L220 312 H140 Z" fill="#fbfaf5" stroke="${O}" stroke-width="2" opacity=".95"/><path d="M196 218 L198 236" stroke="#e0a83a" stroke-width="3"/>`,
  plaid: (c, c2) => `<g stroke="${c2}" stroke-width="5" opacity=".55">${[150, 170, 190, 210].map((x) => `<line x1="${x}" y1="168" x2="${x}" y2="312"/>`).join('')}${[200, 230, 260, 290].map((y) => `<line x1="134" y1="${y}" x2="226" y2="${y}"/>`).join('')}</g><path d="M164 160 L180 182 L196 160" fill="none" stroke="${O}" stroke-width="2.4"/>`,
};
const SCARF = (c: string, c2: string) => `<path d="M150 152 Q180 170 210 152 Q216 164 210 174 Q180 190 150 174 Q144 164 150 152 Z" fill="${c}" stroke="${O}" stroke-width="2.2"/><path d="M194 176 L200 236 L214 232 L206 172 Z" fill="${c}" stroke="${O}" stroke-width="2.2"/><path d="M198 224 L212 222" stroke="${c2}" stroke-width="3"/>`;

export type Person = {
  skin: keyof typeof SKIN; face: keyof typeof FACE; nose: keyof typeof NOSE;
  hair: keyof typeof HAIR; hc: string; hc2?: string; brow?: string;
  beard?: keyof typeof BEARD; stache?: keyof typeof STACHE; bc?: string;
  glasses?: keyof typeof GLASSES; gc?: string;
  top: keyof typeof TOP; c: string; c2: string; pants: string; shoes: string;
  scarf?: [string, string]; extra?: string; lashes?: boolean; lip?: string; earrings?: string; iris?: string;
};
export const gradSet = (svg: string, id: string, cols: string[]) => svg.replace(new RegExp(`(<linearGradient id="${id}"[^>]*>)([\\s\\S]*?)(</linearGradient>)`), (_m, a, body: string, z) => {
  let i = 0; return a + body.replace(/stop-color="#[0-9a-fA-F]{6}"/g, () => `stop-color="${cols[Math.min(i++, cols.length - 1)]}"`) + z;
});
const shade = (hex: string, k: number) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const groupRange = (svg: string, id: string): [number, number] | null => {
  const a = svg.indexOf(`<g id="${id}"`); if (a < 0) return null;
  const re = /<g\b[^>]*?(\/?)>|<\/g>/g; re.lastIndex = a; let depth = 0; let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) { if (m[0] === '</g>') depth--; else if (!m[1]) depth++; if (depth === 0) return [a, m.index + 4]; }
  return null;
};
const replaceGroup = (svg: string, id: string, inner: string) => { const r = groupRange(svg, id); if (!r) return svg; const open = svg.slice(r[0], svg.indexOf('>', r[0]) + 1); return svg.slice(0, r[0]) + open + inner + '</g>' + svg.slice(r[1]); };

export const build = (name: string, p: Person) => {
  const base = RIGS.grant; if (!base || RIGS[name]) return;
  const [s1, s2, s3] = SKIN[p.skin];
  let svg: string = base.svg;
  svg = gradSet(svg, 'grantSkin', [s1, s2]);
  svg = gradSet(svg, 'grantKnit', [p.c, shade(p.c, 0.82), shade(p.c, 0.65)]);
  svg = gradSet(svg, 'grantPants', [p.pants, shade(p.pants, 0.78)]);
  svg = gradSet(svg, 'grantSneaker', [p.shoes, shade(p.shoes, 0.85)]);
  svg = svg.replace(/#a8714c/gi, s3).replace(/#8f5a38/gi, shade(s3, 0.85)).replace(/#4a4a54/gi, shade(p.c, 0.6)).replace(/#2c2c33/gi, shade(p.c, 0.55)).replace(/#cfcfcb|#b9b9b4/gi, shade(p.shoes, 0.8));
  svg = svg.replace(/fill="#4a6b8a"/gi, `fill="${p.iris ?? '#6b4a2b'}"`);
  for (const id of ['acc-earbud', 'acc-watch']) svg = svg.replace(`id="${id}"`, `id="${id}" style="display:none"`);
  svg = svg.replace(/(<g id="face"> <path d=")[^"]+(")/, `$1${FACE[p.face]}$2`);
  svg = replaceGroup(svg, 'nose', NOSE[p.nose]);
  const hc2 = p.hc2 ?? shade(p.hc, 0.7);
  const h = HAIR[p.hair](p.hc, hc2);
  svg = replaceGroup(svg, 'hair', h.front);
  const brow = p.brow ?? shade(p.hc, 0.6);
  svg = svg.replace(/stroke="#2e231a"/g, `stroke="${brow}"`);
  if (h.back) svg = svg.replace('<g id="head">', `<g id="head"><g stroke="${O}" stroke-width="2.5" stroke-linejoin="round">${h.back}</g>`);
  const bc = p.bc ?? p.hc;
  let pre = '', post = '';
  if (p.beard) pre += BEARD[p.beard](bc);
  if (p.stache) post += STACHE[p.stache](bc);
  if (p.glasses) post += GLASSES[p.glasses](p.gc ?? '#222');
  if (p.extra) post += p.extra;
  if (p.earrings) post += `<circle cx="133" cy="128" r="5" fill="${p.earrings}" stroke="${O}" stroke-width="1.6"/><circle cx="227" cy="128" r="5" fill="${p.earrings}" stroke="${O}" stroke-width="1.6"/>`;
  svg = svg.replace('<g id="mouth">__MOUTH__</g>', `${pre}<g id="mouth">__MOUTH__</g>${post}`);
  svg = svg.replace('<g transform="__HEAD__">', `<g stroke="${O}" stroke-linejoin="round">${TOP[p.top](p.c, p.c2)}${p.scarf ? SCARF(p.scarf[0], p.scarf[1]) : ''}</g><g transform="__HEAD__">`);
  const fix = (x: string) => x.replace(/#a8714c/gi, s3).replace(/url\(#grantSkin\)/g, 'url(#grantSkin)');
  const lashes = p.lashes ? `<path d="M151 99 L146 94 M154 97 L151 92 M209 99 L214 94 M206 97 L209 92" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/>` : undefined;
  RIGS[name] = {...base, svg, lashes, lip: p.lip ?? s3, rest: fix(base.rest), lh: fix(base.lh), rh: fix(base.rh), rarm: fix(base.rarm)};
};

export const PEOPLE: Record<string, Person> = {
  tf_walt: {iris: '#4a6b8a', skin: 'pale', face: 'round', nose: 'wide', hair: 'bald', hc: '#cfcac2', glasses: 'round', gc: '#5a3a22', stache: 'big', bc: '#d8d4cc', top: 'cardigan', c: '#8a6a4a', c2: '#e9e2cf', pants: '#5a5f66', shoes: '#4a3a2c'},
  tf_dre: {iris: '#3a2414', skin: 'dark', face: 'long', nose: 'wide', hair: 'afro', hc: '#1c1512', beard: 'goatee', top: 'hoodie', c: '#c23b3b', c2: '#9a2a2a', pants: '#3a4a6a', shoes: '#f2f2ee'},
  tf_gus: {iris: '#4f7a3a', skin: 'light', face: 'square', nose: 'long', hair: 'cap', hc: '#2f5fa8', hc2: '#1f3f78', beard: 'full', bc: '#b8562a', brow: '#8a3a18', top: 'parka', c: '#4f7a3a', c2: '#36552a', pants: '#6a5a44', shoes: '#3a2c20'},
  tf_nia: {iris: '#3a2414', skin: 'brown', face: 'heart', nose: 'small', hair: 'curly', hc: '#1c1512', hc2: '#3a2a22', lashes: true, lip: '#a8344a', earrings: '#ffd23f', top: 'coat', c: '#e0a83a', c2: '#b8862a', pants: '#2a2a33', shoes: '#5a2a2a'},
  tf_kate: {iris: '#3c8fd6', skin: 'pale', face: 'oval', nose: 'button', hair: 'bob', hc: '#f0cc6a', hc2: '#c9a04a', lashes: true, lip: '#c2455a', top: 'coat', c: '#2f6db5', c2: '#24548c', pants: '#3a3a44', shoes: '#2a2420', scarf: ['#d6372f', '#fff']},
  tf_rosa: {iris: '#6b4a2b', skin: 'tan', face: 'oval', nose: 'small', hair: 'pony', hc: '#4a2a18', hc2: '#e05a8a', glasses: 'square', gc: '#7a2a5a', lashes: true, lip: '#b0485a', top: 'puffer', c: '#7a4a9a', c2: '#5e3880', pants: '#2f3a55', shoes: '#f2f2ee'},
  tf_june: {iris: '#7a8a9a', skin: 'pale', face: 'round', nose: 'small', hair: 'perm', hc: '#eeeef2', glasses: 'round', gc: '#c9a04a', lashes: true, lip: '#d06a7a', top: 'cardigan', c: '#e889aa', c2: '#f7e8ee', pants: '#6a6a7a', shoes: '#7a5a4a'},
  tf_mei: {iris: '#2a1a10', skin: 'light', face: 'heart', nose: 'button', hair: 'long', hc: '#141018', hc2: '#3a3040', lashes: true, lip: '#d0506a', earrings: '#e8ebee', top: 'parka', c: '#2f8f7a', c2: '#226a5a', pants: '#3a3a44', shoes: '#efe6d6'},
  tf_otto: {iris: '#5a7a9a', skin: 'light', face: 'long', nose: 'hook', hair: 'flatcap', hc: '#7a6a52', hc2: '#e6e2dc', beard: 'full', bc: '#eeeae4', brow: '#c9c5bf', top: 'coat', c: '#6e4a30', c2: '#543726', pants: '#4a4a52', shoes: '#2a2420', scarf: ['#2f5a3a', '#e6d28a']},
  tf_zack: {iris: '#6b8a4a', skin: 'tan', face: 'oval', nose: 'small', hair: 'messy', hc: '#2a3a8a', hc2: '#1a2560', brow: '#2a2420', beard: 'stubble', bc: '#2a2420', top: 'hoodie', c: '#7a7f88', c2: '#5e636b', pants: '#2a2a33', shoes: '#c23b3b'},
  tf_lou: {iris: '#3a2414', skin: 'brown', face: 'square', nose: 'wide', hair: 'slick', hc: '#141010', hc2: '#5a5a66', stache: 'big', bc: '#141010', top: 'plaid', c: '#2f6a8f', c2: '#1a3f5a', pants: '#5a4a3a', shoes: '#1a1512'},
  tf_bea: {iris: '#4a2a18', skin: 'dark', face: 'round', nose: 'wide', hair: 'beanie', hc: '#e0702a', hc2: '#b8541a', lashes: true, lip: '#7a2a3a', earrings: '#ffd23f', top: 'puffer', c: '#f0e6d0', c2: '#c9bea4', pants: '#3a4a6a', shoes: '#5a3a2a'},
};
for (const [k, p] of Object.entries(PEOPLE)) build(k, p);

/* ребёнок (геометрия Лили, но своя причёска и одежда) */
if (RIGS.lily && !RIGS.lily_kid) {
  let svg: string = RIGS.lily.svg;
  svg = gradSet(svg, 'lilySkin', ['#8a5a3c', '#6e452c']);
  svg = gradSet(svg, 'lilySweater', ['#f0a030', '#d08420', '#a86810']);
  svg = gradSet(svg, 'lilyDenim', ['#5a4a7a', '#463a60']);
  svg = gradSet(svg, 'lilyShoe', ['#2f6db5', '#24548c']);
  svg = svg.replace(/#a8735a/gi, '#4e2e1c');
  for (const id of ['pigtails', 'beanie']) svg = svg.replace(`id="${id}"`, `id="${id}" style="display:none"`);
  const puffs = curls([[138, 64, 20], [222, 64, 20], [130, 50, 14], [230, 50, 14]], '#1c1512');
  svg = svg.replace('<g id="mouth">', `<g id="kid-hair" stroke="${O}" stroke-width="2.4">${puffs}<path d="M140 92 Q140 54 180 52 Q220 54 220 92 Q206 70 180 70 Q154 70 140 92 Z" fill="#1c1512"/><path d="M146 78 Q180 62 214 78" fill="none" stroke="#e05a8a" stroke-width="5"/></g><g id="mouth">`);
  RIGS.lily_kid = {...RIGS.lily, svg};
}

/** порядок людей в очереди и толпе */
export const CROWD = ['tf_walt', 'tf_nia', 'tf_gus', 'tf_kate', 'tf_dre', 'tf_june', 'tf_lou', 'tf_mei', 'tf_otto', 'tf_rosa', 'tf_zack', 'tf_bea'];
