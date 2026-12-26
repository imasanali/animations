import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import './ep04/rigfix';
import './ep05/rig5';
import {Rig} from './characters/Rig';
import {RIGS} from './characters/rigs';
import {FONT, YELLOW} from './lib/ui';
import {S, Warehouse} from './ep02/sets';
import {Garage} from './ep04/props4';
import {WarehouseExt} from './ep02/props2';
import {Wanted, EvidenceBoard, Revoked} from './ep06/Ep06';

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

/* ---------- ЧАСТЬ 1: «Подставили не того папу» — Рэй + рисунок WANTED + доска улик ---------- */
const RayDetective: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('ray_clean_coat', cx, cy, h)} emotion="angry" eyes="half" face="smile" seed={11} idle={0} tilt={-5} />
);
export const ThumbEp6aV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2430'}}>
    <AbsoluteFill style={{filter: 'blur(4px)'}}><S><Garage evening /></S><EvidenceBoard n={4} /></AbsoluteFill>
    <AbsoluteFill style={{background: 'rgba(16,22,48,.35)'}} />
    <Glow x={540} y={1200} />
    <RayDetective cx={330} cy={1150} h={2300} />
    <S><Wanted x={790} y={1430} s={1.05} rot={7} /></S>
    <Tag text="2 DAYS LEFT" bg="#ff4b3e" color="#fff" size={72} rot={-4} style={{left: 50, top: 185}} />
    <Head size={124} top={330}>THEY FRAMED<br />THE <span style={{color: YELLOW}}>WRONG DAD</span></Head>
    <Series text="OTHER LIFE · EP 6 · PART 1" />
  </AbsoluteFill>
);
export const ThumbEp6aH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2430'}}>
    <Fit s={1.19} y={-330} style={{filter: 'blur(4px)'}}><S><Garage evening /></S><EvidenceBoard n={4} /></Fit>
    <AbsoluteFill style={{background: 'rgba(16,22,48,.35)'}} />
    <RayDetective cx={230} cy={290} h={1400} />
    <svg width={1280} height={720} style={{position: 'absolute'}}><Wanted x={570} y={470} s={0.62} rot={7} /></svg>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.7) 100%)'}} />
    <Tag text="2 DAYS LEFT" bg="#ff4b3e" color="#fff" size={44} rot={-4} style={{left: 860, top: 40}} />
    <Head size={84} top={140} left={800} right={10}>THEY<br />FRAMED<br />THE <span style={{color: YELLOW}}>WRONG<br />DAD</span></Head>
  </AbsoluteFill>
);

/* ---------- ЧАСТЬ 2: «Босса поймали» — Карл в шоке + ACCESS REVOKED ---------- */
const CarlShock: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('carl', cx, cy, h)} emotion="raised" eyes="wide" face="shock" seed={12} idle={0} tilt={6} {...carlFree(0)} />
);
const Tablet: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.33, overflow: 'hidden', transform: 'rotate(6deg)', borderRadius: w * 0.06, boxShadow: '0 14px 0 rgba(0,0,0,.45)'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${w / 860}) translate(-110px, -430px)`, transformOrigin: '0 0'}}><Revoked k={1} /></div>
  </div>
);
export const ThumbEp6bV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1f2630'}}>
    <AbsoluteFill style={{filter: 'blur(5px)'}}><S><WarehouseExt /></S></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 60%, rgba(0,0,0,0) 30%, rgba(0,0,0,.65) 85%)'}} />
    <CarlShock cx={360} cy={1180} h={2300} />
    <Tablet x={600} y={1130} w={420} />
    <Tag text="CAUGHT ON CAM 2" bg="#ff4b3e" color="#fff" size={62} rot={-4} style={{left: 50, top: 185}} />
    <Head size={132} top={330}>THE BOSS<br />GOT <span style={{color: YELLOW}}>BUSTED</span></Head>
    <Series text="OTHER LIFE · EP 6 · PART 2" />
  </AbsoluteFill>
);
export const ThumbEp6bH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1f2630'}}>
    <Fit s={1.19} y={-700} style={{filter: 'blur(5px)'}}><S><WarehouseExt /></S></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 50%, rgba(0,0,0,.7) 100%)'}} />
    <CarlShock cx={230} cy={300} h={1400} />
    <Tablet x={460} y={200} w={300} />
    <Tag text="CAUGHT ON CAM" bg="#ff4b3e" color="#fff" size={40} rot={-4} style={{left: 850, top: 40}} />
    <Head size={96} top={150} left={830} right={10}>THE<br />BOSS GOT<br /><span style={{color: YELLOW}}>BUSTED</span></Head>
  </AbsoluteFill>
);
