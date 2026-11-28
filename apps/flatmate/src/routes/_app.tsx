import { createFileRoute, Outlet, redirect, useRouterState } from '@tanstack/react-router';
import { loginHref } from 'zitejs/start';
import { AppShell } from '../components/AppShell';
import { meQuery } from '../lib/queries';

export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  beforeLoad: async ({ context, location }) => {
    if (!context.user) throw redirect({ href: loginHref(location.href), reloadDocument: true });
    const me = await context.queryClient.ensureQueryData(meQuery);
    if (!me && location.pathname !== '/onboarding') throw redirect({ to: '/onboarding' });
    return { user: context.user };
  },
  component: Layout,
});

function Layout() {
  const path = useRouterState({ select: s => s.location.pathname });
  if (path === '/onboarding') return <Outlet />;
  return (
    <AppShell>
      <Outlet />
    </AppShell>
  );
}
