import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import data from '../data/ep02.json';
import {Rig, Talk, RigProps} from '../characters/Rig';
import {RIGS} from '../characters/rigs';
import {Camera, Grade, YELLOW, FONT} from '../lib/ui';
import {tween, rand} from '../lib/anim';
import {BG, Bathroom, MirrorFrame, Kitchen, Snow} from '../ep01/sets';
import {RoadFront, ConvertibleFront, TruckFront, BigHand, InsertBG} from '../ep01/props';
import {Thought, Subs, SfxWord, BigText, Flash, Fade, Shards, TitleCard, EndCard} from '../ep01/overlays';
import {S, Night, Dawn, Warehouse, Pallet, Forklift, CarlOffice, Lockers, LockerOpen, GrantOffice, Sepia,
  VestHook, VestOn, Manifest, Logbook, PhoneCam, DamagedBin, Drops} from './sets';
import {svgStr, handPt, hBox, hCan, hBunny, hVest, hCoat, hPhone, hBottle, hItem, hClipboard, hPen, carlPhoneArm,
  Hallway, FrontDoor, OutsideNight, Wardrobe, BedroomWall, RoadSide, PickupSide, pickupWin, VanSide, NeighborWall, NeighborWindowFrame, WIN,
  WarehouseExt, BoxWall, OfficeFromFloor, OFFWIN, OfficeGlass, OfficeDesk, SleepSide, HeldBlanket, BoardRoom} from './props2';

type Line = {line: string; shot: number; start: number; end: number; missing: boolean; text: string; visemes: [number, string][]; words: number[]};
type ShotD = {shot: number; start: number; end: number; from: number; frames: number};
const FPS = 30;
const SHOTS = data.shots as ShotD[];
const LINES = data.lines as Line[];
export const EP02_FRAMES = Math.round(data.duration * FPS);

type L = {name: string; from: number; to: number; text: string; words: number[]; visemes: [number, string][]; thought: boolean; missing: boolean};
const shotLines = (n: number): L[] => {
  const s = SHOTS.find((x) => x.shot === n)!;
  return LINES.filter((l) => l.shot === n).map((l) => ({
    name: l.line, from: Math.round(l.start * FPS) - s.from, to: Math.round(l.end * FPS) - s.from, text: l.text,
    words: l.words, visemes: l.visemes, thought: l.line.endsWith('_thought'), missing: l.missing,
  }));
};
const talk = (l?: L): Talk => (l && !l.thought && !l.missing ? {from: l.from, visemes: l.visemes} : null);
const FACE_Y: Record<string, number> = {lily: 287};
type P = {x: number; y: number; h: number};
const at = (name: string, cx: number, cy: number, h: number): P => ({x: cx, y: cy + (h * (490 - (FACE_Y[name.split('_')[0]] ?? 110))) / 520, h});
/** точка рига (u,v в координатах 360×520) на экране */
const rp = (p: P, u: number, v: number) => ({x: p.x - (p.h * 360) / 1040 + (u * p.h) / 520, y: p.y - (p.h * 490) / 520 + (v * p.h) / 520});
/** экран → риг */
const pr = (p: P, x: number, y: number): [number, number] => [((x - p.x + (p.h * 360) / 1040) * 520) / p.h, ((y - p.y + (p.h * 490) / 520) * 520) / p.h];
/** угол и вытяжение руки, чтобы кисть дотянулась до точки экрана */
const reach = (name: string, side: 'l' | 'r', p: P, tx: number, ty: number): [number, number] => {
  const lily = name.startsWith('lily');
  const sxL = lily ? 152 : 134, sy = lily ? 346 : 184; const bx = lily ? -14 : -15, by = lily ? 82 : 124;
  const [u, v] = pr(p, tx, ty);
  const sx = side === 'l' ? sxL : 360 - sxL; const b = side === 'l' ? bx : -bx;
  const a = ((Math.atan2(v - sy, u - sx) - Math.atan2(by, b)) * 180) / Math.PI;
  return [a, Math.min(1.08, Math.max(0.5, Math.hypot(u - sx, v - sy) / Math.hypot(b, by)))];
};
const mix = (a: [number, number], b: [number, number], k: number): [number, number] => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const lin = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const easeOut = (f: number, f0: number, f1: number, a: number, b: number) => interpolate(f, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
/** ходьба: x по времени (с постоянной скоростью) и фаза шага по пройденному пути */
const walkAt = (f: number, f0: number, f1: number, x0: number, x1: number, h: number, stride = 0.42) => {
  const x = lin(f, f0, f1, x0, x1);
  return {x, walk: f > f0 && f < f1 ? Math.abs(x - x0) / (stride * h) : undefined};
};

const Words: React.FC<{ls: L[]; bubble?: {x?: number; y?: number; tail?: [number, number]}; subsY?: number}> = ({ls, bubble, subsY}) => (
  <>{ls.filter((l) => l && !l.missing).map((l) => l.thought
    ? <Thought key={l.name} text={l.text} from={l.from} to={l.to} {...bubble} />
    : <Subs key={l.name} text={l.text} from={l.from} to={l.to} words={l.words} y={subsY} />)}</>
);
const R: React.FC<RigProps> = (p) => <Rig {...p} />;
const VEST = svgStr(<VestOn />);
/** Рэй в рабочем жилете (жилет внутри рига — под предметами и кистями) */
const RayV: React.FC<Omit<RigProps, 'name'>> = (p) => <Rig {...p} name="ray" hold={VEST + (p.hold ?? '')} />;
/** Карл без планшета: прямая левая рука (зеркало правой) под углом a; в руке — item (строка SVG в риге) */
const carlFree = (a: number | [number, number] = 0, item = '', phone = false): Partial<RigProps> => {
  const r = RIGS.carl; const [ang, k] = Array.isArray(a) ? a : [a, 1];
  const arm = `<g transform="rotate(${ang} 134 184) translate(134 184) scale(1 ${k}) translate(-134 -184)"><g transform="translate(360 0) scale(-1 1)">${r.rarm}</g></g>`;
  const hand = `<g transform="rotate(${ang} 134 184) translate(134 184) scale(1 ${k}) translate(-134 -184)"><g transform="translate(360 0) scale(-1 1)">${r.rh}</g></g>`;
  return {hide: ['left-arm', 'acc-clipboard', 'left-hand', ...(phone ? ['right-arm', 'right-hand'] : [])], hold: arm + item + hand + (phone ? carlPhoneArm() : '')};
};
/** Дана в форме официантки: фартук и бейдж */
const APRON = svgStr(
  <g stroke="#262421" strokeWidth="2.2" strokeLinejoin="round">
    <path d="M146 262 Q180 268 214 262 L220 404 Q180 412 140 404 Z" fill="#fbfaf5" />
    <rect x="160" y="300" width="40" height="30" rx="3" fill="#f1ece0" strokeWidth="1.6" />
    <rect x="190" y="200" width="30" height="14" rx="2" fill="#fff" strokeWidth="1.4" />
    <text x="205" y="210.5" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="8" fill="#c23b3b" stroke="none">DANA</text>
  </g>,
);
const LILY_HANDS = {la: -25, ra: 25, front: true as const};
const LILY_BUNNY = hBunny(180, 420, 0.26);

const O = '#262421';
const TableFront: React.FC<{y?: number}> = ({y = 1480}) => (
  <S><rect x="-40" y={y} width="1160" height="70" fill="#a7825a" stroke={O} strokeWidth="9" /><rect x="-40" y={y + 70} width="1160" height={1920 - y} fill="#6e5440" /></S>
);
/** подкадр внутри шота со своим отсчётом кадров */
const Seg: React.FC<{a: number; b: number; children: React.ReactNode}> = ({a, b, children}) => (
  <Sequence from={a} durationInFrames={Math.max(1, b - a)} layout="none">{children}</Sequence>
);
const Badge: React.FC<{text: React.ReactNode; from?: number}> = ({text, from = 0}) => {
  const f = useCurrentFrame(); const k = tween(f, from, from + 8, 0, 1);
  return (
    <div style={{position: 'absolute', left: 40, top: 60, transform: `scale(${k})`, transformOrigin: 'left top', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#111', background: YELLOW, border: '7px solid #000', borderRadius: 18, padding: '6px 24px', boxShadow: '0 8px 0 rgba(0,0,0,.4)'}}>{text}</div>
  );
};
/** Слой, обрезанный CSS clip-path */
const Clip: React.FC<{c: string; style?: React.CSSProperties; children: React.ReactNode}> = ({c, style, children}) => (
  <AbsoluteFill style={{clipPath: c, ...style}}>{children}</AbsoluteFill>
);
/** Бумажный пакет (экран) */
const PaperBag: React.FC<{x: number; y: number; n: number}> = ({x, y, n}) => (
  <g transform={`translate(${x},${y})`}>
    {['#c23b3b', '#ffd23f', '#3f8f4a', '#e86d12'].slice(0, n).map((c, i) => <rect key={i} x={-80 + i * 40} y={-250 + (i % 2) * 24} width="50" height="110" rx="6" fill={c} stroke={O} strokeWidth="5" transform={`rotate(${(i - 1.5) * 8})`} />)}
    <path d="M-110 -190 L110 -190 L124 0 L-124 0 Z" fill="#c9a26b" stroke={O} strokeWidth="8" />
    <path d="M-110 -190 l15 22 l15 -22 l15 22 l15 -22 l15 22 l15 -22 l15 22 l15 -22 l15 22 l15 -22 l15 22 l15 -22 l15 22 l15 -22" fill="none" stroke={O} strokeWidth="4" />
  </g>
);
const BinFront: React.FC = () => (
  <g>
    <path d="M10 1290 L400 1290 L380 1760 L30 1760 Z" fill="#3f6fa8" stroke={O} strokeWidth="9" />
    <rect x="70" y="1480" width="270" height="110" rx="8" fill="#ffd23f" stroke={O} strokeWidth="6" />
    <text x="205" y="1527" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="36" fill="#111">DAMAGED —</text>
    <text x="205" y="1572" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="36" fill="#111">DISPOSE</text>
  </g>
);
const BinItems: React.FC<{left: number}> = ({left}) => (
  <g>{[[80, '#c23b3b'], [150, '#3f8f4a'], [230, '#e7a72a'], [310, '#c23b3b'], [120, '#ffd23f'], [270, '#3f8f4a']].slice(0, left).map(([x, c], i) => (
    <g key={i} transform={`translate(${x},${1290 - (i > 3 ? 40 : 0)}) rotate(${(rand(i) - 0.5) * 30})`}>
      <rect x="-32" y="-44" width="64" height="80" rx="8" fill={c as string} stroke={O} strokeWidth="5" /><rect x="-32" y="-20" width="64" height="30" fill="#fbfaf5" stroke={O} strokeWidth="2" />
    </g>
  ))}</g>
);
/** запись с камеры наблюдения: мини-сцена склада внутри монитора */
const CCTVLive: React.FC<{x: number; y: number; w: number; h: number}> = ({x, y, w, h}) => {
  const f = useCurrentFrame(); const sc = w / 1080; const part = Math.floor(f / 45) % 2;
  const p = {x: 300, y: 1900, h: 1250};
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', background: '#111'}}>
      <div style={{position: 'absolute', left: 0, top: -560 * sc, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0', filter: 'grayscale(1) sepia(.35) hue-rotate(55deg) contrast(1.25) brightness(1.05)'}}>
        {part === 0 ? (<>
          <BG><OfficeFromFloor /></BG>
          <RayV {...p} ra={[-150 + Math.sin(f / 5) * 3, 1]} hold={hPhone(...handPt('ray', 'r', -150), 200)} front="r" emotion="neutral" eyes="half" seed={81} />
          <S><Pallet x={-20} y={1960} s={1.3} rows={2} /></S>
        </>) : (<>
          <BG><Warehouse /></BG>
          <S><BoxWall x={330} y={1360} count={Math.min(48, (f % 45) * 1.2 + 20)} s={1.12} /></S>
          <RayV x={200} y={2000} h={1500} ra={[-100 + Math.sin(f / 3) * 6, 1]} emotion="angry" eyes="half" seed={82} />
        </>)}
      </div>
      <svg width={w} height={h} style={{position: 'absolute', left: 0, top: 0}}>
        <g opacity=".22">{Array.from({length: 40}).map((_, i) => <rect key={i} x="0" y={i * 8 + (f % 8)} width={w} height="2" fill="#fff" />)}</g>
        <circle cx="22" cy="22" r="8" fill="#ff3b30" opacity={Math.floor(f / 8) % 2 ? 1 : 0.2} />
        <text x="38" y="30" fontFamily="Rubik" fontWeight="800" fontSize="20" fill="#fff">◀◀ REPLAY · CAM {part ? 4 : 9}</text>
        <text x={w - 10} y={h - 12} textAnchor="end" fontFamily="Rubik" fontSize="17" fill="#fff">12/16 0{part ? 1 : 3}:{12 + (Math.floor(f / 30) % 40)}</text>
      </svg>
    </div>
  );
};
/** Шкафчик Рэя в раздевалке (дверь открывается вокруг левой петли) */
const LockerX = 444;
const LockerInner: React.FC<{bottle: number; note: boolean}> = ({bottle, note}) => (
  <S>
    <rect x={LockerX} y="300" width="200" height="1100" fill="#1f252c" stroke={O} strokeWidth="8" />
    <rect x={LockerX + 10} y="760" width="180" height="12" fill="#555" />
    {bottle > 0 ? <g transform={`translate(${LockerX + 100},760) scale(.42)`} opacity={bottle}>
      <path d="M-120 0 V-420 Q-120 -520 -40 -560 V-720 H40 V-560 Q120 -520 120 -420 V0 Z" fill="#a8641c" stroke={O} strokeWidth="14" />
      <rect x="-110" y="-360" width="220" height="220" rx="10" fill="#f3e6c4" stroke={O} strokeWidth="9" />
      <text x="0" y="-235" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="46" fill="#3a1d08">WHISKEY</text>
      <path d="M0 -560 q-90 -70 -90 -10 q0 50 90 10 q90 40 90 -10 q0 -60 -90 10z" fill="#e23b3b" stroke={O} strokeWidth="9" />
    </g> : null}
    {note ? <g transform={`translate(${LockerX + 140},900) rotate(8)`}><rect x="-40" y="-30" width="80" height="60" fill="#fff59d" stroke={O} strokeWidth="4" /><text x="0" y="6" textAnchor="middle" fontFamily="PatrickHand" fontSize="18" fill="#333">On me.</text></g> : null}
  </S>
);
const LockerDoor: React.FC<{open: number}> = ({open}) => (
  <S>
    <g transform={`translate(${LockerX},0) scale(${Math.cos(open * 1.4)},1) translate(${-LockerX},0)`}>
      <rect x={LockerX} y="300" width="200" height="1100" fill="#6d7f93" stroke={O} strokeWidth="8" />
      {[0, 1, 2].map((k) => <rect key={k} x={LockerX + 50} y={360 + k * 22} width="100" height="10" rx="5" fill="#4d5c6d" />)}
      <rect x={LockerX + 160} y="820" width="16" height="80" rx="6" fill="#c9ced6" stroke={O} strokeWidth="4" />
      <rect x={LockerX + 30} y="480" width="140" height="40" fill="#fbfaf5" stroke={O} strokeWidth="4" />
      <text x={LockerX + 100} y="508" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="18" fill="#333">R. KOWALSKI</text>
    </g>
  </S>
);

/* ===================================== ШОТЫ ===================================== */
type SP = {d: number};
const SHOT: Record<number, React.FC<SP>> = {
  /* --- пересказ --- */
  1: ({d}) => {
    const [l] = shotLines(1);
    const w = (k: number) => Math.round(l.from + (l.words[k] ?? 0) * FPS);
    const c1 = w(5), c2 = w(9), c3 = w(17);
    return (<>
      <Seg a={0} b={c1}>
        <Camera dur={c1} zoom={[1.0, 1.06]}>
          <BG><RoadFront t={40} /></BG>
          <AbsoluteFill style={{transform: 'scale(1.1)', transformOrigin: '50% 92%'}}>
            <R name="grant" {...at('grant', 400, 1090, 1640)} emotion="raised" face="smile" seed={2} tilt={-3} />
            <ConvertibleFront cx={540} y={1770} />
          </AbsoluteFill>
        </Camera>
      </Seg>
      <Seg a={c1} b={c2}>
        <CrashMini d={c2 - c1} />
      </Seg>
      <Seg a={c2} b={c3}>
        <Camera dur={c3 - c2} zoom={[1, 1.08]}>
          <BG blur={6}><Bathroom /></BG>
          <MirrorFrame><BG blur={8}><Bathroom /></BG><R name="ray" {...at('ray', 540, 760, 2900)} emotion="worried" eyes="wide" face="shock" seed={19} /></MirrorFrame>
        </Camera>
      </Seg>
      <Seg a={c3} b={d}>
        <Camera dur={d - c3} zoom={[1.02, 1.08]}>
          <BG blur={4}><Kitchen /></BG>
          <R name="dana" {...at('dana', 360, 760, 2500)} emotion="sad" tilt={6} seed={42} />
          <R name="lily" {...at('lily', 770, 1180, 2200)} emotion="worried" seed={43} />
        </Camera>
      </Seg>
      <Words ls={[l]} bubble={{y: 170}} />
      <Fade from={d - 6} to={d} a={0} b={1} />
    </>);
  },
  2: ({d}) => (
    <TitleCard d={d} ep={2}>
      <MissedPlaque />
    </TitleCard>
  ),
  /* --- дом, вечер: шкаф и жилет --- */
  3: ({d}) => {
    const cut = 51;
    return (<>
      <Seg a={0} b={cut}><Closet d={cut} /></Seg>
      <Seg a={cut} b={d}>
        <Camera dur={d - cut} zoom={[1.05, 1.15]} origin="56% 38%"><VestHook /><Night a={0.18} /></Camera>
        <Badge text={<>$6,000 · <span style={{color: '#c23b3b'}}>6 DAYS LEFT</span></>} from={4} />
      </Seg>
      <Words ls={shotLines(3)} bubble={{y: 1430}} />
    </>);
  },
  /* Дана в форме официантки надевает куртку и говорит */
  4: ({d}) => {
    const [l] = shotLines(4); const f = useCurrentFrame();
    const t1 = Math.round(d * 0.3), t2 = Math.round(d * 0.46), t3 = Math.round(d * 0.75);
    const coat = f >= Math.round((t1 + t2) / 2);
    const dp = {x: 760, y: 2010, h: 1700}; const rpz = {x: 250, y: 2010, h: 1700};
    // руки: держит куртку → закидывает на плечи → застёгивает молнию
    const up = interpolate(f, [t1, (t1 + t2) / 2, t2], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const zip = lin(f, t2, t3, 0, 1);
    const la = coat ? 6 : 12 + up * 120; const ra: [number, number] = coat ? [lin(f, t2, t2 + 6, 0, 26), lin(f, t2, t3, 1, 0.55)] : [-up * 120, 1];
    const hold = coat ? (zip < 1 ? svgStr(<path d={`M180 ${404 - zip * 210} V404`} stroke="#c9ced6" strokeWidth="3" />) : '') : APRON + (up < 0.2 ? hCoat(...handPt('dana', 'l', la)) : '');
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={3}><Hallway /></BG><S><FrontDoor open={0} x={600} /></S><Night a={0.22} />
      <R name="ray" {...rpz} hold={hVest(...handPt('ray', 'r', 4))} ra={4} front="r" emotion="sad" eyes="half" tilt={4} seed={44} />
      <R name={coat ? 'dana_coat' : 'dana_work'} {...dp} talk={talk(l)} emotion="angry" eyes="half" tilt={-4} seed={4} la={la} ra={ra} hold={hold} front={coat ? 'r' : false} />
      {up > 0.1 && !coat ? <S><g opacity={1 - Math.abs(up - 0.5)}><path d={`M${rp(dp, 120, 120).x} ${rp(dp, 120, 120).y} Q${dp.x} ${rp(dp, 180, 20).y} ${rp(dp, 240, 120).x} ${rp(dp, 240, 120).y} L${rp(dp, 250, 400).x} ${rp(dp, 250, 400).y} L${rp(dp, 110, 400).x} ${rp(dp, 110, 400).y} Z`} fill="#8a3a37" stroke={O} strokeWidth="8" /></g></S> : null}
    </Camera><Words ls={[l]} /></>);
  },
  /* Дана идёт к двери, выходит, хлопает дверью */
  5: ({d}) => {
    const f = useCurrentFrame();
    const w = walkAt(f, 0, 30, 260, 780, 1400);
    const door = f < 46 ? lin(f, 14, 26, 0, 1) : lin(f, 46, 52, 1, 0);
    const go = lin(f, 30, 46, 0, 1);
    const p = {x: w.x, y: 1730 - go * 250, h: 1400 * (1 - go * 0.25)};
    const dana = <R name="dana_coat" {...p} walk={f < 46 ? (w.walk ?? (f >= 30 ? (f - 30) / 14 + 1.24 : undefined)) : undefined} emotion="angry" eyes="half" seed={5} ra={f > 12 && f < 30 ? [-lin(f, 12, 22, 0, 40), 1] : undefined} />;
    return (<>
      <Camera dur={d} zoom={[1.02, 1.0]} shake={f > 52 && f < 62 ? 26 : 0}>
        <BG><Hallway /></BG>
        <S><FrontDoor open={0} x={600} outside={<OutsideNight />} /></S>
        {f < 30 ? dana : f < 46 ? <Clip c="inset(500px 120px 440px 600px)"><AbsoluteFill style={{filter: `brightness(${1 - go * 0.5})`}}>{dana}</AbsoluteFill></Clip> : null}
        <S><FrontDoorLeaf open={door} /></S>
        <Night a={0.25} />
      </Camera>
      <SfxWord text="SLAM!" at={52} x={540} y={600} size={170} color="#ff5a3c" />
    </>);
  },
  6: ({d}) => {
    const [l] = shotLines(6); const f = useCurrentFrame(); const peek = tween(f, 0, 14, 260, 0);
    const p = at('lily', 700 + peek, 900, 2500);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Hallway /></BG><Night a={0.22} />
      <R name="lily_pj" {...p} talk={talk(l)} emotion="worried" tilt={-8} seed={6} {...LILY_HANDS} hold={LILY_BUNNY} />
      <S><rect x="0" y="0" width="470" height="1920" fill="#8f7d62" stroke={O} strokeWidth="10" /><rect x="0" y="0" width="440" height="1920" fill="#a08c6e" /></S>
    </Camera><Words ls={[l]} /></>);
  },
  /* Рэй и Лили лицом друг к другу; Рэй накидывает жилет */
  7: ({d}) => {
    const [l] = shotLines(7); const f = useCurrentFrame(); const p = {x: 330, y: 2000, h: 1750};
    const v = tween(f, 0, 14, -200, 0);
    const vestArm = f < 14 ? interpolate(f, [0, 7, 14], [0, 60, 0]) : 0;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={5}><Hallway /></BG><Night a={0.22} />
      <R name="ray" {...p} talk={talk(l)} emotion="neutral" seed={7} tilt={4} la={vestArm} ra={-vestArm} hold={f >= 14 ? VEST : ''} />
      {f < 14 ? <AbsoluteFill style={{transform: `translateY(${v}px)`}}><svg viewBox="0 0 360 520" width={(p.h * 360) / 520} height={p.h} style={{position: 'absolute', left: p.x - (p.h * 360) / 1040, top: p.y - (p.h * 490) / 520, overflow: 'visible'}}><VestOn /></svg></AbsoluteFill> : null}
      <R name="lily_pj" x={810} y={2000} h={1750} emotion="worried" tilt={-6} seed={70} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} /></>);
  },
  8: ({d}) => {
    const [l] = shotLines(8);
    return (<><Camera dur={d} zoom={[1.02, 1.12]}>
      <BG blur={10}><Hallway /></BG><Night a={0.22} />
      <R name="lily_pj" {...at('lily', 540, 860, 3600)} talk={talk(l)} emotion="worried" tilt={5} seed={8} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} /></>);
  },
  9: ({d}) => {
    const [l] = shotLines(9);
    return (<><Camera dur={d} zoom={[1.0, 1.14]}>
      <BG blur={10}><Hallway /></BG><Night a={0.22} />
      <RayV {...at('ray', 540, 860, 3600)} talk={talk(l)} emotion="sad" eyes="half" tilt={-4} seed={9} />
    </Camera><Words ls={[l]} /></>);
  },
  10: ({d}) => {
    const ls = shotLines(10); const f = useCurrentFrame(); const w = walkAt(f, 6, d - 10, 760, 1400, 1250, 0.34);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={3}><Hallway /></BG><Night a={0.22} />
      <R name="lily_pj" x={w.x} y={1800} h={1250} walk={w.walk} emotion="sad" seed={10} {...LILY_HANDS} hold={LILY_BUNNY} />
      <RayV x={300} y={2000} h={1750} emotion="sad" eyes="half" tilt={6} seed={11} />
    </Camera><Words ls={ls} bubble={{y: 160}} /></>);
  },
  /* --- Митч: пикап едет по дороге и тормозит у дома --- */
  11: ({d}) => {
    const f = useCurrentFrame(); const stop = Math.round(d * 0.62);
    const x = easeOut(f, 0, stop, 1750, 700); const wheel = -((1750 - x) / (78 * 0.62)) * 57.3;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG><RoadSide /></BG>
      <RayV x={425} y={1190} h={420} emotion="neutral" seed={60} />
      <S><PickupSide x={x} y={1560} s={0.62} wheel={wheel} glass={1} /></S>
      <Night a={0.5} /><Snow />
    </Camera><SfxWord text="HONK HONK!" at={stop + 4} x={700} y={620} size={110} /></>);
  },
  /* окно опускается, Митч кричит из кабины */
  12: ({d}) => {
    const [l] = shotLines(12); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={8}><RoadSide /></BG><Night a={0.4} />
      <Clip c={pickupWin(540, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 600, 800, 1050)} talk={talk(l)} emotion="raised" face="smile" seed={12} tilt={-6} la={-12} />
      </Clip>
      <S><PickupSide x={540} y={1896} s={2.4} glass={lin(f, 0, 12, 1, 0)} lights={false} /></S>
      <Snow n={40} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* «Pre-game?» — рука с банкой высовывается из окна */
  13: ({d}) => {
    const [l] = shotLines(13); const f = useCurrentFrame(); const k = easeOut(f, 0, 14, 0, 1);
    const hx = 360 - k * 260, hy = 1000 - k * 40;
    return (<><Camera dur={d} zoom={[1, 1.08]} origin="35% 50%">
      <BG blur={8}><RoadSide /></BG><Night a={0.4} />
      <Clip c={pickupWin(540, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 600, 800, 1050)} talk={talk(l)} emotion="raised" face="smile" eyes={f > 10 && f < 22 ? 'half' : 'open'} seed={13} tilt={6} hide={['acc-can']} />
      </Clip>
      <S><PickupSide x={540} y={1896} s={2.4} glass={0} lights={false} /><MitchArm x0={520} y0={960} x1={hx} y1={hy} can /></S>
    </Camera><Words ls={[l]} subsY={1520} /></>);
  },
  /* «I'm good.» — Рэй ладонью отодвигает банку обратно */
  14: ({d}) => {
    const [l] = shotLines(14); const f = useCurrentFrame();
    const p = {x: 300, y: 1960, h: 1450};
    const can0 = {x: 600, y: 1235};
    const reachA = reach('ray', 'r', p, can0.x - 22, can0.y + 10);
    const raise = easeOut(f, 0, 8, 0, 1); const push = lin(f, 9, 21, 0, 1); const down = lin(f, 24, 32, 0, 1);
    const pushA: [number, number] = reach('ray', 'r', p, can0.x + 70, can0.y + 6);
    const ra: [number, number] = down > 0 ? mix(pushA, [0, 1], down) : mix(mix([0, 1], reachA, raise), pushA, push);
    const hp = rp(p, ...handPt('ray', 'r', ra[0], ra[1]));
    const canX = push > 0 ? hp.x + 22 : can0.x; const canY = push > 0 ? hp.y - 10 : can0.y;
    const retract = lin(f, 21, 29, 0, 1);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={4}><RoadSide /></BG>
      <Clip c={pickupWin(760, 1800, 1.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...at('mitch', 820, 1150, 440)} emotion="raised" face="smile" seed={14} hide={['acc-can']} />
      </Clip>
      <S><PickupSide x={760} y={1800} s={1.4} glass={0} lights={false} />
        {retract < 1 ? <MitchArm x0={700} y0={1210} x1={canX + (700 - canX) * retract} y1={canY + (1210 - canY) * retract} can s={0.6} /> : null}
      </S>
      <RayV {...p} talk={talk(l)} emotion="neutral" eyes="half" seed={15} tilt={4} ra={ra} />
      <Night a={0.35} />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  15: ({d}) => {
    const [l] = shotLines(15); const f = useCurrentFrame();
    const p = at('mitch', 600, 800, 1050); const hp = rp(p, ...handPt('mitch', 'r', 28));
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <BG blur={8}><RoadSide /></BG><Night a={0.4} />
      <Clip c={pickupWin(540, 1896, 2.4)}><AbsoluteFill style={{background: '#1a1f2a'}} />
        <R name="mitch" {...p} talk={talk(l)} emotion="raised" eyes="wide" face="shock" idle={0.3} seed={15} hide={['acc-can']} ra={28} hold={hCan(...handPt('mitch', 'r', 28), 70 + Math.sin(f / 6) * 4)} front="r" />
        <S><Drops x={hp.x + 20} y={hp.y} n={4} c="#e8c25a" /></S>
      </Clip>
      <S><PickupSide x={540} y={1896} s={2.4} glass={0} lights={false} /></S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  16: ({d}) => (<><Camera dur={d} zoom={[1.02, 1.1]}>
    <BG blur={10}><RoadSide /></BG><Night a={0.4} />
    <RayV {...at('ray', 540, 860, 3500)} emotion="neutral" face="smile" seed={16} tilt={3} />
  </Camera><Words ls={shotLines(16)} bubble={{y: 180}} /></>),
  /* миссис Паттерсон в окне — по пояс, окно в масштабе дома */
  17: ({d}) => {
    const [l] = shotLines(17); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG><NeighborWall /></BG>
      <Clip c={`inset(${WIN.y}px ${1080 - WIN.x - WIN.w}px ${1920 - WIN.y - WIN.h}px ${WIN.x}px)`}>
        <AbsoluteFill style={{background: '#ffe0a0'}} />
        <S><rect x={WIN.x} y={WIN.y + 380} width={WIN.w} height="300" fill="#d9b98a" /><rect x={WIN.x + 380} y={WIN.y + 100} width="140" height="180" fill="#c9a36b" stroke={O} strokeWidth="5" /></S>
        <R name="patterson" {...at('patterson', 540, 790, 900)} talk={talk(l)} emotion="angry" seed={17} tilt={-4 + Math.sin(f / 20) * 2} />
      </Clip>
      <S><NeighborWindowFrame /></S>
      <Night a={0.45} /><Snow />
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* --- склад: приезд, Карл идёт навстречу --- */
  18: ({d}) => {
    const f = useCurrentFrame(); const cut = 39;
    return (<>
      <Seg a={0} b={cut}><Arrive d={cut} /></Seg>
      <Seg a={cut} b={d}><WalkIn d={d - cut} /></Seg>
    </>);
  },
  19: ({d}) => {
    const [l] = shotLines(19); const f = useCurrentFrame(); const look = l && f > l.from + (l.to - l.from) * 0.35;
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={6}><Warehouse /></BG>
      <RayV x={230} y={2000} h={1700} emotion="neutral" eyes="half" tilt={3} seed={64} />
      <R name="carl" x={850} y={2000} h={1700} talk={talk(l)} emotion={look ? 'raised' : 'neutral'} eyes="half" seed={19} tilt={look ? -5 : -2} />
    </Camera><Words ls={[l]} /></>);
  },
  /* Карл отдаёт СВОЙ планшет Рэю */
  20: ({d}) => {
    const [l] = shotLines(20); const f = useCurrentFrame();
    const rayP = {x: 230, y: 2000, h: 1700}; const carlP = {x: 850, y: 2000, h: 1700};
    const t0 = Math.round(d * 0.55), t1 = t0 + 12, t2 = t1 + 6, t3 = t2 + 12;
    const meet = {x: 545, y: 1420};
    const cA = reach('carl', 'l', carlP, meet.x + 14, meet.y);
    const rA = reach('ray', 'r', rayP, meet.x - 14, meet.y);
    const cK = f < t2 ? easeOut(f, t0, t1, 0, 1) : lin(f, t2, t3, 1, 0);
    const rK = f < t2 ? easeOut(f, t0 + 4, t1, 0, 1) : lin(f, t2, t3 + 6, 1, 0.15);
    const carlArm = mix([0, 1], cA, cK); const rayArm = mix([0, 1], rA, rK);
    const handed = f >= t2;
    const carl = f < t0 ? {} : carlFree(carlArm, handed ? '' : hClipboard(...handPt('carl', 'l', carlArm[0], carlArm[1]), 0));
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={6}><Warehouse /></BG>
      <RayV {...rayP} emotion="neutral" eyes="half" tilt={3} seed={65} ra={rayArm} hold={handed ? hClipboard(...handPt('ray', 'r', rayArm[0], rayArm[1]), 0) : ''} front={handed ? 'r' : undefined} />
      <R name="carl" {...carlP} talk={talk(l)} emotion="angry" eyes="half" seed={20} tilt={-3} {...carl} />
    </Camera><Words ls={[l]} /></>);
  },
  /* носит коробки: медленно, руками, ногами */
  21: ({d}) => {
    const f = useCurrentFrame(); const ls = shotLines(21); const h = 1250;
    const a1 = Math.round(d * 0.42), a2 = a1 + 14, a3 = Math.round(d * 0.88);
    const go = walkAt(f, 0, a1, 200, 700, h, 0.3); const back = walkAt(f, a2, a3, 700, 220, h, 0.36);
    const x = f < a2 ? go.x : back.x; const walk = f < a1 ? go.walk : f >= a2 ? back.walk : undefined;
    const carrying = f < a1 + 8;
    const p = {x, y: 1760, h};
    const boxLift = lin(f, a1, a1 + 8, 0, 1);
    const la = carrying ? -6 + boxLift * 20 : undefined; const ra = carrying ? 6 - boxLift * 20 : undefined;
    return (<><Camera dur={d} zoom={[1, 1.04]} shake={2}>
      <BG blur={3}><Warehouse /></BG>
      <R name="mitch" x={960} y={1600} h={950} emotion="neutral" face="smile" seed={21} la={-6} ra={6} hold={hBox(180, 300, 120)} front />
      <S><Pallet x={800} y={1720} s={0.8} rows={f > a1 + 8 ? 3 : 2} /></S>
      <RayV {...p} walk={walk} stride={carrying ? 0.75 : 1} emotion="worried" eyes="half" face="grit" tilt={carrying ? 3 : -3} seed={22}
        la={la} ra={ra} hold={carrying && boxLift < 1 ? hBox(180, 300 - boxLift * 40, 124) : ''} front={carrying} />
      <S><Drops x={x - 40} y={rp(p, 180, 70).y} n={3} c="#bfe8ff" speed={1.4} /></S>
    </Camera><Words ls={ls} bubble={{y: 170}} /></>);
  },
  /* пересчёт: 48 коробок */
  22: ({d}) => {
    const f = useCurrentFrame(); const n = Math.round(lin(f, 6, d - 14, 0, 48));
    return (<><Camera dur={d} zoom={[1.0, 1.08]} origin="60% 55%">
      <BG blur={5}><Warehouse /></BG>
      <S><BoxWall x={330} y={1360} count={n} s={1.12} /></S>
      <RayV x={200} y={2000} h={1500} ra={[-100 + Math.sin(f / 2.5) * 5 + (n / 48) * 25, 1]} emotion="angry" eyes="half" seed={23} tilt={4} />
    </Camera>
      <div style={{position: 'absolute', right: 60, top: 260, fontFamily: FONT, fontWeight: 800, fontSize: 120, color: YELLOW, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill'}}>{n}</div>
    </>);
  },
  23: ({d}) => (<><Camera dur={d} zoom={[1, 1.08]}><Manifest /></Camera>
    <BigText lines={[['COUNTED 48', '#fff'], ['LISTED 40', '#fff'], ['48 − 40 = 8', YELLOW]]} at={Math.round(d * 0.25)} y={1320} size={96} /></>),
  /* Карл грузит 8 коробок в белый фургон, фургон уезжает вбок */
  24: ({d}) => {
    const f = useCurrentFrame(); const load = 54; const close = 62;
    const trip = 13; const k = Math.min(load, f); const leg = Math.floor(k / trip); const t = (k % trip) / trip;
    const toVan = leg % 2 === 0; const cx = f < load ? (toVan ? 220 + t * 200 : 420 - t * 200) : 420;
    const n = Math.min(8, Math.floor((k / load) * 8.5));
    const drive = f > close ? easeOut(f, close, d, 0, 1) ** 1.6 : 0;
    const vanX = 600 + (f > close ? interpolate(f, [close, d], [0, 1300], {easing: Easing.in(Easing.quad)}) : 0);
    return (<><Camera dur={d} zoom={[1.0, 1.04]}>
      <BG><Warehouse dock9={false} /></BG>
      <S><Pallet x={20} y={1450} s={0.55} rows={Math.max(0, 3 - Math.floor(n / 3))} />
        <VanSide x={vanX} y={1450} s={0.8} open={f < load ? 1 : lin(f, load, close, 1, 0)} wheel={(vanX - 600) * 0.8} lights={f > close - 4} /></S>
      {f < load ? <R name="carl" x={cx} y={1460} h={500} walk={k / 9} flip={!toVan} emotion="neutral" eyes="half" seed={24} {...carlFree(toVan ? -6 : 0, '')} la={toVan ? -6 : undefined} ra={toVan ? 6 : undefined} hold={toVan ? carlFree(-6).hold + hBox(180, 300, 118) : carlFree(0).hold} front={toVan} /> : null}
      <RayV x={150} y={2300} h={1700} emotion="angry" eyes="half" seed={66} tilt={8} />
    </Camera>
      {f < load ? <div style={{position: 'absolute', left: 40, top: 80, fontFamily: FONT, fontWeight: 800, fontSize: 64, color: '#fff', WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'}}>⏩ ×4</div> : null}
      <div style={{position: 'absolute', right: 60, top: 70, fontFamily: FONT, fontWeight: 800, fontSize: 110, color: YELLOW, WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', opacity: f < close + 10 ? 1 : lin(f, close + 10, close + 20, 1, 0)}}>{n} / 8</div>
    </>);
  },
  /* воспоминание: Рэй → Грант на совещании */
  25: ({d}) => {
    const [l] = shotLines(25); const f = useCurrentFrame(); const cut = 24;
    return (<>
      <Seg a={0} b={cut}>
        <Camera dur={cut} zoom={[1.0, 1.25]} origin="50% 30%">
          <AbsoluteFill style={{filter: `sepia(${lin(f, 6, cut, 0, 0.85)}) blur(${lin(f, 10, cut, 0, 10)}px)`}}>
            <BG blur={8}><Warehouse /></BG>
            <RayV {...at('ray', 540, 800, 3400)} emotion="worried" eyes={f > 8 ? 'half' : 'open'} seed={67} />
          </AbsoluteFill>
        </Camera>
        <Flash at={cut - 6} len={8} />
      </Seg>
      <Seg a={cut} b={d}>
        <AbsoluteFill style={{filter: 'sepia(0.85) contrast(1.05) brightness(0.95)'}}><Camera dur={d - cut} zoom={[1, 1.06]}>
          <BG><GrantOffice /></BG>
          <R name="grant" {...at('grant', 560, 760, 2300)} talk={l ? {from: l.from - cut, visemes: l.visemes} : null} emotion="raised" face={l && f > l.to ? 'smile' : 'rest'} seed={25} ra={[-60 + Math.sin(f / 8) * 6, 1]} />
          <BG><BoardRoom /></BG>
          <Sepia />
        </Camera></AbsoluteFill>
        <div style={{position: 'absolute', left: 40, top: 60, fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff3d6', background: 'rgba(60,40,20,.75)', border: '5px solid #000', borderRadius: 14, padding: '4px 20px'}}>GRANT · 1 YEAR AGO</div>
        <Fade from={d - cut - 6} to={d - cut} a={0} b={0.8} />
      </Seg>
      <Words ls={[l]} />
    </>);
  },
  26: ({d}) => (<><Camera dur={d} zoom={[1, 1.1]}>
    <BG blur={9}><Warehouse /></BG>
    <RayV {...at('ray', 540, 1000, 2900)} emotion="angry" eyes="half" seed={26} />
  </Camera>
    <BigText lines={[['8 × $400', '#fff'], ['= $3,200', YELLOW]]} at={8} y={330} size={130} />
    <Words ls={shotLines(26)} bubble={{y: 1500}} /></>),
  /* Карл в своей каморке пишет в журнал */
  27: ({d}) => {
    const f = useCurrentFrame(); const cut = Math.round(d * 0.45);
    return (<>
      <Seg a={0} b={cut}><CarlWrites d={cut} /></Seg>
      <Seg a={cut} b={d}><Camera dur={d - cut} zoom={[1, 1.06]}><LogW d={d - cut} /></Camera></Seg>
      <Words ls={shotLines(27)} bubble={{y: 150}} />
    </>);
  },
  /* Рэй из-за паллеты фотографирует журнал через окно каморки */
  28: ({d}) => {
    const f = useCurrentFrame(); const cut = 36;
    const fl = interpolate(f - cut, [12, 14, 22], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
    const raise = easeOut(f, 4, 22, 0, 1); const ra: [number, number] = [-raise * 148, 1];
    return (<>
      <Seg a={0} b={cut}>
        <Camera dur={cut} zoom={[1, 1.06]} origin="40% 60%">
          <BG><OfficeFromFloor /></BG>
          <Clip c={OFFWIN}><BG><CarlOffice /></BG><OfficeDesk y={860} /></Clip>
          <OfficeGlass />
          <RayV x={330} y={2040} h={1300} emotion="angry" eyes="half" tilt={-6} seed={68} ra={ra} hold={hPhone(...handPt('ray', 'r', ra[0]), 200, 1.7)} front="r" />
          <S><Pallet x={-30} y={1990} s={1.35} rows={2} /></S>
        </Camera>
      </Seg>
      <Seg a={cut} b={d}><Camera dur={d - cut} zoom={[1, 1.03]}><InsertBG c="#1c1c1c" /><PhoneCam flash={fl}><Logbook /></PhoneCam></Camera></Seg>
    </>);
  },
  29: ({d}) => {
    const [l] = shotLines(29); const rayP = {x: 260, y: 2000, h: 1700}; const mP = {x: 830, y: 2000, h: 1700};
    const sh = rp(rayP, 230, 200); const la = reach('mitch', 'l', mP, sh.x, sh.y);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={9}><Warehouse /></BG>
      <RayV {...rayP} emotion="neutral" eyes="half" seed={69} tilt={3} ra={6} hold={hPhone(...handPt('ray', 'r', 6))} front="r" />
      <R name="mitch" {...mP} talk={talk(l)} emotion="worried" eyes="wide" tilt={-6} seed={29} hide={['acc-can']} la={la} front="l" />
    </Camera><Words ls={[l]} /></>);
  },
  30: ({d}) => {
    const [l] = shotLines(30);
    return (<><Camera dur={d} zoom={[1, 1.08]}>
      <BG blur={9}><Warehouse /></BG>
      <RayV {...at('ray', 540, 860, 3300)} talk={talk(l)} emotion="neutral" eyes="half" seed={30} />
    </Camera><Words ls={[l]} /></>);
  },
  31: ({d}) => {
    const [l] = shotLines(31);
    return (<><Camera dur={d} zoom={[1, 1.06]}>
      <BG blur={9}><Warehouse /></BG>
      <R name="mitch" {...at('mitch', 540, 860, 3300)} talk={talk(l)} emotion="raised" seed={31} tilt={8} hide={['acc-can']} />
    </Camera><Words ls={[l]} /></>);
  },
  /* Рэй похлопывает Митча по плечу */
  32: ({d}) => {
    const [l] = shotLines(32); const f = useCurrentFrame(); const pat = l ? l.to - 6 : 20;
    const rayP = {x: 260, y: 2000, h: 1700}; const mP = {x: 830, y: 2000, h: 1700};
    const sh = rp(mP, 134, 196); const base = reach('ray', 'r', rayP, sh.x, sh.y);
    const up = easeOut(f, pat - 10, pat, 0, 1); const bump = f > pat && f < pat + 14 ? Math.abs(Math.sin((f - pat) / 2.2)) * 7 : 0;
    const ra: [number, number] = f > pat + 18 ? mix(base, [0, 1], lin(f, pat + 18, pat + 26, 0, 1)) : [base[0] * up - bump, 1 + (base[1] - 1) * up];
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={6}><Warehouse /></BG>
      <R name="mitch" {...mP} y={mP.y + (f > pat && f < pat + 14 ? bump * 1.5 : 0)} emotion="raised" face="shock" seed={32} hide={['acc-can']} tilt={-4} />
      <RayV {...rayP} talk={talk(l)} emotion="neutral" face="smile" seed={33} tilt={4} ra={ra} front="r" />
    </Camera><SfxWord text="PAT PAT" at={pat} x={760} y={760} size={90} color="#fff" /><Words ls={[l]} /></>);
  },
  /* --- конец смены --- */
  33: ({d}) => (<><Camera dur={d} zoom={[1, 1.06]}><DamagedBin /></Camera><BigText lines={[['6:00 AM', '#fff']]} at={2} y={260} size={120} /></>),
  34: ({d}) => {
    const [l] = shotLines(34); const f = useCurrentFrame(); const w = walkAt(f, 0, d, 1100, 180, 1700, 0.4);
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG blur={4}><Warehouse /></BG>
      <S><g transform="translate(-60,-140) scale(.6)"><BinFront /></g></S>
      <RayV x={420} y={1330} h={600} emotion="neutral" seed={71} />
      <R name="mitch" x={640} y={1330} h={600} emotion="neutral" seed={72} hide={['acc-can']} />
      <R name="carl" x={w.x} y={2040} h={1700} walk={w.walk} talk={talk(l)} emotion="raised" eyes="half" seed={34} {...carlFree(w.walk !== undefined ? Math.sin(w.walk * Math.PI * 2) * 9 : 0)} />
    </Camera><Words ls={[l]} /></>);
  },
  /* Рэй руками перекладывает продукты в пакет */
  35: ({d}) => {
    const f = useCurrentFrame(); const p = {x: 640, y: 1950, h: 1400};
    const cyc = 32; const i = Math.min(3, Math.floor(f / cyc)); const t = f - i * cyc;
    const bin = reach('ray', 'l', p, 200 + (i % 2) * 70, 1300); const bag = reach('ray', 'l', p, 420, 1420);
    const la = t < 10 ? mix([4, 1], bin, easeOut(t, 0, 10, 0, 1)) : t < 22 ? mix(bin, bag, lin(t, 12, 22, 0, 1)) : mix(bag, [4, 1], lin(t, 24, 32, 0, 1));
    const holding = f < 4 * cyc && t >= 10 && t < 23;
    const inBag = Math.min(4, i + (t >= 23 ? 1 : 0));
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={6}><Warehouse /></BG>
      <S><BinItems left={6 - inBag - (holding ? 1 : 0)} /><BinFront /></S>
      <RayV {...p} emotion="neutral" face="smile" seed={35} tilt={8} la={la} hold={holding ? hItem(...handPt('ray', 'l', la[0], la[1]), i, 0) : ''} front={holding ? 'l' : undefined} />
      <S><PaperBag x={430} y={1700} n={inBag} /></S>
    </Camera><Words ls={shotLines(35)} bubble={{y: 170}} /></>);
  },
  /* --- утро: Дана возвращается со смены --- */
  36: ({d}) => {
    const cut = 36;
    return (<>
      <Seg a={0} b={cut}><DanaHomeOut d={cut} /></Seg>
      <Seg a={cut} b={d}><DanaHomeIn d={d - cut} /></Seg>
    </>);
  },
  /* Рэй спит за столом — вид сбоку */
  37: ({d}) => {
    const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.08, 1.0]} origin="55% 60%">
      <BG blur={2}><Kitchen table={false} /></BG><Dawn />
      <S><SleepSide breath={(Math.sin(f / 14) + 1) / 2} noHead /></S><SleepHead breath={(Math.sin(f / 14) + 1) / 2} />
    </Camera><SfxWord text="Zzz" at={10} x={760} y={860} size={110} color="#fff" /></>);
  },
  38: ({d}) => {
    const [l] = shotLines(38); const f = useCurrentFrame(); const w = walkAt(f, 0, 14, 1250, 770, 1500, 0.3);
    return (<><Camera dur={d} zoom={[1, 1.05]}>
      <BG blur={4}><Kitchen /></BG><Dawn />
      <R name="dana_coat" x={290} y={2000} h={1750} emotion="raised" eyes="wide" seed={38} tilt={4} />
      <R name="lily_pj" x={w.x} y={2000} h={1750} walk={w.walk} stride={1.3} talk={talk(l)} emotion="raised" face={l && f > l.to ? 'smile' : undefined} seed={39} tilt={-4} {...LILY_HANDS} hold={LILY_BUNNY} />
    </Camera><Words ls={[l]} /></>);
  },
  39: ({d}) => (<><Camera dur={d} zoom={[1, 1.1]}>
    <BG blur={9}><Kitchen /></BG><Dawn />
    <R name="dana_coat" {...at('dana', 540, 860, 3300)} emotion="raised" eyes="wide" tilt={-8} seed={40} />
  </Camera><Words ls={shotLines(39)} bubble={{y: 180}} /></>),
  /* Дана укрывает его пледом — своими руками, вид сбоку */
  40: ({d}) => {
    const [l] = shotLines(40); const f = useCurrentFrame(); const dp = {x: 330, y: 1700, h: 1500};
    const t1 = Math.round(d * 0.4), t2 = t1 + 10;
    const lower = easeOut(f, 4, t1, 0, 1);
    const L1 = rp(dp, ...handPt('dana', 'l', 80 - lower * 30)); const R1 = rp(dp, ...handPt('dana', 'r', -80 + lower * 30));
    const on = f >= t2;
    return (<><Camera dur={d} zoom={[1, 1.04]} origin="40% 60%">
      <BG blur={2}><Kitchen table={false} /></BG><Dawn />
      <R name="dana_coat" {...dp} talk={talk(l)} emotion="sad" face={l && f > l.to ? 'smile' : undefined} eyes="half" tilt={10} seed={41}
        la={on ? lin(f, t2, t2 + 10, 50, 0) : 80 - lower * 30} ra={on ? lin(f, t2, t2 + 10, -50, 0) : -80 + lower * 30} front={!on} />
      <S><SleepSide breath={(Math.sin(f / 14) + 1) / 2} blanket={on ? 1 : 0} noHead /></S><SleepHead breath={(Math.sin(f / 14) + 1) / 2} /><S>
        {!on ? <g opacity={lin(f, t1, t2, 1, 0)}><HeldBlanket x={(L1.x + R1.x) / 2} y={(L1.y + R1.y) / 2 + lower * 120} w={Math.abs(R1.x - L1.x)} drop={lower} /></g> : null}
      </S>
    </Camera><Words ls={[l]} subsY={1500} /></>);
  },
  /* Лили кладёт зайца рядом; Рэй улыбается во сне */
  41: ({d}) => {
    const f = useCurrentFrame(); const cut = Math.round(d * 0.55);
    return (<>
      <Seg a={0} b={cut}><LilyBunny d={cut} /></Seg>
      <Seg a={cut} b={d}><SmileClose d={d - cut} /></Seg>
    </>);
  },
  /* --- клиффхэнгер --- */
  42: ({d}) => (<><AbsoluteFill style={{background: '#000'}} /><BigText lines={[['NEXT NIGHT', '#fff']]} at={2} y={880} size={130} /></>),
  43: ({d}) => {
    const [l] = shotLines(43);
    return (<><Camera dur={d} zoom={[1, 1.06]} origin="70% 50%">
      <BG><CarlOffice /></BG>
      <CCTVLive x={580} y={780} w={400} h={290} />
      <R name="carl" {...at('carl', 300, 760, 2300)} talk={talk(l)} emotion="angry" eyes="half" seed={43} tilt={6} {...carlFree(0, '', true)} />
    </Camera><Words ls={[l]} /></>);
  },
  44: ({d}) => {
    const [l] = shotLines(44); const f = useCurrentFrame();
    return (<><Camera dur={d} zoom={[1.0, 1.1]}>
      <AbsoluteFill style={{filter: 'blur(9px)'}}><BG><CarlOffice /></BG><CCTVLive x={580} y={780} w={400} h={290} /></AbsoluteFill>
      <R name="carl" {...at('carl', 540, 860, 3300)} talk={talk(l)} emotion="angry" eyes="half" face={l && f > l.to ? 'smile' : undefined} seed={44} {...carlFree(0, '', true)} />
    </Camera><Words ls={[l]} /></>);
  },
  /* Карл подкладывает виски в шкафчик Рэя */
  48: ({d}) => {
    const f = useCurrentFrame(); const h = 1150;
    const w1 = walkAt(f, 0, 24, -200, 300, h, 0.4); const w2 = walkAt(f, 62, d, 300, -260, h, 0.4);
    const x = f < 62 ? w1.x : w2.x; const walk = f < 24 ? w1.walk : f >= 62 ? w2.walk : undefined;
    const door = f < 54 ? lin(f, 24, 32, 0, 1) : lin(f, 54, 62, 1, 0);
    const p = {x, y: 1720, h};
    const tgt = reach('carl', 'r', p, LockerX + 100, 720);
    const k = f < 40 ? easeOut(f, 30, 40, 0, 1) : lin(f, 44, 52, 1, 0);
    const ra = mix([0, 1], tgt, k);
    const inLocker = f >= 42;
    return (<><Camera dur={d} zoom={[1, 1.04]}>
      <BG><Lockers /></BG>
      <LockerInner bottle={inLocker ? 1 : 0} note={f >= 50} />
      <LockerDoor open={door} />
      <R name="carl" {...p} walk={walk} emotion="raised" face={f > 40 ? 'smile' : 'rest'} eyes="half" seed={48} tilt={4}
        {...carlFree(0, '')} ra={walk !== undefined ? undefined : ra} hold={carlFree(0).hold + (inLocker ? '' : hBottle(...handPt('carl', 'r', walk !== undefined ? 0 : ra[0], walk !== undefined ? 1 : ra[1]), 0, 1.3))} front={inLocker ? undefined : 'r'} />
      <Night a={0.3} />
    </Camera></>);
  },
  45: ({d}) => {
    const f = useCurrentFrame(); const op = tween(f, 4, 22, 0, 1);
    return (<Camera dur={d} zoom={[1, 1.06]}><LockerOpen open={op} /></Camera>);
  },
  /* искушение: тянется — отдёргивает — снова тянется */
  46: ({d}) => {
    const f = useCurrentFrame(); const cut = 40;
    return (<>
      <Seg a={0} b={cut}><TemptWide d={cut} /></Seg>
      <Seg a={cut} b={d}><TemptClose d={d - cut} /></Seg>
    </>);
  },
  47: ({d}) => {
    const p = at('ray', 540, 900, 5200);
    const eyes = [rp(p, 162, 104.5), rp(p, 198, 104.5)]; const r = (5.4 * p.h) / 520;
    return (<>
      <Camera dur={d} zoom={[1, 1.12]}>
        <S><rect width="1080" height="1920" fill="#1f252c" /></S>
        <RayV {...p} emotion="worried" eyes="wide" idle={0} seed={47} />
        <S>{eyes.map((e, i) => (
          <g key={i} transform={`translate(${e.x},${e.y}) scale(${r / 60})`} opacity=".85">
            <path d="M-12 30 V-6 Q-12 -14 -4 -18 V-34 H4 V-18 Q12 -14 12 -6 V30 Z" fill="#d98a2a" />
          </g>
        ))}</S>
      </Camera>
      <Fade from={d - 8} to={d} a={0} b={1} />
    </>);
  },
  /* Рэй ломает четвёртую стену: «лайк — и будет 3 серия» */
  49: ({d}) => {
    const [l] = shotLines(49); const f = useCurrentFrame();
    const end = l ? l.to : 30; const card = end + 6;
    const likeAt = l && l.words.length > 9 ? Math.round(l.from + l.words[9] * FPS) : Math.round((l ? l.from : 0) + (end - (l ? l.from : 0)) * 0.55);
    const pop = easeOut(f, likeAt, likeAt + 8, 0, 1); const pulse = 1 + Math.max(0, Math.sin((f - likeAt) / 4)) * 0.08 * pop;
    const point = easeOut(f, likeAt - 4, likeAt + 6, 0, 1);
    return (<>
      <Camera dur={d} zoom={[1.0, 1.08]} origin="50% 40%">
        <AbsoluteFill style={{filter: 'blur(8px) brightness(.7)'}}><BG><Lockers /></BG></AbsoluteFill>
        <LockerGlow />
        <RayV {...at('ray', 540, 760, 3000)} talk={talk(l)} emotion={f < likeAt ? 'worried' : 'raised'} face={l && f > end ? 'smile' : undefined} eyes="open" tilt={f < likeAt ? -5 : 4} seed={49}
          ra={[-point * 55, 1]} />
      </Camera>
      {pop > 0.01 ? <div style={{position: 'absolute', left: 0, right: 0, top: 1400, display: 'flex', justifyContent: 'center', transform: `scale(${pop * pulse})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, background: '#fff', border: '10px solid #000', borderRadius: 70, padding: '18px 50px', boxShadow: '0 14px 0 rgba(0,0,0,.45)', fontFamily: FONT, fontWeight: 800, fontSize: 76, color: '#111'}}>
          <span style={{fontSize: 96}}>👍</span> LIKE = <span style={{color: '#e23b3b'}}>EP. 3</span>
        </div>
      </div> : null}
      <Words ls={[l]} subsY={1460} />
      <EndCard from={card} next={3} question={<>Will he take <span style={{color: YELLOW}}>the drink?</span> 👇</>} />
    </>);
  },
};

/* --------------------------------- составные сцены --------------------------------- */
const Closet: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = walkAt(f, 0, 22, -120, 400, 1300, 0.42);
  const p = {x: w.x, y: 1720, h: 1300};
  const handle = {x: 560 + 196, y: 920};
  const reachD = reach('ray', 'r', p, handle.x, handle.y);
  const kOpen = f < 22 ? 0 : f < 28 ? easeOut(f, 22, 28, 0, 1) : f < 40 ? 1 : lin(f, 40, 46, 1, 0);
  const open = lin(f, 27, 40, 0, 1);
  return (
    <Camera dur={d} zoom={[1.0, 1.12]} origin="70% 45%">
      <BG><BedroomWall /></BG>
      <S><Wardrobe open={open} vest x={560} /></S>
      <R name="ray" {...p} walk={w.walk} emotion={f > 38 ? 'raised' : 'neutral'} eyes={f > 38 ? 'wide' : 'half'} seed={3} tilt={f > 30 ? 6 : 2} ra={mix([0, 1], reachD, kOpen)} />
      <Night a={0.2} />
    </Camera>
  );
};
/** полотно входной двери поверх Даны (когда она уходит в проём) */
const FrontDoorLeaf: React.FC<{open: number}> = ({open}) => {
  const x = 600;
  return (
    <g transform={`translate(${x + 360},0) scale(${Math.max(0.02, Math.cos(open * 1.45))},1) translate(${-x - 360},0)`}>
      <rect x={x} y="500" width="360" height="980" fill="#7a3f36" stroke={O} strokeWidth="9" />
      <rect x={x + 40} y="560" width="280" height="380" fill="#6a352d" stroke={O} strokeWidth="5" />
      <rect x={x + 40} y="1000" width="280" height="420" fill="#6a352d" stroke={O} strokeWidth="5" />
      <circle cx={x + 50} cy="1000" r="18" fill="#d1b45a" stroke={O} strokeWidth="5" />
    </g>
  );
};
/** рука Митча (фланель) из окна; can — банка в кулаке */
const MitchArm: React.FC<{x0: number; y0: number; x1: number; y1: number; can?: boolean; s?: number}> = ({x0, y0, x1, y1, can, s = 1}) => {
  const a = Math.atan2(y1 - y0, x1 - x0); const len = Math.hypot(x1 - x0, y1 - y0);
  return (
    <g transform={`translate(${x0},${y0}) rotate(${(a * 180) / Math.PI})`} stroke={O} strokeLinejoin="round">
      <rect x="0" y={-38 * s} width={len} height={76 * s} rx={30 * s} fill="#b8322f" strokeWidth={8 * s} />
      {[0.2, 0.45, 0.7].map((k) => <line key={k} x1={len * k} y1={-38 * s} x2={len * k} y2={38 * s} stroke="#7a1d1b" strokeWidth={10 * s} opacity=".6" />)}
      <g transform={`translate(${len},0) rotate(${(-a * 180) / Math.PI})`}>
        {can ? <g transform={`scale(${s})`}><rect x="-38" y="-80" width="76" height="140" rx="12" fill="#2f6db5" strokeWidth="7" /><rect x="-38" y="-30" width="76" height="44" fill="#fbfaf5" strokeWidth="4" />
          <text x="0" y="2" textAnchor="middle" fontFamily="Rubik" fontWeight="800" fontSize="28" fill="#c23b3b" stroke="none">BEER</text>
          <rect x="-30" y="-92" width="60" height="16" rx="6" fill="#c9ced6" strokeWidth="5" /></g> : null}
        <ellipse cx={-30 * s} cy={10 * s} rx={46 * s} ry={42 * s} fill="#f1c3a4" strokeWidth={7 * s} />
        <path d={`M${-10 * s} ${-14 * s} h${30 * s} M${-6 * s} ${6 * s} h${32 * s} M${-8 * s} ${26 * s} h${28 * s}`} strokeWidth={5 * s} />
      </g>
    </g>
  );
};
const Arrive: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const x = easeOut(f, 0, 26, 1600, 720);
  const w1 = walkAt(f, 22, d, 760, 600, 420, 0.4); const w2 = walkAt(f, 24, d, 860, 690, 420, 0.4);
  return (
    <Camera dur={d} zoom={[1, 1.03]}>
      <BG><WarehouseExt /></BG>
      {f >= 22 ? <><RayV x={w1.x} y={1500} h={420} walk={w1.walk} emotion="neutral" seed={73} /><R name="mitch" x={w2.x} y={1500} h={420} walk={w2.walk} emotion="neutral" seed={74} hide={['acc-can']} /></> : null}
      <S><PickupSide x={x} y={1560} s={0.5} wheel={-((1600 - x) / 39) * 57.3} glass={1} /></S>
      <Snow n={40} />
    </Camera>
  );
};
const WalkIn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const r = walkAt(f, 0, d, -150, 330, 1050, 0.42); const m = walkAt(f, 0, d, -380, 110, 1050, 0.42);
  const c = walkAt(f, Math.round(d * 0.35), d, 900, 720, 1050, 0.42);
  return (
    <Camera dur={d} zoom={[1.02, 1.06]}>
      <BG><Warehouse /></BG>
      <S><Forklift x={lin(f, 0, d, 1200, 900)} y={1400} s={0.7} flip /><Pallet x={860} y={1640} s={0.7} rows={2} /></S>
      <R name="carl" x={c.x} y={1720} h={1050} walk={c.walk} emotion="raised" eyes="half" seed={75} tilt={f < d * 0.35 ? 0 : -3} />
      <R name="mitch" x={m.x} y={1740} h={1050} walk={m.walk} emotion="neutral" seed={76} hide={['acc-can']} />
      <RayV x={r.x} y={1760} h={1050} walk={r.walk} emotion="neutral" eyes="half" seed={77} />
    </Camera>
  );
};
const CarlWrites: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const p = at('carl', 560, 650, 1050);
  const ra: [number, number] = [28 + Math.sin(f / 2.2) * 5, 0.78 + Math.sin(f / 3.1) * 0.04];
  return (
    <Camera dur={d} zoom={[1, 1.08]} origin="50% 40%">
      <BG><OfficeFromFloor /></BG>
      <Clip c={OFFWIN}>
        <BG><CarlOffice /></BG>
        <R name="carl" {...p} emotion="neutral" eyes="half" tilt={14} seed={27} {...carlFree(18)} ra={ra} hold={carlFree(18).hold + hPen(...handPt('carl', 'r', ra[0], ra[1]), 20)} front="r" />
        <OfficeDesk y={860} />
      </Clip>
      <OfficeGlass />
    </Camera>
  );
};
const LogW: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = tween(f, 4, d * 0.75, 0, 1);
  const line = w < 0.62 ? 0 : 1; const lw = line ? (w - 0.62) / 0.38 : w / 0.62;
  const px = 540 + (-250 + lw * (line ? 380 : 560)) + Math.sin(f * 1.3) * 6; const py = 980 + (line ? -150 : -230) - 10 + Math.cos(f * 1.7) * 4;
  return (<>
    <Logbook write={w} />
    <S><g transform={`translate(${px},${py}) rotate(28)`}>
      <rect x="-9" y="-200" width="18" height="200" rx="6" fill="#2c4fa0" stroke={O} strokeWidth="5" /><path d="M-9 0 L0 22 L9 0 Z" fill="#333" stroke={O} strokeWidth="4" />
      <path d="M-70 -150 Q-90 -60 -30 -40 Q30 -20 60 -90 Q80 -150 30 -180 Q-40 -210 -70 -150 Z" fill="#e8c4a2" stroke={O} strokeWidth="8" />
      <path d="M40 -60 q40 10 70 -10 M44 -100 q46 6 76 -14" stroke={O} strokeWidth="7" fill="none" />
      <rect x="-200" y="-300" width="170" height="150" rx="30" fill="#7d838b" stroke={O} strokeWidth="8" transform="rotate(20)" />
    </g></S>
  </>);
};
const DanaHomeOut: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = walkAt(f, 0, d - 6, 1000, 440, 430, 0.4);
  return (
    <Camera dur={d} zoom={[1, 1.04]}>
      <BG><RoadSide dawn /></BG>
      <R name="dana_coat" x={w.x} y={1200} h={430} walk={w.walk} emotion="sad" eyes="half" seed={78} ra={f > d - 10 ? [-30, 1] : undefined} />
      <Dawn />
    </Camera>
  );
};
const DanaHomeIn: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const door = lin(f, 0, 10, 0, 1);
  const into = lin(f, 6, 22, 0, 1); const w = walkAt(f, 22, d, 780, 380, 1400, 0.42);
  const p = {x: f < 22 ? 780 : w.x, y: 1480 + into * 250, h: 1400 * (0.75 + into * 0.25)};
  const dana = <R name="dana_coat" {...p} walk={f < 22 ? f / 10 : w.walk} emotion="sad" eyes="half" seed={79} />;
  return (
    <Camera dur={d} zoom={[1, 1.03]}>
      <BG><Hallway /></BG>
      <S><FrontDoor open={0} x={600} outside={<g><rect x="600" y="500" width="360" height="980" fill="#f6c99a" /><rect x="600" y="1250" width="360" height="230" fill="#eef3f8" /></g>} /></S>
      {f < 22 ? <Clip c="inset(500px 120px 440px 600px)">{dana}</Clip> : dana}
      <S><FrontDoorLeaf open={f < 22 ? door : lin(f, 26, 34, 1, 0)} /></S>
      <Dawn />
    </Camera>
  );
};
const LilyBunny: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const w = walkAt(f, 0, 30, 1300, 930, 1100, 0.34);
  const p = {x: w.x, y: 1760, h: 1050};
  const spot = {x: 820, y: 1150};
  const k = easeOut(f, 32, 54, 0, 1); const placed = f >= 54;
  const la = mix([-25, 1], reach('lily', 'l', p, spot.x + 10, spot.y + 40), k);
  const ra = mix([25, 1], reach('lily', 'l', p, spot.x + 40, spot.y + 50), k);
  const hl = rp(p, ...handPt('lily', 'l', la[0], la[1]));
  return (
    <Camera dur={d} zoom={[1, 1.04]} origin="70% 60%">
      <BG blur={2}><Kitchen table={false} /></BG><Dawn />
      <S><SleepSide breath={(Math.sin(f / 14) + 1) / 2} blanket={1} bunny={placed ? 1 : 0} noHead /></S><SleepHead breath={(Math.sin(f / 14) + 1) / 2} />
      <R name="lily_pj" {...p} walk={w.walk} emotion="raised" face="smile" seed={80} tilt={k * -10}
        la={la} ra={[ra[0] * 0 + la[0] * 0.2 - 10 * k + 25 * (1 - k), ra[1]]} front={!placed} hold={placed ? '' : (k > 0 ? '' : LILY_BUNNY)} />
      {!placed && k > 0 ? <S><g transform={`translate(${hl.x + 20},${hl.y - 10}) scale(${0.55 + k * 0})`}><BunnyMini /></g></S> : null}
    </Camera>
  );
};
/** настоящая голова Рэя (из рига), лежит щекой на руках */
const SleepHead: React.FC<{breath: number; smile?: boolean}> = ({breath, smile}) => {
  const h = 860; const cx = 668, cy = 1068 - breath * 6;
  return (
    <Rig name="ray" x={cx} y={cy + (390 * h) / 520} h={h} eyes="closed" face={smile ? 'smile' : 'rest'} emotion="neutral" idle={0} seed={90}
      style={{transform: 'rotate(68deg)', transformOrigin: '50% 19.2%', clipPath: 'inset(3% 30% 67.3% 30%)'}} />
  );
};
const LockerGlow: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 50% 40% at 50% 38%, rgba(255,214,140,.35), transparent 70%)'}} />
);
const BunnyMini: React.FC = () => (
  <g stroke={O} strokeWidth="6" strokeLinejoin="round">
    <ellipse cx="-30" cy="-170" rx="22" ry="70" fill="#f2e6ee" transform="rotate(-12 -30 -170)" />
    <ellipse cx="30" cy="-170" rx="22" ry="70" fill="#f2e6ee" transform="rotate(14 30 -170)" />
    <circle cx="0" cy="-80" r="56" fill="#f2e6ee" /><ellipse cx="0" cy="10" rx="64" ry="70" fill="#f2e6ee" />
    <circle cx="-20" cy="-88" r="7" fill={O} /><circle cx="20" cy="-88" r="7" fill={O} />
    <rect x="-60" y="-30" width="120" height="16" rx="8" fill="#5bc0be" strokeWidth="4" />
  </g>
);
const SmileClose: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const sm = f > d * 0.3;
  return (
    <Camera dur={d} zoom={[2.3, 2.45]} origin="66% 57%">
      <BG blur={2}><Kitchen table={false} /></BG><Dawn />
      <S><SleepSide breath={(Math.sin(f / 14) + 1) / 2} blanket={1} bunny={1} noHead /></S><SleepHead breath={(Math.sin(f / 14) + 1) / 2} smile={sm} />
    </Camera>
  );
};
const TemptWide: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const p = {x: 250, y: 1720, h: 1150};
  const tgt = reach('ray', 'r', p, LockerX + 80, 700);
  const k = f < 22 ? easeOut(f, 0, 22, 0, 0.8) : lin(f, 26, 38, 0.8, 0.3);
  const ra = mix([0, 1], tgt, k); const sh = Math.sin(f * 1.9) * 2.5;
  return (
    <Camera dur={d} zoom={[1, 1.06]} origin="45% 45%">
      <BG><Lockers /></BG>
      <LockerInner bottle={1} note />
      <LockerDoor open={1} />
      <RayV {...p} emotion="worried" eyes="wide" seed={83} tilt={6} ra={[ra[0] + sh, ra[1]]} />
      <Night a={0.3} />
    </Camera>
  );
};
const TemptClose: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame();
  const y = interpolate(f, [0, 16, 26, 40, 60, d], [2250, 1900, 1900, 2250, 2050, 1960], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const sh = Math.sin(f * 1.7) * 10 + (rand(f) - 0.5) * 8;
  const ghost = interpolate(f, [18, 26, 40, 50], [0, 0.35, 0.35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (<>
    <Camera dur={d} zoom={[1.04, 1.14]} origin="50% 60%">
      <LockerOpen open={1} />
      <S><BigHand x={540 + sh} y={y} s={1.3} rot={0} /></S>
      <AbsoluteFill style={{background: `radial-gradient(circle at 50% 55%, transparent 30%, rgba(0,0,0,${0.3 + 0.2 * Math.sin(f / 4)}) 100%)`}} />
    </Camera>
    <AbsoluteFill style={{opacity: ghost, filter: 'blur(2px) grayscale(.4)'}}>
      <R name="lily_pj" {...at('lily', 540, 700, 2600)} emotion="worried" seed={84} />
    </AbsoluteFill>
    {ghost > 0.05 ? <div style={{position: 'absolute', left: 0, right: 0, top: 1220, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 80, color: '#fff', opacity: ghost * 2.4, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill'}}>"...Sober?"</div> : null}
  </>);
};

const CrashMini: React.FC<{d: number}> = ({d}) => {
  const f = useCurrentFrame(); const k = tween(f, 0, d * 0.6, 0.3, 1.3);
  return (<>
    <Camera dur={d} zoom={[1.1, 1.3]} shake={30}>
      <BG><RoadFront t={120} /></BG>
      <AbsoluteFill style={{transform: `scale(${k})`, transformOrigin: '50% 55%'}}><TruckFront glare={1} /></AbsoluteFill>
    </Camera>
    <Shards at={Math.round(d * 0.5)} /><Flash at={Math.round(d * 0.5)} len={8} />
  </>);
};
const MissedPlaque: React.FC = () => {
  const f = useCurrentFrame(); const k = tween(f, 22, 32, 0, 1); const b = Math.sin(f / 4) * 8;
  return (
    <div style={{marginTop: 70, transform: `scale(${k})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{background: YELLOW, color: '#111', fontSize: 52, padding: '12px 34px', borderRadius: 20, border: '7px solid #000', boxShadow: '0 8px 0 rgba(0,0,0,.45)'}}>Missed Episode 1? ▶ Watch it first</div>
      <div style={{fontSize: 120, marginTop: 20, transform: `translateY(${b}px)`}}>⬇️</div>
    </div>
  );
};

/* ===================================== ЗВУК ===================================== */
type Cue = [number, string, number?];
const SFX: Record<number, Cue[]> = {
  1: [[0, 'whoosh', 0.4]],
  2: [[0, 'whoosh', 0.6], [10, 'pop', 0.6], [24, 'pop', 0.5]],
  3: [[27, 'creak', 0.6], [55, 'pop', 0.5]], 4: [[0, 'paper', 0.3]], 5: [[14, 'creak', 0.5], [52, 'slam', 1], [0, 'wind', 0.2]],
  11: [[0, 'engine', 0.6], [0, 'wind', 0.3], [47, 'honk', 0.9]], 12: [[0, 'whoosh', 0.25]], 13: [[2, 'whoosh', 0.3]], 14: [[16, 'clink', 0.5]], 15: [[6, 'water', 0.25]],
  17: [[0, 'wind', 0.3]], 18: [[0, 'engine', 0.5], [39, 'hum', 0.6], [45, 'forklift', 0.4]], 19: [[0, 'hum', 0.3]], 20: [[-40, 'paper', 0.6]],
  21: [[0, 'hum', 0.3], [72, 'hit', 0.3]], 22: [[0, 'tick', 0.5], [14, 'tick', 0.5], [28, 'tick', 0.5], [42, 'tick', 0.5], [56, 'pop', 0.6]], 23: [[0, 'paper', 0.5], [-30, 'pop', 0.7]],
  24: [[0, 'hum', 0.25], [56, 'slam', 0.5], [60, 'engine', 0.8]], 25: [[0, 'whoosh', 0.5], [18, 'whoosh', 0.4]], 26: [[8, 'pop', 0.6], [16, 'jackpot', 0.25]],
  27: [[0, 'paper', 0.4], [-30, 'paper', 0.5]], 28: [[48, 'shutter', 0.9]], 33: [[0, 'buzzer', 0.6]], 35: [[12, 'paper', 0.4], [44, 'paper', 0.4], [76, 'paper', 0.4], [108, 'paper', 0.4]],
  36: [[0, 'keys', 0.6], [36, 'click', 0.5], [62, 'click', 0.3]], 38: [[0, 'whoosh', 0.3]], 40: [[10, 'whoosh', 0.25]], 41: [[50, 'pop', 0.3]], 42: [[0, 'drone', 0.9]], 43: [[0, 'hum', 0.25]],
  48: [[0, 'hum', 0.2], [24, 'creak', 0.6], [56, 'slam', 0.35]], 45: [[3, 'creak', 0.8]], 46: [[0, 'heart', 0.9]], 47: [[0, 'heart', 0.6]], 49: [[0, 'whoosh', 0.3], [-100, 'pop', 0.7], [-96, 'hit', 0.6]],
};
const speaking = (frame: number) => LINES.some((l) => !l.missing && frame >= l.start * FPS - 6 && frame <= l.end * FPS + 6);
const TENSE = SHOTS.find((s) => s.shot === 42)!.from;
const OUTRO = SHOTS.find((s) => s.shot === 49)!;

export const Ep02: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    {SHOTS.map((s) => {
      const C = SHOT[s.shot];
      return C ? (
        <Sequence key={s.shot} from={s.from} durationInFrames={s.frames} name={`shot ${s.shot}`}>
          <C d={s.frames} />
          {s.shot !== 2 && s.shot !== 42 ? <Grade vignette={s.shot >= 43 ? 0.62 : 0.42} /> : null}
          {s.shot === 46 ? <Sequence from={58}><Audio src={staticFile('ep02/lines/08_lily.wav')} volume={0.45} playbackRate={0.92} /></Sequence> : null}
          {(SFX[s.shot] ?? []).map(([t, name, vol = 0.7], i) => (
            <Sequence key={i} from={t < 0 ? s.frames + t : t}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
          ))}
        </Sequence>
      ) : null;
    })}
    {LINES.filter((l) => !l.missing).map((l) => (
      <Sequence key={l.line} from={Math.round(l.start * FPS)} name={l.line}><Audio src={staticFile(`ep02/lines/${l.line}.wav`)} /></Sequence>
    ))}
    <Sequence from={OUTRO.from} durationInFrames={OUTRO.frames}><Audio src={staticFile('music/theme.wav')} volume={(f) => 0.16 * interpolate(f, [0, 20, OUTRO.frames - 15, OUTRO.frames], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
    <Sequence from={0} durationInFrames={TENSE + 10}><Audio src={staticFile('music/theme.wav')} volume={(f) => (speaking(f) ? 0.09 : 0.2) * interpolate(f, [0, 30, TENSE - 20, TENSE], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} /></Sequence>
  </AbsoluteFill>
);
