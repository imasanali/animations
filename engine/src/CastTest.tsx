import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Puppet} from './characters/Puppet';
import {grant, ray, lily} from './characters/cast';
export const CastTest: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#e9e2d0'}}>
      <svg viewBox="-540 -1000 1080 1920" width={1080} height={1920}>
        <g transform="translate(-300,-100) scale(0.75)"><Puppet spec={grant} mouth="smile" armR="phone" /></g>
        <g transform="translate(60,-100) scale(0.75)"><Puppet spec={ray} brows="sad" eyes="half" mouth="frown" /></g>
        <g transform="translate(330,-100) scale(0.75)"><Puppet spec={lily} brows="sad" tears mouth="C" /></g>
        <g transform="translate(0,880) scale(1.1)"><Puppet spec={ray} brows="raised" eyes="wide" mouth="D" look={-0.6} bust /></g>
      </svg>
    </AbsoluteFill>
  );
};
