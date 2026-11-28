import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { requireMe, swipeGraph, toCard } from './flatmate.server';

export const getDashboard = signedInFn({ method: 'GET', description: "Summary of the user's matches, likes, messages and top picks" }).handler(
  async ({ context }) => {
    const me = await requireMe(context.user.id);
    const [graph, unread, { records }] = await Promise.all([
      swipeGraph(me.id),
      zite.messages.findAll({ filters: { recipient: me.id, read: false }, limit: 500 }),
      zite.profiles.findAll({ filters: { discoverable: true }, limit: 500 }),
    ]);
    const cards = records.filter(p => p.id !== me.id && !graph.blocked.has(p.id)).map(p => toCard(p, me));
    const fresh = cards.filter(c => !graph.myAction.has(c.id)).sort((a, b) => (b.compat?.overall ?? 0) - (a.compat?.overall ?? 0));
    const fields = [me.bio, me.photoUrl, me.occupation, me.area, me.moveInDate, me.interests?.length ? 'x' : ''];
    return {
      matches: graph.matchIds.filter(id => !graph.blocked.has(id)).length,
      likedMe: graph.likedMe.filter(id => !graph.blocked.has(id)).length,
      unread: unread.records.length,
      likesSent: [...graph.myAction.values()].filter(a => a === 'Like').length,
      profileStrength: Math.round(40 + (fields.filter(Boolean).length / fields.length) * 60),
      topPicks: fresh.slice(0, 4),
      avgScore: fresh.length ? Math.round(fresh.reduce((s, c) => s + (c.compat?.overall ?? 0), 0) / fresh.length) : 0,
      remaining: fresh.length,
    };
  },
);
