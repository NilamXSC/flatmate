import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { hardOk, requireMe, swipeGraph, toCard } from './flatmate.server';

export const getDashboard = signedInFn({ method: 'GET', description: "Summary of the user's matches, likes, messages and top picks" }).handler(
  async ({ context }) => {
    const me = await requireMe(context.user.id);
    const [graph, unread, { records }] = await Promise.all([
      swipeGraph(me.id),
      zite.messages.findAll({ filters: { recipient: me.id, read: false }, limit: 500 }),
      zite.profiles.findAll({ filters: { discoverable: true }, limit: 500 }),
    ]);
    const cards = records.filter(p => p.id !== me.id && p.published !== false && !graph.blocked.has(p.id) && hardOk(me, p)).map(p => toCard(p, me));
    const fresh = cards.filter(c => !graph.myAction.has(c.id)).sort((a, b) => (b.compat?.overall ?? 0) - (a.compat?.overall ?? 0));
    const det = me.details ? JSON.parse(me.details) : {};
    const checklist = [
      { label: 'Add a profile photograph', done: !!me.photoUrl, to: 'about' },
      { label: 'Write a short bio', done: !!me.bio, to: 'about' },
      { label: 'Add your accommodation budget & localities', done: !!me.budgetMax && !!det.localities?.length, to: 'accommodation' },
      { label: 'Complete lifestyle questions', done: !!det.wakeTime && !!det.commonCleaning, to: 'lifestyle' },
      { label: 'Answer household questions', done: !!det.choreSplit && !!det.chores?.length, to: 'household' },
      { label: 'Set flatmate expectations', done: !!det.reqNonSmoker || !!det.prefAgeMin, to: 'expectations' },
      { label: 'Tell people about yourself', done: !!det.idealSunday || !!det.threeThings, to: 'about-you' },
    ];
    const fields = checklist.map(c => c.done);
    return {
      matches: graph.matchIds.filter(id => !graph.blocked.has(id)).length,
      likedMe: graph.likedMe.filter(id => !graph.blocked.has(id)).length,
      unread: unread.records.filter(m => !m.displayTime || m.displayTime <= new Date().toISOString()).length,
      likesSent: [...graph.myAction.values()].filter(a => a === 'Like').length,
      profileStrength: Math.round((fields.filter(Boolean).length / fields.length) * 100),
      checklist,
      published: me.published !== false,
      topPicks: fresh.slice(0, 4),
      avgScore: fresh.length ? Math.round(fresh.reduce((s, c) => s + (c.compat?.overall ?? 0), 0) / fresh.length) : 0,
      remaining: fresh.length,
    };
  },
);
