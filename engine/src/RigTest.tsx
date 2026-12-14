import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Rig} from './characters/Rig';
const names = ['grant', 'ray', 'dana', 'lily', 'patterson', 'tasha'];
const vis = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
export const RigTest: React.FC = () => (
  <AbsoluteFill style={{background: '#cfd8dc'}}>
    {names.map((n, i) => <Rig key={n} name={n} x={180 + (i % 3) * 360} y={560 + Math.floor(i / 3) * 560} h={520} emotion={(['angry', 'sad', 'worried', 'raised', 'neutral', 'angry'] as any)[i]} eyes={i === 1 ? 'half' : 'open'} idle={0} />)}
    {vis.map((v, i) => <Rig key={v} name="ray" x={70 + i * 135} y={1640} h={330} idle={0} talk={{from: 0, visemes: [[0, v]]}} style={{}} />)}
    {['smile', 'frown', 'shock', 'grit'].map((fc, i) => <Rig key={fc} name="dana" x={140 + i * 270} y={1960} h={330} idle={0} face={fc as any} eyes={i === 3 ? 'closed' : 'open'} tears={i === 1} />)}
  </AbsoluteFill>
);
