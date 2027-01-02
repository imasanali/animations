import React from 'react';
import {AbsoluteFill} from 'remotion';
import './ep03/coat';
import './ep04/rigfix';
import './ep05/rig5';
import {Rig} from './characters/Rig';
import {FONT, YELLOW} from './lib/ui';
import {SchoolHall, HeroDrawing} from './ep10/sets10';
import {armTo} from './ep07/Ep07';

const at = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - 110)) / 520, h});
const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
const Tag: React.FC<{text: string; bg: string; color?: string; size: number; rot?: number; style?: React.CSSProperties}> = ({text, bg, color = '#111', size, rot = 0, style}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: `${size * 0.08}px ${size * 0.35}px`, border: `${size * 0.09}px solid #000`, borderRadius: size * 0.22, transform: `rotate(${rot}deg)`, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,.45)`, whiteSpace: 'nowrap', ...style}}>{text}</div>
);
const Head: React.FC<{size: number; top: number; left?: number; right?: number; children: React.ReactNode}> = ({size, top, left = 40, right = 40, children}) => (
  <div style={{position: 'absolute', left, right, top, fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 0.98, color: '#fff', ...st(size / 6), textShadow: `0 ${size / 11}px 0 rgba(0,0,0,.55)`}}>{children}</div>
);
const Drawing: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: 'drop-shadow(0 14px 0 rgba(0,0,0,.45))'}}><HeroDrawing x={x} y={y} s={s} rot={rot} /></svg>
);
const Bg: React.FC = () => (<>
  <AbsoluteFill style={{filter: 'blur(7px) brightness(.5)'}}><SchoolHall lights /></AbsoluteFill>
  <AbsoluteFill style={{background: 'radial-gradient(circle at 45% 60%, rgba(0,0,0,0) 30%, rgba(0,0,0,.6) 90%)'}} />
</>);
const Warm: React.FC<{x: number; y: number}> = ({x, y}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,214,140,.45) 0%, rgba(255,214,140,0) 45%)`, mixBlendMode: 'screen'}} />
);
/** Рэй держит рисунок: правая рука (справа на экране) тянется к нижнему левому углу, кисть поверх листа */
const RayHold: React.FC<{cx: number; cy: number; h: number; hx: number; hy: number}> = ({cx, cy, h, hx, hy}) => {
  const p = at('ray_clean_coat', cx, cy, h);
  return <Rig {...p} emotion="sad" eyes="open" face="smile" tears seed={41} idle={0} tilt={-4} ra={armTo('ray', p.x, p.y, p.h, 'r', hx, hy)} over="r" front="r" />;
};
export const ThumbEp10V: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2333'}}>
    <Bg />
    <Warm x={420} y={1150} />
    <Drawing x={790} y={1330} s={1.05} rot={7} />
    <RayHold cx={330} cy={1120} h={2300} hx={585} hy={1470} />
    <Tag text="SERIES FINALE" bg={YELLOW} size={62} rot={-4} style={{left: 50, top: 185}} />
    <Head size={138} top={330}>SHE DREW<br />HER <span style={{color: YELLOW}}>HERO.</span></Head>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 190}}>
      <Tag text="OTHER LIFE · EP 10" bg="#fff" size={58} rot={2} style={{position: 'relative'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);
export const ThumbEp10H: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2333'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'translate(0px,-300px) scale(1.19)', transformOrigin: '0 0', filter: 'blur(7px) brightness(.5)'}}><SchoolHall lights /></div>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.7) 100%)'}} />
    <Warm x={260} y={400} />
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: 'scale(.375)', transformOrigin: '0 0'}}><Drawing x={1450} y={1400} s={1.5} rot={7} /></div>
    <RayHold cx={250} cy={300} h={1400} hx={435} hy={600} />
    <Tag text="SERIES FINALE" bg={YELLOW} size={38} rot={-4} style={{left: 830, top: 40}} />
    <Head size={104} top={150} left={810} right={10}>SHE<br />DREW<br />HER <span style={{color: YELLOW}}>HERO.</span></Head>
  </AbsoluteFill>
);
