import React from 'react';
import {useCurrentFrame} from 'remotion';
import {S} from '../ep02/sets';
import {svgStr} from '../ep02/props2';
import {rand} from '../lib/anim';

const O = '#262421';
const PINK = '#e86d9a', PINK2 = '#c9547e', CHROME = '#d4d8de';

/** Миксер Даны (вид сбоку). clean 0 — грязный, с вмятиной и изолентой; 1 — сияет. bow — красный бант */
export const Mixer: React.FC<{x: number; y: number; s?: number; clean?: number; bow?: number; whisk?: boolean}> = ({x, y, s = 1, clean = 1, bow = 0, whisk = true}) => {
  const f = useCurrentFrame(); const dirt = 1 - clean;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
      {/* основание */}
      <path d="M-200 0 h400 q10 0 10 -12 v-26 q0 -12 -12 -12 h-396 q-12 0 -12 12 v26 q0 12 10 12z" fill={PINK} strokeWidth="8" />
      {/* колонна */}
      <path d="M100 -50 v-260 q0 -30 -30 -30 h-10 q-20 0 -20 20 v270z" fill={PINK} strokeWidth="8" />
      {/* чаша */}
      <path d="M-160 -60 q-10 -120 30 -150 h190 q40 30 30 150 z" fill={CHROME} strokeWidth="8" />
      <path d="M-140 -190 h170" stroke="#fff" strokeWidth="6" opacity={0.4 + clean * 0.5} />
      {/* голова */}
      <path d="M-170 -250 q-30 -90 60 -110 h200 q60 10 60 60 v40 q0 20 -20 20 h-280 q-20 0 -20 -10z" fill={PINK} strokeWidth="8" />
      <path d="M-120 -330 q80 -24 210 -10" stroke="#fff" strokeWidth="8" fill="none" opacity={0.25 + clean * 0.55} strokeLinecap="round" />
      {/* венчик */}
      {whisk ? <g fill="none" strokeWidth="5"><path d="M-40 -250 v30 q-30 60 0 100 q30 -40 0 -100" /><path d="M-40 -220 q-15 50 0 100 q15 -50 0 -100" /></g> : null}
      {/* ручка скорости */}
      <rect x="150" y="-300" width="40" height="18" rx="6" fill={CHROME} strokeWidth="5" />
      {/* вмятина, грязь, изолента */}
      <g opacity={dirt}>
        <path d="M-80 -330 q20 18 50 4" fill="none" stroke={PINK2} strokeWidth="10" />
        {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={-160 + rand(i) * 340} cy={-40 - rand(i + 7) * 300} rx={10 + rand(i + 3) * 18} ry={6 + rand(i + 5) * 10} fill="#7a5a3c" stroke="none" opacity={0.55} />)}
        <path d="M200 -20 q60 10 70 60" fill="none" strokeWidth="8" />
        <rect x="236" y="0" width="34" height="22" rx="4" fill="#3a3a3a" strokeWidth="4" transform="rotate(30 253 11)" />
      </g>
      {/* блеск */}
      {clean > 0.95 ? [[-100, -300], [60, -140], [140, -40]].map(([a, b], i) => {
        const k = Math.max(0, Math.sin(f / 6 + i * 2)); return <path key={i} transform={`translate(${a},${b}) scale(${k})`} d="M0 -26 L6 -6 L26 0 L6 6 L0 26 L-6 6 L-26 0 L-6 -6Z" fill="#fff" strokeWidth="3" />;
      }) : null}
      {/* бант */}
      {bow > 0 ? <g transform={`translate(-40,-372) scale(${bow})`} strokeWidth="6">
        <path d="M0 0 q-90 -60 -100 0 q10 60 100 0z M0 0 q90 -60 100 0 q-10 60 -100 0z" fill="#d6372f" />
        <path d="M0 0 l-50 90 M0 0 l50 90" stroke="#d6372f" strokeWidth="18" strokeLinecap="round" />
        <circle r="22" fill="#b52a24" />
      </g> : null}
    </g>
  );
};

/** Открытка Лили: мама с тортом и короной */
export const LilyCard: React.FC<{x: number; y: number; s?: number; rot?: number}> = ({x, y, s = 1, rot = 0}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={O} strokeLinejoin="round" strokeLinecap="round">
    <rect x="-220" y="-160" width="440" height="320" rx="10" fill="#fffdf4" strokeWidth="7" />
    {/* мама: рыжий пучок, корона */}
    <circle cx="-90" cy="-40" r="44" fill="#f4c7a1" strokeWidth="4" />
    <circle cx="-90" cy="-92" r="22" fill="#e0662c" strokeWidth="4" />
    <path d="M-124 -96 l12 -34 l14 20 l12 -26 l12 26 l14 -20 l10 34z" fill="#ffd23f" strokeWidth="4" />
    <path d="M-104 -34 h4 M-80 -34 h4 M-104 -18 q14 12 28 0" fill="none" strokeWidth="4" />
    <path d="M-130 6 l-20 110 h120 l-20 -110z" fill="#e86d9a" strokeWidth="4" />
    {/* торт */}
    <rect x="20" y="20" width="140" height="80" rx="8" fill="#f6b5c9" strokeWidth="4" />
    <path d="M20 44 q35 16 70 0 q35 16 70 0" fill="none" stroke="#fff" strokeWidth="8" />
    {[50, 90, 130].map((c) => <g key={c}><rect x={c - 5} y="-14" width="10" height="34" fill="#7fc1bd" strokeWidth="3" /><path d={`M${c} -32 q8 10 0 16 q-8 -6 0 -16`} fill="#ffb02e" strokeWidth="2" /></g>)}
    <text x="0" y="148" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#d6372f" stroke="none">WORLD'S BEST BAKER</text>
    <text x="150" y="-110" textAnchor="middle" fontFamily="PatrickHand" fontSize="30" fill="#2f5fa8" stroke="none">♥ Lily</text>
  </g>
);
export const hCard = (cx: number, cy: number, s = 0.12, rot = -8) => svgStr(<LilyCard x={cx} y={cy} s={s} rot={rot} />);

/** Квитанция #2291 с печатью REDEEMED (маленькая, для стола) */
export const TicketRedeemed: React.FC<{x: number; y: number; s?: number; rot?: number; stamp?: number}> = ({x, y, s = 1, rot = 0, stamp = 1}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-190 -120 L190 -120 L186 120 L-192 124 Z" fill="#fbf3dc" stroke={O} strokeWidth="7" />
    <text x="0" y="-62" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#2b2b2b">EARL'S PAWN</text>
    <text x="0" y="-18" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="28" fill="#777">Ticket #2291</text>
    <text x="-160" y="40" fontFamily="PatrickHand" fontSize="34" fill="#1f3f7a">Stand mixer</text>
    <text x="-160" y="92" fontFamily="Rubik" fontWeight="800" fontSize="38" fill="#c23b3b">$40</text>
    {stamp > 0 ? <g transform={`translate(70,60) rotate(-12) scale(${stamp})`} opacity={0.92}>
      <rect x="-120" y="-40" width="240" height="80" rx="10" fill="none" stroke="#c23b3b" strokeWidth="7" />
      <text x="0" y="16" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="44" fill="#c23b3b">REDEEMED</text>
    </g> : null}
  </g>
);

/** Кухонные часы */
export const WallClock: React.FC<{x: number; y: number; s?: number; h: number; m: number}> = ({x, y, s = 1, h, m}) => {
  const ma = m * 6, ha = (h % 12) * 30 + m * 0.5;
  return (
    <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinecap="round">
      <circle r="110" fill="#f6f1e4" strokeWidth="10" />
      {Array.from({length: 12}).map((_, i) => <line key={i} x1="0" y1="-92" x2="0" y2="-78" strokeWidth="6" transform={`rotate(${i * 30})`} />)}
      <line x1="0" y1="0" x2="0" y2="-55" strokeWidth="12" transform={`rotate(${ha})`} />
      <line x1="0" y1="0" x2="0" y2="-82" strokeWidth="7" transform={`rotate(${ma})`} />
      <circle r="10" fill={O} />
    </g>
  );
};

/** Чемодан (вид сбоку), из кармана торчат уши зайца Лили */
export const Suitcase: React.FC<{x: number; y: number; s?: number; handle?: number}> = ({x, y, s = 1, handle = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
    <rect x="-24" y={-460 - 160 * handle} width="14" height={160 * handle + 20} fill="#9aa0a8" strokeWidth="5" />
    <rect x="10" y={-460 - 160 * handle} width="14" height={160 * handle + 20} fill="#9aa0a8" strokeWidth="5" />
    <rect x="-40" y={-470 - 160 * handle} width="80" height="24" rx="10" fill="#3a3f46" strokeWidth="5" />
    <g transform="translate(70,-330) rotate(14)"><ellipse cx="-14" cy="-40" rx="13" ry="44" fill="#fbe9f1" strokeWidth="5" /><ellipse cx="18" cy="-38" rx="13" ry="42" fill="#fbe9f1" strokeWidth="5" /><ellipse cx="-14" cy="-40" rx="5" ry="26" fill="#f4a9c4" stroke="none" /><ellipse cx="18" cy="-38" rx="5" ry="24" fill="#f4a9c4" stroke="none" /></g>
    <rect x="-150" y="-470" width="300" height="440" rx="34" fill="#3c6e8f" strokeWidth="9" />
    {[-80, 0, 80].map((c) => <line key={c} x1={c} y1="-440" x2={c} y2="-60" stroke="#2c5470" strokeWidth="8" />)}
    <rect x="-150" y="-300" width="300" height="20" fill="#2c5470" strokeWidth="5" />
    {[-100, 100].map((c) => <circle key={c} cx={c} cy="-14" r="20" fill="#222" strokeWidth="5" />)}
  </g>
);

/* ------------------------------ ТЕЛЕФОН: SMS ------------------------------ */
export const PhoneChat: React.FC<{title: string; msgs: {me?: boolean; text: string; at: number}[]; typing?: string; typedFrom?: number; dark?: boolean}> = ({title, msgs, typing, typedFrom = 0, dark}) => {
  const f = useCurrentFrame();
  const typed = typing ? typing.slice(0, Math.max(0, Math.floor((f - typedFrom) / 2.2))) : '';
  return (
    <S>
      <g transform="translate(540,960)">
        <rect x="-330" y="-620" width="660" height="1240" rx="70" fill="#111" stroke={O} strokeWidth="10" />
        <rect x="-300" y="-580" width="600" height="1160" rx="44" fill={dark ? '#1c1f26' : '#eef1f5'} />
        <rect x="-300" y="-580" width="600" height="120" rx="44" fill={dark ? '#2a2e38' : '#fff'} />
        <text x="0" y="-505" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="42" fill={dark ? '#fff' : '#111'}>{title}</text>
        {msgs.filter((m) => f >= m.at).map((m, i) => {
          const lines = m.text.split('\n'); const w = Math.min(500, 40 + Math.max(...lines.map((l) => l.length)) * 21); const h = 30 + lines.length * 46;
          const k = Math.min(1, (f - m.at) / 6); const y = -400 + i * 170;
          return (
            <g key={i} transform={`translate(${m.me ? 260 - w : -260},${y}) scale(${k})`}>
              <rect width={w} height={h} rx="30" fill={m.me ? '#2f80ed' : dark ? '#3a3f4b' : '#dfe3ea'} />
              {lines.map((l, j) => <text key={j} x="24" y={58 + j * 46} fontFamily="Rubik" fontWeight="700" fontSize="36" fill={m.me || dark ? '#fff' : '#111'}>{l}</text>)}
            </g>
          );
        })}
        {typing ? (
          <g transform="translate(0,470)">
            <rect x="-270" y="-50" width="420" height="90" rx="45" fill="#fff" stroke="#c9ced6" strokeWidth="4" />
            <text x="-240" y="10" fontFamily="Rubik" fontWeight="700" fontSize="36" fill="#111">{typed}{Math.floor(f / 8) % 2 ? '|' : ''}</text>
            <circle cx="210" cy="-5" r="45" fill="#2f80ed" /><path d="M190 -5 h40 m-16 -16 l16 16 l-16 16" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
          </g>
        ) : null}
      </g>
    </S>
  );
};

/* ------------------------------ ПЛАНШЕТ КАРЛА: запись камеры ------------------------------ */
/** Зернистая запись CAM 4: человек в салатовом жилете с надписью KOWALSKI и бородой грузит коробки в фургон.
 *  zoom 0..1 — наезд на лицо (видна борода) */
export const TabletCCTV: React.FC<{zoom?: number}> = ({zoom = 0}) => {
  const f = useCurrentFrame();
  const z = 1 + zoom * 2.6; const ox = zoom * 80 * z, oy = zoom * (140 * z - 30);
  const turn = zoom > 0.3; // на наезде человек оборачивается в профиль
  return (
    <S>
      <g transform="translate(540,960)">
        <rect x="-480" y="-380" width="960" height="760" rx="50" fill="#1b1c20" stroke={O} strokeWidth="10" />
        <clipPath id="cctv5"><rect x="-440" y="-340" width="880" height="620" /></clipPath>
        <g clipPath="url(#cctv5)">
          <rect x="-440" y="-340" width="880" height="620" fill="#34413a" />
          <g transform={`translate(${ox},${oy}) scale(${z})`}>
            {/* фургон */}
            <rect x="60" y="-200" width="340" height="300" fill="#8d9a8f" stroke="#1a201b" strokeWidth="5" />
            <rect x="80" y="-180" width="220" height="200" fill="#20271f" />
            {[120, 360].map((c) => <circle key={c} cx={c} cy="110" r="34" fill="#111" />)}
            {/* коробки TV */}
            {[[-360, 40], [-300, 40], [-330, -20]].map(([a, b], i) => <g key={i}><rect x={a} y={b} width="70" height="56" fill="#9c8f76" stroke="#1a201b" strokeWidth="4" /><text x={a + 35} y={b + 36} textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="18" fill="#2a2620">TV</text></g>)}
            {/* человек */}
            <g transform="translate(-80,0)" stroke="#1a201b" strokeWidth="4" strokeLinejoin="round">
              <path d="M-40 140 l-10 -120 h100 l-10 120 z" fill="#4c5258" />
              <path d="M-56 -100 q56 -26 112 0 l8 130 h-128 z" fill="#c6e23a" />
              <rect x="-50" y="-40" width="100" height="10" fill="#e8ecef" strokeWidth="0" />
              <text x="0" y="0" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#1d2a10" stroke="none">KOWALSKI</text>
              {/* голова: со спины / в профиль с бородой */}
              <circle cx="0" cy="-140" r="38" fill="#c7a98e" />
              <path d="M-38 -150 q0 -46 38 -46 q38 0 38 46 q-20 -22 -76 0z" fill="#2c231d" />
              {turn ? <path d="M6 -130 q36 -6 34 14 q-6 40 -40 44 q-28 -4 -34 -30 q10 4 40 -28z" fill="#2c231d" /> : <path d="M-36 -126 q36 50 72 0 q-6 30 -36 34 q-30 -4 -36 -34z" fill="#2c231d" />}
              <rect x="40" y="-60" width="90" height="70" fill="#9c8f76" transform="rotate(-8 85 -25)" />
            </g>
          </g>
          {/* шум и строки */}
          <g opacity=".22">{Array.from({length: 40}).map((_, i) => <rect key={i} x="-440" y={-340 + ((i * 16 + f * 3) % 620)} width="880" height="3" fill="#fff" />)}</g>
          {Array.from({length: 60}).map((_, i) => <rect key={i} x={-440 + rand(i + f * 3) * 880} y={-340 + rand(i * 7 + f) * 620} width="3" height="3" fill="#fff" opacity=".35" />)}
          <circle cx="-405" cy="-305" r="12" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
          <text x="-385" y="-293" fontFamily="Rubik" fontWeight="800" fontSize="32" fill="#fff">REC · CAM 4 · DOCK 9</text>
          <text x="420" y="262" textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#fff">12/19 02:14:{String(7 + (Math.floor(f / 30) % 50)).padStart(2, '0')}</text>
        </g>
      </g>
    </S>
  );
};
export const hTablet = (cx: number, cy: number, rot = 0, s = 1) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="3"><rect x="-38" y="-28" width="76" height="56" rx="6" fill="#1b1c20" /><rect x="-32" y="-22" width="64" height="44" fill="#4a5a50" /></g>,
);
export const hBadge = (cx: number, cy: number, rot = 0) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2"><rect x="-12" y="-16" width="24" height="32" rx="3" fill="#fff" /><rect x="-12" y="-16" width="24" height="8" fill="#1d3a6b" /><circle cx="0" cy="4" r="5" fill="#c7a98e" strokeWidth="1.2" /></g>,
);
/** пена для бритья в координатах рига (360×520), справа от линии p (0..1) */
export const foam = (p: number) => {
  const x0 = 143 + p * 76;
  return svgStr(
    <g>
      <clipPath id="foam5"><rect x={x0} y="100" width="120" height="80" /></clipPath>
      <g clipPath="url(#foam5)">
        <path d="M141 112 Q143 140 160 150 Q180 162 200 150 Q217 140 219 112 Q210 126 202 128 Q193 127 180 129 Q167 127 158 128 Q150 126 141 112 Z" fill="#fbfdff" stroke="#cfd8e0" strokeWidth="1.5" />
        {Array.from({length: 14}).map((_, i) => <circle key={i} cx={146 + rand(i) * 68} cy={124 + rand(i + 9) * 26} r={2 + rand(i + 4) * 3} fill="#fff" stroke="#d8e2ea" strokeWidth="1" />)}
      </g>
    </g>,
  );
};
export const hRazor = (cx: number, cy: number, rot = 0) => svgStr(
  <g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="2"><rect x="-3" y="-4" width="6" height="40" rx="3" fill="#2f80ed" /><rect x="-12" y="-12" width="24" height="10" rx="3" fill="#d4d8de" /></g>,
);
