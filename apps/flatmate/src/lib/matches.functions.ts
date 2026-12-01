import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { pairKey } from './compat';
import { first, profilesByIds, requireMe, swipeGraph, toCard } from './flatmate.server';

export const listMatches = signedInFn({ method: 'GET', description: "Lists the user's mutual matches with their latest message" }).handler(
  async ({ context }) => {
    const me = await requireMe(context.user.id);
    const graph = await swipeGraph(me.id);
    const ids = graph.matchIds.filter(id => !graph.blocked.has(id));
    const [people, sent, received] = await Promise.all([
      profilesByIds(ids),
      zite.messages.findAll({ filters: { sender: me.id }, limit: 2000 }),
      zite.messages.findAll({ filters: { recipient: me.id }, limit: 2000 }),
    ]);
    const now = new Date().toISOString();
    const at = (x: (typeof sent.records)[number]) => x.displayTime ?? x.sentAt ?? '';
    const all = [...sent.records, ...received.records].filter(x => at(x) <= now).sort((a, b) => at(a).localeCompare(at(b)));
    return people
      .map(p => {
        const key = pairKey(me.id, p.id);
        const thread = all.filter(m => m.conversationKey === key);
        const last = thread.at(-1);
        const unread = thread.filter(m => first(m.recipient) === me.id && !m.read).length;
        return {
          ...toCard(p, me, { matched: true }),
          lastMessage: last ? { body: last.body ?? '', sentAt: at(last), fromMe: first(last.sender) === me.id } : null,
          unread,
        };
      })
      .sort((a, b) => (b.lastMessage?.sentAt ?? '').localeCompare(a.lastMessage?.sentAt ?? ''));
  },
);

export const unmatch = signedInFn({ method: 'POST', description: 'Removes a match by changing the like to a pass' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    await zite.swipes.bulkCreate({
      records: [{ key: `${me.id}_${data.id}`, fromProfile: me.id, toProfile: data.id, action: 'Pass' }],
      matchOn: ['key'],
    });
  });

export const blockProfile = signedInFn({ method: 'POST', description: 'Blocks a profile so neither person sees the other' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    if (data.id === me.id) throw new ZiteError('BAD_REQUEST', "You can't block yourself");
    await zite.swipes.bulkCreate({
      records: [{ key: `${me.id}_${data.id}`, fromProfile: me.id, toProfile: data.id, action: 'Block' }],
      matchOn: ['key'],
    });
  });

export const reportProfile = signedInFn({ method: 'POST', description: 'Reports a profile for review and blocks it' })
  .validator(z.object({ id: z.string(), reason: z.string().trim().min(5, { error: 'Tell us a little more' }).max(1000) }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    await Promise.all([
      zite.reports.create({ record: { reason: data.reason, reporter: me.id, reportedProfile: data.id } }),
      zite.swipes.bulkCreate({
        records: [{ key: `${me.id}_${data.id}`, fromProfile: me.id, toProfile: data.id, action: 'Block' }],
        matchOn: ['key'],
      }),
    ]);
  });

export const listBlocked = signedInFn({ method: 'GET', description: 'Lists profiles the user has blocked' }).handler(async ({ context }) => {
  const me = await requireMe(context.user.id);
  const graph = await swipeGraph(me.id);
  const ids = [...graph.myAction.entries()].filter(([, a]) => a === 'Block').map(([id]) => id);
  const people = await profilesByIds(ids);
  return people.map(p => ({ id: p.id, name: p.name ?? '', photoUrl: p.photoUrl ?? '' }));
});

export const unblockProfile = signedInFn({ method: 'POST', description: 'Unblocks a profile' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const s = await zite.swipes.findOne({ filters: { key: `${me.id}_${data.id}` } });
    if (s?.action === 'Block') await zite.swipes.delete({ id: s.id });
  });
