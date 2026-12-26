import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import './ep04/rigfix';
import {Rig} from './characters/Rig';
import {FONT, YELLOW} from './lib/ui';
import {S} from './ep02/sets';
import {handPt, hPhone} from './ep02/props2';
import {hBills, Flurry} from './ep03/props3';
import {Garage, Dollhouse, PawnFront, hMixerBox} from './ep04/props4';

const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
const Tag: React.FC<{text: string; bg: string; color?: string; size: number; rot?: number; style?: React.CSSProperties}> = ({text, bg, color = '#111', size, rot = 0, style}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: `${size * 0.08}px ${size * 0.35}px`, border: `${size * 0.09}px solid #000`, borderRadius: size * 0.22, transform: `rotate(${rot}deg)`, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,.45)`, whiteSpace: 'nowrap', ...style}}>{text}</div>
);
const Cash: React.FC<{w: number; h: number; n: number; s?: number; y0?: number}> = ({w, h, n, s = 1, y0 = 0}) => (
  <svg width={w} height={h + y0} style={{position: 'absolute', left: 0, top: 0}}>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${rnd(i) * w},${y0 + rnd(i + 50) * h}) rotate(${rnd(i + 9) * 80 - 40}) scale(${s})`}>
        <rect x="-60" y="-30" width="120" height="60" rx="6" fill="#7fc27a" stroke="#000" strokeWidth="5" />
        <circle r="17" fill="#5aa356" stroke="#000" strokeWidth="3" /><text y="10" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="28" fill="#1f4d1c">$</text>
      </g>))}
  </svg>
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

/* ---------- ЧАСТЬ 1: «$600 из мусора?» — Рэй с деньгами, Дана в ярости ---------- */
const RayCash: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => {
  const la: [number, number, boolean] = [170, 0.95, true];
  return <Rig {...at('ray', cx, cy, h)} emotion="worried" eyes="wide" face="shock" seed={3} idle={0} tilt={6} la={la} front="l" hold={hBills(...handPt('ray', 'l', la[0], la[1]), -20, 1.8)} />;
};
const DanaMad: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('dana_coat', cx, cy, h)} emotion="angry" eyes="wide" face="grit" seed={4} idle={0} tilt={-6} />
);
export const ThumbEp4aV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#5d5448'}}>
    <AbsoluteFill style={{filter: 'blur(4px)'}}><S><Garage /></S></AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,12,4,.6) 0%, rgba(20,12,4,0) 34%, rgba(20,12,4,0) 70%, rgba(20,12,4,.6) 100%)'}} />
    <Cash w={1080} h={500} n={8} s={1.3} y0={520} />
    <S><Dollhouse x={880} y={1880} s={0.85} fixed={1} /></S>
    <DanaMad cx={790} cy={1010} h={2000} />
    <RayCash cx={360} cy={1150} h={1900} />
    <Tag text="4 DAYS LEFT" bg="#ff4b3e" color="#fff" size={70} rot={-4} style={{left: 50, top: 185}} />
    <Head size={124} top={330}><span style={{color: '#4ade80'}}>$600</span> FROM<br />THE <span style={{color: YELLOW}}>TRASH?</span></Head>
    <Series text="OTHER LIFE · EP 4 · PART 1" />
  </AbsoluteFill>
);
export const ThumbEp4aH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#5d5448'}}>
    <Fit s={1.19} y={-700} style={{filter: 'blur(4px)'}}><S><Garage /></S></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(20,12,4,0) 35%, rgba(20,12,4,.7) 100%)'}} />
    <Cash w={1280} h={300} n={7} s={0.9} y0={360} />
    <DanaMad cx={580} cy={280} h={1350} />
    <RayCash cx={270} cy={330} h={1250} />
    <Tag text="4 DAYS LEFT" bg="#ff4b3e" color="#fff" size={44} rot={-4} style={{left: 820, top: 40}} />
    <Head size={96} top={140} left={790} right={20}><span style={{color: '#4ade80'}}>$600</span><br />FROM THE<br /><span style={{color: YELLOW}}>TRASH?</span></Head>
  </AbsoluteFill>
);

/* ---------- ЧАСТЬ 2: Дана плачет у ломбарда, Рэй с коробкой не видит ---------- */
const DanaCry: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => {
  const ra: [number, number] = [-150, 0.62];
  return <Rig {...at('dana_coat', cx, cy, h)} emotion="sad" eyes="half" face="frown" tears seed={5} idle={0} tilt={-6} ra={ra} hold={hPhone(...handPt('dana', 'r', ra[0], ra[1]), 20, 1.5)} />;
};
const RayBox: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('ray_coat', cx, cy, h)} emotion="raised" eyes="half" face="smile" seed={6} idle={0} tilt={4} la={[-35, 0.85]} ra={[35, 0.85]} over front hold={hMixerBox(180, 300, 0.3)} />
);
export const ThumbEp4bV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#141a2e'}}>
    <AbsoluteFill style={{filter: 'blur(3px)'}}><S><PawnFront blink /></S><Flurry a={0.5} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 55%, rgba(0,0,0,0) 30%, rgba(0,0,0,.65) 80%)'}} />
    <RayBox cx={830} cy={1130} h={1150} />
    <DanaCry cx={360} cy={1000} h={2300} />
    <Tag text="PAWN SHOP · 9 PM" bg="#ff4fa3" color="#fff" size={64} rot={-4} style={{left: 50, top: 185}} />
    <Head size={130} top={330}>IS SHE<br /><span style={{color: '#ff4b3e'}}>LEAVING?</span> 💔</Head>
    <Series text="OTHER LIFE · EP 4 · PART 2" />
  </AbsoluteFill>
);
export const ThumbEp4bH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#141a2e'}}>
    <Fit s={1.19} y={-760} style={{filter: 'blur(3px)'}}><S><PawnFront blink /></S></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.7) 100%)'}} />
    <RayBox cx={590} cy={330} h={760} />
    <DanaCry cx={250} cy={270} h={1450} />
    <Tag text="PAWN SHOP · 9 PM" bg="#ff4fa3" color="#fff" size={42} rot={-4} style={{left: 800, top: 40}} />
    <Head size={88} top={150} left={780} right={10}>IS SHE<br /><span style={{color: '#ff4b3e'}}>LEAVING?</span></Head>
  </AbsoluteFill>
);
