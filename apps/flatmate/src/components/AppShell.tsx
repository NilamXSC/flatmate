import { Link, useRouterState } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Bell, Heart, Home, LayoutDashboard, LogOut, MessageCircle, Search, Settings, ShieldCheck, User } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { logout } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@project/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { Logo, LogoMark } from './Logo';
import { dashboardQuery, meQuery } from '../lib/queries';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', mobile: 'Home', icon: LayoutDashboard, mIcon: Home },
  { to: '/discover', label: 'Discover', mobile: 'Discover', icon: Search, mIcon: Search },
  { to: '/matches', label: 'Matches', mobile: 'Matches', icon: Heart, mIcon: Heart },
  { to: '/messages', label: 'Messages', mobile: 'Messages', icon: MessageCircle, mIcon: MessageCircle },
  { to: '/profile', label: 'My Profile', mobile: 'Profile', icon: User, mIcon: User },
] as const;

const TITLES: Record<string, string> = {
  dashboard: 'Dashboard', discover: 'Discover', matches: 'Matches', messages: 'Messages',
  profile: 'My Profile', settings: 'Settings', people: 'Profile', verification: 'Trust & Verification',
};

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: s => s.location.pathname });
  const inChat = /^\/messages\/.+/.test(path);
  const title = TITLES[path.split('/')[1] ?? ''] ?? 'Flatmate';
  return (
    <div className="min-h-dvh bg-background">
      <aside className="glass isolate fixed inset-y-0 left-0 z-30 hidden w-20 flex-col border-r px-3 py-6 md:flex lg:w-64 lg:px-4">
        <Link to="/dashboard" className="px-2" aria-label="Flatmate home"><span className="lg:hidden"><LogoMark /></span><span className="hidden lg:inline"><Logo /></span></Link>
        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {[...NAV, { to: '/verification', label: 'Verification', icon: ShieldCheck } as const, { to: '/settings', label: 'Settings', icon: Settings } as const].map(n => (
            <Link key={n.to} to={n.to} title={n.label} className="pressable relative flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:justify-start"
              activeProps={{ className: '!text-primary hover:!bg-transparent' }}>
              {({ isActive }) => (<>
              {isActive && <motion.span layoutId="side-active" className="absolute inset-0 -z-10 rounded-xl bg-secondary" transition={{ type: 'spring', stiffness: 500, damping: 38 }} />}
              <n.icon className="h-5 w-5 shrink-0 lg:h-[18px] lg:w-[18px]" /> <span className="sr-only lg:not-sr-only">{n.label}</span>
              {n.to === '/messages' && <UnreadDot />}
              </>)}
            </Link>
          ))}
        </nav>
        <div className="hidden rounded-2xl bg-primary p-4 text-primary-foreground lg:block">
          <p className="text-sm font-bold">More than a shared rent.</p>
          <p className="mt-1 text-xs opacity-80">A shared understanding.</p>
        </div>
      </aside>
      <div className="md:pl-20 lg:pl-64">
        <header className={cn('glass sticky top-0 z-30 flex min-h-14 items-center justify-between border-b px-4 pt-[env(safe-area-inset-top)] md:h-16 md:px-8', inChat && 'hidden md:flex')}>
          <h1 className="text-lg font-extrabold tracking-tight md:text-xl">
            <span className="md:hidden"><Logo /></span>
            <span className="hidden md:inline">{title}</span>
          </h1>
          <TopActions />
        </header>
        <main className={cn('mx-auto min-w-0 max-w-6xl px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] pr-[max(1rem,env(safe-area-inset-right))] pt-5 md:px-8 md:pb-10 md:pt-8 2xl:max-w-7xl', inChat && 'max-w-none p-0 pb-0 md:px-8 md:pb-8 md:pt-8 2xl:max-w-7xl')}>{inChat ? children : <PageFade>{children}</PageFade>}</main>
      </div>
      {!inChat && <BottomNav />}
    </div>
  );
}

function UnreadDot() {
  const { data } = useQuery({ ...dashboardQuery, refetchInterval: 10000 });
  if (!data?.unread) return null;
  return <span className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-accent lg:static lg:ml-auto lg:h-auto lg:w-auto lg:px-2 lg:text-xs lg:font-bold lg:text-accent-foreground"><span className="sr-only lg:not-sr-only">{data.unread}</span></span>;
}

function TopActions() {
  const { data: me } = useQuery(meQuery);
  const { data: dash } = useQuery(dashboardQuery);
  const likes = me?.settings.notifyLikes === false ? 0 : (dash?.likedMe ?? 0);
  const unread = me?.notifyMessages === false ? 0 : (dash?.unread ?? 0);
  const count = likes + unread;
  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger aria-label={`Notifications${count ? `, ${count} new` : ''}`} className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-muted">
          <Bell className="h-5 w-5" />
          {count > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-background" />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          {me?.settings.notifyLikes !== false && <DropdownMenuItem asChild><Link to="/matches">{likes} {likes === 1 ? 'person' : 'people'} liked you</Link></DropdownMenuItem>}
          {me?.notifyMessages !== false && <DropdownMenuItem asChild><Link to="/messages">{unread} unread messages</Link></DropdownMenuItem>}
          {me?.notifyMatches !== false && <DropdownMenuItem asChild><Link to="/matches">{dash?.matches ?? 0} matches</Link></DropdownMenuItem>}
          {count === 0 && <p className="px-2 py-1.5 text-sm text-muted-foreground">You're all caught up</p>}
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger className="rounded-full" aria-label="Account">
          <Avatar className="h-9 w-9"><AvatarImage src={me?.photoUrl} className="object-cover" /><AvatarFallback>{me?.name?.[0]}</AvatarFallback></Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild><Link to="/profile">My profile</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/verification">Trust & Verification</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/settings">Settings</Link></DropdownMenuItem>
          <DropdownMenuItem onClick={() => logout()}><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function BottomNav() {
  return (
    <nav aria-label="Main" className="glass fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="grid grid-cols-5">
        {NAV.map(n => (
          <Link key={n.to} to={n.to} className="pressable relative flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold text-muted-foreground"
            activeProps={{ className: '!text-primary' }}>
            {({ isActive }) => (<>
              {isActive && <motion.span layoutId="bottom-active" className="absolute top-0 h-[3px] w-8 rounded-full bg-primary" transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
              <motion.span animate={{ scale: isActive ? 1.1 : 1, y: isActive ? -1 : 0 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}><n.mIcon className={cn('h-6 w-6', isActive && n.to === '/matches' && 'fill-primary/15')} /></motion.span>
              <span className="truncate">{n.mobile}</span>
            </>)}
          </Link>
        ))}
      </div>
    </nav>
  );
}

function PageFade({ children }: { children: ReactNode }) {
  const section = useRouterState({ select: s => s.location.pathname.split('/')[1] });
  const reduce = useReducedMotion();
  return (
    <motion.div key={section} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
      {children}
    </motion.div>
  );
}
