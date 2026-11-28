import { zite, type ProfilesRecordType } from 'zitejs/db';
import { ZiteError } from 'zitejs/start';
import { compatibility } from './compat';
import type { ProfileCard, ProfileView } from './types';
export type { ProfileCard, ProfileView } from './types';

export const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

export function toView(p: ProfilesRecordType): ProfileView {
  return {
    id: p.id,
    name: p.name ?? 'Flatmate',
    age: p.age ?? null,
    gender: p.gender ?? '',
    occupation: p.occupation ?? '',
    city: p.city ?? '',
    area: p.area ?? '',
    budgetMin: p.budgetMin ?? 0,
    budgetMax: p.budgetMax ?? 0,
    moveInDate: p.moveInDate ?? null,
    bio: p.bio ?? '',
    photoUrl: p.photoUrl ?? '',
    cleanliness: p.cleanliness ?? 3,
    sleepSchedule: p.sleepSchedule ?? 'Flexible',
    cooking: p.cooking ?? 'Sometimes',
    diet: p.diet ?? '',
    smoking: p.smoking ?? 'Never',
    drinking: p.drinking ?? 'Never',
    guests: p.guests ?? 3,
    noiseTolerance: p.noiseTolerance ?? 3,
    privacy: p.privacy ?? 3,
    choreSharing: p.choreSharing ?? 3,
    preferredGender: p.preferredGender ?? 'Any',
    accommodation: p.accommodation ?? 'Either',
    interests: p.interests ?? [],
    isDemo: Boolean(p.isDemo),
  };
}

export const toCard = (p: ProfilesRecordType, me?: ProfilesRecordType | null): ProfileCard => ({
  ...toView(p),
  compat: me ? compatibility(me, p) : null,
});

export async function findMyProfile(userId: string) {
  return zite.profiles.findOne({ filters: { owner: userId } });
}

export async function requireMe(userId: string) {
  const me = await findMyProfile(userId);
  if (!me) throw new ZiteError('BAD_REQUEST', 'Please finish setting up your profile first');
  return me;
}

/** Swipes I made and swipes made on me. */
export async function swipeGraph(meId: string) {
  const [mine, onMe] = await Promise.all([
    zite.swipes.findAll({ filters: { fromProfile: meId }, limit: 2000 }),
    zite.swipes.findAll({ filters: { toProfile: meId }, limit: 2000 }),
  ]);
  const myAction = new Map<string, string>();
  for (const s of mine.records) {
    const to = first(s.toProfile);
    if (to) myAction.set(to, s.action ?? '');
  }
  const theirAction = new Map<string, string>();
  for (const s of onMe.records) {
    const from = first(s.fromProfile);
    if (from) theirAction.set(from, s.action ?? '');
  }
  const matchIds = [...myAction.entries()]
    .filter(([id, a]) => a === 'Like' && theirAction.get(id) === 'Like')
    .map(([id]) => id);
  const blocked = new Set(
    [...myAction.entries(), ...theirAction.entries()].filter(([, a]) => a === 'Block').map(([id]) => id),
  );
  const likedMe = [...theirAction.entries()]
    .filter(([id, a]) => a === 'Like' && !myAction.has(id))
    .map(([id]) => id);
  return { myAction, theirAction, matchIds, blocked, likedMe };
}

export async function assertMatched(meId: string, otherId: string) {
  const g = await swipeGraph(meId);
  if (!g.matchIds.includes(otherId) || g.blocked.has(otherId)) {
    throw new ZiteError('FORBIDDEN', 'You can only message people you have matched with');
  }
}

export async function profilesByIds(ids: string[]) {
  if (!ids.length) return [];
  const wanted = new Set(ids);
  const { records } = await zite.profiles.findAll({ limit: 2000 });
  return records.filter(r => wanted.has(r.id));
}
