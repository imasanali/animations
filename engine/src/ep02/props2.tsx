import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {rand} from '../lib/anim';

/* Предметы «в руках» (строки SVG в координатах рига 360×520) и новые декорации Ep2. */
const O = '#262421';
export const svgStr = (el: React.ReactElement) => renderToStaticMarkup(el);

/** где кисть при повороте руки (°, как la/ra в Rig) — в координатах рига */
const HAND: Record<string, [number, number, number, number, number, number]> = {
  // shoulderX, shoulderY, handX, handY (левая); правая зеркальна относительно 180
  _: [134, 184, 119, 308, 0, 0],
  lily: [152, 346, 138, 428, 0, 0],
};
export const handPt = (name: string, side: 'l' | 'r', a: number, k = 1): [number, number] => {
  const [sx0, sy, hx0, hy] = HAND[name.split('_')[0]] ?? HAND._;
  const sx = side === 'l' ? sx0 : 360 - sx0; const hx = side === 'l' ? hx0 : 360 - hx0;
  const vx = hx - sx, vy = (hy - sy) * k; const r = (a * Math.PI) / 180;
  return [sx + vx * Math.cos(r) - vy * Math.sin(r), sy + vx * Math.sin(r) + vy * Math.cos(r)];
};

/* ------------------------------ предметы в руках ------------------------------ */
export const hBox = (cx: number, cy: number, w = 118) => svgStr(
  <g stroke={O} strokeWidth="2.6" strokeLinejoin="round">
    <rect x={cx - w / 2} y={cy - w * 0.36} width={w} height={w * 0.72} rx="3" fill="#c89c64" />
    <rect x={cx - 9} y={cy - w * 0.36} width="18" height={w * 0.72} fill="#d9b27a" stroke="none" opacity=".8" />
    <text x={cx} y={cy + 8} textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize={w * 0.17} fill="#5a3d1c" stroke="none">TV 55"</text>
  </g>,
);
export const hCan = (cx: number, cy: number, rot = 0, s = 1) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="2">
    <rect x="-9" y="-17" width="18" height="34" rx="3" fill="#2f6db5" />
    <rect x="-9" y="-6" width="18" height="11" fill="#fbfaf5" strokeWidth="1" />
    <text x="0" y="3" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="7" fill="#c23b3b" stroke="none">BEER</text>
    <rect x="-7" y="-20" width="14" height="4" rx="1.5" fill="#c9ced6" strokeWidth="1.4" />
  </g>,
);
export const hBunny = (cx: number, cy: number, s = 0.32, rot = 0) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="6" strokeLinejoin="round">
    <ellipse cx="-30" cy="-170" rx="22" ry="70" fill="#f2e6ee" transform="rotate(-12 -30 -170)" />
    <ellipse cx="30" cy="-170" rx="22" ry="70" fill="#f2e6ee" transform="rotate(14 30 -170)" />
    <ellipse cx="-30" cy="-170" rx="9" ry="44" fill="#f5b6c8" stroke="none" transform="rotate(-12 -30 -170)" />
    <circle cx="0" cy="-80" r="56" fill="#f2e6ee" />
    <ellipse cx="0" cy="10" rx="64" ry="70" fill="#f2e6ee" />
    <circle cx="-20" cy="-88" r="7" fill={O} /><circle cx="20" cy="-88" r="7" fill={O} />
    <ellipse cx="0" cy="-72" rx="7" ry="5" fill="#f5b6c8" strokeWidth="3" />
    <rect x="-60" y="-30" width="120" height="16" rx="8" fill="#5bc0be" strokeWidth="4" />
  </g>,
);
/** жилет в руке (висит с кисти) */
export const hVest = (cx: number, cy: number) => svgStr(
  <g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="2.4" strokeLinejoin="round">
    <path d="M-34 0 Q0 -8 34 0 L42 120 Q0 130 -42 120 Z" fill="#d4ff3a" />
    <path d="M-12 -3 L0 30 L12 -3" fill="#b9a88a" />
    <path d="M-40 70 Q0 76 40 70 v10 Q0 86 -40 80 Z M-41 96 Q0 102 41 96 v10 Q0 112 -41 106 Z" fill="#dfe4ea" strokeWidth="1.6" />
  </g>,
);
/** куртка Даны в руке */
export const hCoat = (cx: number, cy: number) => svgStr(
  <g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="2.4" strokeLinejoin="round">
    <path d="M-30 0 Q0 -8 30 0 L44 150 Q0 160 -44 150 Z" fill="#8a3a37" />
    <path d="M-30 0 Q0 18 30 0 L26 14 Q0 30 -26 14 Z" fill="#efe4cf" />
    <path d="M0 10 V152" strokeWidth="1.6" />
  </g>,
);
/** телефон (экраном к камере или ребром) */
export const hPhone = (cx: number, cy: number, rot = 0, s = 1) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="2">
    <rect x="-9" y="-17" width="18" height="34" rx="3.5" fill="#1d1f24" />
    <rect x="-7" y="-14" width="14" height="27" rx="1.5" fill="#5b7fa8" strokeWidth="0" />
    <path d="M2 -14 L-3 -4 L3 2 L-1 13" stroke="#fff" strokeWidth=".8" opacity=".7" fill="none" />
  </g>,
);
export const hBottle = (cx: number, cy: number, rot = 0, s = 1) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="2">
    <path d="M-13 30 V-6 Q-13 -16 -5 -20 V-34 H5 V-20 Q13 -16 13 -6 V30 Z" fill="#a8641c" />
    <rect x="-11" y="-2" width="22" height="18" rx="1.5" fill="#f3e6c4" strokeWidth="1.2" />
    <text x="0" y="10" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="5" fill="#3a1d08" stroke="none">WHISKEY</text>
    <path d="M0 -20 q-9 -7 -9 -1 q0 5 9 1 q9 4 9 -1 q0 -6 -9 1z" fill="#e23b3b" strokeWidth="1.2" />
  </g>,
);
/** продукт со склада (банка/коробка) */
export const hItem = (cx: number, cy: number, kind: number, rot = 0) => {
  const it = [['#c23b3b', 'SOUP', 0], ['#3f8f4a', 'BEANS', 0], ['#ffd23f', 'CEREAL', 1], ['#e7a72a', 'SOUP', 0]][kind % 4] as [string, string, number];
  return svgStr(
    <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2">
      {it[2] ? <rect x="-14" y="-24" width="28" height="44" fill={it[0]} /> : <rect x="-11" y="-14" width="22" height="28" rx="3" fill={it[0]} />}
      <rect x={it[2] ? -14 : -11} y="-5" width={it[2] ? 28 : 22} height="10" fill="#fbfaf5" strokeWidth="1" />
      <text x="0" y="3" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="5.5" fill="#333" stroke="none">{it[1]}</text>
    </g>,
  );
};
/** планшет Карла (в руке, когда протягивает) */
export const hClipboard = (cx: number, cy: number, rot = 0) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2.2">
    <rect x="-30" y="-40" width="60" height="80" rx="4" fill="#a7825a" />
    <rect x="-24" y="-32" width="48" height="66" fill="#fbfaf5" strokeWidth="1.4" />
    <rect x="-10" y="-45" width="20" height="10" rx="2" fill="#b9c0c8" strokeWidth="1.8" />
    <g stroke="#8a8f96" strokeWidth="1.2"><path d="M-16 -20 H16 M-16 -12 H16 M-16 -4 H10 M-16 4 H16" /></g>
  </g>,
);
/** ручка */
export const hPen = (cx: number, cy: number, rot = 30) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.4"><rect x="-2" y="-26" width="4" height="26" fill="#2c4fa0" /><path d="M-2 0 L0 5 L2 0 Z" fill="#333" /></g>,
);
/** Карл: согнутая правая рука с телефоном у уха (вместо прямой) */
export const carlPhoneArm = () => svgStr(
  <g stroke={O} strokeWidth="2.6" strokeLinejoin="round">
    <path d="M222 176 C236 178 242 190 244 204 L250 246 Q252 256 244 258 L232 256 L226 214 Z" fill="url(#carlPolo)" />
    <path d="M249 218 Q238 224 227 222 L229 230 Q240 232 250 226 Z" fill="#6f757d" strokeWidth="2" />
    <path d="M232 256 Q246 260 248 250 L238 150 Q236 142 228 144 L222 150 Z" fill="url(#carlSkin)" />
    <g transform="translate(224,124) rotate(10)">
      <rect x="-8" y="-20" width="16" height="36" rx="3.5" fill="#1d1f24" strokeWidth="2" />
    </g>
    <path d="M220 146 Q214 132 222 122 Q232 116 238 126 L240 148 Q232 154 220 146 Z" fill="url(#carlSkin)" strokeWidth="2.2" />
    <path d="M224 128 L234 127 M223 135 L235 134 M224 142 L236 141" strokeWidth="1.3" />
  </g>,
);

/* ----------------------------------- ДЕКОРАЦИИ ----------------------------------- */
/** Прихожая/коридор: стена, входная дверь (открытие 0..1) */
export const Hallway: React.FC<{door?: number; outside?: React.ReactNode; closet?: number}> = ({door = 0, outside, closet}) => (
  <>
    <rect width="1080" height="1920" fill="#b9a88a" />
    {Array.from({length: 12}).map((_, i) => <rect key={i} x={i * 90} y="0" width="45" height="1500" fill="#b0a082" />)}
    <rect y="1480" width="1080" height="440" fill="#7b6a58" />
    <rect y="1470" width="1080" height="24" fill="#5e4a3a" />
    {Array.from({length: 6}).map((_, i) => <line key={i} x1={i * 200} y1="1494" x2={i * 200 - 220} y2="1920" stroke="#6a5a4a" strokeWidth="5" />)}
    {/* вешалка */}
    <rect x="80" y="560" width="300" height="36" rx="8" fill="#6b4f37" stroke={O} strokeWidth="7" />
    {[130, 230, 330].map((x) => <circle key={x} cx={x} cy="620" r="12" fill="#c9ced6" stroke={O} strokeWidth="5" />)}
    {closet === undefined ? null : null}
  </>
);
export const FrontDoor: React.FC<{open: number; outside?: React.ReactNode; x?: number}> = ({open, outside, x = 600}) => (
  <>
    <rect x={x - 20} y="480" width="400" height="1010" fill="#4a3a2c" stroke={O} strokeWidth="10" />
    <rect x={x} y="500" width="360" height="980" fill="#0e1628" />
    {outside}
    {/* полотно двери: петли справа, открывается внутрь кадра */}
    <g transform={`translate(${x + 360},0) scale(${Math.cos(open * 1.45)},1) translate(${-x - 360},0)`}>
      <rect x={x} y="500" width="360" height="980" fill="#7a3f36" stroke={O} strokeWidth="9" />
      <rect x={x + 40} y="560" width="280" height="380" fill="#6a352d" stroke={O} strokeWidth="5" />
      <rect x={x + 40} y="1000" width="280" height="420" fill="#6a352d" stroke={O} strokeWidth="5" />
      <circle cx={x + 50} cy="1000" r="18" fill="#d1b45a" stroke={O} strokeWidth="5" />
    </g>
  </>
);
/** Ночная улица за дверью */
export const OutsideNight: React.FC<{x?: number}> = ({x = 600}) => (
  <g>
    <rect x={x} y="500" width="360" height="980" fill="#1b2740" />
    <rect x={x} y="1250" width="360" height="230" fill="#dfe6ee" />
    {Array.from({length: 18}).map((_, i) => <circle key={i} cx={x + rand(i) * 360} cy={520 + rand(i + 4) * 700} r={3 + rand(i + 2) * 4} fill="#fff" opacity=".8" />)}
  </g>
);

/** Шкаф в спальне: левая створка открывается (0..1), внутри жилет на плечиках (если vest) */
export const Wardrobe: React.FC<{open: number; vest: boolean; x?: number}> = ({open, vest, x = 560}) => (
  <>
    <rect x={x} y="380" width="440" height="1110" fill="#6b4f37" stroke={O} strokeWidth="10" />
    <rect x={x + 20} y="400" width="400" height="1070" fill="#2a2018" />
    <rect x={x + 30} y="470" width="380" height="14" rx="7" fill="#c9ced6" stroke={O} strokeWidth="4" />
    {/* рубашки */}
    {[[x + 300, '#6b7f99'], [x + 360, '#9a3b2a']].map(([cx, c], i) => (
      <g key={i}><path d={`M${cx} 484 l-10 20`} stroke="#c9ced6" strokeWidth="5" /><path d={`M${(cx as number) - 40} 510 Q${cx} 495 ${(cx as number) + 40} 510 L${(cx as number) + 46} 900 H${(cx as number) - 46} Z`} fill={c as string} stroke={O} strokeWidth="6" /></g>
    ))}
    {vest ? (
      <g>
        <path d={`M${x + 160} 484 v18 l-60 14 h120 l-60 -14`} fill="none" stroke="#c9ced6" strokeWidth="6" />
        <path d={`M${x + 80} 520 Q${x + 160} 500 ${x + 240} 520 L${x + 262} 900 Q${x + 160} 920 ${x + 58} 900 Z`} fill="#d4ff3a" stroke={O} strokeWidth="7" />
        <path d={`M${x + 135} 512 L${x + 160} 600 L${x + 185} 512`} fill="#2a2018" stroke={O} strokeWidth="6" />
        {[740, 820].map((y) => <path key={y} d={`M${x + 64} ${y} Q${x + 160} ${y + 12} ${x + 256} ${y} v24 Q${x + 160} ${y + 36} ${x + 64} ${y + 24} Z`} fill="#dfe4ea" stroke={O} strokeWidth="5" />)}
        <rect x={x + 180} y="620" width="62" height="40" rx="5" fill="#fff" stroke={O} strokeWidth="4" /><rect x={x + 180} y="620" width="62" height="12" fill="#1d3a6b" />
      </g>
    ) : null}
    {/* створки */}
    <g transform={`translate(${x},0) scale(${Math.cos(open * 1.4)},1) translate(${-x},0)`}>
      <rect x={x} y="380" width="220" height="1110" fill="#8a6b4c" stroke={O} strokeWidth="9" />
      <rect x={x + 30} y="430" width="160" height="1000" fill="none" stroke="#6b4f37" strokeWidth="8" />
      <rect x={x + 190} y="880" width="14" height="80" rx="6" fill="#d1b45a" stroke={O} strokeWidth="4" />
    </g>
    <g>
      <rect x={x + 220} y="380" width="220" height="1110" fill="#8a6b4c" stroke={O} strokeWidth="9" />
      <rect x={x + 250} y="430" width="160" height="1000" fill="none" stroke="#6b4f37" strokeWidth="8" />
      <rect x={x + 236} y="880" width="14" height="80" rx="6" fill="#d1b45a" stroke={O} strokeWidth="4" />
    </g>
  </>
);
export const BedroomWall: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#9fa8b8" />
    {Array.from({length: 10}).map((_, i) => <rect key={i} x={i * 120} y="0" width="60" height="1500" fill="#97a0b0" />)}
    <rect y="1480" width="1080" height="440" fill="#6e5a48" />
    <rect y="1470" width="1080" height="24" fill="#5e4a3a" />
    <rect x="60" y="560" width="300" height="240" fill="#2b3a5a" stroke={O} strokeWidth="9" />
    <line x1="210" y1="560" x2="210" y2="800" stroke={O} strokeWidth="6" />
    {Array.from({length: 8}).map((_, i) => <circle key={i} cx={80 + rand(i) * 260} cy={580 + rand(i + 3) * 200} r="4" fill="#fff" opacity=".8" />)}
  </>
);

/** Улица сбоку: дома за дорогой, тротуар, дорога. houseX — дом Рэя. */
export const RoadSide: React.FC<{dawn?: boolean}> = ({dawn}) => (
  <>
    <defs><linearGradient id="rsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dawn ? '#f2b48a' : '#1a2440'} /><stop offset="1" stopColor={dawn ? '#fbe3c4' : '#3a4a6a'} /></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#rsky)" />
    {/* дом Рэя */}
    <path d="M60 760 L330 560 L600 760 Z" fill="#5e4a44" stroke={O} strokeWidth="8" />
    <path d="M60 760 L330 560 L600 760 l-20 8 L330 590 L80 768z" fill="#f3f6f9" />
    <rect x="90" y="760" width="480" height="430" fill="#a3b0a0" stroke={O} strokeWidth="8" />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1="90" y1={800 + i * 56} x2="570" y2={800 + i * 56} stroke="#8e9b8b" strokeWidth="4" />)}
    <rect x="360" y="900" width="130" height="290" fill="#7a3f36" stroke={O} strokeWidth="7" />
    <rect x="140" y="860" width="150" height="130" fill={dawn ? '#f6e7c8' : '#ffe7a8'} stroke={O} strokeWidth="7" />
    <line x1="215" y1="860" x2="215" y2="990" stroke={O} strokeWidth="5" />
    <circle cx="510" cy="880" r="9" fill="#ffe7a8" />
    {/* дом соседки */}
    <path d="M660 780 L890 600 L1120 780 Z" fill="#6b5a66" stroke={O} strokeWidth="8" />
    <rect x="690" y="780" width="420" height="410" fill="#c9b49a" stroke={O} strokeWidth="8" />
    <rect x="760" y="870" width="140" height="140" fill={dawn ? '#f6e7c8' : '#ffd98a'} stroke={O} strokeWidth="7" />
    <path d="M770 880 q40 30 0 120 M890 880 q-40 30 0 120" fill="#d77b8c" stroke={O} strokeWidth="4" />
    {/* сугробы, тротуар, дорога */}
    <path d="M0 1190 q270 -30 540 0 q270 30 540 0 v60 h-1080z" fill="#eef3f8" />
    <rect y="1250" width="1080" height="70" fill="#b9c0c8" stroke={O} strokeWidth="6" />
    <rect y="1320" width="1080" height="600" fill="#3a3f48" />
    <path d="M0 1600 H1080" stroke="#e9e2d2" strokeWidth="14" strokeDasharray="90 70" />
    <path d="M0 1330 q200 10 400 0 q300 -10 680 6" stroke="#dfe6ee" strokeWidth="18" fill="none" opacity=".5" />
  </>
);

/** Пикап сбоку (смотрит влево). Координаты: (x,y) — земля под серединой, s — масштаб.
 *  glass — стекло водителя (1 поднято, 0 опущено). Персонаж в кабине рисуется ДО и обрезается pickupWin. */
export const PickupSide: React.FC<{x: number; y: number; s?: number; glass?: number; wheel?: number; lights?: boolean}> = ({x, y, s = 1, glass = 1, wheel = 0, lights = true}) => (
  <g transform={`translate(${x - 500 * s},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
    {lights ? <path d="M20 -260 L-700 -330 L-700 -110 Z" fill="#fff6c8" opacity=".22" stroke="none" /> : null}
    <path fillRule="evenodd" strokeWidth="9" fill="#9a3b2a"
      d="M20 -120 L24 -270 Q30 -320 80 -326 L330 -336 L430 -560 Q440 -572 460 -572 L640 -572 Q660 -572 662 -550 L668 -346 L990 -346 L996 -120 Z
         M448 -540 L624 -540 L630 -366 L372 -366 Z" />
    {/* стекло */}
    <path d={`M448 ${-540 + (1 - glass) * 174} L624 ${-540 + (1 - glass) * 174} L630 -366 L372 -366 Z`} fill="#9fc0dc" opacity={glass > 0.02 ? 0.45 : 0} strokeWidth="0" />
    <path d="M448 -540 L624 -540 L630 -366 L372 -366 Z" fill="none" strokeWidth="9" />
    <path d={`M${448 + (1 - glass) * 0} ${-540 + (1 - glass) * 174} L624 ${-540 + (1 - glass) * 174}`} strokeWidth="5" opacity={glass > 0.02 ? 1 : 0} />
    {/* дверь, ручка, зеркало */}
    <path d="M372 -366 L360 -150 L660 -150 L668 -346" fill="none" strokeWidth="6" />
    <rect x="600" y="-320" width="46" height="14" rx="6" fill="#c9ced6" strokeWidth="5" />
    <path d="M372 -400 l-46 -10 v46 l46 6z" fill="#7a2f22" strokeWidth="6" />
    {/* кузов */}
    <path d="M668 -346 L990 -346" strokeWidth="9" />
    <rect x="680" y="-370" width="300" height="24" fill="#7a2f22" strokeWidth="6" />
    <path d="M140 -230 q60 20 120 -8 M760 -240 q80 -20 150 6" stroke="#6b4a2a" strokeWidth="14" fill="none" opacity=".7" />
    {/* фары */}
    <rect x="22" y="-276" width="34" height="46" rx="10" fill={lights ? '#fff6c8' : '#d8d2b0'} strokeWidth="6" />
    <rect x="972" y="-300" width="26" height="50" rx="6" fill="#e23b3b" strokeWidth="6" />
    <rect x="0" y="-150" width="70" height="40" rx="12" fill="#8c8f94" strokeWidth="7" />
    <rect x="950" y="-150" width="70" height="40" rx="12" fill="#8c8f94" strokeWidth="7" />
    {/* колёса */}
    {[200, 800].map((wx) => (
      <g key={wx}>
        <path d={`M${wx - 110} -120 A110 110 0 0 1 ${wx + 110} -120 Z`} fill="#1b1b1e" strokeWidth="7" />
        <g transform={`translate(${wx},-70) rotate(${wheel})`}>
          <circle r="78" fill="#1b1b1e" strokeWidth="8" /><circle r="38" fill="#8c8f94" strokeWidth="6" />
          {[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={24 * Math.cos((a * Math.PI) / 180)} cy={24 * Math.sin((a * Math.PI) / 180)} r="5" fill={O} stroke="none" />)}
        </g>
      </g>
    ))}
  </g>
);
/** окно водителя в координатах экрана (для CSS clip-path) */
export const pickupWin = (x: number, y: number, s = 1) => {
  const pts = [[448, -540], [624, -540], [630, -366], [372, -366]].map(([u, v]) => `${x - 500 * s + u * s}px ${y + v * s}px`);
  return `polygon(${pts.join(',')})`;
};

/** Белый фургон сбоку (смотрит вправо): сдвижная дверь (open 0..1) */
export const VanSide: React.FC<{x: number; y: number; s?: number; open?: number; wheel?: number; lights?: boolean}> = ({x, y, s = 1, open = 0, wheel = 0, lights}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
    <path d="M-460 -120 L-460 -560 Q-460 -600 -420 -600 L250 -600 Q300 -600 330 -540 L430 -360 Q460 -330 460 -280 L460 -120 Z" fill="#eef0f2" strokeWidth="9" />
    <path d="M262 -570 L320 -540 L400 -380 L262 -380 Z" fill="#9fc0dc" strokeWidth="7" />
    <rect x="-300" y="-560" width="420" height="420" fill="#14161a" strokeWidth="7" />
    <g transform={`translate(${open * 400},0)`}><rect x="-300" y="-560" width="420" height="420" fill="#e2e5e8" strokeWidth="7" /><rect x="70" y="-370" width="30" height="12" rx="5" fill="#8c8f94" strokeWidth="4" /></g>
    <rect x="-470" y="-160" width="60" height="44" rx="8" fill={lights ? '#ff3b30' : '#a33'} strokeWidth="6" />
    <rect x="430" y="-260" width="34" height="40" rx="8" fill={lights ? '#fff6c8' : '#d8d2b0'} strokeWidth="6" />
    {[-300, 300].map((wx) => (
      <g key={wx}><path d={`M${wx - 100} -120 A100 100 0 0 1 ${wx + 100} -120 Z`} fill="#1b1b1e" strokeWidth="7" />
        <g transform={`translate(${wx},-66) rotate(${wheel})`}><circle r="70" fill="#1b1b1e" strokeWidth="8" /><circle r="32" fill="#c9ced6" strokeWidth="6" /><path d="M-30 0 H30 M0 -30 V30" stroke="#555" strokeWidth="6" /></g></g>
    ))}
  </g>
);

/** Окно соседки на фасаде (крупный план стены): человек рисуется ДО, обрезается winClip */
export const NeighborWall: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#c9b49a" />
    {Array.from({length: 26}).map((_, i) => <line key={i} x1="0" y1={i * 76} x2="1080" y2={i * 76} stroke="#b39e84" strokeWidth="6" />)}
    <path d="M-40 180 L1120 180 L1120 60 L-40 60 Z" fill="#6b5a66" stroke={O} strokeWidth="9" />
    <path d="M-40 180 H1120 v40 H-40z" fill="#f3f6f9" />
    <rect x="200" y="1500" width="680" height="420" fill="#eef3f8" />
  </>
);
export const WIN = {x: 250, y: 520, w: 580, h: 640};
export const NeighborWindowFrame: React.FC = () => (
  <>
    <path fillRule="evenodd" d={`M-10 -10 H1090 V1930 H-10 Z M${WIN.x} ${WIN.y} h${WIN.w} v${WIN.h} h${-WIN.w} Z`} fill="none" />
    {/* ставни */}
    <rect x={WIN.x - 150} y={WIN.y - 10} width="120" height={WIN.h + 20} fill="#5e7a6e" stroke={O} strokeWidth="7" />
    <rect x={WIN.x + WIN.w + 30} y={WIN.y - 10} width="120" height={WIN.h + 20} fill="#5e7a6e" stroke={O} strokeWidth="7" />
    {Array.from({length: 10}).map((_, i) => <g key={i}><line x1={WIN.x - 140} y1={WIN.y + 20 + i * 62} x2={WIN.x - 40} y2={WIN.y + 30 + i * 62} stroke="#4a6358" strokeWidth="6" /><line x1={WIN.x + WIN.w + 40} y1={WIN.y + 20 + i * 62} x2={WIN.x + WIN.w + 140} y2={WIN.y + 30 + i * 62} stroke="#4a6358" strokeWidth="6" /></g>)}
    {/* шторы внутри */}
    <path d={`M${WIN.x} ${WIN.y} q90 120 10 ${WIN.h} h-10z M${WIN.x + WIN.w} ${WIN.y} q-90 120 -10 ${WIN.h} h10z`} fill="#d77b8c" stroke={O} strokeWidth="5" />
    <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="none" stroke="#f3f6f9" strokeWidth="28" />
    <rect x={WIN.x - 14} y={WIN.y - 14} width={WIN.w + 28} height={WIN.h + 28} fill="none" stroke={O} strokeWidth="7" />
    <rect x={WIN.x + 14} y={WIN.y + 14} width={WIN.w - 28} height={WIN.h - 28} fill="none" stroke={O} strokeWidth="5" />
    <rect x={WIN.x - 40} y={WIN.y + WIN.h + 6} width={WIN.w + 80} height="44" fill="#e9e2d2" stroke={O} strokeWidth="7" />
    <rect x={WIN.x - 20} y={WIN.y + WIN.h + 50} width={WIN.w + 40} height="140" fill="#7a5c3e" stroke={O} strokeWidth="6" />
    {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={WIN.x + 60 + i * 150} cy={WIN.y + WIN.h + 50} rx="60" ry="26" fill="#eef3f8" />)}
  </>
);

/** Склад снаружи, ночь */
export const WarehouseExt: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#141b2e" />
    {Array.from({length: 30}).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 1) * 500} r={1.5 + rand(i + 2) * 2.5} fill="#fff" opacity=".7" />)}
    <rect x="-20" y="520" width="1120" height="760" fill="#56657a" stroke={O} strokeWidth="9" />
    {Array.from({length: 28}).map((_, i) => <rect key={i} x={i * 40} y="520" width="18" height="760" fill="#4b596c" />)}
    <rect x="200" y="580" width="680" height="130" rx="10" fill="#1d3a6b" stroke={O} strokeWidth="8" />
    <text x="540" y="665" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="66" fill="#fff" letterSpacing="3">NORTHSTAR ★</text>
    <text x="540" y="698" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="24" fill="#9fc3ff" letterSpacing="8">LOGISTICS</text>
    {[60, 760].map((x, i) => (
      <g key={x}><rect x={x} y="800" width="260" height="480" fill="#7d8794" stroke={O} strokeWidth="8" />
        {Array.from({length: 10}).map((_, k) => <line key={k} x1={x} y1={830 + k * 44} x2={x + 260} y2={830 + k * 44} stroke="#5c6573" strokeWidth="6" />)}
        <text x={x + 130} y="790" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#ffd23f">{i ? 9 : 7}</text></g>
    ))}
    {/* вход */}
    <rect x="450" y="960" width="180" height="320" fill="#2b3340" stroke={O} strokeWidth="8" />
    <rect x="470" y="980" width="140" height="160" fill="#ffe08a" opacity=".85" />
    <path d="M440 940 h200 l-20 -30 h-160z" fill="#3a4250" stroke={O} strokeWidth="6" />
    <path d="M470 960 L380 1280 H700 L610 960 Z" fill="#ffe08a" opacity=".12" />
    <rect y="1280" width="1080" height="640" fill="#33373e" />
    {[0, 1, 2, 3].map((i) => <path key={i} d={`M${120 + i * 260} 1300 L${40 + i * 300} 1920`} stroke="#e9e2d2" strokeWidth="10" />)}
    <rect x="960" y="700" width="22" height="600" fill="#555" stroke={O} strokeWidth="5" />
    <path d="M940 700 h60 l-10 30 h-40z" fill="#2a2f38" stroke={O} strokeWidth="5" />
    <path d="M950 730 L860 1300 H1080 L990 730 Z" fill="#ffe08a" opacity=".1" />
  </>
);

/** Стопка из 48 коробок (6×8) у дока; count — сколько уже пересчитано (подсветка и номера) */
export const BoxWall: React.FC<{x: number; y: number; count: number; s?: number}> = ({x, y, count, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    {Array.from({length: 48}).map((_, i) => {
      const c = i % 8, r = Math.floor(i / 8); const bx = c * 80, by = -(r + 1) * 64;
      const done = i < count;
      return (
        <g key={i}>
          <rect x={bx} y={by} width="78" height="62" fill={done ? '#e2bb80' : '#c89c64'} stroke={O} strokeWidth="4" />
          <rect x={bx + 32} y={by} width="14" height="62" fill="#d9b27a" opacity=".8" />
          {done ? <text x={bx + 39} y={by + 42} textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#1d3a6b">{i + 1}</text> : null}
        </g>
      );
    })}
    <rect x="-8" y="0" width="656" height="20" fill="#a9824f" stroke={O} strokeWidth="5" />
  </g>
);

/** Офис Карла через окно с рампы (стена склада со стеклянным окном) */
export const OfficeFromFloor: React.FC<{children?: React.ReactNode}> = ({children}) => (
  <>
    <rect width="1080" height="1920" fill="#56657a" />
    {Array.from({length: 28}).map((_, i) => <rect key={i} x={i * 40} y="0" width="18" height="1300" fill="#4b596c" />)}
    <rect x="160" y="420" width="760" height="560" fill="#5b5a4f" stroke={O} strokeWidth="12" />
    {children}
    <rect x="300" y="330" width="480" height="70" rx="8" fill="#fbfaf5" stroke={O} strokeWidth="6" />
    <text x="540" y="380" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#1d3a6b">SHIFT LEAD</text>
    <rect y="1300" width="1080" height="620" fill="#8a8f94" />
    <path d="M0 1300 H1080" stroke={O} strokeWidth="8" />
  </>
);
export const OFFWIN = 'inset(426px 166px 946px 166px)';
export const OfficeGlass: React.FC = () => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <rect x="160" y="420" width="760" height="560" fill="#9fc0dc" opacity=".12" />
    <path d="M200 440 L420 960 M260 440 L470 960" stroke="#fff" strokeWidth="12" opacity=".12" />
    <rect x="160" y="420" width="760" height="560" fill="none" stroke={O} strokeWidth="14" />
    <line x1="540" y1="420" x2="540" y2="980" stroke={O} strokeWidth="9" />
  </svg>
);
/** Стол в офисе (передний план внутри окна): журнал, кофе */
export const OfficeDesk: React.FC<{y?: number; log?: boolean}> = ({y = 860, log = true}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
    <rect x="140" y={y} width="800" height="40" fill="#7a5c3e" stroke={O} strokeWidth="7" />
    <rect x="140" y={y + 40} width="800" height="300" fill="#5e4630" />
    {log ? <g transform={`translate(560,${y + 2}) rotate(-3)`}><path d="M-110 0 L-90 -26 H90 L110 0 Z" fill="#fbfaf5" stroke={O} strokeWidth="5" /><line x1="0" y1="-26" x2="0" y2="0" stroke="#bbb" strokeWidth="4" /><text x="-50" y="-8" textAnchor="middle" fontFamily="PatrickHand" fontSize="16" fill="#c23b3b">8 cs DMG</text></g> : null}
    <g transform={`translate(330,${y})`}><rect x="-22" y="-46" width="44" height="48" rx="6" fill="#e9e2d2" stroke={O} strokeWidth="5" /></g>
  </svg>
);

/** Рэй спит за кухонным столом — вид сбоку. blanket 0..1 — укрыт пледом; bunny — заяц рядом */
export const SleepSide: React.FC<{breath: number; blanket?: number; bunny?: number; smile?: boolean; noHead?: boolean}> = ({breath, blanket = 0, bunny = 0, smile, noHead}) => {
  const b = breath * 6;
  return (
    <g stroke={O} strokeLinejoin="round" strokeLinecap="round">
      {/* стул */}
      <rect x="140" y="1180" width="30" height="460" fill="#6b4f37" strokeWidth="7" />
      <rect x="150" y="1440" width="260" height="34" fill="#8a6b4c" strokeWidth="7" />
      <rect x="380" y="1474" width="26" height="170" fill="#6b4f37" strokeWidth="6" /><rect x="160" y="1474" width="26" height="170" fill="#6b4f37" strokeWidth="6" />
      {/* ноги (брюки) */}
      <path d="M210 1440 Q300 1420 420 1430 L520 1440 L540 1640 L500 1645 L480 1480 L260 1478 Z" fill="#6a7078" strokeWidth="8" />
      <path d="M500 1630 h80 q16 0 16 14 v14 h-100z" fill="#46494e" strokeWidth="7" />
      {/* спина и плечи — дугой к столу */}
      <g transform={`translate(0,${-b})`}>
        <path d="M200 1450 Q170 1260 300 1130 Q420 1040 560 1060 L600 1130 Q470 1140 400 1220 Q330 1300 330 1450 Z" fill="#f0eee8" strokeWidth="8" />
        <path d="M220 1440 Q196 1270 304 1160 L330 1180 Q250 1280 262 1440 Z" fill="#d4ff3a" strokeWidth="6" />
        <path d="M238 1300 l34 6 M232 1360 l36 4" stroke="#dfe4ea" strokeWidth="10" />
        {/* шея и голова на руках */}
        <path d="M540 1060 Q580 1040 620 1060 L630 1110 L560 1120 Z" fill="#e2b391" strokeWidth="7" />
        {noHead ? null : <>
        <ellipse cx="660" cy="1080" rx="92" ry="80" fill="#e2b391" strokeWidth="8" />
        <path d="M580 1040 Q600 960 690 990 Q760 1000 752 1070 Q720 1010 650 1030 Q610 1040 580 1060 Z" fill="#3a2a1e" strokeWidth="7" />
        <path d={smile ? 'M672 1112 q16 14 34 0' : 'M676 1114 q14 4 28 0'} fill="none" strokeWidth="5" />
        <path d="M676 1072 q12 8 24 0" fill="none" strokeWidth="5" />
        <ellipse cx="640" cy="1084" rx="18" ry="22" fill="#d49e78" strokeWidth="5" />
        </>}
        {/* предплечья под головой */}
        <path d="M560 1150 Q640 1124 800 1150 L806 1190 Q650 1178 560 1192 Z" fill="#e2b391" strokeWidth="7" />
        <ellipse cx="808" cy="1168" rx="26" ry="22" fill="#e2b391" strokeWidth="6" />
      </g>
      {/* стол сбоку */}
      <rect x="520" y="1192" width="560" height="40" fill="#a7825a" strokeWidth="8" />
      <rect x="980" y="1232" width="36" height="420" fill="#8a6b4c" strokeWidth="6" />
      <rect x="560" y="1232" width="36" height="420" fill="#8a6b4c" strokeWidth="6" />
      {/* еда на столе */}
      {[[900, '#c23b3b', 'SOUP'], [970, '#3f8f4a', 'BEANS']].map(([x, c, t], i) => (
        <g key={i} transform={`translate(${x},1192)`}><rect x="-30" y="-74" width="60" height="74" rx="8" fill={c as string} strokeWidth="5" /><rect x="-30" y="-52" width="60" height="28" fill="#fbfaf5" strokeWidth="2" /><text x="0" y="-32" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="14" fill="#333" stroke="none">{t}</text></g>
      ))}
      <g transform="translate(1040,1192)"><rect x="-34" y="-150" width="68" height="150" fill="#ffd23f" strokeWidth="6" /><text x="0" y="-70" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="16" fill="#fff" stroke={O} strokeWidth=".8">CEREAL</text></g>
      {bunny > 0 ? <g opacity={Math.min(1, bunny * 3)} transform={`translate(${820},${1190 - (1 - bunny) * 200}) scale(.55)`}>
        <ellipse cx="-30" cy="-170" rx="22" ry="70" fill="#f2e6ee" strokeWidth="6" transform="rotate(-12 -30 -170)" />
        <ellipse cx="30" cy="-170" rx="22" ry="70" fill="#f2e6ee" strokeWidth="6" transform="rotate(14 30 -170)" />
        <circle cx="0" cy="-80" r="56" fill="#f2e6ee" strokeWidth="6" /><ellipse cx="0" cy="10" rx="64" ry="70" fill="#f2e6ee" strokeWidth="6" />
        <circle cx="-20" cy="-88" r="7" fill={O} /><circle cx="20" cy="-88" r="7" fill={O} />
        <rect x="-60" y="-30" width="120" height="16" rx="8" fill="#5bc0be" strokeWidth="4" />
      </g> : null}
      {/* плед на спине */}
      {blanket > 0 ? (
        <g opacity={Math.min(1, blanket * 4)} transform={`translate(${(1 - blanket) * 160},${-(1 - blanket) * 260 - b})`}>
          <path d="M180 1470 Q150 1270 290 1130 Q400 1040 560 1050 L600 1150 Q470 1160 410 1240 Q350 1320 360 1480 Z" fill="#8e5aa8" strokeWidth="8" />
          {[0, 1, 2, 3].map((i) => <path key={i} d={`M${200 + i * 30} ${1460 - i * 20} Q${240 + i * 60} ${1200 - i * 30} ${380 + i * 50} ${1110 - i * 10}`} stroke="#a974c2" strokeWidth="16" fill="none" />)}
          {[0, 1, 2, 3, 4, 5].map((i) => <line key={i} x1={190 + i * 32} y1={1470 + i * 2} x2={186 + i * 32} y2={1500 + i * 2} stroke="#6e4386" strokeWidth="6" />)}
        </g>
      ) : null}
    </g>
  );
};

/** Плед в руках (держат за верхний край) — экранные координаты */
export const HeldBlanket: React.FC<{x: number; y: number; w: number; drop?: number}> = ({x, y, w, drop = 0}) => (
  <g transform={`translate(${x},${y})`} stroke={O} strokeLinejoin="round">
    <path d={`M${-w / 2} 0 Q0 ${-16} ${w / 2} 0 L${w / 2 + 30} ${520 - drop * 300} Q0 ${560 - drop * 300} ${-w / 2 - 30} ${520 - drop * 300} Z`} fill="#8e5aa8" strokeWidth="9" />
    {Array.from({length: 6}).map((_, i) => <line key={i} x1={-w / 2 + 20 + i * (w / 6)} y1="10" x2={-w / 2 + 10 + i * (w / 6) + (i - 2.5) * 10} y2={510 - drop * 300} stroke="#a974c2" strokeWidth="20" />)}
    {Array.from({length: 3}).map((_, i) => <path key={i} d={`M${-w / 2 - 6} ${120 + i * 130 - drop * i * 80} Q0 ${100 + i * 130 - drop * i * 80} ${w / 2 + 6} ${120 + i * 130 - drop * i * 80}`} stroke="#6e4386" strokeWidth="12" fill="none" />)}
  </g>
);

/** Совещание в памяти Гранта: стол, силуэты директоров */
export const BoardRoom: React.FC = () => (
  <g>
    <rect x="-40" y="1380" width="1160" height="80" fill="#3a2a1e" stroke={O} strokeWidth="9" />
    <rect x="-40" y="1460" width="1160" height="460" fill="#2a1e14" />
    {[[120, 1290, 1], [320, 1300, 0.95], [800, 1300, 0.95], [990, 1290, 1]].map(([x, y, s], i) => (
      <g key={i} transform={`translate(${x},${y}) scale(${s})`} fill="#1c1a22" stroke={O} strokeWidth="6">
        <circle cx="0" cy="-150" r="58" /><path d="M-100 100 Q-100 -70 0 -80 Q100 -70 100 100 Z" />
      </g>
    ))}
    {[200, 880].map((x) => <rect key={x} x={x - 30} y="1330" width="60" height="50" rx="6" fill="#e9e2d2" stroke={O} strokeWidth="5" />)}
  </g>
);
