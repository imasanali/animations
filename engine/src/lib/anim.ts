import {interpolate, Easing} from 'remotion';

export const ease = Easing.bezier(0.45, 0, 0.55, 1);

/** Плавное значение от a до b между кадрами f0..f1 */
export const tween = (frame: number, f0: number, f1: number, a: number, b: number, e = ease) =>
  interpolate(frame, [f0, f1], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

/** Детерминированный псевдослучай, чтобы каждый рендер был одинаковым */
export const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Автоморгание: раз в 2–4.5 с, само моргание 5 кадров */
export type EyeState = 'open' | 'half' | 'closed' | 'wide';
export const autoBlink = (frame: number, seed = 1, base: EyeState = 'open'): EyeState => {
  let t = Math.floor(rand(seed) * 40);
  let i = 0;
  while (t <= frame) {
    const d = frame - t;
    if (d < 5) return d === 2 ? 'closed' : 'half';
    t += 60 + Math.floor(rand(seed * 7 + i++) * 75);
  }
  return base;
};

/** Временная заглушка липсинка, пока нет аудио: чередует формы рта внутри реплики.
 *  Когда придёт озвучка, заменяется на visemeAt() из данных Rhubarb. */
export type Mouth = 'X' | 'A' | 'B' | 'C' | 'D' | 'E' | 'smile' | 'frown' | 'open_smile';
export const fakeTalk = (frame: number, from: number, to: number, rest: Mouth = 'X'): Mouth => {
  if (frame < from || frame >= to) return rest;
  const seq: Mouth[] = ['B', 'C', 'A', 'D', 'B', 'X', 'C', 'A'];
  return seq[Math.floor((frame - from) / 3) % seq.length];
};
