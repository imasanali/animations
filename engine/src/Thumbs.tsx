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
    <Tag text="BILLIONAIRE" bg={YELLOW} size={80} rot={-5} style={{left: 60, top: 195}} />
    {/* главный текст по центру */}
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 190}}>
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

/* ===================== Ep2: «Ловушка» — другой стиль: холодная раздевалка, бутылка в луче ===================== */
const Whiskey: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <svg width={2000} height={2000} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    <g transform={`translate(${x},${y}) scale(${s})`}>
      <ellipse cx="0" cy="0" rx="190" ry="34" fill="#000" opacity=".45" />
      <path d="M-120 0 V-420 Q-120 -520 -40 -560 V-720 H40 V-560 Q120 -520 120 -420 V0 Z" fill="#c4781f" stroke="#000" strokeWidth="12" />
      <path d="M-88 -40 V-400 Q-88 -470 -40 -510" fill="none" stroke="#ffd08a" strokeWidth="18" opacity=".7" />
      <rect x="-50" y="-770" width="100" height="64" rx="10" fill="#2b2b2e" stroke="#000" strokeWidth="10" />
      <rect x="-110" y="-360" width="220" height="220" rx="10" fill="#f3e6c4" stroke="#000" strokeWidth="9" />
      <text x="0" y="-292" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="32" fill="#7a3a12">OLD</text>
      <text x="0" y="-236" textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize="46" fill="#3a1d08">WHISKEY</text>
      <text x="0" y="-182" textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize="26" fill="#7a3a12">40% ALC</text>
      <path d="M0 -560 q-100 -80 -100 -10 q0 56 100 10 q100 46 100 -10 q0 -70 -100 10z" fill="#e23b3b" stroke="#000" strokeWidth="9" />
      <path d="M-12 -560 l-56 130 M12 -560 l56 130" stroke="#e23b3b" strokeWidth="20" /><circle cy="-560" r="20" fill="#c42a2a" stroke="#000" strokeWidth="7" />
    </g>
  </svg>
);
const Note: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 8}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 300 * s, padding: `${18 * s}px`, background: '#fff59d', border: `${7 * s}px solid #000`, transform: `rotate(${rot}deg)`, fontFamily: 'PatrickHand', fontSize: 52 * s, lineHeight: 1.05, color: '#222', textAlign: 'center', boxShadow: `0 ${10 * s}px 0 rgba(0,0,0,.4)`}}>
    Rough week?<br />On me.<br /><span style={{fontSize: 44 * s}}>– C.</span>
  </div>
);
const LockerBG: React.FC<{w: number; h: number; spot: [number, number]}> = ({w, h, spot}) => (
  <>
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#0d2a33 0%,#07161c 70%,#030809 100%)'}} />
    <svg width={w} height={h} style={{position: 'absolute'}}>
      {Array.from({length: Math.ceil(w / 230)}).map((_, i) => (
        <g key={i} transform={`translate(${i * 230 - 40},${h * 0.08})`} opacity=".55">
          <rect width="215" height={h} fill="#1d4250" stroke="#000" strokeWidth="8" />
          {[0, 1, 2].map((k) => <rect key={k} x="55" y={60 + k * 26} width="105" height="12" rx="6" fill="#123039" />)}
          <rect x="170" y={h * 0.4} width="16" height="90" rx="6" fill="#5d7f8a" />
        </g>
      ))}
    </svg>
    <AbsoluteFill style={{background: `radial-gradient(ellipse 38% 46% at ${spot[0]}px ${spot[1]}px, rgba(255,214,140,.55) 0%, rgba(255,160,60,.18) 45%, transparent 75%)`}} />
  </>
);

export const ThumbV2: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <LockerBG w={1080} h={1920} spot={[640, 1000]} />
    {/* Карл в тени сверху справа */}
    <div style={{position: 'absolute', inset: 0, filter: 'brightness(.55) saturate(.7)'}}>
      <Rig {...at('carl', 860, 330, 2100)} face="smile" emotion="angry" eyes="half" seed={6} idle={0} tilt={-8} />
    </div>
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.0) 0%, rgba(3,8,9,.0) 25%, rgba(3,8,9,.6) 38%, transparent 50%)'}} />
    <Whiskey x={730} y={1480} s={0.9} />
    <Note x={700} y={1500} s={0.78} rot={-6} />
    {/* Рэй крупно снизу слева */}
    <Rig {...at('ray', 240, 1420, 2500)} face="shock" emotion="worried" eyes="wide" seed={2} idle={0} tilt={6} />
    <svg width={1080} height={1920} style={{position: 'absolute'}}>
      <path display="none" d="M150 1170 q-8 18 0 26 q8 -8 0 -26z M420 1150 q-8 18 0 26 q8 -8 0 -26z" fill="#8fd3ff" stroke="#000" strokeWidth="3" transform="scale(1.6) translate(-90,-460)" />
      <path d="M540 470 Q760 470 740 760" fill="none" stroke="#000" strokeWidth="34" strokeLinecap="round" />
      <path d="M540 470 Q760 470 740 760" fill="none" stroke="#e23b3b" strokeWidth="20" strokeLinecap="round" />
      <path d="M690 750 L740 815 L790 750 Z" fill="#e23b3b" stroke="#000" strokeWidth="8" strokeLinejoin="round" />
    </svg>
    <Tag text="DAY 1 SOBER" bg="#2fd3c0" size={70} rot={-4} style={{left: 50, top: 185}} />
    <div style={{position: 'absolute', left: 50, top: 340, fontFamily: FONT, fontWeight: 800, fontSize: 118, lineHeight: 0.98, color: '#fff', ...st(22), textShadow: '0 12px 0 rgba(0,0,0,.55)'}}>
      IT'S A<br /><span style={{color: '#ff4b3e'}}>TRAP</span> 😨
    </div>
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 190}}>
      <Tag text="OTHER LIFE · EP 2" bg="#fff" size={58} rot={2} style={{position: 'relative'}} />
    </AbsoluteFill>
  </AbsoluteFill>
);

export const ThumbH2: React.FC = () => (
  <AbsoluteFill style={{overflow: 'hidden', background: '#000'}}>
    <LockerBG w={1280} h={720} spot={[820, 420]} />
    <div style={{position: 'absolute', inset: 0, filter: 'brightness(.55) saturate(.7)'}}>
      <Rig {...at('carl', 1150, 230, 1300)} face="smile" emotion="angry" eyes="half" seed={6} idle={0} tilt={-8} />
    </div>
    <Whiskey x={800} y={690} s={0.62} />
    <Note x={890} y={420} s={0.55} />
    <Rig {...at('ray', 290, 380, 1700)} face="shock" emotion="worried" eyes="wide" seed={2} idle={0} tilt={6} />
    <Tag text="DAY 1 SOBER" bg="#2fd3c0" size={44} rot={-4} style={{left: 520, top: 26}} />
    <div style={{position: 'absolute', left: 500, top: 100, fontFamily: FONT, fontWeight: 800, fontSize: 92, lineHeight: 1, color: '#fff', ...st(16), textShadow: '0 8px 0 rgba(0,0,0,.55)'}}>
      IT'S A <span style={{color: '#ff4b3e'}}>TRAP</span>
    </div>
  </AbsoluteFill>
);
