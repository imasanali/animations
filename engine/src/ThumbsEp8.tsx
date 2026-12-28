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
import {BackRoom, NAPKIN, MatchboxBig, HangLamp} from './ep08/sets8';
import {handPt} from './ep02/props2';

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

/* ---------- Ep8: «Он пришёл к букмекеру с бизнес-планом» — Рэй + Винс с салфеткой + коробок LUCKY'S ---------- */
const RayCold: React.FC<{cx: number; cy: number; h: number}> = ({cx, cy, h}) => (
  <Rig {...at('ray_clean_coat', cx, cy, h)} emotion="angry" eyes="half" face="rest" seed={21} idle={0} tilt={-4} />
);
const VinceCard: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => {
  const ra: [number, number] = [-40, 0.62]; const rh = handPt('vince', 'r', ra[0], ra[1]);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: w * 1.25, overflow: 'hidden', transform: 'rotate(5deg)', borderRadius: w * 0.05, border: `${w * 0.025}px solid #000`, boxShadow: '0 14px 0 rgba(0,0,0,.45)', background: '#2a2326'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${w / 1080}) translate(0px, -300px)`, transformOrigin: '0 0'}}>
        <AbsoluteFill style={{filter: 'blur(3px)'}}><S><BackRoom /></S></AbsoluteFill>
        <Rig {...at('vince', 470, 820, 2500)} emotion="raised" eyes="half" face="smile" seed={22} idle={0} tilt={-6} ra={ra} hold={NAPKIN(rh[0], rh[1] - 10, -12, 1.7)} front="r" />
      </div>
    </div>
  );
};
export const ThumbEp8V: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2326'}}>
    <AbsoluteFill style={{filter: 'blur(5px)'}}><S><BackRoom /><HangLamp x={540} y={120} /></S></AbsoluteFill>
    <AbsoluteFill style={{background: 'radial-gradient(circle at 40% 62%, rgba(0,0,0,0) 30%, rgba(0,0,0,.6) 90%)'}} />
    <Glow x={330} y={1100} />
    <RayCold cx={330} cy={1130} h={2300} />
    <VinceCard x={600} y={960} w={420} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}><MatchboxBig x={250} y={1480} s={0.62} rot={-10} /></svg>
    <Tag text="DEAL OR BROKEN LEGS" bg="#ff4b3e" color="#fff" size={60} rot={-4} style={{left: 50, top: 185}} />
    <Head size={124} top={330}>HE BROUGHT<br />THE <span style={{color: YELLOW}}>BOOKIE</span><br />A <span style={{color: '#ff4b3e'}}>PLAN.</span></Head>
    <Series text="OTHER LIFE · EP 8" />
  </AbsoluteFill>
);
export const ThumbEp8H: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#2a2326'}}>
    <Fit s={1.19} y={-200} style={{filter: 'blur(5px)'}}><S><BackRoom /></S></Fit>
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.75) 100%)'}} />
    <RayCold cx={220} cy={300} h={1400} />
    <VinceCard x={430} y={130} w={300} />
    <Tag text="DEAL OR BROKEN LEGS" bg="#ff4b3e" color="#fff" size={36} rot={-4} style={{left: 820, top: 40}} />
    <Head size={92} top={140} left={790} right={10}>HE<br />BROUGHT<br />THE <span style={{color: YELLOW}}>BOOKIE</span><br />A <span style={{color: '#ff4b3e'}}>PLAN.</span></Head>
  </AbsoluteFill>
);
