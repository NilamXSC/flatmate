import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { compatibility } from './compat';
import { profilesByIds, requireMe, swipeGraph, toCard } from './flatmate.server';

export const listDiscover = signedInFn({ method: 'GET', description: 'Lists compatible people the user has not swiped on yet' })
  .validator(
    z.object({
      city: z.string().optional(),
      maxBudget: z.number().optional(),
      gender: z.enum(['Any', 'Female', 'Male']).optional(),
      minScore: z.number().optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const [{ records }, graph] = await Promise.all([
      zite.profiles.findAll({ filters: { discoverable: true }, limit: 500 }),
      swipeGraph(me.id),
    ]);
    return records
      .filter(p => p.id !== me.id && !graph.myAction.has(p.id) && !graph.blocked.has(p.id))
      .filter(p => !data.city || p.city?.toLowerCase().includes(data.city.toLowerCase()))
      .filter(p => !data.maxBudget || (p.budgetMin ?? 0) <= data.maxBudget)
      .filter(p => !data.gender || data.gender === 'Any' || p.gender === data.gender)
      .map(p => toCard(p, me))
      .filter(p => !data.minScore || (p.compat?.overall ?? 0) >= data.minScore)
      .sort((a, b) => (b.compat?.overall ?? 0) - (a.compat?.overall ?? 0));
  });

export const swipe = signedInFn({ method: 'POST', description: 'Likes or passes on a profile and reports whether it became a match' })
  .validator(z.object({ id: z.string(), action: z.enum(['Like', 'Pass']) }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const other = await zite.profiles.findOne({ id: data.id });
    if (!other || other.id === me.id) throw new ZiteError('NOT_FOUND', 'Profile not found');
    await zite.swipes.bulkCreate({
      records: [{ key: `${me.id}_${other.id}`, fromProfile: me.id, toProfile: other.id, action: data.action }],
      matchOn: ['key'],
    });
    if (data.action !== 'Like') return { matched: false };
    const back = await zite.swipes.findOne({ filters: { key: `${other.id}_${me.id}` } });
    if (back?.action === 'Like') return { matched: true };
    // Demo profiles like you back when you're a reasonable fit.
    if (other.isDemo && compatibility(me, other).overall >= 62) {
      await zite.swipes.bulkCreate({
        records: [{ key: `${other.id}_${me.id}`, fromProfile: other.id, toProfile: me.id, action: 'Like' }],
        matchOn: ['key'],
      });
      return { matched: true };
    }
    return { matched: false };
  });

export const getPerson = signedInFn({ method: 'GET', description: 'Loads one profile with its compatibility to the user' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const [p, graph] = await Promise.all([zite.profiles.findOne({ id: data.id }), swipeGraph(me.id)]);
    if (!p || graph.blocked.has(p.id) || (p.discoverable === false && !graph.matchIds.includes(p.id))) return null;
    return {
      ...toCard(p, me),
      myAction: graph.myAction.get(p.id) ?? null,
      matched: graph.matchIds.includes(p.id),
    };
  });

export const listLikedMe = signedInFn({ method: 'GET', description: "Lists people who liked the user but haven't been answered" }).handler(
  async ({ context }) => {
    const me = await requireMe(context.user.id);
    const graph = await swipeGraph(me.id);
    const people = await profilesByIds(graph.likedMe.filter(id => !graph.blocked.has(id)));
    return people.map(p => toCard(p, me));
  },
);
