import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Progress } from '@project/components/ui/progress';
import { Logo } from '../../components/Logo';
import { AboutStep, EMPTY_PROFILE, LifestyleStep, PreferencesStep, validateProfile, type Errors } from '../../components/ProfileForm';
import { profileSchema, saveProfile } from '../../lib/profile.functions';

export const Route = createFileRoute('/_app/onboarding')({
  head: () => ({ meta: [{ title: 'Set up your profile · Flatmate' }] }),
  component: Onboarding,
});

const STEPS = [
  { title: 'Create your profile', sub: 'The basics people see first.', keys: ['name', 'age', 'occupation', 'city', 'photoUrl'] },
  { title: 'Tell us how you live', sub: 'Honest answers lead to better matches.', keys: [] },
  { title: 'Budget & preferences', sub: 'Where, when and with whom.', keys: ['budgetMin', 'budgetMax'] },
];

function Onboarding() {
  const { user } = Route.useRouteContext();
  const [step, setStep] = useState(0);
  const [value, setValue] = useState({ ...EMPTY_PROFILE, name: [user.firstName, user.lastName].filter(Boolean).join(' '), photoUrl: user.image ?? '' });
  const [errors, setErrors] = useState<Errors>({});
  const qc = useQueryClient();
  const navigate = useNavigate();
  const save = useMutation({
    mutationFn: () => saveProfile({ data: value }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['profiles'] });
      toast.success('Welcome to Flatmate!');
      navigate({ to: '/discover' });
    },
    onError: e => toast.error(e.message),
  });

  const next = () => {
    const all = validateProfile(value, profileSchema);
    const stepErrs = Object.fromEntries(Object.entries(all).filter(([k]) => STEPS[step]!.keys.includes(k)));
    setErrors(stepErrs);
    if (Object.keys(stepErrs).length) return;
    if (step < 2) return setStep(step + 1);
    if (Object.keys(all).length) { setErrors(all); toast.error('Please check the earlier steps'); return; }
    save.mutate();
  };
  const props = { value, onChange: setValue, errors };
  const s = STEPS[step]!;

  return (
    <div className="min-h-dvh bg-background">
      <div className="mx-auto max-w-2xl px-4 pb-32 pt-6">
        <Logo />
        <Progress value={((step + 1) / 3) * 100} className="mt-6 h-1.5" />
        <p className="mt-6 text-sm font-semibold text-muted-foreground">Step {step + 1} of 3</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight">{s.title}</h1>
        <p className="mt-1 text-muted-foreground">{s.sub}</p>
        <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="mt-8">
          {step === 0 && <AboutStep {...props} />}
          {step === 1 && <LifestyleStep {...props} />}
          {step === 2 && <PreferencesStep {...props} />}
        </motion.div>
      </div>
      <div className="fixed inset-x-0 bottom-0 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        <div className="mx-auto flex max-w-2xl justify-between gap-3 px-4 py-3">
          <Button variant="ghost" size="lg" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="mr-1 h-4 w-4" />Back</Button>
          <Button size="lg" className="rounded-full px-8" onClick={next} disabled={save.isPending}>
            {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : step < 2 ? <>Continue<ArrowRight className="ml-1 h-4 w-4" /></> : 'Start discovering'}
          </Button>
        </div>
      </div>
    </div>
  );
}
