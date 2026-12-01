import { useEffect, useState } from 'react';
import { useDebounce } from 'use-debounce';
import { AtSign, Camera, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { useUpload } from 'zitejs/upload';
import { toast } from 'sonner';
import { Input } from '@project/components/ui/input';
import { Textarea } from '@project/components/ui/textarea';
import { DatePicker } from '@project/components/ui/date-picker';
import { checkUsername, type ProfileInput } from '../../lib/profile.functions';
import { ageFromDob, AMENITIES, CHORES, usernameProblem, type Details } from '../../lib/details';
import { Chips, Field, MultiChips, Question, Scale, Section, TextQ, YesNo } from './primitives';

export type Errors = Partial<Record<string, string>>;
export type StepProps = { value: ProfileInput; onChange: (v: ProfileInput) => void; errors: Errors };

export const EMPTY_PROFILE: ProfileInput = {
  name: '', username: '', dateOfBirth: '', gender: 'Female', occupation: '', city: '', area: '', budgetMin: 7000, budgetMax: 12000,
  moveInDate: null, bio: '', photoUrl: '', cleanliness: 4, sleepSchedule: 'Flexible', cooking: 'Sometimes',
  diet: 'Vegetarian', smoking: 'Never', drinking: 'Never', guests: 3, noiseTolerance: 3, privacy: 3, choreSharing: 4,
  preferredGender: 'Any', accommodation: 'Either', interests: [], details: {},
};

const toIso = (d?: Date) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` : null);
const fromIso = (s?: string | null) => (s ? new Date(s + 'T00:00') : undefined);

function useSetters({ value: v, onChange }: StepProps) {
  const set = <K extends keyof ProfileInput>(k: K, x: ProfileInput[K]) => onChange({ ...v, [k]: x });
  const setD = <K extends keyof Details>(k: K, x: Details[K]) => onChange({ ...v, details: { ...v.details, [k]: x } });
  return { v, d: v.details, set, setD };
}

function UsernameField({ value, onChange, error }: { value: string; onChange: (v: string) => void; error?: string }) {
  const [debounced] = useDebounce(value, 400);
  const [state, setState] = useState<{ status: 'idle' | 'checking' | 'ok' | 'bad'; msg: string }>({ status: 'idle', msg: '' });
  useEffect(() => {
    if (!debounced) { setState({ status: 'idle', msg: '' }); return; }
    const problem = usernameProblem(debounced);
    if (problem) { setState({ status: 'bad', msg: problem }); return; }
    let live = true;
    setState({ status: 'checking', msg: 'Checking availability…' });
    checkUsername({ data: { username: debounced } })
      .then(r => live && setState({ status: r.ok ? 'ok' : 'bad', msg: r.message }))
      .catch(() => live && setState({ status: 'idle', msg: '' }));
    return () => { live = false; };
  }, [debounced]);
  const icon = state.status === 'checking' ? <Loader2 className="h-4 w-4 animate-spin" /> : state.status === 'ok' ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : state.status === 'bad' ? <XCircle className="h-4 w-4 text-destructive" /> : null;
  return (
    <Field label="Username" id="username" error={error && state.status !== 'ok' ? error : undefined}>
      <div className="relative">
        <AtSign className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input id="username" autoCapitalize="none" autoComplete="username" className="pl-9 pr-9" value={value} maxLength={20}
          onChange={e => onChange(e.target.value.toLowerCase().replace(/\s/g, ''))} placeholder="nilam_b" />
        <span className="absolute right-3 top-1/2 -translate-y-1/2">{icon}</span>
      </div>
      {state.msg && <p className={`text-xs font-medium ${state.status === 'ok' ? 'text-emerald-700' : state.status === 'bad' ? 'text-destructive' : 'text-muted-foreground'}`} aria-live="polite">{state.msg}</p>}
    </Field>
  );
}

function PhotoPicker({ url, onChange, error }: { url: string; onChange: (u: string) => void; error?: string }) {
  const { upload, isUploading } = useUpload();
  const onFile = async (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith('image/')) return toast.error('Please choose an image');
    if (f.size > 8 * 1024 * 1024) return toast.error('Image must be under 8 MB');
    try { onChange((await upload(f)).url); } catch { toast.error('Upload failed, try another photo'); }
  };
  return (
    <div className="flex items-center gap-4">
      <label className="relative grid h-24 w-24 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-3xl border-2 border-dashed bg-muted focus-within:ring-2 focus-within:ring-ring">
        {url ? <img src={url} alt="Your profile" className="h-full w-full object-cover" /> : isUploading ? <Loader2 className="animate-spin" /> : <Camera className="text-muted-foreground" />}
        <input type="file" accept="image/*" className="sr-only" aria-label="Upload profile photo" onChange={e => onFile(e.target.files?.[0])} disabled={isUploading} />
      </label>
      <div className="text-sm">
        <p className="font-semibold">Profile photograph</p>
        <p className="text-muted-foreground">A clear, friendly photo of your face. Tap to {url ? 'change' : 'upload'}.</p>
        {error && <p className="mt-1 text-xs font-medium text-destructive">{error}</p>}
      </div>
    </div>
  );
}

export function PersonalStep(p: StepProps) {
  const { v, d, set, setD } = useSetters(p);
  const age = ageFromDob(v.dateOfBirth);
  return (
    <div className="space-y-6">
      <PhotoPicker url={v.photoUrl} onChange={u => set('photoUrl', u)} error={p.errors.photoUrl} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" id="name" error={p.errors.name}><Input id="name" autoComplete="name" value={v.name} onChange={e => set('name', e.target.value)} /></Field>
        <UsernameField value={v.username} onChange={u => set('username', u)} error={p.errors.username} />
        <Field label="Date of birth" error={p.errors.dateOfBirth} hint={age !== null ? `You're ${age}. Only your age is shown — never your date of birth.` : 'Never shown publicly.'}>
          <DatePicker value={fromIso(v.dateOfBirth)} onChange={x => set('dateOfBirth', toIso(x) ?? '')} />
        </Field>
        <Field label="Gender"><Chips options={['Female', 'Male', 'Non-binary'] as const} value={v.gender} onChange={x => set('gender', x)} /></Field>
        <Field label="Pronouns" optional><Input value={d.pronouns ?? ''} maxLength={30} onChange={e => setD('pronouns', e.target.value)} placeholder="she/her" /></Field>
        <Field label="Preferred language" optional><Input value={d.language ?? ''} onChange={e => setD('language', e.target.value)} placeholder="English, Hindi, Assamese" /></Field>
        <Field label="Occupation" id="occ" error={p.errors.occupation}><Input id="occ" value={v.occupation} onChange={e => set('occupation', e.target.value)} placeholder="Software engineer, M.Sc student…" /></Field>
        <Field label="I am a"><Chips options={['Student', 'Professional', 'Freelancer'] as const} value={d.occupationType} onChange={x => setD('occupationType', x)} /></Field>
        <Field label="Education" optional><Input value={d.education ?? ''} onChange={e => setD('education', e.target.value)} placeholder="B.Tech, Computer Science" /></Field>
        <Field label="College / university / company" optional><Input value={d.institution ?? ''} onChange={e => setD('institution', e.target.value)} /></Field>
        <Field label="City" id="city" error={p.errors.city}><Input id="city" autoComplete="address-level2" value={v.city} onChange={e => set('city', e.target.value)} placeholder="Guwahati" /></Field>
        <Field label="Current locality" optional hint="Neighbourhood only — never your exact address."><Input value={v.area} onChange={e => set('area', e.target.value)} placeholder="Six Mile" /></Field>
      </div>
      <Field label="Short biography" optional hint={`${v.bio.length}/500`}>
        <Textarea rows={4} value={v.bio} maxLength={500} onChange={e => set('bio', e.target.value)} placeholder="What's a typical day like? What makes a home feel good to you?" />
      </Field>
    </div>
  );
}

export function AccommodationStep(p: StepProps) {
  const { v, d, set, setD } = useSetters(p);
  const [loc, setLoc] = useState('');
  return (
    <div className="space-y-6">
      <Section title="What you're looking for">
        <Chips options={['Have a flat', 'Looking for a flat', 'Either'] as const} value={v.accommodation} onChange={x => set('accommodation', x)} />
        <Question label="Current accommodation status" optional>
          <Chips options={['Living with family', 'Renting alone', 'Renting with others', 'Hostel / PG', 'Relocating'] as const} value={d.currentStatus} onChange={x => setD('currentStatus', x)} />
        </Question>
      </Section>
      <Section title="Location">
        <Field label="Preferred localities" optional hint="Press Enter to add (up to 8)">
          <Input value={loc} onChange={e => setLoc(e.target.value)} placeholder="Beltola, Ganeshguri…" onKeyDown={e => {
            if (e.key !== 'Enter' || !loc.trim()) return;
            e.preventDefault();
            const cur = d.localities ?? [];
            if (cur.length < 8 && !cur.includes(loc.trim())) setD('localities', [...cur, loc.trim()]);
            setLoc('');
          }} />
          <div className="flex flex-wrap gap-2 pt-1">{(d.localities ?? []).map(l => (
            <button key={l} type="button" aria-label={`Remove ${l}`} onClick={() => setD('localities', d.localities?.filter(x => x !== l))} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{l} ×</button>
          ))}</div>
        </Field>
      </Section>
      <Section title="Budget">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Rent from (₹/month)" error={p.errors.budgetMin}><Input type="number" inputMode="numeric" value={v.budgetMin} onChange={e => set('budgetMin', Number(e.target.value))} /></Field>
          <Field label="Rent up to (₹/month)" error={p.errors.budgetMax}><Input type="number" inputMode="numeric" value={v.budgetMax} onChange={e => set('budgetMax', Number(e.target.value))} /></Field>
          <Field label="Security deposit budget (₹)" optional><Input type="number" inputMode="numeric" value={d.deposit ?? ''} onChange={e => setD('deposit', e.target.value ? Number(e.target.value) : undefined)} /></Field>
        </div>
      </Section>
      <Section title="The place">
        <div className="grid gap-3 md:grid-cols-2">
          <Question label="Room type"><Chips options={['Private room', 'Shared room'] as const} value={d.roomType} onChange={x => setD('roomType', x)} /></Question>
          <Question label="Flat type"><Chips options={['Entire flat', 'Shared flat'] as const} value={d.flatType} onChange={x => setD('flatType', x)} /></Question>
          <Question label="Furnishing"><Chips options={['Furnished', 'Semi-furnished', 'Unfurnished', 'Any'] as const} value={d.furnishing} onChange={x => setD('furnishing', x)} /></Question>
          <Question label="Expected duration"><Chips options={['Under 6 months', '6–12 months', '1 year+'] as const} value={d.duration} onChange={x => setD('duration', x)} /></Question>
        </div>
        <Field label="Move-in date"><DatePicker value={fromIso(v.moveInDate)} onChange={x => set('moveInDate', toIso(x))} /></Field>
        <Question label="Preferred amenities" optional><MultiChips options={AMENITIES} value={d.amenities} onChange={x => setD('amenities', x)} /></Question>
      </Section>
    </div>
  );
}

export function LifestyleStep(p: StepProps) {
  const { v, d, set, setD } = useSetters(p);
  return (
    <div className="space-y-8">
      <Section title="Daily routine">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="I usually wake up at"><Input type="time" value={d.wakeTime ?? ''} onChange={e => setD('wakeTime', e.target.value)} /></Field>
          <Field label="I usually sleep at"><Input type="time" value={d.sleepTime ?? ''} onChange={e => setD('sleepTime', e.target.value)} /></Field>
        </div>
        <Question label="Morning person or night owl?"><Chips options={['Early bird', 'Flexible', 'Night owl'] as const} value={v.sleepSchedule} onChange={x => set('sleepSchedule', x)} /></Question>
        <Question label="Do you work or study from home?"><Chips options={['Yes', 'Hybrid', 'No'] as const} value={d.wfh} onChange={x => setD('wfh', x)} /></Question>
        <Scale label="How often is your schedule irregular?" low="Never" high="Very often" value={d.irregular} onChange={n => setD('irregular', n)} />
      </Section>
      <Section title="Cleanliness">
        <div className="grid gap-3 md:grid-cols-2">
          <Scale label="How clean do you consider yourself?" low="Relaxed" high="Spotless" value={v.cleanliness} onChange={n => set('cleanliness', n)} />
          <Scale label="Is it okay to leave things around?" low="Not at all" high="Totally fine" value={d.clutterOk} onChange={n => setD('clutterOk', n)} />
          <Scale label="Bathroom cleanliness matters…" low="A little" high="A lot" value={d.bathroomImportance} onChange={n => setD('bathroomImportance', n)} />
          <Question label="Common spaces should be cleaned"><Chips options={['Daily', 'Twice a week', 'Weekly', 'When needed'] as const} value={d.commonCleaning} onChange={x => setD('commonCleaning', x)} /></Question>
        </div>
        <Question label="Do you wash dishes immediately?"><YesNo value={d.dishesImmediately} onChange={x => setD('dishesImmediately', x)} no="Later is fine" /></Question>
      </Section>
      <Section title="Social habits">
        <div className="grid gap-3 md:grid-cols-2">
          <Scale label="How often do you invite friends?" low="Rarely" high="Often" value={v.guests} onChange={n => set('guests', n)} />
          <Scale label="Noise tolerance" low="Need a quiet home" high="Don't mind noise" value={v.noiseTolerance} onChange={n => set('noiseTolerance', n)} />
        </div>
        <Question label="Hosting gatherings / occasional parties"><Chips options={['Never', 'Occasionally', 'Often'] as const} value={d.parties} onChange={x => setD('parties', x)} /></Question>
        <Question label="Overnight guests"><Chips options={['Not okay', 'With notice', 'Fine'] as const} value={d.overnightGuests} onChange={x => setD('overnightGuests', x)} /></Question>
      </Section>
      <Section title="Food & cooking">
        <Question label="Food preference"><Chips options={['Vegetarian', 'Eggetarian', 'Non-vegetarian', 'Vegan', 'No preference'] as const} value={v.diet} onChange={x => set('diet', x)} /></Question>
        <Question label="How often do you cook?"><Chips options={['Daily', 'Sometimes', 'Rarely'] as const} value={v.cooking} onChange={x => set('cooking', x)} /></Question>
        <div className="grid gap-3 md:grid-cols-2">
          <Question label="Do you prefer shared cooking?"><YesNo value={d.sharedCooking} onChange={x => setD('sharedCooking', x)} /></Question>
          <Question label="Comfortable sharing kitchen supplies?"><YesNo value={d.shareSupplies} onChange={x => setD('shareSupplies', x)} /></Question>
        </div>
        <Field label="Food allergies or restrictions" optional hint="Private — only you can see this."><Input value={d.allergies ?? ''} maxLength={200} onChange={e => setD('allergies', e.target.value)} /></Field>
      </Section>
      <Section title="Smoking & alcohol">
        <div className="grid gap-3 md:grid-cols-2">
          <Question label="Do you smoke?"><Chips options={['Never', 'Outside only', 'Yes'] as const} value={v.smoking} onChange={x => set('smoking', x)} /></Question>
          <Question label="Comfortable living with a smoker?"><YesNo value={d.okWithSmoker} onChange={x => setD('okWithSmoker', x)} /></Question>
          <Question label="Do you drink alcohol?"><Chips options={['Never', 'Socially', 'Regularly'] as const} value={v.drinking} onChange={x => set('drinking', x)} /></Question>
          <Question label="Okay with alcohol at home?"><YesNo value={d.alcoholAtHome} onChange={x => setD('alcoholAtHome', x)} /></Question>
        </div>
      </Section>
      <Section title="Personal boundaries">
        <div className="grid gap-3 md:grid-cols-2">
          <Scale label="How much privacy do you prefer?" low="Very social" high="Very private" value={v.privacy} onChange={n => set('privacy', n)} />
          <Scale label="How important is quiet time?" low="Not much" high="Essential" value={d.quietTime} onChange={n => setD('quietTime', n)} />
          <Question label="Comfortable sharing belongings?"><YesNo value={d.shareBelongings} onChange={x => setD('shareBelongings', x)} /></Question>
          <Question label="Advance notice before guests arrive?"><YesNo value={d.guestNotice} onChange={x => setD('guestNotice', x)} yes="Please" no="Not needed" /></Question>
        </div>
        <Question label="How do you prefer resolving disagreements?"><Chips options={['Talk it out right away', 'Give it some time', 'Write it down calmly'] as const} value={d.conflictStyle} onChange={x => setD('conflictStyle', x)} /></Question>
      </Section>
    </div>
  );
}

export function HouseholdStep(p: StepProps) {
  const { v, d, set, setD } = useSetters(p);
  return (
    <div className="space-y-6">
      <Scale label="How willing are you to share chores?" low="Minimal" high="Fully shared" value={v.choreSharing} onChange={n => set('choreSharing', n)} />
      <Question label="How should responsibilities be divided?"><Chips options={['Equal rotation', 'By preference', 'Hire help & split cost'] as const} value={d.choreSplit} onChange={x => setD('choreSplit', x)} /></Question>
      <div className="grid gap-3 md:grid-cols-2">
        <Question label="Prefer a fixed chore schedule?"><YesNo value={d.choreSchedule} onChange={x => setD('choreSchedule', x)} /></Question>
        <Question label="Comfortable sharing grocery expenses?"><YesNo value={d.shareGroceries} onChange={x => setD('shareGroceries', x)} /></Question>
      </div>
      <Question label="Chores you're happy to take on"><MultiChips options={CHORES} value={d.chores} onChange={x => setD('chores', x)} /></Question>
      <div className="rounded-2xl border-2 border-primary/20 bg-secondary/50 p-4">
        <p className="text-sm font-bold text-primary">The Flatmate question</p>
        <p className="mb-2 mt-1 text-sm font-semibold">What household responsibility do you absolutely expect your flatmate to contribute to?</p>
        <Textarea rows={2} maxLength={200} value={d.choreMustHave ?? ''} onChange={e => setD('choreMustHave', e.target.value)} placeholder="e.g. Washing their own dishes the same day" />
      </div>
    </div>
  );
}

const REQS: [keyof Details, string][] = [
  ['reqNonSmoker', 'Non-smoker'], ['reqQuiet', 'Quiet environment'], ['reqLimitedGuests', 'Limited guests'],
  ['reqSharedCooking', 'Shared cooking'], ['reqClean', 'High cleanliness'], ['reqNoPets', 'No pets'],
];

export function ExpectationsStep(p: StepProps) {
  const { v, d, set, setD } = useSetters(p);
  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2">
        <Question label="Preferred flatmate gender"><Chips options={['Any', 'Female', 'Male'] as const} value={v.preferredGender} onChange={x => set('preferredGender', x)} /></Question>
        <Question label="Student or working?"><Chips options={['Any', 'Student', 'Professional'] as const} value={d.prefOccupation} onChange={x => setD('prefOccupation', x)} /></Question>
      </div>
      <Question label="Preferred age range" optional>
        <div className="flex items-center gap-2">
          <Input type="number" inputMode="numeric" className="w-24" value={d.prefAgeMin ?? ''} placeholder="18" onChange={e => setD('prefAgeMin', e.target.value ? Number(e.target.value) : undefined)} aria-label="Minimum age" />
          <span className="text-muted-foreground">to</span>
          <Input type="number" inputMode="numeric" className="w-24" value={d.prefAgeMax ?? ''} placeholder="40" onChange={e => setD('prefAgeMax', e.target.value ? Number(e.target.value) : undefined)} aria-label="Maximum age" />
        </div>
      </Question>
      <Question label="Pets"><Chips options={['Have pets', 'Love pets', 'No pets please'] as const} value={d.pets} onChange={x => setD('pets', x)} /></Question>
      <Section title="Lifestyle requirements">
        <p className="text-sm text-muted-foreground">“Must have” hides people who don't fit. “Prefer” only affects ranking. Unanswered means no preference.</p>
        <div className="divide-y rounded-2xl border bg-card">
          {REQS.map(([k, label]) => (
            <div key={k} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-sm font-semibold">{label}</span>
              <Chips options={['Must', 'Prefer', 'None'] as const} value={(d[k] as 'Must' | 'Prefer' | 'None' | undefined) ?? 'None'} onChange={x => setD(k, x as never)} label={label} />
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}

export function AboutYouStep(p: StepProps) {
  const { v, d, set, setD } = useSetters(p);
  const [tag, setTag] = useState('');
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <TextQ label="What does your ideal Sunday look like?" value={d.idealSunday} onChange={x => setD('idealSunday', x)} />
      <TextQ label="Conversations or quiet time?" value={d.talkOrQuiet} onChange={x => setD('talkOrQuiet', x)} />
      <TextQ label="One household habit you can't compromise on" value={d.nonNegotiable} onChange={x => setD('nonNegotiable', x)} />
      <TextQ label="What makes someone a great flatmate?" value={d.greatFlatmate} onChange={x => setD('greatFlatmate', x)} />
      <TextQ label="Your idea of a comfortable home" value={d.comfortableHome} onChange={x => setD('comfortableHome', x)} />
      <Question label="Organised or spontaneous?" optional><Chips options={['Organised', 'Spontaneous', 'A bit of both'] as const} value={d.organisedOrSpontaneous} onChange={x => setD('organisedOrSpontaneous', x)} /></Question>
      <div className="md:col-span-2"><TextQ label="Three things your future flatmate should know about you" value={d.threeThings} onChange={x => setD('threeThings', x)} rows={3} max={400} /></div>
      <div className="md:col-span-2">
        <Field label="Interests" optional hint="Press Enter to add (up to 10)">
          <Input value={tag} onChange={e => setTag(e.target.value)} placeholder="Cooking, trekking, music…" onKeyDown={e => {
            if (e.key !== 'Enter' || !tag.trim()) return;
            e.preventDefault();
            if (v.interests.length < 10 && !v.interests.includes(tag.trim())) set('interests', [...v.interests, tag.trim()]);
            setTag('');
          }} />
          <div className="flex flex-wrap gap-2 pt-1">{v.interests.map(i => (
            <button key={i} type="button" aria-label={`Remove ${i}`} onClick={() => set('interests', v.interests.filter(x => x !== i))} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{i} ×</button>
          ))}</div>
        </Field>
      </div>
    </div>
  );
}

export function validateProfile(v: ProfileInput, schema: { safeParse: (x: unknown) => { success: boolean; error?: { issues: { path: PropertyKey[]; message: string }[] } } }): Errors {
  const r = schema.safeParse(v);
  if (r.success) return {};
  const out: Errors = {};
  for (const i of r.error?.issues ?? []) out[String(i.path[0])] ??= i.message;
  return out;
}

export const STEPS = [
  { id: 'about', title: 'Personal information', short: 'You', sub: 'The basics people see first.', keys: ['name', 'username', 'dateOfBirth', 'occupation', 'city', 'photoUrl'], C: PersonalStep },
  { id: 'accommodation', title: 'Accommodation', short: 'Home', sub: 'Where, when and what kind of place.', keys: ['budgetMin', 'budgetMax'], C: AccommodationStep },
  { id: 'lifestyle', title: 'How you live', short: 'Lifestyle', sub: 'Honest answers lead to better matches.', keys: [], C: LifestyleStep },
  { id: 'household', title: 'Household responsibilities', short: 'Chores', sub: "The part most flatmate apps skip. We don't.", keys: [], C: HouseholdStep },
  { id: 'expectations', title: 'Flatmate expectations', short: 'Expectations', sub: 'Tell us what matters, and how much.', keys: [], C: ExpectationsStep },
  { id: 'about-you', title: 'About yourself', short: 'Story', sub: 'Optional, but these make profiles feel human.', keys: [], C: AboutYouStep },
] as const;

type MeLike = object;
/** Prefills the form from a saved profile, keeping only known fields. */
export function fromMe(me: MeLike | null | undefined, fallback: Partial<ProfileInput> = {}): ProfileInput {
  const out = { ...EMPTY_PROFILE, ...fallback } as Record<string, unknown>;
  const src = (me ?? {}) as Record<string, unknown>;
  for (const k of Object.keys(EMPTY_PROFILE)) if (src[k] !== undefined && src[k] !== null && src[k] !== '') out[k] = src[k];
  return out as ProfileInput;
}
