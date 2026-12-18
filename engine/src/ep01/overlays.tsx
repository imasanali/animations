import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {FONT, YELLOW} from '../lib/ui';
import {rand} from '../lib/anim';

const O = '#262421';

/** Облачко мыслей (как в референсе): белое, рукописный шрифт, «пузырьки» к голове. */
export const Thought: React.FC<{text: string; from: number; to: number; x?: number; y?: number; tail?: [number, number]}> = ({text, from, to, x = 540, y = 330, tail}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  if (f < from - 2 || f > to + 6) return null;
  const s = spring({frame: f - from + 2, fps, config: {damping: 13, stiffness: 200}});
  const out = interpolate(f, [to, to + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const fs = text.length > 60 ? 58 : text.length > 34 ? 64 : 72;
  return (
    <AbsoluteFill style={{opacity: out}}>
      {tail ? [0, 1, 2].map((i) => {
        const k = (i + 1) / 4; const cx = x + (tail[0] - x) * k; const cy = y + 120 + (tail[1] - y - 120) * k;
        return <div key={i} style={{position: 'absolute', left: cx - (26 - i * 7), top: cy - (26 - i * 7), width: (26 - i * 7) * 2, height: (26 - i * 7) * 2, borderRadius: '50%', background: '#fff', border: `5px solid ${O}`, transform: `scale(${s})`}} />;
      }) : null}
      <div style={{position: 'absolute', left: x - 450, top: y - 40, width: 900, display: 'flex', justifyContent: 'center', transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
        <div style={{background: '#fff', border: `6px solid ${O}`, borderRadius: 90, padding: '34px 54px', fontFamily: 'PatrickHand', fontSize: fs, lineHeight: 1.08, color: '#222', textAlign: 'center', boxShadow: '0 14px 0 rgba(0,0,0,.25)', maxWidth: 860}}>
          {text}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Субтитры по словам из whisper. *слово* — жёлтое. */
export const Subs: React.FC<{text: string; from: number; words: number[]; to: number; y?: number}> = ({text, from, words, to, y = 1330}) => {
  const f = useCurrentFrame();
  if (f < from || f >= to + 4) return null;
  const toks = text.replace(/—/g, ' ').split(/\s+/).filter(Boolean);
  const st = toks.map((_, i) => from + Math.round((words[i] ?? words[words.length - 1] ?? 0) * 30));
  const cur = Math.max(0, st.filter((s) => s <= f).length - 1);
  // страницы по 3–4 слова, разрыв на точке/вопросе
  const pages: number[][] = []; let pg: number[] = [];
  toks.forEach((t, i) => { pg.push(i); if (pg.length >= 4 || /[.?!]$/.test(t)) { pages.push(pg); pg = []; } });
  if (pg.length) pages.push(pg);
  const page = pages.find((p) => p.includes(cur)) ?? pages[0];
  return (
    <AbsoluteFill style={{justifyContent: 'flex-start', alignItems: 'center', paddingTop: y}}>
      <div style={{width: 860, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 76, lineHeight: 1.12, color: '#fff', WebkitTextStroke: '14px #000', paintOrder: 'stroke fill', textShadow: '0 6px 0 rgba(0,0,0,.35)'}}>
        {page.map((idx) => {
          const on = st[idx] <= f; const w = toks[idx];
          const s = on ? Math.min(1, 0.75 + (f - st[idx]) * 0.08) : 1;
          const hi = /\$|\d|DEAD|HANDS|LILY|PAWNED|BEER/i.test(w) || w.startsWith('*');
          return <span key={idx} style={{display: 'inline-block', margin: '0 10px', transform: `scale(${s})`, opacity: on ? 1 : 0.0, color: hi ? YELLOW : '#fff'}}>{w.replace(/\*/g, '')}</span>;
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Звукоподражание текстом (жёлтое «CLICK!» как «ТУК!» в референсе) */
export const SfxWord: React.FC<{text: string; at: number; x: number; y: number; rot?: number; size?: number; color?: string}> = ({text, at, x, y, rot = -8, size = 120, color = YELLOW}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  if (f < at || f > at + 40) return null;
  const s = spring({frame: f - at, fps, config: {damping: 8, stiffness: 260}});
  const o = interpolate(f, [at + 28, at + 40], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`, opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: size, color, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill'}}>{text}</div>;
};

/** Большая цифра/расчёт поверх кадра */
export const BigText: React.FC<{lines: [string, string][]; at: number; y?: number; size?: number}> = ({lines, at, y = 360, size = 110}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{alignItems: 'center', paddingTop: y}}>
      {lines.map(([t, c], i) => {
        const s = spring({frame: f - at - i * 8, fps, config: {damping: 10, stiffness: 200}});
        return <div key={i} style={{fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.05, color: c, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', transform: `scale(${s})`, textShadow: '0 8px 0 rgba(0,0,0,.35)'}}>{t}</div>;
      })}
    </AbsoluteFill>
  );
};

export const Flash: React.FC<{at: number; len?: number; color?: string}> = ({at, len = 10, color = '#fff'}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [at, at + 2, at + len], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? <AbsoluteFill style={{background: color, opacity: o}} /> : null;
};

export const Fade: React.FC<{from: number; to: number; a: number; b: number; color?: string}> = ({from, to, a, b, color = '#000'}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [from, to], [a, b], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return o > 0 ? <AbsoluteFill style={{background: color, opacity: o}} /> : null;
};

/** Осколки стекла при аварии */
export const Shards: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame(); const t = f - at;
  if (t < 0) return null;
  return (
    <AbsoluteFill>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {Array.from({length: 40}).map((_, i) => {
          const a = rand(i) * Math.PI * 2; const v = 20 + rand(i + 4) * 40;
          const x = 540 + Math.cos(a) * v * t; const y = 1150 + Math.sin(a) * v * t + 1.5 * t * t;
          return <path key={i} d="M0 -18 L14 10 L-12 12Z" transform={`translate(${x},${y}) rotate(${t * 20 + i * 30}) scale(${1 + rand(i + 9)})`} fill="#dff4ff" stroke="#6aa6c8" strokeWidth="2" opacity={Math.max(0, 1 - t / 30)} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Блёстки/искра (надежда, джекпот) */
export const Sparkles: React.FC<{x: number; y: number; r?: number; n?: number}> = ({x, y, r = 220, n = 9}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        {Array.from({length: n}).map((_, i) => {
          const a = (i / n) * Math.PI * 2 + f / 40; const rr = r * (0.6 + 0.4 * rand(i));
          const s = 0.5 + 0.5 * Math.sin(f / 4 + i * 1.7);
          return <path key={i} d="M0 -30 L7 -7 L30 0 L7 7 L0 30 L-7 7 L-30 0 L-7 -7Z" fill={YELLOW} stroke="#fff" strokeWidth="3" transform={`translate(${x + Math.cos(a) * rr},${y + Math.sin(a) * rr}) scale(${s})`} />;
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Титр сериала отдельным кадром: ночное небо со звёздами, «OTHER LIFE / EPISODE 1» */
export const TitleCard: React.FC<{d: number; ep?: number; label?: string; children?: React.ReactNode}> = ({d, ep = 1, label, children}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  const s1 = spring({frame: f - 2, fps, config: {damping: 11, stiffness: 170}});
  const s2 = spring({frame: f - 12, fps, config: {damping: 10, stiffness: 200}});
  const o = interpolate(f, [d - 6, d], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2b2160 0%, #0b0a1e 75%)'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute'}}>
        {Array.from({length: 90}).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={rand(i + 77) * 1920} r={1.5 + rand(i + 5) * 3.5} fill="#fff" opacity={0.3 + 0.7 * Math.abs(Math.sin(f / 7 + i))} />)}
      </svg>
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: o, fontFamily: FONT, fontWeight: 800, textAlign: 'center'}}>
        <div style={{transform: `scale(${s1})`, fontSize: 190, lineHeight: 0.95, color: YELLOW, WebkitTextStroke: '22px #000', paintOrder: 'stroke fill', textShadow: '0 12px 0 rgba(0,0,0,.45)'}}>OTHER<br />LIFE</div>
        <div style={{transform: `scale(${s2})`, marginTop: 40, background: '#fff', color: '#111', fontSize: 64, padding: '10px 36px', borderRadius: 16, border: '6px solid #000'}}>{label ?? `EPISODE ${ep}`}</div>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** Финал: чёрный экран, вопрос + «EPISODE 2 — TOMORROW» */
export const EndCard: React.FC<{from: number; question?: React.ReactNode; next?: number; like?: boolean; nextLabel?: string}> = ({from, question, next = 2, like, nextLabel}) => {
  const nl = nextLabel ?? `EPISODE ${next}`;
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  if (f < from) return null;
  const s1 = spring({frame: f - from, fps, config: {damping: 12}}); const s2 = spring({frame: f - from - 14, fps, config: {damping: 12}});
  const s3 = spring({frame: f - from - 30, fps, config: {damping: 10}});
  const s4 = spring({frame: f - from - 40, fps, config: {damping: 11}});
  return (
    <AbsoluteFill style={{background: `rgba(0,0,0,${Math.min(1, s1 * 1.2)})`, alignItems: 'center', justifyContent: 'center', textAlign: 'center', fontFamily: FONT, fontWeight: 800}}>
      <div style={{transform: `scale(${s1})`, fontSize: 96, color: '#fff', lineHeight: 1.08, width: 920}}>{question ?? <>Can he make <span style={{color: YELLOW}}>$6,000</span> in <span style={{color: YELLOW}}>7 days?</span> 👇</>}</div>
      <div style={{transform: `scale(${s2})`, fontSize: 52, color: '#bbb', marginTop: 40}}>Tell us in the comments</div>
      <div style={{transform: `scale(${s3})`, marginTop: 80, fontSize: 64, color: '#111', background: YELLOW, padding: '14px 40px', borderRadius: 18, opacity: 0.75 + 0.25 * Math.sin(f / 5)}}>{nl} — TOMORROW ▶</div>
      {like ? <div style={{transform: `scale(${spring({frame: f - from - 22, fps, config: {damping: 9}}) * (1 + 0.05 * Math.max(0, Math.sin(f / 4)))})`, marginTop: 50, display: 'flex', alignItems: 'center', gap: 20, fontSize: 62, color: '#111', background: '#fff', border: '8px solid #000', borderRadius: 60, padding: '12px 40px', boxShadow: '0 10px 0 rgba(0,0,0,.5)'}}>
        <span style={{fontSize: 84}}>👍</span><span>LIKE to unlock <span style={{color: '#e23b3b'}}>{nl}</span></span>
      </div> : null}
      <div style={{transform: `scale(${s4})`, marginTop: like ? 80 : 110, fontSize: 130, lineHeight: 0.95, color: YELLOW, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(255,255,255,.12)'}}>OTHER LIFE</div>
      <div style={{transform: `scale(${s4})`, marginTop: 18, fontSize: 44, color: '#ddd', letterSpacing: 2}}>SUBSCRIBE FOR THE NEXT EPISODE 🔔</div>
    </AbsoluteFill>
  );
};
