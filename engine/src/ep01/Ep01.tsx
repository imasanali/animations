import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig} from 'remotion';
import data from '../data/ep01.json';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {Camera, HookTitle, Eyelids, Grade, YELLOW} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, MalibuRoad, Bedroom, BedFront, Bathroom, Sink, MirrorFrame, LivingRoom, Kitchen, Street, Snow, Store, CanMachine, WeddingPhoto, KidDrawing, CanSvg} from './sets';
import {RoadFront, ConvertibleFront, TruckFront, Ceiling, BigHand, InsertBG, Certificate, DustOutline, PawnTicket, NoodleCup, FridgeInside, CanInsert, TankLid, MoneyPalm, Receipt, Groceries, PlatesNote, PlateOne, NoteCard, NoteInsert, PhoneScreen, CanBag, Cushions} from './props';
import {Thought, Subs, SfxWord, BigText, Flash, Fade, Shards, Sparkles, TitleCard, EndCard} from './overlays';

type Line = {line: string; shot: number; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number; start: number; end: number; from: number; frames: number};
const FPS = 30;
const SHOTS = data.shots as ShotD[];
const LINES = data.lines as Line[];
export const EP01_FRAMES = Math.round(data.duration * FPS);

/** локальные данные кадра: реплики с кадрами относительно начала шота */
type L = {name: string; from: number; to: number; text: string; words: number[]; visemes: [number, string][]; thought: boolean; missing: boolean};
const shotLines = (n: number): L[] => {
  const s = SHOTS.find((x) => x.shot === n)!;
  return LINES.filter((l) => l.shot === n).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const talk = (l?: L): Talk => (l && !l.thought && !l.missing ? {from: l.from, visemes: l.visemes} : null);
/** позиционирование по лицу: где окажутся ступни, если лицо должно быть в (cx, cy) */
const FACE_Y: Record<string, number> = {lily: 287};
const at = (name: string, cx: number, cy: number, h: number) => ({x: cx, y: cy + (h * (490 - (FACE_Y[name] ?? 110))) / 520, h});

/** Реплики вслух → субтитры, мысли → облачко */
const Words: React.FC<{ls: L[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>
    {ls.filter((l) => !l.missing).map((l) => l.thought
      ? <Thought key={l.name} text={l.text} from={l.from} to={l.to} {...bubble} />
      : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}
  </>
);

const S: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>{children}</svg>
);
const R: React.FC<RigProps> = (p) => <Rig {...p} />;
const O = '#262421';

/** Дверца холодильника в 3D: петли слева, ручка справа, рисунок «MY FAMILY» на дверце */
const FridgeDoor: React.FC<{angle: number; hand?: boolean}> = ({angle, hand}) => (
  <AbsoluteFill style={{transform: `perspective(1500px) rotateY(${-angle}deg)`, transformOrigin: '40px 50%', backfaceVisibility: 'hidden'}}>
    <S>
      <rect x="40" y="0" width="1000" height="1920" rx="40" fill="#e6e8e4" stroke={O} strokeWidth="10" />
      <rect x="950" y="640" width="40" height="560" rx="18" fill="#a9aeb0" stroke={O} strokeWidth="7" />
      {[[140, 220, '#e85d5d'], [860, 300, '#3fa0e0'], [200, 1500, '#ffd23f'], [880, 1640, '#66c06a']].map(([a, b, c], i) => <circle key={i} cx={a as number} cy={b as number} r="30" fill={c as string} stroke={O} strokeWidth="6" />)}
      <g transform="translate(150,420) rotate(-3)"><KidDrawing kind="family" w={780} /></g>
      {hand ? <BigHand x={1060} y={930} s={0.95} rot={-80} /> : null}
    </S>
    <AbsoluteFill style={{background: `linear-gradient(90deg, rgba(0,0,0,0) 30%, rgba(0,0,0,${angle / 260}) 100%)`}} />
  </AbsoluteFill>
);

/** Щель приоткрытой двери: тёмные створки по бокам */
const DoorCrack: React.FC<{w?: number; x?: number}> = ({w = 520, x = 540}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: x - w / 2, background: 'linear-gradient(90deg,#120d09,#3b2a1c)', borderRight: '10px solid #1a120c'}} />
    <div style={{position: 'absolute', right: 0, top: 0, bottom: 0, width: 1080 - x - w / 2, background: 'linear-gradient(270deg,#120d09,#5a4028)', borderLeft: '10px solid #1a120c'}} />
  </AbsoluteFill>
);
const TableFront: React.FC<{y?: number}> = ({y = 1480}) => (
  <S><rect x="-40" y={y} width="1160" height="70" fill="#a7825a" stroke={O} strokeWidth="9" /><rect x="-40" y={y + 70} width="1160" height={1920 - y} fill="#6e5440" /></S>
);
const Win: React.FC<{children: React.ReactNode}> = ({children}) => (
  <AbsoluteFill>
    <AbsoluteFill style={{clipPath: 'inset(560px 260px 840px 260px)'}}><AbsoluteFill style={{background: '#ffe7a8'}} />{children}</AbsoluteFill>
    <S><rect x="250" y="550" width="580" height="540" fill="none" stroke="#e9e2d2" strokeWidth="26" /><rect x="250" y="550" width="580" height="540" fill="none" stroke={O} strokeWidth="8" />
      <path d="M240 540 h600 v40 h-600z" fill="#f3f6f9" /></S>
  </AbsoluteFill>
);

/* ===================================== ШОТЫ ===================================== */
type SP = {d: number};
const SHOT: Record<number, React.FC<SP>> = {
  2: ({d}) => {
    const f = useCurrentFrame(); const [g] = shotLines(2);
    const k = tween(f, 0, d, 1.06, 1.16); const bob = Math.sin(f / 3) * 3;
    return (<>
      <Camera dur={d} zoom={[1.0, 1.04]}>
        <BG><RoadFront t={f} /></BG>
        <AbsoluteFill style={{transform: `scale(${k}) translateY(${bob}px)`, transformOrigin: '50% 92%'}}>
          <R name="grant" {...at('grant', 400, 1090, 1640)} talk={talk(g)} emotion="raised" seed={2} tilt={-3} />
          <ConvertibleFront cx={540} y={1770} />
        </AbsoluteFill>
      </Camera>
      <HookTitle lines={['A BILLIONAIRE', 'WOKE UP AS', 'A BROKE DAD']} at={2} />
      <Words ls={[g]} subsY={1430} />
    </>);
  },
  3: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 0, d, 0, 1);
    return (<>
      <Camera dur={d} zoom={[1, 1.04]} shake={6 + k * 16}>
        <BG><RoadFront t={f + 60} /></BG>
        <AbsoluteFill style={{transform: `scale(${0.22 + k * 0.95})`, transformOrigin: '50% 55%'}}><TruckFront glare={k} /></AbsoluteFill>
        <ConvertibleFront cx={540} y={2150} s={1.15} />
      </Camera>
      <SfxWord text="HONK!" at={3} x={540} y={420} size={150} />
    </>);
  },
  4: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 0, d, 0, 1);
    return (<>
      <Camera dur={d} zoom={[1.0, 1.12]} shake={4 + k * 10}>
        <BG blur={10}><RoadFront t={f + 90} /></BG>
        <R name="grant" {...at('grant', 540, 820, 3300)} face="shock" emotion="raised" eyes="wide" idle={0} seed={4} />
        <ConvertibleFront cx={420} y={2900} s={2.2} />
      </Camera>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, rgba(255,250,210,${k * 0.9}) 0%, transparent ${25 + k * 60}%)`}} />
    </>);
  },
  5: ({d}) => {
    const f = useCurrentFrame();
    return (<>
      <Camera dur={d} zoom={[1.2, 1.4]} shake={50}>
        <BG><RoadFront t={120} /></BG>
        <AbsoluteFill style={{transform: 'scale(1.35)', transformOrigin: '50% 55%'}}><TruckFront glare={1} /></AbsoluteFill>
      </Camera>
      <Shards at={1} /><Flash at={0} len={8} /><SfxWord text="CRASH!" at={1} x={540} y={600} size={170} color="#ff5a3c" />
    </>);
  },
  6: ({d}) => (<><AbsoluteFill style={{background: '#000'}} /><Fade from={0} to={Math.max(2, d * 0.5)} a={1} b={0} color="#fff" /></>),
  7: ({d}) => {
    const f = useCurrentFrame();
    const closed = interpolate(f, [0, d * 0.35, d * 0.5, d * 0.62, d], [1, 0.45, 0.8, 0.35, 0.1], {extrapolateRight: 'clamp'});
    return (<>
      <Camera dur={d} zoom={[1.15, 1.05]} blur={[22, 6]}><Ceiling /></Camera>
      <Eyelids closed={closed} />
    </>);
  },
  8: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(8);
    const up = tween(f, 0, 14, 700, 0);
    return (<>
      <Camera dur={d} zoom={[1.05, 1.0]} blur={[6, 4]}><Ceiling /></Camera>
      <S>
        <BigHand x={300 + Math.sin(f / 9) * 18} y={1480 + up} s={1.25} rot={-14 + Math.sin(f / 11) * 6} />
        <BigHand x={780 - Math.sin(f / 8) * 18} y={1520 + up} s={1.25} rot={14 - Math.sin(f / 10) * 6} flip />
      </S>
      <Words ls={ls} bubble={{y: 300}} subsY={760} />
    </>);
  },
  9: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(9);
    const p = at('ray', 560, 860, 2500);
    return (<>
      <Camera dur={d} zoom={[1, 1.06]}>
        <BG blur={4}><Bedroom /></BG>
        <R name="ray" {...p} talk={talk(l)} emotion="worried" tilt={Math.sin(f / 10) * 6} seed={9} />
        <BedFront y={1500} />
      </Camera>
      <Words ls={[l]} />
    </>);
  },
  10: ({d}) => {
    const p = {x: 230, y: 1330, h: 1250};
    return (<>
      <Camera dur={d} zoom={[1, 1.12]} origin="25% 60%">
        <BG><Bedroom /></BG>
        <AbsoluteFill style={{clipPath: 'inset(565px 704px 604px 84px)'}}><AbsoluteFill style={{background: '#3b3026'}} /><R {...p} name="lily" emotion="worried" seed={10} /></AbsoluteFill>
        <S><g transform="translate(180,1020) rotate(-6)"><KidDrawing kind="new" w={120} /></g></S>
      </Camera>
    </>);
  },
  11: ({d}) => {
    const [l] = shotLines(11); const p = at('ray', 540, 900, 3300);
    return (<><Camera dur={d} zoom={[1, 1.05]}><BG blur={10}><Bedroom /></BG><R name="ray" {...p} talk={talk(l)} emotion="worried" tilt={5} seed={11} /></Camera><Words ls={[l]} /></>);
  },
  12: ({d}) => {
    const [l] = shotLines(12); const p = at('lily', 540, 880, 3400);
    return (<><Camera dur={d} zoom={[1, 1.08]} shake={3}><BG blur={10}><Bedroom /></BG><R name="lily" {...p} talk={talk(l)} emotion="worried" tears seed={12} tilt={-4} /></Camera><Words ls={[l]} /></>);
  },
  13: ({d}) => {
    const [l] = shotLines(13);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={5}><Bedroom /></BG>
      <R name="lily" x={760} y={1900} h={1500} emotion="worried" seed={13} />
      <R name="dana" {...at('dana', 430, 780, 2300)} talk={talk(l)} emotion="angry" seed={14} />
    </Camera><Words ls={[l]} /></>);
  },
  14: ({d}) => {
    const [l] = shotLines(14);
    return (<><Camera dur={d} zoom={[1.02, 1.1]}>
      <BG blur={9}><Bedroom /></BG>
      <R name="lily" {...at('lily', 760, 1000, 2700)} emotion="sad" tears seed={15} />
      <R name="dana" {...at('dana', 360, 820, 2800)} talk={talk(l)} emotion="sad" tilt={9} seed={16} />
    </Camera><Words ls={[l]} /></>);
  },
  15: ({d}) => {
    const ls = shotLines(15); const p = at('ray', 540, 960, 3300);
    return (<><Camera dur={d} zoom={[1, 1.1]}><BG blur={10} tint="rgba(120,120,160,.35)"><Bedroom /></BG><R name="ray" {...p} emotion="sad" eyes="half" tilt={-7} face="frown" seed={17} /></Camera>
      <Words ls={ls} bubble={{y: 280, tail: [540, 620]}} /></>);
  },
  16: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 4, d - 10, 0, 1);
    return (<>
      <Camera dur={d} zoom={[1.05, 1.12]} origin="21% 50%">
        <BG><Bedroom /></BG>
        <S>
          <rect x="84" y="564" width="292" height="752" fill="#1d1712" />
          <g transform={`translate(80,560) scale(${1 - (1 - k) * 0.85},1)`}><rect width="300" height="760" fill="#8a6a4a" stroke={O} strokeWidth="8" /><circle cx="260" cy="400" r="14" fill="#d1b45a" stroke={O} strokeWidth="4" /></g>
        </S>
      </Camera>
      <SfxWord text="CLICK" at={d - 10} x={560} y={700} size={140} />
    </>);
  },
  17: ({d}) => {
    const f = useCurrentFrame(); const p = at('ray', 540, 820, 2400);
    return (<>
      <Camera dur={d} zoom={[1, 1.05]}>
        <BG blur={5}><Bathroom /></BG>
        <R name="ray" {...p} eyes="closed" emotion="sad" tilt={Math.sin(f / 4) * 4} seed={18} />
        <Sink y={1380} />
        <S>{Array.from({length: 24}).map((_, i) => {
          const t = (f + i * 3) % 24; const a = rand(i) * Math.PI;
          return <ellipse key={i} cx={540 + Math.cos(a) * (60 + t * 14)} cy={900 - Math.sin(a) * t * 12 + t * t * 0.9} rx="9" ry="14" fill="#a8e0ff" stroke="#3b7fb0" strokeWidth="2" opacity={1 - t / 24} />;
        })}</S>
      </Camera>
    </>);
  },
  18: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(18);
    const p = at('ray', 540, 760, 2900);
    const angry = l && f > l.from + (l.to - l.from) * 0.55;
    return (<>
      <Camera dur={d} zoom={[1, 1.06]}>
        <BG blur={6}><Bathroom /></BG>
        <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray" {...p} talk={talk(l)} emotion={angry ? 'angry' : 'raised'} seed={19} /></MirrorFrame>
      </Camera>
      <Words ls={[l]} subsY={1440} />
    </>);
  },
  19: ({d}) => <TitleCard d={d} />,
  20: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(20);
    return (<>
      <Camera dur={d} zoom={[1.16, 1.1]} pan={[[60, 0], [-40, 0]]}>
        <BG blur={2}><LivingRoom /></BG>
        <R name="ray" x={600} y={1900} h={1650} emotion="raised" seed={20} tilt={Math.sin(f / 14) * 7} />
        <S>{[[200, 1880, 30], [520, 1910, -60], [900, 1890, 80]].map(([x, y, r], i) => <g key={i} transform={`translate(${x},${y}) rotate(${r}) scale(1.4)`}><CanSvg c={i % 3} /></g>)}</S>
      </Camera>
      <Words ls={ls} bubble={{y: 240}} />
    </>);
  },
  21: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(21); const cut = ls[1] ? ls[1].from - 4 : d;
    return (<>
      {f < cut ? (
        <Camera dur={cut} zoom={[1.0, 1.1]}>
          <InsertBG c="#a79a7c" />
          <S><WeddingPhoto x={150} y={420} s={2.4} /></S>
        </Camera>
      ) : (
        <Camera dur={d - cut} zoom={[1.02, 1.08]}>
          <BG blur={10}><LivingRoom /></BG>
          <R name="ray" {...at('ray', 540, 940, 3300)} emotion="sad" eyes="half" tilt={-5} face="frown" seed={21} />
        </Camera>
      )}
      <Words ls={ls} bubble={{y: 260}} />
    </>);
  },
  22: ({d}) => (<><Camera dur={d} zoom={[1, 1.12]}><InsertBG c="#c8b98f" /><Certificate /></Camera><Words ls={shotLines(22)} bubble={{y: 230}} /></>),
  23: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(23); const cut = ls[1] ? ls[1].from - 4 : d;
    return (<>
      {f < cut ? <Camera dur={cut} zoom={[1, 1.12]}><DustOutline /><AbsoluteFill style={{height: '47%', background: 'repeating-conic-gradient(#e3dcc6 0 25%, #d7cfb6 0 50%) 0 0/220px 140px', borderBottom: '14px solid #b9a27d'}} /></Camera>
        : <Camera dur={d - cut} zoom={[1, 1.05]}><BG blur={10}><Kitchen /></BG><R name="ray" {...at('ray', 540, 920, 3300)} talk={talk(ls[1])} emotion="angry" eyes="half" seed={23} /></Camera>}
      <Words ls={ls} bubble={{y: 260}} />
    </>);
  },
  24: ({d}) => (<><Camera dur={d} zoom={[1.08, 1.0]}><InsertBG c="#8a7b66" /><PawnTicket /></Camera><SfxWord text="!" at={4} x={900} y={420} size={160} /><Words ls={shotLines(24)} bubble={{y: 230}} /></>),
  25: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(25);
    return (<>
      <Camera dur={d} zoom={[1, 1.1]}><BG blur={10}><Kitchen /></BG><R name="ray" {...at('ray', 540, 920, 3300)} talk={talk(l)} emotion="raised" face={f > (l?.to ?? 0) ? 'smile' : 'rest'} seed={25} /></Camera>
      {f > (l?.to ?? d) - 6 ? <Sparkles x={540} y={720} r={330} /> : null}
      <Words ls={[l]} />
    </>);
  },
  26: ({d}) => {
    const [l] = shotLines(26);
    return (<>
      <Camera dur={d} zoom={[1, 1.08]}>
        <BG blur={4}><Kitchen table={false} /></BG>
        <R name="lily" {...at('lily', 540, 1050, 2300)} talk={talk(l)} emotion="sad" tears seed={26} />
        <TableFront y={1500} />
      </Camera>
      <DoorCrack w={560} />
      <Words ls={[l]} />
    </>);
  },
  27: ({d}) => {
    const [l] = shotLines(27);
    return (<>
      <Camera dur={d} zoom={[1, 1.05]}>
        <BG blur={5}><Kitchen table={false} /></BG>
        <R name="dana" {...at('dana', 330, 700, 2100)} talk={talk(l)} emotion="sad" tilt={7} seed={27} />
        <R name="lily" {...at('lily', 790, 1100, 2000)} emotion="sad" seed={28} />
        <TableFront y={1490} />
        <S><NoodleCup x={700} y={1500} s={1.3} steam /></S>
      </Camera>
      <Words ls={[l]} />
    </>);
  },
  28: ({d}) => {
    const [l] = shotLines(28);
    return (<><Camera dur={d} zoom={[1, 1.06]}><BG blur={10}><Kitchen /></BG><R name="lily" {...at('lily', 540, 900, 3200)} talk={talk(l)} emotion="worried" tilt={6} seed={29} /><TableFront y={1640} /><S><NoodleCup x={540} y={1650} s={1.6} steam /></S></Camera><Words ls={[l]} /></>);
  },
  29: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(29); const turned = l && f > l.to + 3;
    return (<><Camera dur={d} zoom={[1, 1.06]}><BG blur={10}><Kitchen /></BG>
      <R name="dana" {...at('dana', 540, 900, 3300)} talk={talk(l)} face={turned ? 'frown' : 'smile'} emotion="sad" eyes={turned ? 'half' : 'open'} flip={!!turned} tilt={turned ? 8 : 0} seed={30} /></Camera><Words ls={[l]} /></>);
  },
  30: ({d}) => {
    const f = useCurrentFrame(); const k = tween(f, 0, d, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="70% 50%">
      <BG><Kitchen table={false} /></BG>
      <R name="lily" x={560} y={1880} h={1500} emotion="raised" face="smile" seed={31} />
      <S><g transform={`translate(${590 + k * 170},${1180 - k * 330}) rotate(${-8 + k * 6})`}><KidDrawing kind="new" w={170} /></g></S>
    </Camera></>);
  },
  31: ({d}) => {
    const [l] = shotLines(31);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Kitchen table={false} /></BG>
      <R name="lily" x={720} y={1900} h={1500} emotion="sad" seed={32} />
      <S><g transform="translate(650,1480) rotate(10)"><KidDrawing kind="new" w={150} /></g></S>
      <R name="dana" {...at('dana', 330, 760, 2200)} talk={talk(l)} emotion="worried" tilt={6} seed={33} />
    </Camera><Words ls={[l]} /></>);
  },
  32: ({d}) => {
    const f = useCurrentFrame(); const A = d - 42;
    const enter = tween(f, 0, A * 0.2, 0, 1); const c = tween(f, A * 0.2, A * 0.55, 0, 1);
    const th = tween(f, A * 0.55, A * 0.85, 0, 1, (x) => x);
    const bx = 540 + (300 - 540) * th; const by = 770 + (1420 - 770) * th - Math.sin(Math.PI * Math.min(th, 1)) * 320;
    const handOut = tween(f, A * 0.62, A * 0.85, 0, 1);
    const hx = 640 + (1 - enter) * 800 + (bx - 540) * (1 - handOut) * Math.min(1, th * 3) + handOut * 700;
    const hy = 760 + (by - 770) * (1 - handOut) * Math.min(1, th * 3);
    if (f >= A) return (
      <Camera dur={d - A} zoom={[1, 1.08]}>
        <BG blur={10}><Kitchen /></BG>
        <R name="ray" {...at('ray', 540, 920, 3300)} emotion="sad" tears face="frown" tilt={-4} seed={34} />
        <DoorCrack w={620} />
      </Camera>
    );
    return (
      <Camera dur={A} zoom={[1, 1.06]} shake={th > 0.97 && th < 1 ? 6 : 0}>
        <InsertBG c="#8a7660" />
        <S>
          <rect y="1180" width="1080" height="740" fill="#7b6a58" />
          <ellipse cx="300" cy="1300" rx="190" ry="40" fill="#3d4447" stroke={O} strokeWidth="8" />
          {c < 1 ? <g opacity={1 - c} transform={`translate(${540 + (bx - 540)},${770 + (by - 770)}) rotate(${c * 160}) scale(${1 - 0.72 * c}) translate(-240,-320)`}><KidDrawing kind="before" w={480} crumpled={c} /></g> : null}
          {c > 0.2 ? (
            <g opacity={Math.min(1, (c - 0.2) * 2.5)} transform={`translate(${bx},${by}) rotate(${f * 14}) scale(${0.5 + 0.5 * c})`}>
              <circle r="110" fill="#fffdf6" stroke="#cfc6ad" strokeWidth="7" />
              <path d="M-80 -30 l60 40 l50 -60 l40 70 M-60 50 l70 -20 l40 50 M-20 -95 l15 60" stroke="#b9b09a" strokeWidth="6" fill="none" />
              <path d="M-40 -60 q20 10 30 -10 M30 40 q15 -10 30 5" stroke="#2f5fa8" strokeWidth="6" fill="none" />
            </g>
          ) : null}
          <path d="M110 1300 L160 1840 L440 1840 L490 1300 Z" fill="#7d8a8f" stroke={O} strokeWidth="10" strokeLinejoin="round" />
          <path d="M140 1420 h320 M150 1560 h300" stroke="#6a777c" strokeWidth="8" />
          {enter > 0 && handOut < 1 ? (
            <g transform={`translate(${hx},${hy}) rotate(-100) scale(${1.05 - 0.12 * c})`}>
              <rect x="-150" y="380" width="300" height="800" rx="40" fill="#a58bb5" stroke={O} strokeWidth="9" />
              <path d="M-150 420 h300" stroke="#e7dff0" strokeWidth="18" />
              <BigHand x={0} y={0} skin="#f0c8a8" />
            </g>
          ) : null}
        </S>
      </Camera>
    );
  },
  33: ({d}) => {
    const f = useCurrentFrame(); const ang = tween(f, 8, 22, 0, 84);
    return (<>
      <Camera dur={d} zoom={[1, 1.08]}>
        <FridgeInside light={ang > 30 ? 0.75 + 0.25 * Math.sin(f / 2) : 0} />
        <AbsoluteFill style={{background: `rgba(0,0,0,${0.55 * (1 - ang / 84)})`}} />
        <FridgeDoor angle={ang} hand={f < 26} />
      </Camera>
      <Words ls={shotLines(33)} bubble={{y: 120}} />
    </>);
  },
  34: ({d}) => {
    const f = useCurrentFrame(); const ang = tween(f, 0, 13, 84, 0, (x) => x * x);
    return (<>
      <Camera dur={d} zoom={[1, 1.22]} origin="68% 40%" shake={f > 12 && f < 17 ? 8 : 0}>
        <FridgeInside light={0.6} />
        <FridgeDoor angle={ang} hand={f < 15} />
      </Camera>
      <Words ls={shotLines(34)} bubble={{y: 200}} />
    </>);
  },
  35: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(35); const cut = Math.round(d * 0.6);
    return (<>
      {f < cut ? (
        <Camera dur={cut} zoom={[1, 1.06]}>
          <BG blur={5}><LivingRoom /></BG>
          <R name="ray" {...at('ray', 460, 820, 2300)} emotion="angry" seed={35} />
          <S><CanBag x={760} y={1900} s={1.6} /></S>
        </Camera>
      ) : <Camera dur={d - cut} zoom={[1, 1.12]}><InsertBG c="#6b6f4e" /><CanInsert /></Camera>}
      <Words ls={ls} bubble={{y: 220}} />
    </>);
  },
  36: ({d}) => (<><Camera dur={d} zoom={[1, 1.06]}><BG blur={10}><LivingRoom /></BG><R name="dana" {...at('dana', 520, 900, 3300)} emotion="angry" eyes="half" face="frown" seed={36} /></Camera>
    <DoorCrack w={600} x={540} /><Words ls={shotLines(36)} bubble={{y: 240}} /></>),
  37: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.12]}><BG blur={10}><LivingRoom /></BG><R name="ray" {...at('ray', 540, 960, 3300)} emotion={f % 50 < 25 ? 'angry' : 'raised'} eyes="half" face="smile" tilt={-6} seed={37} /></Camera><Words ls={shotLines(37)} bubble={{y: 230}} /></>);
  },
  38: ({d}) => {
    const f = useCurrentFrame(); const k = Math.min(2, Math.floor(f / (d / 3)));
    const what = (['couch', 'mattress', 'coffee'] as const)[k]; const st = Math.round(k * d / 3);
    return (<><Camera dur={d} zoom={[1.1, 1]} shake={4}><Cushions what={what} /><S><BigHand x={what === 'coffee' ? 820 : 760} y={what === 'couch' ? 1000 : 1350} s={1.1} rot={what === 'coffee' ? -30 : -20} /></S></Camera><SfxWord key={k} text="EMPTY" at={st + 3} x={540} y={520} size={150} color="#ff5a3c" /></>);
  },
  39: ({d}) => {
    const f = useCurrentFrame(); const o = tween(f, 0, d * 0.4, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.1]}><BG><Bathroom /></BG><TankLid open={o} /></Camera>
      {o > 0.6 ? <Sparkles x={520} y={620} r={360} n={12} /> : null}
      <SfxWord text="JACKPOT!" at={Math.round(d * 0.42)} x={540} y={1450} size={140} /></>);
  },
  40: ({d}) => (<><Camera dur={d} zoom={[1, 1.06]}><BG blur={8}><LivingRoom photo={false} /></BG><R name="dana" {...at('dana', 540, 880, 2900)} emotion="angry" face="frown" eyes="half" seed={40} /></Camera><Words ls={shotLines(40)} bubble={{y: 230}} /></>),
  41: ({d}) => (<><Camera dur={d} zoom={[1, 1.1]}><InsertBG c="#9fb8b4" /><MoneyPalm /></Camera><BigText lines={[['$3.75', YELLOW]]} at={4} y={520} size={170} /><Words ls={shotLines(41)} bubble={{y: 200}} /></>),
  42: ({d}) => {
    const [l] = shotLines(42);
    return (<><Camera dur={d} zoom={[1, 1.06]}><BG blur={10}><Kitchen /></BG>
      <R name="dana" {...at('dana', 360, 760, 2700)} talk={talk(l)} emotion="sad" tilt={8} seed={42} />
      <R name="lily" {...at('lily', 760, 1240, 2300)} emotion="sad" eyes="half" tilt={-5} seed={43} />
    </Camera><Words ls={[l]} /></>);
  },
  43: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(43); const cut = l ? l.from - 6 : d;
    return (<>
      {f < cut ? (
        <Camera dur={cut} zoom={[1, 1.04]}>
          <BG><Street side="ours" /></BG>
          <R name="ray" x={430} y={1780} h={1350} emotion="neutral" seed={44} tilt={-4} />
          <S><CanBag x={650} y={1800} s={1.2} /></S>
          <Snow />
        </Camera>
      ) : (
        <Camera dur={d - cut} zoom={[1, 1.07]}>
          <BG><Street side="neighbor" /></BG>
          <Win><R name="patterson" {...at('patterson', 540, 830, 1900)} talk={talk(l)} emotion="angry" seed={45} /></Win>
          <Snow />
        </Camera>
      )}
      <Words ls={[l]} />
    </>);
  },
  44: ({d}) => {
    const f = useCurrentFrame(); const r = tween(f, d * 0.55, d * 0.85, 2200, 1080);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><Store part="machines" /></BG>
      <S><CanMachine x={250} y={520} s={1.5} lit /></S>
      <S>{[0, 1, 2, 3].map((i) => { const t = f - i * 8; if (t < 0 || t > 14) return null; return <g key={i} transform={`translate(${tween(t, 0, 14, 900, 535)},${tween(t, 0, 14, 1700, 1120)}) rotate(${t * 30}) scale(1.6)`}><CanSvg c={i % 3} /></g>; })}</S>
      <S><Receipt y={r} text="$4.30" /></S>
    </Camera>{[0, 1, 2, 3].map((i) => <SfxWord key={i} text="CLINK" at={i * 8 + 12} x={760} y={480 + i * 40} size={70} />)}</>);
  },
  45: ({d}) => (<><Camera dur={d} zoom={[1, 1.06]}><BG blur={8}><Store part="machines" /></BG><R name="ray" {...at('ray', 540, 1000, 2900)} emotion="raised" eyes="half" seed={46} /></Camera>
    <BigText lines={[['$4.30 + $3.75', '#fff'], ['= $8.05', YELLOW]]} at={2} y={300} size={110} /><Words ls={shotLines(45)} bubble={{y: 1250}} /></>),
  46: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(46);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Store part="checkout" /></BG>
      <R name="tasha" {...at('tasha', 540, 720, 2000)} talk={talk(l)} emotion="raised" eyes="half" seed={47} />
      <S><rect x="-40" y="1240" width="1160" height="80" fill="#8b949b" stroke={O} strokeWidth="9" /><rect x="-40" y="1320" width="1160" height="600" fill="#5f686f" /><Groceries n={Math.min(4, Math.floor(f / 10) + 1)} /></S>
    </Camera><Words ls={[l]} subsY={1380} /></>);
  },
  47: ({d}) => {
    const [l] = shotLines(47);
    return (<><Camera dur={d} zoom={[1, 1.05]}><BG blur={10}><Store part="checkout" /></BG><R name="ray" {...at('ray', 540, 940, 3300)} talk={talk(l)} face="smile" emotion="neutral" seed={48} /></Camera>
      <BigText lines={[['CHANGE: $0.12', YELLOW]]} at={(l?.to ?? 10) + 2} y={300} size={96} /><Words ls={[l]} /></>);
  },
  48: ({d}) => {
    const f = useCurrentFrame(); const c = tween(f, 0, d, 1, 0.2);
    return (<><Camera dur={d} zoom={[1, 1.06]}><InsertBG c="#a7825a" /><S>
      <g transform={`translate(240,500) rotate(${-4 + c * 6})`}><KidDrawing kind="before" w={600} crumpled={c} /></g>
      <BigHand x={tween(f, 0, d, 380, 720)} y={1450} s={1.1} rot={-60} palm />
    </S></Camera></>);
  },
  49: ({d}) => (<><Camera dur={d} zoom={[1, 1.14]} origin="50% 40%"><InsertBG c="#a7825a" /><S><g transform="translate(110,360)"><KidDrawing kind="before" w={860} /></g></S></Camera><Words ls={shotLines(49)} bubble={{y: 200}} /></>),
  50: ({d}) => {
    // Рэй ставит тарелки на стол, разворачивается и уходит из кухни — только потом мысль на крыльце
    const f = useCurrentFrame(); const {fps} = useVideoConfig();
    const p1 = spring({frame: f - 6, fps, config: {damping: 13}}); const p2 = spring({frame: f - 16, fps, config: {damping: 13}});
    const n = spring({frame: f - 28, fps, config: {damping: 12}});
    const w0 = 42, w1 = d - 6;
    const rx = tween(f, w0, w1, 560, 1380); const walking = f > w0 && f < w1;
    const by = walking ? -Math.abs(Math.sin((f - w0) / 3.2)) * 16 : 0;
    return (<><Camera dur={d} zoom={[1.04, 1.0]}>
      <BG><Kitchen fridgeArt="both" table={false} /></BG>
      <R name="ray" x={rx} y={1870 + by} h={1600} emotion="neutral" face="smile" flip={f > w0 - 4} tilt={walking ? 3 : 0} seed={50} />
      <TableFront y={1500} />
      <S><g opacity={p1}><g transform={`translate(0,${-(1 - p1) * 60})`}><PlateOne x={300} /></g></g>
        <g opacity={p2}><g transform={`translate(0,${-(1 - p2) * 60})`}><PlateOne x={700} /></g></g>
        <g opacity={n} transform={`translate(500,1460) rotate(-6) scale(${0.6 + 0.4 * n})`}><NoteCard /></g></S>
    </Camera></>);
  },
  51: ({d}) => (<><Camera dur={d} zoom={[1, 1.08]}>
    <BG blur={7}><Street side="ours" /></BG>
    <R name="ray" {...at('ray', 540, 900, 3000)} emotion="sad" eyes="half" tilt={-4} seed={51} />
    <Snow />
  </Camera><Words ls={shotLines(51)} bubble={{y: 240}} /></>),
  52: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(52); const cut = l ? Math.max(12, l.from - 10) : 30;
    return (<>
      {f < cut ? <Camera dur={cut} zoom={[1, 1.1]}><NoteInsert /></Camera> : (
        <Camera dur={d - cut} zoom={[1, 1.06]}>
          <BG blur={5}><Kitchen fridgeArt="both" table={false} /></BG>
          <R name="dana" {...at('dana', 300, 760, 2200)} emotion="raised" face="smile" tilt={6} seed={52} />
          <R name="lily" {...at('lily', 760, 1050, 2200)} talk={talk(l)} face="smile" emotion="raised" seed={53} />
          <TableFront y={1500} />
          <S><PlatesNote /></S>
        </Camera>
      )}
      <Words ls={[l]} />
    </>);
  },
  53: ({d}) => {
    const f = useCurrentFrame(); const [l] = shotLines(53); const cut = l ? l.from + 4 : d;
    return (<>
      {f < cut ? <Camera dur={cut} zoom={[1, 1.08]}><InsertBG c="#55606e" /><PhoneScreen ring /></Camera> : (
        <Camera dur={d - cut} zoom={[1, 1.1]}>
          <BG blur={10}><Street side="ours" /></BG>
          <R name="ray" {...at('ray', 540, 920, 3300)} emotion="worried" eyes="wide" face="frown" seed={54} />
          <Snow />
        </Camera>
      )}
      <Words ls={[l]} />
    </>);
  },
  54: ({d}) => {
    const f = useCurrentFrame(); const cut = Math.round(d * 0.3);
    return (<>
      {f < cut ? (
        <Camera dur={cut} zoom={[1, 1.04]}><BG><Street side="ours" /></BG>
          <Win><R name="lily" {...at('lily', 470, 820, 2000)} emotion="worried" seed={55} /></Win><Snow /></Camera>
      ) : (
        <Camera dur={d - cut} zoom={[1.0, 1.1]}><BG><Street side="ours" /></BG>
          <Win><R name="lily" {...at('lily', 620, 820, 2000)} emotion="worried" seed={55} /></Win>
          <R name="ray" {...at('ray', 230, 1400, 2500)} emotion="sad" seed={56} flip tilt={-6} /><Snow /></Camera>
      )}
      <EndCard from={36} />
    </>);
  },
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?, number?]; // [кадр от начала шота (отрицательный = от конца), sfx, громкость, длительность-луп]
const SFX: Record<number, Cue[]> = {
  3: [[0, 'horn', 0.9], [0, 'roar', 0.6]], 5: [[0, 'crash', 1], [0, 'glass', 0.7]], 6: [[0, 'ring', 0.4]],
  7: [[0, 'tick', 0.5], [15, 'tick', 0.5], [30, 'tick', 0.5]], 8: [[0, 'wind', 0.25]], 16: [[-10, 'click', 0.9]],
  17: [[0, 'water', 0.8]], 19: [[0, 'whoosh', 0.6], [10, 'pop', 0.6]], 24: [[0, 'pop', 0.7], [0, 'paper', 0.5]], 25: [[-8, 'jackpot', 0.25]],
  27: [[0, 'water', 0.3]], 29: [[-20, 'whoosh', 0.2]], 32: [[17, 'paper', 0.9], [46, 'whoosh', 0.5], [71, 'click', 0.6]], 33: [[6, 'click', 0.5], [10, 'fridge', 0.6]], 34: [[11, 'click', 0.9]],
  35: [[0, 'clink', 0.5], [8, 'clink', 0.5], [16, 'clink', 0.4]], 38: [[0, 'whoosh', 0.7], [20, 'whoosh', 0.7], [40, 'whoosh', 0.7]],
  39: [[12, 'jackpot', 0.8]], 41: [[0, 'pop', 0.6]], 43: [[0, 'wind', 0.4]], 44: [[12, 'clink', 0.7], [20, 'clink', 0.7], [28, 'clink', 0.7], [36, 'clink', 0.7], [-30, 'beep', 0.4]],
  45: [[2, 'pop', 0.6], [10, 'pop', 0.6]], 46: [[1, 'beep', 0.35], [11, 'beep', 0.35], [21, 'beep', 0.35], [31, 'beep', 0.35]], 47: [[-10, 'jackpot', 0.25]],
  48: [[0, 'paper', 0.8]], 51: [[0, 'wind', 0.45]], 53: [[0, 'buzz', 0.9], [-1, 'buzz', 0]], 54: [[30, 'hit', 0.9], [0, 'wind', 0.3]],
};
const speaking = (frame: number) => LINES.some((l) => !l.missing && frame >= l.start * FPS - 6 && frame <= l.end * FPS + 6);
const PRO_END = SHOTS.find((s) => s.shot === 6)!.from;
const MUSIC_IN = SHOTS.find((s) => s.shot === 7)!.from;

export const Ep01: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map((s) => {
      const C = SHOT[s.shot];
      return C ? (
        <Sequence key={s.shot} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
          <C d={s.frames} />
          {s.shot > 6 ? <Grade vignette={s.shot >= 51 ? 0.6 : 0.42} /> : null}
          {(SFX[s.shot] ?? []).map(([t, name, vol = 0.7], i) => (vol > 0 ? (
            <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
          ) : null))}
        </Sequence>
      ) : null;
    })}
    {LINES.filter((l) => !l.missing).map((l) => (
      <Sequence key={l.line} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`ep01/lines/${l.line}.wav`)} /></Sequence>
    ))}
    <Sequence from={0} durationInFrames={PRO_END + 3}><Audio src={staticFile('music/prologue.wav')} volume={(f) => (speaking(f) ? 0.12 : 0.3) * interpolate(f, [PRO_END - 10, PRO_END], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
    <Sequence from={MUSIC_IN}><Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f + MUSIC_IN) ? 0.09 : 0.2) * interpolate(f, [0, 45], [0, 1], {extrapolateRight: 'clamp'})} /></Sequence>
  </AbsoluteFill>
);
