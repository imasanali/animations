import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import './ep04/rigfix';
import './ep05/rig5';
import {Rig} from './characters/Rig';
import {RIGS} from './characters/rigs';
import {FONT, YELLOW} from './lib/ui';
import {S} from './ep02/sets';
import './ep07/townsfolk';
import './ep08/cast8';
import {DinerKitchen, PhoneBet, Oven} from './ep09/sets9';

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

/* ---------- Ep9: «$407 SHORT. ONE TAP AWAY.» — Рэй в жёлтом свете телефона + BET NOW ---------- */
const RayTempt: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('ray_clean', cx, cy, h)} emotion="worried" eyes="wide" face="rest" seed={31} idle={0} tilt={-5} />
);
const Phone: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 6}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s}) translate(-540,-960)`}><PhoneBet tap={0} /></g>
  </svg>
);
const YellowLight: React.FC<{x: number; y: number}> = ({x, y}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,210,63,.55) 0%, rgba(255,210,63,0) 42%)`, mixBlendMode: 'screen'}} />
);
export const ThumbEp9V: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1a1c22'}}>
    <AbsoluteFill style={{filter: 'blur(6px) brightness(.45)'}}><DinerKitchen clock="3:00" /><svg width={1080} height={1920} style={{position: 'absolute'}}><Oven x={880} y={1500} s={1.2} smoke={0.8} burnt glow={false} /></svg></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 62%, rgba(0,0,0,0) 30%, rgba(0,0,0,.65) 90%)'}} />
    <RayTempt cx={320} cy={1120} h={2300} />
    <YellowLight x={620} y={1150} />
    <Phone x={800} y={1230} s={0.62} rot={8} />
    <Tag text="3 A.M. · $407 SHORT" bg="#ff4b3e" color="#fff" size={60} rot={-4} style={{left: 50, top: 185}} />
    <Head size={130} top={330}>ONE <span style={{color: YELLOW}}>BET</span><br />COULD SAVE<br />HIS FAMILY.</Head>
    <Series text="OTHER LIFE · EP 9" />
  </AbsoluteFill>
);
export const ThumbEp9H: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#1a1c22'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'translate(0px,-260px) scale(1.19)', transformOrigin: '0 0', filter: 'blur(6px) brightness(.45)'}}><DinerKitchen clock="3:00" /></div>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.75) 100%)'}} />
    <RayTempt cx={230} cy={300} h={1400} />
    <YellowLight x={500} y={420} />
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(.375)', transformOrigin: '0 0'}}><Phone x={1420} y={1050} s={0.8} rot={8} /></div>
    <Tag text="3 A.M. · $407 SHORT" bg="#ff4b3e" color="#fff" size={36} rot={-4} style={{left: 800, top: 40}} />
    <Head size={96} top={140} left={790} right={10}>ONE <span style={{color: YELLOW}}>BET</span><br />COULD<br />SAVE HIS<br />FAMILY.</Head>
  </AbsoluteFill>
);
