import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, staticFile, Img } from 'remotion';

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

export const Background: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg,#0A1A38 0%,#163466 100%)' }}>
      <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
        {stars.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#FFF0C8"
            opacity={0.45 + 0.4 * Math.sin(frame / 12 + s.ph * 6.28)} />
        ))}
        {/* crescent */}
        <g transform="translate(126,200)">
          <circle r={63} fill={GOLD} />
          <circle cx={22} cy={-8} r={58} fill="#102854" />
        </g>
        {/* mosque silhouette */}
        <g fill="#061024">
          <rect x={0} y={1140} width={720} height={140} />
          <path d="M 220 1140 A 140 140 0 0 1 500 1140 Z" />
          <rect x={356} y={962} width={8} height={40} />
          <rect x={64} y={860} width={34} height={280} />
          <path d="M 54 862 A 27 27 0 0 1 108 862 Z" />
          <rect x={622} y={860} width={34} height={280} />
          <path d="M 612 862 A 27 27 0 0 1 666 862 Z" />
        </g>
        <g fill={GOLD} opacity={0.85}>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={60 + i * 100} y={1180} width={22} height={40} rx={11} />
          ))}
        </g>
      </svg>
    </div>
  );
};

export const Figure: React.FC<{ cx?: number; groundY?: number; scale?: number; opacity?: number }> =
  ({ cx = 360, groundY = 1010, scale = 1, opacity = 1 }) => {
    const frame = useCurrentFrame();
    const bob = Math.sin(frame / 9) * 4 * scale;
    const s = scale;
    const gy = groundY + bob;
    return (
      <svg width={720} height={1280} style={{ position: 'absolute', inset: 0, opacity }}>
        {/* mat */}
        <polygon points={`${cx - 110 * s},${gy} ${cx + 110 * s},${gy} ${cx + 80 * s},${gy - 80 * s} ${cx - 80 * s},${gy - 80 * s}`}
          fill="#16697A" stroke={GOLD} strokeWidth={3} />
        {/* robe */}
        <polygon points={`${cx - 63 * s},${gy - 80 * s - 200 * s} ${cx + 63 * s},${gy - 80 * s - 200 * s} ${cx + 87 * s},${gy - 76 * s} ${cx - 87 * s},${gy - 76 * s}`}
          fill="#2B5EA7" />
        <rect x={cx - 63 * s} y={gy - 80 * s - 120 * s} width={126 * s} height={15 * s} fill="#C99B37" />
        <rect x={cx - 59 * s} y={gy - 80 * s - 148 * s} width={86 * s} height={23 * s} rx={11 * s} fill="#224C8A" />
        <rect x={cx - 27 * s} y={gy - 80 * s - 139 * s} width={86 * s} height={23 * s} rx={11 * s} fill="#265494" />
        {/* head + cap */}
        <circle cx={cx} cy={gy - 80 * s - 222 * s} r={41 * s} fill="#F6C79B" />
        <path d={`M ${cx - 41 * s} ${gy - 80 * s - 222 * s} A ${41 * s} ${41 * s} 0 0 1 ${cx + 41 * s} ${gy - 80 * s - 222 * s} Z`} fill="#FFFFFF" />
      </svg>
    );
  };

export const Mushaf: React.FC<{ cx?: number; cy?: number; flip: number }> = ({ cx = 360, cy = 700, flip }) => {
  const pw = 200, ph = 266;
  const fx = Math.abs(Math.cos(flip * Math.PI));
  const rw = Math.max(6, pw * fx);
  const lines = Array.from({ length: 7 }, (_, i) => i);
  return (
    <svg width={720} height={1280} style={{ position: 'absolute', inset: 0 }}>
      <rect x={cx - pw - 11} y={cy - ph / 2 - 9} width={pw * 2 + 22} height={ph + 22} rx={17} fill="#185A46" stroke={GOLD} strokeWidth={3} />
      <rect x={cx - pw} y={cy - ph / 2} width={pw - 4} height={ph} rx={9} fill={CREAM} />
      <rect x={cx + 4} y={cy - ph / 2} width={rw} height={ph} rx={9} fill={CREAM} />
      {lines.map((i) => (
        <g key={i}>
          <rect x={cx - pw + 23} y={cy - ph / 2 + 37 + i * 31} width={pw - 50} height={9} rx={4} fill="#968C78" />
          {rw > 60 && <rect x={cx + 27} y={cy - ph / 2 + 37 + i * 31} width={rw - 46} height={9} rx={4} fill="#968C78" />}
        </g>
      ))}
      <circle cx={cx} cy={cy} r={17} fill={GOLD} />
    </svg>
  );
};

export const Counter: React.FC<{ filled: number; pop: number }> = ({ filled, pop }) => {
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
            background: on ? GOLD : 'transparent', border: `4px solid ${on ? '#fff' : 'rgba(200,215,240,0.8)'}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 42, fontWeight: 800, color: on ? '#16294F' : 'rgba(200,215,240,0.9)',
          }}>{l}</div>
        );
      })}
    </div>
  );
};

export const Calendar: React.FC<{ progress: number }> = ({ progress }) => {
  const n = 20;
  const shown = Math.floor(progress * n);
  return (
    <div style={{ position: 'absolute', top: 560, width: '100%', display: 'flex', justifyContent: 'center' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 78px)', gap: 14 }}>
        {Array.from({ length: n }, (_, i) => (
          <div key={i} style={{
            width: 78, height: 78, borderRadius: 13,
            background: i < shown ? 'rgba(43,179,163,0.35)' : 'rgba(255,255,255,0.08)',
            border: '2px solid rgba(255,255,255,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#2BB3A3', fontSize: 40, fontWeight: 900,
          }}>{i < shown ? '✓' : ''}</div>
        ))}
      </div>
    </div>
  );
};

export const Silhouettes: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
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

export const Headline: React.FC<{ text: string; sub?: string; y?: number; size?: number }> =
  ({ text, sub = '', y = 300, size = 62 }) => {
    const frame = useCurrentFrame();
    const { fps } = useVideoConfig();
    const a = interpolate(frame, [4, 18], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const rise = interpolate(frame, [4, 18], [24, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    const a2 = interpolate(frame, [16, 30], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
    return (
      <div style={{ position: 'absolute', top: y + rise, width: '100%', textAlign: 'center', direction: 'rtl', padding: '0 36px' }}>
        <div style={{ fontSize: size, fontWeight: 800, color: GOLD, opacity: a, lineHeight: 1.25, textShadow: '0 3px 14px rgba(0,0,0,0.45)' }}>{text}</div>
        {sub ? <div style={{ fontSize: 40, fontWeight: 600, color: WHITE, opacity: a2, marginTop: 12, lineHeight: 1.3 }}>{sub}</div> : null}
      </div>
    );
  };

export const Panel: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const a = interpolate(frame, [6, 20], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 540, width: '100%', display: 'flex', justifyContent: 'center', opacity: a }}>
      <div style={{
        maxWidth: 600, padding: '26px 34px', borderRadius: 24, textAlign: 'center', direction: 'rtl',
        background: 'rgba(5,14,32,0.85)', border: `3px solid ${GOLD}`,
        fontSize: 46, fontWeight: 700, color: WHITE, lineHeight: 1.4,
      }}>{text}</div>
    </div>
  );
};

export const CaptionPill: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ position: 'absolute', bottom: 150, width: '100%', display: 'flex', justifyContent: 'center' }}>
    <div style={{
      maxWidth: 640, padding: '14px 30px', borderRadius: 22, textAlign: 'center', direction: 'rtl',
      background: 'rgba(5,14,32,0.88)', border: `2px solid ${GOLD}`,
      fontSize: 36, fontWeight: 700, color: WHITE, lineHeight: 1.35,
    }}>{text}</div>
  </div>
);

export const SheikhChip: React.FC<{ name: string }> = ({ name }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = interpolate(frame, [fps * 3.4, fps * 4], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{
      position: 'absolute', top: 30, right: 30, opacity: a, direction: 'rtl',
      padding: '8px 22px', borderRadius: 26, background: 'rgba(5,14,32,0.8)',
      border: `2px solid ${GOLD}`, color: GOLD, fontSize: 28, fontWeight: 600,
    }}>الشيخ {name}</div>
  );
};

export const LogoWatermark: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = interpolate(frame, [fps * 0.4, fps * 1], [0, 0.95], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <Img src={staticFile('yaqin_logo_light.png')}
      style={{ position: 'absolute', top: 26, left: 26, width: 104, opacity: a }} />
  );
};

export const EndCard: React.FC<{ sheikh: string }> = ({ sheikh }) => {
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
        width: 400, height: 400, borderRadius: '50%', background: '#0B2A6B',
        border: `6px solid ${GOLD}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Img src={staticFile('yaqin_logo_light.png')} style={{ width: 290 }} />
      </div>
      <div style={{ position: 'absolute', top: 700, width: '100%', textAlign: 'center', direction: 'rtl' }}>
        <div style={{ fontSize: 88, fontWeight: 800, color: GOLD, opacity: a1 }}>يقين</div>
        <div style={{ fontSize: 56, fontWeight: 700, color: WHITE, opacity: a2, marginTop: 8 }}>رفيق المسلم في يومه</div>
        <div style={{ fontSize: 38, fontWeight: 600, color: '#C8D7F0', opacity: a3, marginTop: 18 }}>الشيخ {sheikh}</div>
      </div>
    </div>
  );
};
