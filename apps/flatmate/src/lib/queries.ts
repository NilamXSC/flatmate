import { queryOptions } from '@tanstack/react-query';
import { getMe } from './profile.functions';
import { getDashboard } from './dashboard.functions';
import { getPerson, listDiscover, listLikedMe, type DiscoverFiltersInput } from './discover.functions';
import { listBlocked, listMatches } from './matches.functions';
import { getThread } from './messages.functions';
import { listMyVerifications } from './verification.functions';

export type DiscoverFilters = DiscoverFiltersInput;

export const meQuery = queryOptions({ queryKey: ['profiles', 'me'], queryFn: () => getMe() });
export const dashboardQuery = queryOptions({ queryKey: ['profiles', 'dashboard'], queryFn: () => getDashboard() });
export const discoverQuery = (f: DiscoverFilters, offset = 0) =>
  queryOptions({ queryKey: ['profiles', 'discover', f, offset], queryFn: () => listDiscover({ data: { ...f, offset } }) });
export const personQuery = (id: string) =>
  queryOptions({ queryKey: ['profiles', 'person', id], queryFn: () => getPerson({ data: { id } }) });
export const likedMeQuery = queryOptions({ queryKey: ['profiles', 'likedMe'], queryFn: () => listLikedMe() });
export const matchesQuery = queryOptions({ queryKey: ['profiles', 'matches'], queryFn: () => listMatches(), refetchInterval: 5000 });
export const blockedQuery = queryOptions({ queryKey: ['profiles', 'blocked'], queryFn: () => listBlocked() });
export const threadQuery = (id: string) =>
  queryOptions({ queryKey: ['profiles', 'thread', id], queryFn: () => getThread({ data: { id } }), refetchInterval: 2000 });
export const verificationsQuery = queryOptions({ queryKey: ['verifications', 'mine'], queryFn: () => listMyVerifications() });
