import { cn } from '@project/components/lib/utils';
import { COMPAT_LABELS, type Compatibility } from '../lib/compat';

export function scoreTone(n: number) {
  return n >= 80 ? 'text-emerald-700' : n >= 60 ? 'text-primary' : 'text-muted-foreground';
}

export function CompatRing({ value, size = 64, className }: { value: number; size?: number; className?: string }) {
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  return (
    <div className={cn('relative shrink-0', className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="5" className="stroke-secondary" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          className="stroke-accent transition-all duration-700"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
        />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-extrabold text-primary">{value}%</span>
    </div>
  );
}

export function CompatBars({ compat }: { compat: Compatibility }) {
  return (
    <div className="space-y-3">
      {COMPAT_LABELS.map(([k, label]) => (
        <div key={k}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="font-semibold">{compat[k]}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${compat[k]}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}
