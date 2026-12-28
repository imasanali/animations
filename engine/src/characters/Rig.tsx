import React, {useMemo} from 'react';
import {useCurrentFrame} from 'remotion';
import {RIGS} from './rigs';
import {autoBlink, EyeState} from '../lib/anim';

export type Emotion = 'neutral' | 'sad' | 'angry' | 'raised' | 'worried';
export type Face = 'rest' | 'smile' | 'frown' | 'shock' | 'closed' | 'grit';
/** визем-трек: [секунда от начала реплики, форма Rhubarb] */
export type Talk = {from: number; visemes: [number, string][]} | null;

const OUT = '#262421';
const DARK = '#5b2329';

/** Формы рта под Rhubarb (A–H, X) и выражения. cx,cy — центр рта, w — ширина. */
const mouthShape = (v: string, cx: number, cy: number, w: number, lip: string): string => {
  const hw = w / 2;
  const open = (ow: number, oh: number, teeth = true, tongue = false) => {
    const l = cx - ow / 2, r = cx + ow / 2;
    const d = `M${l} ${cy} Q${cx} ${cy - oh * 0.35} ${r} ${cy} Q${cx} ${cy + oh} ${l} ${cy} Z`;
    return `<path d="${d}" fill="${DARK}" stroke="${OUT}" stroke-width="2" stroke-linejoin="round"/>` +
      (teeth ? `<path d="M${l + ow * 0.14} ${cy - oh * 0.05} Q${cx} ${cy - oh * 0.3} ${r - ow * 0.14} ${cy - oh * 0.05} L${r - ow * 0.18} ${cy + oh * 0.14} Q${cx} ${cy + oh * 0.05} ${l + ow * 0.18} ${cy + oh * 0.14} Z" fill="#fff"/>` : '') +
      (tongue || oh > 9 ? `<ellipse cx="${cx}" cy="${cy + oh * 0.55}" rx="${ow * 0.24}" ry="${oh * 0.18}" fill="#d9707a"/>` : '');
  };
  switch (v) {
    case 'A': return `<path d="M${cx - hw * 0.8} ${cy} Q${cx} ${cy + 1.5} ${cx + hw * 0.8} ${cy}" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/><path d="M${cx - 4} ${cy + 4} Q${cx} ${cy + 5.5} ${cx + 4} ${cy + 4}" fill="none" stroke="${lip}" stroke-width="1.3" stroke-linecap="round" opacity=".8"/>`;
    case 'B': return open(w * 0.85, 6);
    case 'C': return open(w * 0.9, 10);
    case 'D': return open(w * 1.05, 15, true, true);
    case 'E': return open(w * 0.7, 11, false, true);
    case 'F': return `<ellipse cx="${cx}" cy="${cy + 2}" rx="${w * 0.2}" ry="4.5" fill="${DARK}" stroke="${OUT}" stroke-width="2.2"/>`;
    case 'G': return open(w * 0.8, 6) + `<path d="M${cx - w * 0.3} ${cy + 3} Q${cx} ${cy + 5} ${cx + w * 0.3} ${cy + 3}" fill="none" stroke="${lip}" stroke-width="2.4" stroke-linecap="round"/>`;
    case 'H': return open(w * 0.85, 11, true, true);
    case 'smile': return `<path d="M${cx - hw} ${cy - 2} Q${cx} ${cy + 9} ${cx + hw} ${cy - 2}" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'frown': return `<path d="M${cx - hw * 0.8} ${cy + 3} Q${cx} ${cy - 4} ${cx + hw * 0.8} ${cy + 3}" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`;
    case 'shock': return `<ellipse cx="${cx}" cy="${cy + 3}" rx="${w * 0.26}" ry="7.5" fill="${DARK}" stroke="${OUT}" stroke-width="2.2"/>`;
    case 'grit': return `<rect x="${cx - hw * 0.8}" y="${cy - 3.5}" width="${w * 0.8}" height="7" rx="3" fill="#fff" stroke="${OUT}" stroke-width="2"/><path d="M${cx - hw * 0.8} ${cy} H${cx + hw * 0.8}" stroke="${OUT}" stroke-width="1"/>`;
    default: return `<path d="M${cx - hw * 0.75} ${cy} Q${cx} ${cy + 2} ${cx + hw * 0.75} ${cy}" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/>`;
  }
};

const lids = (state: EyeState, eyes: number[][], skin: string, sad: boolean): string => {
  if (state === 'open' || state === 'wide') return '';
  return eyes.map(([cx, cy, rx, ry]) => {
    if (state === 'closed') {
      return `<ellipse cx="${cx}" cy="${cy}" rx="${rx + 1.6}" ry="${ry + 1.6}" fill="${skin}"/>` +
        `<path d="M${cx - rx} ${cy} Q${cx} ${cy + ry * 0.55} ${cx + rx} ${cy}" fill="none" stroke="${OUT}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    const k = cy - ry * (sad ? 0.05 : 0.2);
    return `<path d="M${cx - rx - 1.6} ${k} Q${cx} ${k + 3} ${cx + rx + 1.6} ${k} L${cx + rx + 1.6} ${cy - ry - 2.5} L${cx - rx - 1.6} ${cy - ry - 2.5} Z" fill="${skin}"/>` +
      `<path d="M${cx - rx} ${k} Q${cx} ${k + 3} ${cx + rx} ${k}" fill="none" stroke="${OUT}" stroke-width="2.6" stroke-linecap="round"/>`;
  }).join('');
};

const browTf = (e: Emotion, side: 'l' | 'r', ey: number): string => {
  const cx = side === 'l' ? 162 : 198; const cy = ey - 15; const s = side === 'l' ? 1 : -1;
  switch (e) {
    case 'angry': return `translate(0,3) rotate(${14 * s} ${cx} ${cy})`;
    case 'sad': return `translate(0,-1) rotate(${-13 * s} ${cx} ${cy})`;
    case 'worried': return `translate(0,-4) rotate(${-9 * s} ${cx} ${cy})`;
    case 'raised': return 'translate(0,-6)';
    default: return 'translate(0,0)';
  }
};

export type RigProps = {
  name: string;
  /** позиция ступней в кадре (px) и высота персонажа (px, на весь viewBox 520) */
  x: number; y: number; h: number;
  flip?: boolean;
  talk?: Talk;
  face?: Face;
  emotion?: Emotion;
  eyes?: EyeState;
  tilt?: number;
  seed?: number;
  tears?: boolean;
  /** 0..1 — лёгкое покачивание/дыхание */
  idle?: number;
  style?: React.CSSProperties;
  /** фаза шага в циклах (f/16 и т.п.); undefined — стоит */
  walk?: number;
  /** сила шага 0..1 */
  stride?: number;
  /** поворот рук вокруг плеч (°): + у левой = наружу, + у правой = внутрь; [угол, укорочение] */
  la?: number | [number, number] | [number, number, boolean];
  ra?: number | [number, number] | [number, number, boolean];
  /** поворот ног вокруг бедра (°) */
  ll?: number; rl?: number;
  /** что держит в руках: SVG-разметка в координатах рига (360×520), рисуется поверх тела */
  hold?: string;
  /** перерисовать кисти поверх hold: true | 'l' | 'r' */
  front?: boolean | 'l' | 'r';
  /** перерисовать руку ЦЕЛИКОМ поверх тела (рука тянется вперёд/поперёк корпуса): true | 'l' | 'r' */
  over?: boolean | 'l' | 'r';
  /** скрыть группы по id (например acc-clipboard) */
  hide?: string[];
};

/** точка поворота головы = основание шеи (у Лили голова уменьшена и опущена) */
const PIVOT: Record<string, [number, number]> = {lily: [180, 337]};

let uid = 0;
const armTf = (v: number | [number, number] | [number, number, boolean] | undefined, cx: number, cy: number) => {
  const [a, k, m] = Array.isArray(v) ? v : [v ?? 0, 1, false];
  // m: зеркалить руку вокруг её оси (для поднятой руки — изгиб локтя смотрит наружу, кисть не «выворачивается»)
  return `rotate(${a} ${cx} ${cy}) translate(${cx} ${cy}) scale(${m ? -1 : 1} ${k}) translate(${-cx} ${-cy})`;
};

export const Rig: React.FC<RigProps> = ({name, x, y, h, flip, talk, face = 'rest', emotion = 'neutral', eyes = 'open', tilt = 0, seed = 1, tears, idle = 1, style,
  walk, stride = 1, la, ra, ll, rl, hold, front, over, hide}) => {
  const bn = name.split('_')[0];
  const f = useCurrentFrame();
  const r = RIGS[name];
  const pre = useMemo(() => `${name}${++uid}`, [name]);
  const base = useMemo(() => r.svg
    .replace(/id="([^"]+)"/g, `id="${pre}-$1"`)
    .replace(/url\(#([^)]+)\)/g, `url(#${pre}-$1)`)
    .replace(/href="#([^"]+)"/g, `href="#${pre}-$1"`), [r, pre]);

  // рот
  let mouth = '';
  const t = talk ? (f - talk.from) / 30 : -1;
  let v: string | null = null;
  if (talk && t >= 0 && talk.visemes.length) {
    for (const [s, m] of talk.visemes) if (s <= t) v = m;
    if (v === 'X' && t > talk.visemes[talk.visemes.length - 1][0]) v = null;
  }
  const [mx, my, mw] = r.mouth;
  if (v) mouth = mouthShape(v === 'X' ? 'A' : v, mx, my, mw, r.lip);
  else if (face === 'rest' && bn === 'lily' && emotion !== 'neutral' && emotion !== 'raised') mouth = mouthShape('frown', mx, my, mw, r.lip);
  else if (face === 'rest') mouth = r.rest.replace(/url\(#([^)]+)\)/g, `url(#${pre}-$1)`);
  else mouth = mouthShape(face === 'closed' ? 'X' : face, mx, my, mw, r.lip);

  const eyeState = eyes === 'closed' ? 'closed' : autoBlink(f, seed, eyes);
  // веко: тот же градиент кожи, но в координатах лица (иначе на маленькой фигуре виден «прямоугольник» другого тона)
  const lidDef = useMemo(() => {
    const m = r.svg.match(new RegExp(`<linearGradient id="${r.skin}"[^>]*>([\\s\\S]*?)</linearGradient>`));
    return m ? `<defs><linearGradient id="${pre}-lid" gradientUnits="userSpaceOnUse" x1="0" y1="56" x2="0" y2="154">${m[1]}</linearGradient></defs>` : '';
  }, [r, pre]);
  const skin = lidDef ? `url(#${pre}-lid)` : `url(#${pre}-${r.skin})`;
  const ly = eyeState === 'closed' ? 1 : eyeState === 'half' ? 0.5 : 0;
  const lash = r.lashes ? (ly === 1 ? `<g transform="translate(0 ${2 * r.eyes[0][1] + 1}) scale(1 -1)">${r.lashes}</g>` : `<g transform="translate(0 ${ly * 2 * r.eyes[0][3] * (emotion === 'sad' ? 0.95 : 0.8)})">${r.lashes}</g>`) : '';
  const ey = r.eyes[0][1];
  const breathe = idle ? Math.sin((f + seed * 17) / 22) * 0.006 * idle : 0;
  const sway = idle ? Math.sin((f + seed * 31) / 41) * 1.2 * idle : 0;
  let svg = base
    .replace('__MOUTH__', mouth)
    .replace('__LIDS__', lidDef + lids(eyeState, r.eyes, skin, emotion === 'sad') + lash + (tears ? tearDrops(r.eyes, f) : ''))
    .replace('__BL__', browTf(emotion, 'l', ey))
    .replace('__BR__', browTf(emotion, 'r', ey))
    .replace('__HEAD__', `rotate(${tilt + sway} ${PIVOT[bn]?.[0] ?? 180} ${PIVOT[bn]?.[1] ?? 172})`);
  // шаг: ноги качаются от бёдер, нога в замахе приподнимается, руки — в противофазе
  let lA = ll ?? 0, rA = rl ?? 0, lLift = 0, rLift = 0, bob = 0;
  let laV = la, raV = ra;
  if (walk !== undefined) {
    const ph = walk * Math.PI * 2;
    const sw = Math.sin(ph) * 12 * stride;
    lA += sw; rA -= sw;
    lLift = Math.max(0, Math.cos(ph)) * 14 * stride;
    rLift = Math.max(0, -Math.cos(ph)) * 14 * stride;
    bob = -(490 - r.hip) * (1 - Math.cos((sw * Math.PI) / 180)) + Math.abs(Math.cos(ph)) * 2 * stride;
    const as = Math.sin(ph) * 9 * stride;
    if (la === undefined) laV = -as;
    if (ra === undefined) raV = -as;
  }
  const hip: number = r.hip; const [slx, sly, srx, sry] = r.sh;
  const legTf = (a: number, lift: number, cx: number) =>
    `translate(0 ${-lift}) rotate(${a} ${cx} ${hip}) translate(${cx} ${hip}) scale(1 ${1 - lift / 400}) translate(${-cx} ${-hip})`;
  const LA = armTf(laV, slx, sly), RA = armTf(raV, srx, sry);
  // рука, повёрнутая внутрь (к корпусу) или укороченная (тянется к камере), всегда рисуется ПОВЕРХ тела —
  // иначе она «уходит за спину». over задаёт это вручную; здесь — автоматически для всех персонажей.
  const arm = (v: typeof la): [number, number] => (Array.isArray(v) ? [v[0], v[1]] : [v ?? 0, 1]);
  const [laA, laK] = arm(laV); const [raA, raK] = arm(raV);
  const inL = laA < -12 || laK < 0.9; const inR = raA > 12 || raK < 0.9;
  const ovL = over === true || over === 'l' || inL; const ovR = over === true || over === 'r' || inR;
  let frontSvg = '';
  if (ovL) frontSvg += armGroup(base, '__LA__').replace('__LA__', LA);
  if (ovR) frontSvg += armGroup(base, '__RA__').replace('__RA__', RA);
  frontSvg += hold ?? '';
  if (front) {
    if (front !== 'r') frontSvg += `<g transform="${LA}">${r.lh}</g>`;
    if (front !== 'l') frontSvg += `<g transform="${RA}">${r.rh}</g>`;
  }
  svg = svg.replace('__LA__', LA).replace('__RA__', RA)
    .replace('__LL__', legTf(lA, lLift, 162)).replace('__RL__', legTf(rA, rLift, 198))
    .replace('__FRONT__', frontSvg.replace(/url\(#([^)]+)\)/g, (m, id) => (r.svg.includes(`id="${id}"`) ? `url(#${pre}-${id})` : m)));
  for (const id of hide ?? []) svg = svg.replace(`id="${pre}-${id}"`, `id="${pre}-${id}" style="display:none"`);
  svg = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  const w = (h * 360) / 520;
  return (
    <svg viewBox="0 0 360 520" width={w} height={h}
      style={{position: 'absolute', left: x - w / 2, top: y - (h * 490) / 520 - (bob * h) / 520, overflow: 'visible',
        transform: `${flip ? 'scaleX(-1) ' : ''}scaleY(${1 + breathe})`, transformOrigin: '50% 94%', ...style}}
      dangerouslySetInnerHTML={{__html: svg}} />
  );
};

/** вырезать группу руки <g transform="__LA__">…</g> (с учётом вложенности) */
const armGroup = (svg: string, ph: string): string => {
  const a = svg.indexOf(`<g transform="${ph}">`); if (a < 0) return '';
  const re = /<g[\s>]|<\/g>/g; re.lastIndex = a; let depth = 0; let m: RegExpExecArray | null;
  while ((m = re.exec(svg))) { depth += m[0] === '</g>' ? -1 : 1; if (!depth) return `<g stroke="#262421" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${svg.slice(a, m.index + 4).replace(/ id="[^"]+"/g, '')}</g>`; }
  return '';
};

const tearDrops = (eyes: number[][], f: number) => eyes.map(([cx, cy, , ry], i) => {
  const p = ((f + i * 23) % 46) / 46;
  return `<path d="M${cx + 7} ${cy + ry + p * 18} q-3 5 0 7 q3 -2 0 -7z" fill="#8fd3ff" stroke="#3b7fb0" stroke-width="1" opacity="${1 - p * 0.6}"/>`;
}).join('');
