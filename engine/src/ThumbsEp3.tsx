import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import {Rig} from './characters/Rig';
import {FONT, YELLOW} from './lib/ui';
import {S} from './ep02/sets';
import {handPt, hBunny} from './ep02/props2';
import {StreetDay, Flurry, NightYard, FrostWindow, Goon} from './ep03/props3';

const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 7.3) * 43758.5453; return x - Math.floor(x); };
const Tag: React.FC<{text: string; bg: string; color?: string; size: number; rot?: number; style?: React.CSSProperties}> = ({text, bg, color = '#111', size, rot = 0, style}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: `${size * 0.08}px ${size * 0.35}px`, border: `${size * 0.09}px solid #000`, borderRadius: size * 0.22, transform: `rotate(${rot}deg)`, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,.45)`, whiteSpace: 'nowrap', ...style}}>{text}</div>
);
const Cash: React.FC<{w: number; h: number; n: number; s?: number}> = ({w, h, n, s = 1}) => (
  <svg width={w} height={h} style={{position: 'absolute'}}>
    {Array.from({length: n}).map((_, i) => (
      <g key={i} transform={`translate(${rnd(i) * w},${rnd(i + 50) * h}) rotate(${rnd(i + 9) * 80 - 40}) scale(${s})`}>
        <rect x="-60" y="-30" width="120" height="60" rx="6" fill="#7fc27a" stroke="#000" strokeWidth="5" />
        <circle r="17" fill="#5aa356" stroke="#000" strokeWidth="3" /><text y="10" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="28" fill="#1f4d1c">$</text>
      </g>))}
  </svg>
);
/** вертикальная сцена 1080×1920, вписанная в любой кадр */
const Fit: React.FC<{w: number; s: number; y: number; children: React.ReactNode; style?: React.CSSProperties}> = ({s, y, children, style}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `translateY(${y}px) scale(${s})`, transformOrigin: '0 0', ...style}}>{children}</div>
);

import {ShovelProp} from './ep03/props3';
/** Рэй с лопатой на плече: лопата позади, лезвие торчит над плечом */
const RayShovel: React.FC<{x: number; y: number; h: number; W: number; H: number}> = ({x, y, h, W, H}) => {
  const k = h / 2300;
  return (<>
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}><ShovelProp x={x + 360 * k} y={y - 330 * k} s={1.35 * k} rot={205} /></svg>
    <Rig {...at('ray_coat', x, y, h)} emotion="raised" face="smile" eyes="half" seed={3} idle={0} tilt={4} />
  </>);
};
const Street: React.FC = () => (<><S><StreetDay plowed={0.3} /></S><Flurry a={0.6} /></>);
const Window: React.FC = () => (<><S><NightYard steps={1} /></S><S><Goon x={560} y={820} s={1.15} hand="shh" /></S><S><FrostWindow wipe={1} /></S></>);

/* ---------------- ЧАСТЬ 1 ---------------- */
export const ThumbEp3aV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#cfe0ee'}}>
    <AbsoluteFill style={{filter: 'blur(3px) saturate(1.1)'}}><Street /></AbsoluteFill>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(10,20,40,.55) 0%, rgba(10,20,40,0) 35%, rgba(10,20,40,0) 70%, rgba(10,20,40,.6) 100%)'}} />
    <Cash w={1080} h={1000} n={9} s={1.3} />
    <RayShovel x={430} y={1080} h={2300} W={1080} H={1920} />
    <Tag text="5 DAYS LEFT" bg="#ff4b3e" color="#fff" size={70} rot={-4} style={{left: 50, top: 185}} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 330, fontFamily: FONT, fontWeight: 800, fontSize: 132, lineHeight: 0.98, color: '#fff', ...st(22), textShadow: '0 12px 0 rgba(0,0,0,.55)'}}>
      <span style={{color: YELLOW}}>$6,000</span><br />WITH A<br />SHOVEL?
    </div>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 190}}>
      <Tag text="OTHER LIFE · EP 3 · PART 1" bg="#fff" size={58} rot={2} style={{position: 'relative'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);
export const ThumbEp3aH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#cfe0ee'}}>
    <Fit w={1280} s={1.19} y={-760} style={{filter: 'blur(3px)'}}><Street /></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(10,20,40,0) 30%, rgba(10,20,40,.55) 100%)'}} />
    <Cash w={1280} h={720} n={7} s={0.9} />
    <RayShovel x={280} y={330} h={1500} W={1280} H={720} />
    <Tag text="5 DAYS LEFT" bg="#ff4b3e" color="#fff" size={44} rot={-4} style={{left: 640, top: 40}} />
    <div style={{position: 'absolute', left: 620, top: 130, fontFamily: FONT, fontWeight: 800, fontSize: 96, lineHeight: 1, color: '#fff', ...st(16), textShadow: '0 8px 0 rgba(0,0,0,.55)'}}>
      <span style={{color: YELLOW}}>$6,000</span><br />WITH A<br />SHOVEL?
    </div>
  </AbsoluteFill>
);

/* ---------------- ЧАСТЬ 2 ---------------- */
export const ThumbEp3bV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{transform: 'scale(1.15)', transformOrigin: '50% 35%'}}><Window /></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 38%, rgba(0,0,0,0) 25%, rgba(0,0,0,.7) 75%)'}} />
    <Rig {...at('lily_pj', 860, 1430, 1100)} emotion="worried" eyes="wide" face="shock" seed={5} idle={0} tilt={-6} la={-25} ra={25} front hold={hBunny(180, 420, 0.26)} />
    <Rig {...at('ray', 260, 1500, 2300)} emotion="worried" eyes="wide" face="shock" seed={2} idle={0} tilt={8} />
    <Tag text="2:47 AM" bg="#2fd3c0" size={70} rot={-4} style={{left: 50, top: 185}} />
    <div style={{position: 'absolute', left: 40, right: 40, top: 330, fontFamily: FONT, fontWeight: 800, fontSize: 124, lineHeight: 0.98, color: '#fff', ...st(22), textShadow: '0 12px 0 rgba(0,0,0,.55)'}}>
      WHO'S AT<br />THE <span style={{color: '#ff4b3e'}}>WINDOW?</span> 😨
    </div>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 190}}>
      <Tag text="OTHER LIFE · EP 3 · PART 2" bg="#fff" size={58} rot={2} style={{position: 'relative'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);
export const ThumbEp3bH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <Fit w={1280} s={0.9} y={-380} style={{left: 520}}><Window /></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,.85) 0%, rgba(0,0,0,.4) 45%, rgba(0,0,0,0) 70%)'}} />
    <Rig {...at('ray', 230, 330, 1500)} emotion="worried" eyes="wide" face="shock" seed={2} idle={0} tilt={8} />
    <Tag text="2:47 AM" bg="#2fd3c0" size={44} rot={-4} style={{left: 470, top: 40}} />
    <div style={{position: 'absolute', left: 450, top: 130, fontFamily: FONT, fontWeight: 800, fontSize: 92, lineHeight: 1, color: '#fff', ...st(16), textShadow: '0 8px 0 rgba(0,0,0,.55)'}}>
      WHO'S AT<br />THE <span style={{color: '#ff4b3e'}}>WINDOW?</span>
    </div>
  </AbsoluteFill>
);
