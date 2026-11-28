import { createFileRoute, Link, Outlet, useParams } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { cn } from '@project/components/lib/utils';
import { Skeleton } from '@project/components/ui/skeleton';
import { matchesQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/messages')({
  head: () => ({ meta: [{ title: 'Messages · Flatmate' }] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(matchesQuery),
  pendingComponent: () => <Skeleton className="h-[70vh] rounded-3xl" />,
  component: Messages,
});

const time = (iso: string) => {
  const d = new Date(iso);
  return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { day: 'numeric', month: 'short' });
};

function Messages() {
  const { data } = useSuspenseQuery(matchesQuery);
  const id = useParams({ strict: false }).id;
  return (
    <div className="md:grid md:h-[calc(100dvh-8rem)] md:grid-cols-[320px_1fr] md:overflow-hidden md:rounded-3xl md:border md:bg-card md:shadow-sm">
      <div className={cn('md:flex md:flex-col md:overflow-y-auto md:border-r', id && 'hidden md:flex')}>
        <p className="hidden px-5 pb-2 pt-5 text-sm font-bold text-muted-foreground md:block">Conversations</p>
        {data.length === 0 && <p className="p-5 text-sm text-muted-foreground">Match with someone to start chatting.</p>}
        <div className="space-y-1 px-1 md:px-2">
          {data.map(p => (
            <Link key={p.id} to="/messages/$id" params={{ id: p.id }} className="flex items-center gap-3 rounded-2xl p-3 hover:bg-muted" activeProps={{ className: 'bg-secondary' }}>
              <img src={p.photoUrl} alt="" className="h-12 w-12 rounded-full object-cover" />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-2">
                  <p className="truncate font-bold">{p.name}</p>
                  {p.lastMessage && <span className="shrink-0 text-xs text-muted-foreground">{time(p.lastMessage.sentAt)}</span>}
                </div>
                <p className={cn('truncate text-sm', p.unread ? 'font-semibold text-foreground' : 'text-muted-foreground')}>
                  {p.lastMessage ? `${p.lastMessage.fromMe ? 'You: ' : ''}${p.lastMessage.body}` : 'Say hello 👋'}
                </p>
              </div>
              {p.unread > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-accent-foreground">{p.unread}</span>}
            </Link>
          ))}
        </div>
      </div>
      <div className={cn('md:flex md:min-h-0 md:flex-col', !id && 'hidden md:flex')}>
        <Outlet />
      </div>
    </div>
  );
}
