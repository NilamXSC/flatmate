import type { ReactNode } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Label } from '@project/components/ui/label';
import { Slider } from '@project/components/ui/slider';
import { Textarea } from '@project/components/ui/textarea';

export function Field({ label, error, children, hint, optional, id }: { label: string; error?: string; hint?: string; optional?: boolean; id?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-sm font-semibold">
        {label} {optional && <span className="font-normal text-muted-foreground">(optional)</span>}
      </Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p role="alert" className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

const chip = (on: boolean) =>
  cn(
    'min-h-11 rounded-full border px-4 py-2 text-sm font-semibold transition-all duration-200 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
    on ? 'border-primary bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-[1.02]' : 'bg-card hover:border-primary/40 hover:bg-muted',
  );

export function Chips<T extends string>({ options, value, onChange, label }: { options: readonly T[]; value?: T; onChange: (v: T) => void; label?: string }) {
  return (
    <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={label}>
      {options.map(o => (
        <button key={o} type="button" role="radio" aria-checked={value === o} onClick={() => onChange(o)} className={chip(value === o)}>{o}</button>
      ))}
    </div>
  );
}

export function MultiChips({ options, value = [], onChange, max = 12 }: { options: readonly string[]; value?: string[]; onChange: (v: string[]) => void; max?: number }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on} className={chip(on)}
            onClick={() => onChange(on ? value.filter(x => x !== o) : value.length < max ? [...value, o] : value)}>
            {on && <Check className="-ml-1 mr-1 inline h-3.5 w-3.5" />}{o}
          </button>
        );
      })}
    </div>
  );
}

export function YesNo({ value, onChange, yes = 'Yes', no = 'No' }: { value?: boolean; onChange: (v: boolean) => void; yes?: string; no?: string }) {
  return (
    <div className="flex gap-2">
      <button type="button" aria-pressed={value === true} className={chip(value === true)} onClick={() => onChange(true)}>{yes}</button>
      <button type="button" aria-pressed={value === false} className={chip(value === false)} onClick={() => onChange(false)}>{no}</button>
    </div>
  );
}

export function Scale({ label, low, high, value, onChange }: { label: string; low: string; high: string; value?: number; onChange: (n: number) => void }) {
  const v = value ?? 3;
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex justify-between gap-2"><span className="text-sm font-semibold">{label}</span><span className="text-sm font-bold text-primary">{value ? `${v}/5` : '—'}</span></div>
      <Slider min={1} max={5} step={1} value={[v]} onValueChange={x => onChange(x[0] ?? v)} aria-label={label} />
      <div className="flex justify-between text-xs text-muted-foreground"><span>{low}</span><span>{high}</span></div>
    </div>
  );
}

export function Question({ label, children, optional }: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-2.5 rounded-2xl border bg-card p-4">
      <p className="text-sm font-semibold">{label} {optional && <span className="font-normal text-muted-foreground">(optional)</span>}</p>
      {children}
    </div>
  );
}

export function TextQ({ label, value, onChange, rows = 2, max = 300, hint }: { label: string; value?: string; onChange: (v: string) => void; rows?: number; max?: number; hint?: string }) {
  return (
    <Question label={label} optional>
      <Textarea rows={rows} value={value ?? ''} maxLength={max} onChange={e => onChange(e.target.value)} />
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </Question>
  );
}

export const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="space-y-3">
    <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{title}</h3>
    {children}
  </section>
);
