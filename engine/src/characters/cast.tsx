import React from 'react';
import {INK, SW, type Spec} from './Puppet';

/** Сериал 01 «Broke Dad»: внешность персонажей. Цвета соответствуют библии. */

export const grant: Spec = {
  skin: '#f2c9a5', skinShade: '#dcae88', iris: '#4a6b8a',
  hair: () => (
    <path d="M-150,-680 Q-160,-830 0,-830 Q150,-830 152,-690 Q120,-760 30,-765 Q-60,-790 -150,-680 Z" fill="#2b2420" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
  ),
  torso: '#1c1c22', torsoShade: '#000', legs: '#2a2a33', shoes: '#111',
  torsoDetail: <path d="M-60,-512 Q0,-480 60,-512" fill="none" stroke="#3a3a44" strokeWidth={SW} />,
};

export const ray: Spec = {
  skin: '#e3b08c', skinShade: '#c8946f', iris: '#6b4a2b', stubble: true,
  hair: () => (
    <g fill="#5a3b26" stroke={INK} strokeWidth={SW} strokeLinejoin="round">
      <path d="M-152,-650 L-175,-700 L-140,-705 L-165,-770 L-110,-755 L-105,-830 L-55,-785 L-20,-855 L15,-790 L70,-845 L80,-775 L140,-800 L125,-735 L175,-720 L150,-660 Q120,-740 0,-745 Q-120,-740 -152,-650 Z" />
    </g>
  ),
  torso: '#b8322f', torsoShade: '#7a1d1b', sleeve: '#b8322f', legs: '#3d4a66', shoes: '#4a3a2c',
  torsoDetail: (
    <g>
      {/* фланель: клетка */}
      {[-90, -30, 30, 90].map((x) => <line key={x} x1={x} x2={x} y1={-505} y2={-235} stroke="#7a1d1b" strokeWidth={10} opacity={0.6} />)}
      {[-450, -390, -330, -270].map((y) => <line key={y} x1={-120} x2={120} y1={y} y2={y} stroke="#7a1d1b" strokeWidth={10} opacity={0.6} />)}
      {/* грязная футболка под рубашкой */}
      <path d="M-45,-512 L45,-512 L40,-235 L-40,-235 Z" fill="#d9d2bf" stroke={INK} strokeWidth={SW} />
      <ellipse cx={8} cy={-400} rx={22} ry={16} fill="#a89a6c" opacity={0.7} />
      <ellipse cx={-14} cy={-320} rx={14} ry={10} fill="#a89a6c" opacity={0.6} />
    </g>
  ),
};

export const lily: Spec = {
  skin: '#f4d0b0', skinShade: '#e0b592', iris: '#3c8fd6', scale: 0.62, gapTooth: true, glasses: true,
  hairBack: (
    <g fill="#c07a3c" stroke={INK} strokeWidth={SW}>
      <ellipse cx={-170} cy={-560} rx={40} ry={70} /><ellipse cx={170} cy={-560} rx={40} ry={70} />
    </g>
  ),
  hair: () => (
    <g stroke={INK} strokeWidth={SW} strokeLinejoin="round">
      <path d="M-155,-690 Q-150,-850 0,-855 Q150,-850 155,-690 Z" fill="#f2c230" />
      <path d="M-160,-700 Q0,-730 160,-700 L160,-670 Q0,-700 -160,-670 Z" fill="#e0a91e" />
      <circle cx={0} cy={-870} r={34} fill="#f2c230" />
      <path d="M-150,-670 Q-100,-640 -60,-680 Q-20,-640 20,-678" fill="none" stroke="#c07a3c" strokeWidth={14} />
    </g>
  ),
  torso: '#e7b93a', torsoShade: '#b98d1f', legs: '#ef9fbf', shoes: '#fff',
  torsoDetail: <g fill={INK}>{[-420, -370, -320].map((y) => <circle key={y} cx={-20} cy={y} r={7} />)}</g>,
};
