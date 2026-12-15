import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Rig} from './characters/Rig';
import {FONT, YELLOW} from './lib/ui';

const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({name, x: cx, y: cy + (h * (490 - (FACE_Y[name] ?? 110))) / 520, h});
const st = (px: number) => ({WebkitTextStroke: `${px}px #000`, paintOrder: 'stroke fill' as const});
const rnd = (i: number) => { const x = Math.sin(i * 91.7 + 7.3) * 43758.5453; return x - Math.floor(x); };

const Rays: React.FC<{w: number; h: number; cx: number; cy: number; c: string}> = ({w, h, cx, cy, c}) => (
  <svg width={w} height={h} style={{position: 'absolute'}}>
    {Array.from({length: 18}).map((_, i) => { const a = (i / 18) * Math.PI * 2, b = a + Math.PI / 30, R = 3000;
      return <path key={i} d={`M${cx} ${cy} L${cx + R * Math.cos(a)} ${cy + R * Math.sin(a)} L${cx + R * Math.cos(b)} ${cy + R * Math.sin(b)}Z`} fill={c} />; })}
  </svg>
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
const Tag: React.FC<{text: string; bg: string; color?: string; size: number; rot?: number; style?: React.CSSProperties}> = ({text, bg, color = '#111', size, rot = 0, style}) => (
  <div style={{position: 'absolute', fontFamily: FONT, fontWeight: 800, fontSize: size, color, background: bg, padding: `${size * 0.08}px ${size * 0.35}px`, border: `${size * 0.09}px solid #000`, borderRadius: size * 0.22, transform: `rotate(${rot}deg)`, boxShadow: `0 ${size * 0.12}px 0 rgba(0,0,0,.45)`, whiteSpace: 'nowrap', ...style}}>{text}</div>
);

/** Обложка Shorts 1080×1920 */
export const ThumbV: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    {/* верх: миллиардер */}
    <AbsoluteFill style={{clipPath: 'polygon(0 0,100% 0,100% 44%,0 52%)', background: 'radial-gradient(circle at 50% 30%, #fff3b0 0%, #ffd23f 35%, #e0901c 100%)'}}>
      <Rays w={1080} h={1920} cx={540} cy={480} c="rgba(255,255,255,.28)" />
      <Cash w={1080} h={900} n={14} s={1.3} />
      <Rig {...at('grant', 540, 560, 2500)} face="smile" emotion="raised" seed={4} idle={0} />
    </AbsoluteFill>
    {/* низ: Рэй */}
    <AbsoluteFill style={{clipPath: 'polygon(0 52%,100% 44%,100% 100%,0 100%)', background: 'radial-gradient(circle at 50% 70%, #5b4a3a 0%, #2a2019 60%, #120d0a 100%)'}}>
      <Rays w={1080} h={1920} cx={540} cy={1380} c="rgba(255,255,255,.05)" />
      <Rig {...at('ray', 540, 1200, 2400)} face="shock" emotion="worried" eyes="wide" seed={1} idle={0} />
    </AbsoluteFill>
    {/* трещина-разлом */}
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path d="M-10 1000 L180 975 L230 1010 L390 948 L450 985 L620 918 L700 950 L860 880 L930 905 L1090 845" fill="none" stroke="#000" strokeWidth="30" strokeLinejoin="round" />
      <path d="M-10 1000 L180 975 L230 1010 L390 948 L450 985 L620 918 L700 950 L860 880 L930 905 L1090 845" fill="none" stroke="#fff" strokeWidth="12" strokeLinejoin="round" />
    </svg>
    <Tag text="BILLIONAIRE" bg={YELLOW} size={80} rot={-5} style={{left: 60, top: 110}} />
    {/* главный текст по центру */}
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 70}}>
      <Tag text="BROKE DAD" bg="#e23b3b" color="#fff" size={64} rot={3} style={{position: 'relative', marginBottom: 26}} />
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 104, lineHeight: 1.0, textAlign: 'center', color: '#fff', ...st(22), textShadow: '0 12px 0 rgba(0,0,0,.5)'}}>
        WOKE UP<br />IN <span style={{color: YELLOW}}>HIS BODY</span> 😳
      </div>
      <Tag text="$6,000 · 7 DAYS" bg="#fff" color="#e23b3b" size={70} rot={-2} style={{position: 'relative', marginTop: 34}} />
    </AbsoluteFill>
  </AbsoluteFill>
);

/** Горизонтальная обложка 1280×720 (если загружать как обычное видео / для превью в ленте) */
export const ThumbH: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <AbsoluteFill style={{clipPath: 'polygon(0 0,55% 0,45% 100%,0 100%)', background: 'radial-gradient(circle at 25% 40%, #fff3b0 0%, #ffd23f 35%, #e0901c 100%)'}}>
      <Rays w={1280} h={720} cx={300} cy={300} c="rgba(255,255,255,.28)" />
      <Cash w={640} h={720} n={9} s={0.9} />
      <Rig {...at('grant', 300, 330, 1500)} face="smile" emotion="raised" seed={4} idle={0} />
    </AbsoluteFill>
    <AbsoluteFill style={{clipPath: 'polygon(55% 0,100% 0,100% 100%,45% 100%)', background: 'radial-gradient(circle at 75% 45%, #5b4a3a 0%, #2a2019 60%, #120d0a 100%)'}}>
      <Rig {...at('ray', 975, 330, 1550)} face="shock" emotion="worried" eyes="wide" seed={1} idle={0} />
    </AbsoluteFill>
    <svg width={1280} height={720} style={{position: 'absolute'}}>
      <path d="M704 -10 L680 120 L715 170 L660 300 L700 350 L630 480 L665 530 L576 730" fill="none" stroke="#000" strokeWidth="22" strokeLinejoin="round" />
      <path d="M704 -10 L680 120 L715 170 L660 300 L700 350 L630 480 L665 530 L576 730" fill="none" stroke="#fff" strokeWidth="9" strokeLinejoin="round" />
    </svg>
    <Tag text="BILLIONAIRE" bg={YELLOW} size={50} rot={-5} style={{left: 30, top: 30}} />
    <Tag text="BROKE DAD" bg="#e23b3b" color="#fff" size={50} rot={4} style={{right: 30, top: 30}} />
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 26}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 92, lineHeight: 1, textAlign: 'center', color: '#fff', ...st(18), textShadow: '0 8px 0 rgba(0,0,0,.5)'}}>
        $6,000 IN <span style={{color: YELLOW}}>7 DAYS</span>?!
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
