import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, staticFile, Img } from 'remotion';
import { Theme, themeOf } from './themes';

export const GOLD = '#EAC25E';
export const WHITE = '#FFFFFF';
export const CREAM = '#FFF6E0';

const stars = Array.from({ length: 90 }, (_, i) => {
  const x = (i * 137.5) % 720;
  const y = (i * 89.3) % 700;
  const r = 1 + ((i * 7) % 3);
  const ph = (i % 10) / 10;
  return { x, y, r, ph };
});

const MosqueSilhouette: React.FC<{ fill: string; accent: string }> = ({ fill, accent }) => (
  <g fill={fill}>
    <rect x={0} y={1140} width={720} height={140} />
    <path d="M 220 1140 A 140 140 0 0 1 500 1140 Z" />
    <rect x={356} y={962} width={8} height={40} />
    <rect x={64} y={860} width={34} height={280} />
    <path d="M 54 862 A 27 27 0 0 1 108 862 Z" />
    <rect x={622} y={860} width={34} height={280} />
    <path d="M 612 862 A 27 27 0 0 1 666 862 Z" />
    <g fill={accent} opacity={0.85}>
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={60 + i * 100} y={1180} width={22} height={40} rx={11} />
      ))}
    </g>
  </g>
);

export const Background: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const t = theme;
  return (
    <div style={{ position: 'absolute', inset: 0, background: t.bg }}>
      <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
        {t.name === 'navy' && (
          <>
            {stars.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF0C8"
                opacity={0.45 + 0.4 * Math.sin(frame / 12 + s.ph * 6.28)} />
            ))}
            <g transform="translate(126,200)">
              <circle r={63} fill={t.accent} />
              <circle cx={22} cy={-8} r={58} fill="#102854" />
            </g>
          </>
        )}
        {t.name === 'emerald' && (
          <>
            {Array.from({ length: 5 }, (_, i) => (
              <path key={i} d={`M ${40 + i * 160} 1280 L ${40 + i * 160} 420 A 70 70 0 0 1 ${180 + i * 160} 420 L ${180 + i * 160} 1280`}
                fill="none" stroke={t.accent} strokeWidth={3} opacity={0.22} />
            ))}
            {[120, 360, 600].map((x, i) => (
              <g key={i} transform={`translate(${x},${150 + Math.sin(frame / 14 + i) * 6})`}>
                <line x1={0} y1={-150} x2={0} y2={-30} stroke={t.accent} strokeWidth={3} opacity={0.6} />
                <rect x={-22} y={-30} width={44} height={62} rx={10} fill={t.accent} opacity={0.9} />
                <circle r={10} cy={1} fill="#FFF6E0" opacity={0.95} />
              </g>
            ))}
          </>
        )}
        {t.name === 'violet' && (
          <>
            {Array.from({ length: 6 }, (_, r) =>
              Array.from({ length: 5 }, (_, c) => (
                <rect key={`${r}-${c}`} x={30 + c * 150} y={60 + r * 150} width={90} height={90}
                  fill="none" stroke={t.accent} strokeWidth={2.5} opacity={0.16}
                  transform={`rotate(45 ${75 + c * 150} ${105 + r * 150})`} />
              )))}
            {stars.slice(0, 40).map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#E9DFFF"
                opacity={0.35 + 0.35 * Math.sin(frame / 13 + s.ph * 6.28)} />
            ))}
          </>
        )}
        {t.name === 'sand' && (
          <>
            <g transform="translate(600,170)">
              <circle r={70} fill={t.accent} opacity={0.85} />
              {Array.from({ length: 12 }, (_, i) => (
                <line key={i} x1={0} y1={-86} x2={0} y2={-112} stroke={t.accent} strokeWidth={6}
                  transform={`rotate(${i * 30 + frame * 0.15})`} opacity={0.7} />
              ))}
            </g>
            {Array.from({ length: 4 }, (_, i) => (
              <path key={i} d={`M ${-40 + i * 200} 1280 L ${-40 + i * 200} 560 A 90 90 0 0 1 ${140 + i * 200} 560 L ${140 + i * 200} 1280`}
                fill="none" stroke="#B8860B" strokeWidth={3} opacity={0.25} />
            ))}
          </>
        )}
        <MosqueSilhouette fill={t.deep} accent={t.accent} />
      </svg>
    </div>
  );
};

export const Figure: React.FC<{ cx?: number; groundY?: number; scale?: number; opacity?: number; theme?: Theme }> =
  ({ cx = 360, groundY = 1010, scale = 1, opacity = 1, theme = themeOf() }) => {
    const frame = useCurrentFrame();
    const bob = Math.sin(frame / 9) * 4 * scale;
    const s = scale;
    const gy = groundY + bob;
    return (
      <svg width={720} height={1280} style={{ position: 'absolute', inset: 0, opacity }}>
        <polygon points={`${cx - 110 * s},${gy} ${cx + 110 * s},${gy} ${cx + 80 * s},${gy - 80 * s} ${cx - 80 * s},${gy - 80 * s}`}
          fill={theme.mat} stroke={theme.accent} strokeWidth={3} />
        <polygon points={`${cx - 63 * s},${gy - 80 * s - 200 * s} ${cx + 63 * s},${gy - 80 * s - 200 * s} ${cx + 87 * s},${gy - 76 * s} ${cx - 87 * s},${gy - 76 * s}`}
          fill={theme.figureRobe} />
        <rect x={cx - 63 * s} y={gy - 80 * s - 120 * s} width={126 * s} height={15 * s} fill="#C99B37" />
        <rect x={cx - 59 * s} y={gy - 80 * s - 148 * s} width={86 * s} height={23 * s} rx={11 * s} fill={theme.figureRobe} opacity={0.75} />
        <rect x={cx - 27 * s} y={gy - 80 * s - 139 * s} width={86 * s} height={23 * s} rx={11 * s} fill={theme.figureRobe} opacity={0.9} />
        <circle cx={cx} cy={gy - 80 * s - 222 * s} r={41 * s} fill="#F6C79B" />
        <path d={`M ${cx - 41 * s} ${gy - 80 * s - 222 * s} A ${41 * s} ${41 * s} 0 0 1 ${cx + 41 * s} ${gy - 80 * s - 222 * s} Z`} fill="#FFFFFF" />
      </svg>
    );
  };

export const Mushaf: React.FC<{ cx?: number; cy?: number; flip: number; theme?: Theme }> =
  ({ cx = 360, cy = 700, flip, theme = themeOf() }) => {
    const pw = 200, ph = 266;
    const fx = Math.abs(Math.cos(flip * Math.PI));
    const rw = Math.max(6, pw * fx);
    const lines = Array.from({ length: 7 }, (_, i) => i);
    return (
      <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
        <rect x={cx - pw - 11} y={cy - ph / 2 - 9} width={pw * 2 + 22} height={ph + 22} rx={17} fill="#185A46" stroke={theme.accent} strokeWidth={3} />
        <rect x={cx - pw} y={cy - ph / 2} width={pw - 4} height={ph} rx={9} fill={CREAM} />
        <rect x={cx + 4} y={cy - ph / 2} width={rw} height={ph} rx={9} fill={CREAM} />
        {lines.map((i) => (
          <g key={i}>
            <rect x={cx - pw + 23} y={cy - ph / 2 + 37 + i * 31} width={pw - 50} height={9} rx={4} fill="#968C78" />
            {rw > 60 && <rect x={cx + 27} y={cy - ph / 2 + 37 + i * 31} width={rw - 46} height={9} rx={4} fill="#968C78" />}
          </g>
        ))}
        <circle cx={cx} cy={cy} r={17} fill={theme.accent} />
      </svg>
    );
  };

export const Counter: React.FC<{ filled: number; pop: number; theme?: Theme }> =
  ({ filled, pop, theme = themeOf() }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const labels = ['١', '٢', '٣'];
    return (
      <div style={{ position: 'absolute', top: 190, width: '100%', display: 'flex', justifyContent: 'center', gap: 34, direction: 'rtl' }}>
        {labels.map((l, i) => {
          const sc = i === pop ? spring({ frame: frame - 6, fps, config: { damping: 11, stiffness: 160 } }) : 1;
          const on = i < filled;
          return (
            <div key={i} style={{
              width: 84, height: 84, borderRadius: '50%', transform: `scale(${Math.max(0.05, sc)})`,
              background: on ? theme.accent : 'transparent', border: `4px solid ${on ? '#fff' : theme.sub}`,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 42, fontWeight: 800, color: on ? '#16294F' : theme.sub,
            }}>{l}</div>
          );
        })}
      </div>
    );
  };

const NUM_WORDS: Array<[RegExp, string]> = [
  [/سبعين|سبعون/, '٧٠'], [/مائة|مئة/, '١٠٠'], [/ألف/, '١٠٠٠'],
  [/عشر|عشرة/, '١٠'], [/تسع/, '٩'], [/ثمان/, '٨'], [/سبع/, '٧'],
  [/ست/, '٦'], [/خمس/, '٥'], [/أربع/, '٤'], [/ثلاث/, '٣'], [/اثنين|اثنان/, '٢'],
];
export const BigNumber: React.FC<{ text: string; theme?: Theme }> = ({ text, theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = spring({ frame: frame - 6, fps, config: { damping: 12, stiffness: 130 } });
  const digits = text.match(/[0-9٠-٩]+/);
  let shown = digits ? digits[0].replace(/[0-9]/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]) : '';
  if (!shown) for (const [re, v] of NUM_WORDS) if (re.test(text)) { shown = v; break; }
  if (!shown) return <Counter filled={3} pop={2} theme={theme} />;
  return (
    <div style={{ position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `scale(${Math.max(0.05, sc)})`, width: 300, height: 300, borderRadius: '50%',
        background: theme.panelBg, border: `6px solid ${theme.accent}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: shown.length > 2 ? 110 : 150, fontWeight: 900, color: theme.accent,
      }}>{shown}</div>
    </div>
  );
};

export const Beads: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const n = 21;
  const active = Math.floor(frame / 9) % n;
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      {Array.from({ length: n }, (_, i) => {
        const a = Math.PI * (0.15 + 0.7 * (i / (n - 1)));
        const x = 360 + Math.cos(a) * 240;
        const y = 780 - Math.sin(a) * 150;
        const on = i === active;
        return <circle key={i} cx={x} cy={y} r={on ? 26 : 19}
          fill={on ? theme.accent : theme.figureRobe} stroke={theme.accent} strokeWidth={on ? 4 : 2} />;
      })}
      <circle cx={360} cy={780} r={30} fill={theme.accent} />
      <line x1={360} y1={810} x2={360} y2={890} stroke={theme.accent} strokeWidth={5} />
      <polygon points="340,890 380,890 360,940" fill={theme.accent} />
    </svg>
  );
};

export const Clock: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const minA = (t * 24) % 360;
  const hrA = (t * 2) % 360;
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      <circle cx={360} cy={790} r={170} fill={theme.panelBg} stroke={theme.accent} strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => (
        <line key={i} x1={360} y1={640} x2={360} y2={665} stroke={theme.accent} strokeWidth={6}
          transform={`rotate(${i * 30} 360 790)`} />
      ))}
      <line x1={360} y1={790} x2={360} y2={695} stroke={theme.accent} strokeWidth={12} strokeLinecap="round"
        transform={`rotate(${hrA} 360 790)`} />
      <line x1={360} y1={790} x2={360} y2={655} stroke={theme.sub} strokeWidth={8} strokeLinecap="round"
        transform={`rotate(${minA} 360 790)`} />
      <circle cx={360} cy={790} r={16} fill={theme.accent} />
    </svg>
  );
};

export const Heart: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const beat = 1 + 0.07 * Math.sin(frame / 5);
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(360,790) scale(${beat})`}>
        <path d="M0 120 C -170 10 -150 -120 -60 -120 C -25 -120 0 -95 0 -70 C 0 -95 25 -120 60 -120 C 150 -120 170 10 0 120 Z"
          fill="#C0392B" stroke={theme.accent} strokeWidth={5} />
      </g>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1={360} y1={790} x2={360} y2={790} stroke={theme.accent} strokeWidth={5} opacity={0.55}
          transform={`rotate(${i * 45} 360 790) translate(0,-215)`} />
      ))}
    </svg>
  );
};

export const Rays: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      <g transform={`translate(360,800) rotate(${frame * 0.25})`}>
        {Array.from({ length: 12 }, (_, i) => (
          <polygon key={i} points="-14,-90 14,-90 0,-190" fill={theme.accent} opacity={0.5}
            transform={`rotate(${i * 30})`} />
        ))}
      </g>
      <circle cx={360} cy={800} r={95} fill={theme.accent} />
      <circle cx={360} cy={800} r={70} fill="#FFF6E0" />
    </svg>
  );
};

export const Balance: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const tilt = Math.sin(frame / 16) * 7;
  const pan = (x: number, dy: number) => (
    <g transform={`translate(${x},${730 + dy})`}>
      <line x1={-55} y1={0} x2={0} y2={70} stroke={theme.accent} strokeWidth={4} />
      <line x1={55} y1={0} x2={0} y2={70} stroke={theme.accent} strokeWidth={4} />
      <path d="M -70 70 A 70 34 0 0 0 70 70 Z" fill={theme.accent} />
    </g>
  );
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      <line x1={360} y1={640} x2={360} y2={960} stroke={theme.accent} strokeWidth={10} />
      <polygon points="300,960 420,960 360,890" fill={theme.accent} />
      <g transform={`rotate(${tilt} 360 640)`}>
        <line x1={140} y1={640} x2={580} y2={640} stroke={theme.accent} strokeWidth={9} />
        {pan(140, 0)}
        {pan(580, 0)}
      </g>
      <circle cx={360} cy={640} r={18} fill={theme.accent} />
    </svg>
  );
};

export const QuestionMark: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = spring({ frame: frame - 6, fps, config: { damping: 11, stiffness: 140 } });
  return (
    <div style={{ position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{
        transform: `scale(${Math.max(0.05, sc)})`, width: 280, height: 280, borderRadius: '50%',
        background: theme.panelBg, border: `6px solid ${theme.accent}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 190, fontWeight: 900, color: theme.accent,
      }}>؟</div>
    </div>
  );
};

export const PathScene: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = Math.min(1, frame / (fps * 6));
  const x = 140 + p * 440;
  const y = 950 - p * 260 + Math.sin(p * 9) * 40;
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      <path d="M 120 960 C 260 820, 300 920, 420 800 C 520 700, 540 710, 600 660"
        fill="none" stroke={theme.accent} strokeWidth={10} strokeDasharray="22 16" strokeLinecap="round" />
      <circle cx={600} cy={660} r={46} fill={theme.accent} />
      <circle cx={600} cy={660} r={30} fill="#FFF6E0" />
      <circle cx={x} cy={y} r={20} fill={theme.sub} stroke={theme.accent} strokeWidth={4} />
    </svg>
  );
};

export const Calendar: React.FC<{ progress: number; theme?: Theme }> = ({ progress, theme = themeOf() }) => {
  const n = 20;
  const shown = Math.floor(progress * n);
  return (
    <div style={{ position: 'absolute', top: 620, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 78px)', gap: 14 }}>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} style={{
            width: 78, height: 78, borderRadius: 13,
            background: i < shown ? 'rgba(43,179,163,0.35)' : theme.light ? 'rgba(20,60,40,0.08)' : 'rgba(255,255,255,0.08)',
            border: `2px solid ${theme.light ? 'rgba(20,60,40,0.4)' : 'rgba(255,255,255,0.35)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#2BB3A3', fontSize: 40, fontWeight: 900,
          }}>{i < shown ? '✓' : ''}</div>
        ))}
      </div>
    </div>
  );
};

export const Silhouettes: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const robes = ['#5A6E96', '#2BB3A3', '#9664AA', '#C88C46', '#46966E'];
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      {robes.map((c, i) => {
        const a = interpolate(frame, [10 + i * 9, 25 + i * 9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const cx = 126 + i * 117;
        const gy = 880;
        return (
          <g key={i} opacity={a}>
            <polygon points={`${cx - 30},${gy - 110} ${cx + 30},${gy - 110} ${cx + 42},${gy} ${cx - 42},${gy}`} fill={c} />
            <circle cx={cx} cy={gy - 132} r={23} fill="#F6C79B" />
            <path d={`M ${cx - 23} ${gy - 132} A 23 23 0 0 1 ${cx + 23} ${gy - 132} Z`} fill="#fff" />
          </g>
        );
      })}
    </svg>
  );
};

export type HeadlineAnim = 'rise' | 'words' | 'slide' | 'zoom';
export const Headline: React.FC<{ text: string; sub?: string; y?: number; size?: number; theme?: Theme; anim?: HeadlineAnim }> =
  ({ text, sub = '', y = 300, size = 62, theme = themeOf(), anim = 'rise' }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const a2 = interpolate(frame, [16, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    let headline: React.ReactNode;
    if (anim === 'words') {
      const words = text.split(' ');
      headline = (
        <div style={{ fontSize: size, fontWeight: 800, color: theme.headline, lineHeight: 1.25, textShadow: theme.light ? 'none' : '0 3px 14px rgba(0,0,0,0.45)' }}>
          {words.map((w, i) => {
            const sc = spring({ frame: frame - 4 - i * 4, fps, config: { damping: 12, stiffness: 170 } });
            return <span key={i} style={{ display: 'inline-block', transform: `scale(${Math.max(0.05, sc)})`, opacity: Math.min(1, sc) }}>{w}&nbsp;</span>;
          })}
        </div>
      );
    } else if (anim === 'slide') {
      const x = interpolate(frame, [4, 20], [120, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const a = interpolate(frame, [4, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      headline = <div style={{ fontSize: size, fontWeight: 800, color: theme.headline, opacity: a, transform: `translateX(${x}px)`, lineHeight: 1.25, textShadow: theme.light ? 'none' : '0 3px 14px rgba(0,0,0,0.45)' }}>{text}</div>;
    } else if (anim === 'zoom') {
      const sc = spring({ frame: frame - 4, fps, config: { damping: 13, stiffness: 120 } });
      headline = <div style={{ fontSize: size, fontWeight: 800, color: theme.headline, transform: `scale(${Math.max(0.05, sc)})`, lineHeight: 1.25, textShadow: theme.light ? 'none' : '0 3px 14px rgba(0,0,0,0.45)' }}>{text}</div>;
    } else {
      const a = interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      const rise = interpolate(frame, [4, 18], [24, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
      headline = <div style={{ fontSize: size, fontWeight: 800, color: theme.headline, opacity: a, transform: `translateY(${rise}px)`, lineHeight: 1.25, textShadow: theme.light ? 'none' : '0 3px 14px rgba(0,0,0,0.45)' }}>{text}</div>;
    }
    return (
      <div style={{ position: 'absolute', top: y, width: '100%', textAlign: 'center', direction: 'rtl', padding: '0 36px' }}>
        {headline}
        {sub ? <div style={{ fontSize: 36, fontWeight: 600, color: theme.sub, opacity: a2, marginTop: 12, lineHeight: 1.3 }}>{sub}</div> : null}
      </div>
    );
  };

export const Panel: React.FC<{ text: string; theme?: Theme; quote?: boolean }> =
  ({ text, theme = themeOf(), quote = false }) => {
    const frame = useCurrentFrame();
    const a = interpolate(frame, [6, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <div style={{ position: 'absolute', top: 540, width: '100%', display: 'flex', justifyContent: 'center', opacity: a }}>
        <div style={{
          maxWidth: 600, padding: '26px 34px', borderRadius: 24, textAlign: 'center', direction: 'rtl',
          background: theme.panelBg, border: `3px solid ${theme.accent}`,
          fontSize: 46, fontWeight: 700, color: theme.panelText, lineHeight: 1.4,
        }}>
          {quote ? <div style={{ fontSize: 64, color: theme.accent, lineHeight: 0.7, marginBottom: 8 }}>❝</div> : null}
          {text}
        </div>
      </div>
    );
  };

export const CaptionPill: React.FC<{ text: string; theme?: Theme }> = ({ text, theme = themeOf() }) => (
  <div style={{ position: 'absolute', bottom: 150, width: '100%', display: 'flex', justifyContent: 'center' }}>
    <div style={{
      maxWidth: 640, padding: '14px 30px', borderRadius: 22, textAlign: 'center', direction: 'rtl',
      background: theme.pillBg, border: `2px solid ${theme.accent}`,
      fontSize: 36, fontWeight: 700, color: theme.pillText, lineHeight: 1.35,
    }}>{text}</div>
  </div>
);

export const SheikhChip: React.FC<{ name: string; theme?: Theme }> = ({ name, theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = interpolate(frame, [fps * 3.4, fps * 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{
      position: 'absolute', top: 30, right: 30, opacity: a, direction: 'rtl',
      padding: '8px 22px', borderRadius: 26, background: theme.chipBg,
      border: `2px solid ${theme.accent}`, color: theme.chipText, fontSize: 28, fontWeight: 600,
    }}>الشيخ {name}</div>
  );
};

export const LogoWatermark: React.FC<{ theme?: Theme }> = ({ theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = interpolate(frame, [fps * 0.4, fps * 1], [0, 0.95], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Img src={staticFile(theme.light ? 'yaqin_logo_dark.png' : 'yaqin_logo_light.png')}
      style={{ position: 'absolute', top: 26, left: 26, width: 104, opacity: a }} />
  );
};

export const EndCard: React.FC<{ sheikh: string; theme?: Theme }> = ({ sheikh, theme = themeOf() }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sc = spring({ frame: frame - 5, fps, config: { damping: 13, stiffness: 110 } });
  const bob = frame > fps * 1.2 ? Math.sin(frame / 11) * 5 : 0;
  const a1 = interpolate(frame, [fps * 0.9, fps * 1.5], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const a2 = interpolate(frame, [fps * 1.25, fps * 1.85], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const a3 = interpolate(frame, [fps * 1.6, fps * 2.2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', inset: 0 }}>
      <div style={{
        position: 'absolute', top: 250 + bob, left: '50%', transform: `translateX(-50%) scale(${Math.max(0.05, sc)})`,
        width: 400, height: 400, borderRadius: '50%', background: theme.light ? '#14532D' : '#0B2A6B',
        border: `6px solid ${theme.accent}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Img src={staticFile('yaqin_logo_light.png')} style={{ width: 290 }} />
      </div>
      <div style={{ position: 'absolute', top: 700, width: '100%', textAlign: 'center', direction: 'rtl' }}>
        <div style={{ fontSize: 88, fontWeight: 800, color: theme.headline, opacity: a1 }}>يقين</div>
        <div style={{ fontSize: 56, fontWeight: 700, color: theme.sub, opacity: a2, marginTop: 8 }}>رفيق المسلم في يومه</div>
        <div style={{ fontSize: 38, fontWeight: 600, color: theme.sub, opacity: a3, marginTop: 18 }}>الشيخ {sheikh}</div>
      </div>
    </div>
  );
};
