import { useState, type ReactNode } from 'react';
import { Camera, Loader2 } from 'lucide-react';
import { useUpload } from 'zitejs/upload';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Input } from '@project/components/ui/input';
import { Textarea } from '@project/components/ui/textarea';
import { Label } from '@project/components/ui/label';
import { Slider } from '@project/components/ui/slider';
import { DatePicker } from '@project/components/ui/date-picker';
import type { ProfileInput } from '../lib/profile.functions';

export type Errors = Partial<Record<keyof ProfileInput, string>>;
type Props = { value: ProfileInput; onChange: (v: ProfileInput) => void; errors: Errors };

export const EMPTY_PROFILE: ProfileInput = {
  name: '', age: 22, gender: 'Female', occupation: '', city: '', area: '', budgetMin: 8000, budgetMax: 15000,
  moveInDate: null, bio: '', photoUrl: '', cleanliness: 4, sleepSchedule: 'Flexible', cooking: 'Sometimes',
  diet: 'Vegetarian', smoking: 'Never', drinking: 'Never', guests: 3, noiseTolerance: 3, privacy: 3, choreSharing: 4,
  preferredGender: 'Any', accommodation: 'Either', interests: [],
};

export function Field({ label, error, children, hint }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold">{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-xs font-medium text-destructive">{error}</p>}
    </div>
  );
}

export function Chips<T extends string>({ options, value, onChange }: { options: readonly T[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button key={o} type="button" onClick={() => onChange(o)}
          className={cn('rounded-full border px-4 py-2 text-sm font-semibold transition-colors', value === o ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}>
          {o}
        </button>
      ))}
    </div>
  );
}

function Scale({ label, low, high, value, onChange }: { label: string; low: string; high: string; value: number; onChange: (n: number) => void }) {
  return (
    <div className="space-y-3 rounded-2xl border bg-card p-4">
      <div className="flex justify-between"><span className="text-sm font-semibold">{label}</span><span className="text-sm font-bold text-primary">{value}/5</span></div>
      <Slider min={1} max={5} step={1} value={[value]} onValueChange={v => onChange(v[0] ?? value)} />
      <div className="flex justify-between text-xs text-muted-foreground"><span>{low}</span><span>{high}</span></div>
    </div>
  );
}

export function AboutStep({ value: v, onChange, errors }: Props) {
  const set = <K extends keyof ProfileInput>(k: K, x: ProfileInput[K]) => onChange({ ...v, [k]: x });
  const { upload, isUploading } = useUpload();
  const onFile = async (f?: File) => {
    if (!f) return;
    try { set('photoUrl', (await upload(f)).url); } catch { toast.error('Upload failed, try another photo'); }
  };
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <label className="relative grid h-24 w-24 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-3xl border-2 border-dashed bg-muted">
          {v.photoUrl ? <img src={v.photoUrl} alt="" className="h-full w-full object-cover" /> : isUploading ? <Loader2 className="animate-spin" /> : <Camera className="text-muted-foreground" />}
          <input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} disabled={isUploading} />
        </label>
        <div className="text-sm">
          <p className="font-semibold">Profile photo</p>
          <p className="text-muted-foreground">A clear, friendly photo helps people feel comfortable.</p>
          {errors.photoUrl && <p className="mt-1 text-xs font-medium text-destructive">{errors.photoUrl}</p>}
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" error={errors.name}><Input value={v.name} onChange={e => set('name', e.target.value)} placeholder="Ananya Rao" /></Field>
        <Field label="Age" error={errors.age}><Input type="number" value={v.age} onChange={e => set('age', Number(e.target.value))} /></Field>
        <Field label="Occupation" error={errors.occupation}><Input value={v.occupation} onChange={e => set('occupation', e.target.value)} placeholder="Software engineer, student…" /></Field>
        <Field label="Gender"><Chips options={['Female', 'Male', 'Non-binary'] as const} value={v.gender} onChange={x => set('gender', x)} /></Field>
        <Field label="City" error={errors.city}><Input value={v.city} onChange={e => set('city', e.target.value)} placeholder="Bengaluru" /></Field>
        <Field label="Preferred area"><Input value={v.area} onChange={e => set('area', e.target.value)} placeholder="Koramangala" /></Field>
      </div>
      <Field label="About you" hint="What's a typical day like? What makes a home feel good to you?">
        <Textarea rows={4} value={v.bio} onChange={e => set('bio', e.target.value)} maxLength={500} />
      </Field>
    </div>
  );
}

export function LifestyleStep({ value: v, onChange }: Props) {
  const set = <K extends keyof ProfileInput>(k: K, x: ProfileInput[K]) => onChange({ ...v, [k]: x });
  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Scale label="Cleanliness" low="Relaxed" high="Spotless" value={v.cleanliness} onChange={n => set('cleanliness', n)} />
        <Scale label="Sharing chores" low="Minimal" high="Fully shared" value={v.choreSharing} onChange={n => set('choreSharing', n)} />
        <Scale label="Guests over" low="Rarely" high="Often" value={v.guests} onChange={n => set('guests', n)} />
        <Scale label="Noise tolerance" low="Need quiet" high="Don't mind" value={v.noiseTolerance} onChange={n => set('noiseTolerance', n)} />
        <Scale label="Need for privacy" low="Very social" high="Very private" value={v.privacy} onChange={n => set('privacy', n)} />
      </div>
      <Field label="Sleep schedule"><Chips options={['Early bird', 'Flexible', 'Night owl'] as const} value={v.sleepSchedule} onChange={x => set('sleepSchedule', x)} /></Field>
      <Field label="Cooking"><Chips options={['Daily', 'Sometimes', 'Rarely'] as const} value={v.cooking} onChange={x => set('cooking', x)} /></Field>
      <Field label="Food preference"><Chips options={['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan'] as const} value={v.diet} onChange={x => set('diet', x)} /></Field>
      <Field label="Smoking"><Chips options={['Never', 'Outside only', 'Yes'] as const} value={v.smoking} onChange={x => set('smoking', x)} /></Field>
      <Field label="Drinking"><Chips options={['Never', 'Socially', 'Regularly'] as const} value={v.drinking} onChange={x => set('drinking', x)} /></Field>
    </div>
  );
}

export function PreferencesStep({ value: v, onChange, errors }: Props) {
  const set = <K extends keyof ProfileInput>(k: K, x: ProfileInput[K]) => onChange({ ...v, [k]: x });
  const [tag, setTag] = useState('');
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Budget from (₹/month)" error={errors.budgetMin}><Input type="number" value={v.budgetMin} onChange={e => set('budgetMin', Number(e.target.value))} /></Field>
        <Field label="Budget up to (₹/month)" error={errors.budgetMax}><Input type="number" value={v.budgetMax} onChange={e => set('budgetMax', Number(e.target.value))} /></Field>
      </div>
      <Field label="Move-in date">
        <DatePicker value={v.moveInDate ? new Date(v.moveInDate + 'T00:00') : undefined}
          onChange={d => set('moveInDate', d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null)} />
      </Field>
      <Field label="Accommodation"><Chips options={['Have a flat', 'Looking for a flat', 'Either'] as const} value={v.accommodation} onChange={x => set('accommodation', x)} /></Field>
      <Field label="Preferred flatmate gender"><Chips options={['Any', 'Female', 'Male'] as const} value={v.preferredGender} onChange={x => set('preferredGender', x)} /></Field>
      <Field label="Interests" hint="Press Enter to add (up to 10)">
        <Input value={tag} onChange={e => setTag(e.target.value)} placeholder="Cooking, trekking, music…"
          onKeyDown={e => {
            if (e.key !== 'Enter' || !tag.trim()) return;
            e.preventDefault();
            if (v.interests.length < 10 && !v.interests.includes(tag.trim())) set('interests', [...v.interests, tag.trim()]);
            setTag('');
          }} />
        <div className="flex flex-wrap gap-2 pt-1">
          {v.interests.map(i => (
            <button key={i} type="button" onClick={() => set('interests', v.interests.filter(x => x !== i))} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
              {i} ×
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

export function validateProfile(v: ProfileInput, schema: { safeParse: (x: unknown) => { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } } }): Errors {
  const r = schema.safeParse(v);
  if (r.success) return {};
  const out: Errors = {};
  for (const i of r.error?.issues ?? []) out[i.path[0] as keyof ProfileInput] ??= i.message;
  return out;
}
