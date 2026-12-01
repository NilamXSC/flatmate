import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { compatibility } from './compat';
import { ageOf, badgeMap, detailsOf, hardOk, profilesByIds, requireMe, swipeGraph, toCard, toHabits, touch } from './flatmate.server';

export const discoverFilters = z.object({
  city: z.string().max(60).optional(),
  locality: z.string().max(60).optional(),
  maxBudget: z.number().optional(),
  gender: z.enum(['Any', 'Female', 'Male']).optional(),
  ageMin: z.number().optional(),
  ageMax: z.number().optional(),
  occupation: z.enum(['Any', 'Student', 'Professional']).optional(),
  moveBy: z.string().optional(),
  accommodation: z.enum(['Have a flat', 'Looking for a flat']).optional(),
  roomType: z.enum(['Private room', 'Shared room']).optional(),
  nonSmoker: z.boolean().optional(),
  petFriendly: z.boolean().optional(),
  minClean: z.number().optional(),
  quiet: z.boolean().optional(),
  fewGuests: z.boolean().optional(),
  minScore: z.number().optional(),
  sort: z.enum(['compatibility', 'budget', 'recent']).optional(),
});
export type DiscoverFiltersInput = z.infer<typeof discoverFilters>;

const isVisible = (p: { published?: boolean; discoverable?: boolean }) => p.published !== false && p.discoverable !== false;

export const listDiscover = signedInFn({ method: 'GET', description: 'Lists compatible people the user has not swiped on, with filters and sorting' })
  .validator(discoverFilters.extend({ offset: z.number().int().min(0).default(0) }))
  .handler(async ({ data: f, context }) => {
    const me = await requireMe(context.user.id);
    const [{ records }, graph, badges] = await Promise.all([
      zite.profiles.findAll({ filters: { discoverable: true }, limit: 2000 }),
      swipeGraph(me.id),
      badgeMap(),
      touch(me.id),
    ]);
    const low = (s?: string) => (s ?? '').toLowerCase();
    const list = records
      .filter(p => p.id !== me.id && isVisible(p) && !graph.myAction.has(p.id) && !graph.blocked.has(p.id) && hardOk(me, p))
      .filter(p => {
        const d = detailsOf(p);
        const age = ageOf(p) ?? 0;
        const student = d.occupationType === 'Student' || /student/i.test(p.occupation ?? '');
        if (f.city && !low(p.city).includes(low(f.city))) return false;
        if (f.locality && ![p.area, ...(d.localities ?? [])].some(l => low(l).includes(low(f.locality)))) return false;
        if (f.maxBudget && (p.budgetMin ?? 0) > f.maxBudget) return false;
        if (f.gender && f.gender !== 'Any' && p.gender !== f.gender) return false;
        if (f.ageMin && age < f.ageMin) return false;
        if (f.ageMax && age > f.ageMax) return false;
        if (f.occupation === 'Student' && !student) return false;
        if (f.occupation === 'Professional' && student) return false;
        if (f.moveBy && p.moveInDate && p.moveInDate > f.moveBy) return false;
        if (f.accommodation && p.accommodation !== f.accommodation && p.accommodation !== 'Either') return false;
        if (f.roomType && d.roomType && d.roomType !== f.roomType) return false;
        if (f.nonSmoker && p.smoking !== 'Never') return false;
        if (f.petFriendly && d.pets === 'No pets please') return false;
        if (f.minClean && (p.cleanliness ?? 0) < f.minClean) return false;
        if (f.quiet && (p.noiseTolerance ?? 3) > 3) return false;
        if (f.fewGuests && (p.guests ?? 3) > 2) return false;
        return true;
      })
      .map(p => toCard(p, me, { badges: badges.get(p.id) }))
      .filter(p => !f.minScore || (p.compat?.overall ?? 0) >= f.minScore);
    if (f.sort === 'budget') list.sort((a, b) => a.budgetMin - b.budgetMin);
    else if (f.sort === 'recent') list.sort((a, b) => (b.lastActiveAt ?? '').localeCompare(a.lastActiveAt ?? ''));
    else list.sort((a, b) => (b.compat?.overall ?? 0) - (a.compat?.overall ?? 0));
    return { items: list.slice(f.offset, f.offset + 20), total: list.length, nextOffset: f.offset + 20 < list.length ? f.offset + 20 : null };
  });

export const swipe = signedInFn({ method: 'POST', description: 'Likes or passes on a profile and reports whether it became a match' })
  .validator(z.object({ id: z.string(), action: z.enum(['Like', 'Pass']) }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const other = await zite.profiles.findOne({ id: data.id });
    if (!other || other.id === me.id) throw new ZiteError('NOT_FOUND', 'Profile not found');
    // Upsert on a deterministic key: repeated taps can never create duplicate likes.
    await zite.swipes.bulkCreate({
      records: [{ key: `${me.id}_${other.id}`, fromProfile: me.id, toProfile: other.id, action: data.action }],
      matchOn: ['key'],
    });
    if (data.action !== 'Like') return { matched: false, score: 0 };
    const score = compatibility(toHabits(me), toHabits(other)).overall;
    const back = await zite.swipes.findOne({ filters: { key: `${other.id}_${me.id}` } });
    if (back?.action === 'Like') return { matched: true, score };
    if (other.isDemo && score >= 62 && hardOk(me, other)) {
      await zite.swipes.bulkCreate({
        records: [{ key: `${other.id}_${me.id}`, fromProfile: other.id, toProfile: me.id, action: 'Like' }],
        matchOn: ['key'],
      });
      return { matched: true, score };
    }
    return { matched: false, score };
  });

export const undoPass = signedInFn({ method: 'POST', description: 'Undoes the most recent pass on a profile' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const s = await zite.swipes.findOne({ filters: { key: `${me.id}_${data.id}` } });
    if (!s || s.action !== 'Pass') throw new ZiteError('BAD_REQUEST', 'Only a pass can be undone');
    await zite.swipes.delete({ id: s.id });
  });

export const getPerson = signedInFn({ method: 'GET', description: 'Loads one profile with its compatibility to the user' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const [p, graph, badges] = await Promise.all([zite.profiles.findOne({ id: data.id }), swipeGraph(me.id), badgeMap()]);
    if (!p || p.id === me.id || graph.blocked.has(p.id)) return null;
    const matched = graph.matchIds.includes(p.id);
    if (!isVisible(p) && !matched) return null;
    return { ...toCard(p, me, { badges: badges.get(p.id), matched }), myAction: graph.myAction.get(p.id) ?? null, matched };
  });

export const listLikedMe = signedInFn({ method: 'GET', description: "Lists people who liked the user but haven't been answered" }).handler(async ({ context }) => {
  const me = await requireMe(context.user.id);
  const [graph, badges] = await Promise.all([swipeGraph(me.id), badgeMap()]);
  const people = await profilesByIds(graph.likedMe.filter(id => !graph.blocked.has(id)));
  return people.map(p => toCard(p, me, { badges: badges.get(p.id) }));
});
