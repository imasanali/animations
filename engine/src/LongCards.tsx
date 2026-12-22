import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {TitleCard} from './ep01/overlays';
import {FONT, YELLOW} from './lib/ui';

const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});

/** Титр главы в лонге: тот же титр сериала, без плашки «Missed…» */
export const LongCard: React.FC<{label: string; sub?: string}> = ({label, sub}) => {
  const {durationInFrames: d} = useVideoConfig(); const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <TitleCard d={d} label={label}>
        {sub ? <div style={{marginTop: 34, fontSize: 52, color: '#fff', opacity: interpolate(f, [16, 26], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>{sub}</div> : null}
      </TitleCard>
      <Audio src={staticFile('sfx/whoosh.wav')} volume={0.6} />
      <Sequence from={10}><Audio src={staticFile('sfx/hit.wav')} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};

/** Прозрачная надпись поверх врезки в первые 2 секунды */
export const LongHookText: React.FC = () => (
  <AbsoluteFill style={{fontFamily: FONT, fontWeight: 800, textAlign: 'center', alignItems: 'center'}}>
    <div style={{position: 'absolute', top: 300, left: 40, right: 40, fontSize: 132, lineHeight: 0.98, color: '#fff', ...st(24), textShadow: '0 12px 0 rgba(0,0,0,.55)'}}>
      HE DIED A<br /><span style={{color: YELLOW}}>BILLIONAIRE…</span>
    </div>
    <div style={{position: 'absolute', top: 1360, left: 40, right: 40, fontSize: 124, lineHeight: 0.98, color: '#fff', ...st(22), textShadow: '0 12px 0 rgba(0,0,0,.55)'}}>
      …AND WOKE UP<br /><span style={{color: '#ff4b3e'}}>BROKE</span>
    </div>
  </AbsoluteFill>
);

/** Концовка лонга */
export const LongOutro: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = (k: number) => spring({frame: f - k, fps, config: {damping: 11}});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2b2160 0%, #0b0a1e 75%)', alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontWeight: 800}}>
      <div style={{transform: `scale(${s(0)})`, fontSize: 92, color: '#fff', lineHeight: 1.08, width: 940}}>Who's the <span style={{color: YELLOW}}>bearded man</span> on the tape? 👇</div>
      <div style={{transform: `scale(${s(14)})`, fontSize: 50, color: '#bbb', marginTop: 36}}>Tell us in the comments</div>
      <div style={{transform: `scale(${s(28)})`, marginTop: 80, fontSize: 64, color: '#111', background: YELLOW, padding: '14px 40px', borderRadius: 18, border: '6px solid #000'}}>EPISODE 6 — COMING SOON ▶</div>
      <div style={{transform: `scale(${s(40)})`, marginTop: 100, fontSize: 150, lineHeight: 0.95, color: YELLOW, ...st(18)}}>OTHER LIFE</div>
      <div style={{transform: `scale(${s(48)})`, marginTop: 20, fontSize: 46, color: '#ddd', letterSpacing: 2}}>SUBSCRIBE · NEW EPISODES ON SHORTS 🔔</div>
      <Audio src={staticFile('sfx/hit.wav')} volume={0.8} />
      <Sequence from={22}><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
    </AbsoluteFill>
  );
};
