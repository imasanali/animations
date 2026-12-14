import React from 'react';
import {AbsoluteFill, useCurrentFrame, interpolate, spring, useVideoConfig, staticFile, delayRender, continueRender} from 'remotion';
import {tween, rand} from './anim';

// Шрифт канала лежит локально (public/fonts), чтобы рендер не зависел от сети
export const FONT = 'Rubik';
if (typeof document !== 'undefined') {
  const h = delayRender('font');
  const ff = new FontFace(FONT, `url(${staticFile('fonts/Rubik-800.woff2')}) format('woff2')`, {weight: '800'});
  const hand = new FontFace('PatrickHand', `url(${staticFile('fonts/PatrickHand.woff2')}) format('woff2')`);
  Promise.all([ff.load(), hand.load()]).then((xs) => { xs.forEach((x) => document.fonts.add(x)); continueRender(h); }).catch(() => continueRender(h));
}
export const YELLOW = '#ffd23f';

/** Камера: наезд/отъезд, панорама, тряска, размытие (фокус) */
export const Camera: React.FC<{
  children: React.ReactNode; dur: number;
  zoom?: [number, number]; pan?: [[number, number], [number, number]];
  shake?: number; blur?: [number, number]; origin?: string;
}> = ({children, dur, zoom = [1, 1.06], pan = [[0, 0], [0, 0]], shake = 0, blur = [0, 0], origin = '50% 50%'}) => {
  const f = useCurrentFrame();
  const z = tween(f, 0, dur, zoom[0], zoom[1]);
  const x = tween(f, 0, dur, pan[0][0], pan[1][0]) + (shake ? (rand(f) - 0.5) * shake : 0);
  const y = tween(f, 0, dur, pan[0][1], pan[1][1]) + (shake ? (rand(f + 99) - 0.5) * shake : 0);
  const b = tween(f, 0, dur, blur[0], blur[1]);
  return (
    <AbsoluteFill style={{transform: `translate(${x}px,${y}px) scale(${z})`, transformOrigin: origin, filter: b > 0.1 ? `blur(${b}px)` : undefined}}>
      {children}
    </AbsoluteFill>
  );
};

/** Субтитры: слова появляются по одному. Слова в *звёздочках* — жёлтые.
 *  Пока тайминг равномерный; с озвучкой берётся из whisper (время каждого слова). */
export const Caption: React.FC<{text: string; from: number; to: number; words?: number[]}> = ({text, from, to, words}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const toks = text.split(' ');
  const starts = words ?? toks.map((_, i) => from + Math.round(((to - from - 10) * i) / toks.length));
  // показываем «страницу» до 4 слов
  const cur = Math.max(0, starts.filter((s) => s <= f).length - 1);
  const page = Math.floor(cur / 4);
  const shown = toks.slice(page * 4, page * 4 + 4);
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 1120}}>
      <div style={{width: 820, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 74, lineHeight: 1.12, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
        {shown.map((w, i) => {
          const idx = page * 4 + i;
          const on = starts[idx] <= f;
          const hi = w.startsWith('*');
          const s = on ? Math.min(1, 0.7 + (f - starts[idx]) * 0.1) : 0;
          return (
            <span key={idx} style={{display: 'inline-block', margin: '0 10px', transform: `scale(${s})`, opacity: on ? 1 : 0, color: hi ? YELLOW : '#fff'}}>
              {w.replace(/\*/g, '')}
            </span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Хук-заголовок первых секунд: строки «выпрыгивают» по очереди */
export const HookTitle: React.FC<{lines: string[]; at?: number}> = ({lines, at = 4}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 215}}>
      {lines.map((l, i) => {
        const s = spring({frame: f - at - i * 5, fps, config: {damping: 11, stiffness: 180}});
        return (
          <div key={i} style={{fontFamily: FONT, fontWeight: 800, fontSize: 86, lineHeight: 1.0, color: i % 2 ? '#fff' : YELLOW, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', transform: `scale(${s}) rotate(${(1 - s) * -6}deg)`, textShadow: '0 8px 0 rgba(0,0,0,.4)'}}>
            {l}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Плашка названия сериала поверх действия */
export const SeriesTag: React.FC<{title: string; ep: string; from: number; to: number}> = ({title, ep, from, to}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, from + 8, to - 8, to], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  if (o <= 0) return null;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: 240, opacity: o}}>
      <div style={{fontFamily: FONT, fontWeight: 800, background: 'rgba(15,15,20,.82)', border: `4px solid ${YELLOW}`, borderRadius: 18, padding: '14px 30px', textAlign: 'center', color: '#fff', fontSize: 44}}>
        {title}<div style={{color: YELLOW, fontSize: 34}}>{ep}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Веки при POV-пробуждении: 1 = закрыты, 0 = открыты */
export const Eyelids: React.FC<{closed: number}> = ({closed}) => (
  <AbsoluteFill>
    <div style={{position: 'absolute', left: -100, right: -100, top: 0, height: `${closed * 52}%`, background: '#050505', borderBottomLeftRadius: '50% 120px', borderBottomRightRadius: '50% 120px'}} />
    <div style={{position: 'absolute', left: -100, right: -100, bottom: 0, height: `${closed * 52}%`, background: '#050505', borderTopLeftRadius: '50% 120px', borderTopRightRadius: '50% 120px'}} />
  </AbsoluteFill>
);

/** Виньетка и лёгкое «зерно» — общий грейд канала */
export const Grade: React.FC<{vignette?: number}> = ({vignette = 0.45}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,${vignette}) 100%)`, pointerEvents: 'none'}} />
);
