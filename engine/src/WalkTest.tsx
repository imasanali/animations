import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Rig} from './characters/Rig';

const BOX = '<g stroke="#262421" stroke-width="2.6"><rect x="122" y="250" width="116" height="84" rx="4" fill="#c79a5c"/><path d="M122 268 H238" stroke="#a07a40" stroke-width="6"/></g>';
const names = ['ray', 'carl', 'dana_work', 'lily_pj', 'mitch', 'dana_coat'];
export const WalkTest: React.FC = () => (
  <AbsoluteFill style={{background: '#eee'}}>
    {names.map((n, i) => [0, 0.125, 0.25, 0.375, 0.5].map((p, j) => (
      <Rig key={n + j} name={n} x={110 + j * 200} y={300 + i * 330} h={300} walk={p} idle={0} />
    )))}
    <Rig name="ray" x={1150} y={300} h={300} la={-8} ra={8} hold={BOX} front idle={0} />
    <Rig name="ray" x={1150} y={630} h={300} la={70} ra={-20} idle={0} />
    <Rig name="lily" x={1150} y={960} h={300} la={-25} ra={25} front idle={0} />
    <Rig name="carl" x={1150} y={1290} h={300} ra={[-150, 0.8]} idle={0} />
  </AbsoluteFill>
);
