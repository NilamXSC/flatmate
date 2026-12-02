import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@project/components/ui/button';
import { Skeleton } from '@project/components/ui/skeleton';
import { CompatBars, CompatExplain, CompatRing } from '../../components/Compat';
import { SwipeButtons, SwipeCard, type SwipeAction } from '../../components/SwipeCard';
import { MatchCelebration, type MatchInfo } from '../../components/MatchCelebration';
import { activeCount, DiscoverFiltersSheet } from '../../components/DiscoverFilters';
import { discoverQuery, meQuery } from '../../lib/queries';
import { discoverFilters, swipe, undoPass } from '../../lib/discover.functions';
import type { ProfileCard } from '../../lib/types';

export const Route = createFileRoute('/_app/discover')({
  head: () => ({ meta: [{ title: 'Discover · Flatmate' }] }),
  validateSearch: discoverFilters,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => Promise.all([context.queryClient.ensureQueryData(discoverQuery(deps)), context.queryClient.ensureQueryData(meQuery)]),
  pendingComponent: () => (
    <div className="mx-auto max-w-md space-y-5"><Skeleton className="h-5 w-40" /><Skeleton className="h-[min(calc(100dvh-17rem),620px)] min-h-[380px] rounded-[28px]" /><div className="flex justify-center gap-5"><Skeleton className="h-12 w-12 rounded-full" /><Skeleton className="h-16 w-16 rounded-full" /><Skeleton className="h-16 w-16 rounded-full" /></div></div>
  ),
  component: Discover,
});

function Discover() {
  const filters = Route.useSearch();
  const { data: me } = useSuspenseQuery(meQuery);
  const { data, isFetching } = useQuery({ ...discoverQuery(filters), placeholderData: prev => prev });
  const [gone, setGone] = useState<string[]>([]);
  const [forced, setForced] = useState<SwipeAction | null>(null);
  const [lastPass, setLastPass] = useState<ProfileCard | null>(null);
  const [match, setMatch] = useState<MatchInfo | null>(null);
  const [restored, setRestored] = useState<ProfileCard[]>([]);
  const busy = useRef(false);
  const qc = useQueryClient();
  const navigate = useNavigate();

  // Apply saved default filters once when arriving without any.
  useEffect(() => {
    const saved = me?.settings.savedFilters;
    if (saved && Object.keys(saved).length && activeCount(filters) === 0 && !filters.sort) navigate({ to: '/discover', search: saved as never, replace: true });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const items = [...restored, ...(data?.items ?? [])].filter((p, i, a) => !gone.includes(p.id) && a.findIndex(x => x.id === p.id) === i);
  const current = items[0];
  const nextUp = items[1];

  // Pagination: fetch more when the stack runs low (swiped people are excluded server-side).
  useEffect(() => {
    if (items.length < 3 && data?.nextOffset !== null && !isFetching) qc.invalidateQueries({ queryKey: ['profiles', 'discover'] });
  }, [items.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const mut = useMutation({
    mutationFn: (v: { p: ProfileCard; action: SwipeAction }) => swipe({ data: { id: v.p.id, action: v.action } }),
    onSuccess: (r, v) => {
      if (r.matched) setMatch({ id: v.p.id, name: v.p.name, photoUrl: v.p.photoUrl, score: r.score });
      qc.invalidateQueries({ queryKey: ['profiles'], predicate: q => q.queryKey[1] !== 'discover' });
    },
    onError: (e, v) => { setGone(g => g.filter(id => id !== v.p.id)); toast.error(e.message); },
  });
  const undo = useMutation({
    mutationFn: (p: ProfileCard) => undoPass({ data: { id: p.id } }),
    onMutate: p => { setGone(g => g.filter(id => id !== p.id)); setRestored(r => [p, ...r]); setLastPass(null); },
    onError: e => toast.error(e.message),
  });

  const onDone = (action: SwipeAction) => {
    if (!current) return;
    setForced(null);
    setGone(g => [...g, current.id]);
    setRestored(r => r.filter(x => x.id !== current.id));
    setLastPass(action === 'Pass' ? current : null);
    mut.mutate({ p: current, action });
    busy.current = false;
  };
  const press = (a: SwipeAction) => {
    if (!current || busy.current || match) return; // blocks rapid double taps, and swipes behind the match overlay
    busy.current = true;
    setForced(a);
  };
  const pressRef = useRef(press);
  pressRef.current = press;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [role="dialog"]')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); pressRef.current('Like'); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pressRef.current('Pass'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(300px,380px)]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-4 flex items-center justify-between gap-2">
          <p className="text-sm text-muted-foreground"><span className="font-bold text-foreground">{data?.total ?? 0}</span> compatible people{isFetching && <Loader2 className="ml-2 inline h-3.5 w-3.5 animate-spin" />}</p>
          <DiscoverFiltersSheet filters={filters} />
        </div>
        {me && !me.published && (
          <Link to="/onboarding" search={{ step: 6 }} className="mb-4 block rounded-2xl bg-secondary p-3 text-sm font-semibold text-primary">Your profile is a draft — publish it so others can find you →</Link>
        )}
        <div className="relative h-[min(calc(100dvh-17rem),620px)] min-h-[380px] touch-pan-y">
          {current ? (
            <AnimatePresence initial={false}>
              {nextUp && <SwipeCard key={nextUp.id} p={nextUp} onDone={() => {}} forced={null} active={false} />}
              <SwipeCard key={current.id} p={current} onDone={onDone} forced={forced} active />
            </AnimatePresence>
          ) : isFetching ? (
            <div className="grid h-full place-items-center rounded-[28px] border bg-card"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
          ) : <Empty />}
        </div>
        <div className="mt-5"><SwipeButtons onSwipe={press} onUndo={() => lastPass && undo.mutate(lastPass)} canUndo={!!lastPass && !undo.isPending} disabled={!current} /></div>
        <p className="mt-3 text-center text-xs text-muted-foreground">Drag the card, use the buttons, or press ← / → on a keyboard. You can undo your last pass.</p>
      </div>
      <AnimatePresence mode="wait">
        {current?.compat && (
          <motion.aside key={current.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="h-fit min-w-0 space-y-5 rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
            <div>
              <p className="text-sm font-semibold text-muted-foreground">Why {current.name.split(' ')[0]}?</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-primary">{current.compat.overall}% compatible</p>
              <p className="text-sm text-muted-foreground">{current.compat.overall >= 80 ? 'Your lifestyles seem to align.' : current.compat.overall >= 60 ? 'A good base — a few things to talk through.' : 'Some real differences worth discussing.'}</p>
            </div>
            <CompatRing value={current.compat.overall} size={96} stroke={8} className="mx-auto" />
            <CompatExplain compat={current.compat} name={current.name.split(' ')[0]!} />
            <CompatBars compat={current.compat} />
            <Button asChild variant="outline" className="w-full rounded-full"><Link to="/people/$id" params={{ id: current.id }}>View full profile</Link></Button>
          </motion.aside>
        )}
      </AnimatePresence>
      <MatchCelebration match={match} myPhoto={me?.photoUrl} onClose={() => setMatch(null)} onChat={() => match && navigate({ to: '/messages/$id', params: { id: match.id } })} />
    </div>
  );
}

const Empty = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid h-full place-items-center rounded-[28px] border border-dashed bg-card p-8 text-center">
    <div>
      <Sparkles className="mx-auto h-10 w-10 text-primary" />
      <p className="mt-3 text-lg font-bold">You're all caught up</p>
      <p className="mt-1 text-sm text-muted-foreground">Try widening your filters, or check who liked you.</p>
      <div className="mt-4 flex justify-center gap-2">
        <Button asChild variant="outline" className="rounded-full"><Link to="/discover" search={{}}>Clear filters</Link></Button>
        <Button asChild className="rounded-full"><Link to="/matches">See matches</Link></Button>
      </div>
    </div>
  </motion.div>
);
