import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, Easing} from 'remotion';
import data from './data/appeal.json';
import {Rig} from './characters/Rig';
import {Grade, YELLOW, FONT} from './lib/ui';
import {Subs, Flash} from './ep01/overlays';
import {Stars, BGD, Logo} from './Branding';

type Line = {line: string; shot: number; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number; start: number; end: number; from: number; frames: number};
const FPS = 30;
const SHOTS = data.shots as ShotD[];
const LINES = data.lines as Line[];
export const APPEAL_FRAMES = Math.round(data.duration * FPS);

const lin = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const eo = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
const sp = (f: number, d = 12) => spring({frame: f, fps: FPS, config: {damping: d}});
const S = (n: number) => SHOTS.find((s) => s.shot === n)!;
/** кадр внутри шота, когда звучит слово i реплики */
const wordF = (line: string, i: number) => { const l = LINES.find((x) => x.line === line)!; const sh = S(l.shot); return Math.round((l.start + (l.words[i] ?? 0)) * FPS) - sh.from; };
const T_CRASH = wordF('02_ray', 8), T_LIFE = wordF('02_ray', 12), T_FEW = wordF('05_ray', 8), T_PUSH = wordF('05_ray', 10);
const stroke = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
/** голова рига (u,v) → экран */
const FY = 110;
const ray = (cx: number, faceY: number, h: number) => ({x: cx, y: faceY + (h * (490 - FY)) / 520, h});

/* ---------- сцена ---------- */
const Stage: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BGD, overflow: 'hidden'}}>
      <Stars w={1080} h={1920} n={140} />
      {/* лучи прожекторов */}
      <svg width={1080} height={1920} style={{position: 'absolute'}}>
        <defs>
          <linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="0.22" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <radialGradient id="floor" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#ffd23f" stopOpacity="0.35" /><stop offset="1" stopColor="#ffd23f" stopOpacity="0" /></radialGradient>
        </defs>
        {[-1, 1].map((s) => <path key={s} d={`M${540 + s * 470} -40 L${540 + s * 140} 1920 L${540 + s * 470 - s * 360} 1920 Z`} fill="url(#beam)" opacity={0.7 + 0.3 * Math.sin(f / 23 + s)} />)}
        <path d="M540 -40 L330 1920 L750 1920 Z" fill="url(#beam)" opacity={0.6} />
        <ellipse cx={540} cy={1870} rx={620} ry={140} fill="url(#floor)" />
        <rect x={0} y={1820} width={1080} height={100} fill="#120c2c" />
        {/* лампочки рампы */}
        {Array.from({length: 13}).map((_, i) => <circle key={i} cx={40 + i * 83} cy={1835} r={11} fill={(i + Math.floor(f / 8)) % 2 ? YELLOW : '#fff6c8'} opacity={0.9} />)}
      </svg>
      {/* неоновая вывеска */}
      <div style={{position: 'absolute', top: 70, left: 0, right: 0, display: 'flex', justifyContent: 'center', filter: `drop-shadow(0 0 ${22 + 8 * Math.sin(f / 9)}px rgba(255,210,63,.55))`}}>
        <Logo size={150} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- вставки ---------- */
const Pop: React.FC<{at: number; children: React.ReactNode; style?: React.CSSProperties; rot?: number}> = ({at, children, style, rot = 0}) => {
  const f = useCurrentFrame(); const s = sp(f - at, 10);
  if (f < at) return null;
  return <div style={{position: 'absolute', transform: `rotate(${rot}deg) scale(${s})`, fontFamily: FONT, fontWeight: 800, ...style}}>{children}</div>;
};

/** окно-флешбек: мини-кадры сериала */
const Flashback: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const t1 = T_CRASH - 4, t2 = T_LIFE - 2;
  const s = sp(f, 13); const out = lin(f, d - 8, d, 1, 0);
  const tag = (txt: string, c: string) => <div style={{position: 'absolute', bottom: 24, left: 0, right: 0, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 54, color: c, ...stroke(10)}}>{txt}</div>;
  return (
    <div style={{position: 'absolute', left: 50, top: 450, width: 520, height: 760, transform: `scale(${s * out}) rotate(-3deg)`, transformOrigin: '30% 50%',
      border: '10px solid #fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 20px 0 rgba(0,0,0,.45)', background: '#000'}}>
      {f < t1 ? (
        <AbsoluteFill style={{background: 'linear-gradient(#ffe7a8, #d79b3c)'}}>
          <div style={{position: 'absolute', inset: 0, fontSize: 90, opacity: 0.35}}>💵💰💵</div>
          <Rig name="grant" {...ray(260, 300, 900)} face="smile" seed={3} />
          {tag('BILLIONAIRE', YELLOW)}
        </AbsoluteFill>
      ) : f < t2 ? (
        <AbsoluteFill style={{background: '#111', transform: `translate(${Math.sin(f * 2.1) * 8}px, ${Math.cos(f * 1.7) * 8}px)`}}>
          <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 45%, #ff9a2a 0%, #d2291b 35%, #1a0505 75%)', opacity: 0.6 + 0.4 * Math.sin(f / 2)}} />
          <div style={{position: 'absolute', top: 200, width: '100%', textAlign: 'center', fontSize: 220}}>💥</div>
          <div style={{position: 'absolute', top: 470, width: '100%', textAlign: 'center', fontSize: 110}}>🚗</div>
          {tag('FATAL CRASH', '#ff5a4a')}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{background: 'linear-gradient(#5d6b7a, #2b3440)'}}>
          <Rig name="ray" {...ray(260, 300, 900)} emotion="worried" eyes="wide" face="shock" seed={9} />
          {tag('NEW BODY. NEW LIFE.', '#fff')}
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', top: 14, left: 18, fontFamily: FONT, fontWeight: 800, fontSize: 34, color: '#fff', ...stroke(6)}}>
        <span style={{color: '#ff3b3b'}}>●</span> OTHER LIFE
      </div>
    </div>
  );
};

/** столбики: просмотры vs лайки (без цифр) */
const Bars: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const vh = eo(f, 4, 34, 0, 620), lh = eo(f, 30, 50, 0, 46);
  const out = lin(f, T_PUSH - 8, T_PUSH, 1, 0);
  const bar = (x: number, h: number, c: string, icon: string, label: string) => (
    <div style={{position: 'absolute', left: x, bottom: 1920 - 1240, width: 190, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{fontSize: 80}}>{icon}</div>
      <div style={{width: 170, height: h, background: c, border: '8px solid #000', borderRadius: 18, marginTop: 10}} />
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 12, ...stroke(9)}}>{label}</div>
    </div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      {bar(40, vh, '#4fd1ff', '👀', 'VIEWS')}
      {bar(250, lh, '#ff4d6d', '👍', 'LIKES')}
      {f > T_FEW ? <Pop at={T_FEW} rot={-10} style={{left: 250, top: 880, fontSize: 64, color: '#ff4d6d', ...stroke(10)}}>so few 😢</Pop> : null}
    </div>
  );
};

/** большая кнопка лайка + стрелка к лайку справа */
const LikePush: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  const s = sp(f - at, 8) * (1 + 0.07 * Math.max(0, Math.sin((f - at) / 3)));
  const bob = Math.sin((f - at) / 4) * 18;
  return (
    <>
      <div style={{position: 'absolute', left: 70, top: 620, transform: `scale(${s}) rotate(-6deg)`, fontFamily: FONT, fontWeight: 800, fontSize: 92, lineHeight: 1.05, color: YELLOW, ...stroke(16), textAlign: 'center'}}>
        LET'S<br />PUSH IT!
      </div>
      <div style={{position: 'absolute', right: 40, top: 1000 + bob, transform: `scale(${s})`, display: 'flex', alignItems: 'center', gap: 6}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 48, color: '#fff', ...stroke(9), textAlign: 'right'}}>TAP<br />LIKE</div>
        <div style={{fontSize: 120, filter: 'drop-shadow(0 6px 0 rgba(0,0,0,.5))'}}>👉</div>
      </div>
    </>
  );
};

const Hearts: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(); if (f < at) return null;
  return <>{Array.from({length: 14}).map((_, i) => {
    const t = (f - at - i * 4); if (t < 0) return null;
    const x = 80 + ((i * 397) % 920), y = 1800 - t * (9 + (i % 4) * 2);
    return <div key={i} style={{position: 'absolute', left: x + Math.sin(t / 8 + i) * 30, top: y, fontSize: 70 + (i % 3) * 20, opacity: lin(t, 60, 90, 1, 0)}}>{['❤️', '👍', '💛'][i % 3]}</div>;
  })}</>;
};

/* ---------- Рэй на сцене ---------- */
const RayOnStage: React.FC = () => {
  const f = useCurrentFrame();
  const g = (n: number) => f - S(n).from; // кадр внутри шота
  const cur = SHOTS.find((s) => f >= s.from && f < s.from + s.frames)?.shot ?? 6;
  const ln = LINES.find((l) => f >= l.start * FPS - 2 && f <= l.end * FPS + 2);
  const talk = ln && !ln.missing ? {from: Math.round(ln.start * FPS), visemes: ln.visemes} : null;
  // позиция: в шоте 2 отъезжает вправо, освобождая место флешбеку
  const s2 = S(2);
  const shift = eo(f, s2.from, s2.from + 12, 0, 1) * (1 - eo(f, s2.from + s2.frames - 8, s2.from + s2.frames + 6, 0, 1));
  const s5 = S(5);
  const shift5 = eo(f, s5.from, s5.from + 10, 0, 1) * (1 - eo(f, s5.from + T_PUSH - 8, s5.from + T_PUSH + 4, 0, 1));
  const cx = 540 + shift * 230 + shift5 * 210;
  // руки
  type A = number | [number, number] | [number, number, boolean];
  let la: A = 4, ra: A = -4, face: 'rest' | 'smile' | 'frown' = 'smile';
  let emotion: 'neutral' | 'raised' | 'worried' | 'sad' = 'neutral';
  if (cur === 1) { const k = eo(g(1), 2, 12, 0, 1); ra = [-162 * k + Math.sin(g(1) / 3) * 12 * k, 1, k > 0.5]; emotion = 'raised'; }
  if (cur === 2) { la = [80 * shift + Math.sin(f / 9) * 4, 1]; }
  if (cur === 3) { const k = sp(g(3), 9); la = [158 * k + Math.sin(f / 3) * 6, 1, k > 0.5]; ra = [-158 * k - Math.sin(f / 3) * 6, 1, k > 0.5]; emotion = 'raised'; }
  if (cur === 4) { emotion = 'raised'; ra = [-25, 1]; la = [25, 1]; }
  if (cur === 5) {
    const t = g(5), push = T_PUSH;
    emotion = t < push ? 'worried' : 'raised'; face = t < push ? 'frown' : 'smile';
    if (t >= push) { const k = sp(t - push, 7); ra = [-168 * k + Math.sin(t / 2) * 8 * k, 1, k > 0.5]; }
  }
  if (cur === 6) { const t = g(6); const k = eo(t, 2, 14, 0, 1); ra = [-162 * k + Math.sin(t / 3) * 12 * k, 1, k > 0.5]; la = [10 * k, 1]; }
  const tilt = cur === 4 ? 6 : Math.sin(f / 30) * 2;
  return <Rig name="ray" {...ray(cx, 860, 1500)} talk={talk} face={face} emotion={emotion} la={la} ra={ra} tilt={tilt} seed={7} />;
};

/** камера: лёгкий наезд в каждом шоте, «панч» на шоте 3 */
const Cam: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const sh = SHOTS.find((s) => f >= s.from && f < s.from + s.frames) ?? SHOTS[SHOTS.length - 1];
  const t = f - sh.from;
  let z = 1 + 0.04 * (t / sh.frames);
  if (sh.shot === 3) z = 1.12 - 0.08 * eo(t, 0, 10, 0, 1) + 0.03 * (t / sh.frames);
  if (sh.shot === 4) z = 1.08 + 0.05 * (t / sh.frames);
  return <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 45%'}}>{children}</AbsoluteFill>;
};

/* ---------- субтитры (без озвучки — равномерно) ---------- */
const AllSubs: React.FC = () => (
  <>{LINES.map((l) => {
    const from = Math.round(l.start * FPS), to = Math.round(l.end * FPS);
    const n = l.text.replace(/—/g, ' ').split(/\s+/).filter(Boolean).length;
    const words = l.words.length ? l.words : Array.from({length: n}, (_, i) => (i * (to - from - 10)) / n / FPS);
    return <Sequence key={l.line} from={from} durationInFrames={to - from + 6}><Subs text={l.text} from={0} to={to - from} words={words} y={1480} /></Sequence>;
  })}</>
);

type Cue = [number, string, number?];
const SFX: Record<number, Cue[]> = {
  1: [[0, 'whoosh', 0.4], [8, 'pop', 0.5]],
  2: [[0, 'whoosh', 0.5], [T_CRASH - 4, 'crash', 0.35], [T_LIFE - 2, 'whoosh', 0.4]],
  3: [[0, 'hit', 0.8], [4, 'jackpot', 0.3]],
  4: [[6, 'pop', 0.5]],
  5: [[4, 'tick', 0.4], [T_FEW, 'pop', 0.4], [T_PUSH, 'hit', 0.6]],
  6: [[4, 'pop', 0.5], [10, 'jackpot', 0.35]],
};

export const Appeal: React.FC = () => {
  const s = (n: number) => S(n);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cam>
        <Stage />
        <RayOnStage />
      </Cam>
      {/* 1 */}
      <Sequence from={s(1).from} durationInFrames={s(1).frames}>
        <Pop at={6} rot={-8} style={{left: 80, top: 520, fontSize: 120, color: '#fff', ...stroke(18)}}>HEY! 👋</Pop>
      </Sequence>
      {/* 2 */}
      <Sequence from={s(2).from} durationInFrames={s(2).frames}><Flashback d={s(2).frames} /></Sequence>
      {/* 3 */}
      <Sequence from={s(3).from} durationInFrames={s(3).frames}>
        <Flash at={0} len={6} color={YELLOW} />
        <Pop at={2} rot={-7} style={{left: 0, right: 0, top: 480, textAlign: 'center'}}>
          <div style={{display: 'inline-block', background: '#e23b3b', border: '10px solid #000', borderRadius: 26, padding: '10px 40px', fontSize: 104, color: '#fff', ...stroke(0), boxShadow: '0 14px 0 rgba(0,0,0,.5)'}}>EPISODE 3</div>
          <div style={{fontSize: 130, color: YELLOW, marginTop: 6, ...stroke(18)}}>TODAY 🔥</div>
        </Pop>
      </Sequence>
      {/* 4 */}
      <Sequence from={s(4).from} durationInFrames={s(4).frames}>
        <Pop at={6} rot={5} style={{left: 0, right: 0, top: 500, textAlign: "center", fontSize: 90, lineHeight: 1.05, color: '#fff', ...stroke(16)}}>
          DO YOU <span style={{color: YELLOW}}>LIKE</span> IT? 🤔
        </Pop>
        <Pop at={20} style={{left: 110, top: 1180, fontSize: 70, background: '#fff', border: '8px solid #000', borderRadius: 50, padding: '6px 34px', color: '#111'}}>👍 YES</Pop>
        <Pop at={26} style={{right: 110, top: 1180, fontSize: 70, background: '#fff', border: '8px solid #000', borderRadius: 50, padding: '6px 34px', color: '#111'}}>👎 NO</Pop>
      </Sequence>
      {/* 5 */}
      <Sequence from={s(5).from} durationInFrames={s(5).frames}>
        <Bars d={s(5).frames} />
        <LikePush at={T_PUSH} />
      </Sequence>
      {/* 6 */}
      <Sequence from={s(6).from} durationInFrames={s(6).frames}>
        <Hearts at={4} />
        <Pop at={4} rot={-5} style={{left: 0, right: 0, top: 470, textAlign: 'center', fontSize: 130, color: YELLOW, ...stroke(18)}}>THANK YOU! ❤️</Pop>
        <Pop at={24} style={{left: 0, right: 0, top: 650, textAlign: 'center', fontSize: 54, color: '#fff', ...stroke(10)}}>👍 LIKE · 🔔 SUBSCRIBE · 💬 COMMENT</Pop>
      </Sequence>
      <AllSubs />
      <Grade vignette={0.35} />
      {SHOTS.map((sh) => (SFX[sh.shot] ?? []).map(([t, name, vol = 0.7], i) => (
        <Sequence key={`${sh.shot}-${i}`} from={sh.from + t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
      )))}
      {LINES.filter((l) => !l.missing).map((l) => (
        <Sequence key={l.line} from={Math.round(l.start * FPS)}><Audio src={staticFile(`appeal/lines/${l.line}.wav`)} /></Sequence>
      ))}
      <Audio src={staticFile('music/theme.wav')} volume={(f) => 0.1 * interpolate(f, [0, 20, APPEAL_FRAMES - 30, APPEAL_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </AbsoluteFill>
  );
};

/* ---------- обложки обращения ---------- */
const ThumbText: React.FC<{s: number}> = ({s}) => (
  <div style={{fontFamily: FONT, fontWeight: 800, textAlign: 'center', lineHeight: 0.95}}>
    <div style={{fontSize: 150 * s, color: '#fff', ...stroke(22 * s), transform: 'rotate(-4deg)'}}>I NEED</div>
    <div style={{fontSize: 210 * s, color: YELLOW, ...stroke(26 * s), transform: 'rotate(-4deg)', textShadow: `0 ${12 * s}px 0 rgba(0,0,0,.5)`}}>YOU 🙏</div>
  </div>
);
const LikeBadge: React.FC<{s: number}> = ({s}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 16 * s, fontFamily: FONT, fontWeight: 800, fontSize: 70 * s, color: '#111', background: '#fff', border: `${9 * s}px solid #000`, borderRadius: 70 * s, padding: `${10 * s}px ${40 * s}px`, boxShadow: `0 ${12 * s}px 0 rgba(0,0,0,.5)`}}>
    <span style={{fontSize: 96 * s}}>👍</span>LIKES: <span style={{color: '#e23b3b'}}>LOW</span> 😢
  </div>
);
export const ThumbAppealV: React.FC = () => (
  <AbsoluteFill>
    <Stage />
    <Rig name="ray" {...ray(540, 980, 1700)} face="smile" emotion="raised" ra={[-162, 1, true]} la={[30, 1]} seed={7} idle={0} />
    <div style={{position: 'absolute', top: 380, left: 0, right: 0}}><ThumbText s={1} /></div>
    <div style={{position: 'absolute', top: 1380, left: 0, right: 0, textAlign: 'center'}}><LikeBadge s={1} /></div>
    <div style={{position: 'absolute', top: 1560, left: 0, right: 0, textAlign: 'center'}}>
      <span style={{display: 'inline-block', background: '#e23b3b', border: '9px solid #000', borderRadius: 24, padding: '10px 34px', fontFamily: FONT, fontWeight: 800, fontSize: 62, whiteSpace: 'nowrap', color: '#fff', transform: 'rotate(2deg)'}}>OTHER LIFE · EP 3 TODAY 🔥</span>
    </div>
    <Grade vignette={0.3} />
  </AbsoluteFill>
);
export const ThumbAppealH: React.FC = () => (
  <AbsoluteFill style={{background: BGD, overflow: 'hidden'}}>
    <Stars w={1280} h={720} n={90} />
    <Rig name="ray" {...ray(960, 260, 820)} face="smile" emotion="raised" ra={[-162, 1, true]} la={[20, 1]} seed={7} idle={0} />
    <div style={{position: 'absolute', left: 40, top: 40, width: 700}}>
      <div style={{transform: 'scale(0.62)', transformOrigin: '0 0'}}><Logo size={120} /></div>
      <div style={{marginTop: -20}}><ThumbText s={0.68} /></div>
      <div style={{marginTop: 26, textAlign: 'center'}}><LikeBadge s={0.62} /></div>
    </div>
    <Grade vignette={0.3} />
  </AbsoluteFill>
);
