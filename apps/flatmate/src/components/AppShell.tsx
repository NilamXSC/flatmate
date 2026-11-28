import { Link, useRouterState } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Bell, Heart, Home, LayoutDashboard, LogOut, MessageCircle, Search, Settings, User } from 'lucide-react';
import { logout } from 'zitejs/auth';
import { cn } from '@project/components/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@project/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { Logo } from './Logo';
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
  profile: 'My Profile', settings: 'Settings', people: 'Profile',
};

export function AppShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: s => s.location.pathname });
  const inChat = /^\/messages\/.+/.test(path);
  const title = TITLES[path.split('/')[1] ?? ''] ?? 'Flatmate';
  return (
    <div className="min-h-dvh bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-card px-4 py-6 md:flex">
        <Link to="/dashboard" className="px-2"><Logo /></Link>
        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {[...NAV, { to: '/settings', label: 'Settings', icon: Settings } as const].map(n => (
            <Link key={n.to} to={n.to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{ className: '!bg-secondary !text-primary' }}>
              <n.icon className="h-[18px] w-[18px]" /> {n.label}
              {n.to === '/messages' && <UnreadDot />}
            </Link>
          ))}
        </nav>
        <div className="rounded-2xl bg-primary p-4 text-primary-foreground">
          <p className="text-sm font-bold">More than a shared rent.</p>
          <p className="mt-1 text-xs opacity-80">A shared understanding.</p>
        </div>
      </aside>
      <div className="md:pl-64">
        <header className={cn('sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background/85 px-4 backdrop-blur md:h-16 md:px-8', inChat && 'hidden md:flex')}>
          <h1 className="text-lg font-extrabold tracking-tight md:text-xl">
            <span className="md:hidden"><Logo /></span>
            <span className="hidden md:inline">{title}</span>
          </h1>
          <TopActions />
        </header>
        <main className={cn('mx-auto max-w-6xl px-4 pb-28 pt-5 md:px-8 md:pb-10 md:pt-8', inChat && 'max-w-none p-0 pb-0 md:px-8 md:pb-8 md:pt-8')}>{children}</main>
      </div>
      {!inChat && <BottomNav />}
    </div>
  );
}

function UnreadDot() {
  const { data } = useQuery({ ...dashboardQuery, refetchInterval: 10000 });
  if (!data?.unread) return null;
  return <span className="ml-auto rounded-full bg-accent px-2 text-xs font-bold text-accent-foreground">{data.unread}</span>;
}

function TopActions() {
  const { data: me } = useQuery(meQuery);
  const { data: dash } = useQuery(dashboardQuery);
  const count = (dash?.likedMe ?? 0) + (dash?.unread ?? 0);
  return (
    <div className="flex items-center gap-2">
      <DropdownMenu>
        <DropdownMenuTrigger className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-muted" aria-label="Notifications">
          <Bell className="h-5 w-5" />
          {count > 0 && <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-background" />}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuItem asChild><Link to="/matches">{dash?.likedMe ?? 0} people liked you</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/messages">{dash?.unread ?? 0} unread messages</Link></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <DropdownMenu>
        <DropdownMenuTrigger className="rounded-full" aria-label="Account">
          <Avatar className="h-9 w-9"><AvatarImage src={me?.photoUrl} className="object-cover" /><AvatarFallback>{me?.name?.[0]}</AvatarFallback></Avatar>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild><Link to="/profile">My profile</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link to="/settings">Settings</Link></DropdownMenuItem>
          <DropdownMenuItem onClick={() => logout()}><LogOut className="mr-2 h-4 w-4" />Sign out</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function BottomNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t bg-card/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="grid grid-cols-5">
        {NAV.map(n => (
          <Link key={n.to} to={n.to} className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold text-muted-foreground"
            activeProps={{ className: '!text-primary' }}>
            <n.mIcon className="h-6 w-6" />
            {n.mobile}
          </Link>
        ))}
      </div>
    </nav>
  );
}
