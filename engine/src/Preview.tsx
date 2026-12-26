import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, YELLOW} from './lib/ui';
import {HOST_SVG} from './preview_host';
import AMP from './preview_amp.json';

const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const amp = (f: number) => (AMP as number[])[Math.floor((f / 30) * 30)] ?? 0;

/** Клип из серии: удар-зум на склейке, тряска, медленный наезд */
const Clip: React.FC<{src: string; start?: number; zoom?: number; shake?: number}> = ({src, start = 0, zoom = 0.08, shake = 6}) => {
  const f = useCurrentFrame();
  const punch = interpolate(f, [0, 6], [0.28, 0], {...cl, easing: (t) => 1 - Math.pow(1 - t, 3)});
  const s = 1.06 + punch + zoom * (f / 30);
  const k = shake * Math.max(0, 1 - f / 12) + 1.5;
  return (
    <AbsoluteFill style={{transform: `translate(${Math.sin(f * 2.3) * k}px, ${Math.cos(f * 1.7) * k}px) scale(${s}) rotate(${Math.sin(f * 1.3) * punch * 6}deg)`}}>
      <OffthreadVideo src={staticFile(`preview/${src}.mp4`)} startFrom={start} muted style={{width: 1080, height: 1920}} />
    </AbsoluteFill>
  );
};
/** Тёмная полоса под надписью (закрывает субтитры из серий) */
const Band: React.FC = () => <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 58%, rgba(0,0,0,.85) 68%, rgba(0,0,0,.85) 90%, rgba(0,0,0,0) 100%)'}} />;

/** Большая надпись: влетает с ударом */
const Slam: React.FC<{children: React.ReactNode; top?: number; size?: number; at?: number}> = ({children, top = 1380, size = 124, at = 0}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f + (at === 0 ? 5 : 0), fps, config: {damping: 9, stiffness: 260}}) * (1 + 0.06 * amp(f + at));
  return (
    <div style={{position: 'absolute', left: 30, right: 30, top, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 0.98, color: '#fff', ...st(size / 5.5), textShadow: `0 ${size / 10}px 0 rgba(0,0,0,.55)`, transform: `scale(${1.8 - 0.8 * s}) rotate(${-3 + 3 * s}deg)`, opacity: Math.min(1, s * 2)}}>{children}</div>
  );
};

const Flash: React.FC<{at: number; len?: number}> = ({at, len = 6}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 1, at + len], [0, 1, 0], cl);
  return <AbsoluteFill style={{background: '#fff', opacity: o, pointerEvents: 'none'}} />;
};

/** Ведущий: svg из Gemini, рот открывается по громкости голоса */
const Host: React.FC<{x: number; y: number; s: number; from: number; off?: number}> = ({x, y, s, from, off = 0}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const a = amp(f + off);
  const open = a > 0.12 ? Math.min(14, 4 + a * 12) : 0;
  const mouth = open
    ? `<path d="M 182 177 Q 202 ${178 + open * 1.4} 222 173 Q 203 ${176 - 2} 182 177 Z" fill="#5a1f1a" stroke="#8d5524" stroke-width="3" stroke-linejoin="round"/>`
    : '<path d="M 182 178 Q 204 185 222 173" fill="none" stroke="#8d5524" stroke-width="3.5" stroke-linecap="round" />';
  const inS = spring({frame: f - from, fps, config: {damping: 12, stiffness: 140}});
  const bob = Math.sin(f / 4) * 10 - a * 22;
  return (
    <div style={{position: 'absolute', left: x + (1 - inS) * 700, top: y + bob, width: 400 * s, height: 760 * s, transform: `rotate(${Math.sin(f / 7) * 2.5 + a * 3}deg) scale(${1 + a * 0.04})`, transformOrigin: '50% 100%'}}
      dangerouslySetInnerHTML={{__html: HOST_SVG.replace('__MOUTH__', mouth).replace('width="400" height="760"', `width="${400 * s}" height="${760 * s}"`)}} />
  );
};

const PUNCH = [230, 245, 295, 338];
const THUMBS = ['ep01', 'ep02', 'ep03a', 'ep04a', 'ep05a', 'ep05b'];
const PlaylistCard: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <div style={{position: 'absolute', left: 10, top: 600, width: 560, height: 640, transform: 'scale(1.12)', transformOrigin: '0 0'}}>
      {THUMBS.map((t, i) => {
        const s = spring({frame: f - from - i * 4, fps, config: {damping: 11}});
        const ph = ((i + Math.floor(Math.max(0, f - from - 30) / 12)) % 6) - 2.5; const rot = ph * 7; const dx = ph * 60;
        return <Img key={t} src={staticFile(`preview/${t}-thumb-v.png`)} style={{position: 'absolute', left: 170 + dx, top: 40 + Math.abs(i - 2.5) * 14, width: 220, height: 391, borderRadius: 18, border: '6px solid #000', transform: `rotate(${rot * s}deg) scale(${s})`, boxShadow: '0 10px 0 rgba(0,0,0,.45)'}} />;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center', transform: `scale(${spring({frame: f - from - 20, fps, config: {damping: 9}})})`}}>
        <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 60, color: '#111', background: YELLOW, padding: '10px 30px', borderRadius: 18, border: '6px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)', whiteSpace: 'nowrap'}}>▶ PLAYLIST</span>
      </div>
    </div>
  );
};

const Like: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s = spring({frame: f - from, fps, config: {damping: 8, stiffness: 220}});
  if (f < from) return null;
  return (
    <>
      {Array.from({length: 14}).map((_, i) => {
        const t = f - from - i * 1.5; if (t < 0) return null;
        const x = 80 + ((i * 397) % 900); const y = 1900 - t * (16 + (i % 4) * 4);
        return <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 70 + (i % 3) * 20, opacity: interpolate(t, [0, 30], [1, 0], cl)}}>👍</div>;
      })}
      <div style={{position: 'absolute', left: 90, top: 1180, fontSize: 200, transform: `scale(${s}) rotate(${Math.sin(f / 3) * 10}deg)`}}>👍</div>
    </>
  );
};

const Stars: React.FC = () => {
  const f = useCurrentFrame();
  const r = (i: number) => { const x = Math.sin(i * 91.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2b2160 0%, #0b0a1e 75%)'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {Array.from({length: 90}).map((_, i) => <circle key={i} cx={r(i) * 1080} cy={r(i + 77) * 1920} r={1.5 + r(i + 5) * 3.5} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 7 + i))} />)}
      </svg>
    </AbsoluteFill>
  );
};

// тайминги по словам голоса (сек → кадры)
const T = {died: 0, respawn: 48, drunk: 93, family: 153, drawing: 183, host: 210, swipe: 276, like: 345, end: 380};
const CUTS: [string, number, number, number][] = [
  ['c_crash', 0, 14, 0], ['c_shock', 14, 30, 0], ['c_crash', 30, 48, 20],
  ['c_hands', 48, 70, 0], ['c_drunk', 70, 93, 0],
  ['c_drunk', 93, 123, 30], ['c_fired', 123, 153, 6],
  ['c_family', 153, 170, 0], ['c_lily', 170, 183, 4], ['c_drawing', 183, 210, 0],
];
/** Надписи по словам в части с ведущим */
const WORDS: [number, React.ReactNode][] = [
  [220, 'HIT THE'], [230, <span style={{color: YELLOW}}>OTHER LIFE</span>], [245, 'PLAYLIST ▶'], [256, 'ON MY CHANNEL'],
  [278, 'BEFORE YOU'], [295, <span style={{color: '#ff4b3e'}}>SWIPE ✋</span>], [320, 'AND I KNOW'], [338, <span style={{color: YELLOW}}>YOU'LL LIKE IT</span>],
];
const Words: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  let i = -1; WORDS.forEach(([t], k) => { if (f >= t) i = k; });
  if (i < 0) return null;
  const [t, w] = WORDS[i];
  const s = spring({frame: f - t, fps, config: {damping: 8, stiffness: 300}});
  return (
    <div style={{position: 'absolute', left: 20, right: 20, top: 1560, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 112, color: '#fff', ...st(20), textShadow: '0 10px 0 rgba(0,0,0,.5)', transform: `scale(${(1.7 - 0.7 * s) * (1 + 0.05 * amp(f))}) rotate(${(i % 2 ? 3 : -3) * (1 - s)}deg)`, whiteSpace: 'nowrap'}}>{w}</div>
  );
};
const Rays: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{opacity: 0.22, mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: -900, top: -500, width: 2880, height: 2880, transform: `rotate(${f * 0.8}deg)`, background: 'repeating-conic-gradient(from 0deg at 50% 50%, #ffd23f 0deg 8deg, transparent 8deg 22deg)'}} />
    </AbsoluteFill>
  );
};

export const PreviewOtherLife: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {CUTS.map(([src, from, to, start]) => (
        <Sequence key={from} from={from} durationInFrames={to - from}><Clip src={src} start={start} shake={from === 0 ? 24 : 10} /></Sequence>
      ))}
      <Sequence durationInFrames={T.host}><Band /></Sequence>
      <Sequence durationInFrames={T.respawn}><Slam>HE DIED A<br /><span style={{color: YELLOW}}>BILLIONAIRE…</span></Slam></Sequence>
      <Sequence from={T.respawn} durationInFrames={T.drunk - T.respawn}><Slam at={T.respawn}>…AND <span style={{color: YELLOW}}>RESPAWNED</span></Slam></Sequence>
      <Sequence from={T.drunk} durationInFrames={T.family - T.drunk}><Slam at={T.drunk}>AS A BROKE<br /><span style={{color: '#ff4b3e'}}>DRUNK DAD</span></Slam></Sequence>
      <Sequence from={T.family} durationInFrames={T.host - T.family}><Slam size={112} at={T.family}>HIS FAMILY<br /><span style={{color: '#ff4b3e'}}>HATES HIM</span></Slam></Sequence>
      {CUTS.slice(1).map(([, from]) => <Flash key={from} at={from} len={from === T.respawn || from === T.host ? 8 : 3} />)}
      <Flash at={T.host} len={8} />

      <Sequence from={T.host}>
        <AbsoluteFill style={{transform: `scale(${1 + PUNCH.reduce((acc, p) => acc + interpolate(f, [p, p + 3, p + 14], [0, 0.07, 0], cl), 0)})`}}>
          <Stars /><Rays />
          <div style={{position: 'absolute', left: 30, right: 30, top: 300, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 150, lineHeight: 0.95, color: YELLOW, ...st(20), textShadow: '0 12px 0 rgba(0,0,0,.5)', transform: `scale(${spring({frame: f - T.host, fps: 30, config: {damping: 10}}) * (1 + 0.04 * Math.sin(f / 4))})`}}>OTHER<br />LIFE</div>
          <PlaylistCard from={6} />
          <Host x={440} y={600} s={1.75} from={0} off={T.host} />
          <Like from={T.like - T.host} />
        </AbsoluteFill>
      </Sequence>
      <Words />

      <Audio src={staticFile('preview/hale_preview.wav')} />
      <Audio src={staticFile('music/theme.wav')} volume={0.12} />
      <Audio src={staticFile('sfx/honk.wav')} volume={0.7} />
      <Sequence from={T.respawn - 4}><Audio src={staticFile('sfx/crash.wav')} volume={0.6} /></Sequence>
      <Sequence from={T.drunk}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.family}><Audio src={staticFile('sfx/hit.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.drawing}><Audio src={staticFile('sfx/paper.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.host}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.6} /></Sequence>
      <Sequence from={T.swipe}><Audio src={staticFile('sfx/pop.wav')} volume={0.5} /></Sequence>
      <Sequence from={T.like}><Audio src={staticFile('sfx/jackpot.wav')} volume={0.4} /></Sequence>
    </AbsoluteFill>
  );
};

/* ---------- Обложки превью ---------- */
import {Rig} from './characters/Rig';
import './ep04/rigfix';
const atR = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - 110)) / 520, h});
const TTag: React.FC<{text: string; bg: string; color?: string; size: number; rot?: number; style?: React.CSSProperties}> = ({text, bg, color = '#111', size, rot = 0, style}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: `${size * 0.08}px ${size * 0.35}px`, border: `${size * 0.09}px solid #000`, borderRadius: size * 0.22, transform: `rotate(${rot}deg)`, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,.45)`, whiteSpace: 'nowrap', ...style}}>{text}</div>
);
const StaticHost: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <div style={{position: 'absolute', left: x, top: y}} dangerouslySetInnerHTML={{__html: HOST_SVG.replace('__MOUTH__', '<path d="M 182 177 Q 202 196 222 173 Q 203 174 182 177 Z" fill="#5a1f1a" stroke="#8d5524" stroke-width="3" stroke-linejoin="round"/>').replace('width="400" height="760"', `width="${400 * s}" height="${760 * s}"`)}} />
);
const Split: React.FC<{w: number; h: number}> = ({w, h}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: 0, top: 0, width: w / 2, height: h, background: 'linear-gradient(160deg, #ffd23f 0%, #f59e0b 100%)'}} />
    <div style={{position: 'absolute', left: w / 2, top: 0, width: w / 2, height: h, background: 'linear-gradient(160deg, #3b3f4a 0%, #14161c 100%)'}} />
    <div style={{position: 'absolute', left: w / 2 - 8, top: 0, width: 16, height: h, background: '#000', transform: 'skewX(-6deg)'}} />
  </AbsoluteFill>
);
export const ThumbPreviewV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Split w={1080} h={1920} />
    <Rig {...atR('grant', 280, 1080, 2500)} emotion="happy" eyes="wide" face="smile" seed={2} idle={0} tilt={-5} />
    <Rig {...atR('ray', 800, 1080, 2500)} emotion="sad" eyes="half" face="frown" seed={3} idle={0} tilt={5} />
    <TTag text="BILLIONAIRE" bg="#fff" size={60} rot={-5} style={{left: 70, top: 1530}} />
    <TTag text="BROKE DAD" bg="#ff4b3e" color="#fff" size={60} rot={5} style={{left: 620, top: 1530}} />
    <div style={{position: 'absolute', left: 30, right: 30, top: 200, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 150, lineHeight: 0.98, color: '#fff', ...st(24), textShadow: '0 12px 0 rgba(0,0,0,.55)'}}>HE DIED<br />RICH…<br /><span style={{color: '#ff4b3e'}}>WOKE UP<br />BROKE</span></div>
    <TTag text="▶ OTHER LIFE" bg={YELLOW} size={70} rot={-3} style={{left: 290, top: 1660}} />
  </AbsoluteFill>
);
export const ThumbPreviewH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Split w={1280} h={720} />
    <Rig {...atR('grant', 250, 330, 900)} emotion="happy" eyes="wide" face="smile" seed={2} idle={0} tilt={-5} />
    <Rig {...atR('ray', 1030, 330, 900)} emotion="sad" eyes="half" face="frown" seed={3} idle={0} tilt={5} />
    <div style={{position: 'absolute', left: 380, right: 380, top: 120, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 96, lineHeight: 0.98, color: '#fff', ...st(17), textShadow: '0 9px 0 rgba(0,0,0,.55)'}}>HE DIED<br />RICH…<br /><span style={{color: '#ff4b3e'}}>WOKE UP BROKE</span></div>
    <TTag text="▶ OTHER LIFE" bg={YELLOW} size={52} rot={-3} style={{left: 480, top: 560}} />
  </AbsoluteFill>
);
