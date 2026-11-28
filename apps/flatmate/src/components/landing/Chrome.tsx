import { Link, useRouteContext } from '@tanstack/react-router';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { loginWithRedirect } from 'zitejs/auth';
import { Button } from '@project/components/ui/button';
import { Logo } from '../Logo';

const LINKS = [['Home', '#top'], ['How It Works', '#how'], ['Why Flatmate', '#why'], ['Safety', '#safety']] as const;

export function useStart() {
  const { user } = useRouteContext({ from: '__root__' });
  return { signedIn: !!user, start: () => loginWithRedirect({ redirectUrl: '/dashboard' }) };
}

export function CTAButton({ children, className, variant }: { children: React.ReactNode; className?: string; variant?: 'outline' }) {
  const { signedIn, start } = useStart();
  if (signedIn) return <Button asChild size="lg" variant={variant} className={className}><Link to="/dashboard">{children}</Link></Button>;
  return <Button size="lg" variant={variant} className={className} onClick={start}>{children}</Button>;
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const { signedIn, start } = useStart();
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-background/80 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <a href="#top"><Logo /></a>
        <nav className="hidden items-center gap-8 text-sm font-semibold text-muted-foreground md:flex">
          {LINKS.map(([l, h]) => <a key={h} href={h} className="hover:text-foreground">{l}</a>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {signedIn ? <Button asChild className="rounded-full"><Link to="/dashboard">Open app</Link></Button> : (
            <>
              <Button variant="ghost" onClick={start}>Sign In</Button>
              <Button className="rounded-full" onClick={start}>Get Started</Button>
            </>
          )}
        </div>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="space-y-1 border-t bg-background px-4 pb-4 md:hidden">
          {LINKS.map(([l, h]) => <a key={h} href={h} onClick={() => setOpen(false)} className="block py-3 font-semibold">{l}</a>)}
          {signedIn ? <Button asChild className="w-full rounded-full"><Link to="/dashboard">Open app</Link></Button> : (
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Button variant="outline" onClick={start}>Sign In</Button>
              <Button onClick={start}>Get Started</Button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export function Footer() {
  const cols = [
    ['Product', [['How It Works', '#how'], ['Why Flatmate', '#why'], ['Safety', '#safety']]],
    ['Company', [['About', '#why'], ['Contact', 'mailto:hello@flatmate.app']]],
    ['Legal', [['Privacy Policy', '#faq'], ['Terms', '#faq']]],
  ] as const;
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto grid gap-10 px-4 py-14 md:grid-cols-4">
        <div>
          <p className="text-2xl font-extrabold">flatmate</p>
          <p className="mt-2 text-sm opacity-75">More than a shared rent. A shared understanding.</p>
          <div className="mt-4 flex gap-3 text-sm opacity-80">
            <a href="https://instagram.com" target="_blank" rel="noreferrer">Instagram</a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer">LinkedIn</a>
            <a href="https://x.com" target="_blank" rel="noreferrer">X</a>
          </div>
        </div>
        {cols.map(([t, links]) => (
          <div key={t}>
            <p className="text-sm font-bold">{t}</p>
            <ul className="mt-3 space-y-2 text-sm opacity-75">{links.map(([l, h]) => <li key={l}><a href={h} className="hover:opacity-100">{l}</a></li>)}</ul>
          </div>
        ))}
      </div>
      <p className="border-t border-white/10 py-5 text-center text-xs opacity-60">© 2026 Flatmate · A product demonstration prototype</p>
    </footer>
  );
}
