import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Rig} from '../characters/Rig';
import './townsfolk';
import {CROWD} from './townsfolk';

/** служебный кадр: все горожане Ep7 в ряд (для проверки внешности) */
export const TownsfolkLineup: React.FC = () => (
  <AbsoluteFill style={{background: '#e8dcc0'}}>
    {[...CROWD, 'lily_kid'].map((n, i) => <Rig key={n} name={n} x={140 + (i % 5) * 200} y={600 + Math.floor(i / 5) * 640} h={560} emotion="neutral" eyes="open" face="smile" seed={i} />)}
  </AbsoluteFill>
);
