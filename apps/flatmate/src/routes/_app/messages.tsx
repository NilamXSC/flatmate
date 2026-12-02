import { createFileRoute, Link, Outlet, useParams } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useDeferredValue, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Search } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Input } from '@project/components/ui/input';
import { Skeleton } from '@project/components/ui/skeleton';
import { matchesQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/messages')({
  head: () => ({ meta: [{ title: 'Messages · Flatmate' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(matchesQuery),
  pendingComponent: () => (
    <div className="space-y-2">{Array.from({ length: 6 }, (_, i) => <div key={i} className="flex items-center gap-3 p-3"><Skeleton className="h-12 w-12 rounded-full" /><div className="flex-1 space-y-2"><Skeleton className="h-4 w-1/3" /><Skeleton className="h-3 w-2/3" /></div></div>)}</div>
  ),
  component: Messages,
});

export const shortTime = (iso: string) => {
  const d = new Date(iso);
  const days = Math.floor((Date.now() - d.getTime()) / 864e5);
  if (d.toDateString() === new Date().toDateString()) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (days < 7) return d.toLocaleDateString([], { weekday: 'short' });
  return d.toLocaleDateString([], { day: 'numeric', month: 'short' });
};

function Messages() {
  const { data } = useSuspenseQuery(matchesQuery);
  const id = useParams({ strict: false }).id;
  const [q, setQ] = useState('');
  const dq = useDeferredValue(q.toLowerCase());
  const list = data.filter(p => !dq || p.name.toLowerCase().includes(dq) || p.lastMessage?.body.toLowerCase().includes(dq));
  return (
    <div className="min-w-0 md:grid md:h-[calc(100dvh-8rem)] md:grid-cols-[minmax(240px,320px)_minmax(0,1fr)] md:overflow-hidden md:rounded-3xl md:border md:bg-card md:shadow-sm xl:grid-cols-[360px_1fr]">
      <div className={cn('md:flex md:min-h-0 md:flex-col md:border-r', id && 'hidden md:flex')}>
        <div className="p-1 pb-3 md:p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={q} onChange={e => setQ(e.target.value)} placeholder="Search conversations" className="h-10 rounded-full pl-9" aria-label="Search conversations" />
          </div>
        </div>
        {data.length === 0 && <p className="p-5 text-sm text-muted-foreground">Match with someone to start chatting. <Link to="/discover" className="font-semibold text-primary">Go to Discover</Link></p>}
        {data.length > 0 && list.length === 0 && <p className="p-5 text-sm text-muted-foreground">No conversations match “{q}”.</p>}
        <div className="space-y-0.5 px-1 md:flex-1 md:overflow-y-auto md:px-2 md:pb-2">
          {list.map((p, idx) => (
            <motion.div key={p.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(idx, 10) * 0.03 }}>
            <Link to="/messages/$id" params={{ id: p.id }} className="pressable flex min-w-0 items-center gap-3 rounded-2xl p-3 hover:bg-muted active:bg-muted" activeProps={{ className: 'bg-secondary hover:bg-secondary' }}>
              <div className="relative shrink-0">
                <img src={p.photoUrl} alt="" loading="lazy" className="h-12 w-12 rounded-full object-cover" />
                {p.lastActiveAt && Date.now() - new Date(p.lastActiveAt).getTime() < 15 * 60e3 && <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-card" aria-label="Active now" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2">
                  <p className={cn('truncate', p.unread ? 'font-extrabold' : 'font-bold')}>{p.name}</p>
                  {p.lastMessage && <span className="shrink-0 text-xs text-muted-foreground">{shortTime(p.lastMessage.sentAt)}</span>}
                </div>
                <p className={cn('truncate text-sm', p.unread ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  {p.lastMessage ? `${p.lastMessage.fromMe ? 'You: ' : ''}${p.lastMessage.body}` : 'New match — say hello 👋'}
                </p>
              </div>
              <AnimatePresence>
                {p.unread > 0 && (
                  <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-accent-foreground">{p.unread}</motion.span>
                )}
              </AnimatePresence>
            </Link>
            </motion.div>
          ))}
        </div>
      </div>
      <div className={cn('md:flex md:min-h-0 md:flex-col', !id && 'hidden md:flex')}>
        <Outlet />
      </div>
    </div>
  );
}
