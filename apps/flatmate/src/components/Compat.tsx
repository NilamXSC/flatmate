import { animate, motion, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { COMPAT_LABELS, type Compatibility } from '../lib/compat';

/** Counts from 0 to `value` once visible. Purely presentational — `value` is the engine's real score. */
export function useCountUp(value: number, run = true) {
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!run) return;
    if (reduce) { setN(value); return; }
    const c = animate(0, value, { duration: 0.9, ease: [0.22, 1, 0.36, 1], onUpdate: v => setN(Math.round(v)) });
    return () => c.stop();
  }, [value, run, reduce]);
  return n;
}

export function CompatRing({ value, size = 64, className, stroke = 5 }: { value: number; size?: number; className?: string; stroke?: number }) {
  const r = size / 2 - stroke;
  const c = 2 * Math.PI * r;
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref, { once: true });
  const n = useCountUp(value, seen);
  const done = n === value && seen;
  return (
    <div ref={ref} className={cn('relative shrink-0 rounded-full transition-shadow duration-500', done && value >= 70 && 'shadow-[0_0_24px_-4px_hsl(var(--accent)/0.7)]', className)} style={{ width: size, height: size }} role="img" aria-label={`${value}% compatible`}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <defs><linearGradient id={`cg-${size}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="hsl(var(--accent))" /><stop offset="100%" stopColor="hsl(var(--primary))" /></linearGradient></defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-secondary" />
        <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} strokeLinecap="round" stroke={`url(#cg-${size})`}
          strokeDasharray={c} initial={reduce ? false : { strokeDashoffset: c }} animate={seen ? { strokeDashoffset: c - (c * value) / 100 } : undefined} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }} />
      </svg>
      <span className="absolute inset-0 grid place-items-center font-extrabold tabular-nums text-primary" style={{ fontSize: Math.max(11, size * 0.24) }}>{n}%</span>
    </div>
  );
}

export const bandLabel = (v: number) => (v >= 80 ? 'Strong match' : v >= 60 ? 'Good match' : v < 45 ? 'Potential difference' : null);

export function CompatBars({ compat }: { compat: Compatibility }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="space-y-3" initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} variants={{ show: { transition: { staggerChildren: reduce ? 0 : 0.06 } } }}>
      {COMPAT_LABELS.map(([k, label, w]) => {
        const v = compat[k] as number;
        const band = bandLabel(v);
        return (
          <motion.div key={k} variants={{ hidden: { opacity: 0, y: reduce ? 0 : 6 }, show: { opacity: 1, y: 0 } }}>
            <div className="mb-1 flex items-baseline justify-between gap-2 text-sm">
              <span className="min-w-0 truncate text-muted-foreground">{label} <span className="text-xs opacity-60">· {w}%</span></span>
              <span className="flex shrink-0 items-center gap-2">
                {band && <span className={cn('rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide', v >= 60 ? 'bg-accent/20 text-emerald-800' : 'bg-amber-100 text-amber-800')}>{band}</span>}
                <span className="font-semibold tabular-nums">{v}%</span>
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-secondary">
              <motion.div className={cn('h-full origin-left rounded-full', v >= 70 ? 'bg-gradient-to-r from-accent to-primary' : v >= 45 ? 'bg-primary/60' : 'bg-destructive/70')}
                style={{ width: `${v}%` }} variants={{ hidden: { scaleX: reduce ? 1 : 0 }, show: { scaleX: 1, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } }} />
            </div>
          </motion.div>
        );
      })}
    </motion.div>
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
