import { createFileRoute, Link } from '@tanstack/react-router';
import { useSuspenseQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { ArrowRight, Heart, MessageCircle, Send, Sparkles } from 'lucide-react';
import { Button } from '@project/components/ui/button';
import { Progress } from '@project/components/ui/progress';
import { Skeleton } from '@project/components/ui/skeleton';
import { CompatRing } from '../../components/Compat';
import { dashboardQuery, meQuery } from '../../lib/queries';

export const Route = createFileRoute('/_app/dashboard')({
  head: () => ({ meta: [{ title: 'Dashboard · Flatmate' }] }),
  loader: ({ context }) => Promise.all([context.queryClient.ensureQueryData(dashboardQuery), context.queryClient.ensureQueryData(meQuery)]),
  pendingComponent: () => <div className="grid gap-4 md:grid-cols-4">{[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-28 rounded-2xl" />)}</div>,
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(dashboardQuery);
  const { data: me } = useSuspenseQuery(meQuery);
  const stats = [
    { label: 'Matches', value: data.matches, icon: Heart, to: '/matches' },
    { label: 'Liked you', value: data.likedMe, icon: Sparkles, to: '/matches' },
    { label: 'Unread messages', value: data.unread, icon: MessageCircle, to: '/messages' },
    { label: 'Likes sent', value: data.likesSent, icon: Send, to: '/discover' },
  ] as const;
  return (
    <div className="space-y-8">
      <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground md:p-8">
        <p className="text-sm font-semibold opacity-80">Hi {me?.name.split(' ')[0]} 👋</p>
        <h2 className="mt-1 max-w-lg text-2xl font-extrabold tracking-tight md:text-3xl">
          {data.remaining} people in your feed, averaging {data.avgScore}% compatibility.
        </h2>
        <Button asChild className="mt-5 rounded-full bg-accent text-accent-foreground hover:bg-accent/90">
          <Link to="/discover">Start discovering <ArrowRight className="ml-1 h-4 w-4" /></Link>
        </Button>
      </motion.section>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        {stats.map(s => (
          <Link key={s.label} to={s.to} className="rounded-2xl border bg-card p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <s.icon className="h-5 w-5 text-primary" />
            <p className="mt-3 text-3xl font-extrabold">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </Link>
        ))}
      </section>
      <div className="grid gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-lg font-extrabold">Top picks for you</h3>
            <Link to="/discover" className="text-sm font-semibold text-primary">See all</Link>
          </div>
          {data.topPicks.length === 0 ? (
            <p className="rounded-2xl border bg-card p-6 text-muted-foreground">You've seen everyone for now. Check back soon!</p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {data.topPicks.map(p => (
                <Link key={p.id} to="/people/$id" params={{ id: p.id }} className="flex items-center gap-3 rounded-2xl border bg-card p-3 shadow-sm transition hover:shadow-md">
                  <img src={p.photoUrl} alt="" className="h-16 w-16 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{p.name}, {p.age}</p>
                    <p className="truncate text-sm text-muted-foreground">{p.occupation} · {p.city}</p>
                  </div>
                  <CompatRing value={p.compat?.overall ?? 0} size={52} />
                </Link>
              ))}
            </div>
          )}
        </section>
        <section className="rounded-2xl border bg-card p-5 shadow-sm">
          <h3 className="font-extrabold">Profile strength</h3>
          <p className="mt-1 text-sm text-muted-foreground">Complete profiles get better matches.</p>
          <p className="mt-4 text-3xl font-extrabold text-primary">{data.profileStrength}%</p>
          <Progress value={data.profileStrength} className="mt-2 h-2" />
          <Button asChild variant="outline" className="mt-5 w-full rounded-full"><Link to="/profile">Improve profile</Link></Button>
        </section>
      </div>
    </div>
  );
}
