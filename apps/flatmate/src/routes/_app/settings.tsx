import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { ChevronRight, KeyRound, LogOut, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { logout } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { Button } from '@project/components/ui/button';
import { Switch } from '@project/components/ui/switch';
import { Textarea } from '@project/components/ui/textarea';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { Chips } from '../../components/form/primitives';
import { blockedQuery, meQuery } from '../../lib/queries';
import { deleteMyProfile, reportProblem, updateSettings } from '../../lib/profile.functions';
import { unblockProfile } from '../../lib/matches.functions';
import type { AccountSettings } from '../../lib/details';

export const Route = createFileRoute('/_app/settings')({
  head: () => ({ meta: [{ title: 'Settings · Flatmate' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: SettingsPage,
});

const SECTIONS = ['Account', 'Visibility', 'Privacy', 'Notifications', 'Discovery', 'Security', 'Verification', 'Help'] as const;
type Flags = { discoverable?: boolean; notifyMatches?: boolean; notifyMessages?: boolean; settings?: AccountSettings };

function useSave() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: Flags) => updateSettings({ data: v }),
    onMutate: async v => {
      await qc.cancelQueries({ queryKey: ['profiles', 'me'] });
      const prev = qc.getQueryData(meQuery.queryKey);
      qc.setQueryData(meQuery.queryKey, old => (old ? { ...old, ...v, settings: { ...old.settings, ...v.settings } } : old));
      return { prev };
    },
    onError: (e, _v, ctx) => { qc.setQueryData(meQuery.queryKey, ctx?.prev); toast.error(e.message); },
    onSettled: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
  });
}

function SettingsPage() {
  const [tab, setTab] = useState<(typeof SECTIONS)[number]>('Account');
  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[200px_1fr]">
      <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-col md:overflow-visible md:px-0" aria-label="Settings sections">
        {SECTIONS.map(s => (
          <button key={s} onClick={() => setTab(s)} aria-current={tab === s}
            className={cn('shrink-0 rounded-full px-4 py-2 text-left text-sm font-semibold transition-colors md:rounded-xl', tab === s ? 'bg-secondary text-primary' : 'text-muted-foreground hover:bg-muted')}>{s}</button>
        ))}
      </nav>
      <div className="min-w-0 space-y-6">
        {tab === 'Account' && <Account />}
        {tab === 'Visibility' && <Visibility />}
        {tab === 'Privacy' && <Privacy />}
        {tab === 'Notifications' && <Notifications />}
        {tab === 'Discovery' && <Discovery />}
        {tab === 'Security' && <Security />}
        {tab === 'Verification' && <Card title="Verification"><p className="text-sm text-muted-foreground">Manage email, mobile, identity, selfie and background evidence.</p><Button asChild className="mt-4 rounded-full"><Link to="/verification"><ShieldCheck className="mr-1.5 h-4 w-4" />Open Trust & Verification</Link></Button></Card>}
        {tab === 'Help' && <Help />}
      </div>
    </div>
  );
}

const Card = ({ title, children, desc }: { title: string; desc?: string; children: ReactNode }) => (
  <section className="rounded-3xl border bg-card p-5 shadow-sm md:p-6"><h2 className="text-lg font-extrabold">{title}</h2>{desc && <p className="mt-0.5 text-sm text-muted-foreground">{desc}</p>}<div className="mt-3">{children}</div></section>
);
const Row = ({ label, value }: { label: string; value: ReactNode }) => (
  <div className="flex items-center justify-between gap-4 border-b py-3 text-sm last:border-0"><span className="text-muted-foreground">{label}</span><span className="text-right font-semibold">{value}</span></div>
);
function ToggleRow({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b py-3 last:border-0">
      <div><p className="font-semibold">{label}</p>{hint && <p className="text-sm text-muted-foreground">{hint}</p>}</div>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

function Account() {
  const { data: me } = useSuspenseQuery(meQuery);
  if (!me) return null;
  return (
    <Card title="Account">
      <Row label="Name" value={me.name} />
      <Row label="Username" value={me.username ? `@${me.username}` : <Link to="/onboarding" className="text-primary">Choose one</Link>} />
      <Row label="Email" value={me.email} />
      <Row label="Date of birth (private)" value={me.dateOfBirth ?? '—'} />
      <Row label="Account status" value={!me.published ? 'Draft' : me.discoverable ? 'Active' : 'Paused'} />
      <Button asChild variant="outline" className="mt-4 rounded-full"><Link to="/onboarding">Edit personal details</Link></Button>
    </Card>
  );
}

function Visibility() {
  const { data: me } = useSuspenseQuery(meQuery);
  const save = useSave();
  if (!me) return null;
  return (
    <Card title="Profile visibility" desc="Control who sees you and what they see.">
      <ToggleRow label="Visible in Discover" hint="Turn off to pause or temporarily hide your profile. Existing matches and chats stay." checked={me.discoverable} onChange={v => save.mutate({ discoverable: v })} />
      <ToggleRow label="Show my age" checked={me.settings.showAge !== false} onChange={v => save.mutate({ settings: { showAge: v } })} />
      <div className="space-y-2 py-3">
        <p className="font-semibold">Who can see my photos</p>
        <Chips options={['Everyone', 'Matches only'] as const} value={me.settings.photoVisibility ?? 'Everyone'} onChange={v => save.mutate({ settings: { photoVisibility: v } })} />
      </div>
    </Card>
  );
}

function Privacy() {
  const { data: me } = useSuspenseQuery(meQuery);
  const save = useSave();
  if (!me) return null;
  const s = me.settings;
  return (
    <>
      <Card title="Privacy">
        <ToggleRow label="Show verification badges" checked={s.showVerification !== false} onChange={v => save.mutate({ settings: { showVerification: v } })} />
        <ToggleRow label="Show last seen" checked={s.showLastSeen !== false} onChange={v => save.mutate({ settings: { showLastSeen: v } })} />
        <ToggleRow label="Show when I'm online" checked={s.showOnline !== false} onChange={v => save.mutate({ settings: { showOnline: v, showLastSeen: v ? s.showLastSeen : false } })} />
      </Card>
      <Blocked />
    </>
  );
}

function Notifications() {
  const { data: me } = useSuspenseQuery(meQuery);
  const save = useSave();
  if (!me) return null;
  const s = me.settings;
  return (
    <Card title="Notifications" desc="Shown in the bell menu and as badges inside Flatmate.">
      <ToggleRow label="New likes" checked={s.notifyLikes !== false} onChange={v => save.mutate({ settings: { notifyLikes: v } })} />
      <ToggleRow label="Matches" checked={me.notifyMatches} onChange={v => save.mutate({ notifyMatches: v })} />
      <ToggleRow label="Messages" checked={me.notifyMessages} onChange={v => save.mutate({ notifyMessages: v })} />
      <ToggleRow label="Verification updates" checked={s.notifyVerification !== false} onChange={v => save.mutate({ settings: { notifyVerification: v } })} />
      <ToggleRow label="Security alerts" checked={s.notifySecurity !== false} onChange={v => save.mutate({ settings: { notifySecurity: v } })} />
    </Card>
  );
}

function Discovery() {
  const { data: me } = useSuspenseQuery(meQuery);
  const save = useSave();
  if (!me) return null;
  const saved = me.settings.savedFilters ?? {};
  const n = Object.keys(saved).length;
  return (
    <Card title="Discovery preferences" desc="Hard requirements filter people out; saved filters are applied when you open Discover.">
      <Row label="Preferred flatmate" value={me.preferredGender} />
      <Row label="Age range" value={`${me.details.prefAgeMin ?? 18} – ${me.details.prefAgeMax ?? 'any'}`} />
      <Row label="Budget" value={`₹${me.budgetMin.toLocaleString('en-IN')} – ₹${me.budgetMax.toLocaleString('en-IN')}`} />
      <Row label="City · localities" value={[me.city, ...(me.details.localities ?? [])].filter(Boolean).join(', ')} />
      <Row label="Saved Discover filters" value={n ? `${n} active` : 'None'} />
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild className="rounded-full"><Link to="/onboarding" search={{ step: 4 }}>Edit requirements</Link></Button>
        <Button asChild variant="outline" className="rounded-full"><Link to="/discover">Change filters</Link></Button>
        {n > 0 && <Button variant="ghost" className="rounded-full" onClick={() => save.mutate({ settings: { savedFilters: {} } })}>Clear saved filters</Button>}
      </div>
    </Card>
  );
}

function Security() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const del = useMutation({
    mutationFn: () => deleteMyProfile(),
    onSuccess: () => { qc.clear(); toast.success('Your profile and data were deleted'); navigate({ to: '/' }); },
    onError: e => toast.error(e.message),
  });
  return (
    <>
      <Card title="Sign-in & sessions">
        <div className="flex gap-3 rounded-2xl bg-muted p-4 text-sm">
          <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <p>Flatmate uses passwordless sign-in: each time you sign in, a one-time code is emailed to you. There is no password that can be leaked, guessed or reused, so there's nothing to change or reset.</p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="outline" className="mt-4 rounded-full"><LogOut className="mr-1.5 h-4 w-4" />Log out</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Log out of Flatmate?</AlertDialogTitle><AlertDialogDescription>Your profile, matches and messages stay saved.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => logout()}>Log out</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
      <Card title="Delete account" desc="Permanently deletes your profile, likes, matches, messages and verification records.">
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="destructive" className="rounded-full">Delete my profile</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Delete everything?</AlertDialogTitle><AlertDialogDescription>This can't be undone.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => del.mutate()}>Delete</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </>
  );
}

function Help() {
  const [msg, setMsg] = useState('');
  const send = useMutation({ mutationFn: () => reportProblem({ data: { message: msg } }), onSuccess: () => { setMsg(''); toast.success("Thanks — we've received your report"); }, onError: e => toast.error(e.message) });
  return (
    <>
      <Card title="Report a problem">
        <Textarea rows={4} value={msg} onChange={e => setMsg(e.target.value)} placeholder="What went wrong?" maxLength={2000} />
        <Button className="mt-3 rounded-full" disabled={msg.trim().length < 10 || send.isPending} onClick={() => send.mutate()}>Send report</Button>
      </Card>
      <Card title="Help & safety">
        {[['Contact support', 'mailto:support@flatmate.app'], ['FAQ', '/#faq'], ['Safety information', '/#safety']].map(([l, h]) => (
          <a key={l} href={h} className="flex items-center justify-between border-b py-3 text-sm font-semibold last:border-0">{l}<ChevronRight className="h-4 w-4 text-muted-foreground" /></a>
        ))}
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          <li>Meet in a public place before visiting a flat together.</li>
          <li>Never send deposits or tokens before seeing the flat and agreement.</li>
          <li>Block and report anyone who makes you uncomfortable.</li>
        </ul>
      </Card>
    </>
  );
}

function Blocked() {
  const { data = [] } = useQuery(blockedQuery);
  const qc = useQueryClient();
  const un = useMutation({ mutationFn: (id: string) => unblockProfile({ data: { id } }), onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }), onError: e => toast.error(e.message) });
  return (
    <Card title="Blocked people">
      {data.length === 0 ? <p className="text-sm text-muted-foreground">You haven't blocked anyone.</p> : data.map(b => (
        <div key={b.id} className="flex items-center gap-3 border-b py-2.5 last:border-0">
          <img src={b.photoUrl} alt="" className="h-9 w-9 rounded-full object-cover" />
          <span className="flex-1 font-semibold">{b.name}</span>
          <Button size="sm" variant="outline" className="rounded-full" disabled={un.isPending} onClick={() => un.mutate(b.id)}>Unblock</Button>
        </div>
      ))}
    </Card>
  );
}
