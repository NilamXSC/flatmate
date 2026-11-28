import { createFileRoute, Link, useNavigate } from '@tanstack/react-router';
import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { SlidersHorizontal, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { z } from 'zod';
import { Button } from '@project/components/ui/button';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { Slider } from '@project/components/ui/slider';
import { Dialog, DialogContent, DialogTitle } from '@project/components/ui/dialog';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@project/components/ui/sheet';
import { Chips } from '../../components/ProfileForm';
import { CompatBars } from '../../components/Compat';
import { SwipeButtons, SwipeCard } from '../../components/SwipeCard';
import { discoverQuery, meQuery, type DiscoverFilters } from '../../lib/queries';
import { swipe } from '../../lib/discover.functions';
import type { ProfileCard } from '../../lib/types';

const search = z.object({
  city: z.string().optional(),
  maxBudget: z.number().optional(),
  gender: z.enum(['Any', 'Female', 'Male']).optional(),
  minScore: z.number().optional(),
});

export const Route = createFileRoute('/_app/discover')({
  head: () => ({ meta: [{ title: 'Discover · Flatmate' }] }),
  validateSearch: search,
  loaderDeps: ({ search }) => search,
  loader: ({ context, deps }) => context.queryClient.ensureQueryData(discoverQuery(deps)),
  pendingComponent: () => <Skeleton className="mx-auto h-[560px] max-w-md rounded-3xl" />,
  component: Discover,
});

function Discover() {
  const filters = Route.useSearch();
  const { data } = useSuspenseQuery(discoverQuery(filters));
  const [gone, setGone] = useState<string[]>([]);
  const [matched, setMatched] = useState<ProfileCard | null>(null);
  const qc = useQueryClient();
  const queue = data.filter(p => !gone.includes(p.id));
  const current = queue[0];
  const mut = useMutation({
    mutationFn: (v: { p: ProfileCard; action: 'Like' | 'Pass' }) => swipe({ data: { id: v.p.id, action: v.action } }),
    onMutate: v => setGone(g => [...g, v.p.id]),
    onSuccess: (r, v) => {
      if (r.matched) setMatched(v.p);
      qc.invalidateQueries({ queryKey: ['profiles'], predicate: q => q.queryKey[1] !== 'discover' });
    },
    onError: (e, v) => { setGone(g => g.filter(id => id !== v.p.id)); toast.error(e.message); },
  });
  const act = (action: 'Like' | 'Pass') => current && mut.mutate({ p: current, action });

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground"><span className="font-bold text-foreground">{queue.length}</span> people match your filters</p>
          <Filters filters={filters} />
        </div>
        <div className="relative">
          {current ? <SwipeCard key={current.id} p={current} onSwipe={act} /> : <Empty />}
        </div>
        {current && <div className="mt-5"><SwipeButtons onSwipe={act} /></div>}
        <p className="mt-3 hidden text-center text-xs text-muted-foreground md:block">Drag the card or use the buttons</p>
      </div>
      {current?.compat && (
        <aside className="hidden h-fit rounded-3xl border bg-card p-6 shadow-sm lg:block">
          <p className="text-sm font-semibold text-muted-foreground">Why {current.name.split(' ')[0]}?</p>
          <p className="mb-5 mt-1 text-3xl font-extrabold text-primary">{current.compat.overall}% match</p>
          <CompatBars compat={current.compat} />
          <Button asChild variant="outline" className="mt-6 w-full rounded-full"><Link to="/people/$id" params={{ id: current.id }}>View full profile</Link></Button>
        </aside>
      )}
      <MatchDialog p={matched} onClose={() => setMatched(null)} />
    </div>
  );
}

const Empty = () => (
  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid h-[440px] place-items-center rounded-3xl border border-dashed bg-card p-8 text-center">
    <div>
      <Sparkles className="mx-auto h-10 w-10 text-primary" />
      <p className="mt-3 text-lg font-bold">You're all caught up</p>
      <p className="mt-1 text-sm text-muted-foreground">Try widening your filters, or check your matches.</p>
      <Button asChild className="mt-4 rounded-full"><Link to="/matches">See matches</Link></Button>
    </div>
  </motion.div>
);

function MatchDialog({ p, onClose }: { p: ProfileCard | null; onClose: () => void }) {
  const { data: me } = useSuspenseQuery(meQuery);
  const navigate = useNavigate();
  return (
    <Dialog open={!!p} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-sm overflow-hidden rounded-3xl border-0 bg-primary text-center text-primary-foreground">
        <DialogTitle className="text-3xl font-extrabold">It's a match!</DialogTitle>
        <p className="opacity-80">You and {p?.name.split(' ')[0]} both want to connect.</p>
        <div className="my-4 flex justify-center -space-x-4">
          <img src={me?.photoUrl} alt="" className="h-24 w-24 rounded-full border-4 border-primary object-cover" />
          <img src={p?.photoUrl} alt="" className="h-24 w-24 rounded-full border-4 border-accent object-cover" />
        </div>
        <Button className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => p && navigate({ to: '/messages/$id', params: { id: p.id } })}>Send a message</Button>
        <Button variant="ghost" className="text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" onClick={onClose}>Keep discovering</Button>
      </DialogContent>
    </Dialog>
  );
}

function Filters({ filters }: { filters: DiscoverFilters }) {
  const navigate = useNavigate({ from: '/discover' });
  const [f, setF] = useState(filters);
  const [open, setOpen] = useState(false);
  const apply = (v: DiscoverFilters) => { navigate({ search: v }); setOpen(false); };
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button variant="outline" size="sm" className="rounded-full"><SlidersHorizontal className="mr-1.5 h-4 w-4" />Filters</Button></SheetTrigger>
      <SheetContent className="space-y-6">
        <SheetHeader><SheetTitle>Filters</SheetTitle></SheetHeader>
        <div className="space-y-2"><p className="text-sm font-semibold">City</p><Input value={f.city ?? ''} onChange={e => setF({ ...f, city: e.target.value || undefined })} placeholder="Any city" /></div>
        <div className="space-y-2"><p className="text-sm font-semibold">Max budget: {f.maxBudget ? `₹${f.maxBudget.toLocaleString('en-IN')}` : 'Any'}</p>
          <Slider min={5000} max={40000} step={1000} value={[f.maxBudget ?? 40000]} onValueChange={v => setF({ ...f, maxBudget: v[0] === 40000 ? undefined : v[0] })} /></div>
        <div className="space-y-2"><p className="text-sm font-semibold">Gender</p><Chips options={['Any', 'Female', 'Male'] as const} value={f.gender ?? 'Any'} onChange={g => setF({ ...f, gender: g === 'Any' ? undefined : g })} /></div>
        <div className="space-y-2"><p className="text-sm font-semibold">Minimum compatibility: {f.minScore ?? 0}%</p>
          <Slider min={0} max={90} step={5} value={[f.minScore ?? 0]} onValueChange={v => setF({ ...f, minScore: v[0] || undefined })} /></div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => { setF({}); apply({}); }}>Reset</Button>
          <Button className="flex-1" onClick={() => apply(f)}>Apply</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
