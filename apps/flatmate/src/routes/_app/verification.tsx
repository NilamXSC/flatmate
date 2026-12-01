import { createFileRoute } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, Camera, FileText, Home, Mail, ShieldCheck, Smartphone, UserCheck } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';
import { Switch } from '@project/components/ui/switch';
import { Skeleton } from '@project/components/ui/skeleton';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { SubmitDialog } from '../../components/verification/SubmitDialog';
import { verificationsQuery } from '../../lib/queries';
import { setVerificationVisibility, submitVerification, withdrawVerification, type Kind } from '../../lib/verification.functions';

export const Route = createFileRoute('/_app/verification')({
  head: () => ({ meta: [{ title: 'Trust & Verification · Flatmate' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(verificationsQuery),
  pendingComponent: () => <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map(i => <Skeleton key={i} className="h-44 rounded-3xl" />)}</div>,
  component: Verification,
});

const META: Record<Kind, { icon: typeof Mail; title: string; desc: string }> = {
  Email: { icon: Mail, title: 'Email', desc: 'Confirmed automatically when you sign in with the code we email you.' },
  Phone: { icon: Smartphone, title: 'Mobile number', desc: 'Indian mobile number, reviewed manually until an SMS OTP provider is connected.' },
  Identity: { icon: UserCheck, title: 'Identity document', desc: 'PAN, passport, voter ID, driving licence or optional Aadhaar.' },
  Address: { icon: Home, title: 'Address proof', desc: 'Utility bill, rental agreement or redacted bank statement. Never shown publicly.' },
  Selfie: { icon: Camera, title: 'Live selfie', desc: 'Taken with your camera to show you match your photos.' },
  Background: { icon: FileText, title: 'Background evidence', desc: 'Police verification certificate, tenant record or a reference.' },
};

const TONE: Record<string, string> = {
  Verified: 'bg-accent/25 text-emerald-800', Submitted: 'bg-secondary text-primary', 'Under Review': 'bg-amber-100 text-amber-800',
  Rejected: 'bg-destructive/10 text-destructive', 'Resubmission Required': 'bg-destructive/10 text-destructive', 'Not Started': 'bg-muted text-muted-foreground',
};
const LABEL: Record<string, string> = { Submitted: 'Submitted — awaiting manual review' };

function Verification() {
  const { data } = useSuspenseQuery(verificationsQuery);
  const [open, setOpen] = useState<Exclude<Kind, 'Email'> | null>(null);
  const [withdraw, setWithdraw] = useState<Kind | null>(null);
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ['verifications'] });
  const submit = useMutation({ mutationFn: submitVerification, onSuccess: () => { setOpen(null); toast.success('Submitted for manual review'); return refresh(); }, onError: e => toast.error(e.message) });
  const remove = useMutation({ mutationFn: (kind: Kind) => withdrawVerification({ data: { kind } }), onSuccess: () => { toast.success('Withdrawn and evidence deleted'); return refresh(); }, onError: e => toast.error(e.message) });
  const vis = useMutation({ mutationFn: (v: { kind: Kind; show: boolean }) => setVerificationVisibility({ data: v }), onSuccess: () => qc.invalidateQueries(), onError: e => toast.error(e.message) });
  const verified = data.filter(d => d.status === 'Verified');
  const pending = data.filter(d => ['Submitted', 'Under Review'].includes(d.status));

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-3xl bg-primary p-6 text-primary-foreground md:flex-row md:items-center md:p-8">
        <ShieldCheck className="h-12 w-12 shrink-0 text-accent" />
        <div className="flex-1">
          <h2 className="text-2xl font-extrabold">Trust & Verification</h2>
          <p className="mt-1 max-w-2xl text-sm opacity-80">Everything here is optional. Badges appear on your profile only after a check genuinely succeeds — uploading a document alone never earns one.</p>
        </div>
        <div className="flex gap-6 text-center">
          <div><p className="text-3xl font-extrabold">{verified.length}</p><p className="text-xs opacity-75">verified</p></div>
          <div><p className="text-3xl font-extrabold">{pending.length}</p><p className="text-xs opacity-75">in review</p></div>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {data.map((v, i) => {
          const M = META[v.kind];
          return (
            <motion.div key={v.kind} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="flex flex-col rounded-3xl border bg-card p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><M.icon className="h-5 w-5" /></span>
                <span className={cn('rounded-full px-2.5 py-1 text-xs font-bold', TONE[v.status])}>{v.status === 'Verified' && <BadgeCheck className="mr-1 inline h-3.5 w-3.5" />}{LABEL[v.status] ?? v.status}</span>
              </div>
              <h3 className="mt-4 font-bold">{M.title}</h3>
              <p className="mt-1 flex-1 text-sm text-muted-foreground">{M.desc}</p>
              {(v.documentType || v.masked) && v.status !== 'Not Started' && <p className="mt-2 text-xs text-muted-foreground">{v.documentType}{v.masked && ` · ${v.masked}`}</p>}
              {v.note && <p className="mt-2 rounded-xl bg-muted p-2 text-xs">Reviewer: {v.note}</p>}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {v.kind === 'Email' ? (
                  v.status !== 'Verified' && <span className="text-xs text-muted-foreground">Sign in with your email code to confirm.</span>
                ) : v.status === 'Not Started' ? (
                  <Button size="sm" className="rounded-full" onClick={() => setOpen(v.kind as Exclude<Kind, 'Email'>)}>Start</Button>
                ) : ['Rejected', 'Resubmission Required'].includes(v.status) ? (
                  <Button size="sm" className="rounded-full" onClick={() => setOpen(v.kind as Exclude<Kind, 'Email'>)}>Resubmit</Button>
                ) : null}
                {v.kind !== 'Email' && v.status !== 'Not Started' && <Button size="sm" variant="ghost" className="rounded-full text-destructive" onClick={() => setWithdraw(v.kind)}>Withdraw & delete</Button>}
                {v.status === 'Verified' && (
                  <label className="ml-auto flex items-center gap-2 text-xs font-semibold">Show badge<Switch checked={v.showOnProfile} onCheckedChange={show => vis.mutate({ kind: v.kind, show })} /></label>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
      <p className="rounded-2xl bg-muted p-4 text-xs leading-relaxed text-muted-foreground">
        Documents are reviewed only by authorised Flatmate reviewers, kept only until review is complete, and can be withdrawn at any time. Full document numbers are never stored. Flatmate does not access UIDAI or DigiLocker in this version and does not claim government verification. Always meet potential flatmates in public first.
      </p>
      <SubmitDialog kind={open} open={!!open} onClose={() => setOpen(null)} pending={submit.isPending} onSubmit={s => submit.mutate({ data: s })} />
      <AlertDialog open={!!withdraw} onOpenChange={o => !o && setWithdraw(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Withdraw {withdraw && META[withdraw].title.toLowerCase()}?</AlertDialogTitle><AlertDialogDescription>Your submission and any uploaded evidence will be deleted. Any badge for it will be removed.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => withdraw && remove.mutate(withdraw)}>Withdraw</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
