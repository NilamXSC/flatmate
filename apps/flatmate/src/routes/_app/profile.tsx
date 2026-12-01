import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ChevronRight, Eye, EyeOff, Pencil, Settings, ShieldCheck } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Progress } from '@project/components/ui/progress';
import { ProfileDetail } from '../../components/ProfileDetail';
import { STEPS } from '../../components/form/steps';
import { dashboardQuery, meQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/profile')({
  head: () => ({ meta: [{ title: 'My profile · Flatmate' }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(meQuery), context.queryClient.ensureQueryData(dashboardQuery)]),
  component: MyProfile,
});

function MyProfile() {
  const { data: me } = useSuspenseQuery(meQuery);
  const { data: dash } = useSuspenseQuery(dashboardQuery);
  if (!me) return null;
  const todo = dash.checklist.filter(c => !c.done);
  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-[1fr_auto] md:items-center">
        <div className="flex items-center gap-2 text-sm">
          {me.published && me.discoverable ? <><Eye className="h-4 w-4 text-emerald-700" /><span className="font-semibold">Visible in Discover</span></> : <><EyeOff className="h-4 w-4 text-muted-foreground" /><span className="font-semibold">{me.published ? 'Paused — hidden from Discover' : 'Draft — not published yet'}</span></>}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="rounded-full"><Link to="/onboarding" search={{ step: me.published ? 0 : 6 }}><Pencil className="mr-1.5 h-4 w-4" />{me.published ? 'Edit profile' : 'Finish & publish'}</Link></Button>
          <Button asChild variant="outline" className="rounded-full"><Link to="/verification"><ShieldCheck className="mr-1.5 h-4 w-4" />Trust & Verification</Link></Button>
          <Button asChild variant="outline" className="rounded-full md:hidden"><Link to="/settings"><Settings className="mr-1.5 h-4 w-4" />Settings</Link></Button>
        </div>
      </div>
      {todo.length > 0 && (
        <div className="rounded-3xl border bg-card p-5 shadow-sm">
          <div className="flex items-center justify-between"><p className="font-extrabold">Profile {dash.profileStrength}% complete</p><span className="text-xs text-muted-foreground">Complete profiles get better matches</span></div>
          <Progress value={dash.profileStrength} className="mt-3 h-2" />
          <div className="mt-3 grid gap-1 sm:grid-cols-2">
            {todo.map(t => (
              <Link key={t.label} to="/onboarding" search={{ step: Math.max(0, STEPS.findIndex(s => s.id === t.to)) }} className="flex items-center justify-between rounded-xl px-3 py-2 text-sm hover:bg-muted">
                {t.label}<ChevronRight className="h-4 w-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </div>
      )}
      <ProfileDetail p={me} self />
    </div>
  );
}
