import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import './ep04/rigfix';
import './ep05/rig5';
import {Rig} from './characters/Rig';
import {RIGS} from './characters/rigs';
import {FONT, YELLOW} from './lib/ui';
import {S} from './ep02/sets';
import {Gym, Pie, VinceWindow} from './ep07/Ep07';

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
const Glow: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 45}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,214,140,.5) 0%, rgba(255,214,140,0) ${r}%)`, mixBlendMode: 'screen'}} />
);
const carlFree = (ang: number, k = 1) => {
  const r = RIGS.carl; const tf = `rotate(${ang} 134 184) translate(134 184) scale(1 ${k}) translate(-134 -184)`;
  return {hide: ['left-arm', 'acc-clipboard', 'left-hand'], hold: `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rarm}</g></g><g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rh}</g></g>`};
};

/* ---------- Ep7: «Она распродала всё. Он подъехал.» — Дана с пирогом, SOLD OUT + окно Винса ---------- */
const Stamp: React.FC<{x: number; y: number; size: number; rot?: number}> = ({x, y, size, rot = -12}) => (
  <div style={{position: 'absolute', left: x, top: y, fontFamily: FONT, fontWeight: 900, fontSize: size, color: '#e23b3b', background: 'rgba(255,255,255,.92)', border: `${size * 0.1}px solid #e23b3b`, borderRadius: size * 0.18, padding: `0 ${size * 0.25}px`, transform: `rotate(${rot}deg)`, boxShadow: '0 10px 0 rgba(0,0,0,.35)'}}>SOLD OUT</div>
);
const Window: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.25, overflow: 'hidden', transform: 'rotate(5deg)', borderRadius: w * 0.05, border: `${w * 0.025}px solid #000`, boxShadow: '0 14px 0 rgba(0,0,0,.45)'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${w / 760}) translate(-220px, -470px)`, transformOrigin: '0 0'}}><VinceWindow open={0.55} talkK={0.6} /></div>
  </div>
);
const DanaWin: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('dana_coat', cx, cy, h)} emotion="happy" eyes="open" face="smile" seed={13} idle={0} tilt={-6} />
);
export const ThumbEp7V: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#e8dcc0'}}>
    <AbsoluteFill style={{filter: 'blur(5px)'}}><S><Gym /></S></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 62%, rgba(0,0,0,0) 30%, rgba(0,0,0,.55) 90%)'}} />
    <DanaWin cx={330} cy={1030} h={2300} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}><Pie x={300} y={1500} s={1.5} steam /></svg>
    <Stamp x={40} y={1220} size={84} />
    <Window x={610} y={980} w={420} />
    <Tag text="1 DAY LEFT" bg="#ff4b3e" color="#fff" size={72} rot={-4} style={{left: 50, top: 185}} />
    <Head size={128} top={330}>SHE <span style={{color: YELLOW}}>SOLD OUT.</span><br />HE <span style={{color: '#ff4b3e'}}>PULLED UP.</span></Head>
    <Series text="OTHER LIFE · EP 7" />
  </AbsoluteFill>
);
export const ThumbEp7H: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#e8dcc0'}}>
    <Fit s={1.19} y={-520} style={{filter: 'blur(5px)'}}><S><Gym /></S></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.72) 100%)'}} />
    <DanaWin cx={220} cy={300} h={1400} />
    <svg width={1280} height={720} style={{position: 'absolute'}}><Pie x={200} y={600} s={0.95} steam /></svg>
    <Stamp x={20} y={470} size={52} />
    <Window x={440} y={150} w={300} />
    <Tag text="1 DAY LEFT" bg="#ff4b3e" color="#fff" size={44} rot={-4} style={{left: 860, top: 40}} />
    <Head size={90} top={150} left={800} right={10}>SHE<br /><span style={{color: YELLOW}}>SOLD OUT.</span><br />HE <span style={{color: '#ff4b3e'}}>PULLED UP.</span></Head>
  </AbsoluteFill>
);
