import React from 'react';
import {AbsoluteFill, Series, useCurrentFrame, interpolate} from 'remotion';
import {Puppet} from '../characters/Puppet';
import {grant, ray, lily} from '../characters/cast';
import {autoBlink, fakeTalk, tween} from '../lib/anim';
import {Camera, Caption, HookTitle, SeriesTag, Eyelids, Grade} from '../lib/ui';
import {MalibuRoad, Convertible, TruckFront, Ceiling, Hand, LivingRoom, Couch, Can, Bathroom, Mirror, Drawing} from './sets';

/**
 * Сериал 01, серия 1 — прототип первых ~17 с (планы 1–9 сценария), без звука.
 * Длительности планов сейчас заданы вручную. Когда придёт озвучка,
 * они пересчитываются из таймингов реплик (tools/align).
 */

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>{children}</svg>
);

// 1. ХУК: Рэй в треснувшем зеркале
const S1: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Camera dur={60} zoom={[1.08, 1.16]} origin="50% 40%">
        <Svg>
          <Bathroom />
          <Mirror>
            <g transform="translate(540,1830) scale(1.3)">
              <Puppet spec={ray} eyes={f < 30 ? 'wide' : autoBlink(f, 3, 'wide')} brows="raised" mouth="A" look={0.2} bust breathe={f / 90} />
            </g>
          </Mirror>
        </Svg>
      </Camera>
      <HookTitle lines={['A BILLIONAIRE', 'WOKE UP AS A', 'BROKE DAD']} />
      <Grade />
    </AbsoluteFill>
  );
};

// 2. Малибу: кабриолет вдоль океана
const S2: React.FC = () => {
  const f = useCurrentFrame();
  const talk = fakeTalk(f, 6, 70, 'smile');
  return (
    <AbsoluteFill>
      <Camera dur={75} zoom={[1, 1.05]}>
        <Svg>
          <MalibuRoad scroll={f * 14} />
          <g transform={`translate(${470 + Math.sin(f / 6) * 3},1330)`}>
            <Convertible wheel={f * 24}>
              <g transform="translate(-60,-60) scale(0.32)">
                <Puppet spec={grant} armR="phone" mouth={talk} eyes={autoBlink(f, 5)} bust />
              </g>
            </Convertible>
          </g>
        </Svg>
      </Camera>
      <Caption text="Buy it. Fire them. I don't care, it's Christmas." from={6} to={75} />
      <Grade vignette={0.3} />
    </AbsoluteFill>
  );
};

// 3. Крупно: Грант смотрит в телефон, а не на дорогу
const S3: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Camera dur={36} zoom={[1.05, 1.12]} origin="50% 35%">
        <AbsoluteFill style={{filter: 'blur(14px)'}}><Svg><MalibuRoad scroll={f * 30 + 900} /></Svg></AbsoluteFill>
        <Svg>
          <g transform="translate(540,1900) scale(1.5)">
            <Puppet spec={grant} armR="phone" mouth="smile" look={0.7} eyes={autoBlink(f, 8)} tilt={6} bust />
          </g>
        </Svg>
      </Camera>
      <Grade vignette={0.35} />
    </AbsoluteFill>
  );
};

// 4. Фары грузовика летят в кадр
const S4: React.FC = () => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 30], [0.35, 2.4], {extrapolateRight: 'clamp', easing: (t) => t * t});
  return (
    <AbsoluteFill style={{background: '#2b2433'}}>
      <Camera dur={30} shake={f > 12 ? 28 : 6} zoom={[1, 1]}>
        <Svg>
          <rect y={1000} width={1080} height={920} fill="#3a3a40" />
          <path d="M540,1000 L-200,1920 M540,1000 L1280,1920" stroke="#5a5a62" strokeWidth={10} />
          <g transform={`translate(540,${1000 + s * 160}) scale(${s})`}><TruckFront glow={0.6 + s * 0.4} /></g>
        </Svg>
      </Camera>
    </AbsoluteFill>
  );
};

// 5. Белая вспышка → чёрный
const S5: React.FC = () => {
  const f = useCurrentFrame();
  const w = interpolate(f, [0, 3, 12], [1, 1, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#000'}}><AbsoluteFill style={{background: '#fff', opacity: w}} /></AbsoluteFill>;
};

// 6. POV: размытый потолок, фокус наводится, моргание
const S6: React.FC = () => {
  const f = useCurrentFrame();
  const lids = interpolate(f, [0, 14, 22, 26, 32, 44, 50, 58], [1, 0.35, 0.35, 1, 1, 0.1, 0.6, 0], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Camera dur={84} zoom={[1.15, 1.05]} blur={[26, 2]} pan={[[30, 20], [0, 0]]}>
        <Svg><Ceiling /></Svg>
      </Camera>
      <Eyelids closed={lids} />
      <Caption text="...Heaven has *terrible* ceilings." from={34} to={84} />
    </AbsoluteFill>
  );
};

// 7. POV: поднимаются чужие руки
const S7: React.FC = () => {
  const f = useCurrentFrame();
  const y = tween(f, 0, 22, 900, 0);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(10px)'}}><Svg><Ceiling /></Svg></AbsoluteFill>
      <Svg>
        <g transform={`translate(${300},${1500 + y}) rotate(-8) scale(1.05)`}><Hand watch /></g>
        <g transform={`translate(${790},${1520 + y * 1.1}) rotate(10) scale(1.05)`}><Hand flip /></g>
      </Svg>
      <Caption text="Those are *not* my hands." from={20} to={60} />
      <Grade />
    </AbsoluteFill>
  );
};

// 8. Гостиная: Рэй садится на диване, в проёме Лили
const S8: React.FC = () => {
  const f = useCurrentFrame();
  const rise = tween(f, 0, 20, 160, 0);
  return (
    <AbsoluteFill>
      <Camera dur={90} zoom={[1, 1.07]} origin="45% 60%">
        <Svg>
          <LivingRoom />
          <g transform={`translate(400,${1520 + rise}) scale(0.62)`}>
            <Puppet spec={ray} eyes={autoBlink(f, 11, 'wide')} brows="raised" mouth="A" look={f > 45 ? 0.9 : 0} bust breathe={f / 80} />
          </g>
          <g transform="translate(420,1560)"><Couch /></g>
          <Can x={140} y={1700} r={80} /><Can x={260} y={1760} /><Can x={700} y={1740} r={-70} /><Can x={640} y={1690} />
          <g transform={`translate(905,1340) scale(0.62)`} opacity={tween(f, 30, 40, 0, 1)}>
            <Puppet spec={lily} brows="sad" mouth="frown" eyes={autoBlink(f, 13)} look={-1} armL="hold" armR="hold" holding={<g transform="translate(0,-330) scale(1.1)"><Drawing /></g>} />
          </g>
        </Svg>
      </Camera>
      <SeriesTag title="BROKE DAD, BILLIONAIRE BRAIN" ep="Episode 1" from={8} to={80} />
      <Grade />
    </AbsoluteFill>
  );
};

// 9. Крупно Лили: «Mom... he's awake.»
const S9: React.FC = () => {
  const f = useCurrentFrame();
  const back = tween(f, 0, 14, 1.08, 1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{filter: 'blur(12px)'}}><Svg><LivingRoom /></Svg></AbsoluteFill>
      <Camera dur={60} zoom={[1.02, 1.08]} origin="50% 35%">
        <Svg>
          <g transform={`translate(540,1920) scale(${1.9 * back})`}>
            <Puppet spec={lily} brows="sad" tears eyes={autoBlink(f, 21)} mouth={fakeTalk(f, 14, 50, 'frown')} look={-0.6} armL="hold" armR="hold" holding={<g transform="translate(0,-330) scale(1.1)"><Drawing /></g>} bust />
          </g>
        </Svg>
      </Camera>
      <Caption text="Mom... he's *awake.*" from={14} to={60} />
      <Grade />
    </AbsoluteFill>
  );
};

export const SHOTS: [React.FC, number][] = [[S1, 60], [S2, 75], [S3, 36], [S4, 30], [S5, 21], [S6, 84], [S7, 60], [S8, 90], [S9, 60]];
export const EP01_PROTO_FRAMES = SHOTS.reduce((a, [, d]) => a + d, 0);

export const Ep01Proto: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <Series>
      {SHOTS.map(([C, d], i) => <Series.Sequence key={i} durationInFrames={d}><C /></Series.Sequence>)}
    </Series>
  </AbsoluteFill>
);
