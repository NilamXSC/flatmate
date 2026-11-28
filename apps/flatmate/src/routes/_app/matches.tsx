import { createFileRoute, Link } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { Heart, MessageCircle, X } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@project/components/ui/tabs';
import { CompatRing } from '../../components/Compat';
import { likedMeQuery, matchesQuery } from '../../lib/queries';
import { swipe } from '../../lib/discover.functions';
import type { ProfileCard } from '../../lib/types';

export const Route = createFileRoute('/_app/matches')({
  head: () => ({ meta: [{ title: 'Matches · Flatmate' }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(matchesQuery), context.queryClient.ensureQueryData(likedMeQuery)]),
  pendingComponent: () => <div className="grid gap-4 sm:grid-cols-3">{[0, 1, 2].map(i => <Skeleton key={i} className="h-72 rounded-3xl" />)}</div>,
  component: Matches,
});

function Matches() {
  const { data: matches } = useSuspenseQuery(matchesQuery);
  const { data: liked } = useSuspenseQuery(likedMeQuery);
  return (
    <Tabs defaultValue="matches">
      <TabsList className="mb-6 rounded-full">
        <TabsTrigger value="matches" className="rounded-full">Matches ({matches.length})</TabsTrigger>
        <TabsTrigger value="liked" className="rounded-full">Liked you ({liked.length})</TabsTrigger>
      </TabsList>
      <TabsContent value="matches">
        {matches.length === 0 ? <EmptyState text="No matches yet. Connect with people in Discover — when they connect back, they'll show up here." /> : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
            {matches.map(p => (
              <PersonTile key={p.id} p={p}>
                <Button asChild size="sm" className="w-full rounded-full"><Link to="/messages/$id" params={{ id: p.id }}><MessageCircle className="mr-1.5 h-4 w-4" />Message</Link></Button>
              </PersonTile>
            ))}
          </div>
        )}
      </TabsContent>
      <TabsContent value="liked">
        {liked.length === 0 ? <EmptyState text="Nobody new yet. Keep your profile fresh to get noticed." /> : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-5 xl:grid-cols-4">
            {liked.map(p => <LikedTile key={p.id} p={p} />)}
          </div>
        )}
      </TabsContent>
    </Tabs>
  );
}

function PersonTile({ p, children }: { p: ProfileCard; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
      <Link to="/people/$id" params={{ id: p.id }} className="relative block aspect-[4/5]">
        <img src={p.photoUrl} alt={p.name} className="h-full w-full object-cover" />
        <div className="absolute right-2 top-2 rounded-full bg-card p-0.5"><CompatRing value={p.compat?.overall ?? 0} size={44} /></div>
      </Link>
      <div className="space-y-3 p-3">
        <div><p className="truncate font-bold">{p.name}, {p.age}</p><p className="truncate text-xs text-muted-foreground">{p.occupation} · {p.city}</p></div>
        {children}
      </div>
    </div>
  );
}

function LikedTile({ p }: { p: ProfileCard }) {
  const qc = useQueryClient();
  const mut = useMutation({
    mutationFn: (action: 'Like' | 'Pass') => swipe({ data: { id: p.id, action } }),
    onSuccess: (r) => { if (r.matched) toast.success(`You matched with ${p.name.split(' ')[0]}!`); return qc.invalidateQueries({ queryKey: ['profiles'] }); },
    onError: e => toast.error(e.message),
  });
  return (
    <PersonTile p={p}>
      <div className="flex gap-2">
        <Button size="sm" variant="outline" className="flex-1 rounded-full" disabled={mut.isPending} onClick={() => mut.mutate('Pass')} aria-label="Skip"><X className="h-4 w-4" /></Button>
        <Button size="sm" className="flex-1 rounded-full" disabled={mut.isPending} onClick={() => mut.mutate('Like')} aria-label="Connect"><Heart className="h-4 w-4 fill-accent text-accent" /></Button>
      </div>
    </PersonTile>
  );
}

const EmptyState = ({ text }: { text: string }) => (
  <div className="rounded-3xl border border-dashed bg-card p-10 text-center text-muted-foreground">
    <p>{text}</p>
    <Button asChild className="mt-4 rounded-full"><Link to="/discover">Go to Discover</Link></Button>
  </div>
);
