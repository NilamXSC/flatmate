import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { pairKey } from './compat';
import { assertMatched, first, requireMe, toCard } from './flatmate.server';

const DEMO_REPLIES = [
  'Hey! Great to match with you 😊 What area are you hoping to live in?',
  'That sounds good to me. How do you usually like to split chores?',
  "Nice! I'm pretty flexible on move-in dates. Want to do a quick video call this week?",
  'Haha same here. Do you cook much? I usually make dinner on weekdays.',
  'Sounds like we would get along. Shall we visit a couple of flats together?',
];

export const getThread = signedInFn({ method: 'GET', description: 'Loads a conversation with a match and marks it read' })
  .validator(z.object({ id: z.string() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const other = await zite.profiles.findOne({ id: data.id });
    if (!other) throw new ZiteError('NOT_FOUND', 'Conversation not found');
    await assertMatched(me.id, other.id);
    const { records } = await zite.messages.findAll({
      filters: { conversationKey: pairKey(me.id, other.id) },
      sort: [{ field: 'sentAt', direction: 'asc' }],
      limit: 1000,
    });
    const unread = records.filter(m => first(m.recipient) === me.id && !m.read);
    await Promise.all(unread.map(m => zite.messages.update({ id: m.id, record: { read: true } })));
    return {
      other: toCard(other, me),
      messages: records.map(m => ({
        id: m.id,
        body: m.body ?? '',
        sentAt: m.sentAt ?? '',
        fromMe: first(m.sender) === me.id,
      })),
    };
  });

export const sendMessage = signedInFn({ method: 'POST', description: 'Sends a message to a match' })
  .validator(z.object({ id: z.string(), body: z.string().trim().min(1).max(2000) }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const other = await zite.profiles.findOne({ id: data.id });
    if (!other) throw new ZiteError('NOT_FOUND', 'Conversation not found');
    await assertMatched(me.id, other.id);
    const key = pairKey(me.id, other.id);
    await zite.messages.create({ record: { body: data.body, conversationKey: key, sender: me.id, recipient: other.id } });
    if (other.isDemo) {
      const { records } = await zite.messages.findAll({ filters: { conversationKey: key, sender: other.id }, limit: 50 });
      const reply = DEMO_REPLIES[records.length % DEMO_REPLIES.length];
      await zite.messages.create({ record: { body: reply, conversationKey: key, sender: other.id, recipient: me.id } });
    }
  });
