import { createFileRoute, Link, notFound, useRouter } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, Heart, MessageCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { CompatBars, CompatExplain } from '../../../components/Compat';
import { ProfileDetail } from '../../../components/ProfileDetail';
import { SafetyMenu } from '../../../components/SafetyMenu';
import { personQuery } from '../../../lib/queries';
import { swipe } from '../../../lib/discover.functions';

export const Route = createFileRoute('/_app/people/$id')({
  loader: async ({ context, params }) => {
    const p = await context.queryClient.ensureQueryData(personQuery(params.id));
    if (!p) throw notFound();
  },
  head: () => ({ meta: [{ title: 'Profile · Flatmate' }] }),
  pendingComponent: () => <Skeleton className="h-96 rounded-3xl" />,
  notFoundComponent: () => <p className="py-20 text-center text-muted-foreground">This profile isn't available.</p>,
  component: Person,
});

function Person() {
  const { id } = Route.useParams();
  const { data: p } = useSuspenseQuery(personQuery(id));
  const router = useRouter();
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: (action: 'Like' | 'Pass') => swipe({ data: { id, action } }),
    onSuccess: (r, a) => {
      toast.success(r.matched ? `It's a match with ${p!.name.split(' ')[0]}!` : a === 'Like' ? 'Like sent' : 'Passed');
      return qc.invalidateQueries({ queryKey: ['profiles'] });
    },
    onError: e => toast.error(e.message),
  });
  if (!p) return null;
  const actions = p.matched ? (
    <Button asChild className="rounded-full"><Link to="/messages/$id" params={{ id }}><MessageCircle className="mr-1.5 h-4 w-4" />Message</Link></Button>
  ) : p.myAction === 'Like' ? (
    <span className="rounded-full bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground">Waiting for {p.name.split(' ')[0]} to connect back</span>
  ) : (
    <>
      <Button className="rounded-full" disabled={mut.isPending} onClick={() => mut.mutate('Like')}><Heart className="mr-1.5 h-4 w-4 fill-accent text-accent" />Like</Button>
      <Button variant="outline" className="rounded-full" disabled={mut.isPending} onClick={() => mut.mutate('Pass')}><X className="mr-1.5 h-4 w-4" />Pass</Button>
    </>
  );
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" onClick={() => router.history.back()}><ArrowLeft className="mr-1 h-4 w-4" />Back</Button>
        <SafetyMenu id={p.id} name={p.name.split(' ')[0]!} matched={p.matched} />
      </div>
      <ProfileDetail p={p} actions={actions} side={p.compat && (
        <aside className="h-fit rounded-3xl border bg-card p-6 shadow-sm">
          <p className="text-sm font-semibold text-muted-foreground">Compatibility</p>
          <p className="mb-5 mt-1 text-4xl font-extrabold text-primary">{p.compat.overall}%</p>
          <div className="mb-5"><CompatExplain compat={p.compat} name={p.name.split(' ')[0]!} /></div>
          <CompatBars compat={p.compat} />
          {p.isDemo && <p className="mt-5 text-xs text-muted-foreground">This is a demo profile for showcasing Flatmate.</p>}
        </aside>
      )} />
    </div>
  );
}
