import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Rig} from './characters/Rig';
import {FONT, YELLOW} from './lib/ui';

const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - (FACE_Y[name] ?? 110))) / 520, h});

const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const Stars: React.FC<{w: number; h: number; n: number}> = ({w, h, n}) => (
  <svg width={w} height={h} style={{position: 'absolute'}}>
    {Array.from({length: n}).map((_, i) => <circle key={i} cx={rnd(i) * w} cy={rnd(i + 999) * h} r={0.8 + rnd(i + 77) * 2.6} fill="#fff" opacity={0.25 + rnd(i + 5) * 0.6} />)}
  </svg>
);
export const BGD = 'radial-gradient(ellipse at 50% 50%, #3a2a7a 0%, #1a1240 45%, #0b0a1e 85%)';
const stroke = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});

export const Logo: React.FC<{size: number}> = ({size}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT, fontWeight: 800}}>
    <div style={{fontSize: size, lineHeight: 0.95, color: YELLOW, ...stroke(size * 0.11), textShadow: `0 ${size * 0.06}px 0 rgba(0,0,0,.5)`, letterSpacing: -size * 0.01}}>
      Hey<span style={{color: '#fff'}}>Wey</span>
    </div>
    <div style={{marginTop: size * 0.12, background: YELLOW, color: '#111', fontSize: size * 0.3, padding: `${size * 0.03}px ${size * 0.16}px`, borderRadius: size * 0.1, border: `${size * 0.03}px solid #000`, letterSpacing: size * 0.06}}>SERIES</div>
  </div>
);

/** YouTube-баннер 2560×1440; безопасная зона для всех устройств — центр 1546×423 */
export const Banner: React.FC = () => (
  <AbsoluteFill style={{background: BGD, overflow: 'hidden'}}>
    <Stars w={2560} h={1440} n={260} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 30% 22% at 50% 50%, rgba(255,210,63,.22), transparent 70%)'}} />
    {/* слева: Рэй и Лили, справа: Дана и Грант */}
    <Rig {...at('lily', 190, 790, 1250)} emotion="raised" face="smile" seed={3} />
    <Rig {...at('ray', 440, 700, 1500)} emotion="worried" eyes="wide" seed={1} tilt={4} />
    <Rig {...at('grant', 2370, 760, 1300)} face="smile" emotion="raised" seed={4} flip />
    <Rig {...at('dana', 2120, 700, 1500)} emotion="raised" eyes="half" seed={2} tilt={-4} flip />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{marginTop: -10}}><Logo size={230} /></div>
      <div style={{marginTop: 26, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff', letterSpacing: 3, ...stroke(8)}}>ANIMATED DRAMA STORIES · NEW EPISODES</div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Аватар 800×800 (YouTube обрезает кругом) — вариант с лицом Рэя */
export const AvatarFace: React.FC = () => (
  <AbsoluteFill style={{background: BGD, overflow: 'hidden'}}>
    <Stars w={800} h={800} n={70} />
    <div style={{position: 'absolute', left: 120, top: 70, width: 560, height: 560, borderRadius: '50%', background: YELLOW, border: '14px solid #000'}} />
    <Rig {...at('ray', 400, 330, 1500)} emotion="worried" eyes="wide" seed={1} idle={0} />
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 92}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 132, lineHeight: 1, color: YELLOW, ...stroke(20), textShadow: '0 8px 0 rgba(0,0,0,.5)'}}>Hey<span style={{color: '#fff'}}>Wey</span></div>
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Аватар — вариант-монограмма */
export const AvatarMono: React.FC = () => (
  <AbsoluteFill style={{background: BGD, overflow: 'hidden', alignItems: 'center', justifyContent: 'center'}}>
    <Stars w={800} h={800} n={90} />
    <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', fontFamily: FONT, fontWeight: 800}}>
      <div style={{fontSize: 360, lineHeight: 0.9, color: YELLOW, ...stroke(36), textShadow: '0 16px 0 rgba(0,0,0,.5)', letterSpacing: -8}}>H<span style={{color: '#fff'}}>W</span></div>
      <div style={{marginTop: 18, background: YELLOW, color: '#111', fontSize: 78, padding: '4px 40px', borderRadius: 22, border: '8px solid #000', letterSpacing: 8}}>SERIES</div>
    </div>
  </AbsoluteFill>
);
