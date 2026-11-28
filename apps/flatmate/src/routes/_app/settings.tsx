import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { logout } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { Switch } from '@project/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@project/components/ui/alert-dialog';
import { blockedQuery, meQuery } from '../../lib/queries';
import { deleteMyProfile, updateSettings } from '../../lib/profile.functions';
import { unblockProfile } from '../../lib/matches.functions';

export const Route = createFileRoute('/_app/settings')({
  head: () => ({ meta: [{ title: 'Settings · Flatmate' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(meQuery),
  component: SettingsPage,
});

type Key = 'discoverable' | 'notifyMatches' | 'notifyMessages';
const TOGGLES: [Key, string, string][] = [
  ['discoverable', 'Show me in Discover', 'Turn off to pause your profile. Existing matches stay.'],
  ['notifyMatches', 'Match notifications', 'Get notified when someone connects back.'],
  ['notifyMessages', 'Message notifications', 'Get notified about new messages.'],
];

function SettingsPage() {
  const { data: me } = useSuspenseQuery(meQuery);
  const { user } = Route.useRouteContext();
  const qc = useQueryClient();
  const navigate = useNavigate();
  const [local, setLocal] = useState<Partial<Record<Key, boolean>>>({});
  const upd = useMutation({
    mutationFn: (v: Partial<Record<Key, boolean>>) => updateSettings({ data: v }),
    onMutate: v => setLocal(l => ({ ...l, ...v })),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['profiles'] }),
    onError: (e, v) => { setLocal(l => ({ ...l, ...Object.fromEntries(Object.keys(v).map(k => [k, undefined])) })); toast.error(e.message); },
  });
  const del = useMutation({
    mutationFn: () => deleteMyProfile(),
    onSuccess: async () => { qc.clear(); toast.success('Your profile was deleted'); navigate({ to: '/' }); },
    onError: e => toast.error(e.message),
  });
  if (!me) return null;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Card title="Account">
        <p className="text-sm text-muted-foreground">Signed in as <span className="font-semibold text-foreground">{user.email}</span></p>
        <Button variant="outline" className="mt-4 rounded-full" onClick={() => logout()}><LogOut className="mr-1.5 h-4 w-4" />Sign out</Button>
      </Card>
      <Card title="Privacy & notifications">
        {TOGGLES.map(([k, label, hint]) => (
          <div key={k} className="flex items-center justify-between gap-4 border-b py-3 last:border-0">
            <div><p className="font-semibold">{label}</p><p className="text-sm text-muted-foreground">{hint}</p></div>
            <Switch checked={local[k] ?? me[k]} onCheckedChange={c => upd.mutate({ [k]: c })} />
          </div>
        ))}
      </Card>
      <Blocked />
      <Card title="Danger zone">
        <p className="text-sm text-muted-foreground">Delete your profile, matches and messages permanently.</p>
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="destructive" className="mt-4 rounded-full">Delete my profile</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader><AlertDialogTitle>Delete your profile?</AlertDialogTitle><AlertDialogDescription>This can't be undone.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => del.mutate()}>Delete</AlertDialogAction></AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Card>
    </div>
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

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="rounded-3xl border bg-card p-5 shadow-sm md:p-6"><h2 className="mb-3 text-lg font-extrabold">{title}</h2>{children}</section>
);
