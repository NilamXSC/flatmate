import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Loader2, Pencil, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';
import { Checkbox } from '@project/components/ui/checkbox';
import { Logo } from '../../components/Logo';
import { ProfileDetail } from '../../components/ProfileDetail';
import { fromMe, STEPS, validateProfile, type Errors } from '../../components/form/steps';
import { profileSchema, saveProfile, type ProfileInput } from '../../lib/profile.functions';
import { ageFromDob } from '../../lib/details';
import { meQuery } from '../../lib/queries';
import type { ProfileView } from '../../lib/types';

export const Route = createFileRoute('/_app/onboarding')({
  head: () => ({ meta: [{ title: 'Your profile · Flatmate' }] }),
  validateSearch: z.object({ step: z.number().int().min(0).max(6).optional() }),
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: Onboarding,
});

const REVIEW = STEPS.length;

function Onboarding() {
  const { user } = Route.useRouteContext();
  const { data: me } = useSuspenseQuery(meQuery);
  const search = Route.useSearch();
  const [step, setStep] = useState(search.step ?? 0);
  const [value, setValue] = useState<ProfileInput>(() =>
    fromMe(me, { name: [user.firstName, user.lastName].filter(Boolean).join(' '), photoUrl: user.image ?? '' }),
  );
  const [errors, setErrors] = useState<Errors>({});
  const [terms, setTerms] = useState(!!me);
  const [dir, setDir] = useState(1);
  const reduce = useReducedMotion();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const top = useRef<HTMLDivElement>(null);
  const isNew = !me;

  const save = useMutation({
    mutationFn: (publish: boolean) => saveProfile({ data: { profile: value, publish, acceptTerms: terms } }),
    onSuccess: async (_r, publish) => {
      await qc.invalidateQueries({ queryKey: ['profiles'] });
      if (publish) {
        toast.success(isNew || me?.published === false ? 'Your profile is live! 🎉' : 'Profile updated');
        navigate({ to: isNew || me?.published === false ? '/discover' : '/profile' });
      }
    },
    onError: e => toast.error(e.message),
  });

  const go = (to: number) => {
    setDir(to > step ? 1 : -1);
    setStep(to);
    top.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };
  const next = () => {
    if (step < REVIEW) {
      const all = validateProfile(value, profileSchema);
      const keys: readonly string[] = STEPS[step]!.keys;
      const stepErrs = Object.fromEntries(Object.entries(all).filter(([k]) => keys.includes(k)));
      setErrors(stepErrs);
      if (Object.keys(stepErrs).length) return toast.error('Please complete the highlighted fields');
      if (step === 0 && !terms) return toast.error('Please accept the terms and privacy notice');
      if (terms) save.mutate(false); // autosave draft between steps
      return go(step + 1);
    }
    const all = validateProfile(value, profileSchema);
    setErrors(all);
    const bad = STEPS.findIndex(s => (s.keys as readonly string[]).some(k => all[k]));
    if (bad >= 0) { toast.error('A required answer is missing'); return go(bad); }
    save.mutate(true);
  };
  const saveDraft = () => {
    if (!terms) return toast.error('Please accept the terms first');
    save.mutate(false, { onSuccess: () => toast.success('Draft saved — finish any time') });
  };

  const pct = Math.round((step / REVIEW) * 100);
  const S = step < REVIEW ? STEPS[step]! : null;

  return (
    <div className="min-h-dvh bg-background" ref={top}>
      <header className="sticky top-0 z-20 border-b bg-background/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <Logo />
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={saveDraft} disabled={save.isPending}><Save className="mr-1.5 h-4 w-4" />Save draft</Button>
            {!isNew && <Button asChild variant="ghost" size="icon" aria-label="Close"><Link to="/profile"><X className="h-5 w-5" /></Link></Button>}
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-4 pb-3">
          <div className="hidden gap-1 sm:flex">
            {[...STEPS.map(s => s.short), 'Review'].map((label, i) => (
              <button key={label} onClick={() => (i < step || !isNew) && go(i)} className={cn('flex-1 rounded-full px-2 py-1 text-xs font-semibold transition-colors', i === step ? 'bg-primary text-primary-foreground' : i < step ? 'bg-secondary text-primary' : 'text-muted-foreground')}>
                {i < step && <Check className="mr-1 inline h-3 w-3" />}{label}
              </button>
            ))}
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-secondary sm:hidden" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${pct}% complete`}>
            <motion.div className="h-full rounded-full bg-gradient-to-r from-accent to-primary" initial={false} animate={{ width: `${Math.max(pct, 4)}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
          </div>
        </div>
      </header>

      <main className="mx-auto min-w-0 max-w-3xl overflow-x-clip px-4 pb-40 pt-6">
        <p className="text-sm font-semibold text-muted-foreground">Step {step + 1} of {REVIEW + 1} · {pct}% complete</p>
        <motion.h1 key={`t${step}`} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-1 font-serif text-[clamp(1.75rem,6vw,2.25rem)] font-semibold tracking-tight">{S ? S.title : 'Review your profile'}</motion.h1>
        <p className="mt-1 text-muted-foreground">{S ? S.sub : 'This is how others will see you. Edit any section before publishing.'}</p>
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div key={step} initial={reduce ? { opacity: 0 } : { opacity: 0, x: 40 * dir }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: -40 * dir }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }} className="mt-8">
            {S ? <S.C value={value} onChange={setValue} errors={errors} /> : <Review value={value} onEdit={go} />}
          </motion.div>
        </AnimatePresence>
        {step === 0 && isNew && (
          <label className="mt-8 flex items-start gap-3 rounded-2xl border bg-card p-4 text-sm">
            <Checkbox checked={terms} onCheckedChange={c => setTerms(c === true)} className="mt-0.5" />
            <span>I agree to Flatmate's Terms and Privacy Notice, and consent to my profile answers being used to calculate compatibility with other members.</span>
          </label>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-3xl justify-between gap-3 px-4 py-3">
          <Button variant="ghost" size="lg" disabled={step === 0} onClick={() => go(step - 1)}><ArrowLeft className="mr-1 h-4 w-4" />Back</Button>
          <Button size="lg" className="pressable min-w-0 rounded-full px-6 sm:px-8" onClick={next} disabled={save.isPending && step === REVIEW}>
            {save.isPending && step === REVIEW ? <Loader2 className="h-4 w-4 animate-spin" /> : step < REVIEW ? <>Save & continue<ArrowRight className="ml-1 h-4 w-4" /></> : isNew || me?.published === false ? 'Publish My Profile' : 'Save changes'}
          </Button>
        </div>
      </div>
    </div>
  );
}

function Review({ value, onEdit }: { value: ProfileInput; onEdit: (i: number) => void }) {
  const preview: ProfileView = {
    ...value, id: 'preview', age: ageFromDob(value.dateOfBirth), isDemo: false, verifiedBadges: [], lastActiveAt: null, photoHidden: false,
    details: value.details,
  };
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        {STEPS.map((s, i) => (
          <Button key={s.id} variant="outline" size="sm" className="rounded-full" onClick={() => onEdit(i)}><Pencil className="mr-1.5 h-3.5 w-3.5" />{s.short}</Button>
        ))}
      </div>
      <ProfileDetail p={preview} self />
      <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">Your date of birth, food allergies and verification documents are never shown to other members. You can pause your profile from Settings at any time.</p>
    </div>
  );
}
