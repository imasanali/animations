import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Rig} from '../characters/Rig';
import '../ep04/rigfix';
import '../ep05/rig5';
import './cast8';

/** служебный кадр: новые люди Ep8 (для проверки внешности) */
export const Cast8Lineup: React.FC = () => (
  <AbsoluteFill style={{background: '#e8dcc0'}}>
    {['vince', 'rosie', 'goon_big', 'goon_beard', 'trent', 'dana_work', 'ray_clean_coat', 'mitch'].map((n, i) => <Rig key={n} name={n} x={180 + (i % 3) * 360} y={700 + Math.floor(i / 3) * 620} h={600} emotion="neutral" eyes="open" face="smile" seed={i} />)}
  </AbsoluteFill>
);
