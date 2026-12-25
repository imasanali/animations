import {RIGS} from '../characters/rigs';
import '../ep04/rigfix';
import '../ep05/rig5';

/* Горожане для массовки Ep7: перекраска настоящих ригов (волосы, одежда, кожа), чтобы очередь была из разных людей, а не клонов. */
const DARK = ['#8a5a3c', '#6e452c', '#4e2e1c'];
const BLACK = ['#2e2420', '#1c1512', '#0e0a08'];
const BLOND = ['#ecc872', '#c9a04a', '#8a6a2a'];
const GREY = ['#d2cec8', '#aaa59d', '#86817a'];
const mk = (name: string, base: string, pairs: [string[], string[]][], hide: string[] = []) => {
  if (RIGS[name] || !RIGS[base]) return;
  let js = JSON.stringify(RIGS[base]);
  for (const [from, to] of pairs) from.forEach((c, i) => { js = js.replace(new RegExp(c, 'gi'), to[Math.min(i, to.length - 1)]); });
  const r = JSON.parse(js);
  for (const id of hide) r.svg = r.svg.replace(`id="${id}"`, `id="${id}" style="display:none"`);
  RIGS[name] = r;
};
const TASHA_POLO = ['#4fae68', '#3b9254', '#2f7a45', '#46a361', '#2a6b3c'];
const TASHA_HAIR = ['#3a2a22', '#231812', '#120c09', '#5a463a', '#1a110c'];
const TASHA_SKIN = ['#9a6646', '#7a4b31', '#c48a66', '#5a3520'];
mk('tasha_t1', 'tasha', [[TASHA_POLO, ['#c94a4a', '#a83a3a', '#8a2d2d', '#b84242', '#7a2626']]], ['acc-badge']);
mk('tasha_t2', 'tasha', [[TASHA_POLO, ['#3d5a8a', '#2f4870', '#243a5c', '#365180', '#1f3250']], [TASHA_HAIR, [...BLOND, '#b8913f', '#7a5a22']], [TASHA_SKIN, ['#f2cba9', '#dba985', '#e0b090', '#a8714c']]], ['acc-badge', 'acc-nosestud']);
const PLAID = ['#c9423a', '#a6322c', '#8f2a25', '#3a1714'];
const VEST = ['#34507a', '#253a5c', '#1a2a45'];
mk('mitch_t1', 'mitch', [[PLAID, ['#3f7f5a', '#2f6a48', '#245438', '#12301f']], [['#9a5a32', '#7a4422'], GREY.slice(1)], [VEST, ['#6e5236', '#543d27', '#3a2a1a']]], ['acc-can']);
mk('mitch_t2', 'mitch', [[PLAID, ['#3f62a8', '#2f4f8c', '#243e70', '#142240']], [['#9a5a32', '#7a4422'], BLACK], [VEST, ['#5a6a3a', '#46542c', '#2e381c']], [['#f1c3a4', '#dfa585', '#a8714c'], ['#b07a54', '#94623f', '#6e4428']]], ['acc-can']);
const KNIT = ['#3a3a42', '#25252b', '#18181d', '#4a4a54'];
const GHAIR = ['#5a4433', '#3b2c20', '#251b13'];
mk('grant_t1', 'grant', [[KNIT, ['#8a2d3a', '#6e2230', '#521824', '#a03a48']], [GHAIR, GREY]]);
mk('grant_t2', 'grant', [[KNIT, ['#d0a03a', '#b0852a', '#8a681f', '#e0b44c']], [GHAIR, BLACK], [['#efc4a0', '#d9a67f', '#a8714c'], DARK]]);
const GINGER = ['#e67332', '#c44d1b', '#8f320e', '#7d2909', '#993b14', '#f59d62', '#a85b34'];
const COAT = ['#9a4440', '#7e3533', '#622827'];
const DSKIN = ['#f7d3ba', '#e3b192', '#b58365', '#e8bba0'];
mk('dana_t1', 'dana_coat', [[GINGER, [...BLACK, '#0a0706', '#241a15', '#4a3a30', '#3a2c24']], [COAT, ['#3d9090', '#2f7a7a', '#235c5c']], [DSKIN, ['#a8704c', '#8f5c3c', '#6e4428', '#9a6646']]]);
mk('dana_t2', 'dana_coat', [[GINGER, [...BLOND, '#7a5a22', '#9a7a3a', '#f2d68a', '#b8913f']], [COAT, ['#5f8a4a', '#4a7038', '#36552a']]]);
mk('lily_t1', 'lily', [[['#ec7d3a', '#c9521d', '#93350f', '#a8461a'], ['#4a3424', '#2e2016', '#1a110a', '#2e2016']], [['#ffd95e', '#e4a92b', '#eab53a', '#c98f1c', '#d39a22'], ['#e05a5a', '#b83c3c', '#c94a4a', '#9a2e2e', '#a83a3a']], [['#63aca6', '#4a918b', '#3a7a75', '#2f6662'], ['#8a5ab5', '#714597', '#5c3680', '#4a2a66']], [['#f9dcc6', '#ebbd9f', '#a8735a'], ['#a8704c', '#8f5c3c', '#6e4428']]]);

mk('tasha_t3', 'tasha', [[TASHA_POLO, ['#7a4a9a', '#633a80', '#4e2d66', '#6e4290', '#3e2252']], [TASHA_HAIR, ['#a8461a', '#7d2f10', '#4a1a08', '#8f3a18', '#5a2010']], [TASHA_SKIN, ['#d9a47e', '#bf8a64', '#c99470', '#8a5a3c']]], ['acc-badge']);
mk('beardman_t1', 'beardman', [[['#4e3d2c', '#35281c', '#221911', '#2c2016', '#2c231d', '#4a3a2e'], [...BLOND, '#8a6a2a', '#b8913f', '#9a7a3a']], [['#f5f4f0', '#e6e2d8', '#d3cdc0'], ['#5a7aa8', '#4a6890', '#3a5478']]]);

/** порядок людей в очереди */
export const CROWD = ['grant_t1', 'tasha_t1', 'mitch_t1', 'dana_t1', 'beardman', 'tasha_t2', 'grant_t2', 'dana_t2', 'mitch_t2', 'tasha_t3', 'beardman_t1', 'tasha_t1'];
