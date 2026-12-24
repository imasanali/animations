import React, {createContext, useContext} from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing, Freeze, spring} from 'remotion';
import dataA from '../data/ep06a.json';
import dataB from '../data/ep06b.json';
import '../ep03/coat';
import '../ep04/rigfix';
import '../ep05/rig5';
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
import {Sepia, Lockers, Van as VanBack} from '../ep02/sets';
import {hVest, VanSide, PickupSide, hPhone, FrontDoor} from '../ep02/props2';
import {LockerOpen} from '../ep02/sets';
import {FrontDoorLeaf} from '../ep02/Ep02';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const PARTS: Record<'a' | 'b', {data: Data; pub: string}> = {
  a: {data: dataA as unknown as Data, pub: 'ep06a'},
  b: {data: dataB as unknown as Data, pub: 'ep06b'},
};
export const EP06A_FRAMES = Math.round(dataA.duration * FPS);
export const EP06B_FRAMES = Math.round(dataB.duration * FPS);
const PartCtx = createContext<'a' | 'b'>('a');

type L = {name: string; from: number; to: number; text: string; words: number[]; visemes: [number, string][]; thought: boolean; missing: boolean};
const useLines = (n: number | string): L[] => {
  const {data} = PARTS[useContext(PartCtx)];
  const s = data.shots.find((x) => String(x.shot) === String(n))!;
  return data.lines.filter((l) => String(l.shot) === String(n)).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const talk = (l?: L): Talk => (l && !l.thought && !l.missing ? {from: l.from, visemes: l.visemes} : null);
const wf = (l: L | undefined, k: number) => (l ? Math.round(l.from + (l.words[Math.min(k, l.words.length - 1)] ?? 0) * FPS) : 0);
const wordIdx = (l: L | undefined, re: RegExp, last = false) => {
  if (!l) return 0; const t = l.text.split(/\s+/).filter((x) => x !== '—');
  const ix = t.map((x, i) => (re.test(x) ? i : -1)).filter((i) => i >= 0);
  return ix.length ? (last ? ix[ix.length - 1] : ix[0]) : 0;
};
const ww = (l: L | undefined, re: RegExp) => wf(l, wordIdx(l, re));

/* ===================================== ХЕЛПЕРЫ ===================================== */
const FACE_Y: Record<string, number> = {lily: 287};
type P = {x: number; y: number; h: number};
const at = (name: string, cx: number, cy: number, h: number): P => ({x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
const lin = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeOut = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
const walkAt = (f: number, f0: number, f1: number, x0: number, x1: number, h: number, stride = 0.42) => {
  const x = lin(f, f0, f1, x0, x1);
  return {x, walk: f > f0 && f < f1 ? Math.abs(x - x0) / (stride * h) : undefined};
};
const O = '#262421';
const R: React.FC<RigProps> = (p) => <Rig {...p} />;
const LILY_HANDS = {la: -25, ra: 25, front: true as const, over: true as const};
const LILY_BUNNY = hBunny(180, 420, 0.26);
const RAISE: {la: [number, number, boolean]; ra: [number, number, boolean]} = {la: [158, 1, true], ra: [-162, 1, true]};
const VEST = svgStr(<VestOn />);
/** бинокль у глаз (координаты рига) + руки, которые его держат */
const BINO = svgStr(<g stroke={O} strokeWidth="2.4" strokeLinejoin="round">
  <rect x="166" y="98" width="28" height="10" rx="3" fill="#2b2b2e" />
  <rect x="140" y="88" width="32" height="36" rx="8" fill="#3a3a3e" /><rect x="188" y="88" width="32" height="36" rx="8" fill="#3a3a3e" />
  <ellipse cx="156" cy="88" rx="14" ry="5" fill="#8fb4d8" /><ellipse cx="204" cy="88" rx="14" ry="5" fill="#8fb4d8" />
</g>);
const BINO_ARMS = {la: [-179, 0.54] as [number, number], ra: [179, 0.54] as [number, number], over: true as const, front: true as const, hold: BINO};
/** плавный переход позы руки */
const armMix = (k: number, a: [number, number], b: [number, number]): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
/** Карл без планшета-клипборда: свободная левая рука (как в Ep02) */
const carlFree = (a: number | [number, number] = 0, item = ''): Partial<RigProps> => {
  const r = RIGS.carl; const [ang, k] = Array.isArray(a) ? a : [a, 1];
  const tf = `rotate(${ang} 134 184) translate(134 184) scale(1 ${k}) translate(-134 -184)`;
  return {hide: ['left-arm', 'acc-clipboard', 'left-hand'], hold: `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rarm}</g></g>` + item + `<g transform="${tf}"><g transform="translate(360 0) scale(-1 1)">${r.rh}</g></g>`};
};

const Words: React.FC<{ls: (L | undefined)[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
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
const TableFront: React.FC<{y?: number; x0?: number; x1?: number}> = ({y = 1500, x0 = -40, x1 = 1120}) => (
  <S><rect x={x0} y={y} width={x1 - x0} height="60" fill="#a7825a" stroke={O} strokeWidth="8" /><rect x={x0} y={y + 60} width={x1 - x0} height="400" fill="#6f5a45" /></S>
);
const KitchenNight: React.FC<{blur?: number; dark?: number}> = ({blur = 3, dark = 0.55}) => (<><BG blur={blur}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={dark} /></>);
const Lamp: React.FC<{x: number; y: number; a?: number}> = ({x, y, a = 0.35}) => (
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
const Caption: React.FC<{text: string; sub?: string; from?: number; top?: number}> = ({text, sub, from = 4, top = 360}) => {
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
const NextTag: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame(); const k = tween(f, 22, 32, 0, 1); const b = Math.sin(f / 4) * 6;
  return <div style={{marginTop: 70, transform: `scale(${k}) translateY(${b}px)`, background: YELLOW, color: '#111', fontSize: 56, padding: '12px 34px', borderRadius: 20, border: '7px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>{text}</div>;
};
/* ===================================== EP 6: НОВЫЕ ПРОПСЫ ===================================== */
/** большой хук-текст на весь экран */
const HookText: React.FC<{lines: React.ReactNode[]; top?: number; size?: number}> = ({lines, top = 1300, size = 150}) => {
  const f = useCurrentFrame(); const k = spring({frame: f + 4, fps: FPS, config: {damping: 9, stiffness: 260}});
  return (<div style={{position: 'absolute', left: 20, right: 20, top, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: size, lineHeight: 0.98, color: '#fff', WebkitTextStroke: `${size / 6}px #000`, paintOrder: 'stroke fill', textShadow: `0 ${size / 10}px 0 rgba(0,0,0,.55)`, transform: `scale(${1.7 - 0.7 * k})`}}>
    {lines.map((l, i) => <div key={i}>{l}</div>)}
  </div>);
};
/** красный штамп */
const Stamp: React.FC<{text: string; at?: number; top?: number; size?: number; color?: string}> = ({text, at: t0 = 0, top = 560, size = 170, color = '#e23b3b'}) => {
  const f = useCurrentFrame(); if (f < t0) return null;
  return (<div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: size, color, border: `${size / 12}px solid ${color}`, borderRadius: 26, padding: '0 40px', transform: `rotate(-12deg) scale(${easeOut(f, t0, t0 + 6, 2.2, 1)})`, background: 'rgba(255,255,255,.88)', letterSpacing: 8}}>{text}</div>
  </div>);
};
/** малая плашка «OTHER LIFE · EP 6 · PART 1» поверх действия */
const SeriesTag: React.FC<{text: string; from?: number}> = ({text, from = 6}) => {
  const f = useCurrentFrame(); const k = easeOut(f, from, from + 8, 0, 1);
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${0.7 + 0.3 * k})`}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 50, color: '#111', background: YELLOW, border: '6px solid #000', borderRadius: 16, padding: '6px 26px', boxShadow: '0 6px 0 rgba(0,0,0,.45)'}}>{text}</div>
  </div>);
};
/** кухня днём / утром с окном и инеем-цифрой слева */
const KitchenMorning: React.FC<{digit?: string; blur?: number}> = ({digit = '2', blur = 1}) => (<>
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
export const Wanted: React.FC<{x: number; y: number; s?: number; rot?: number; draw?: number; caught?: number}> = ({x, y, s = 1, rot = 0, draw = 1, caught = 0}) => {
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
export const EvidenceBoard: React.FC<{n?: number}> = ({n = 4}) => (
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
export const Revoked: React.FC<{k?: number}> = ({k = 1}) => {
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
const DebtJump: React.FC<{at: number}> = ({at: t0}) => {
  const f = useCurrentFrame(); const k = f >= t0; const s = k ? easeOut(f, t0, t0 + 8, 1.5, 1) : 1;
  return (<div style={{position: 'absolute', left: 0, right: 0, top: 250, display: 'flex', justifyContent: 'center'}}>
    <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 60, color: '#111', background: '#fff', border: '6px solid #000', borderRadius: 18, padding: '8px 28px', transform: `scale(${s})`, boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>
      {k ? <><span style={{color: '#c23b3b'}}>$6,112</span> · 2 DAYS</> : <>$5,112 · 2 DAYS</>}
    </div>
  </div>);
};

/* ================================ ЧАСТЬ 1 ================================ */
type SP = {d: number};
const SHOT_A: Record<string, React.FC<SP>> = {
  /* ХУК: запись камеры, бородач, NOT HIM */
  1: ({d}) => {
    const [l] = useLines(1);
    return (<><Camera dur={d} zoom={[1.25, 1.1]} shake={6}><CCTVFace zoom={1} ring /></Camera>
      <Stamp text="NOT HIM" at={4} top={420} size={150} />
      <HookText lines={['HE WAS', <span key="f" style={{color: YELLOW}}>FRAMED.</span>]} top={1350} />
      <Words ls={[l]} subsY={1720} /></>);
  },
  /* previously: Карл с планшетом → FIRED → ворота */
  2: ({d}) => {
    const [l] = useLines(2); const q = Math.round(d / 3); const f = useCurrentFrame();
    return (<>
      <Seg a={0} b={q}><Camera dur={q} zoom={[1, 1.06]}>
        <BG blur={4}><Warehouse /></BG>
        <R name="ray_clean" x={230} y={2060} h={1750} emotion="worried" eyes="open" seed={1} hold={VEST} />
        <R name="carl" x={820} y={2040} h={1750} emotion="angry" eyes="half" face="smile" seed={2} tilt={-4} {...carlFree([-38, 0.9], hTablet(...handPt('carl', 'l', -38, 0.9), -10, 1))} />
      </Camera></Seg>
      <Seg a={q} b={q * 2}><Camera dur={q} zoom={[1.04, 1]}>
        <BG blur={4}><Warehouse /></BG>
        <R name="ray_clean" x={260} y={2060} h={1750} emotion="sad" eyes="half" seed={3} hold={VEST} />
      </Camera><Stamp text="FIRED" at={2} top={620} /></Seg>
      <Seg a={q * 2} b={d}><GateOut d={d - q * 2} /></Seg>
      <Grade vignette={0.5} /><AbsoluteFill style={{filter: 'sepia(.5)'}} />
      <Words ls={[l]} bubble={{y: 420}} />
      <SeriesTag text="OTHER LIFE · EP 6 · PART 1" from={4} />
      {f < 2 ? null : null}
    </>);
  },
  /* утро, иней «2», пустой шнурок */
  3: ({d}) => (<>
    <Camera dur={d} zoom={[1, 1.08]} origin="30% 50%">
      <KitchenMorning digit="2" />
      <R name="ray_clean" x={600} y={2000} h={1650} emotion="sad" eyes="half" seed={4} tilt={6} la={[-40, 0.7]} ra={[40, 0.7]} over />
      <TableFront y={1460} />
      <S><Lanyard x={600} y={1520} s={1.3} /></S>
    </Camera>
    <Badge text={DEBT('$5,112', 2, 'NO JOB')} from={8} top={250} />
  </>),
  /* «They fired you?» */
  4: ({d}) => {
    const [l] = useLines(4);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenMorning digit="2" blur={3} />
      <R name="ray_clean" x={260} y={2000} h={1650} emotion="sad" eyes="half" seed={5} tilt={6} />
      <TableFront y={1460} x1={620} />
      <R name="dana" x={820} y={2040} h={1800} talk={talk(l)} emotion="worried" eyes="open" seed={6} tilt={-4} />
    </Camera><Words ls={[l]} subsY={1400} /></>);
  },
  /* «Somebody stole forty TVs» */
  5: ({d}) => {
    const [l] = useLines(5);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenMorning digit="2" blur={8} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="sad" eyes="open" seed={7} tilt={3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «Ray...» — сомнение */
  6: ({d}) => {
    const [l] = useLines(6); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <KitchenMorning digit="2" blur={8} />
      <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="worried" eyes="half" seed={8} tilt={lin(f, 0, 20, 0, -8)} look={lin(f, 4, 16, 0, -0.8)} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «Two-fourteen AM. Where was I?» */
  7: ({d}) => {
    const [l] = useLines(7);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <KitchenMorning digit="2" blur={8} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="neutral" eyes="open" seed={9} tilt={-3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* флешбэк 01:30 → «I saw you» */
  8: ({d}) => {
    const [l] = useLines(8); const c = 26;
    return (<>
      <Seg a={0} b={c}><Freeze frame={56}><DanaFindsBow d={120} /></Freeze><Sepia /><Caption text="1:30 AM" from={0} top={360} /></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.08]}>
        <KitchenMorning digit="2" blur={8} />
        <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l ? {...l, from: l.from - c} : undefined)} emotion="raised" eyes="wide" face="rest" seed={10} tilt={-2} />
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* «I'll swear to it» — рука в руку */
  9: ({d}) => {
    const [l] = useLines(9); const f = useCurrentFrame(); const dx = easeOut(f, 4, 26, 520, -170); const c = Math.min(d - 10, (l?.to ?? 40) + 4);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}>
        <KitchenMorning digit="2" blur={8} />
        <R name="dana" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="angry" eyes="open" face="rest" seed={11} tilt={0} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.06]}>
        <KitchenMorning digit="2" blur={10} />
        <S>
          <rect x="-40" y="1300" width="1160" height="700" fill="#a7825a" stroke={O} strokeWidth="8" />
          <BigHand x={300} y={1520} s={0.95} rot={80} skin="#e2b391" />
          <rect x="-60" y="1420" width="160" height="240" fill="#f5f4f0" stroke={O} strokeWidth="8" transform="rotate(-10 20 1540)" />
          <g transform={`translate(${easeOut(f - c, 0, 18, 520, -170)},0)`}>
            <BigHand x={700} y={1470} s={0.85} rot={-95} flip skin="#f7d3ba" palm={false} />
            <rect x="980" y="1330" width="200" height="260" fill="#b48fd0" stroke={O} strokeWidth="8" transform="rotate(8 1080 1460)" />
          </g>
        </S>
        {f > c + 18 ? <Sparkles x={560} y={1450} r={260} n={6} /> : null}
      </Camera></Seg>
      <Words ls={[l]} subsY={1500} />{dx ? null : null}
    </>);
  },
  /* Лили в дверях: «are you a detective?» */
  10: ({d}) => {
    const [l] = useLines(10); const f = useCurrentFrame(); const peek = easeOut(f, 0, 14, 1200, 860);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <KitchenMorning digit="2" blur={3} />
      <R name="lily_pj" {...at('lily', peek, 980, 1350)} talk={talk(l)} emotion="raised" eyes="wide" face="smile" seed={12} tilt={-10} {...LILY_HANDS} hold={LILY_BUNNY} />
      <R name="ray_clean" x={280} y={2060} h={1800} emotion="raised" eyes="open" seed={13} tilt={6} />
      <TableFront y={1560} x1={700} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* «Daddy's a suspect» */
  11: ({d}) => {
    const [l] = useLines(11);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenMorning digit="2" blur={8} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="raised" eyes="half" face="smile" seed={14} tilt={6} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Лили достаёт карандаши */
  12: ({d}) => {
    const [l] = useLines(12); const f = useCurrentFrame(); const ra: [number, number] = [lin(f, 0, 12, 25, 120), 0.8];
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <KitchenMorning digit="2" blur={8} />
      <R name="lily_pj" {...at('lily', 540, 900, 2600)} talk={talk(l)} emotion="angry" eyes="half" face="rest" seed={15} tilt={-3} la={[-25, 1]} ra={ra} over="r" front="r" hold={hPen(...handPt('lily', 'r', ra[0], ra[1]), 160)} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Дана смеётся */
  13: ({d}) => {
    const f = useCurrentFrame(); const up = lin(f, 2, 10, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.06]}>
      <KitchenMorning digit="2" blur={8} />
      <R name="dana" {...at('dana', 540, 820 + Math.sin(f / 2) * 6, 3000)} emotion="happy" eyes="closed" face="smile" seed={16} tilt={-6} ra={armMix(up, [0, 1], [151, 0.47])} over="r" front={up > 0.5 ? 'r' : undefined} />
    </Camera>);
  },
  /* рисунок WANTED */
  14: ({d}) => {
    const f = useCurrentFrame();
    return (<Camera dur={d} zoom={[1, 1.06]}>
      <AbsoluteFill style={{background: '#a7825a'}} />
      <S><Wanted x={540} y={1000} s={1.8} rot={-3} draw={lin(f, 0, d - 8, 0, 1)} /><g transform={`translate(${540 + Math.sin(f / 2) * 120},${900 + Math.cos(f / 3) * 80})`}><rect x="-14" y="-150" width="28" height="200" rx="6" fill="#ff8a2a" stroke={O} strokeWidth="5" transform="rotate(30)" /></g></S>
    </Camera>);
  },
  /* стук: Митч на крыльце */
  15: ({d}) => {
    const f = useCurrentFrame(); const door = lin(f, 18, 34, 0, 1);
    return (<Camera dur={d} zoom={[1.02, 1.0]} shake={f < 16 && f % 8 < 3 ? 6 : 0}>
      <BG><Hallway /></BG>
      <S><FrontDoor open={0} x={600} outside={<g><rect x="600" y="500" width="360" height="980" fill="#dfe8f2" /><rect x="600" y="1250" width="360" height="230" fill="#f4f7fa" /></g>} /></S>
      {door > 0.2 ? <Clip c="inset(500px 120px 440px 600px)"><R name="mitch" x={780} y={1700} h={1250} emotion="sad" eyes="half" face="frown" seed={17} tilt={4} /></Clip> : null}
      <S><FrontDoorLeaf open={door} /></S>
      {f < 16 ? <SfxWordLite text="KNOCK KNOCK" /> : null}
    </Camera>);
  },
  /* «I froze, Ray» */
  16: ({d}) => {
    const [l] = useLines(16);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={8}><StreetDay plowed={1} /></BG>
      <R name="mitch" {...at('mitch', 540, 860, 3000)} talk={talk(l)} emotion="sad" eyes="half" face="frown" seed={18} tilt={6} />
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «You're here now» */
  17: ({d}) => {
    const [l] = useLines(17);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={8}><Hallway /></BG>
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={19} tilt={-3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «I know him» */
  18: ({d}) => {
    const [l] = useLines(18); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={8}><StreetDay plowed={1} /></BG>
      <R name="mitch" {...at('mitch', 540, 860, 3000)} talk={talk(l)} emotion="worried" eyes="open" seed={20} tilt={Math.sin(f / 6) * 4} look={Math.sin(f / 10) * 0.6} />
      <Flurry a={0.3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* фото фургона → «Duane» */
  19: ({d}) => {
    const [lr, lm] = useLines(19); const c = lm ? lm.from - 3 : d;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}><VanPhoto k={1} /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.05, 1.12]}>
        <BG blur={8}><StreetDay plowed={1} /></BG>
        <R name="mitch" {...at('mitch', 540, 860, 3000)} talk={talk(lm ? {...lm, from: lm.from - c} : undefined)} emotion="raised" eyes="wide" face="shock" seed={21} tilt={-4} />
      </Camera></Seg>
      <Words ls={[lr]} subsY={1600} />{lm ? <Words ls={[lm]} subsY={1500} /> : null}
    </>);
  },
  /* гараж: доска с уликами */
  20: ({d}) => {
    const [l] = useLines(20); const f = useCurrentFrame(); const n = Math.min(4, 1 + Math.floor(f / Math.max(10, (d - 20) / 4)));
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="50% 40%">
      <BG blur={3}><Garage evening /></BG>
      <EvidenceBoard n={n} />
      <R name="ray_clean_coat" x={250} y={2060} h={1500} emotion="neutral" eyes="half" seed={22} tilt={-4} ra={[-150 + Math.sin(f / 4) * 6, 0.95, true]} />
    </Camera><Words ls={[l]} bubble={{y: 1250}} /></>);
  },
  /* шкафчик с запиской — память */
  21: ({d}) => {
    const [l] = useLines(21); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.2]} origin="55% 50%"><LockerOpen open={1} /></Camera><Sepia />
      <Caption text="DAY ONE · HIS LOCKER" sub="Carl knew the code" from={4} top={360} />
      <Words ls={[l]} subsY={1600} />{f < 0 ? null : null}</>);
  },
  /* Митч сомневается — Рэй: нужен свидетель */
  22: ({d}) => {
    const [lm, lr] = useLines(22); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Garage evening /></BG>
      <EvidenceBoard n={4} />
      <R name="ray_clean_coat" x={250} y={2060} h={1550} talk={talk(lr)} emotion="neutral" eyes="half" seed={23} tilt={4} />
      <R name="mitch" x={820} y={2040} h={1550} talk={talk(lm)} emotion="worried" eyes="half" seed={24} tilt={-4} la={armMix(lin(f, 2, 10, 0, 1) * lin(f, (lm?.to ?? 60), (lm?.to ?? 60) + 8, 1, 0), [0, 1], [165.5 + Math.sin(f / 2.5) * 3, 0.78])} over="l" front="l" />
    </Camera><Words ls={[lm, lr]} subsY={1500} /></>);
  },
  /* оба поворачиваются → Паттерсон с биноклем прячется */
  23: ({d}) => {
    const f = useCurrentFrame(); const c = 30; const duck = easeOut(f, d - 14, d - 4, 0, 1);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.04]}>
        <BG blur={4}><Garage evening /></BG>
        <R name="ray_clean_coat" x={250} y={2060} h={1550} flip={f > 10} emotion="raised" eyes="wide" seed={25} />
        <R name="mitch" x={820} y={2040} h={1550} flip={f > 14} emotion="raised" eyes="wide" seed={26} />
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.15, 1.25]} origin="50% 40%">
        <BG><NeighborWall /></BG>
        <Clip c={`inset(${WIN.y}px ${1080 - WIN.x - WIN.w}px ${1920 - WIN.y - WIN.h}px ${WIN.x}px)`}>
          <AbsoluteFill style={{background: '#ffe0a0'}} />
          <R name="patterson" {...at('patterson', 540, 790 + duck * 700, 900)} emotion="raised" eyes="wide" seed={27} {...(duck < 0.3 ? BINO_ARMS : {})} />
        </Clip>
        <S><NeighborWindowFrame /></S>
        <Flurry a={0.3} />
      </Camera></Seg>
    </>);
  },
  /* «I don't sleep, Kowalski. I write.» */
  24: ({d}) => {
    const [l] = useLines(24); const f = useCurrentFrame(); const open = easeOut(f, 0, 12, 0, 0.55);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <S><PorchBack /></S>
      <Clip c={DOORGAP(open)}><R name="patterson" {...at('patterson', 650 + open * 60, 820, 1500)} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={28} /></Clip>
      <S><PorchDoor open={open} /></S>
      <R name="ray_clean_coat" x={250} y={2080} h={1850} emotion="raised" eyes="open" seed={29} />
      <Flurry a={0.4} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* блокнот */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.1]} origin="50% 55%"><Notebook write={lin(f, 4, (l?.from ?? 60) - 4, 0, 4) / 4} /></Camera>
      <Words ls={[l]} subsY={1650} /></>);
  },
  /* Митч у пикапа: SMS Карла */
  26: ({d}) => {
    const f = useCurrentFrame(); const c = Math.round(d * 0.32); const c2 = Math.round(d * 0.75);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.04]} shake={f > 8 && f < 20 ? 3 : 0}>
        <BG><StreetDay plowed={1} /></BG>
        <S><PickupSide x={760} y={1500} s={0.62} glass={1} lights={false} /></S>
        <R name="mitch" x={330} y={1900} h={1250} emotion="neutral" eyes="half" seed={30} ra={[-150, 0.55]} front="r" hold={hPhone(...handPt('mitch', 'r', -150, 0.55), 10, 1.2)} />
        <Flurry a={0.3} />
      </Camera></Seg>
      <Seg a={c} b={c2}><Camera dur={c2 - c} zoom={[1, 1.04]}><AbsoluteFill style={{background: '#10141f'}} />
        <PhoneChat title="Carl (Shift Lead)" dark msgs={[{text: 'Heard you visited Ray.\nCareful, Mitch. 🙂', at: 6}]} /></Camera></Seg>
      <Seg a={c2} b={d}><Camera dur={d - c2} zoom={[1.06, 1.14]}>
        <BG blur={8}><StreetDay plowed={1} /></BG>
        <R name="mitch" {...at('mitch', 540, 860, 3000)} emotion="worried" eyes="wide" face="frown" seed={31} look={Math.sin((f - c2) / 6) * 0.9} />
      </Camera></Seg>
    </>);
  },
  end: ({d}) => <TitleCard d={d} label="EPISODE 6 · PART 1"><NextTag text="PART 2 — TOMORROW ▶" /></TitleCard>,
};

/* ================================ ЧАСТЬ 2 ================================ */
const SHOT_B: Record<string, React.FC<SP>> = {
  /* ХУК: ACCESS REVOKED, «Already sent it, Carl» */
  27: ({d}) => {
    const [l] = useLines(27); const f = useCurrentFrame(); const c = Math.round(d * 0.45);
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.2, 1.08]} shake={5}><Revoked k={1} /></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.05, 1.12]}>
        <Lot blur={8} />
        <R name="mitch" {...at('mitch', 540, 860, 3000)} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={40} hide={['acc-can']} tilt={-4} />
      </Camera></Seg>
      <HookText lines={[<span key="b" style={{color: YELLOW}}>BUSTED.</span>]} top={1440} size={190} />
      <Words ls={[l]} subsY={1700} />{f < 0 ? null : null}
    </>);
  },
  /* recap: улики по иконкам */
  28: ({d}) => {
    const [l] = useLines(28); const step = Math.max(8, Math.round((l?.to ?? d) / 5));
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={4}><Garage evening /></BG>
      <EvidenceBoard n={4} />
      <R name="ray_clean_coat" x={540} y={2080} h={1500} emotion="neutral" eyes="half" seed={41} tilt={-3} />
    </Camera>
    <EvidenceIcons ats={[step, step * 2, step * 3, step * 4].map((x) => x + 4)} />
    <SeriesTag text="OTHER LIFE · EP 6 · PART 2" from={2} />
    <Words ls={[l]} bubble={{y: 640}} /></>);
  },
  /* суббота 21:50, Митч в пикапе у склада */
  29: ({d}) => {
    const f = useCurrentFrame(); const x = easeOut(f, 0, 40, -400, 520);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <Lot />
      <S><PickupSide x={x} y={1560} s={0.62} glass={1} wheel={f * 0.4} /></S>
      <Flurry a={0.4} />
    </Camera><Caption text="SATURDAY · 9:50 PM" sub="Mitch is back on shift. Ray waits in the truck." from={4} /></>);
  },
  /* Митч: «Guard booth. Cam two.» */
  30: ({d}) => {
    const [l] = useLines(30);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <Lot blur={4} />
      <R name="ray_clean_coat" x={230} y={2060} h={1700} emotion="raised" eyes="open" seed={42} />
      <R name="mitch" x={830} y={2040} h={1650} talk={talk(l)} emotion="worried" eyes="open" seed={43} hide={['acc-can']} tilt={-5} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* Рэй: «Thank you, Mitch» */
  31: ({d}) => {
    const [l] = useLines(31);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <Lot blur={8} />
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={44} tilt={4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Митч уходит к будке, Рэй ждёт */
  32: ({d}) => {
    const [l] = useLines(32); const f = useCurrentFrame(); const w = walkAt(f, 0, d, 620, 980, 900, 0.4);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <Lot />
      <S><rect x="820" y="1080" width="200" height="260" fill="#c9ced6" stroke={O} strokeWidth="8" /><rect x="850" y="1120" width="140" height="90" fill="#ffe7a0" stroke={O} strokeWidth="6" /><text x="920" y="1290" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="28">SECURITY</text></S>
      <R name="mitch" x={w.x} y={1560} h={600} walk={w.walk} flip emotion="neutral" eyes="half" seed={45} hide={['acc-can']} />
      <S><PickupSide x={260} y={1900} s={0.9} glass={1} lights={false} /></S>
      <Flurry a={0.35} />
    </Camera><Words ls={[l]} bubble={{y: 420}} /></>);
  },
  /* будка охраны: мониторы, перемотка */
  33: ({d}) => {
    const f = useCurrentFrame(); const t = Math.min(9, Math.floor(f / 6));
    return (<Camera dur={d} zoom={[1, 1.1]} origin="75% 30%">
      <MonitorWall tc={`12/19 02:${String(t).padStart(2, '0')} ◀◀`} />
    </Camera>);
  },
  /* запись CAM 2: Карл отдаёт жилет */
  34: ({d}) => {
    const f = useCurrentFrame(); const give = lin(f, 30, 80, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.16]} origin="40% 45%"><Cam2 give={give} ring={f > 80} /></Camera>
      <Caption text="CAM 2 · 2:09 AM" sub="Carl hands the vest to Duane" from={20} top={1400} />
      {f > 95 ? <Stamp text="CARL" at={95} top={300} size={130} /> : null}</>);
  },
  /* Митч: «Got it» */
  35: ({d}) => {
    const [l] = useLines(35); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <MonitorWall tc="12/19 02:09" />
      <R name="mitch" {...at('mitch', 540, 900, 2800)} talk={talk(l)} emotion="raised" eyes="wide" face="smile" seed={46} hide={['acc-can']} tilt={-3} ra={[-150, 0.55]} front="r" hold={hPhone(...handPt('mitch', 'r', -150, 0.55), 10, 1.2)} />
      {f < 0 ? null : null}
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* письмо в security */
  36: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.04]}><MailScreen sent={easeOut(f, 50, 70, 0, 1)} /></Camera>
      {f > 70 ? <HookText lines={['SENT ✓']} top={900} size={160} /> : null}</>);
  },
  /* Карл выходит на парковку */
  37: ({d}) => {
    const [l] = useLines(37); const f = useCurrentFrame(); const w = walkAt(f, 0, 30, 1300, 820, 1700, 0.4);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <Lot blur={4} />
      <R name="ray_clean_coat" x={230} y={2060} h={1700} emotion="neutral" eyes="half" seed={47} />
      <R name="carl" x={w.x} y={2040} h={1700} walk={w.walk} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={48} tilt={-4} {...carlFree([-38, 0.9], hTablet(...handPt('carl', 'l', -38, 0.9), -10, 1))} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* Рэй: «Came for my badge» */
  38: ({d}) => {
    const [l] = useLines(38);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <Lot blur={8} />
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={49} tilt={-3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Карл смеётся */
  39: ({d}) => {
    const [l] = useLines(39); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <Lot blur={8} />
      <R name="carl" {...at('carl', 540, 860 + Math.sin(f / 3) * 5, 3000)} talk={talk(l)} emotion="happy" eyes="half" face="smile" seed={50} tilt={6} {...carlFree(0)} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй: «Check your tablet» */
  40: ({d}) => {
    const [l] = useLines(40);
    return (<><Camera dur={d} zoom={[1, 1.1]}>
      <Lot blur={8} />
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={51} tilt={3} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Митч выходит: «Already sent it» */
  41: ({d}) => {
    const [l] = useLines(41); const f = useCurrentFrame(); const w = walkAt(f, 0, 24, 1300, 840, 1650, 0.4);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <Lot blur={4} />
      <R name="carl" x={420} y={2040} h={1700} flip emotion="raised" eyes="wide" face="shock" seed={52} tilt={4} {...carlFree([-38, 0.9], hTablet(...handPt('carl', 'l', -38, 0.9), -10, 1))} />
      <R name="mitch" x={w.x} y={2040} h={1650} walk={w.walk} talk={talk(l)} emotion="angry" eyes="half" face="smile" seed={53} hide={['acc-can']} tilt={-4} ra={[-150, 0.55]} front="r" hold={hPhone(...handPt('mitch', 'r', -150, 0.55), 10, 1.2)} />
    </Camera><Words ls={[l]} subsY={1450} /></>);
  },
  /* планшет: ACCESS REVOKED */
  42: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.12]} shake={f > 18 && f < 30 ? 8 : 0}><Revoked k={f > 18 ? 1 : 0} /></Camera>
      {f > 18 ? <SfxBig text="BZZT!" at={18} /> : null}</>);
  },
  /* Карл тихо: «whose TVs those were» */
  43: ({d}) => {
    const [l] = useLines(43); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.04, 1.16]}>
      <Lot blur={8} /><Night a={0.3} />
      <R name="carl" {...at('carl', 540, 860, 3000)} talk={talk(l)} emotion="angry" eyes="half" face="frown" seed={54} tilt={-6} look={0.5} {...carlFree(0)} />
    </Camera><Words ls={[l]} subsY={1500} />{f < 0 ? null : null}</>);
  },
  /* воскресенье: SMS HR */
  44: ({d}) => (
    <Camera dur={d} zoom={[1, 1.04]}>
      <AbsoluteFill style={{background: '#1d2a3a'}} />
      <PhoneChat title="Northstar HR" msgs={[{text: 'Mr. Kowalski, your badge\nis reactivated. See you\nMonday. We apologize.', at: 6}]} />
    </Camera>
  ),
  /* кухня: рисунок + CAUGHT */
  45: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <KitchenMorning digit="" blur={2} />
      <R name="lily_pj" x={250} y={1960} h={1300} emotion="happy" eyes="closed" face="smile" seed={55} tilt={-6} ra={[-150, 1, true]} over="r" />
      <R name="dana" x={830} y={2040} h={1800} emotion="happy" eyes="open" face="smile" seed={56} tilt={-4} />
      <S><Wanted x={540} y={1150} s={0.9} rot={-4} caught={easeOut(f, 30, 40, 0, 1)} /></S>
      {f > 40 ? <Sparkles x={540} y={1150} r={300} n={8} /> : null}
    </Camera><Caption text="SUNDAY" from={2} /></>);
  },
  /* Дана: «Pie for Monday, then» / Рэй: «Apple» */
  46: ({d}) => {
    const [ld, lr] = useLines(46);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenMorning digit="" blur={3} />
      <R name="ray_clean" x={240} y={2040} h={1800} talk={talk(lr)} emotion="happy" eyes="open" face="smile" seed={57} tilt={5} />
      <R name="dana" x={820} y={2040} h={1800} talk={talk(ld)} emotion="happy" eyes="half" face="smile" seed={58} tilt={-6} />
    </Camera><Words ls={[ld, lr]} subsY={1450} /></>);
  },
  /* чёрный внедорожник у дома */
  47: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.12]} origin="60% 60%">
      <BG blur={1}><StreetDay plowed={1} /></BG><Night a={0.25} />
      <S><SUV x={easeOut(f, 0, 40, 1500, 640)} y={1640} s={1.1} /></S>
      <Flurry a={0.3} />
    </Camera></>);
  },
  /* звонок Винса */
  48: ({d}) => {
    const [l] = useLines(48); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <KitchenMorning digit="" blur={8} /><Night a={0.2} />
      <R name="ray_clean" {...at('ray', 540, 860, 3000)} emotion={f < 20 ? 'raised' : 'worried'} eyes="wide" face="frown" seed={59} tilt={-4} ra={[-158, 0.5]} front="r" hold={hPhone(...handPt('ray', 'r', -158, 0.5), 0, 1.3)} />
    </Camera>
    <div style={{position: 'absolute', left: 0, right: 0, top: 380, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: FONT, fontWeight: 900, fontSize: 52, color: '#fff', background: 'rgba(0,0,0,.65)', padding: '10px 30px', borderRadius: 18}}>📞 VINCE</div></div>
    <Words ls={[l]} subsY={1500} /></>);
  },
  /* иней «2» + счётчик $6,112 */
  49: ({d}) => (<>
    <Camera dur={d} zoom={[1, 1.1]}>
      <S><NightYardLeaving suvX={3000} /></S><Dawn />
      <S><FrostWindow wipe={1.25} cx={640} cy={1000} /></S>
      <S><FrostDigit text="2" x={640} y={1000} k={1} /></S>
      <R name="ray_clean" {...at('ray', 220, 1200, 2200)} emotion="angry" eyes="half" seed={60} tilt={-4} />
    </Camera>
    <DebtJump at={20} />
  </>),
  end: ({d}) => <TitleCard d={d} label="EPISODE 6 · PART 2"><NextTag text="EPISODE 7 — TOMORROW ▶" /></TitleCard>,
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX_A: Record<string, Cue[]> = {
  1: [[0, 'hit', 0.9], [4, 'slam', 0.6], [0, 'beep', 0.4]], 2: [[0, 'whoosh', 0.6], [30, 'click', 0.6]], 3: [[0, 'wind', 0.25], [10, 'paper', 0.3]],
  8: [[0, 'whoosh', 0.4]], 9: [[0, 'heart', 0.4]], 10: [[0, 'creak', 0.3]], 12: [[0, 'paper', 0.4]], 13: [[0, 'pop', 0.3]], 14: [[0, 'paper', 0.5]],
  15: [[0, 'slam', 0.35], [7, 'slam', 0.35], [18, 'creak', 0.5]], 19: [[0, 'click', 0.5], [10, 'pop', 0.5]], 20: [[0, 'paper', 0.4], [30, 'pop', 0.4], [60, 'pop', 0.4]],
  21: [[0, 'whoosh', 0.4], [0, 'creak', 0.4]], 23: [[0, 'whoosh', 0.5], [30, 'creak', 0.4]], 24: [[0, 'creak', 0.5], [0, 'wind', 0.2]], 25: [[0, 'paper', 0.5]],
  26: [[8, 'buzz', 0.6]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};
const SFX_B: Record<string, Cue[]> = {
  27: [[0, 'hit', 0.9], [0, 'buzz', 0.6]], 28: [[0, 'whoosh', 0.5]], 29: [[0, 'engine', 0.5], [0, 'wind', 0.3]], 32: [[0, 'wind', 0.3]],
  33: [[0, 'beep', 0.4], [0, 'hum', 0.3]], 34: [[0, 'hum', 0.3], [95, 'hit', 0.7]], 35: [[0, 'beep', 0.3]], 36: [[50, 'whoosh', 0.6], [70, 'pop', 0.6]],
  37: [[0, 'slam', 0.4]], 41: [[0, 'slam', 0.4]], 42: [[18, 'buzz', 0.8], [18, 'hit', 0.6]], 44: [[6, 'buzz', 0.6]], 45: [[30, 'slam', 0.6], [32, 'jackpot', 0.3]],
  47: [[0, 'engine', 0.6]], 48: [[0, 'buzz', 0.5]], 49: [[0, 'wind', 0.3], [20, 'hit', 0.8]], end: [[0, 'hit', 0.9], [22, 'pop', 0.6]],
};

const Episode: React.FC<{part: 'a' | 'b'}> = ({part}) => {
  const {data, pub} = PARTS[part];
  const SHOT = part === 'a' ? SHOT_A : SHOT_B; const SFX = part === 'a' ? SFX_A : SFX_B;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const fromOf = (id: string) => data.shots.find((s) => String(s.shot) === id)!.from;
  const m0 = part === 'a' ? fromOf('3') : fromOf('29');
  const tense = part === 'a' ? fromOf('26') : fromOf('47');
  const endFrom = fromOf('end');
  const night = part === 'a' ? ['1', '2', '20', '21', '22', '23'] : ['27', '28', '29', '30', '31', '32', '33', '34', '35', '36', '37', '38', '39', '40', '41', '42', '43'];
  return (
    <PartCtx.Provider value={part}>
      <AbsoluteFill style={{background: '#000'}}>
        {data.shots.map((s) => {
          const C = SHOT[String(s.shot)];
          return C ? (
            <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
              <C d={s.frames} />
              {String(s.shot) !== 'end' ? <Grade vignette={night.includes(String(s.shot)) ? 0.6 : 0.4} /> : null}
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
          <Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f + m0) ? 0.08 : 0.18) * interpolate(f, [0, 30, tense - m0 - 20, tense - m0], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
        </Sequence>
        <Sequence from={tense} durationInFrames={endFrom - tense}><Audio src={staticFile('sfx/drone.wav')} volume={0.3} loop /></Sequence>
        <Sequence from={endFrom} durationInFrames={T - endFrom}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.2 * interpolate(f, [0, 10, T - endFrom - 20, T - endFrom], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
      </AbsoluteFill>
    </PartCtx.Provider>
  );
};
export const Ep06A: React.FC = () => <Episode part="a" />;
export const Ep06B: React.FC = () => <Episode part="b" />;
