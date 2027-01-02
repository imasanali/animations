import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, Freeze, spring} from 'remotion';
import dataA from '../data/ep07a.json';
import dataB from '../data/ep07b.json';
import dataC from '../data/ep07.json';
import '../ep03/coat';
import '../ep04/rigfix';
import '../ep05/rig5';
import {CROWD} from './townsfolk';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {RIGS} from '../characters/rigs';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, Bathroom, MirrorFrame, Kitchen, Sink} from '../ep01/sets';
import {Thought, Subs, TitleCard, EndCard, Sparkles} from '../ep01/overlays';
import {S, Night, Dawn, Warehouse, VestOn} from '../ep02/sets';
import {svgStr, handPt, hBunny, hPen, hBox, Hallway, OutsideNight, BedroomWall, Wardrobe, NeighborWall, NeighborWindowFrame, WIN, WarehouseExt} from '../ep02/props2';
import {Seg, Clip, Badge} from '../ep02/Ep02';
import {StreetDay, Flurry, FrostWindow, NightYard, PorchBack, PorchDoor, DOORGAP, SUV} from '../ep03/props3';
import {Garage, Workbench, BusStop, Bus, MixerBox, hMixerBox, FrostDigit, NightYardLeaving, hWrench} from '../ep04/props4';
import {Mixer, LilyCard, TicketRedeemed, WallClock, Suitcase, PhoneChat, hTablet, hBadge, foam, hRazor} from '../ep05/props5';
import {BigHand} from '../ep01/props';
import {Store} from '../ep01/sets';
import {Sepia, Lockers, Van as VanBack} from '../ep02/sets';
import {hVest, VanSide, PickupSide, hPhone, FrontDoor} from '../ep02/props2';
import {LockerOpen} from '../ep02/sets';
import {FrontDoorLeaf} from '../ep02/Ep02';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const PARTS: Record<'a' | 'b' | 'c', {data: Data; pub: string}> = {
  c: {data: dataC as unknown as Data, pub: 'ep07'},
  a: {data: dataA as unknown as Data, pub: 'ep07a'},
  b: {data: dataB as unknown as Data, pub: 'ep07b'},
};
export const EP07A_FRAMES = Math.round(dataA.duration * FPS);
export const EP07B_FRAMES = Math.round(dataB.duration * FPS);
export const EP07_FRAMES = Math.round(dataC.duration * FPS);
const PartCtx = createContext<'a' | 'b' | 'c'>('a');

export type L = {name: string; from: number; to: number; text: string; words: number[]; visemes: [number, string][]; thought: boolean; missing: boolean};
const useLines = (n: number | string): L[] => {
  const {data} = PARTS[useContext(PartCtx)];
  const s = data.shots.find((x) => String(x.shot) === String(n))!;
  return data.lines.filter((l) => String(l.shot) === String(n)).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
export const talk = (l?: L): Talk => (l && !l.thought && !l.missing ? {from: l.from, visemes: l.visemes} : null);
export const wf = (l: L | undefined, k: number) => (l ? Math.round(l.from + (l.words[Math.min(k, l.words.length - 1)] ?? 0) * FPS) : 0);
export const wordIdx = (l: L | undefined, re: RegExp, last = false) => {
  if (!l) return 0; const t = l.text.split(/\s+/).filter((x) => x !== '—');
  const ix = t.map((x, i) => (re.test(x) ? i : -1)).filter((i) => i >= 0);
  return ix.length ? (last ? ix[ix.length - 1] : ix[0]) : 0;
};
export const ww = (l: L | undefined, re: RegExp) => wf(l, wordIdx(l, re));

/* ===================================== ХЕЛПЕРЫ ===================================== */
const FACE_Y: Record<string, number> = {lily: 287};
type P = {x: number; y: number; h: number};
export const at = (name: string, cx: number, cy: number, h: number): P => ({x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
export const lin = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const easeOut = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
export const walkAt = (f: number, f0: number, f1: number, x0: number, x1: number, h: number, stride = 0.42) => {
  const x = lin(f, f0, f1, x0, x1);
  return {x, walk: f > f0 && f < f1 ? Math.abs(x - x0) / (stride * h) : undefined};
};
export const O = '#262421';
export const R: React.FC<RigProps> = (p) => <Rig {...p} />;
export const LILY_HANDS = {la: -25, ra: 25, front: true as const, over: true as const};
const LILY_BUNNY = hBunny(180, 420, 0.26);
const RAISE: {la: [number, number, boolean]; ra: [number, number, boolean]} = {la: [158, 1, true], ra: [-162, 1, true]};
const VEST = svgStr(<VestOn />);
/** бинокль у глаз (координаты рига) + руки, которые его держат */
const BINO = svgStr(<g stroke={O} strokeWidth="2.4" strokeLinejoin="round">
  <rect x="166" y="98" width="28" height="10" rx="3" fill="#2b2b2e" />
  <rect x="140" y="88" width="32" height="36" rx="8" fill="#3a3a3e" /><rect x="188" y="88" width="32" height="36" rx="8" fill="#3a3a3e" />
  <ellipse cx="156" cy="88" rx="14" ry="5" fill="#8fb4d8" /><ellipse cx="204" cy="88" rx="14" ry="5" fill="#8fb4d8" />
</g>);
export const BINO_ARMS = {la: [-179, 0.54] as [number, number], ra: [179, 0.54] as [number, number], over: true as const, front: true as const, hold: BINO};
/** плавный переход позы руки */
const armMix = (k: number, a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Карл без планшета-клипборда: свободная левая рука (как в Ep02) */
const carlFree = (a: number | [number, number] = 0, item = ''): Partial<RigProps> => {
  const r = RIGS.carl; const [ang, k] = Array.isArray(a) ? a : [a, 1];
  const tf = `rotate(${ang} 134 184) translate(134 184) scale(1 ${k}) translate(-134 -184)`;
  return {hide: ['left-arm', 'acc-clipboard', 'left-hand'], hold: `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rarm}</g></g>` + item + `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rh}</g></g>`};
};

export const Words: React.FC<{ls: (L | undefined)[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>{ls.filter((l): l is L => !!l && !l.missing).map((l) => l.thought
    ? <ChainThought key={l.name} l={l} {...bubble} />
    : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}</>
);
const ChainThought: React.FC<{l: L; x?: number; y?: number; tail?: [number, number]}> = ({l, x, y = 340, tail}) => {
  const toks = l.text.replace(/—/g, ' — ').split(/\s+/).filter(Boolean);
  const parts: {text: string; i0: number}[] = []; let cur: number[] = [];
  const flush = () => {
    if (!cur.length) return;
    const n = cur.length; let m = Math.ceil(n / 2);
    const commas = cur.map((ti, k) => (/[,—]$/.test(toks[ti]) || toks[ti] === '—' ? k + 1 : -1)).filter((k) => k > 2 && k < n - 2);
    if (commas.length) m = commas.reduce((a, b) => (Math.abs(b - n / 2) < Math.abs(a - n / 2) ? b : a));
    const halves = n > 9 ? [cur.slice(0, m), cur.slice(m)] : [cur];
    halves.forEach((h) => parts.push({text: h.map((i) => toks[i]).join(' '), i0: h[0]}));
    cur = [];
  };
  toks.forEach((t, i) => { cur.push(i); if (/[.?!]$/.test(t)) flush(); });
  flush();
  const wIdx = (ti: number) => toks.slice(0, ti).filter((t) => t !== '—').length;
  const st = (ti: number) => Math.round(l.from + (l.words[wIdx(ti)] ?? l.words[l.words.length - 1] ?? 0) * FPS);
  return (<>{parts.map((p, j) => {
    const a = st(p.i0) - 2; const b = j + 1 < parts.length ? st(parts[j + 1].i0) - 9 : l.to + 6;
    return <Thought key={j} text={p.text.replace(/^—\s*/, '')} from={a} to={b} x={x} y={y} tail={tail} />;
  })}</>);
};
const Plaque: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const k = tween(f, 22, 32, 0, 1); const b = Math.sin(f / 4) * 8;
  return (
    <div style={{marginTop: 70, transform: `scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: YELLOW, color: '#111', fontSize: 52, padding: '12px 34px', borderRadius: 20, border: '7px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>{text}</div>
      <div style={{fontSize: 120, marginTop: 20, transform: `translateY(${b}px)`}}>⬇️</div>
    </div>
  );
};
const Tears: React.FC<{x: number; y: number; f: number; gap?: number}> = ({x, y, f, gap = 150}) => (
  <S>{[0, 1].map((i) => { const t = ((f + i * 22) % 44) / 44; return <path key={i} transform={`translate(${x + i * gap},${y + t * 160})`} opacity={1 - t} d="M0 -22 Q16 0 0 16 Q-16 0 0 -22 Z" fill="#bfe6ff" stroke={O} strokeWidth="4" />; })}</S>
);
const DEBT = (n: string, days: number, extra?: string) => <>{n} · <span style={{color: '#c23b3b'}}>{days} DAYS LEFT</span>{extra ? <> · <span style={{color: '#c23b3b'}}>{extra}</span></> : null}</>;
/** стол на переднем плане (кухня) */
export const TableFront: React.FC<{y?: number; x0?: number; x1?: number}> = ({y = 1500, x0 = -40, x1 = 1120}) => (
  <S><rect x={x0} y={y} width={x1 - x0} height="60" fill="#a7825a" stroke={O} strokeWidth="8" /><rect x={x0} y={y + 60} width={x1 - x0} height="400" fill="#6f5a45" /></S>
);
export const KitchenNight: React.FC<{blur?: number; dark?: number}> = ({blur = 3, dark = 0.55}) => (<><BG blur={blur}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={dark} /></>);
export const Lamp: React.FC<{x: number; y: number; a?: number}> = ({x, y, a = 0.35}) => (
  <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, rgba(255,214,140,${a}) 0%, rgba(255,214,140,0) 45%)`, mixBlendMode: 'screen'}} />
);

/* ===================================== ОБЩИЕ СЦЕНЫ ===================================== */
/** стол на кухне: миксер с бантом, открытка, квитанция */
const TableGift: React.FC<{x?: number; y?: number; s?: number; bow?: number; card?: number}> = ({x = 420, y = 1500, s = 0.62, bow = 1, card = 1}) => (
  <S>
    <Mixer x={x} y={y} s={s} clean={1} bow={bow} />
    {card ? <LilyCard x={x + 300 * s} y={y - 20 * s} s={0.45 * s * 1.6} rot={-10} /> : null}
    <TicketRedeemed x={x - 330 * s} y={y - 20 * s} s={0.55 * s * 1.6} rot={8} />
  </S>
);
/** Дана с чемоданом останавливается у кухни; Рэй спит за столом */
const DanaFindsBow: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = walkAt(f, 0, Math.min(40, d - 10), 1180, 720, 1800, 0.36);
  const ra: [number, number] = [-24, 0.95];
  return (<Camera dur={d} zoom={[1, 1.06]} origin="45% 70%">
    <KitchenNight dark={0.65} />
    <R name="ray_clean" x={250} y={2000} h={1650} emotion="neutral" eyes="closed" face="rest" seed={11} tilt={24} idle={0.4} la={[-40, 0.7]} ra={[40, 0.7]} over />
    <TableFront y={1460} x0={-40} x1={760} />
    <TableGift x={430} y={1460} s={0.55} />
    <Lamp x={430} y={1250} a={0.18} />
    <R name="dana_coat" x={w.x} y={2040} h={1800} walk={w.walk} emotion="sad" eyes={f > 44 ? 'wide' : 'half'} face={f > 44 ? 'shock' : 'rest'} seed={12} tilt={f > 44 ? -6 : 0}
      ra={ra} front="r" hold={''} />
    <S><Suitcase x={w.x + 250} y={2000} s={0.75} handle={1} /></S>
  </Camera>);
};


/** запись камеры: зернисто, но лицо бородача видно чётко. zoom 0..1 — наезд на лицо */
const FACE_PT: [number, number] = [470, 840];
const CCTVFace: React.FC<{zoom?: number; ring?: boolean}> = ({zoom = 0, ring}) => {
  const f = useCurrentFrame(); const z = 1 + zoom * 2.4;
  return (<AbsoluteFill style={{background: '#22262c'}}>
    <S><rect x="60" y="560" width="960" height="760" rx="50" fill="#1b1c20" stroke={O} strokeWidth="10" /></S>
    <div style={{position: 'absolute', left: 100, top: 600, width: 880, height: 620, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -100, top: -600, width: 1080, height: 1920, transform: `scale(${z})`, transformOrigin: `${FACE_PT[0]}px ${FACE_PT[1]}px`, filter: 'grayscale(0.55) contrast(1.15) brightness(0.95)'}}>
        <BG blur={2}><Warehouse /></BG>
        <Night a={0.35} />
        <S><VanSide x={900} y={1230} s={0.75} open={1} /></S>
        <R name="beardman" {...at('ray', FACE_PT[0], FACE_PT[1], 900)} emotion="neutral" eyes="half" seed={70} tilt={-3} idle={0.4} hold={VEST + hBox(...handPt('ray', 'r', -35, 0.85), 0.9)} la={[-35, 0.85]} ra={[35, 0.85]} over front />
        <AbsoluteFill style={{background: 'rgba(70,140,90,.18)', mixBlendMode: 'multiply'}} />
      </div>
      <svg width={880} height={620} style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity=".18">{Array.from({length: 40}).map((_, i) => <rect key={i} x="0" y={(i * 16 + f * 3) % 620} width="880" height="3" fill="#fff" />)}</g>
        {Array.from({length: 70}).map((_, i) => <rect key={i} x={rand(i + f * 3) * 880} y={rand(i * 7 + f) * 620} width="3" height="3" fill="#fff" opacity=".35" />)}
        <circle cx="35" cy="35" r="12" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
        <text x="55" y="47" fontFamily="Rubik" fontWeight="800" fontSize="32" fill="#fff">REC · CAM 4 · DOCK 9</text>
        <text x="860" y="600" textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#fff">12/19 02:14:{String(7 + (Math.floor(f / 30) % 50)).padStart(2, '0')}</text>
        {ring ? <circle cx={FACE_PT[0] - 100} cy={FACE_PT[1] - 600 + 20} r={zoom > 0.5 ? 210 : 70} fill="none" stroke="#ff3b30" strokeWidth="9" opacity={Math.floor(f / 10) % 2 ? 1 : 0.5} /> : null}
      </svg>
    </div>
  </AbsoluteFill>);
};
export const Caption: React.FC<{text: string; sub?: string; from?: number; top?: number}> = ({text, sub, from = 4, top = 360}) => {
  const f = useCurrentFrame(); const k = easeOut(f, from, from + 10, 0, 1);
  return (<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k, transform: `translateY(${(1 - k) * -30}px)`}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 72, color: '#fff', background: 'rgba(0,0,0,.6)', padding: '10px 34px', borderRadius: 18, letterSpacing: 3}}>{text}</div>
    {sub ? <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 46, color: YELLOW, marginTop: 14, textShadow: '0 4px 0 #000', background: 'rgba(0,0,0,.6)', padding: '8px 24px', borderRadius: 16, maxWidth: 900, textAlign: 'center', lineHeight: 1.15}}>{sub}</div> : null}
  </div>);
};

/* ================================ ЧАСТЬ 2 ================================ */
/** закрытый склад снаружи, ворота закрываются, Рэй уходит */
const GateOut: React.FC<{d: number; f0?: number}> = ({d}) => {
  const f = useCurrentFrame(); const g = lin(f, 0, 40, 0, 1); const w = walkAt(f, 4, d, 560, 300, 900, 0.4);
  return (<Camera dur={d} zoom={[1, 1.05]}>
    <BG><WarehouseExt /></BG>
    <R name="ray_clean_coat" x={w.x} y={1780} h={900} walk={w.walk} flip emotion="sad" eyes="half" seed={60} />
    <S>{Array.from({length: 9}).map((_, i) => <rect key={i} x={1080 - g * 640 + i * 70} y="1080" width="14" height="720" fill="#9aa3ad" stroke={O} strokeWidth="4" />)}
      <rect x={1080 - g * 640} y="1100" width="640" height="16" fill="#9aa3ad" stroke={O} strokeWidth="4" /><rect x={1080 - g * 640} y="1500" width="640" height="16" fill="#9aa3ad" stroke={O} strokeWidth="4" /></S>
    <Flurry a={0.4} />
  </Camera>);
};
const SfxWordLite: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const s = 1 + Math.max(0, 1 - (f % 8) / 4) * 0.15;
  return <div style={{position: 'absolute', left: 0, right: 0, top: 520, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 130, color: YELLOW, WebkitTextStroke: '18px #000', paintOrder: 'stroke fill', transform: `rotate(-6deg) scale(${s})`}}>{text}</div>;
};
const SfxBig: React.FC<{text: string; at: number}> = ({text, at: t0}) => {
  const f = useCurrentFrame(); const s = easeOut(f, t0, t0 + 6, 2, 1);
  return <div style={{position: 'absolute', left: 0, right: 0, top: 360, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 170, color: '#ff5a3c', WebkitTextStroke: '20px #000', paintOrder: 'stroke fill', transform: `rotate(-8deg) scale(${s})`}}>{text}</div>;
};
export const NextTag: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const k = tween(f, 22, 32, 0, 1); const b = Math.sin(f / 4) * 6;
  return <div style={{marginTop: 70, transform: `scale(${k}) translateY(${b}px)`, background: YELLOW, color: '#111', fontSize: 56, padding: '12px 34px', borderRadius: 20, border: '7px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>{text}</div>;
};
/* ===================================== EP 6: НОВЫЕ ПРОПСЫ ===================================== */
/** большой хук-текст на весь экран */
export const HookText: React.FC<{lines: React.ReactNode[]; top?: number; size?: number}> = ({lines, top = 1300, size = 150}) => {
  const f = useCurrentFrame(); const k = spring({frame: f + 4, fps: FPS, config: {damping: 9, stiffness: 260}});
  return (<div style={{position: 'absolute', left: 20, right: 20, top, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, color: '#fff', WebkitTextStroke: `${size / 6}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${size / 10}px 0 rgba(0,0,0,.55)`, transform: `scale(${1.7 - 0.7 * k})`}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>);
};
/** красный штамп */
export const Stamp: React.FC<{text: string; at?: number; top?: number; size?: number; color?: string}> = ({text, at: t0 = 0, top = 560, size = 170, color = '#e23b3b'}) => {
  const f = useCurrentFrame(); if (f < t0) return null;
  return (<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color, border: `${size / 12}px solid ${color}`, borderRadius: 26, padding: '0 40px', transform: `rotate(-12deg) scale(${easeOut(f, t0, t0 + 6, 2.2, 1)})`, background: 'rgba(255,255,255,.88)', letterSpacing: 8}}>{text}</div>
  </div>);
};
/** малая плашка «OTHER LIFE · EP 6 · PART 1» поверх действия */
export const SeriesTag: React.FC<{text: string; from?: number}> = ({text, from = 6}) => {
  const f = useCurrentFrame(); const k = easeOut(f, from, from + 8, 0, 1);
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${0.7 + 0.3 * k})`}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#111', background: YELLOW, border: '6px solid #000', borderRadius: 16, padding: '6px 26px', boxShadow: '0 6px 0 rgba(0,0,0,.45)'}}>{text}</div>
  </div>);
};
/** кухня днём / утром с окном и инеем-цифрой слева */
export const KitchenMorning: React.FC<{digit?: string; blur?: number}> = ({digit = '2', blur = 1}) => (<>
  <BG blur={blur}><Kitchen table={false} fridgeArt="crossed" /></BG>
  <S>
    <rect x="40" y="560" width="380" height="460" fill="#5e4a3a" stroke={O} strokeWidth="10" />
    <rect x="60" y="580" width="340" height="420" fill="#cfdbe8" />
    <rect x="60" y="580" width="340" height="420" fill="#fff" opacity=".6" />
    <text x="230" y="900" textAnchor="middle" fontFamily="PatrickHand" fontSize="300" fill="#0b1020" opacity=".5">{digit}</text>
    <rect x="224" y="580" width="12" height="420" fill="#5e4a3a" />
  </S>
  <Dawn />
</>);
/** шнурок без бейджа на столе */
const Lanyard: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x},${y}) scale(${s})`}><path d="M-120 0 Q-80 -60 0 -20 Q80 30 130 -10" fill="none" stroke="#2f6db5" strokeWidth="14" strokeLinecap="round" /><rect x="120" y="-24" width="26" height="30" rx="6" fill="#c9ced6" stroke={O} strokeWidth="5" /></g>
);
/** рисунок Лили «WANTED: BEARD MAN»; draw 0..1 — дорисовывается; caught — штамп */
const Wanted: React.FC<{x: number; y: number; s?: number; rot?: number; draw?: number; caught?: number}> = ({x, y, s = 1, rot = 0, draw = 1, caught = 0}) => {
  const p = (k: number) => Math.max(0, Math.min(1, (draw - k) * 5));
  return (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
    <rect x="-200" y="-260" width="400" height="520" fill="#fbfaf5" stroke={O} strokeWidth="8" />
    <text x="0" y="-180" textAnchor="middle" fontFamily="PatrickHand" fontSize="62" fill="#c23b3b" opacity={p(0)}>WANTED</text>
    <g opacity={p(0.2)}><circle cx="0" cy="-60" r="50" fill="none" stroke="#2b2b2b" strokeWidth="7" /><circle cx="-16" cy="-70" r="5" fill="#2b2b2b" /><circle cx="16" cy="-70" r="5" fill="#2b2b2b" /></g>
    <path d="M-48 -50 Q-50 20 0 30 Q50 20 48 -50 Q30 -20 0 -24 Q-30 -20 -48 -50Z" fill="#5a3a22" opacity={p(0.4)} />
    <g opacity={p(0.55)}><path d="M-70 40 L-80 170 L80 170 L70 40 Z" fill="#ff8a2a" stroke="#2b2b2b" strokeWidth="6" /><path d="M-70 40 L-130 140 M70 40 L130 140 M-40 170 L-50 230 M40 170 L50 230" stroke="#2b2b2b" strokeWidth="7" /></g>
    <text x="0" y="230" textAnchor="middle" fontFamily="PatrickHand" fontSize="46" fill="#2b2b2b" opacity={p(0.8)}>BEARD MAN</text>
    {caught > 0 ? <g transform={`rotate(-14) scale(${1 + (1 - caught) * 1.4})`} opacity={caught}><rect x="-170" y="-60" width="340" height="110" rx="14" fill="none" stroke="#e23b3b" strokeWidth="12" /><text x="0" y="28" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="84" fill="#e23b3b">CAUGHT</text></g> : null}
  </g>);
};
/** фото фургона с номером на телефоне Рэя (треснувший экран) */
const VanPhoto: React.FC<{k?: number}> = ({k = 1}) => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{background: '#20242c'}}>
    <S>
      <g transform={`translate(540,1000) scale(${0.9 + 0.1 * k})`}>
        <rect x="-330" y="-640" width="660" height="1280" rx="70" fill="#111" stroke={O} strokeWidth="10" />
        <rect x="-300" y="-580" width="600" height="1160" rx="30" fill="#3d4652" />
        <rect x="-300" y="-160" width="600" height="420" fill="#cfd6dc" />
        <path d="M-230 260 V-60 Q-230 -110 -180 -110 H180 Q230 -110 230 -60 V260 Z" fill="#f3f3f0" stroke={O} strokeWidth="8" />
        <rect x="-180" y="-90" width="360" height="110" rx="10" fill="#2a3442" stroke={O} strokeWidth="6" />
        <rect x="-120" y="120" width="240" height="80" rx="10" fill="#fbfaf5" stroke={O} strokeWidth="6" />
        <text x="0" y="148" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="22" fill="#2f6db5">MICHIGAN</text>
        <text x="0" y="190" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="52" fill="#111">4KX 219</text>
        <path d="M-300 -420 L-80 -120 L-140 120 L60 380 M-80 -120 L200 -300" fill="none" stroke="#fff" strokeWidth="4" opacity=".7" />
        <text x="0" y="-480" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#fff">Photos · Dec 16 · 3:41 AM</text>
        <circle cx="0" cy="155" r={150 + Math.sin(f / 4) * 6} fill="none" stroke="#ff3b30" strokeWidth="9" opacity={k > 0.5 ? 1 : 0} />
      </g>
    </S>
  </AbsoluteFill>);
};
/** доска с уликами в гараже */
const EvidenceBoard: React.FC<{n?: number}> = ({n = 4}) => (
  <S>
    <rect x="110" y="380" width="860" height="760" rx="14" fill="#b98a55" stroke={O} strokeWidth="12" />
    <rect x="130" y="400" width="820" height="720" fill="#c99d68" />
    {n > 0 ? <g transform="translate(300,560) rotate(-4)"><rect x="-130" y="-100" width="260" height="200" fill="#fbfaf5" stroke={O} strokeWidth="6" /><rect x="-110" y="-80" width="220" height="130" fill="#e8ebee" /><path d="M-80 40 V-40 Q-80 -60 -60 -60 H60 Q80 -60 80 -40 V40Z" fill="#fff" stroke={O} strokeWidth="5" /><rect x="-40" y="10" width="80" height="24" fill="#fbfaf5" stroke={O} strokeWidth="3" /><text x="0" y="30" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="18">4KX 219</text><text x="0" y="86" textAnchor="middle" fontFamily="PatrickHand" fontSize="26">VAN</text></g> : null}
    {n > 1 ? <g transform="translate(780,560) rotate(5)"><rect x="-130" y="-110" width="260" height="220" fill="#fbfaf5" stroke={O} strokeWidth="6" />{[0, 1, 2, 3].map((i) => <line key={i} x1="-110" y1={-70 + i * 40} x2="110" y2={-70 + i * 40} stroke="#9fb4c8" strokeWidth="3" />)}<text x="0" y="-20" textAnchor="middle" fontFamily="PatrickHand" fontSize="28" fill="#c23b3b">DAMAGED —</text><text x="0" y="20" textAnchor="middle" fontFamily="PatrickHand" fontSize="28" fill="#c23b3b">R. Kowalski</text><text x="0" y="90" textAnchor="middle" fontFamily="PatrickHand" fontSize="24">LOG</text></g> : null}
    {n > 2 ? <Wanted x={320} y={920} s={0.42} rot={4} /> : null}
    {n > 3 ? <g transform="translate(770,930) rotate(-6)"><rect x="-120" y="-150" width="240" height="300" fill="#fbfaf5" stroke={O} strokeWidth="6" /><rect x="-100" y="-130" width="200" height="220" fill="#1f252c" /><path d="M-30 60 V-60 Q-30 -80 -10 -84 V-110 H10 V-84 Q30 -80 30 -60 V60Z" fill="#a8641c" stroke={O} strokeWidth="4" /><rect x="30" y="0" width="60" height="44" fill="#fff59d" stroke={O} strokeWidth="3" /><text x="60" y="28" textAnchor="middle" fontFamily="PatrickHand" fontSize="16">On me.</text><text x="0" y="132" textAnchor="middle" fontFamily="PatrickHand" fontSize="24">LOCKER</text></g> : null}
    <g stroke="#d6372f" strokeWidth="5" fill="none" opacity={n > 1 ? 1 : 0}><path d="M300 560 L780 560" /><path d="M300 560 L320 920" /><path d="M780 560 L770 930" />{n > 3 ? <path d="M320 920 L770 930" /> : null}</g>
    {[[300, 470], [780, 460], [320, 820], [770, 790]].slice(0, n).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="14" fill="#e23b3b" stroke={O} strokeWidth="4" />)}
  </S>
);
/** блокнот Паттерсон */
const Notebook: React.FC<{write?: number}> = ({write = 1}) => {
  const lines = ['Dec 19 · 2:14 AM', 'Kowalski in kitchen.', 'Clean-shaven.', 'Surprisingly handsome.'];
  const shown = write * lines.length;
  return (<AbsoluteFill style={{background: '#3a2a22'}}>
    <S>
      <g transform="translate(540,1000) rotate(-3)">
        <rect x="-420" y="-560" width="840" height="1120" rx="20" fill="#f7f1df" stroke={O} strokeWidth="12" />
        {Array.from({length: 13}).map((_, i) => <line key={i} x1="-400" y1={-440 + i * 80} x2="400" y2={-440 + i * 80} stroke="#a9c3dd" strokeWidth="4" />)}
        <line x1="-300" y1="-560" x2="-300" y2="560" stroke="#e08a8a" strokeWidth="5" />
        {Array.from({length: 8}).map((_, i) => <circle key={i} cx="-370" cy={-480 + i * 140} r="16" fill="#3a2a22" />)}
        <text x="-270" y="-400" fontFamily="PatrickHand" fontSize="46" fill="#777">Dec 18 · 11:50 PM — Lights on. Again.</text>
        {lines.map((t, i) => <text key={i} x="-270" y={-240 + i * 160} fontFamily="PatrickHand" fontSize={i === 0 ? 76 : 70} fill={i === 0 ? '#2f6db5' : '#222'} opacity={Math.max(0, Math.min(1, shown - i))}>{t}</text>)}
        {shown > 3.6 ? <><line x1="-270" y1="250" x2="420" y2="250" stroke="#c23b3b" strokeWidth="7" /><line x1="-270" y1="268" x2="420" y2="268" stroke="#c23b3b" strokeWidth="7" /></> : null}
      </g>
    </S>
  </AbsoluteFill>);
};
/** стена мониторов в будке охраны; tc — тайм-код на главном */
const MonitorWall: React.FC<{tc: string; big?: React.ReactNode}> = ({tc, big}) => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{background: '#0f1218'}}>
    <S>
      <rect x="0" y="1380" width="1080" height="540" fill="#2a2e36" stroke={O} strokeWidth="10" />
      {[[60, 300], [560, 300], [60, 820], [560, 820]].map(([x, y], i) => (
        <g key={i}><rect x={x} y={y} width="460" height="460" rx="16" fill="#1b1c20" stroke={O} strokeWidth="9" />
          <rect x={x + 20} y={y + 20} width="420" height="380" fill={i === 1 ? '#3a4a44' : '#2a3330'} />
          <text x={x + 34} y={y + 60} fontFamily="Rubik" fontWeight="800" fontSize="28" fill="#fff">CAM {i + 1}</text>
          {i === 1 ? <text x={x + 420} y={y + 380} textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="40" fill={YELLOW}>{tc}</text> : null}
          {Array.from({length: 12}).map((_, k) => <rect key={k} x={x + 20} y={y + 20 + ((k * 32 + f * 4) % 380)} width="420" height="2" fill="#fff" opacity=".12" />)}
        </g>))}
    </S>
    {big}
  </AbsoluteFill>);
};
/** запись CAM 2: парковка, Карл отдаёт жилет бородачу у фургона */
const Cam2: React.FC<{give?: number; ring?: boolean}> = ({give = 1, ring}) => {
  const f = useCurrentFrame();
  const la: [number, number] = [lin(give, 0, 1, -10, -70), 1];
  const hp = handPt('carl', 'l', la[0], la[1]);
  return (<AbsoluteFill style={{background: '#22262c'}}>
    <S><rect x="60" y="560" width="960" height="760" rx="50" fill="#1b1c20" stroke={O} strokeWidth="10" /></S>
    <div style={{position: 'absolute', left: 100, top: 600, width: 880, height: 620, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -100, top: -600, width: 1080, height: 1920, filter: 'grayscale(0.6) contrast(1.15)'}}>
        <BG blur={2}><WarehouseExt /></BG><Night a={0.45} />
        <S><VanSide x={760} y={1180} s={0.55} open={1} /><text x="760" y="1150" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="30" fill="#fff">4KX 219</text></S>
        <R name="carl" x={380} y={1240} h={560} emotion="angry" eyes="half" face="smile" seed={80} {...carlFree(la, hVest(...hp))} />
        <R name="beardman" x={600} y={1250} h={600} flip emotion="neutral" eyes="half" seed={81} la={[-30, 0.9]} />
        <AbsoluteFill style={{background: 'rgba(70,140,90,.18)', mixBlendMode: 'multiply'}} />
      </div>
      <svg width={880} height={620} style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity=".18">{Array.from({length: 40}).map((_, i) => <rect key={i} x="0" y={(i * 16 + f * 3) % 620} width="880" height="3" fill="#fff" />)}</g>
        {Array.from({length: 70}).map((_, i) => <rect key={i} x={rand(i + f * 3) * 880} y={rand(i * 7 + f) * 620} width="3" height="3" fill="#fff" opacity=".35" />)}
        <circle cx="35" cy="35" r="12" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
        <text x="55" y="47" fontFamily="Rubik" fontWeight="800" fontSize="32" fill="#fff">REC · CAM 2 · PARKING LOT</text>
        <text x="860" y="600" textAnchor="end" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#fff">12/19 02:09:{String(11 + (Math.floor(f / 30) % 40)).padStart(2, '0')}</text>
        {ring ? <circle cx={hp[0] * 560 / 360 + 380 - 280 - 100 + 30} cy={1240 - 560 * (520 - hp[1]) / 520 - 600 + 20} r="80" fill="none" stroke="#ff3b30" strokeWidth="8" opacity={Math.floor(f / 10) % 2 ? 1 : 0.5} /> : null}
      </svg>
    </div>
  </AbsoluteFill>);
};
/** планшет Карла: ACCESS REVOKED */
const Revoked: React.FC<{k?: number}> = ({k = 1}) => {
  const f = useCurrentFrame(); const blink = Math.floor(f / 6) % 2;
  return (<AbsoluteFill style={{background: '#120c0c'}}>
    <S>
      <g transform="translate(540,1000) rotate(-4)">
        <rect x="-420" y="-560" width="840" height="1120" rx="60" fill="#1b1c20" stroke={O} strokeWidth="12" />
        <rect x="-370" y="-500" width="740" height="1000" rx="20" fill={k > 0.5 ? (blink ? '#c0221a' : '#8e1610') : '#2a3442'} />
        {k > 0.5 ? <>
          <circle cx="0" cy="-170" r="120" fill="none" stroke="#fff" strokeWidth="22" /><rect x="-70" y="-190" width="140" height="40" rx="8" fill="#fff" />
          <text x="0" y="90" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="96" fill="#fff">ACCESS</text>
          <text x="0" y="200" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="96" fill="#fff">REVOKED</text>
          <text x="0" y="330" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="36" fill="#ffd7d2">NORTHSTAR SECURITY</text>
        </> : <text x="0" y="0" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="60" fill="#9fb4c8">SHIFT LOG</text>}
      </g>
    </S>
    {k > 0.5 ? <AbsoluteFill style={{background: 'rgba(255,0,0,.12)', opacity: blink}} /> : null}
  </AbsoluteFill>);
};
/** письмо в службу безопасности */
const MailScreen: React.FC<{sent: number}> = ({sent}) => {
  const f = useCurrentFrame();
  return (<AbsoluteFill style={{background: '#1a1d24'}}>
    <S>
      <g transform={`translate(540,1000) translate(0,${-sent * 900}) scale(${1 - sent * 0.4})`} opacity={1 - sent}>
        <rect x="-360" y="-640" width="720" height="1280" rx="70" fill="#111" stroke={O} strokeWidth="10" />
        <rect x="-330" y="-580" width="660" height="1160" rx="30" fill="#f7f8fa" />
        <text x="-290" y="-480" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#111">New message</text>
        <text x="-290" y="-380" fontFamily="Rubik" fontWeight="700" fontSize="32" fill="#555">To: security@northstar.com</text>
        <line x1="-300" y1="-350" x2="300" y2="-350" stroke="#ddd" strokeWidth="3" />
        <text x="-290" y="-290" fontFamily="Rubik" fontWeight="700" fontSize="32" fill="#111">Pallet 14 — the real thief</text>
        <line x1="-300" y1="-260" x2="300" y2="-260" stroke="#ddd" strokeWidth="3" />
        <rect x="-290" y="-200" width="580" height="120" rx="20" fill="#e8eef6" stroke="#9fb4c8" strokeWidth="4" />
        <text x="-250" y="-125" fontFamily="Rubik" fontWeight="800" fontSize="34" fill="#2f6db5">📎 cam2_0209.mp4</text>
        <rect x="-140" y="380" width="280" height="110" rx="55" fill={f > 40 ? '#1f8f4a' : '#2f6db5'} stroke={O} strokeWidth="6" />
        <text x="0" y="452" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="52" fill="#fff">SEND</text>
      </g>
    </S>
  </AbsoluteFill>);
};
/** забор-сетка */
const Fence: React.FC<{x0?: number; x1?: number; y0?: number; y1?: number}> = ({x0 = -40, x1 = 1120, y0 = 1100, y1 = 1920}) => (
  <S><g opacity=".75" stroke="#aab3bd" strokeWidth="5">
    {Array.from({length: Math.ceil((x1 - x0) / 60) + 14}).map((_, i) => <line key={'a' + i} x1={x0 + i * 60 - 820} y1={y1} x2={x0 + i * 60} y2={y0} />)}
    {Array.from({length: Math.ceil((x1 - x0) / 60) + 14}).map((_, i) => <line key={'b' + i} x1={x0 + i * 60} y1={y1} x2={x0 + i * 60 - 820} y2={y0} />)}
  </g><rect x={x0} y={y0 - 14} width={x1 - x0} height="18" fill="#8a939d" stroke={O} strokeWidth="5" />
    {[x0 + 60, (x0 + x1) / 2, x1 - 60].map((x, i) => <rect key={i} x={x - 10} y={y0 - 20} width="20" height={y1 - y0 + 20} fill="#8a939d" stroke={O} strokeWidth="5" />)}</S>
);
/** парковка склада ночью */
const Lot: React.FC<{blur?: number}> = ({blur = 2}) => (<><BG blur={blur}><WarehouseExt /></BG><Night a={0.5} />
  <AbsoluteFill style={{background: 'radial-gradient(circle at 760px 520px, rgba(255,226,160,.35) 0%, rgba(255,226,160,0) 40%)', mixBlendMode: 'screen'}} /></>);
/** иконки улик над Рэем */
const EvidenceIcons: React.FC<{ats: number[]}> = ({ats}) => {
  const f = useCurrentFrame(); const icons = ['🧔', '🚐', '🔐', '📓'];
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center', gap: 30}}>
    {icons.map((ic, i) => { const k = f >= ats[i] ? spring({frame: f - ats[i], fps: FPS, config: {damping: 9}}) : 0;
      return <div key={i} style={{fontSize: 130, transform: `scale(${k})`, background: '#fff', border: '7px solid #000', borderRadius: 30, width: 180, height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 0 rgba(0,0,0,.4)'}}>{ic}</div>; })}
  </div>);
};
/** счётчик долга, пересчёт с ударом */
/* ===================================== EP 7: НОВЫЕ ПРОПСЫ ===================================== */
export const W = '#fbfaf5';
/** пирог с решёткой; cut — вырезан кусок */
export const Pie: React.FC<{x: number; y: number; s?: number; cut?: boolean; steam?: boolean}> = ({x, y, s = 1, cut, steam}) => {
  const f = useCurrentFrame();
  return (<g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeLinejoin="round">
    <ellipse cx="0" cy="22" rx="150" ry="40" fill="#c9ced6" strokeWidth="6" />
    <ellipse cx="0" cy="0" rx="140" ry="42" fill="#d99a4a" strokeWidth="7" />
    <ellipse cx="0" cy="-4" rx="118" ry="32" fill="#b8642e" strokeWidth="0" />
    {[-80, -40, 0, 40, 80].map((k) => <line key={'a' + k} x1={k - 20} y1="-30" x2={k + 20} y2="26" stroke="#f0c070" strokeWidth="10" strokeLinecap="round" />)}
    {[-60, -20, 20, 60].map((k) => <line key={'b' + k} x1={k + 30} y1="-32" x2={k - 30} y2="26" stroke="#e8b060" strokeWidth="10" strokeLinecap="round" />)}
    <ellipse cx="0" cy="0" rx="140" ry="42" fill="none" strokeWidth="7" />
    {cut ? <path d="M0 0 L120 -24 Q140 0 120 26 Z" fill="#f3d9a8" strokeWidth="6" /> : null}
    {steam ? [-50, 0, 50].map((k, i) => <path key={i} d={`M${k} -50 q-16 -30 0 -60 q16 -30 0 -60`} fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" opacity={0.35 + 0.25 * Math.sin(f / 6 + i)} />) : null}
  </g>);
};
/** вставка на столе: крупный лист бумаги */
export const Desk: React.FC<{children: React.ReactNode; c?: string}> = ({children, c = '#a7825a'}) => (
  <AbsoluteFill style={{background: c}}><S>{Array.from({length: 7}).map((_, i) => <line key={i} x1="0" y1={260 + i * 260} x2="1080" y2={240 + i * 260} stroke="#000" strokeOpacity=".08" strokeWidth="6" />)}{children}</S></AbsoluteFill>
);
const Envelope2: React.FC<{strike: number}> = ({strike}) => (
  <g transform="translate(540,980) rotate(-4)">
    <rect x="-400" y="-260" width="800" height="520" fill="#efe4cf" stroke={O} strokeWidth="10" />
    <text x="-340" y="-140" fontFamily="PatrickHand" fontSize="64" fill="#222">Paycheck — Friday</text>
    <text x="-340" y="-30" fontFamily="PatrickHand" fontSize="64" fill="#c23b3b">Vince — MONDAY</text>
    <text x="-340" y="90" fontFamily="PatrickHand" fontSize="60" fill="#222">Owe: $6,112</text>
    <text x="-340" y="190" fontFamily="PatrickHand" fontSize="60" fill="#222">Have: $0 ???</text>
    <line x1="-350" y1="-160" x2={-350 + strike * 560} y2="-160" stroke="#c23b3b" strokeWidth="10" strokeLinecap="round" />
  </g>
);
const FlyerSchool: React.FC<{x?: number; y?: number; s?: number; rot?: number}> = ({x = 540, y = 980, s = 1, rot = 3}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`}>
    <rect x="-330" y="-440" width="660" height="880" fill={W} stroke={O} strokeWidth="10" />
    <text x="0" y="-340" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="40" fill="#2f6db5">MILLBROOK ELEMENTARY</text>
    <text x="0" y="-220" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="90" fill="#c23b3b">WINTER</text>
    <text x="0" y="-120" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="90" fill="#1f8f4a">FAIR</text>
    {[-180, -60, 60, 180].map((k, i) => <path key={i} d={`M${k} 0 l30 -60 l30 60 z`} fill={['#1f8f4a', '#c23b3b', '#ffd23f', '#2f6db5'][i]} stroke={O} strokeWidth="5" transform="translate(-30,40)" />)}
    <text x="0" y="170" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="54" fill="#222">SUNDAY · 10 AM</text>
    <rect x="-270" y="230" width="540" height="110" rx="20" fill="#ffd23f" stroke={O} strokeWidth="7" />
    <text x="0" y="305" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="48" fill="#111">BAKE SALE TABLE $10</text>
  </g>
);
/** вывеска Лили */
export const ChampSign: React.FC<{x: number; y: number; s?: number; rot?: number; draw?: number}> = ({x, y, s = 1, rot = 0, draw = 1}) => {
  const p = (k: number) => Math.max(0, Math.min(1, (draw - k) * 4));
  return (<g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} strokeLinecap="round" strokeLinejoin="round">
    <rect x="-300" y="-220" width="600" height="440" rx="14" fill="#d9b47c" stroke={O} strokeWidth="9" />
    <text x="0" y="-130" textAnchor="middle" fontFamily="PatrickHand" fontSize="62" fill="#c23b3b" opacity={p(0)}>STATE CHAMPION</text>
    <g opacity={p(0.25)} transform="translate(0,-10) scale(.55)"><Pie x={0} y={0} /></g>
    <path d="M-50 -60 l20 -40 l30 30 l30 -30 l20 40 z" fill="#ffd23f" stroke="#a37a00" strokeWidth="5" opacity={p(0.45)} transform="translate(0,-10)" />
    <text x="0" y="100" textAnchor="middle" fontFamily="PatrickHand" fontSize="80" fill="#1d3f8f" opacity={p(0.6)}>PIE · 2014</text>
    <text x="0" y="180" textAnchor="middle" fontFamily="PatrickHand" fontSize="64" fill="#c23b3b" opacity={p(0.8)}>ONLY 12!</text>
  </g>);
};
/** лист с ценами */
const PriceSheet: React.FC<{k: number}> = ({k}) => (
  <g transform="translate(540,980) rotate(2)">
    <rect x="-380" y="-460" width="760" height="920" fill={W} stroke={O} strokeWidth="10" />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1="-360" y1={-340 + i * 90} x2="360" y2={-340 + i * 90} stroke="#a9c3dd" strokeWidth="4" />)}
    <text x="-320" y="-370" fontFamily="Rubik" fontWeight="900" fontSize="50" fill="#222">LAUNCH PLAN</text>
    <text x="-320" y="-200" fontFamily="PatrickHand" fontSize="66" fill="#222">Bake sale: $3 / slice</text>
    <line x1="-330" y1="-222" x2={-330 + Math.min(1, k * 2) * 600} y2="-222" stroke="#c23b3b" strokeWidth="10" />
    <text x="-320" y="-40" fontFamily="PatrickHand" fontSize="80" fill="#1f8f4a" opacity={lin(k, 0.4, 0.6, 0, 1)}>$35 / pie</text>
    <text x="-320" y="100" fontFamily="PatrickHand" fontSize="80" fill="#c23b3b" opacity={lin(k, 0.65, 0.85, 0, 1)}>ONLY 12</text>
    <text x="-320" y="240" fontFamily="PatrickHand" fontSize="54" fill="#555" opacity={lin(k, 0.85, 1, 0, 1)}>free taste · story · scarcity</text>
  </g>
);
/** спортзал школы с ярмаркой */
export const Gym: React.FC = () => (<>
  <rect width="1080" height="1920" fill="#e8dcc0" />
  {Array.from({length: 10}).map((_, i) => <rect key={i} x="0" y={i * 120} width="1080" height="60" fill="#e0d2b4" />)}
  <rect x="0" y="380" width="1080" height="40" fill="#2f6db5" />
  <rect x="0" y="1300" width="1080" height="620" fill="#c99560" />
  {Array.from({length: 9}).map((_, i) => <line key={i} x1={i * 140 - 100} y1="1300" x2={i * 200 - 500} y2="1920" stroke="#a87840" strokeWidth="5" />)}
  <path d="M0 1500 Q540 1440 1080 1500" fill="none" stroke="#fff" strokeWidth="8" opacity=".7" />
  {/* кольцо */}
  <rect x="820" y="460" width="220" height="150" fill="#fff" stroke={O} strokeWidth="7" /><rect x="880" y="520" width="100" height="70" fill="none" stroke="#e23b3b" strokeWidth="6" />
  <ellipse cx="930" cy="620" rx="60" ry="14" fill="none" stroke="#ff7a1a" strokeWidth="8" />
  {/* баннер */}
  <rect x="120" y="470" width="620" height="150" rx="12" fill="#c23b3b" stroke={O} strokeWidth="8" />
  <text x="430" y="572" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="86" fill="#fff">WINTER FAIR</text>
  {/* гирлянды */}
  {[0, 1].map((r) => <g key={r}><path d={`M-20 ${700 + r * 120} Q540 ${780 + r * 120} 1100 ${700 + r * 120}`} fill="none" stroke="#2b2b2b" strokeWidth="4" />
    {Array.from({length: 14}).map((_, i) => { const t = i / 13; const x = -20 + t * 1120; const y = 700 + r * 120 + 4 * 80 * t * (1 - t); return <circle key={i} cx={x} cy={y + 12} r="12" fill={['#e23b3b', '#ffd23f', '#1f8f4a', '#2f6db5'][(i + r) % 4]} stroke={O} strokeWidth="3" />; })}</g>)}
  {/* трибуны */}
  {[0, 1, 2].map((i) => <rect key={i} x="-20" y={980 + i * 90} width="1120" height="24" fill="#b07b4a" stroke={O} strokeWidth="5" />)}
</>);
export const SNOW = '#f4f7fa';
/* ===== EP7 FIX: helpers ===== */
/** угол и укорочение руки (la/ra), чтобы кисть попала в точку экрана (X, Y) */
export const armTo = (name: string, x: number, y: number, h: number, side: 'l' | 'r', X: number, Y: number): [number, number] => {
  const kid = name.startsWith('lily');
  const [sx0, sy, hx0, hy] = kid ? [152, 346, 138, 428] : [134, 184, 119, 308];
  const sc = h / 520; const rx = 180 + (X - x) / sc; const ry = 490 - (y - Y) / sc;
  const sx = side === 'l' ? sx0 : 360 - sx0; const bx = side === 'l' ? hx0 - sx0 : sx0 - hx0; const by = hy - sy;
  const dx = rx - sx, dy = ry - sy; const L = Math.hypot(dx, dy);
  const k = Math.max(0.35, Math.min(1, Math.sqrt(Math.max(0, L * L - bx * bx)) / by));
  return [((Math.atan2(dy, dx) - Math.atan2(by * k, bx)) * 180) / Math.PI, k];
};
export const mixArm = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const PIEBOX = (cx: number, cy: number, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) scale(${s})`} stroke={O} strokeWidth="2.2" strokeLinejoin="round">
  <path d="M-34 -10 L-28 -22 H28 L34 -10 Z" fill="#efe6d6" /><rect x="-34" y="-10" width="68" height="30" rx="3" fill="#fbfaf5" />
  <ellipse cx="0" cy="-16" rx="18" ry="4" fill="#d99a4a" strokeWidth="1.4" /><path d="M-34 4 H34" stroke="#c23b3b" strokeWidth="3" />
</g>);
export const CASH = (cx: number, cy: number, rot = 0) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.8"><rect x="-22" y="-11" width="44" height="22" rx="2" fill="#8fc38f" /><rect x="-18" y="-7" width="44" height="22" rx="2" fill="#a8d8a0" /><circle cx="4" cy="4" r="4.5" fill="none" strokeWidth="1.4" /></g>);
const CUBE = (cx: number, cy: number, s = 1) => svgStr(<g transform={`translate(${cx},${cy}) scale(${s})`}><rect x="-7" y="-7" width="14" height="14" rx="2" fill="#e0a85a" stroke={O} strokeWidth="1.8" /><rect x="-7" y="-7" width="14" height="5" fill="#b8642e" /><line x1="0" y1="-7" x2="2" y2="-22" stroke="#c9a46a" strokeWidth="2" /></g>);
const TRAY = (cx: number, cy: number, n: number) => svgStr(<g transform={`translate(${cx},${cy})`} stroke={O} strokeWidth="2"><ellipse cx="0" cy="0" rx="40" ry="10" fill="#e8ebee" />{Array.from({length: n}).map((_, i) => <rect key={i} x={-30 + (i % 5) * 13} y={-12 - Math.floor(i / 5) * 7} width="10" height="9" rx="1.5" fill="#e0a85a" strokeWidth="1.4" />)}</g>);
const KNIFE = (cx: number, cy: number, rot: number) => svgStr(<g transform={`translate(${cx},${cy}) rotate(${rot})`} stroke={O} strokeWidth="1.8"><rect x="-4" y="-4" width="8" height="18" rx="2" fill="#3a2a20" /><path d="M-4 14 L4 14 L3 46 Q0 50 -4 44 Z" fill="#dfe4ea" /></g>);
/** ускоренная перемотка */
export const FastFwd: React.FC = () => {
  const f = useCurrentFrame();
  return <div style={{position: 'absolute', right: 60, top: 240, fontFamily: FONT, fontWeight: 900, fontSize: 56, color: '#fff', background: 'rgba(0,0,0,.55)', borderRadius: 16, padding: '6px 22px', opacity: Math.floor(f / 8) % 2 ? 1 : 0.75}}>▶▶ ×4</div>;
};

/** стол ярмарки: столешница в перспективе, пироги стоят на ней; n — сколько пирогов осталось */
const BakeTable: React.FC<{n?: number; sign?: boolean; tag?: string; cubes?: boolean; x?: number}> = ({n = 12, sign = true, tag, cubes, x = 540}) => {
  const back = Array.from({length: 6}).map((_, i) => ({x: 190 + i * 140, y: 1366}));
  const front = Array.from({length: 6}).map((_, i) => ({x: 260 + i * 140, y: 1412}));
  const slots = [...back, ...front]; const shown = slots.slice(0, Math.max(0, Math.min(12, n)));
  return (<g transform={`translate(${x - 540},0)`}>
    <path d="M120 1330 H960 L1000 1440 H80 Z" fill="#f6f4ee" stroke={O} strokeWidth="8" strokeLinejoin="round" />
    <path d="M140 1345 H940" stroke="#e2ddd0" strokeWidth="4" />
    {sign ? <ChampSign x={540} y={1190} s={0.56} rot={-3} /> : null}
    {cubes ? <g transform="translate(540,1300)"><ellipse cx="0" cy="0" rx="120" ry="26" fill="#e8ebee" stroke={O} strokeWidth="5" />{Array.from({length: 10}).map((_, i) => <rect key={i} x={-90 + (i % 5) * 38} y={-18 - Math.floor(i / 5) * 16} width="28" height="22" rx="4" fill="#e0a85a" stroke={O} strokeWidth="3" />)}</g> : null}
    {shown.filter((p) => p.y < 1400).map((p, i) => <Pie key={'b' + i} x={p.x} y={p.y} s={0.5} />)}
    {shown.filter((p) => p.y > 1400).map((p, i) => <Pie key={'f' + i} x={p.x} y={p.y} s={0.5} />)}
    <rect x="80" y="1440" width="920" height="26" fill="#f3f3f0" stroke={O} strokeWidth="7" />
    <path d="M80 1466 H1000 L990 1640 H90 Z" fill="#c23b3b" stroke={O} strokeWidth="7" strokeLinejoin="round" />
    {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M${170 + i * 150} 1470 Q${160 + i * 150} 1560 ${172 + i * 150} 1636`} fill="none" stroke="#9a2a2a" strokeWidth="5" />)}
    <path d="M110 1640 L118 1790 M970 1640 L962 1790" stroke={O} strokeWidth="14" strokeLinecap="round" />
    {cubes ? <g transform="translate(540,1560)"><rect x="-170" y="-34" width="340" height="68" rx="10" fill={W} stroke={O} strokeWidth="5" /><text x="0" y="16" textAnchor="middle" fontFamily="PatrickHand" fontSize="48">FREE TASTE</text></g> : null}
    {tag ? <g transform="translate(860,1560) rotate(-6)"><rect x="-120" y="-50" width="240" height="100" rx="12" fill={W} stroke={O} strokeWidth="6" /><text x="0" y="22" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize={tag.length > 8 ? 40 : 54} fill={tag.includes('SOLD OUT') ? '#c23b3b' : '#111'}>{tag}</text></g> : null}
  </g>);
};
/** люди в зале на заднем плане (дальше стола — меньше) */
const Queue: React.FC<{n: number; x0?: number; y?: number; s?: number; walk?: boolean; skip?: number}> = ({n, x0 = 1150, y = 1640, s = 1, walk, skip = 0}) => {
  const f = useCurrentFrame();
  const ppl = Array.from({length: n}).map((_, i) => ({i, back: i % 2 === 1}));
  return (<>{[...ppl.filter((p) => p.back), ...ppl.filter((p) => !p.back)].map(({i, back}) => {
    const name = CROWD[(i + skip) % CROWD.length]; const kh = (back ? 0.9 : 1) * (0.94 + ((i * 37) % 10) / 100);
    return <R key={i} name={name} x={x0 - i * 175 * s} y={y - (back ? 70 * s : 0)} h={1000 * s * kh} walk={walk ? f / 14 + i * 0.3 : undefined}
      emotion={i % 3 === 0 ? 'happy' : 'neutral'} eyes={i % 4 === 2 ? 'half' : 'open'} face="smile" seed={70 + i} tilt={Math.sin(f / 9 + i) * 3}
      la={walk ? undefined : [Math.sin(f / 14 + i) * 6 - 4, 1]} ra={walk ? undefined : [Math.sin(f / 12 + i * 2) * 6 + 4, 1]} />;
  })}</>);
};
/** продажи у стола: покупатель подходит, отдаёт деньги, берёт пирог, уходит */
const Sales: React.FC<{who: string[]; n0: number; per?: number; sales: number; t0?: number; T?: number; bg?: boolean}> = ({who, n0, per = 1, sales, t0 = 6, T = 18, bg = true}) => {
  const f = useCurrentFrame();
  const RX = 760, RY = 1700, RH = 1250; const CY = 1880, CH = 1250; const CX = 1060, GAP = 170; const MX = 935, MY = 1240;
  const raw = f < t0 ? -1 : Math.floor((f - t0) / T); const cur = Math.min(raw, sales); const u = f < t0 ? T : (f - t0) - raw * T;
  const active = raw >= 0 && raw < sales;
  const reach = active ? Math.sin(Math.PI * Math.min(1, Math.max(0, (u - 3) / (T - 5)))) : 0; const swapped = u >= T * 0.5;
  const sold = Math.max(0, Math.min(sales, raw + (active && swapped ? 1 : 0)));
  const left = Math.max(0, n0 - sold * per);
  const raRest: [number, number] = [6, 1]; const ra = mixArm(raRest, armTo('ray', RX, RY, RH, 'r', MX, MY), reach);
  const rh = handPt('ray', 'r', ra[0], ra[1]);
  const rayHold = active && reach > 0.2 ? (swapped ? CASH(rh[0], rh[1], -12) : PIEBOX(rh[0], rh[1] - 6, per > 1 ? 1.1 : 0.9)) : undefined;
  const people = who.map((name, k) => {
    const j = k - cur; let x = CX + GAP * j; let walk: number | undefined; let la: [number, number] | undefined; let ra2: [number, number] | undefined; let hold: string | undefined; let flip = false; let y = CY;
    if (j >= 0) {
      const step = raw >= 0 ? easeOut(u, 0, 6, 1, 0) : 0; x = CX + GAP * (j + step); if (raw >= 0 && u < 6) walk = u / 6;
      if (j === 0 && active) {
        la = mixArm([-6, 1], armTo(name, x, CY, CH, 'l', MX + 20, MY), reach);
        const lh = handPt(name, 'l', la[0], la[1]);
        if (reach > 0.2) hold = swapped ? PIEBOX(lh[0], lh[1] - 6, per > 1 ? 1.1 : 0.9) : CASH(lh[0], lh[1], 12);
      } else if (j > 0) { la = [Math.sin(f / 11 + k) * 5 - 4, 1]; ra2 = [Math.sin(f / 13 + k) * 5 + 4, 1]; }
    } else {
      const g = f - (t0 + k * T + T - 2); if (g < 0) { x = CX; } else { x = CX - g * 34; walk = g / 7; flip = true; y = CY + 30; }
      la = [-28, 0.72]; ra2 = [28, 0.72]; hold = PIEBOX(180, 262, per > 1 ? 1.1 : 0.95);
      if (x < -300) return null;
    }
    return {k, name, x, y, walk, la, ra: ra2, hold, flip, j};
  }).filter(Boolean) as {k: number; name: string; x: number; y: number; walk?: number; la?: [number, number]; ra?: [number, number]; hold?: string; flip: boolean; j: number}[];
  return (<>
    {bg ? <Queue n={6} x0={700} y={1300} s={0.55} skip={5} /> : null}
    <R name="dana_coat" x={300} y={RY} h={1230} emotion="happy" eyes="open" face="smile" seed={81} tilt={Math.sin(f / 10) * 3} la={[Math.sin(f / 9) * 8 + 4, 1]} ra={active && swapped ? [-30, 0.8] : [-6, 1]} />
    <R name="ray_clean_coat" x={RX} y={RY} h={RH} emotion="happy" eyes="open" face="smile" seed={82} tilt={-reach * 6} ra={ra} hold={rayHold} front={reach > 0.1 ? 'r' : undefined} />
    <S><BakeTable n={left} tag={left > 0 ? `${left} LEFT` : 'SOLD OUT'} /></S>
    {people.filter((p) => p.j > 0).sort((a, b) => b.j - a.j).map((p) => <R key={p.k} name={p.name} x={p.x} y={p.y} h={CH} walk={p.walk} la={p.la} ra={p.ra} emotion="happy" eyes="open" face="smile" seed={90 + p.k} />)}
    {people.filter((p) => p.j <= 0).map((p) => <R key={p.k} name={p.name} x={p.x} y={p.y} h={CH} walk={p.walk} flip={p.flip} la={p.la} ra={p.ra} hold={p.hold} front={p.hold ? true : undefined} emotion="happy" eyes={p.j < 0 ? 'closed' : 'open'} face="smile" seed={90 + p.k} />)}
  </>);
};

/** внедорожник Винса: правильный масштаб (рост человека ≈ высота машины), водитель виден силуэтом */
export const SUV2: React.FC<{x: number; y: number; s?: number; open?: number; driver?: boolean}> = ({x, y, s = 1, open = 0, driver = true}) => (
  <g transform={`translate(${x},${y}) scale(${s})`} stroke={O} strokeWidth="6" strokeLinejoin="round">
    <path d="M-300 0 V-150 Q-300 -170 -280 -175 L-200 -190 L-150 -300 Q-140 -320 -110 -320 H200 Q230 -320 240 -300 L280 -200 Q300 -190 300 -170 V0 Z" fill="#14161b" />
    <path d="M-130 -300 H40 V-200 H-175 Z" fill="#0a0c10" />
    {driver ? <g opacity={0.55 + open * 0.45} stroke="none"><ellipse cx="-40" cy="-250" rx="30" ry="34" fill="#2a2d36" /><path d="M-78 -268 Q-40 -300 -2 -268 L4 -262 H-84 Z" fill="#050608" /><path d="M-90 -200 Q-40 -232 10 -200 Z" fill="#22252d" /></g> : null}
    <rect x="-130" y={-300 + 100 * open} width="170" height={100 * (1 - open)} fill="#2b3a4c" opacity=".72" strokeWidth="0" />
    <path d="M-130 -300 H40 V-200 H-175 Z" fill="none" />
    <path d="M-110 -290 L-60 -210 M-40 -290 L10 -210" stroke="#fff" strokeWidth="3" opacity={0.18 * (1 - open)} />
    <path d="M60 -300 H200 L240 -200 H60 Z" fill="#2b3a4c" opacity=".85" />
    <path d="M-195 -205 L-225 -215 L-232 -190 L-200 -186 Z" fill="#14161b" />
    <rect x="-300" y="-110" width="600" height="18" fill="#2a2d33" />
    <path d="M50 -170 H90" stroke="#888" strokeWidth="6" strokeLinecap="round" />
    <path d="M-290 -150 H-262 V-128 H-290 Z" fill="#f4f1e0" strokeWidth="4" /><path d="M268 -150 H296 V-128 H268 Z" fill="#c23b3b" strokeWidth="4" />
    <circle cx="-180" cy="0" r="60" fill="#1a1a1a" /><circle cx="180" cy="0" r="60" fill="#1a1a1a" />
    <circle cx="-180" cy="0" r="24" fill="#666" /><circle cx="180" cy="0" r="24" fill="#666" />
    <path d="M-300 -180 q140 -30 300 -10" stroke={SNOW} strokeWidth="5" fill="none" opacity=".6" />
    <ellipse cx="0" cy="62" rx="320" ry="16" fill="#000" opacity=".25" stroke="none" />
  </g>
);
/** кирпичная колонна у входа в школу (передний план) */
const Pillar: React.FC<{x1?: number}> = ({x1 = 430}) => (<g>
  <rect x="-20" y="0" width={x1 + 20} height="1920" fill="#a8553c" stroke={O} strokeWidth="10" />
  {Array.from({length: 26}).map((_, i) => <g key={i}><line x1="-20" y1={i * 76} x2={x1} y2={i * 76} stroke="#8f4530" strokeWidth="5" />{[0, 1, 2].map((k) => <line key={k} x1={(i % 2 ? 70 : 0) + k * 150} y1={i * 76} x2={(i % 2 ? 70 : 0) + k * 150} y2={i * 76 + 76} stroke="#8f4530" strokeWidth="5" />)}</g>)}
  <rect x={x1 - 26} y="0" width="26" height="1920" fill="#000" opacity=".18" />
</g>);
/** окно внедорожника крупно: тонированное стекло, силуэт водителя, стекло уходит в дверь */
export const VinceWindow: React.FC<{open: number; talkK?: number}> = ({open, talkK = 0}) => {
  const f = useCurrentFrame(); const gTop = 470 + open * 700;
  const OPEN = 'M120 1170 L250 520 Q270 470 330 470 H1080 V1170 Z';
  return (<S>
    <defs><clipPath id="vw-open"><path d={OPEN} /></clipPath></defs>
    <rect width="1080" height="1920" fill="#6f7a86" />
    <rect y="0" width="1080" height="380" fill="#cfd9e6" opacity=".5" />
    {/* крыша и стойки */}
    <path d="M-40 300 Q540 250 1120 290 V470 H330 Q260 470 240 520 L100 1170 H-40 Z" fill="#14161b" stroke={O} strokeWidth="10" />
    <g clipPath="url(#vw-open)">
      <rect width="1080" height="1920" fill="#0b0c10" />
      {/* салон: подголовник, руль */}
      <path d="M840 520 Q960 500 1000 600 L1010 900 H830 Z" fill="#17191f" />
      <ellipse cx="300" cy="1100" rx="210" ry="60" fill="none" stroke="#22252d" strokeWidth="26" />
      {/* Винс */}
      <g>
        <path d="M300 1180 Q330 900 560 880 Q790 900 820 1180 Z" fill="#1d1f26" />
        <path d="M500 880 L560 960 L620 880" fill="#d9d4c8" stroke="#000" strokeWidth="5" />
        <path d="M440 1010 Q560 1100 680 1010" fill="none" stroke="#e6b83a" strokeWidth="16" strokeDasharray="22 10" />
        <path d="M440 1010 Q560 1100 680 1010" fill="none" stroke="#a37a00" strokeWidth="4" />
        <rect x="518" y="790" width="84" height="100" fill="#b98a66" stroke="#000" strokeWidth="5" />
        <ellipse cx="560" cy="700" rx="128" ry="150" fill="#c99a78" stroke="#000" strokeWidth="6" />
        <path d="M432 690 Q560 600 688 690 V560 H432 Z" fill="#000" opacity=".55" />
        <path d="M455 690 H545 Q548 730 510 734 Q470 734 458 708 Z M575 690 H665 Q662 730 625 734 Q585 734 577 708 Z" fill="#0d0d0f" stroke="#000" strokeWidth="4" />
        <path d="M545 696 H575" stroke="#000" strokeWidth="6" /><path d="M480 700 L500 690" stroke="#fff" strokeWidth="5" opacity=".7" />
        <path d={`M505 ${790 + talkK * 3} Q560 ${822 + talkK * 18} 615 ${790 + talkK * 3}`} fill="#f4f0e6" stroke="#000" strokeWidth="6" />
        <path d="M400 600 Q560 470 720 600 Z" fill="#111" stroke="#000" strokeWidth="5" />
        <path d="M330 610 Q560 560 790 610 Q800 630 780 636 Q560 600 340 636 Q320 630 330 610 Z" fill="#111" stroke="#000" strokeWidth="5" />
        <rect x="430" y="585" width="260" height="18" fill="#3a2a20" />
      </g>
    </g>
    {/* стекло: тонировка поверх салона, уходит вниз */}
    <g clipPath="url(#vw-open)">
      <rect x="0" y={gTop} width="1080" height={1170 - gTop} fill="#1d2838" opacity=".82" />
      <path d={`M300 ${gTop + 60} L460 ${gTop + 380} M520 ${gTop + 40} L700 ${gTop + 420}`} stroke="#fff" strokeWidth="10" opacity=".12" />
      <rect x="0" y={gTop - 8} width="1080" height="16" fill="#3a4250" stroke={O} strokeWidth="4" />
    </g>
    {/* рука с перстнями на кромке стекла */}
    {open > 0.3 ? <g transform={`translate(${760 + Math.sin(f / 20) * 4},${gTop - 4})`}>
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M${i * 40} 0 q-4 -46 18 -50 q22 4 18 50`} fill="#c99a78" stroke={O} strokeWidth="6" />)}
      <rect x="40" y="-34" width="38" height="24" rx="8" fill="#e6b83a" stroke={O} strokeWidth="5" /><circle cx="59" cy="-22" r="7" fill="#c23b3b" />
      <rect x="120" y="-30" width="34" height="20" rx="7" fill="#e6b83a" stroke={O} strokeWidth="5" />
    </g> : null}
    {/* дверь */}
    <path d="M-40 1170 H1120 V1920 H-40 Z" fill="#14161b" stroke={O} strokeWidth="10" />
    <path d="M-40 1250 Q540 1230 1120 1250" fill="none" stroke="#fff" strokeWidth="6" opacity=".14" />
    <rect x="800" y="1330" width="180" height="44" rx="14" fill="#2a2d33" stroke={O} strokeWidth="6" />
    <path d="M-40 1600 H1120" stroke="#000" strokeWidth="6" opacity=".5" />
    {/* зеркало */}
    <path d="M110 1090 L20 1060 Q-20 1060 -20 1110 V1230 Q-20 1260 20 1255 L130 1200 Z" fill="#14161b" stroke={O} strokeWidth="8" />
    <path d="M10 1100 V1220" stroke="#5b7fa8" strokeWidth="14" opacity=".6" />
  </S>);
};

/** лист предзаказов */
export const PreOrders: React.FC<{n: number; cash: number}> = ({n, cash}) => (
  <Desk c="#f3f3f0">
    <g transform="translate(470,960) rotate(-3)">
      <rect x="-360" y="-560" width="720" height="1120" fill={W} stroke={O} strokeWidth="10" />
      <text x="0" y="-470" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="50" fill="#c23b3b">CHRISTMAS PRE-ORDERS</text>
      {Array.from({length: Math.min(n, 18)}).map((_, i) => <text key={i} x="-320" y={-390 + i * 52} fontFamily="PatrickHand" fontSize="40" fill="#222">{i + 1 + Math.max(0, n - 18)}. {['M. Gold', 'Gladys P.', 'The Hendersons', 'B. Ortiz', 'Sue L.', 'Pastor Tim', 'Rita', 'Mitch!!', 'J. Wong', 'Diaz fam.', 'Earl', 'Doris K.'][(i + Math.max(0, n - 18)) % 12]} — apple ×{1 + (i % 2)}</text>)}
    </g>
    <g transform="translate(860,1500)">{Array.from({length: cash}).map((_, i) => <rect key={i} x={-90 + (i % 2) * 8} y={-i * 14} width="180" height="80" rx="6" fill="#8fc38f" stroke={O} strokeWidth="4" />)}</g>
    <text x="860" y="1650" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="60" fill="#1f8f4a">{n} ORDERS</text>
  </Desk>
);
/** школа снаружи, парковка */
const SchoolLot: React.FC = () => (<>
  <rect width="1080" height="1920" fill="#cfd9e6" />
  <rect x="-20" y="520" width="1120" height="640" fill="#a8553c" stroke={O} strokeWidth="9" />
  {Array.from({length: 12}).map((_, i) => <line key={i} x1="-20" y1={560 + i * 50} x2="1100" y2={560 + i * 50} stroke="#8f4530" strokeWidth="4" />)}
  <rect x="380" y="430" width="320" height="110" fill={W} stroke={O} strokeWidth="8" /><text x="540" y="505" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="40" fill="#2f6db5">MILLBROOK ELEM.</text>
  {[90, 290, 790, 990].map((x) => <rect key={x} x={x - 70} y="660" width="140" height="180" fill="#ffe7a0" stroke={O} strokeWidth="8" />)}
  <rect x="460" y="860" width="160" height="300" fill="#5e4a3a" stroke={O} strokeWidth="8" />
  <rect x="-20" y="1160" width="1120" height="760" fill="#8c939b" />
  <path d="M-20 1160 H1100 V1210 Q540 1240 -20 1210 Z" fill="#f4f7fa" />
  {[0, 1, 2, 3].map((i) => <line key={i} x1={i * 330 + 60} y1="1400" x2={i * 330 - 40} y2="1920" stroke="#fff" strokeWidth="10" opacity=".7" />)}
</>);
const Tins: React.FC<{x: number; y: number; fall?: number}> = ({x, y, fall = 0}) => (
  <g>{Array.from({length: 5}).map((_, i) => { const t = fall; const dx = t * (i - 2) * 120; const dy = t * (300 + i * 20); const r = t * (i * 70 - 140);
    return <g key={i} transform={`translate(${x + dx},${y - i * 18 * (1 - t) + dy}) rotate(${r})`}><ellipse cx="0" cy="0" rx="110" ry="24" fill="#c9ced6" stroke={O} strokeWidth="6" /><ellipse cx="0" cy="-6" rx="86" ry="16" fill="#e8ebee" /></g>; })}</g>
);
const MoneyBox: React.FC = () => (
  <Desk>
    <g transform="translate(540,1100)"><rect x="-330" y="-120" width="660" height="300" rx="20" fill="#2f6db5" stroke={O} strokeWidth="10" /><text x="0" y="60" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="54" fill="#fff">COOKIES</text>
      {Array.from({length: 9}).map((_, i) => <rect key={i} x={-260 + i * 50} y={-200 - (i % 3) * 20} width="200" height="90" rx="8" fill="#8fc38f" stroke={O} strokeWidth="4" transform={`rotate(${(i - 4) * 6})`} />)}</g>
  </Desk>
);

/* ================================ ЧАСТЬ 1 ================================ */
type SP = {d: number};
const MEDAL = <g transform="translate(150,470)"><path d="M-30 -80 L0 -10 L30 -80" fill="#2f6db5" stroke={O} strokeWidth="5" /><circle cx="0" cy="20" r="40" fill="#ffd23f" stroke={O} strokeWidth="6" /><text x="0" y="34" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="38">1</text></g>;
const SHOT_A: Record<string, React.FC<SP>> = {
  /* ХУК: очередь, SOLD OUT */
  1: ({d}) => {
    const [l] = useLines(1);
    return (<><Camera dur={d} zoom={[1.25, 1.08]} shake={5}>
      <BG blur={2}><Gym /></BG>
      <Queue n={9} x0={1150} y={1560} s={1} />
      <S><BakeTable n={0} tag="SOLD OUT" /></S>
    </Camera>
    <HookText lines={['SHE HASN\'T BAKED', <span key="y" style={{color: YELLOW}}>IN 7 YEARS.</span>]} top={680} size={120} />
    <Words ls={[l]} subsY={1760} /></>);
  },
  /* ХУК: сразу после звонка Винса из Ep6 — Рэй опускает телефон, долг прыгает */
  2: ({d}) => {
    const [l] = useLines(2); const f = useCurrentFrame();
    const a = easeOut(f, 6, 26, -158, -40); const k = lin(f, 6, 26, 0.5, 0.62);
    return (<>
      <Camera dur={d} zoom={[1.18, 1.04]} origin="50% 40%" shake={f < 10 ? 6 : 0}>
        <KitchenMorning digit="2" /><Night a={0.45} /><Lamp x={600} y={1150} a={0.35} />
        <R name="ray_clean" x={600} y={2000} h={1650} emotion={f < 20 ? 'worried' : 'angry'} eyes={f < 20 ? 'wide' : 'half'} face="frown" seed={1} tilt={f < 20 ? -4 : 5}
          ra={[a, k]} front="r" hold={hPhone(...handPt('ray', 'r', a, k), 0, 1.3)} la={[-40, 0.7]} over="l" />
        <TableFront y={1460} />
      </Camera>
      <DebtJump at={3} days={2} />
      {f < 60 ? <HookText lines={['+$1,000 FEE.', <span key="m" style={{color: YELLOW}}>BY MONDAY.</span>]} top={1240} size={124} /> : null}
      {f >= 50 ? <Words ls={[l]} bubble={{y: 460}} /> : null}
      <SeriesTag text={useContext(PartCtx) === 'c' ? 'OTHER LIFE · EPISODE 7' : 'OTHER LIFE · EP 7 · PART 1'} from={4} />
    </>);
  },
  3: ({d}) => (<>
    <Camera dur={d} zoom={[1, 1.08]} origin="30% 50%">
      <KitchenMorning digit="1" /><Night a={0.4} /><Lamp x={600} y={1150} a={0.35} />
      <R name="ray_clean" x={600} y={2000} h={1650} emotion="worried" eyes="half" seed={1} tilt={6} la={[-40, 0.7]} ra={[40, 0.7]} over />
      <TableFront y={1460} />
      <S><g transform="translate(600,1520) rotate(-6) scale(.3)"><rect x="-400" y="-260" width="800" height="520" fill="#efe4cf" stroke={O} strokeWidth="20" /></g></S>
    </Camera>
    <Badge text={<>$6,112 · <span style={{color: '#c23b3b'}}>1 DAY LEFT</span></>} from={8} top={250} />
  </>),
  4: ({d}) => {
    const [l] = useLines(4); const f = useCurrentFrame(); const k = lin(f, (l?.to ?? d) - 50, (l?.to ?? d) - 30, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.08]}><Desk><Envelope2 strike={k} /></Desk></Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  5: ({d}) => {
    const [l] = useLines(5); const f = useCurrentFrame(); const slide = easeOut(f, 0, 14, 400, 0);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenMorning digit="1" blur={3} /><Night a={0.4} /><Lamp x={540} y={1150} a={0.3} />
      <R name="lily_pj" {...at('lily', 760, 1120, 1450)} talk={talk(l)} emotion="sad" eyes="half" face="rest" seed={2} tilt={-6} {...LILY_HANDS} />
      <TableFront y={1500} />
      <S><FlyerSchool x={420 + slide} y={1560} s={0.26} rot={-8} /></S>
    </Camera><Words ls={[l]} subsY={1360} /></>);
  },
  6: ({d}) => {
    const f = useCurrentFrame(); const c = Math.round(d * 0.45);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.1]}><Desk><FlyerSchool /></Desk></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.1, 1.3]} origin="50% 60%">
        <KitchenNight blur={6} dark={0.35} /><Lamp x={540} y={1100} a={0.5} />
        <TableFront y={1500} />
        <S><Mixer x={540} y={1500} s={1.3} clean={1} bow={1} /></S>
        <Sparkles x={540} y={1150} r={320} n={10} />
      </Camera></Seg>
      {f > c + 6 ? <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', fontSize: 220, transform: `scale(${easeOut(f, c + 6, c + 14, 0, 1)})`}}>💡</div> : null}
    </>);
  },
  7: ({d}) => {
    const [l] = useLines(7);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={8} dark={0.3} /><Lamp x={540} y={900} a={0.3} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={3} tilt={-4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  8: ({d}) => {
    const [l] = useLines(8);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={8} dark={0.3} />
      <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="worried" eyes="wide" face="frown" seed={4} tilt={4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  9: ({d}) => {
    const [l] = useLines(9);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <KitchenNight blur={8} dark={0.3} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="neutral" eyes="open" face="smile" seed={5} tilt={3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Дана смотрит на медаль */
  10: ({d}) => {
    const [l] = useLines(10); const c = Math.round(d * 0.35);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.6, 1.8]} origin="12% 26%"><KitchenNight blur={1} dark={0.3} /><Lamp x={150} y={500} a={0.5} /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.04, 1.1]}>
        <KitchenNight blur={8} dark={0.35} />
        <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l ? {...l, from: l.from - c} : undefined)} emotion="sad" eyes="half" face="frown" seed={6} tilt={-5} look={-0.7} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* «So was I» */
  11: ({d}) => {
    const [l] = useLines(11);
    return (<><Camera dur={d} zoom={[1.08, 1.2]}>
      <KitchenNight blur={10} dark={0.45} /><Lamp x={540} y={760} a={0.25} />
      <R name="ray_clean" {...at('ray', 540, 860, 3200)} talk={talk(l)} emotion="sad" eyes="half" face="rest" seed={7} tilt={-2} />
    </Camera><Words ls={[l]} subsY={1520} /></>);
  },
  /* Дана снимает фартук */
  12: ({d}) => {
    const [l] = useLines(12); const f = useCurrentFrame(); const ra: [number, number] = [lin(f, 10, 30, 0, -100), 0.9];
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={4} dark={0.3} /><Lamp x={540} y={1000} a={0.3} />
      <R name="dana" x={560} y={2040} h={1850} talk={talk(l)} emotion={f > (l?.from ?? 30) + 20 ? 'happy' : 'neutral'} eyes="open" face="smile" seed={8} tilt={-4} ra={ra} front="r" />
    </Camera><Words ls={[l]} subsY={1480} /></>);
  },
  /* FreshWay */
  13: ({d}) => {
    const [lt, lr] = useLines(13); const f = useCurrentFrame(); const c = lr ? lr.from - 4 : d;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.05]}>
        <BG blur={4}><Store part="checkout" /></BG>
        <R name="tasha" {...at('tasha', 540, 720, 2000)} talk={talk(lt)} emotion="raised" eyes="half" seed={9} />
        <S><rect x="-40" y="1240" width="1160" height="80" fill="#8b949b" stroke={O} strokeWidth="9" /><rect x="-40" y="1320" width="1160" height="600" fill="#5f686f" />
          {[0, 1, 2].map((i) => <g key={i} transform={`translate(${(f * 6 + i * 340) % 1300 - 120},1230)`}><path d="M-80 0 Q-90 -110 0 -120 Q90 -110 80 0 Z" fill="#d9c08a" stroke={O} strokeWidth="5" />{[-30, 10, 40].map((x) => <circle key={x} cx={x} cy="-120" r="26" fill="#d6372f" stroke={O} strokeWidth="4" />)}</g>)}</S>
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <BG blur={10}><Store part="checkout" /></BG>
        <R name="ray_clean_coat" {...at('ray', 540, 940, 3100)} talk={talk(lr ? {...lr, from: lr.from - c} : undefined)} emotion="neutral" eyes="half" face="smile" seed={10} />
      </Camera></Seg>
      <Badge text={<>TOTAL: $112.40</>} from={6} top={250} />
      <Words ls={[lt]} subsY={1500} />{lr ? <Words ls={[lr]} subsY={1500} /> : null}
    </>);
  },
  /* миксер ревёт, мука */
  14: ({d}) => {
    const f = useCurrentFrame(); const puff = lin(f, 10, 40, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.08]} shake={f > 8 && f < 50 ? 3 : 0}>
      <KitchenNight blur={3} dark={0.3} /><Lamp x={540} y={900} a={0.4} />
      <R name="dana" x={560} y={2040} h={1800} emotion="happy" eyes="closed" face="smile" seed={11} tilt={Math.sin(f / 4) * 3} />
      <TableFront y={1500} />
      <S><Mixer x={540} y={1500} s={1.1} clean={1} whisk />
        {puff > 0 ? Array.from({length: 14}).map((_, i) => <circle key={i} cx={540 + Math.cos(i) * puff * (120 + i * 18)} cy={1250 - Math.abs(Math.sin(i * 2)) * puff * 380} r={30 + i * 3} fill="#fff" opacity={0.75 * (1 - puff * 0.5)} />) : null}</S>
    </Camera><SfxWordLite text="WHRRRR!" /></>);
  },
  /* монтаж выпечки + часы */
  15: ({d}) => {
    const f = useCurrentFrame(); const q = Math.round(d / 3); const k = Math.min(2, Math.floor(f / q));
    const times = [[23, 40], [1, 15], [2, 50]];
    return (<Camera dur={d} zoom={[1, 1.05]}>
      <Desk c="#d8c4a0">
        {k === 0 ? <g><ellipse cx="540" cy="1000" rx="380" ry="200" fill="#f3e3c0" stroke={O} strokeWidth="8" /><rect x={300 + Math.sin(f / 3) * 80} y="940" width="480" height="70" rx="35" fill="#c9a06a" stroke={O} strokeWidth="7" /></g> : null}
        {k === 1 ? <g>{Array.from({length: 8}).map((_, i) => <path key={i} d={`M${300 + i * 60} 1000 q30 -60 60 0 z`} fill="#f6e7a8" stroke={O} strokeWidth="5" />)}<path d="M640 860 L860 1100" stroke="#c9ced6" strokeWidth="26" strokeLinecap="round" /></g> : null}
        {k === 2 ? <g><rect x="180" y="700" width="720" height="620" rx="20" fill="#2b2b2e" stroke={O} strokeWidth="10" /><rect x="230" y="760" width="620" height="440" rx="14" fill="#ff9a3c" opacity=".85" /><Pie x={540} y={1040} s={1.3} steam /></g> : null}
      </Desk>
      <S><WallClock x={880} y={330} s={1.1} h={times[k][0]} m={times[k][1]} /></S>
    </Camera>);
  },
  /* план цен */
  16: ({d}) => {
    const [l] = useLines(16); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}><Desk><PriceSheet k={lin(f, 4, (l?.to ?? d) - 10, 0, 1)} /></Desk></Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* Лили: marketing department */
  17: ({d}) => {
    const [l] = useLines(17); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenNight blur={6} dark={0.3} /><Lamp x={540} y={1000} a={0.3} />
      <R name="lily_pj" {...at('lily', 540, 820, 2500)} talk={talk(l)} emotion="neutral" eyes="half" face="rest" seed={12} tilt={-4} ra={[110 + Math.sin(f / 3) * 6, 0.8]} over="r" front="r" hold={hPen(...handPt('lily', 'r', 110, 0.8), 160)} />
      <TableFront y={1560} />
      <S><ChampSign x={540} y={1700} s={0.6} draw={lin(f, 0, d, 0.4, 1)} /></S>
    </Camera><Words ls={[l]} subsY={1460} /></>);
  },
  18: ({d}) => (
    <Camera dur={d} zoom={[1, 1.05]}>
      <KitchenNight blur={3} dark={0.3} /><Lamp x={540} y={1000} a={0.35} />
      <R name="ray_clean" x={230} y={2040} h={1750} emotion="happy" eyes="half" face="smile" seed={13} tilt={6} />
      <R name="dana" x={850} y={2040} h={1750} emotion="happy" eyes="half" face="smile" seed={14} tilt={-6} />
      <R name="lily_pj" x={540} y={1880} h={1250} emotion="neutral" eyes="half" seed={15} tilt={-3} {...LILY_HANDS} />
      <TableFront y={1620} />
    </Camera>
  ),
  /* Лили уснула, плед */
  19: ({d}) => {
    const f = useCurrentFrame(); const b = easeOut(f, 10, 34, -500, 0);
    return (<Camera dur={d} zoom={[1.05, 1.12]}>
      <KitchenNight blur={5} dark={0.45} /><Lamp x={540} y={1000} a={0.25} />
      <R name="lily_pj" x={540} y={2080} h={1500} emotion="neutral" eyes="closed" face="smile" seed={16} tilt={28} {...LILY_HANDS} />
      <TableFront y={1600} />
      <S><ChampSign x={420} y={1680} s={0.42} rot={-8} /><g transform={`translate(0,${b})`}><path d="M200 1420 Q540 1360 900 1420 L940 1640 H160 Z" fill="#8a5ab0" stroke={O} strokeWidth="8" opacity={b > -490 ? 1 : 0} />{[260, 420, 580, 740].map((x) => <line key={x} x1={x} y1="1400" x2={x + 20} y2="1600" stroke="#b48fd0" strokeWidth="10" />)}</g></S>
    </Camera>);
  },
  /* рассвет, 12 пирогов */
  20: ({d}) => (
    <Camera dur={d} zoom={[1, 1.08]}>
      <KitchenMorning digit="1" blur={3} />
      <R name="dana" x={820} y={2040} h={1700} emotion="neutral" eyes="closed" face="smile" seed={17} tilt={18} la={[-40, 0.7]} ra={[40, 0.7]} over />
      <TableFront y={1440} />
      <S>{Array.from({length: 6}).map((_, i) => <Pie key={i} x={180 + (i % 3) * 230} y={1400 + Math.floor(i / 3) * 90} s={0.55} steam={i % 2 === 0} />)}</S>
    </Camera>
  ),
  /* Рэй с тарелкой у окна Паттерсон */
  21: ({d}) => {
    const [l] = useLines(21); const f = useCurrentFrame(); const c = Math.round(d * 0.3);
    const plate = svgStr(<g transform={`translate(${handPt('ray', 'r', -60, 1).join(',')})`}><ellipse cx="0" cy="0" rx="40" ry="10" fill="#fff" stroke={O} strokeWidth="2.5" /><path d="M-16 -2 L22 -10 Q26 0 22 6 Z" fill="#d99a4a" stroke={O} strokeWidth="2" /></g>);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.15, 1.2]} origin="50% 40%">
        <BG><NeighborWall /></BG><Dawn />
        <Clip c={`inset(${WIN.y}px ${1080 - WIN.x - WIN.w}px ${1920 - WIN.y - WIN.h}px ${WIN.x}px)`}><AbsoluteFill style={{background: '#ffe0a0'}} />
          <R name="patterson" {...at('patterson', 540, 790, 900)} emotion="raised" eyes="closed" face="smile" seed={18} tilt={Math.sin(f / 4) * 5} {...BINO_ARMS} /></Clip>
        <S><NeighborWindowFrame /></S>
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.05]}>
        <BG blur={2}><NeighborWall /></BG><Dawn />
        <R name="ray_clean_coat" x={540} y={2060} h={1850} talk={talk(l ? {...l, from: l.from - c} : undefined)} emotion="raised" eyes="open" face="smile" seed={19} ra={[-60, 1]} front="r" hold={plate} />
        <Flurry a={0.25} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* Паттерсон пробует → звонит */
  22: ({d}) => {
    const [lp, lr] = useLines(22); const f = useCurrentFrame(); const call = lp ? lp.from - 6 : 40;
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><NeighborWall /></BG><Dawn />
      <R name="patterson" {...at('patterson', 540, 860, 2800)} talk={talk(lp)} emotion={f < call ? 'happy' : 'angry'} eyes={f < call ? 'closed' : 'wide'} face="smile" seed={20} tilt={f < call ? -8 : 4}
        ra={f >= call ? [-158, 0.5] : undefined} front={f >= call ? 'r' : undefined} hold={f >= call ? hPhone(...handPt('patterson', 'r', -158, 0.5), 0, 1.3) : undefined} />
      {f < call ? <Sparkles x={540} y={700} r={300} n={8} /> : null}
    </Camera><Words ls={[lp]} subsY={1500} />{lr ? <Words ls={[lr]} bubble={{y: 360}} /> : null}</>);
  },
  /* спортзал: стоят за столом */
  23: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={1}><Gym /></BG>
      <Queue n={5} x0={-200 + f * 6} y={1290} s={0.5} walk skip={2} />
      <R name="dana_coat" x={300} y={1700} h={1230} emotion="worried" eyes="open" face="smile" seed={21} la={[Math.sin(f / 9) * 6, 1]} ra={[-30 + Math.sin(f / 7) * 8, 0.75]} />
      <R name="ray_clean_coat" x={780} y={1700} h={1250} emotion="neutral" eyes="open" seed={22} ra={[6, 1]} la={[-4, 1]} />
      <S><BakeTable n={12} tag="12 LEFT" /></S>
    </Camera><Caption text="SUNDAY · 10:00 AM" sub="Millbrook Elementary Winter Fair" from={4} /></>);
  },
  /* час — 0 SOLD: все проходят мимо */
  24: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1.04, 1.1]}>
      <BG blur={1}><Gym /></BG>
      <S><WallClock x={160} y={300} s={0.9} h={11} m={f / 10} /></S>
      <Queue n={4} x0={1300 - f * 9} y={1290} s={0.5} walk skip={6} />
      <R name="dana_coat" x={300} y={1700} h={1230} emotion="sad" eyes="half" face="frown" seed={23} tilt={8} la={[-20, 0.7]} ra={[20, 0.7]} />
      <R name="ray_clean_coat" x={780} y={1700} h={1250} emotion="worried" eyes="half" seed={24} />
      <S><BakeTable n={12} tag="0 SOLD" /></S>
      <R name="tf_walt" x={-200 + f * 13} y={1900} h={1300} walk={f / 8} emotion="neutral" eyes="half" seed={83} />
    </Camera>);
  },
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.12]}>
      <BG blur={8}><Gym /></BG>
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} emotion={f > d * 0.6 ? 'angry' : 'neutral'} eyes="half" face="smile" seed={25} tilt={-4} />
    </Camera><Words ls={[l]} bubble={{y: 360}} /></>);
  },
  pause: ({d}) => <PauseScene d={d} />,
  end: ({d}) => (<>
    <Freeze frame={60}><RayGym /></Freeze>
    <EndCard from={0} next={7} like nextLabel="PART 2" question={<>Will she <span style={{color: YELLOW}}>sell out?</span> 👇</>} />
  </>),
};
const RayGym: React.FC = () => (<Camera dur={120} zoom={[1, 1.12]}><BG blur={8}><Gym /></BG><R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} emotion="angry" eyes="half" face="smile" seed={25} tilt={-4} /></Camera>);

/* ===================================== ПАУЗА ===================================== */
const TapFinger: React.FC<{at: number; x: number; y: number}> = ({at: t0, x, y}) => {
  const f = useCurrentFrame() - t0;
  if (f < -6 || f > 40) return null;
  const a = lin(f, -6, 0, 0, 1) * lin(f, 32, 40, 1, 0);
  const press = (k: number) => Math.max(0, 1 - Math.abs(f - k) / 4);
  const p = Math.max(press(4), press(14));
  const ring = (k: number) => (f >= k && f < k + 16 ? <div style={{position: 'absolute', left: x - 90, top: y - 90, width: 180, height: 180, borderRadius: '50%', border: '10px solid #fff', opacity: 1 - (f - k) / 16, transform: `scale(${0.4 + (f - k) / 10})`}} /> : null);
  const heart = f >= 14 ? spring({frame: f - 14, fps: FPS, config: {damping: 9, stiffness: 160}}) : 0;
  return (<AbsoluteFill style={{opacity: a}}>{ring(4)}{ring(14)}
    {heart > 0 ? <div style={{position: 'absolute', left: x - 160, top: y - 330 - (f - 14) * 3, width: 320, textAlign: 'center', fontSize: 260, transform: `scale(${heart})`}}>❤️</div> : null}
    <div style={{position: 'absolute', left: x - 40, top: y - 20 + p * 22, fontSize: 280, transform: `scale(${1 - p * 0.12})`, filter: 'drop-shadow(0 10px 0 rgba(0,0,0,.35))'}}>👆</div>
  </AbsoluteFill>);
};
const LikeButton: React.FC<{at: number; y: number}> = ({at: t0, y}) => {
  const f = useCurrentFrame() - t0; if (f < 0) return null;
  const s = spring({frame: f, fps: FPS, config: {damping: 10, stiffness: 170}}); const on = f > 10; const press = Math.max(0, 1 - Math.abs(f - 10) / 4);
  return (<div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center', transform: `scale(${s * (1 - press * 0.15)})`}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 24, padding: '26px 60px', borderRadius: 100, background: on ? YELLOW : '#fff', border: `8px solid ${O}`, boxShadow: '0 14px 0 rgba(0,0,0,.35)', fontFamily: FONT, fontWeight: 900, fontSize: 90, color: O}}>
      <span style={{fontSize: 110, transform: `rotate(${on ? -12 + Math.sin(f / 3) * 6 : 0}deg)`, display: 'inline-block'}}>👍</span>{on ? 'LIKED!' : 'LIKE'}
    </div></div>);
};
const LikeRain: React.FC<{from: number}> = ({from}) => {
  const f = useCurrentFrame() - from; if (f < 0) return null;
  return (<AbsoluteFill>{Array.from({length: 22}).map((_, i) => { const t = f - i * 2.2; if (t < 0) return null;
    const x = 80 + rand(i + 31) * 920; const y = 1950 - t * (18 + rand(i + 7) * 14);
    return <div key={i} style={{position: 'absolute', left: x - 60, top: y, fontSize: 90 + rand(i + 3) * 70, transform: `rotate(${Math.sin(t / 6 + i) * 18}deg)`, opacity: lin(t, 0, 4, 0, 1)}}>{i % 3 === 0 ? '❤️' : '👍'}</div>; })}</AbsoluteFill>);
};
const PauseScene: React.FC<{d: number}> = ({d}) => {
  const [l] = useLines('pause'); const f = useCurrentFrame();
  const dim = lin(f, 0, 8, 0, 1);
  const tap = ww(l, /^(double|tap)/i); const like = ww(l, /^likes?/i); const go = ww(l, /^Go/);
  const rise = easeOut(f, 6, 20, 1, 0);
  const ra: [number, number, boolean] | [number, number] = f < tap - 4 ? [-150 + Math.sin(f / 3) * 14, 1, true] : f < like + 20 ? [-58, 1.05] : [-20, 0.9];
  return (<>
    <AbsoluteFill style={{filter: `grayscale(${dim * 0.85}) brightness(${1 - dim * 0.45}) blur(${dim * 6}px)`}}><Freeze frame={30}><Camera dur={120} zoom={[1, 1.06]}><BG blur={1}><Gym /></BG><S><BakeTable n={12} tag="0 SOLD" /></S></Camera></Freeze></AbsoluteFill>
    <div style={{position: 'absolute', left: 0, right: 0, top: 270, display: 'flex', justifyContent: 'center', opacity: dim * (Math.floor(f / 15) % 2 === 0 || f > 30 ? 1 : 0.35)}}>
      <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, color: '#fff', background: 'rgba(0,0,0,.55)', border: '6px solid #fff', borderRadius: 24, padding: '10px 40px', letterSpacing: 6}}>⏸ PAUSED</div>
    </div>
    <AbsoluteFill style={{transform: `translateY(${rise * 1100}px)`}}>
      <R name="ray_clean_coat" {...at('ray', 540, 900, 2700)} talk={talk(l)} emotion={f < tap ? 'worried' : 'raised'} eyes={f < tap ? 'wide' : 'open'} face={f > like ? 'smile' : undefined} seed={95} tilt={Math.sin(f / 9) * 3} ra={ra as RigProps['ra']} front="r" />
    </AbsoluteFill>
    <TapFinger at={tap} x={760} y={1150} />
    <LikeButton at={like - 4} y={1380} />
    <LikeRain from={go} />
    {([[tap + 4, 'click', 0.8], [tap + 14, 'click', 0.8], [tap + 15, 'pop', 0.6], [like + 6, 'pop', 0.8], [like + 7, 'jackpot', 0.3], [go, 'jackpot', 0.35]] as [number, string, number][]).map(([t, n, v], i) => (
      <Sequence key={i} from={Math.max(0, t)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={v} /></Sequence>))}
    <Subs text={l.text} from={l.from} to={l.to} words={l.words} y={1650} />{d < 0 ? null : null}
  </>);
};

/* ================================ ЧАСТЬ 2 ================================ */
const LILY_TINS = (x: number, y: number) => svgStr(<g transform={`translate(${x},${y})`}>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx="0" cy={-i * 7} rx="44" ry="10" fill="#c9ced6" stroke={O} strokeWidth="2.5" />)}</g>);
const SHOT_B: Record<string, React.FC<SP>> = {
  /* ХУК: окно Винса + Лили роняет формы */
  26: ({d}) => {
    const [l] = useLines(26); const f = useCurrentFrame(); const c = Math.round(d * 0.5);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.2, 1.08]} shake={4}><VinceWindow open={0.55} talkK={talk(l) ? Math.abs(Math.sin(f / 2)) : 0} /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.1, 1.2]} shake={f < c + 10 ? 8 : 0}>
        <BG blur={6}><SchoolLot /></BG>
        <R name="lily" {...at('lily', 540, 820, 2600)} emotion="worried" eyes="wide" face="shock" seed={40} />
        <S><Tins x={540} y={1330} fall={easeOut(f, c, c + 16, 0, 1)} /></S>
      </Camera></Seg>
      <HookText lines={['SHE HEARD', <span key="e" style={{color: YELLOW}}>EVERYTHING.</span>]} top={1320} size={140} />
      <Words ls={[l]} subsY={1720} />
    </>);
  },
  /* recap */
  27: ({d}) => {
    const [l] = useLines(27); const q = Math.round(d / 3);
    return (<>
      <Seg a={0} b={q}><Camera dur={q} zoom={[1, 1.06]}><BG blur={1}><Gym /></BG><S><BakeTable n={12} tag="0 SOLD" /></S></Camera></Seg>
      <Seg a={q} b={q * 2}><Camera dur={q} zoom={[1, 1.06]}><KitchenMorning digit="1" blur={3} /><TableFront y={1440} /><S>{Array.from({length: 6}).map((_, i) => <Pie key={i} x={180 + (i % 3) * 360} y={1400 + Math.floor(i / 3) * 90} s={0.7} />)}</S></Camera></Seg>
      <Seg a={q * 2} b={d}><Camera dur={d - q * 2} zoom={[1, 1.08]}><Desk><ChampSign x={540} y={980} s={1.4} rot={-3} /></Desk></Camera></Seg>
      <SeriesTag text="OTHER LIFE · EP 7 · PART 2" from={2} />
      <Words ls={[l]} bubble={{y: 460}} />
    </>);
  },
  /* 12 LEFT */
  28: ({d}) => {
    const [l] = useLines(28); const f = useCurrentFrame(); const sp = !!l && f > l.from && f < l.to;
    const g = sp ? Math.sin(f / 5) : 0;
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={2}><Gym /></BG>
      <R name="dana_coat" x={300} y={1700} h={1230} emotion="raised" eyes="open" seed={41} tilt={4} />
      <R name="ray_clean_coat" x={780} y={1700} h={1250} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={42} tilt={-4} ra={[-40 + g * 14, 0.7]} la={[30 - g * 10, 0.75]} />
      <S><BakeTable n={12} tag={f > 20 ? '12 LEFT' : '0 SOLD'} /></S>
    </Camera><Words ls={[l]} subsY={1300} /></>);
  },
  /* пробники: Дана режет, Рэй протягивает поднос, прохожая пробует */
  29: ({d}) => {
    const [l] = useLines(29); const f = useCurrentFrame();
    const RX = 760, RY = 1700, RH = 1250; const TX = 930, TY = 1250;
    const ra = armTo('ray', RX, RY, RH, 'r', TX, TY); const rh = handPt('ray', 'r', ra[0], ra[1]);
    const w = walkAt(f, 10, 50, 1400, 1060, 1250, 0.4);
    const take = easeOut(f, 56, 70, 0, 1); const toMouth = easeOut(f, 78, 96, 0, 1); const eat = f > 98;
    const laT = armTo('tf_kate', w.x, 1880, 1250, 'l', TX + 10, TY - 10);
    const laM = armTo('tf_kate', w.x, 1880, 1250, 'l', w.x - 20, 1880 - 1250 * (490 - 133) / 520);
    const la = toMouth > 0 ? mixArm(laT, laM, toMouth) : mixArm([-6, 1], laT, take * (f < 76 ? 1 : 1));
    const lh = handPt('tf_kate', 'l', la[0], la[1]);
    const chop = Math.max(0, Math.sin(f / 3.2));
    const dra: [number, number] = armTo('dana', 300, 1700, 1230, 'r', 470, 1300 - chop * 40);
    const dh = handPt('dana', 'r', dra[0], dra[1]);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="60% 70%">
      <BG blur={4}><Gym /></BG>
      <R name="dana_coat" x={300} y={1700} h={1230} emotion="happy" eyes="half" face="smile" seed={84} ra={dra} front="r" hold={KNIFE(dh[0], dh[1], -20 - chop * 30)} />
      <R name="ray_clean_coat" x={RX} y={RY} h={RH} emotion="happy" eyes="open" face="smile" seed={85} ra={ra} front="r" hold={TRAY(rh[0], rh[1] - 4, take > 0.5 ? 9 : 10)} />
      <S><BakeTable n={11} cubes tag="11 LEFT" /></S>
      <R name="tf_kate" x={w.x} y={1880} h={1250} walk={w.walk} la={la} front="l" hold={take > 0.5 && !eat ? CUBE(lh[0], lh[1] - 4) : undefined}
        emotion={eat ? 'happy' : 'neutral'} eyes={eat ? 'closed' : 'open'} face="smile" seed={86} tilt={eat ? -6 : 0} />
      {eat ? <Sparkles x={1000} y={900} r={160} n={6} /> : null}
    </Camera><Words ls={[l]} bubble={{y: 360}} /></>);
  },
  /* мама с дочкой пробуют */
  30: ({d}) => {
    const f = useCurrentFrame(); const up = easeOut(f, 6, 22, 0, 1); const wow = f > d * 0.55;
    const em = wow ? 'happy' : 'neutral'; const ey = wow ? 'closed' : 'open';
    const mx = 380, my = 1980, mh = 1750; const kx = 780, ky = 1960, kh = 1300;
    const mMouth = armTo('tf_nia', mx, my, mh, 'r', mx + 20, my - mh * (490 - 136) / 520);
    const mra = mixArm([-6, 1], mMouth, up); const mhd = handPt('tf_nia', 'r', mra[0], mra[1]);
    const kMouth = armTo('lily_kid', kx, ky, kh, 'l', kx - 10, ky - kh * (490 - 312) / 520);
    const kla = mixArm([-4, 1], kMouth, easeOut(f, 12, 28, 0, 1)); const khd = handPt('lily_kid', 'l', kla[0], kla[1]);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={4}><Gym /></BG>
      <R name="tf_nia" x={mx} y={my} h={mh} emotion={em} eyes={ey} face="smile" seed={41} tilt={wow ? -5 : 2} ra={mra} front="r" hold={f < d * 0.5 ? CUBE(mhd[0], mhd[1] - 6, 1.2) : undefined} />
      <R name="lily_kid" x={kx} y={ky} h={kh} emotion={em} eyes={wow ? 'wide' : 'open'} face="smile" seed={42} tilt={wow ? 8 : 0} la={kla} front="l" hold={f < d * 0.5 ? CUBE(khd[0], khd[1] - 6, 1.2) : undefined} />
    </Camera>{wow ? <SfxWordLite text="MMMM!" /> : null}</>);
  },
  /* Паттерсон ведёт подруг-пенсионеров */
  31: ({d}) => {
    const [l] = useLines(31); const f = useCurrentFrame(); const w = walkAt(f, 0, d * 0.8, 1300, 560, 1500, 0.4);
    const pt = !!l && f > l.from && f < l.to;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={2}><Gym /></BG>
      <R name="tf_walt" x={w.x + 380} y={1880} h={1300} walk={w.walk} emotion="happy" eyes="open" face="smile" seed={43} />
      <R name="tf_june" x={w.x + 190} y={1930} h={1380} walk={w.walk} emotion="raised" eyes="open" face="smile" seed={44} />
      <R name="patterson_coat" x={w.x} y={2040} h={1650} walk={w.walk} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={45} tilt={-3} la={pt ? [60, 0.7] : undefined} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* продажи: подходят, платят, берут пирог, уходят (ускорено) */
  32: ({d}) => (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={1}><Gym /></BG>
      <Sales who={['tf_gus', 'tf_kate', 'tf_dre', 'tf_june', 'tf_lou', 'tf_mei', 'tf_otto', 'tf_rosa', 'tf_zack', 'mitch', 'tf_bea']} n0={11} sales={9} t0={6} T={18} />
    </Camera><FastFwd /></>),
  33: ({d}) => {
    const [l] = useLines(33);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={8}><Gym /></BG>
      <R name="mitch" {...at('mitch', 540, 860, 3000)} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={46} tilt={-6} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Митч берёт последние два — SOLD OUT */
  34: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]} shake={f > 30 && f < 38 ? 5 : 0}>
      <BG blur={1}><Gym /></BG>
      <Sales who={['mitch', 'tf_bea', 'tf_walt']} n0={2} per={2} sales={1} t0={2} T={26} />
    </Camera>{f > 30 ? <Stamp text="SOLD OUT" at={30} top={420} size={140} /> : null}</>);
  },
  35: ({d}) => {
    const [l] = useLines(35); const f = useCurrentFrame();
    const sheet = svgStr(<g transform={`translate(${handPt('ray', 'r', -150, 0.9).join(',')}) rotate(-8)`}><rect x="-34" y="-46" width="68" height="92" fill={W} stroke={O} strokeWidth="2.5" /><text x="0" y="-28" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="9" fill="#c23b3b">PRE-ORDERS</text></g>);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Gym /></BG>
      <Queue n={7} x0={1200} y={1900} s={1.2} />
      <R name="ray_clean_coat" x={540} y={2060} h={1850} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={47} tilt={-3} ra={[-150, 0.9, true]} hold={sheet} />
    </Camera><Words ls={[l]} subsY={1460} />{f < 0 ? null : null}</>);
  },
  36: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1, 1.05]}><PreOrders n={Math.min(31, 1 + Math.floor(f / 2.6))} cash={Math.min(10, Math.floor(f / 8))} /></Camera>);
  },
  /* Паттерсон: 2014 */
  37: ({d}) => {
    const [l] = useLines(37);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={8}><Gym /></BG>
      <R name="patterson_coat" {...at('patterson', 540, 860, 2800)} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={48} tilt={-4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  38: ({d}) => {
    const [l] = useLines(38); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Gym /></BG>
      <R name="dana_coat" x={600} y={2040} h={1850} talk={talk(l)} emotion="happy" eyes={f > 30 ? 'closed' : 'open'} face="smile" seed={49} tilt={-6 + Math.sin(f / 3) * 2} />
      <R name="lily" x={260} y={2000} h={1300} emotion="happy" eyes="closed" face="smile" seed={50} tilt={12} la={[160, 0.9]} over="l" front="l" />
    </Camera><Words ls={[l]} subsY={1460} /></>);
  },
  /* касса */
  39: ({d}) => {
    const [l] = useLines(39); const c = Math.round(d * 0.4);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.1]}><MoneyBox /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <BG blur={8}><Gym /></BG>
        <R name="dana_coat" {...at('dana', 540, 820, 3000)} talk={talk(l ? {...l, from: l.from - c} : undefined)} emotion="raised" eyes="wide" face="smile" seed={51} tilt={3} />
      </Camera></Seg>
      <Badge text={<span style={{color: '#1f8f4a'}}>$1,240</span>} from={6} top={250} />
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  40: ({d}) => (<>
    <Camera dur={d} zoom={[1, 1.08]}><MoneyBox /></Camera>
    <DebtJump at={18} from="$6,112" to="$4,872" days={1} good />
  </>),
  41: ({d}) => {
    const [ld, lr] = useLines(41);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Gym /></BG>
      <R name="ray_clean_coat" x={240} y={2040} h={1800} talk={talk(lr)} emotion="happy" eyes="half" face="smile" seed={52} tilt={5} />
      <R name="dana_coat" x={820} y={2040} h={1800} talk={talk(ld)} emotion="happy" eyes="open" face="smile" seed={53} tilt={-6} />
    </Camera><Words ls={[ld, lr]} subsY={1450} /></>);
  },
  /* парковка: внедорожник подъезжает к Рэю; Лили выходит из школы вдали */
  42: ({d}) => {
    const f = useCurrentFrame(); const cx = easeOut(f, 0, 48, 1800, 640); const lw = walkAt(f, 20, d, 60, 300, 420, 0.3);
    return (<Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={1}><SchoolLot /></BG>
      <R name="lily" x={lw.x} y={1250} h={420} walk={lw.walk} emotion="neutral" eyes="open" seed={55} {...LILY_HANDS} hold={LILY_TINS(180, 400)} />
      <S><SUV2 x={cx} y={1640} s={1.9} open={easeOut(f, 60, 85, 0, 0.3)} /></S>
      <R name="ray_clean_coat" x={230} y={1790} h={780} emotion={f > 40 ? 'worried' : 'neutral'} eyes={f > 40 ? 'wide' : 'half'} seed={54} la={[-30, 0.75]} ra={[30, 0.75]} front hold={svgStr(<g transform="translate(180,262)"><rect x="-34" y="-20" width="68" height="40" rx="5" fill="#2f6db5" stroke={O} strokeWidth="2.4" /></g>)} />
      <Flurry a={0.35} />
    </Camera>);
  },
  /* Лили прячется за колонной у входа и слушает */
  43: ({d}) => {
    const f = useCurrentFrame(); const peek = easeOut(f, 14, 30, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={4}><SchoolLot /><SUV2 x={400} y={1500} s={1.0} open={0.3} /></BG>
      <R name="ray_clean_coat" x={130} y={1570} h={410} emotion="worried" eyes="half" seed={99} style={{filter: 'blur(3px)'}} />
      <R name="lily" x={860 - peek * 260} y={1880} h={1700} flip emotion="worried" eyes="wide" seed={56} tilt={6 + peek * 6} {...LILY_HANDS} hold={LILY_TINS(180, 400)} />
      <S><g transform="translate(1080,0) scale(-1,1)"><Pillar x1={400} /></g></S>
      <Flurry a={0.3} />
    </Camera>);
  },
  44: ({d}) => {
    const [l] = useLines(44); const f = useCurrentFrame(); const t = talk(l); const spk = l && f > l.from && f < l.to;
    return (<><Camera dur={d} zoom={[1, 1.12]}><VinceWindow open={easeOut(f, 0, 24, 0, 0.55)} talkK={spk ? Math.abs(Math.sin(f / 2.2)) : 0} /></Camera>
      <Words ls={[l]} subsY={1620} />{t ? null : null}</>);
  },
  /* формы падают */
  45: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.1, 1.2]} shake={f > 8 && f < 20 ? 8 : 0}>
      <BG blur={6}><SchoolLot /></BG>
      <R name="lily" {...at('lily', 540, 820, 2600)} emotion="worried" eyes="wide" face="shock" seed={57} />
      <S><Tins x={540} y={1330} fall={easeOut(f, 6, 22, 0, 1)} /></S>
    </Camera>{f > 10 ? <SfxBig text="CLANG!" at={10} /> : null}</>);
  },
  /* Рэй оборачивается */
  46: ({d}) => {
    const [l] = useLines(46); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={6}><SchoolLot /></BG>
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="worried" eyes="wide" face="shock" seed={58} tilt={lin(f, 0, 8, 10, -4)} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Лили убегает в школу, внедорожник уезжает, Рэй один */
  47: ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 0, d * 0.7, 640, 520, 500, 0.3); const cx = lin(f, 0, 50, 700, -1400);
    return (<Camera dur={d} zoom={[1.06, 1.0]}>
      <BG><SchoolLot /></BG>
      <R name="lily" x={w.x} y={1180 + lin(f, 0, d * 0.7, 80, 0)} h={lin(f, 0, d * 0.7, 460, 360)} walk={w.walk * 1.6} flip emotion="sad" eyes="half" seed={59} />
      <S><SUV2 x={cx} y={1640} s={1.9} open={0} /></S>
      <R name="ray_clean_coat" x={300} y={1900} h={1100} emotion="sad" eyes="half" seed={60} tilt={6} la={[-10, 1]} ra={[10, 1]} />
      <S>{[0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={560 + i * 90} cy={1840 + (i % 2) * 30} rx="70" ry="16" fill="#c9ced6" stroke={O} strokeWidth="5" />)}</S>
      <Flurry a={0.4} />
    </Camera>);
  },
  48: ({d}) => {
    const [l] = useLines(48); const f = useCurrentFrame(); const up = lin(f, 20, 40, 0, 1) * lin(f, d - 50, d - 30, 1, 0);
    return (<><Camera dur={d} zoom={[1, 1.1]} origin="60% 40%">
      <KitchenNight blur={2} dark={0.4} /><Lamp x={800} y={700} a={0.3} />
      <R name="lily" x={540} y={2000} h={1500} flip emotion="sad" eyes="half" seed={61} tilt={4} ra={[-120 * up - 10, 0.9]} front="r" hold={hPen(...handPt('lily', 'r', -120 * up - 10, 0.9), 200)} />
    </Camera><Words ls={[l]} bubble={{y: 340}} /></>);
  },
  /* иней 1 → 0 */
  49: ({d}) => {
    const f = useCurrentFrame(); const k = lin(f, 10, d - 20, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.1]}>
      <S><NightYardLeaving suvX={3000} /></S><Night a={0.2} />
      <S><FrostWindow wipe={1.25} cx={640} cy={1000} /></S>
      <S><FrostDigit text="1" x={640} y={1000} k={1 - k} /><FrostDigit text="0" x={640} y={1000} k={k} /></S>
    </Camera>);
  },
  end: ({d}) => <TitleCard d={d} label="EPISODE 7 · PART 2"><NextTag text="EPISODE 8 — TOMORROW ▶" /></TitleCard>,
};
export const DebtJump: React.FC<{at: number; from?: string; to?: string; days: number; good?: boolean}> = ({at: t0, from = '$5,112', to = '$6,112', days, good}) => {
  const f = useCurrentFrame(); const k = f >= t0; const s = k ? easeOut(f, t0, t0 + 8, 1.5, 1) : 1;
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#111', background: '#fff', border: '6px solid #000', borderRadius: 18, padding: '8px 28px', transform: `scale(${s})`, boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>
      {k ? <><span style={{color: good ? '#1f8f4a' : '#c23b3b'}}>{to}</span> · {days} DAY{days > 1 ? 'S' : ''}</> : <>{from} · {days} DAY{days > 1 ? 'S' : ''}</>}
    </div>
  </div>);
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX_A: Record<string, Cue[]> = {
  1: [[0, 'hit', 0.9], [0, 'roar', 0.25]], 2: [[0, 'hit', 0.9], [3, 'buzz', 0.4]], 3: [[0, 'tick', 0.5]], 4: [[0, 'paper', 0.5]],
  5: [[0, 'paper', 0.5]], 6: [[0, 'paper', 0.4], [38, 'jackpot', 0.35]], 12: [[60, 'clink', 0.4]], 13: [[0, 'beep', 0.4], [20, 'beep', 0.4], [40, 'beep', 0.4]],
  14: [[4, 'fridge', 0.7], [0, 'roar', 0.25]], 15: [[0, 'tick', 0.4], [34, 'clink', 0.4], [68, 'slam', 0.35]], 16: [[0, 'paper', 0.4]], 17: [[0, 'paper', 0.4]],
  19: [[0, 'tick', 0.4]], 20: [[0, 'wind', 0.2]], 21: [[0, 'creak', 0.3]], 22: [[0, 'pop', 0.4]], 23: [[0, 'hum', 0.3], [0, 'roar', 0.15]],
  24: [[0, 'tick', 0.5], [0, 'hum', 0.25]], 25: [[0, 'hum', 0.25]], pause: [[0, 'shutter', 0.7], [6, 'whoosh', 0.5]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};
const SFX_B: Record<string, Cue[]> = {
  26: [[0, 'engine', 0.4], [33, 'crash', 0.5], [33, 'hit', 0.7]], 27: [[0, 'whoosh', 0.5]], 28: [[0, 'hum', 0.25], [20, 'paper', 0.5]], 29: [[0, 'hum', 0.25], [0, 'tick', 0.2]],
  30: [[46, 'pop', 0.5]], 31: [[0, 'slam', 0.5], [0, 'roar', 0.2]], 32: [[0, 'roar', 0.25], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((k): Cue => [6 + k * 18 + 9, 'clink', 0.3])], 33: [[0, 'roar', 0.15]],
  34: [[15, 'clink', 0.35], [30, 'hit', 0.7], [30, 'roar', 0.3]], 35: [[0, 'roar', 0.15]], 36: [[0, 'paper', 0.5], [40, 'paper', 0.4]], 38: [[0, 'heart', 0.3]],
  39: [[0, 'paper', 0.5]], 40: [[18, 'jackpot', 0.5]], 42: [[0, 'wind', 0.3], [0, 'engine', 0.35]], 43: [[0, 'heart', 0.5]], 44: [[0, 'engine', 0.3]],
  45: [[8, 'crash', 0.6], [8, 'hit', 0.6]], 46: [[0, 'whoosh', 0.4]], 47: [[0, 'engine', 0.5], [0, 'wind', 0.3]], 48: [[0, 'tick', 0.3]], 49: [[0, 'wind', 0.25], [50, 'water', 0.4]],
  end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};

const Episode: React.FC<{part: 'a' | 'b' | 'c'}> = ({part}) => {
  const {data, pub} = PARTS[part];
  const SHOT = part === 'a' ? SHOT_A : part === 'b' ? SHOT_B : {...SHOT_A, ...SHOT_B}; const SFX = part === 'a' ? SFX_A : part === 'b' ? SFX_B : {...SFX_A, ...SFX_B};
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const fromOf = (id: string) => data.shots.find((s) => String(s.shot) === id)!.from;
  const m0 = part === 'b' ? fromOf('28') : fromOf('3');
  const tense = part === 'a' ? fromOf('24') : fromOf('42');
  const stop = part === 'a' ? fromOf('pause') : fromOf('48');
  const lull = part === 'c' ? [fromOf('24'), fromOf('28')] : null;
  const endFrom = fromOf('end');
  const night = part === 'c' ? ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '15', '16', '17', '18', '48', '49'] : part === 'a' ? ['3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '14', '15', '16', '17', '18', '19'] : ['48', '49'];
  return (
    <PartCtx.Provider value={part}>
      <AbsoluteFill style={{background: '#000'}}>
        {data.shots.map((s) => {
          const C = SHOT[String(s.shot)];
          return C ? (
            <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
              <C d={s.frames} />
              {String(s.shot) !== 'end' && String(s.shot) !== 'pause' ? <Grade vignette={night.includes(String(s.shot)) ? 0.6 : 0.4} /> : null}
              {(SFX[String(s.shot)] ?? []).map(([t, name, vol = 0.7], i) => (
                <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
              ))}
            </Sequence>
          ) : null;
        })}
        {data.lines.filter((l) => !l.missing).map((l) => (
          <Sequence key={l.line + l.start} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`${pub}/lines/${l.line}.wav`)} /></Sequence>
        ))}
        <Sequence from={0} durationInFrames={m0}><Audio src={staticFile('sfx/drone.wav')} volume={0.25} loop /></Sequence>
        <Sequence from={m0} durationInFrames={tense - m0 + 10}>
          <Audio src={staticFile('music/theme.wav')} loop volume={(f) => (speaking(f + m0) ? 0.08 : 0.18) * interpolate(f, [0, 30, tense - m0 - 20, tense - m0], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * (lull ? interpolate(f + m0, [lull[0] - 20, lull[0], lull[1] - 10, lull[1] + 20], [1, 0.25, 0.25, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1)} />
        </Sequence>
        <Sequence from={tense} durationInFrames={stop - tense}><Audio src={staticFile('sfx/drone.wav')} volume={0.3} loop /></Sequence>
        {part !== 'a' ? <Sequence from={stop} durationInFrames={endFrom - stop}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.06 * interpolate(f, [0, 30], [0, 1], {extrapolateRight: 'clamp'})} /></Sequence> : null}
        <Sequence from={endFrom} durationInFrames={T - endFrom}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.2 * interpolate(f, [0, 10, T - endFrom - 20, T - endFrom], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
      </AbsoluteFill>
    </PartCtx.Provider>
  );
};
export const Ep07A: React.FC = () => <Episode part="a" />;
export const Ep07B: React.FC = () => <Episode part="b" />;
export const Ep07C: React.FC = () => <Episode part="c" />;
