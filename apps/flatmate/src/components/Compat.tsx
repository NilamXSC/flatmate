import { motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { COMPAT_LABELS, type Compatibility } from '../lib/compat';

export function CompatRing({ value, size = 64, className }: { value: number; size?: number; className?: string }) {
  const r = size / 2 - 5;
  const c = 2 * Math.PI * r;
  const reduce = useReducedMotion();
  return (
    <div className={cn('relative shrink-0', className)} style={{ width: size, height: size }} role="img" aria-label={`${value}% compatible`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="5" className="stroke-secondary" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-accent"
          strokeDasharray={c} initial={reduce ? false : { strokeDashoffset: c }} animate={{ strokeDashoffset: c - (c * value) / 100 }} transition={{ duration: 0.8, ease: 'easeOut' }} />
      </svg>
      <span className="absolute inset-0 grid place-items-center text-sm font-extrabold text-primary">{value}%</span>
    </div>
  );
}

export function CompatBars({ compat }: { compat: Compatibility }) {
  return (
    <div className="space-y-3">
      {COMPAT_LABELS.map(([k, label, w]) => {
        const v = compat[k] as number;
        return (
          <div key={k}>
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-muted-foreground">{label} <span className="text-xs opacity-60">· {w}%</span></span>
              <span className="font-semibold">{v}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <motion.div className={cn('h-full rounded-full', v >= 70 ? 'bg-primary' : v >= 45 ? 'bg-primary/60' : 'bg-destructive/70')} initial={{ width: 0 }} animate={{ width: `${v}%` }} transition={{ duration: 0.6 }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function CompatExplain({ compat, name }: { compat: Compatibility; name: string }) {
  return (
    <div className="space-y-3 text-sm">
      {compat.strengths.length > 0 && (
        <p className="flex gap-2 rounded-2xl bg-accent/15 p-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
          <span><b>Strong compatibility:</b> you share {joinList(compat.strengths)}.</span></p>
      )}
      {compat.differences.map(d => (
        <p key={d} className="flex gap-2 rounded-2xl bg-muted p-3"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span><b>Potential difference:</b> {d.replace(/[Tt]his person/, name)}</span></p>
      ))}
      <p className="text-xs text-muted-foreground">Confidence {compat.confidence}% — based on how many questions you both answered.</p>
    </div>
  );
}

const joinList = (a: string[]) => (a.length <= 1 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
