import { cn } from '@project/components/lib/utils';

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8', className)} aria-hidden>
      <rect width="32" height="32" rx="9" className="fill-primary" />
      <path d="M7 16.5 16 9l9 7.5" fill="none" stroke="hsl(var(--primary-foreground))" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12.5" cy="19.5" r="2.6" className="fill-accent" />
      <circle cx="19.5" cy="19.5" r="2.6" fill="hsl(var(--secondary))" />
      <path d="M10 25c.8-1.6 1.6-2.2 2.5-2.2S14.2 23.4 15 25M17 25c.8-1.6 1.6-2.2 2.5-2.2S21.2 23.4 22 25" fill="none" stroke="hsl(var(--primary-foreground))" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className="text-xl font-extrabold tracking-tight text-primary">flatmate</span>
    </span>
  );
}
