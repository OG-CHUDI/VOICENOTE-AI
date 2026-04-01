'use client';

export default function WaveformAnimation({ color = 'var(--amber)', height = 32, bars = 15 }: {
  color?: string;
  height?: number;
  bars?: number;
}) {
  return (
    <div className="wave-bars" style={{ height }}>
      {Array.from({ length: bars }, (_, i) => (
        <div
          key={i}
          className="wave-bar"
          style={{ background: color }}
        />
      ))}
    </div>
  );
}
