'use client';

const ACCENT = '#3FF0C8';

const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
const hx = (n: number) => clamp(n).toString(16).padStart(2, '0');
const mix = (a: number[], b: number[], t: number) =>
  '#' + hx(a[0] + (b[0] - a[0]) * t) + hx(a[1] + (b[1] - a[1]) * t) + hx(a[2] + (b[2] - a[2]) * t);

const NEAR = [0x55, 0x5b, 0x62];
const FAR = [0x12, 0x16, 0x1b];
const FACE_LO = [0xb9, 0xbf, 0xc6];
const FACE_HI = [0xec, 0xef, 0xf2];

const shade = (t: number) => mix(NEAR, FAR, t);
const faceColor = (depth: number) =>
  mix(FACE_LO, FACE_HI, Math.max(0, Math.min(1, (depth - 2) / 20)));

function hexA(hex: string, a: number) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${a})`;
}

function extrude(depth: number, accent?: string) {
  const step = Math.max(1, depth / 14);
  const N = Math.max(1, Math.round(depth / step));
  const parts: string[] = [];
  for (let i = 1; i <= N; i++) {
    const d = +(i * step).toFixed(2);
    parts.push(`${d}px ${d}px 0 ${shade(i / N)}`);
  }
  if (accent) {
    const d = +(depth + step).toFixed(2);
    parts.push(`${d}px ${d}px 0 ${accent}`);
    parts.push(
      `${(d + 2).toFixed(2)}px ${(d + 2).toFixed(2)}px ${(depth * 0.4).toFixed(2)}px ${hexA(accent, 0.5)}`
    );
  }
  return parts.join(', ');
}

const BASE: React.CSSProperties = {
  fontFamily: 'var(--font-space-grotesk, "Space Grotesk"), sans-serif',
  fontWeight: 700,
  lineHeight: 1,
  letterSpacing: '0.02em',
  whiteSpace: 'nowrap',
  display: 'inline-flex',
  alignItems: 'flex-start',
  direction: 'ltr',
};

interface VoxelLogoProps {
  variant?: 'gradient' | 'iso' | 'bevel' | 'slices' | 'metallic' | 'mono' | 'glow';
  size?: number;
  accent?: string;
  color?: string;
  word?: string;
  style?: React.CSSProperties;
  className?: string;
}

export function VoxelLogo({
  variant = 'gradient',
  size = 120,
  accent = ACCENT,
  color,
  word = 'VOXEL',
  style,
  className,
}: VoxelLogoProps) {
  const root: React.CSSProperties = { ...BASE, fontSize: size, ...style };

  if (variant === 'gradient') {
    const letters = word.split('');
    const fr = [0.012, 0.05, 0.09, 0.135, 0.19];
    return (
      <span className={className} style={{ ...root, paddingRight: '0.16em' }} aria-label={word}>
        {letters.map((ch, i) => {
          const depth = size * fr[Math.min(i, fr.length - 1)];
          const isOutline = depth < size * 0.02;
          const isLast = i === letters.length - 1;
          const st: React.CSSProperties = isOutline
            ? { color: '#C0C6CC' }
            : { color: faceColor(depth), textShadow: extrude(depth, isLast ? accent : undefined) };
          return (
            <span key={i} aria-hidden="true" style={st}>
              {ch}
            </span>
          );
        })}
      </span>
    );
  }

  if (variant === 'iso') {
    const depth = size * 0.085;
    return (
      <span
        className={className}
        aria-label={word}
        style={{
          ...root,
          letterSpacing: '0.04em',
          paddingRight: '0.2em',
          color: faceColor(depth),
          textShadow: extrude(depth, accent),
        }}
      >
        {word}
      </span>
    );
  }

  if (variant === 'bevel') {
    return (
      <span
        className={className}
        aria-label={word}
        style={{
          ...root,
          color: 'transparent',
          background: 'linear-gradient(177deg,#FBFCFD 0%,#C8CDD3 44%,#7E848C 52%,#5A616A 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          textShadow: '0 1px 0 rgba(255,255,255,0.2)',
        }}
      >
        {word}
      </span>
    );
  }

  if (variant === 'slices') {
    const u = size * 0.04;
    const sh = [0x5a616a, 0x474d54, 0x343a40, 0x232930]
      .map((c, i) => `0 -${((i + 1) * u).toFixed(2)}px 0 #${c.toString(16)}`)
      .join(', ');
    return (
      <span
        className={className}
        aria-label={word}
        style={{
          ...root,
          alignItems: 'flex-end',
          letterSpacing: '0.03em',
          color: 'transparent',
          WebkitTextStroke: `${Math.max(1, size * 0.011)}px #CACFD5`,
          textShadow: `${sh}, 0 -${(5 * u).toFixed(2)}px 0 ${accent}`,
        }}
      >
        {word}
      </span>
    );
  }

  if (variant === 'metallic') {
    return (
      <span
        className={className}
        aria-label={word}
        style={{
          ...root,
          color: 'transparent',
          background: 'linear-gradient(178deg,#FBFCFD,#C8CDD3 46%,#8A9099 54%,#565D65)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          textShadow: `${(size * 0.02).toFixed(1)}px ${(size * 0.03).toFixed(1)}px 1px rgba(0,0,0,0.5)`,
        }}
      >
        {word}
      </span>
    );
  }

  if (variant === 'mono') {
    return (
      <span className={className} aria-label={word} style={{ ...root, color: color || '#11141A' }}>
        {word}
      </span>
    );
  }

  if (variant === 'glow') {
    return (
      <span
        className={className}
        aria-label={word}
        style={{
          ...root,
          color: '#0C1316',
          WebkitTextStroke: `${Math.max(1, size * 0.012)}px ${accent}`,
          filter: `drop-shadow(0 0 ${(size * 0.09).toFixed(1)}px ${accent}) drop-shadow(0 0 ${(size * 0.22).toFixed(1)}px ${accent})`,
        }}
      >
        {word}
      </span>
    );
  }

  return (
    <span className={className} style={root}>
      {word}
    </span>
  );
}

export default VoxelLogo;
