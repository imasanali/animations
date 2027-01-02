import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate} from 'remotion';
import data10 from '../data/ep10.json';
import {RIGS} from '../characters/rigs';
import '../ep03/coat';
import '../ep04/rigfix';
import '../ep05/rig5';
import '../ep07/townsfolk';
import '../ep08/cast8';
import './cast10';
import {Camera, Grade, YELLOW} from '../lib/ui';
import {BG, Kitchen} from '../ep01/sets';
import {TitleCard} from '../ep01/overlays';
import {S, Night} from '../ep02/sets';
import {handPt, hPhone, NeighborWall, NeighborWindowFrame, WIN, PickupSide, pickupWin} from '../ep02/props2';
import {Seg, Clip} from '../ep02/Ep02';
import {Flurry} from '../ep03/props3';
import {L, at, lin, easeOut, walkAt, O, R, talk, Words, HookText, SeriesTag, Lamp, TableFront, Desk, armTo, mixArm, FastFwd, BINO_ARMS} from '../ep07/Ep07';
import {DinerIn, Counter, HouseNight} from '../ep08/sets8';
import {behind, pt, KitchenLate, Big, Steam} from '../ep08/Ep08';
import {LuckysAlley} from '../ep09/sets9';
import {SchoolHall, AudienceRow, MicStand, SchoolPorch, CrossStreet, HeroDrawing, FamilyDrawingOld, KidDrawing, PiggyGlued, MovingTruck, COCOA, COINS, HERO_SMALL, PAPER_BACK} from './sets10';

/* ===================================== ДАННЫЕ ===================================== */
type Line = {line: string; shot: number | string; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number | string; start: number; end: number; from: number; frames: number};
type Data = {duration: number; shots: ShotD[]; lines: Line[]};
const FPS = 30;
const DATA = data10 as unknown as Data;
export const EP10_FRAMES = Math.round(DATA.duration * FPS);
const useLines = (n: number | string): L[] => {
  const s = DATA.shots.find((x) => String(x.shot) === String(n))!;
  return DATA.lines.filter((l) => String(l.shot) === String(n)).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const sh = (l: L | undefined, c: number): L | undefined => (l ? {...l, from: l.from - c, to: l.to - c} : undefined);
type SP = {d: number};

/* ===================================== ХЕЛПЕРЫ ===================================== */
const Plate: React.FC<{text: React.ReactNode; top: number; from?: number; bg?: string; color?: string; size?: number; rot?: number}> = ({text, top, from = 0, bg = '#fff', color = '#111', size = 56, rot = -2}) => {
  const f = useCurrentFrame(); if (f < from) return null;
  return <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', justifyContent: 'center'}}><div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: size, color, background: bg, border: '6px solid #000', borderRadius: 18, padding: '6px 26px', transform: `rotate(${rot}deg) scale(${easeOut(f, from, from + 8, 1.5, 1)})`, boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>{text}</div></div>;
};
/** рука (кожа) — вставки крупным планом */
const Hand: React.FC<{x: number; y: number; rot?: number; s?: number; skin?: string; sleeve?: string}> = ({x, y, rot = 0, s = 1, skin = '#e9b48a', sleeve = '#6e5236'}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="8" strokeLinejoin="round">
    <path d="M-70 700 L-60 180 L60 180 L70 700 Z" fill={sleeve} />
    <path d="M-60 190 L-66 40 Q-70 -20 -40 -30 L40 -30 Q70 -20 66 40 L60 190 Z" fill={skin} />
    {[-45, -15, 15, 45].map((k, i) => <rect key={k} x={k - 14} y={-100 + (i === 0 || i === 3 ? 18 : 0)} width="28" height={90 - (i === 0 || i === 3 ? 18 : 0)} rx="14" fill={skin} />)}
    <rect x="-64" y="-34" width="128" height="40" rx="12" fill={skin} stroke="none" />
  </g>
);
/** кисть поверх чужого плеча/спины (когда сама рука персонажа скрыта за другим) */
const Palm: React.FC<{x: number; y: number; rot?: number; s?: number; skin?: string}> = ({x, y, rot = 0, s = 1, skin = '#e9be9b'}) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${s})`} stroke={O} strokeWidth="6" strokeLinejoin="round">
    {[-27, -9, 9, 27].map((k, i) => <rect key={k} x={k - 10} y={-6} width="20" height={i === 0 || i === 3 ? 56 : 66} rx="10" fill={skin} />)}
    <path d="M-38 10 Q-40 -34 0 -38 Q40 -34 38 10 Z" fill={skin} />
    <path d="M-36 -6 Q-60 -10 -62 14 Q-58 26 -40 16" fill={skin} />
  </g>
);
/** только руки персонажа (тело скрыто) — рисуется ПОВЕРХ другого персонажа, чтобы руки обнимали его спереди */
for (const n of ['ray_coat', 'ray_clean_coat']) if (RIGS[n] && !RIGS[n].svg.includes('id="jacket"')) RIGS[n] = {...RIGS[n], svg: RIGS[n].svg.replace('<g stroke="#262421" stroke-width="2.6" stroke-linejoin="round"><path d="M126 170', '<g id="jacket" stroke="#262421" stroke-width="2.6" stroke-linejoin="round"><path d="M126 170')};
/** Рэй в куртке без руки справа на экране (его левая рука заведена назад, за Лили) */
if (RIGS.ray_clean_coat && !RIGS.ray_clean_coat_backarm) RIGS.ray_clean_coat_backarm = {...RIGS.ray_clean_coat, svg: RIGS.ray_clean_coat.svg.replace('<g transform="__RA__">', '<g transform="__RA__" style="display:none">')};
if (RIGS.lily && !RIGS.lily_backarm) RIGS.lily_backarm = {...RIGS.lily, svg: RIGS.lily.svg.replace('<g transform="__LA__">', '<g transform="__LA__" style="display:none">')}; // правая рука Лили (слева на экране) — за спиной Рэя
const ARMS_ONLY: Record<string, string[]> = {ray: ['legs', 'torso-and-arms', 'head', 'jacket'], lily: ['legs', 'shoes', 'torso-and-arms', 'head', 'pigtails', 'beanie', 'lilyShadow']};
/** объятие: папа присел сзади, щека к щеке; его руки обхватывают Лили спереди */
const HugPair: React.FC<{lt?: ReturnType<typeof talk>; rt?: ReturnType<typeof talk>; happy?: boolean}> = ({lt, rt, happy}) => {
  const f = useCurrentFrame();
  const lily = {x: 610, y: 1830, h: 1700}; const ray = {x: 400, y: 2400, h: 1900};
  const sway = Math.sin(f / 18) * 2;
  const rla = armTo('ray', ray.x, ray.y, ray.h, 'l', 760, 1500); const rra = armTo('ray', ray.x, ray.y, ray.h, 'r', 640, 1560);
  const la = armTo('lily', lily.x, lily.y, lily.h, 'l', 600, 1510); const ra = armTo('lily', lily.x, lily.y, lily.h, 'r', 690, 1500);
  return (<>
    <R name="ray_clean_coat" {...ray} talk={rt} emotion={happy ? 'happy' : 'sad'} eyes="closed" face="smile" seed={11} tilt={8 + sway} la={rla} ra={rra} />
    <R name="lily" {...lily} talk={lt} emotion={happy ? 'happy' : 'worried'} eyes="closed" face={happy ? 'smile' : 'rest'} seed={12} tilt={-10 - sway} la={la} ra={ra} over />
    <R name="ray_clean_coat" {...ray} seed={11} la={rla} ra={[10, 1]} over="l" hide={ARMS_ONLY.ray} />
  </>);
};
/** согнутая в колене нога Лили (бедро уходит влево-назад, голень свисает) — в единицах рига, колено в (0,0) */
const BentLeg: React.FC<{x: number; y: number; sc: number; swing?: number}> = ({x, y, sc, swing = 0}) => (
  <g transform={`translate(${x},${y}) scale(${sc})`} stroke={O} strokeWidth="2.6" strokeLinejoin="round">
    <path d="M-50 -14 L0 -12 Q12 -10 12 2 L10 10 L-50 12 Z" fill="#5674a2" />
    <g transform={`rotate(${swing})`}>
      <path d="M-10 0 L12 0 L11 46 L-8 46 Z" fill="#5674a2" />
      <path d="M-9 40 L11 40 L11 46 L-8 46 Z" fill="#465f8a" strokeWidth="1.6" />
      <g transform="translate(-197,-428)">
        <path d="M182 476 Q196 472 209 476 Q215 479 215 486 Q215 490 210 490 L186 490 Q181 490 180 487 Q179 482 182 476 Z" fill="#f294a8" />
        <path d="M181 484 Q198 485 214 484" fill="none" stroke="#fbeef1" strokeWidth="3" /><path d="M181 484 Q198 485 214 484" fill="none" stroke={O} strokeWidth="1.3" />
        <path d="M188 477 Q196 480 204 477" fill="none" stroke="#fbeef1" strokeWidth="2.4" />
      </g>
    </g>
  </g>
);
/** прямая нога Лили (от бедра до кроссовка), в единицах рига; бедро в (0,0), rot — отклонение наружу */
const StraightLeg: React.FC<{x: number; y: number; sc: number; rot?: number}> = ({x, y, sc, rot = 0}) => (
  <g transform={`translate(${x},${y}) scale(${sc}) rotate(${rot})`} stroke={O} strokeWidth="2.6" strokeLinejoin="round">
    <path d="M-11 -4 L11 -4 L10 54 L-9 54 Z" fill="#5674a2" />
    <path d="M-9 48 L10 48 L10 54 L-9 54 Z" fill="#465f8a" strokeWidth="1.6" />
    <g transform="translate(-197,-420)">
      <path d="M182 476 Q196 472 209 476 Q215 479 215 486 Q215 490 210 490 L186 490 Q181 490 180 487 Q179 482 182 476 Z" fill="#f294a8" />
      <path d="M181 484 Q198 485 214 484" fill="none" stroke="#fbeef1" strokeWidth="3" /><path d="M181 484 Q198 485 214 484" fill="none" stroke={O} strokeWidth="1.3" />
      <path d="M188 477 Q196 480 204 477" fill="none" stroke="#fbeef1" strokeWidth="2.4" />
    </g>
  </g>
);
const DarkHall: React.FC = () => (<BG><rect width="1080" height="1920" fill="#241d2e" /><rect y="0" width="1080" height="700" fill="#2e2540" />{Array.from({length: 14}).map((_, i) => <circle key={i} cx={(i * 151) % 1080} cy={120 + (i * 67) % 400} r="5" fill="#ffd23f" opacity=".35" />)}</BG>);

/* ===================================== КАДРЫ ===================================== */
const SHOT: Record<string, React.FC<SP>> = {
  /* ХУК: рука поднимает конверт из снега — WHERE IS LILY? */
  1: ({d}) => {
    const f = useCurrentFrame(); const up = easeOut(f, 6, 40, 0, 1);
    return (<>
      <Camera dur={d} zoom={[1.12, 1.02]}>
        <BG><rect width="1080" height="1920" fill="#e8eef4" />{Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={200 + (i % 2) * 90 + i * 30} cy={1000 + i * 70} rx={24 + i * 2} ry={12 + i} fill="#b8c4d2" />)}</BG>
        <S><g transform={`translate(560,${1380 - up * 420}) rotate(${-10 + up * 8})`}>
          <rect x="-230" y="-140" width="460" height="280" fill="#f6eedd" stroke={O} strokeWidth="9" /><path d="M-230 -140 L0 20 L230 -140" fill="none" stroke={O} strokeWidth="8" />
          <text x="0" y="100" textAnchor="middle" fontFamily="PatrickHand" fontSize="58" fill="#c23b3b">FOR DADDY'S DEBT</text></g>
          <Hand x={600} y={1380 - up * 420 + 250} rot={8} s={1.1} /></S>
        <Flurry a={0.5} />
      </Camera>
      <HookText lines={[<span key="w" style={{color: '#fff'}}>WHERE IS</span>, <span key="l" style={{color: YELLOW}}>LILY?</span>]} top={320} size={170} />
      <Big text={<>12:10 PM</>} from={6} top={1480} size={64} bg="#fff" color="#c23b3b" />
    </>);
  },
  /* Рэй у тяжёлой двери: следы уходят на улицу */
  2: ({d}) => {
    const [l] = useLines(2); const f = useCurrentFrame();
    const p = {x: 760, y: 1900, h: 1300};
    const push = f > 20 && f < 60 ? Math.abs(Math.sin(f / 4)) : 0;
    const la = mixArm([-10, 1], armTo('ray', p.x, p.y, p.h, 'l', 700, 1200), push > 0 ? 1 : 0);
    return (<><Camera dur={d} zoom={[1, 1.06]} origin="55% 70%">
      <BG><LuckysAlley env={false} steps={1} /></BG>
      <R name="ray_clean_coat" {...p} x={p.x - push * 10} emotion="worried" eyes="wide" face="rest" seed={1} tilt={-4} flip la={la} over={push > 0 ? 'l' : undefined} ra={[10, 1]} />
      <S><path d="M560 1440 Q420 1560 300 1700" fill="none" stroke="#9aa8b8" strokeWidth="6" strokeDasharray="4 44" strokeLinecap="round" /></S>
      <Flurry a={0.4} />
    </Camera><Words ls={[l]} bubble={{y: 330}} /></>);
  },
  /* Паттерсон звонит: «Your girl's at the diner. Safe.» */
  3: ({d}) => {
    const [l] = useLines(3);
    const p = at('patterson', 540, 860, 2800);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><NeighborWall /></BG>
      <R name="patterson" {...p} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={2} tilt={4}
        ra={[-158, 0.5]} front="r" over="r" hold={hPhone(...handPt('patterson', 'r', -158, 0.5), 0, 1.3)} la={[-6, 1]} />
      <S><path d="M760 760 Q980 1200 860 1500 Q760 1800 980 1920" fill="none" stroke="#2a2d33" strokeWidth="10" /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй выдыхает: «Thank you, Mrs. Patterson.» */
  4: ({d}) => {
    const [l] = useLines(4); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.06, 1.16]} origin="50% 38%">
      <BG blur={8}><LuckysAlley env={false} /></BG>
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="sad" eyes={f > 40 ? 'closed' : 'open'} face="smile" seed={3} tilt={-3}
        ra={[-158, 0.5]} front="r" over="r" hold={hPhone(...handPt('ray', 'r', -158, 0.5), 0, 1.2)} la={[-6, 1]} />
      {f > 60 ? <Steam x={600} y={980} t={(f - 60) / 38} /> : null}
      <Flurry a={0.4} />
    </Camera><Words ls={[l]} subsY={1500} /><SeriesTag text="OTHER LIFE · EPISODE 10 · FINALE" from={4} /></>);
  },
  /* Рэй бежит через улицу к Rosie's */
  5: ({d}) => {
    const f = useCurrentFrame(); const w = walkAt(f, 0, d - 10, 1150, 540, 700, 0.7);
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <BG><CrossStreet /></BG>
      <R name="ray_clean_coat" x={w.x} y={1700} h={700} walk={w.walk} flip emotion="worried" eyes="wide" face="rest" seed={4} tilt={-8} la={[-40, 0.8]} ra={[40, 0.8]} />
      <Flurry a={0.4} />
    </Camera>);
  },
  /* Закусочная: Лили с какао у стойки, Рози */
  6: ({d}) => {
    const [l] = useLines(6); const f = useCurrentFrame();
    const rosie = behind(780, 1330, 1550);
    const lily = {x: 400, y: 2050, h: 1900};
    const la = armTo('lily', lily.x, lily.y, lily.h, 'l', 470, 1330); const ra = armTo('lily', lily.x, lily.y, lily.h, 'r', 530, 1330);
    const lh = handPt('lily', 'l', la[0], la[1]);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={2}><DinerIn /></BG>
      <R name="rosie" {...rosie} talk={talk(l)} emotion="neutral" eyes="half" face="smile" seed={5} tilt={-3} flip la={[20, 0.8]} ra={[20, 0.8]} />
      <S><Counter y={1330} x0={200} /></S>
      <R name="lily" {...lily} emotion="sad" eyes="open" face="rest" seed={6} tilt={Math.sin(f / 20) * 3} la={la} ra={ra} over hold={COCOA(lh[0] + 12, lh[1] - 4)} front />
      {f % 60 < 40 ? <Steam x={490} y={1250} t={(f % 60) / 40} /> : null}
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Лили бежит к папе, протягивает монетки */
  7: ({d}) => {
    const [l] = useLines(7); const f = useCurrentFrame();
    const w = walkAt(f, 0, 20, 300, 480, 1100, 0.6);
    const lily = {x: w.x, y: 1900, h: 1500}; const ray = {x: 830, y: 1990, h: 1750};
    const reach = easeOut(f, 18, 30, 0, 1);
    const ra = mixArm([20, 0.8], armTo('lily', lily.x, lily.y, lily.h, 'r', 640, 1380), reach);
    const rh = handPt('lily', 'r', ra[0], ra[1]);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><DinerIn /></BG>
      <R name="ray_clean_coat" {...ray} emotion="worried" eyes="open" face="smile" seed={7} flip la={[-10, 1]} ra={[10, 1]} />
      <R name="lily" {...lily} walk={f < 20 ? w.walk : undefined} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={8} tilt={-4} ra={ra} over="r" la={[-20, 0.8]}
        hold={reach > 0.3 ? COINS(rh[0], rh[1] - 4) : undefined} front={reach > 0.3 ? 'r' : undefined} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй на уровне глаз дочки: «It's paid, bug.» */
  8: ({d}) => {
    const [l] = useLines(8); const f = useCurrentFrame();
    const lily = {x: 320, y: 2300, h: 2300}; const ray = {x: 760, y: 2320, h: 2000};
    const M: [number, number] = [540, 1500];
    const lra = armTo('lily', lily.x, lily.y, lily.h, 'r', M[0] - 20, M[1]); const lrh = handPt('lily', 'r', lra[0], lra[1]);
    const cover = easeOut(f, 20, 40, 0, 1);
    const rla = mixArm([-10, 1], armTo('ray', ray.x, ray.y, ray.h, 'l', M[0] + 10, M[1] - 20), cover);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><DinerIn /></BG>
      <R name="lily" {...lily} emotion="worried" eyes="open" face="rest" seed={9} tilt={-3} ra={lra} over="r" la={[-20, 0.8]} hold={COINS(lrh[0], lrh[1] - 4)} front="r" />
      <R name="ray_clean_coat" {...ray} talk={talk(l)} emotion="sad" eyes="open" face="smile" seed={10} tilt={-5} flip la={rla} over="l" ra={[10, 1]} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* объятие: «Are we still in trouble?» */
  9: ({d}) => {
    const [l] = useLines(9);
    return (<><Camera dur={d} zoom={[1.02, 1.08]}>
      <BG blur={6}><DinerIn /></BG>
      <HugPair lt={talk(l)} />
    </Camera><Words ls={[l]} subsY={420} /></>);
  },
  /* «Not anymore.» */
  10: ({d}) => {
    const [l] = useLines(10);
    return (<><Camera dur={d} zoom={[1.08, 1.14]} origin="50% 45%">
      <BG blur={8}><DinerIn /></BG>
      <HugPair rt={talk(l)} happy />
    </Camera><Words ls={[l]} subsY={420} /></>);
  },
  /* часы 4:40 — «The concert!» */
  11: ({d}) => {
    const [l] = useLines(11); const f = useCurrentFrame(); const c = 22;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.1]}><Desk c="#c9d3c0">
        <g transform="translate(540,900)"><circle r="300" fill="#fff" stroke={O} strokeWidth="16" />
          {Array.from({length: 12}).map((_, i) => <path key={i} d={`M0 -270 V-230`} stroke={O} strokeWidth="10" transform={`rotate(${i * 30})`} />)}
          <path d="M0 0 L120 90" stroke={O} strokeWidth="18" strokeLinecap="round" /><path d="M0 0 L0 -220" stroke="#c23b3b" strokeWidth="10" strokeLinecap="round" transform="rotate(240)" /><circle r="18" fill={O} /></g>
      </Desk></Camera>
      <Big text={<>4:40 PM</>} from={2} top={1320} size={80} bg="#fff" color="#c23b3b" /></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1.04, 1.12]}>
        <BG blur={8}><DinerIn /></BG>
        <R name="lily" {...at('lily', 540, 800, 2600)} talk={talk(sh(l, c))} emotion="worried" eyes="wide" face="shock" seed={15} tilt={4} />
      </Camera>
      <Plate text={<>CONCERT · 6 PM</>} top={300} from={24} bg="#c23b3b" color="#fff" size={70} /></Seg>
      <Words ls={[l]} subsY={1500} />
    </>);
  },
  /* Митч в окне пикапа */
  12: ({d}) => {
    const [l] = useLines(12); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={8}><CrossStreet /></BG>
      <Clip c={pickupWin(540, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 600, 800, 1050)} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={16} tilt={-6} la={-12} /></Clip>
      <S><PickupSide x={540} y={1896} s={2.4} glass={lin(f, 0, 12, 1, 0)} lights={false} /></S>
      <Flurry a={0.4} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* ×4: пикап едет, часы 5:20 → 5:58 */
  13: ({d}) => {
    const f = useCurrentFrame(); const x = interpolate(f, [0, d], [1500, -300]);
    const t = ['5:20', '5:34', '5:48', '5:58'][Math.min(3, Math.floor(f / (d / 4)))];
    return (<><Camera dur={d} zoom={[1, 1.03]}>
      <BG blur={2}><HouseNight /></BG><Night a={0.2} />
      <S><PickupSide x={x} y={1600} s={1.1} glass={1} lights /></S>
      <Flurry a={0.5} />
    </Camera><FastFwd /><Big text={<>{t} PM</>} top={330} size={80} bg="#fff" color={t === '5:58' ? '#c23b3b' : '#111'} /></>);
  },
  /* зал: Дана ждёт у двери, бросается к ним */
  14: ({d}) => {
    const [l] = useLines(14); const f = useCurrentFrame();
    const enter = walkAt(f, 0, 36, 1250, 760, 1700);
    const ray = {x: enter.x, y: 1960, h: 1700}; const lily = {x: enter.x - 200, y: 1930, h: 1450};
    const run = walkAt(f, 44, 70, 240, 380, 1700);
    const dana = {x: f < 44 ? 240 : run.x, y: 1960, h: 1700};
    const watch = f < 30 ? easeOut(f, 0, 10, 0, 1) : 0;
    const dla = mixArm([-8, 1], [-70, 0.55], watch);
    const H = pt(ray, 150, 300);
    const lra = armTo('lily', lily.x, lily.y, lily.h, 'r', H[0], H[1]);
    const hug = easeOut(f, 64, 76, 0, 1);
    const dra = mixArm([8, 1], armTo('dana', dana.x, dana.y, dana.h, 'r', lily.x, pt(lily, 180, 300)[1]), hug);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <SchoolHall blur={8} />
      <R name="dana_coat" {...dana} walk={f >= 44 && f < 70 ? run.walk : undefined} talk={talk(l)} emotion={f > 40 ? 'happy' : 'worried'} eyes={f > 40 ? 'wide' : 'open'} face={f > 40 ? 'smile' : 'rest'} seed={17} tilt={f > 40 ? 6 : 0} la={dla} over={watch > 0.2 ? 'l' : undefined} ra={dra} />
      <R name="lily" {...lily} walk={f < 36 ? enter.walk : undefined} flip emotion="happy" eyes="open" face="smile" seed={18} ra={lra} over="r" la={[-20, 0.8]} />
      <R name="ray_clean_coat" {...ray} walk={f < 36 ? enter.walk : undefined} flip emotion="happy" eyes="open" face="smile" seed={19} la={armTo('ray', ray.x, ray.y, ray.h, 'l', H[0] - 10, H[1] + 10)} ra={[10, 1]} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* сцена: учительница у микрофона, дети с рисунками */
  15: ({d}) => {
    const [l] = useLines(15);
    const KIDS = ['kid_sam', 'lily', 'kid_ava', 'kid_leo'];
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <SchoolHall />
      {KIDS.map((k, i) => { const p = {x: 190 + i * 160, y: 1410, h: 780}; const Lh = pt(p, 122, 432); const Rh = pt(p, 238, 432); const la = armTo('lily', p.x, p.y, p.h, 'l', Lh[0], Lh[1]); const ra = armTo('lily', p.x, p.y, p.h, 'r', Rh[0], Rh[1]);
        return <R key={k} name={k} {...p} emotion="happy" eyes="open" face="smile" seed={20 + i} tilt={(i % 2 ? 3 : -3)} la={la} ra={ra} over hold={PAPER_BACK(180, 424, 0, 2.3)} front />; })}
      <S><MicStand x={880} y={1400} h={420} /></S>
      <R name="tf_kate" x={940} y={1400} h={900} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={24} tilt={-3} flip la={[-60, 0.7]} over="l" ra={[10, 1]} />
      <S><AudienceRow y={1800} n={6} s={1.1} /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* дети поднимают рисунки: пожарный, бабушка, собака */
  16: ({d}) => {
    const f = useCurrentFrame(); const seg = Math.floor(f / 50); const u = f % 50;
    const kids: [string, 'fire' | 'grandma' | 'dog'][] = [['kid_sam', 'fire'], ['kid_ava', 'grandma'], ['kid_leo', 'dog']];
    const [k, kind] = kids[Math.min(2, seg)];
    const up = easeOut(u, 0, 10, 0, 1);
    const dy = (1 - up) * 700; const rot = (seg - 1) * 3;
    const SK = [['#8a5a3a', '#2f5fa8'], ['#c98a5a', '#e0b830'], ['#f3cfb0', '#3a8a4a']][Math.min(2, seg)];
    const NAME = ['SAM', 'AVA', 'LEO'][Math.min(2, seg)];
    return (<><Camera dur={50} zoom={[1, 1.04]}>
      <SchoolHall blur={8} />
      <S><g transform={`translate(0,${dy}) rotate(${rot} 540 900)`}><KidDrawing x={540} y={900} s={1.7} kind={kind} />
        <Hand x={200} y={1190} rot={-18} s={0.8} skin={SK[0]} sleeve={SK[1]} /><Hand x={880} y={1190} rot={18} s={0.8} skin={SK[0]} sleeve={SK[1]} /></g></S>
    </Camera>{up > 0.8 ? <Plate text={<>{NAME}, AGE 7</>} top={330} size={50} /> : null}</>
    );
  },
  /* зал: Митч свистит, Паттерсон снимает */
  17: ({d}) => {
    const f = useCurrentFrame();
    const pos = [{n: 'patterson', x: 170}, {n: 'mitch', x: 420}, {n: 'dana_coat', x: 680}, {n: 'ray_clean_coat', x: 920}];
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <DarkHall />
      <S><AudienceRow y={1100} n={7} s={0.8} seed={2} /></S>
      {pos.map((p, i) => { const b = behind(p.x, 1500, 1300);
        const ra: [number, number] | undefined = p.n === 'patterson' ? [-150, 0.7] : undefined;
        return <R key={p.n} name={p.n} {...b} emotion="happy" eyes={p.n === 'patterson' ? 'closed' : 'open'} face="smile" seed={30 + i} tilt={Math.sin(f / 10 + i) * 3} ra={ra} over={ra ? 'r' : undefined}
          hold={p.n === 'patterson' ? hPhone(...handPt('patterson', 'r', -150, 0.7), 0, 1.2) : undefined} front={p.n === 'patterson' ? 'r' : undefined} />; })}
      <S><rect x="-20" y="1500" width="1120" height="420" fill="#3a3550" stroke={O} strokeWidth="8" />{Array.from({length: 6}).map((_, i) => <rect key={i} x={20 + i * 180} y="1500" width="150" height="40" rx="10" fill="#4a4566" stroke={O} strokeWidth="5" />)}</S>
      {f > 10 && f < 70 ? <Plate text={<>🎵 FWEEEET!</>} top={420} from={12} size={50} /> : null}
    </Camera>);
  },
  /* Лили у микрофона, рисунок прижат к груди */
  18: ({d}) => {
    const [l] = useLines(18); const f = useCurrentFrame();
    const p = {x: 540, y: 2350, h: 2600};
    const C = pt(p, 180, 380);
    const la = armTo('lily', p.x, p.y, p.h, 'l', C[0] - 90, C[1]); const ra = armTo('lily', p.x, p.y, p.h, 'r', C[0] + 90, C[1]);
    return (<><Camera dur={d} zoom={[1, 1.06]} origin="50% 40%">
      <SchoolHall blur={6} />
      <R name="lily" {...p} talk={talk(l)} emotion="worried" eyes="open" face="rest" seed={40} tilt={Math.sin(f / 16) * 2} la={la} ra={ra} over />
      <S><rect x={C[0] - 200} y={C[1] - 120} width="400" height="280" fill="#efe9dc" stroke={O} strokeWidth="8" transform={`rotate(-3 ${C[0]} ${C[1]})`} /><MicStand x={540} y={1920} h={560} /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* крупно Рэй: замер */
  19: ({d}) => (<Camera dur={d} zoom={[1.2, 1.35]} origin="50% 35%">
    <DarkHall />
    <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} emotion="worried" eyes="wide" face="rest" seed={41} tilt={-2} />
  </Camera>),
  /* рисунок: «MY HERO — MY DAD» */
  20: ({d}) => {
    const [l] = useLines(20); const f = useCurrentFrame();
    const p = {x: 540, y: 2350, h: 2600}; const show = easeOut(f, 26, 40, 0, 1);
    const Y = pt(p, 180, 380)[1] - show * (pt(p, 180, 380)[1] - 1010);
    const la = armTo('lily', p.x, p.y, p.h, 'l', 540 - 170, Y + 215); const ra = armTo('lily', p.x, p.y, p.h, 'r', 540 + 170, Y + 215);
    return (<><Camera dur={d} zoom={[1, 1.06]} origin="50% 40%">
      <SchoolHall blur={6} />
      <R name="lily" {...p} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={42} tilt={Math.sin(f / 16) * 2} la={la} ra={ra} over />
      <S>{show < 0.5 ? <rect x={340} y={Y - 140} width="400" height="280" fill="#efe9dc" stroke={O} strokeWidth="8" /> : <HeroDrawing x={540} y={Y} s={1.3} />}</S>
    </Camera>{show > 0.5 ? <Sparkle /> : null}<Words ls={[l]} subsY={1500} /></>);
  },
  /* старый рисунок переворачивается в новый → зал встаёт */
  21: ({d}) => {
    const f = useCurrentFrame(); const c = 70;
    const flip = lin(f, 10, 40, 0, 1); const sx = Math.abs(Math.cos(flip * Math.PI));
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}><Desk c="#fbe6b8">
        <g transform={`translate(540,920) scale(${sx},1) translate(-540,-920)`}>{flip < 0.5 ? <FamilyDrawingOld x={540} y={920} s={1.6} rot={-3} /> : <HeroDrawing x={540} y={920} s={1.6} rot={2} />}</g>
      </Desk></Camera>
      <Plate text={flip < 0.5 ? <>EPISODE 1</> : <>TODAY</>} top={1360} size={54} /></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.05]}>
        <DarkHall />
        {[{n: 'dana_coat', x: 380}, {n: 'ray_clean_coat', x: 720}].map((p, i) => { const b = {x: p.x, y: 1960, h: 1700}; const H = pt(b, 180, 150); const CL = pt(b, 180, 250); const clap = 14 + Math.abs(Math.sin(f / 3)) * 40;
          return <R key={p.n} name={p.n} {...b} emotion="happy" eyes={i ? 'closed' : 'wide'} face="smile" seed={43 + i} tilt={i ? 4 : -4}
            la={i ? armTo('ray', b.x, b.y, b.h, 'l', CL[0] - clap, CL[1]) : armTo('dana', b.x, b.y, b.h, 'l', H[0], H[1])} ra={i ? armTo('ray', b.x, b.y, b.h, 'r', CL[0] + clap, CL[1]) : [10, 1]} over={i ? undefined : 'l'} />; })}
        <S><AudienceRow y={1750} n={5} s={1.2} seed={3} /></S>
      </Camera>
      <Plate text={<>👏 STANDING OVATION</>} top={330} from={4} size={54} /></Seg>
    </>);
  },
  /* крыльцо: снег, Лили ловит снежинки */
  22: ({d}) => {
    const f = useCurrentFrame(); const hop = Math.abs(Math.sin(f / 7)) * 30;
    return (<Camera dur={d} zoom={[1, 1.04]}>
      <SchoolPorch />
      <R name="dana_coat" x={430} y={1440} h={1050} emotion="happy" eyes="open" face="smile" seed={46} tilt={-3} la={[-8, 1]} ra={[8, 1]} />
      <R name="ray_clean_coat" x={640} y={1440} h={1080} emotion="happy" eyes="open" face="smile" seed={47} tilt={3} flip la={[-8, 1]} ra={[8, 1]} />
      <R name="mitch" x={110} y={1880} h={1300} emotion="happy" eyes="open" face="smile" seed={48} la={[-8, 1]} ra={[8, 1]} />
      <R name="patterson" x={990} y={1880} h={1250} emotion="happy" eyes="closed" face="smile" seed={49} flip la={[-8, 1]} ra={[8, 1]} />
      <R name="lily" x={560} y={1880 - hop} h={800} emotion="happy" eyes="closed" face="smile" seed={50} tilt={-6} la={[150, 0.9]} ra={[-150, 0.9]} />
    </Camera>);
  },
  /* Дана: «Who are you?» */
  23: ({d}) => {
    const [l] = useLines(23);
    return (<><Camera dur={d} zoom={[1.04, 1.12]}>
      <SchoolPorch blur={8} />
      <R name="dana_coat" {...at('dana', 540, 820, 3000)} talk={talk(l)} emotion="raised" eyes="open" face="smile" seed={51} tilt={4} />
      <Flurry a={0.5} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Рэй: «The man who chose to stay.» */
  24: ({d}) => {
    const [l] = useLines(24);
    return (<><Camera dur={d} zoom={[1.04, 1.14]}>
      <SchoolPorch blur={8} />
      <R name="ray_clean_coat" {...at('ray', 540, 860, 3000)} talk={talk(l)} emotion="happy" eyes="open" face="smile" seed={52} tilt={-3} />
      <Flurry a={0.5} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* руки переплетаются: «...Then stay.» */
  25: ({d}) => {
    const [l] = useLines(25); const f = useCurrentFrame(); const k = easeOut(f, 4, 30, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <SchoolPorch blur={10} />
      <S>
        <Hand x={540 - 130 * (1 - k) - 40} y={1100} rot={-20 + k * 10} s={1.3} skin="#e9b48a" sleeve="#6e5236" />
        <Hand x={540 + 130 * (1 - k) + 40} y={1120} rot={20 - k * 10} s={1.2} skin="#f3cfb0" sleeve="#8a2a2a" />
        {k > 0.9 ? <path d="M520 980 C460 930 490 880 520 910 C550 880 580 930 520 980 Z" fill="#e2405a" stroke={O} strokeWidth="5" transform={`translate(0,${-(f - 30) * 2})`} opacity={Math.max(0, 1 - (f - 30) / 80)} /> : null}
      </S>
      <Flurry a={0.5} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* телефон: MADDOX CAPITAL SOARS → выкл; Лили на плечах */
  26: ({d}) => {
    const [l] = useLines(26); const f = useCurrentFrame(); const c = 76;
    const off = f > 50;
    const shake = f < 40 ? Math.sin(f * 2) * 6 : 0;
    const ray = {x: 450, y: 2480, h: 1900};
    const lily = {x: 700, y: 1760, h: 1400};
    const KL: [number, number] = [172, 1635]; const KR: [number, number] = [850, 1625]; const sw = Math.sin(f / 9) * 5;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1, 1.06]}><Desk c="#1a2238">
        <g transform={`translate(${540 + shake},960)`}>
          <rect x="-300" y="-560" width="600" height="1120" rx="60" fill="#111" stroke={O} strokeWidth="10" />
          <rect x="-270" y="-520" width="540" height="1040" rx="40" fill={off ? '#050608' : '#0f1a2e'} />
          {!off ? <g><rect x="-240" y="-300" width="480" height="300" rx="26" fill="#1f2f4f" />
            <text x="-210" y="-240" fontFamily="Rubik" fontWeight="900" fontSize="30" fill="#9ab">NEWS · NOW</text>
            <text x="-210" y="-180" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#fff">MADDOX CAPITAL</text>
            <text x="-210" y="-128" fontFamily="Rubik" fontWeight="900" fontSize="44" fill="#7fe07a">SOARS ▲ 38%</text>
            <text x="-210" y="-60" fontFamily="Rubik" fontWeight="700" fontSize="28" fill="#cfd8e6">CEO Trent Maddox unveils…</text></g> : <text x="0" y="0" textAnchor="middle" fontFamily="Rubik" fontWeight="900" fontSize="40" fill="#333">OFF</text>}
        </g>
        <Hand x={900} y={760 + (f > 40 && f < 52 ? 20 : 0)} rot={-70} s={0.9} />
      </Desk></Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.05]} origin="50% 40%">
        <SchoolPorch blur={6} />
        <Clip c="inset(0px 0px 310px 0px)"><R name="lily_backarm" {...lily} emotion="happy" eyes="closed" face="smile" seed={53} tilt={-8 + Math.sin(f / 12) * 2} hide={['lilyShadow']} la={[-10, 1]} ra={[10, 1]} /></Clip>
        
        <S><StraightLeg x={760} y={1590} sc={2.7} rot={sw * 0.3} /></S>
        <R name="ray_clean_coat" {...ray} emotion="happy" eyes="open" face="smile" seed={54} tilt={-3} la={[-6, 1]} ra={[8, 1]} />
        <Clip c="inset(0px 0px 400px 0px)"><R name="lily" {...lily} seed={53} tilt={-8} la={[-10, 1]} ra={armTo('lily', lily.x, lily.y, lily.h, 'r', 560, 1470)} over="r" hide={ARMS_ONLY.lily} /></Clip>
        <Flurry a={0.5} />
      </Camera></Seg>
      <Words ls={[l]} bubble={{y: 330}} />
    </>);
  },
  /* кухня: монетки в склеенную копилку */
  27: ({d}) => {
    const f = useCurrentFrame();
    const ray = behind(700, 1500, 1650); const SLOT: [number, number] = [430, 1330];
    const k = easeOut(f, 10, 30, 0, 1) - easeOut(f, 50, 64, 0, 1);
    const la = mixArm([-20, 0.7], armTo('ray', ray.x, ray.y, ray.h, 'l', SLOT[0], SLOT[1] - 20), Math.max(0, k));
    const lh = handPt('ray', 'l', la[0], la[1]);
    const label = easeOut(f, 70, 90, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <KitchenLate blur={3} /><Lamp x={540} y={1050} a={0.5} />
      <R name="ray_clean" {...ray} emotion="happy" eyes="open" face="smile" seed={55} tilt={-3} la={la} over="l" ra={[20, 0.7]} hold={f < 40 ? COINS(lh[0], lh[1]) : undefined} front={f < 40 ? 'l' : undefined} />
      <TableFront y={1500} />
      <S><PiggyGlued x={400} y={1520} s={0.9} label={label} /></S>
    </Camera><Plate text={<>$11.40 → BACK TO LILY</>} top={330} from={34} size={54} /></>);
  },
  /* холодильник: новый рисунок рядом со старым */
  28: ({d}) => {
    const f = useCurrentFrame();
    const lily = {x: 700, y: 1960, h: 1450};
    const stick = easeOut(f, 10, 30, 0, 1) - easeOut(f, 40, 54, 0, 1);
    const ra = mixArm([20, 0.8], armTo('lily', lily.x, lily.y, lily.h, 'r', 790, 1230), Math.max(0, stick));
    const rh = handPt('lily', 'r', ra[0], ra[1]); const on = f >= 34;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={1}><Kitchen table={false} fridgeArt="crossed" /></BG><Night a={0.35} /><Lamp x={600} y={900} a={0.4} />
      <S>{on ? <g transform="translate(800,1240) rotate(4)"><HeroDrawing x={0} y={0} s={0.42} /><circle cx="0" cy="-72" r="12" fill="#e2405a" stroke={O} strokeWidth="4" /></g> : null}</S>
      <R name="ray_clean" x={500} y={1960} h={1700} emotion="happy" eyes="open" face="smile" seed={57} tilt={-4} la={armTo('ray', 500, 1960, 1700, 'l', 120, 1010)} ra={[8, 1]} />
      <R name="dana_coat" x={250} y={1960} h={1650} emotion="happy" eyes="open" face="smile" seed={56} tilt={8} la={[-8, 1]} ra={armTo('dana', 250, 1960, 1650, 'r', 470, 1170)} over="r" />
      <S><Palm x={118} y={1010} rot={-95} s={1.1} /></S>
      <R name="lily" {...lily} emotion="happy" eyes="open" face="smile" seed={58} ra={ra} over="r" la={[-20, 0.8]} hold={!on ? HERO_SMALL(rh[0], rh[1], 0, 1) : undefined} front={!on ? 'r' : undefined} />
    </Camera><Plate text={<>DEBT: $0 · FAMILY: 3</>} top={300} from={40} size={64} color="#1f8f4a" /></>);
  },
  /* дом ночью, камера поднимается */
  29: ({d}) => {
    const f = useCurrentFrame(); const k = lin(f, 0, d, 0, 1);
    return (<Camera dur={d} zoom={[1.3, 1.0]} origin="50% 70%">
      <AbsoluteFill style={{transform: `translateY(${k * 200}px)`}}><BG><HouseNight /></BG></AbsoluteFill>
      <Flurry a={0.6} />
    </Camera>);
  },
  fin: ({d}) => <TitleCard d={d} label="THE END" />,
  /* тизер: Паттерсон с биноклем — напротив въезжает новая семья */
  30: ({d}) => {
    const f = useCurrentFrame(); const c = 44;
    return (<>
      <Seg a={0} b={c}><Camera dur={c} zoom={[1.15, 1.2]}>
        <BG><NeighborWall /></BG><Night a={0.55} />
        <Clip c={`inset(${WIN.y}px ${1080 - WIN.x - WIN.w}px ${1920 - WIN.y - WIN.h}px ${WIN.x}px)`}><AbsoluteFill style={{background: '#ffe0a0'}} />
          <R name="patterson" {...at('patterson', 540, 790, 900)} emotion="raised" eyes="closed" face="smile" seed={59} {...BINO_ARMS} /></Clip>
        <S><NeighborWindowFrame /></S>
      </Camera></Seg>
      <Seg a={c} b={d}><Camera dur={d - c} zoom={[1, 1.05]}>
        <BG><HouseNight /></BG><Night a={0.3} />
        <S><MovingTruck x={interpolate(f, [c, c + 30], [1700, 820], {extrapolateRight: 'clamp'})} y={1700} s={1.3} /></S>
        {f > c + 34 ? [{n: 'tf_dre', x: 190, h: 640}, {n: 'tf_mei', x: 350, h: 600}, {n: 'kid_leo', x: 480, h: 560}].map((q, i) => (
          <R key={q.n} name={q.n} x={q.x + lin(f, c + 34, c + 64, -40, 0)} y={1780} h={q.h} seed={60 + i} eyes="open" face="rest" emotion="neutral" la={[-8, 1]} ra={[8, 1]}
            style={{filter: 'brightness(0.1) saturate(0)', opacity: lin(f, c + 34, c + 44, 0, 1)}} />)) : null}
        <Flurry a={0.4} />
      </Camera>
      <Plate text={<>NEW STORY · COMING SOON</>} top={330} from={c + 40} bg={YELLOW} size={60} /></Seg>
    </>);
  },
  /* спасибо + подписка */
  31: ({d}) => {
    const f = useCurrentFrame(); const click = 110;
    const sub = f >= click; const s = easeOut(f, 30, 40, 0, 1);
    const cur = interpolate(f, [70, click - 4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    return (<TitleCard d={d} label="THANK YOU FOR WATCHING">
      <div style={{position: 'relative', marginTop: 50, transform: `scale(${s * (f >= click && f < click + 6 ? 0.92 : 1)})`}}>
        <div style={{fontFamily: 'Rubik', fontWeight: 900, fontSize: 70, color: '#fff', background: sub ? '#555' : '#e8262b', border: '7px solid #000', borderRadius: 60, padding: '14px 50px', boxShadow: '0 8px 0 rgba(0,0,0,.5)'}}>{sub ? 'SUBSCRIBED ✓ 🔔' : 'SUBSCRIBE'}</div>
        {f > 66 && f < click + 24 ? <svg width="90" height="110" style={{position: 'absolute', left: 300 + (1 - cur) * 300, top: 60 + (1 - cur) * 260}}><path d="M10 6 L10 84 L30 66 L44 100 L58 94 L44 60 L72 60 Z" fill="#fff" stroke="#000" strokeWidth="6" strokeLinejoin="round" /></svg> : null}
      </div>
      {f >= 60 ? <div style={{marginTop: 40, fontFamily: 'Rubik', fontWeight: 900, fontSize: 52, color: '#111', background: YELLOW, border: '6px solid #000', borderRadius: 16, padding: '6px 26px', transform: `rotate(-2deg) scale(${easeOut(f, 60, 68, 1.5, 1)})`}}>ALL 10 EPISODES — PLAYLIST ▶</div> : null}
      {f >= 130 ? <div style={{marginTop: 30, fontFamily: 'Rubik', fontWeight: 900, fontSize: 48, color: '#111', background: '#fff', border: '6px solid #000', borderRadius: 16, padding: '6px 26px', transform: `rotate(2deg) scale(${easeOut(f, 130, 138, 1.5, 1)})`}}>NEW SERIES SOON ✨</div> : null}
    </TitleCard>);
  },
};
function Sparkle() {
  const f = useCurrentFrame();
  return (<svg width={1080} height={1920} style={{position: 'absolute'}}>{Array.from({length: 14}).map((_, i) => { const a = i / 14 * Math.PI * 2 + f / 30; const r = 420 + Math.sin(f / 8 + i) * 40;
    return <path key={i} transform={`translate(${540 + Math.cos(a) * r},${900 + Math.sin(a) * r * 0.8}) scale(${0.8 + 0.4 * Math.abs(Math.sin(f / 6 + i))})`} d="M0 -22 L6 -6 L22 0 L6 6 L0 22 L-6 6 L-22 0 L-6 -6 Z" fill={YELLOW} stroke={O} strokeWidth="3" />; })}</svg>);
}

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX: Record<string, Cue[]> = {
  1: [[0, 'hit', 0.9], [0, 'wind', 0.4], [10, 'heart', 0.5]], 2: [[20, 'creak', 0.5], [40, 'creak', 0.4], [0, 'wind', 0.3]], 3: [[0, 'ring', 0.5]], 4: [[0, 'wind', 0.25]],
  5: [[0, 'wind', 0.3]], 6: [[0, 'keys', 0.3], [0, 'hum', 0.15]], 7: [[20, 'clink', 0.4]], 8: [[0, 'hum', 0.12]], 11: [[0, 'tick', 0.6], [24, 'hit', 0.5]],
  12: [[0, 'engine', 0.35], [0, 'honk', 0.4]], 13: [[0, 'engine', 0.45], [0, 'whoosh', 0.4]], 14: [[0, 'creak', 0.4]],
  15: [[0, 'hum', 0.12]], 16: [[10, 'pop', 0.5], [14, 'jackpot', 0.2], [60, 'pop', 0.5], [110, 'pop', 0.5]], 17: [[12, 'whistle', 0.8]],
  19: [[0, 'heart', 0.6]], 20: [[26, 'paper', 0.6], [34, 'jackpot', 0.4]], 21: [[10, 'paper', 0.6]], 22: [[0, 'wind', 0.2]],
  25: [[0, 'wind', 0.15]], 26: [[0, 'buzz', 0.6], [50, 'click', 0.8]], 27: [[30, 'clink', 0.6], [36, 'clink', 0.5], [42, 'clink', 0.4]], 28: [[34, 'click', 0.6]],
  29: [[0, 'wind', 0.2]], fin: [[0, 'hit', 0.9], [22, 'pop', 0.6]], 30: [[0, 'click', 0.7], [44, 'engine', 0.4], [84, 'hit', 0.6]], 31: [[0, 'pop', 0.6], [110, 'click', 0.8], [114, 'ring', 0.3]],
};
const NIGHT = ['13', '17', '19', '21', '22', '23', '24', '25', '26', '27', '28', '29', '30'];
export const Ep10: React.FC = () => {
  const data = DATA;
  const speaking = (fr: number) => data.lines.some((l) => !l.missing && fr >= l.start * FPS - 6 && fr <= l.end * FPS + 6);
  const T = Math.round(data.duration * FPS);
  const fromOf = (id: string) => data.shots.find((s) => String(s.shot) === id)!.from;
  const a5 = fromOf('5'); const a15 = fromOf('15'); const a18 = fromOf('18'); const a22 = fromOf('22'); const fin = fromOf('fin'); const a30 = fromOf('30'); const a31 = fromOf('31');
  const theme = (a: number, b: number, v: number) => (
    <Sequence from={a} durationInFrames={b - a}>
      <Audio src={staticFile('music/theme.wav')} loop volume={(f) => (speaking(f + a) ? v * 0.45 : v) * interpolate(f, [0, 30, b - a - 20, b - a], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
    </Sequence>
  );
  const drone = (a: number, b: number, v: number) => <Sequence from={a} durationInFrames={b - a}><Audio src={staticFile('sfx/drone.wav')} volume={v} loop /></Sequence>;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {data.shots.map((s) => {
        const C = SHOT[String(s.shot)];
        return C ? (
          <Sequence key={String(s.shot)} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
            <C d={s.frames} />
            {!['fin', '31'].includes(String(s.shot)) ? <Grade vignette={NIGHT.includes(String(s.shot)) ? 0.55 : 0.4} /> : null}
            {(SFX[String(s.shot)] ?? []).map(([t, name, vol = 0.7], i) => (
              <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
            ))}
          </Sequence>
        ) : null;
      })}
      {data.lines.filter((l) => !l.missing).map((l) => (
        <Sequence key={l.line + l.start} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`ep10/lines/${l.line}.wav`)} /></Sequence>
      ))}
      {drone(0, a5, 0.3)}
      {theme(a5, a15 + 10, 0.18)}
      {drone(a15, a18, 0.12)}
      {drone(a18, a22, 0.2)}
      {theme(a22 - 60, fin + 10, 0.22)}
      <Sequence from={fin} durationInFrames={a30 - fin}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.3 * interpolate(f, [0, 10, a30 - fin - 10, a30 - fin], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
      <Sequence from={fromOf('21') + 66} durationInFrames={210}><Audio src={staticFile('sfx/applause.wav')} volume={(f) => 0.9 * interpolate(f, [0, 8, 150, 210], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
      {drone(a30, a31, 0.25)}
      {theme(a31, T, 0.18)}
    </AbsoluteFill>
  );
};
