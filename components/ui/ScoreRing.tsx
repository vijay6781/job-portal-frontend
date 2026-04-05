'use client';
import { getScoreColor, getScoreLabel } from '@/lib/utils';

interface ScoreRingProps {
  score: number;
  size?: number;
}

export function ScoreRing({ score, size = 52 }: ScoreRingProps) {
  const r = (size / 2) - 5;
  const circumference = 2 * Math.PI * r;
  const pct = Math.min(score, 100) / 100;
  const color = getScoreColor(score);

  return (
    <div className="flex flex-col items-center gap-0.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke="var(--surface-3)" strokeWidth="4"
          />
          <circle
            cx={size / 2} cy={size / 2} r={r}
            fill="none" stroke={color} strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - pct)}
            style={{ transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)' }}
          />
        </svg>
        <div
          className="absolute inset-0 flex items-center justify-center font-display font-bold"
          style={{ fontSize: size < 48 ? 11 : 13, color }}
        >
          {score}
        </div>
      </div>
      <span className="text-[9px] uppercase tracking-widest text-faint">Match</span>
    </div>
  );
}
