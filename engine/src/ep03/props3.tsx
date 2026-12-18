import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {rand} from '../lib/anim';
import {svgStr} from '../ep02/props2';
import {S} from '../ep02/sets';

/* Декорации и предметы Ep3 «The Shovel». Все сцены в координатах кадра 1080×1920. */
const O = '#262421';
const SNOW = '#eef3f8', SNOW2 = '#d7e1eb';

/* ------------------------------ УЛИЦА ПОСЛЕ СНЕГОПАДА ------------------------------ */
/** Машина под снегом: белый горб, снизу полоска цвета кузова, зеркало и колесо */
export const BuriedCar: React.FC<{x: number; y: number; s?: number; c?: string; dig?: number}> = ({x, y, s = 1, c = '#b8322f', dig = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <path d="M-230 0 Q-240 -60 -200 -90 L-120 -110 Q-60 -190 40 -190 Q130 -188 170 -110 L220 -90 Q250 -60 240 0 Z" fill={c} stroke={O} strokeWidth="8" />
    <path d="M-110 -110 Q-60 -170 30 -172 Q110 -170 150 -110 Z" fill="#8fb4d4" stroke={O} strokeWidth="6" opacity={0.4 + dig * 0.6} />
    <circle cx="-140" cy="0" r="42" fill="#2a2a2e" stroke={O} strokeWidth="7" /><circle cx="150" cy="0" r="42" fill="#2a2a2e" stroke={O} strokeWidth="7" />
    {/* снежная шапка (уменьшается при откапывании) */}
    <path d={`M-250 ${10 - dig * 40} Q-260 -110 -180 -150 Q-80 -260 40 -262 Q170 -255 230 -150 Q275 -100 255 ${10 - dig * 40} Z`} fill={SNOW} stroke={O} strokeWidth="7" opacity={1 - dig * 0.75} />
    <path d="M-200 -140 q60 -30 120 -10 M60 -230 q60 0 110 40" stroke={SNOW2} strokeWidth="10" fill="none" opacity={1 - dig} />
    <rect x="-250" y="-6" width="500" height="40" fill={SNOW} stroke="none" />
  </g>
);
/** Сосед с лопатой (простая фигура, не риг). phase — фаза копания (циклы), broken — лопата сломана */
export const Shoveler: React.FC<{x: number; y: number; s?: number; phase?: number; coat?: string; hat?: string; flip?: boolean; broken?: boolean; mad?: boolean}> = ({x, y, s = 1, phase = 0, coat = '#3f6fa8', hat = '#c23b3b', flip, broken, mad}) => {
  const a = Math.sin(phase * Math.PI * 2); const bend = 10 + a * 12;
  return (
    <g transform={`translate(${x},${y}) scale(${flip ? -s : s},${s})`} stroke={O} strokeWidth="6" strokeLinejoin="round">
      <ellipse cx="0" cy="0" rx="70" ry="14" fill="#000" opacity=".12" stroke="none" />
      <rect x="-34" y="-130" width="26" height="130" rx="10" fill="#3a3f48" /><rect x="8" y="-130" width="26" height="130" rx="10" fill="#3a3f48" />
      <g transform={`rotate(${bend} 0 -130)`}>
        <path d="M-56 -130 Q-64 -260 0 -270 Q64 -260 56 -130 Z" fill={coat} />
        <path d="M-50 -200 H50" stroke={O} strokeWidth="4" opacity=".5" />
        <circle cx="0" cy="-310" r="42" fill="#e8c4a2" />
        <path d="M-44 -318 Q-40 -372 0 -374 Q40 -372 44 -318 Z" fill={hat} />
        <circle cx="0" cy="-378" r="12" fill="#fff" />
        <circle cx="16" cy="-308" r="4" fill={O} stroke="none" />
        {mad ? <path d="M6 -326 l20 6" strokeWidth="5" /> : null}
        <path d={mad ? 'M10 -288 q10 -6 20 0' : 'M10 -290 q10 6 20 0'} strokeWidth="4" fill="none" />
        {/* руки и лопата */}
        <g transform={`rotate(${-30 - a * 25} 10 -230)`}>
          <path d="M10 -230 L80 -170" strokeWidth="22" stroke={coat} />
          <path d="M10 -230 L80 -170" strokeWidth="6" fill="none" />
          <line x1="40" y1="-260" x2={broken ? 120 : 160} y2={broken ? -110 : -60} stroke="#8a6b4c" strokeWidth="12" />
          {broken ? null : <path d="M140 -90 l70 30 l-20 50 l-70 -30 z" fill="#c9ced6" />}
        </g>
      </g>
    </g>
  );
};
/** Улица днём после снегопада. plowed — расчищенная часть дорожки Patterson (0..1) */
export const StreetDay: React.FC<{plowed?: number; ours?: number}> = ({plowed = 0, ours = 0}) => (
  <>
    <defs><linearGradient id="sdsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b9c7d8" /><stop offset="1" stopColor="#e9eef4" /></linearGradient></defs>
    <rect width="1080" height="1920" fill="url(#sdsky)" />
    {/* дальние дома */}
    {[[-60, 640, '#8d7b86'], [930, 650, '#7f8f8a']].map(([x, y, c], i) => (
      <g key={i}><rect x={x as number} y={y as number} width="220" height="200" fill={c as string} stroke={O} strokeWidth="6" /><path d={`M${(x as number) - 20} ${y} l130 -90 l130 90z`} fill={SNOW} stroke={O} strokeWidth="6" /></g>
    ))}
    {/* дом Рэя */}
    <path d="M40 820 L320 600 L600 820 Z" fill="#5e4a44" stroke={O} strokeWidth="8" />
    <path d="M30 826 L320 588 L610 826 L560 830 L320 640 L80 830 Z" fill={SNOW} stroke={O} strokeWidth="6" />
    <rect x="70" y="820" width="500" height="420" fill="#a3b0a0" stroke={O} strokeWidth="8" />
    {Array.from({length: 7}).map((_, i) => <line key={i} x1="70" y1={860 + i * 54} x2="570" y2={860 + i * 54} stroke="#8e9b8b" strokeWidth="4" />)}
    <rect x="360" y="960" width="130" height="280" fill="#7a3f36" stroke={O} strokeWidth="7" />
    <rect x="120" y="920" width="160" height="130" fill="#ffe7a8" stroke={O} strokeWidth="7" /><line x1="200" y1="920" x2="200" y2="1050" stroke={O} strokeWidth="5" />
    {/* дом Patterson */}
    <path d="M630 840 L870 650 L1110 840 Z" fill="#6b5a66" stroke={O} strokeWidth="8" />
    <path d="M620 846 L870 638 L1120 846 L1080 850 L870 688 L660 850 Z" fill={SNOW} stroke={O} strokeWidth="6" />
    <rect x="660" y="840" width="440" height="400" fill="#c9b49a" stroke={O} strokeWidth="8" />
    <rect x="720" y="920" width="150" height="140" fill="#ffd98a" stroke={O} strokeWidth="7" />
    <path d="M730 930 q40 30 0 120 M860 930 q-40 30 0 120" fill="#d77b8c" stroke={O} strokeWidth="4" />
    <rect x="930" y="980" width="110" height="260" fill="#5e7a6e" stroke={O} strokeWidth="7" />
    {/* сугробы во дворах */}
    <path d="M0 1240 q140 -90 300 -40 q150 -60 300 10 q160 -80 300 -20 q100 -40 180 0 V1420 H0 Z" fill={SNOW} stroke={O} strokeWidth="7" />
    {/* дорожка Рэя (расчищается) */}
    {ours > 0 ? <path d={`M385 1240 h100 l${20 + ours * 30} ${180 * ours} h${-140 - ours * 60} z`} fill="#8e959e" stroke={O} strokeWidth="5" /> : null}
    {/* дорожка Patterson */}
    {plowed > 0 ? <path d={`M940 1240 h100 l${30 * plowed} ${180 * plowed} h${-130 - 60 * plowed} z`} fill="#8e959e" stroke={O} strokeWidth="5" /> : null}
    {/* почтовые ящики */}
    {[300, 900].map((x) => <g key={x}><rect x={x - 6} y="1250" width="12" height="120" fill="#5a5a5a" /><rect x={x - 40} y="1210" width="80" height="50" rx="20" fill="#2f5fa8" stroke={O} strokeWidth="5" /><path d={`M${x - 46} 1214 q46 -36 92 0`} fill={SNOW} stroke={O} strokeWidth="4" /></g>)}
    {/* тротуар и дорога под снегом */}
    <rect y="1420" width="1080" height="500" fill={SNOW} />
    <path d="M0 1430 q270 20 540 0 q270 -20 540 0" stroke={SNOW2} strokeWidth="12" fill="none" />
    <path d="M0 1700 q300 30 600 0 q260 -26 480 10" stroke={SNOW2} strokeWidth="18" fill="none" />
  </>
);
/** передний сугроб (для «по колено») */
export const SnowFront: React.FC<{y: number}> = ({y}) => (
  <S><path d={`M-40 ${y} q160 -60 320 -10 q180 -70 360 0 q200 -60 480 10 V1960 H-40 Z`} fill={SNOW} stroke={O} strokeWidth="8" />
    <path d={`M80 ${y + 40} q80 -20 160 0 M600 ${y + 30} q80 -20 160 0`} stroke={SNOW2} strokeWidth="10" fill="none" /></S>
);
/** снег с крыш/падающий густой — для бури */
export const Flurry: React.FC<{a?: number}> = ({a = 1}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: a}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {Array.from({length: 40}).map((_, i) => {
          const y = ((rand(i + 3) * 1920 + f * (2 + rand(i) * 3)) % 1980) - 30; const x = (rand(i + 11) * 1080 + f * 1.5 + Math.sin((f + i * 9) / 20) * 14) % 1100;
          return <circle key={i} cx={x} cy={y} r={2 + rand(i + 5) * 5} fill="#fff" opacity={0.7} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------ ЛОПАТЫ ------------------------------ */
/** лопата крупно (экран). broken — черенок сломан пополам */
export const ShovelProp: React.FC<{x: number; y: number; s?: number; rot?: number; broken?: boolean}> = ({x, y, s = 1, rot = 0, broken}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    <rect x="-14" y={broken ? -330 : -620} width="28" height={broken ? 330 : 620} fill="#a7825a" />
    {broken ? <path d="M-14 -330 l8 -26 l10 18 l8 -22 l2 30 z" fill="#d9b27a" strokeWidth="5" /> : <rect x="-60" y="-680" width="120" height="60" rx="26" fill="#2a2a2e" />}
    <path d="M-130 0 L130 0 L150 230 Q0 260 -150 230 Z" fill="#e07a2c" />
    <path d="M-40 0 V200 M40 0 V200" stroke="#b35a1a" strokeWidth="8" />
  </g>
);
/** лопата в руках рига: черенок между двумя точками (кисти), ковш на конце */
export const hShovel = (x0: number, y0: number, x1: number, y1: number, ext = 1.9) => {
  const dx = x1 - x0, dy = y1 - y0; const L = Math.hypot(dx, dy); const ux = dx / L, uy = dy / L;
  const ex = x0 + dx * ext, ey = y0 + dy * ext; const a = (Math.atan2(dy, dx) * 180) / Math.PI;
  return svgStr(
    <g stroke={O} strokeWidth="2.4" strokeLinejoin="round">
      <line x1={x0 - ux * 22} y1={y0 - uy * 22} x2={ex} y2={ey} stroke={O} strokeWidth="9" />
      <line x1={x0 - ux * 22} y1={y0 - uy * 22} x2={ex} y2={ey} stroke="#a7825a" strokeWidth="5.5" />
      <g transform={`translate(${ex},${ey}) rotate(${a - 90})`}><path d="M-30 0 L30 0 L34 50 Q0 58 -34 50 Z" fill="#e07a2c" /><path d="M-10 2 V44 M10 2 V44" stroke="#b35a1a" strokeWidth="2" /></g>
      <rect x={x0 - ux * 22 - 10} y={y0 - uy * 22 - 5} width="20" height="10" rx="4" fill="#2a2a2e" transform={`rotate(${a} ${x0 - ux * 22} ${y0 - uy * 22})`} />
    </g>,
  );
};
/** снег на ковше (летит) */
export const SnowToss: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g opacity={Math.max(0, 1 - t)}>{Array.from({length: 9}).map((_, i) => (
    <circle key={i} cx={x + (i - 4) * 14 + t * 160 * (0.6 + rand(i) * 0.6)} cy={y - Math.sin(t * Math.PI) * 120 * (0.6 + rand(i + 3) * 0.6) + t * 60} r={10 + rand(i + 7) * 10} fill="#fff" stroke={O} strokeWidth="3" />
  ))}</g>
);

/* ------------------------------ ЗАПИСКА КАРЛА ------------------------------ */
/** записка крупно. side: 'front' — «Rough week?», 'back' — ответ Рэя (write 0..1 — сколько написано) */
export const NoteBig: React.FC<{side: 'front' | 'back'; write?: number; crumple?: number}> = ({side, write = 1, crumple = 0}) => {
  const lines = ['Still sealed.', 'Still counting.', '– R.'];
  const total = lines.join('').length; let acc = 0;
  return (
    <S>
      <g transform={`translate(540,900) rotate(${-3 + crumple * 20}) scale(${1 - crumple * 0.55},${1 - crumple * 0.7})`}>
        <rect x="-380" y="-300" width="760" height="600" fill="#fff59d" stroke={O} strokeWidth="10" />
        {crumple > 0 ? <path d="M-380 -100 L-100 -40 L60 -180 L380 -60 M-380 120 L-80 60 L120 200 L380 80" stroke="#d9cf6a" strokeWidth="8" fill="none" /> : null}
        {side === 'front' ? (<>
          <text x="0" y="-70" textAnchor="middle" fontFamily="PatrickHand" fontSize="120" fill="#333">Rough week?</text>
          <text x="0" y="80" textAnchor="middle" fontFamily="PatrickHand" fontSize="120" fill="#333">On me.</text>
          <text x="160" y="220" textAnchor="middle" fontFamily="PatrickHand" fontSize="100" fill="#333">– C.</text>
        </>) : lines.map((ln, i) => {
          const from = acc / total; acc += ln.length; const to = acc / total;
          const k = Math.max(0, Math.min(1, (write - from) / (to - from)));
          const n = Math.round(ln.length * k);
          return <text key={i} x={i === 2 ? 170 : -330} y={-110 + i * 150} textAnchor={i === 2 ? 'middle' : 'start'} fontFamily="PatrickHand" fontSize="118" fill="#1d3a8a">{ln.slice(0, n)}</text>;
        })}
      </g>
    </S>
  );
};
/** стол Карла сверху-сбоку: кружка, бумаги, журнал */
export const CarlDeskTop: React.FC<{bottle: boolean; note: boolean; mug?: boolean}> = ({bottle, note, mug = true}) => (
  <S>
    <rect width="1080" height="1920" fill="#4a5361" />
    <rect x="-40" y="980" width="1160" height="980" fill="#7a5c3e" stroke={O} strokeWidth="10" />
    <path d="M-40 1000 H1120" stroke="#5e4630" strokeWidth="8" />
    <rect x="60" y="520" width="440" height="330" rx="12" fill="#1c232c" stroke={O} strokeWidth="9" />
    <rect x="90" y="550" width="380" height="270" fill="#2e4a3a" />
    <text x="110" y="600" fontFamily="Rubik" fontWeight="800" fontSize="28" fill="#9fe0a0">CAM 4 · LOCKERS</text>
    <rect x="250" y="850" width="60" height="140" fill="#2a2a2e" stroke={O} strokeWidth="7" />
    <g transform="translate(160,1240) rotate(-6)"><rect x="-150" y="-110" width="300" height="220" fill="#fbfaf5" stroke={O} strokeWidth="7" />{[0, 1, 2, 3].map((k) => <line key={k} x1="-120" y1={-60 + k * 40} x2="120" y2={-60 + k * 40} stroke="#bcd" strokeWidth="4" />)}</g>
    {mug ? <g transform="translate(900,1160)"><rect x="-60" y="-90" width="120" height="140" rx="14" fill="#fbfaf5" stroke={O} strokeWidth="8" /><path d="M60 -50 q50 0 50 40 q0 40 -50 40" fill="none" stroke={O} strokeWidth="10" /><text x="0" y="-10" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="26" fill="#c23b3b">#1 BOSS</text></g> : null}
    {bottle ? <g transform="translate(560,1250) scale(.62)">
      <ellipse cx="0" cy="10" rx="170" ry="26" fill="#000" opacity=".3" />
      <path d="M-120 0 V-420 Q-120 -520 -40 -560 V-720 H40 V-560 Q120 -520 120 -420 V0 Z" fill="#a8641c" stroke={O} strokeWidth="14" />
      <rect x="-50" y="-760" width="100" height="60" rx="10" fill="#2b2b2e" stroke={O} strokeWidth="10" />
      <rect x="-110" y="-360" width="220" height="220" rx="10" fill="#f3e6c4" stroke={O} strokeWidth="10" />
      <text x="0" y="-235" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="46" fill="#3a1d08">WHISKEY</text>
      <path d="M0 -560 q-90 -70 -90 -10 q0 50 90 10 q90 40 90 -10 q0 -60 -90 10z" fill="#e23b3b" stroke={O} strokeWidth="9" />
      <rect x="-60" y="-640" width="120" height="30" fill="#e8d36a" stroke={O} strokeWidth="6" />
      <text x="0" y="-617" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#5a4a00">SEALED</text>
    </g> : null}
    {note ? <g transform="translate(720,1420) rotate(7)"><rect x="-130" y="-90" width="260" height="180" fill="#fff59d" stroke={O} strokeWidth="7" /><text x="0" y="-20" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#1d3a8a">Still sealed.</text><text x="0" y="30" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#1d3a8a">Still counting.</text><text x="70" y="74" textAnchor="middle" fontFamily="PatrickHand" fontSize="36" fill="#1d3a8a">– R.</text></g> : null}
  </S>
);

/* ------------------------------ ВОСПОМИНАНИЕ ГРАНТА ------------------------------ */
export const GrantStage: React.FC<{t: number}> = ({t}) => (
  <>
    <rect width="1080" height="1920" fill="#14161d" />
    <rect x="70" y="250" width="940" height="620" rx="16" fill="#0e2034" stroke={O} strokeWidth="10" />
    <text x="540" y="360" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="74" fill="#fff">RECURRING</text>
    <text x="540" y="445" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="74" fill="#4ade80">REVENUE</text>
    {[0, 1, 2, 3, 4, 5].map((i) => {
      const h = (60 + i * 60) * Math.min(1, Math.max(0, t * 1.6 - i * 0.12));
      return <rect key={i} x={200 + i * 120} y={830 - h} width="80" height={h} fill={i === 5 ? '#4ade80' : '#3a7bd5'} stroke={O} strokeWidth="5" />;
    })}
    <rect x="0" y="1480" width="1080" height="440" fill="#2a2018" />
    <rect x="0" y="1440" width="1080" height="50" fill="#3d2f22" stroke={O} strokeWidth="8" />
    <ellipse cx="540" cy="1480" rx="460" ry="60" fill="#fff6c8" opacity=".25" />
    {[100, 300, 520, 760, 980].map((x, i) => <g key={i} transform={`translate(${x},${1860 + (i % 2) * 20})`} fill="#0d0d12" stroke={O} strokeWidth="5"><circle cx="0" cy="-160" r="60" /><path d="M-110 100 Q-110 -80 0 -90 Q110 -80 110 100 Z" /></g>)}
  </>
);

/* ------------------------------ КУХНЯ: ПЛАН И ФЛАЕР ------------------------------ */
/** лист с планом на столе (вид сверху): checks — сколько пунктов отмечено, draw — «картошка»-снеговик */
export const PlanSheet: React.FC<{checks: number; draw: number}> = ({checks, draw}) => (
  <S>
    <rect width="1080" height="1920" fill="#a7825a" />
    {Array.from({length: 9}).map((_, i) => <path key={i} d={`M0 ${120 + i * 220} q540 ${i % 2 ? 30 : -30} 1080 0`} stroke="#94714c" strokeWidth="6" fill="none" />)}
    <g transform="translate(540,960) rotate(-2)">
      <rect x="-420" y="-640" width="840" height="1180" fill="#fbfaf5" stroke={O} strokeWidth="10" />
      {[['1. PRODUCT', 0], ['2. PRICE', 1], ['3. MARKETING...', 2]].map(([t, i]) => (
        <g key={i as number}>
          <text x="-360" y={-480 + (i as number) * 150} fontFamily="PatrickHand" fontSize="96" fill="#222">{t}</text>
          {checks > (i as number) && (i as number) < 2 ? <path d={`M${200 + (i === 1 ? -110 : 0)} ${-510 + (i as number) * 150} l30 34 l60 -80`} stroke="#2f9a46" strokeWidth="14" fill="none" strokeLinecap="round" /> : null}
        </g>
      ))}
      <text x="-360" y="-150" fontFamily="PatrickHand" fontSize="64" fill="#555">SNOW PASS — $40/mo</text>
      {/* «снеговик» Рэя — кривая картошка */}
      <g transform="translate(0,230)" fill="none" stroke="#333" strokeWidth="9" strokeLinecap="round">
        <path d="M-150 120 Q-190 -20 -90 -90 Q20 -150 130 -60 Q200 40 120 150 Q0 220 -150 120 Z" strokeDasharray="1400" strokeDashoffset={1400 * (1 - Math.min(1, draw * 1.6))} />
        {draw > 0.65 ? <path d="M-80 -200 Q-60 -280 10 -270 Q70 -250 50 -180 Q0 -140 -80 -200 Z" /> : null}
        {draw > 0.8 ? <><circle cx="-30" cy="-220" r="5" fill="#333" /><circle cx="10" cy="-224" r="5" fill="#333" /><path d="M-40 -40 l10 10 M40 10 l10 10 M-60 60 l14 6" /></> : null}
      </g>
    </g>
  </S>
);
/** флаер Лили (крупно, на весь кадр): draw — прогресс рисования 0..1 */
export const Flyer: React.FC<{draw?: number}> = ({draw = 1}) => {
  const k = (a: number, b: number) => Math.max(0, Math.min(1, (draw - a) / (b - a)));
  return (
    <S>
      <rect width="1080" height="1920" fill="#a7825a" />
      <g transform="translate(540,960) rotate(2)">
        <rect x="-440" y="-700" width="880" height="1300" fill="#fbfaf5" stroke={O} strokeWidth="10" />
        <g opacity={k(0, 0.2)}><text x="0" y="-540" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="120" fill="#2f6db5" stroke={O} strokeWidth="5">SNOW PASS</text>
          <text x="0" y="-540" textAnchor="middle" fontSize="0">.</text></g>
        <g opacity={k(0.15, 0.3)}>{[-330, 330].map((x) => <text key={x} x={x} y="-540" textAnchor="middle" fontSize="80">❄</text>)}</g>
        {/* снеговик с лопатой — рисует Лили */}
        <g transform="translate(-60,-40)" stroke={O} strokeWidth="9" strokeLinejoin="round" opacity={k(0.2, 0.55) > 0 ? 1 : 0}>
          <circle cx="0" cy="170" r={150 * k(0.2, 0.32)} fill="#fff" />
          <circle cx="0" cy="-20" r={110 * k(0.28, 0.4)} fill="#fff" />
          <circle cx="0" cy="-170" r={80 * k(0.36, 0.46)} fill="#fff" />
          {k(0.44, 0.5) > 0 ? <><circle cx="-26" cy="-185" r="9" fill={O} /><circle cx="26" cy="-185" r="9" fill={O} /><path d="M0 -165 l60 14 l-60 10 z" fill="#f08a2c" strokeWidth="5" /><path d="M-30 -135 q30 22 60 0" fill="none" strokeWidth="6" />
            <path d="M-90 -230 h180 v-20 h-30 v-90 h-120 v90 h-30 z" fill="#2a2a2e" /><path d="M-100 -95 q100 40 200 0 l-10 34 q-90 30 -180 0 z" fill="#e23b3b" /></> : null}
          {k(0.5, 0.56) > 0 ? <><line x1="100" y1="-40" x2="250" y2="200" stroke="#8a6b4c" strokeWidth="16" /><path d="M210 180 l110 0 l10 90 q-70 16 -130 0 z" fill="#e07a2c" /></> : null}
        </g>
        <g opacity={k(0.6, 0.72)}>
          <rect x="-360" y="300" width="720" height="130" rx="22" fill="#ffd23f" stroke={O} strokeWidth="8" />
          <text x="0" y="392" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="84" fill="#111">$40 / MONTH</text>
        </g>
        <g opacity={k(0.72, 0.84)}><text x="0" y="500" textAnchor="middle" fontFamily="PatrickHand" fontSize="64" fill="#222">EVERY SNOW, WE SHOVEL!</text></g>
        <g opacity={k(0.84, 0.96)}><text x="0" y="580" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="58" fill="#c23b3b">CALL RAY ☎ 555-0142</text></g>
        <g opacity={k(0.9, 1)}><text x="300" y="-370" textAnchor="middle" fontFamily="PatrickHand" fontSize="48" fill="#e86d9a" transform="rotate(10 300 -370)">by Lily ♥</text></g>
      </g>
    </S>
  );
};
/** флаер маленький (на двери, в руке) — svg-строка в координатах рига */
export const hFlyer = (cx: number, cy: number, rot = 0, s = 1) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.6">
    <rect x="-22" y="-32" width="44" height="64" fill="#fbfaf5" />
    <text x="0" y="-21" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="7" fill="#2f6db5" stroke="none">SNOW PASS</text>
    <circle cx="0" cy="2" r="9" fill="#fff" /><circle cx="0" cy="-10" r="6" fill="#fff" />
    <rect x="-17" y="16" width="34" height="9" rx="2" fill="#ffd23f" strokeWidth="1" />
    <text x="0" y="23" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="6" fill="#111" stroke="none">$40/MO</text>
  </g>,
);
/** деньги (две двадцатки) в руке */
export const hBills = (cx: number, cy: number, rot = 0, s = 1) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="1.6">
    <rect x="-26" y="-12" width="52" height="24" rx="2" fill="#9fcf8f" transform="rotate(-8)" />
    <rect x="-26" y="-10" width="52" height="24" rx="2" fill="#b4dca4" />
    <circle cx="0" cy="2" r="6" fill="#8fbf7f" strokeWidth="1" />
    <text x="-18" y="8" fontFamily="Rubik" fontWeight="800" fontSize="7" fill="#2a5a2a" stroke="none">20</text>
  </g>,
);
/** конверт / кружка какао / пачка денег на столе (экран) */
export const Envelope: React.FC<{x: number; y: number; s?: number; open?: boolean}> = ({x, y, s = 1, open}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="7" strokeLinejoin="round">
    {open ? <g>{[0, 1, 2].map((i) => <rect key={i} x={-110 + i * 12} y={-110 - i * 14} width="200" height="90" rx="6" fill="#b4dca4" transform={`rotate(${-6 + i * 5})`} />)}</g> : null}
    <rect x="-150" y="-90" width="300" height="180" rx="8" fill="#f2e2bc" />
    <path d="M-150 -90 L0 20 L150 -90" fill="none" />
    <text x="0" y="68" textAnchor="middle" fontFamily="PatrickHand" fontSize="40" fill="#333" stroke="none">SNOW $</text>
  </g>
);
export const Cocoa: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => {
  const f = useCurrentFrame();
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="7">
      {[0, 1].map((i) => <path key={i} d={`M${-20 + i * 40} -120 q-20 -30 0 -60 q20 -30 0 -60`} fill="none" stroke="#fff" strokeWidth="6" opacity={0.5 + 0.3 * Math.sin(f / 6 + i)} />)}
      <path d="M-70 -100 H70 L60 40 Q0 60 -60 40 Z" fill="#e86d9a" />
      <ellipse cx="0" cy="-100" rx="70" ry="16" fill="#6b3d22" />
      <path d="M70 -70 q50 0 50 40 q0 40 -54 40" fill="none" strokeWidth="12" />
      {[-30, 0, 28].map((x) => <circle key={x} cx={x} cy="-106" r="12" fill="#fff" strokeWidth="4" />)}
    </g>
  );
};
/** экран телефона с сообщениями о заказах */
export const PhoneOrders: React.FC<{n: number}> = ({n}) => {
  const msgs = ['Is the snow pass still available?', 'Two driveways please! 🙏', 'Patterson says you\'re legit', 'Sign me up. $40 cash ok?', 'Do you do sidewalks too?'];
  return (
    <S>
      <g transform="translate(540,960)">
        <rect x="-330" y="-620" width="660" height="1240" rx="70" fill="#111" stroke={O} strokeWidth="10" />
        <rect x="-300" y="-580" width="600" height="1160" rx="44" fill="#eef1f5" />
        <path d="M80 -560 L20 -380 L120 -260" stroke="#999" strokeWidth="4" fill="none" />
        <text x="0" y="-500" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#333">Messages</text>
        {msgs.slice(0, n).map((m, i) => (
          <g key={i} transform={`translate(-270,${-430 + i * 190})`}>
            <rect width="540" height="150" rx="34" fill="#fff" stroke="#c9d1db" strokeWidth="4" />
            <text x="28" y="62" fontFamily="Rubik" fontWeight="700" fontSize="34" fill="#222">{m.length > 26 ? m.slice(0, 26) : m}</text>
            <text x="28" y="112" fontFamily="Rubik" fontWeight="700" fontSize="34" fill="#222">{m.length > 26 ? m.slice(26) : ''}</text>
          </g>
        ))}
      </g>
    </S>
  );
};

/* ------------------------------ КРЫЛЬЦО PATTERSON ------------------------------ */
/** щель двери (для Clip с Паттерсон внутри) */
export const DOORGAP = (open: number) => `inset(520px ${1080 - 560 - open * 240}px 380px 560px)`;
export const PorchBack: React.FC = () => (
  <>
    <rect width="1080" height="1920" fill="#c9b49a" />
    {Array.from({length: 26}).map((_, i) => <line key={i} x1="0" y1={i * 76} x2="1080" y2={i * 76} stroke="#b39e84" strokeWidth="6" />)}
    {/* темнота за дверью */}
    <rect x="560" y="520" width="360" height="1020" fill="#2b2420" />
    <rect x="560" y="520" width="360" height="1020" fill="url(#porchIn)" />
    <defs><radialGradient id="porchIn" cx="30%" cy="40%" r="60%"><stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset="1" stopColor="#2b2420" stopOpacity="0" /></radialGradient></defs>
  </>
);
/** дверь Patterson: open 0..1 — щель (на цепочке), рама, венок, коврик GO AWAY, перила со снегом */
export const PorchDoor: React.FC<{open: number; knock?: number}> = ({open, knock = 0}) => {
  const w = 360; const ox = 560 + open * 240; // левая кромка двери уезжает вправо (открытие внутрь)
  return (
    <>
      {/* полотно двери (видим сжатым по мере открытия) */}
      <g transform={`translate(${Math.sin(knock * 30) * 3},0)`}>
        <rect x={ox} y="520" width={Math.max(20, w - open * 240)} height="1020" fill="#3f6b5e" stroke={O} strokeWidth="9" />
        {open < 0.3 ? <><rect x={ox + 40} y="580" width={w - 80} height="380" fill="#355b50" stroke={O} strokeWidth="5" /><rect x={ox + 40} y="1010" width={w - 80} height="460" fill="#355b50" stroke={O} strokeWidth="5" />
          <circle cx={ox + 50} cy="1010" r="18" fill="#d1b45a" stroke={O} strokeWidth="5" />
          {/* венок */}
          <circle cx={ox + w / 2} cy="760" r="100" fill="none" stroke="#2f7a3a" strokeWidth="40" /><circle cx={ox + w / 2} cy="760" r="100" fill="none" stroke={O} strokeWidth="5" strokeDasharray="10 14" />
          <path d={`M${ox + w / 2 - 30} 860 l30 -24 l30 24 l-10 40 l-20 -20 l-20 20 z`} fill="#e23b3b" stroke={O} strokeWidth="5" /></> : null}
      </g>
      {/* цепочка */}
      {open > 0.05 ? <path d={`M${560 + 8} 960 Q${560 + open * 120} ${990 + open * 10} ${ox + 10} 968`} stroke="#c9ced6" strokeWidth="9" fill="none" strokeDasharray="14 6" /> : null}
      {/* рама */}
      <path fillRule="evenodd" d="M530 490 H950 V1540 H920 V520 H560 V1540 H530 Z" fill="#f3f6f9" stroke={O} strokeWidth="8" />
      {/* гирлянда */}
      <path d="M500 480 Q740 560 980 480" stroke="#2f7a3a" strokeWidth="18" fill="none" />
      {Array.from({length: 9}).map((_, i) => <circle key={i} cx={520 + i * 55} cy={488 + Math.sin((i / 8) * Math.PI) * 38} r="11" fill={['#e23b3b', '#ffd23f', '#4fd1ff'][i % 3]} stroke={O} strokeWidth="3" />)}
      {/* крыльцо, коврик, снег */}
      <rect x="380" y="1540" width="700" height="70" fill="#8b7a6a" stroke={O} strokeWidth="7" />
      <rect x="560" y="1520" width="360" height="40" rx="6" fill="#8a5a3a" stroke={O} strokeWidth="5" />
      <text x="740" y="1550" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="30" fill="#f3e6c4">GO AWAY</text>
      <path d="M380 1612 q200 -50 400 -10 q150 -40 300 0 V1920 H380 Z" fill={SNOW} stroke={O} strokeWidth="7" />
      <rect x="380" y="1200" width="30" height="420" fill="#f3f6f9" stroke={O} strokeWidth="6" />
      <path d="M370 1196 q30 -30 60 0" fill={SNOW} stroke={O} strokeWidth="5" />
    </>
  );
};

/* ------------------------------ НОЧЬ: ОКНО, ВНЕДОРОЖНИК, ГРОМИЛА ------------------------------ */
export const SUV: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    <path d="M-300 0 V-150 Q-300 -170 -280 -175 L-200 -190 L-150 -300 Q-140 -320 -110 -320 H200 Q230 -320 240 -300 L280 -200 Q300 -190 300 -170 V0 Z" fill="#111317" />
    <path d="M-130 -300 H40 V-200 H-175 Z M60 -300 H200 L240 -200 H60 Z" fill="#1d2633" />
    <rect x="-300" y="-110" width="600" height="20" fill="#2a2d33" />
    <circle cx="-180" cy="0" r="60" fill="#1a1a1a" /><circle cx="180" cy="0" r="60" fill="#1a1a1a" />
    <circle cx="-180" cy="0" r="24" fill="#555" /><circle cx="180" cy="0" r="24" fill="#555" />
    <path d="M-300 -180 q140 -30 300 -10" stroke={SNOW} strokeWidth="6" fill="none" opacity=".6" />
  </g>
);
/** вид из окна гостиной ночью (снаружи): двор, внедорожник, следы */
export const NightYard: React.FC<{steps?: number}> = ({steps = 1}) => (
  <>
    <rect width="1080" height="1920" fill="#16203a" />
    <circle cx="880" cy="300" r="60" fill="#f4f1e0" opacity=".85" />
    <rect x="0" y="1080" width="1080" height="840" fill="#cfd9e6" />
    <path d="M0 1080 q270 -40 540 0 q270 40 540 0" fill="#dfe7f0" />
    {/* фонарь */}
    <rect x="120" y="560" width="16" height="560" fill="#3a3f48" /><circle cx="128" cy="560" r="26" fill="#ffe7a8" />
    <path d="M128 580 L20 1120 H240 Z" fill="#ffe7a8" opacity=".18" />
    <SUV x={620} y={1120} s={0.95} />
    {/* следы ботинок по расчищенной дорожке */}
    {Array.from({length: 7}).map((_, i) => i / 7 < steps ? <ellipse key={i} cx={520 + (i % 2) * 50 - i * 30} cy={1260 + i * 80} rx={26 + i * 3} ry={12 + i * 2} fill="#7d8fa6" /> : null)}
  </>
);
/** изнутри: рама окна + иней (wipe 0..1 — протёртое пятно) */
export const FrostWindow: React.FC<{wipe: number; cx?: number; cy?: number}> = ({wipe, cx = 560, cy = 820}) => (
  <>
    <defs>
      <mask id="frostMask"><rect width="1080" height="1920" fill="#fff" /><ellipse cx={cx} cy={cy} rx={260 * wipe} ry={230 * wipe} fill="#000" /></mask>
      <radialGradient id="frostG" cx="50%" cy="50%" r="70%"><stop offset=".4" stopColor="#dfe9f5" stopOpacity=".25" /><stop offset="1" stopColor="#eef5ff" stopOpacity=".85" /></radialGradient>
    </defs>
    <rect x="130" y="260" width="820" height="1160" fill="url(#frostG)" mask="url(#frostMask)" />
    <g mask="url(#frostMask)" opacity=".7">{Array.from({length: 30}).map((_, i) => <path key={i} d={`M${130 + rand(i) * 820} ${260 + rand(i + 4) * 1160} l${20 + rand(i + 2) * 30} ${-10 - rand(i + 8) * 30} m-10 6 l-12 -20`} stroke="#fff" strokeWidth="3" fill="none" />)}</g>
    <path fillRule="evenodd" d="M-10 -10 H1090 V1930 H-10 Z M130 260 H950 V1420 H130 Z" fill="#3b3346" />
    <rect x="130" y="260" width="820" height="1160" fill="none" stroke="#f3f6f9" strokeWidth="36" />
    <rect x="112" y="242" width="856" height="1196" fill="none" stroke={O} strokeWidth="8" />
    <line x1="540" y1="260" x2="540" y2="1420" stroke="#f3f6f9" strokeWidth="22" /><line x1="540" y1="260" x2="540" y2="1420" stroke={O} strokeWidth="5" opacity=".4" />
    <rect x="80" y="1420" width="920" height="60" fill="#e9e2d2" stroke={O} strokeWidth="8" />
    <path d="M130 260 q140 160 30 1160 h-30z M950 260 q-140 160 -30 1160 h30z" fill="#6b4f7a" stroke={O} strokeWidth="6" />
  </>
);
/** Громила (рисунок, не риг): по пояс за стеклом. hand: 'wipe' (протирает), 'shh' (палец у губ) */
export const Goon: React.FC<{x: number; y: number; s?: number; hand?: 'none' | 'wipe' | 'shh'; t?: number}> = ({x, y, s = 1, hand = 'none', t = 0}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="9" strokeLinejoin="round">
    {/* плечи — пуховик */}
    <path d="M-360 700 Q-380 300 -200 240 Q0 200 200 240 Q380 300 360 700 Z" fill="#17181c" />
    <path d="M-300 420 Q0 470 300 420 M-320 560 Q0 610 320 560" stroke="#2c2e35" strokeWidth="10" fill="none" />
    {/* цепь */}
    <path d="M-120 250 Q0 420 120 250" fill="none" stroke="#e6b93b" strokeWidth="16" strokeDasharray="20 8" />
    {/* шея и голова */}
    <rect x="-80" y="120" width="160" height="140" fill="#b98a6a" />
    <path d="M-170 -10 Q-170 -230 0 -240 Q170 -230 170 -10 Q170 150 0 170 Q-170 150 -170 -10 Z" fill="#c69a78" />
    {/* шапка */}
    <path d="M-180 -60 Q-180 -280 0 -290 Q180 -280 180 -60 Z" fill="#101114" />
    <rect x="-190" y="-90" width="380" height="70" rx="20" fill="#1c1d22" />
    {/* брови, шрам, глаза */}
    <path d="M-120 -5 l80 16 M120 -5 l-80 16" strokeWidth="14" />
    <path d="M70 -40 l30 40" stroke="#8a4a3a" strokeWidth="8" />
    <circle cx="-70" cy="34" r="12" fill={O} /><circle cx="70" cy="34" r="12" fill={O} />
    <path d="M-10 40 Q0 90 20 96" fill="none" strokeWidth="7" />
    {/* улыбка одними губами */}
    <path d="M-60 120 Q0 140 60 112" fill="none" strokeWidth="8" />
    <path d="M-150 60 q-30 -20 -20 30 M150 60 q30 -20 20 30" fill="#c69a78" strokeWidth="7" />
    {/* рука */}
    {hand === 'wipe' ? (
      <g transform={`translate(${-60 + Math.sin(t * Math.PI * 4) * 120},${-200 + Math.cos(t * Math.PI * 4) * 40})`}>
        <path d="M-90 400 L-60 60 Q-50 -40 40 -40 Q130 -40 130 60 L140 400 Z" fill="#17181c" />
        <path d="M-60 60 Q-50 -60 40 -60 Q130 -60 120 60 Q60 90 -60 60 Z" fill="#2a2b30" />
        {[-30, 10, 50, 90].map((fx, i) => <path key={i} d={`M${fx - 18} -40 v-70 q18 -24 36 0 v70`} fill="#c69a78" />)}
      </g>
    ) : hand === 'shh' ? (
      <g transform="translate(-10,130)">
        <path d="M-120 600 L-90 200 Q-80 120 -20 110 L40 110 Q80 120 80 200 L90 600 Z" fill="#17181c" />
        <path d="M-60 110 Q-60 30 0 30 Q60 30 60 110 Z" fill="#2a2b30" />
        <rect x="-14" y="-120" width="34" height="170" rx="16" fill="#c69a78" />
      </g>
    ) : null}
  </g>
);
/** сообщение от VINCE на экране телефона, лежащего на столе */
export const PhoneText: React.FC<{buzz: number}> = ({buzz}) => {
  const f = useCurrentFrame(); const sh = buzz ? Math.sin(f * 2.4) * 7 : 0;
  return (
    <S>
      <rect width="1080" height="1920" fill="#5c4632" />
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M0 ${120 + i * 220} q540 ${i % 2 ? 30 : -30} 1080 0`} stroke="#4c3a28" strokeWidth="6" fill="none" />)}
      <g transform={`translate(${540 + sh},960) rotate(${-4 + sh / 4})`}>
        <rect x="-320" y="-600" width="640" height="1200" rx="70" fill="#111" stroke={O} strokeWidth="10" />
        <rect x="-290" y="-560" width="580" height="1120" rx="44" fill="#0e1520" />
        <text x="0" y="-420" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="130" fill="#e9eef4">2:47</text>
        <text x="0" y="-350" textAnchor="middle" fontFamily="Rubik" fontWeight="700" fontSize="36" fill="#9fb0c4">Thursday, December 18</text>
        <g transform="translate(-260,-230)">
          <rect width="520" height="250" rx="34" fill="#e9eef4" opacity=".95" />
          <text x="30" y="60" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#c23b3b">🎲 VINCE</text>
          <text x="490" y="60" textAnchor="end" fontFamily="Rubik" fontWeight="700" fontSize="28" fill="#667">now</text>
          <text x="30" y="135" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#111">Nice driveway, Ray.</text>
          <text x="30" y="200" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#c23b3b">5 days.</text>
        </g>
      </g>
    </S>
  );
};
