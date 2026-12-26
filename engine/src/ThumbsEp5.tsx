import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import './ep04/rigfix';
import './ep05/rig5';
import {Rig} from './characters/Rig';
import {FONT, YELLOW} from './lib/ui';
import {S, Warehouse, VestOn} from './ep02/sets';
import {svgStr} from './ep02/props2';
import {Kitchen} from './ep01/sets';
import {Mixer, Suitcase, TicketRedeemed} from './ep05/props5';

const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
const Tag: React.FC<{text: string; bg: string; color?: string; size: number; rot?: number; style?: React.CSSProperties}> = ({text, bg, color = '#111', size, rot = 0, style}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: `${size * 0.08}px ${size * 0.35}px`, border: `${size * 0.09}px solid #000`, borderRadius: size * 0.22, transform: `rotate(${rot}deg)`, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,.45)`, whiteSpace: 'nowrap', ...style}}>{text}</div>
);
const Fit: React.FC<{s: number; x?: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({s, x = 0, y, children, style}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translate(${x}px, ${y}px) scale(${s})`, transformOrigin: '0 0', ...style}}>{children}</div>
);
const Head: React.FC<{size: number; top: number; left?: number; right?: number; children: React.ReactNode}> = ({size, top, left = 40, right = 40, children}) => (
  <div style={{position: 'absolute', left, right, top, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 0.98, color: '#fff', ...st(size / 6), textShadow: `0 ${size / 11}px 0 rgba(0,0,0,.55)`}}>{children}</div>
);
const Series: React.FC<{text: string}> = ({text}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 190}}>
    <Tag text={text} bg="#fff" size={58} rot={2} style={{position: 'relative'}} />
  </AbsoluteFill>
);
const NightTint: React.FC = () => <AbsoluteFill style={{background: 'rgba(16,22,48,.45)'}} />;
const Glow: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 45}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,214,140,.55) 0%, rgba(255,214,140,0) ${r}%)`, mixBlendMode: 'screen'}} />
);

/* ---------- ЧАСТЬ 1: «Он починил. Она собрала чемодан» ---------- */
const DanaBag: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('dana_coat', cx, cy, h)} emotion="raised" eyes="wide" face="shock" seed={4} idle={0} tilt={-5} />
);
export const ThumbEp5aV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2430'}}>
    <AbsoluteFill style={{filter: 'blur(5px)'}}><S><Kitchen table={false} fridgeArt="crossed" /></S></AbsoluteFill>
    <NightTint />
    <Glow x={330} y={1380} />
    <DanaBag cx={770} cy={1000} h={2100} />
    <S><Suitcase x={980} y={1960} s={1.05} handle={1} />
      <rect x="-40" y="1560" width="760" height="70" fill="#a7825a" stroke="#000" strokeWidth="9" /><rect x="-40" y="1630" width="760" height="400" fill="#6f5a45" />
      <Mixer x={330} y={1565} s={1.15} clean={1} bow={1} /><TicketRedeemed x={570} y={1660} s={0.55} rot={10} /></S>
    <Tag text="1:30 AM" bg="#ff4b3e" color="#fff" size={72} rot={-4} style={{left: 50, top: 185}} />
    <Head size={128} top={330}>HE <span style={{color: YELLOW}}>FIXED</span> IT.<br />SHE <span style={{color: '#ff4b3e'}}>PACKED.</span></Head>
    <Series text="OTHER LIFE · EP 5 · PART 1" />
  </AbsoluteFill>
);
export const ThumbEp5aH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2430'}}>
    <Fit s={1.19} y={-620} style={{filter: 'blur(5px)'}}><S><Kitchen table={false} fridgeArt="crossed" /></S></Fit>
    <NightTint />
    <Glow x={230} y={560} r={40} />
    <DanaBag cx={560} cy={270} h={1350} />
    <svg width={1280} height={720} style={{position: 'absolute'}}>
      <Suitcase x={720} y={760} s={0.62} handle={1} />
      <rect x="-20" y="560" width="460" height="40" fill="#a7825a" stroke="#000" strokeWidth="6" /><rect x="-20" y="600" width="460" height="200" fill="#6f5a45" />
      <Mixer x={220} y={565} s={0.7} clean={1} bow={1} />
    </svg>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)'}} />
    <Tag text="1:30 AM" bg="#ff4b3e" color="#fff" size={44} rot={-4} style={{left: 830, top: 40}} />
    <Head size={88} top={140} left={800} right={10}>HE <span style={{color: YELLOW}}>FIXED</span><br />IT. SHE<br /><span style={{color: '#ff4b3e'}}>PACKED.</span></Head>
  </AbsoluteFill>
);

/* ---------- ЧАСТЬ 2: «Подставили!» — запись с бородачом, Рэй бритый, штамп FIRED ---------- */
const VEST = svgStr(<VestOn />);
const Tape: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const h = w * 0.72;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, border: `${w * 0.025}px solid #000`, borderRadius: w * 0.04, overflow: 'hidden', background: '#34413a', boxShadow: '0 12px 0 rgba(0,0,0,.45)', transform: 'rotate(-4deg)'}}>
      <div style={{position: 'absolute', inset: 0, filter: 'grayscale(.55) contrast(1.15)'}}>
        <Rig {...at('beardman', w * 0.5, h * 0.42, w * 1.9)} emotion="neutral" eyes="half" seed={8} idle={0} hold={VEST} />
        <AbsoluteFill style={{background: 'rgba(70,140,90,.25)', mixBlendMode: 'multiply'}} />
      </div>
      <div style={{position: 'absolute', left: w * 0.04, top: w * 0.03, fontFamily: FONT, fontWeight: 800, fontSize: w * 0.06, color: '#fff'}}><span style={{color: '#ff3b30'}}>●</span> REC · CAM 4</div>
      <div style={{position: 'absolute', right: w * 0.03, bottom: w * 0.03, fontFamily: FONT, fontWeight: 800, fontSize: w * 0.065, color: '#fff', background: 'rgba(0,0,0,.65)', padding: `0 ${w * 0.02}px`, borderRadius: w * 0.015}}>02:14 AM</div>
      <div style={{position: 'absolute', left: w * 0.29, top: h * 0.08, width: w * 0.42, height: w * 0.48, border: `${w * 0.02}px solid #ff3b30`, borderRadius: '50%'}} />
    </div>
  );
};
const RayShock: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('ray_clean', cx, cy, h)} emotion="raised" eyes="wide" face="shock" seed={9} idle={0} tilt={-6} hold={VEST} ra={[144, 0.36]} over="r" front="r" />
);
const Fired: React.FC<{x: number; y: number; size: number}> = ({x, y, size}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT, fontWeight: 900, fontSize: size, color: '#e23b3b', border: `${size * 0.08}px solid #e23b3b`, borderRadius: size * 0.15, padding: `0 ${size * 0.22}px`, background: 'rgba(255,255,255,.88)', transform: 'rotate(-12deg)', letterSpacing: size * 0.04}}>FIRED</div>
);
export const ThumbEp5bV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1f2630'}}>
    <AbsoluteFill style={{filter: 'blur(5px)'}}><S><Warehouse /></S></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 60%, rgba(0,0,0,0) 30%, rgba(0,0,0,.6) 85%)'}} />
    <RayShock cx={380} cy={1180} h={2300} />
    <Tape x={540} y={1150} w={500} />
    <Fired x={560} y={880} size={130} />
    <Tag text="NO JOB · 3 DAYS LEFT" bg="#ff4b3e" color="#fff" size={62} rot={-4} style={{left: 50, top: 185}} />
    <Head size={132} top={330}><span style={{color: YELLOW}}>FRAMED</span><br />BY HIS BOSS?</Head>
    <Series text="OTHER LIFE · EP 5 · PART 2" />
  </AbsoluteFill>
);
export const ThumbEp5bH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1f2630'}}>
    <Fit s={1.19} y={-700} style={{filter: 'blur(5px)'}}><S><Warehouse /></S></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.7) 100%)'}} />
    <RayShock cx={230} cy={300} h={1400} />
    <Tape x={420} y={250} w={360} />
    <Fired x={430} y={90} size={84} />
    <Tag text="NO JOB · 3 DAYS" bg="#ff4b3e" color="#fff" size={40} rot={-4} style={{left: 850, top: 40}} />
    <Head size={92} top={150} left={830} right={10}><span style={{color: YELLOW}}>FRAMED</span><br />BY HIS<br />BOSS?</Head>
  </AbsoluteFill>
);
