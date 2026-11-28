import { z } from 'zod';
import { signedInFn } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { findMyProfile, requireMe, toView } from './flatmate.server';

const level = z.number().int().min(1).max(5);

export const profileSchema = z.object({
  name: z.string().trim().min(2, { error: 'Enter your name' }).max(60),
  age: z.number().int().min(17, { error: 'You must be 17 or older' }).max(99),
  gender: z.enum(['Female', 'Male', 'Non-binary']),
  occupation: z.string().trim().min(2, { error: 'Tell people what you do' }).max(80),
  city: z.string().trim().min(2, { error: 'Enter a city' }).max(60),
  area: z.string().trim().max(60),
  budgetMin: z.number().min(0),
  budgetMax: z.number().min(0),
  moveInDate: z.string().nullable(),
  bio: z.string().trim().max(500),
  photoUrl: z.string().url({ error: 'Add a photo' }),
  cleanliness: level,
  sleepSchedule: z.enum(['Early bird', 'Flexible', 'Night owl']),
  cooking: z.enum(['Daily', 'Sometimes', 'Rarely']),
  diet: z.enum(['Vegetarian', 'Non-vegetarian', 'Vegan', 'Eggetarian']),
  smoking: z.enum(['Never', 'Outside only', 'Yes']),
  drinking: z.enum(['Never', 'Socially', 'Regularly']),
  guests: level,
  noiseTolerance: level,
  privacy: level,
  choreSharing: level,
  preferredGender: z.enum(['Any', 'Female', 'Male']),
  accommodation: z.enum(['Have a flat', 'Looking for a flat', 'Either']),
  interests: z.array(z.string().max(30)).max(10),
});
export type ProfileInput = z.infer<typeof profileSchema>;

export const getMe = signedInFn({ method: 'GET', description: "Loads the signed-in user's flatmate profile and settings" }).handler(
  async ({ context }) => {
    const me = await findMyProfile(context.user.id);
    if (!me) return null;
    return {
      ...toView(me),
      discoverable: me.discoverable !== false,
      notifyMatches: me.notifyMatches !== false,
      notifyMessages: me.notifyMessages !== false,
    };
  },
);

export const saveProfile = signedInFn({ method: 'POST', description: "Creates or updates the signed-in user's flatmate profile" })
  .validator(profileSchema)
  .handler(async ({ data, context }) => {
    if (data.budgetMax < data.budgetMin) data.budgetMax = data.budgetMin;
    const existing = await findMyProfile(context.user.id);
    if (existing) {
      await zite.profiles.update({ id: existing.id, record: data });
      return { id: existing.id };
    }
    const created = await zite.profiles.create({
      record: { ...data, owner: context.user.id, isDemo: false, discoverable: true, notifyMatches: true, notifyMessages: true },
    });
    // Demo seeding: a few demo profiles in the user's city (or anywhere) have already liked them.
    const { records: demos } = await zite.profiles.findAll({ filters: { isDemo: true }, limit: 100 });
    const sameCity = demos.filter(d => d.city?.toLowerCase() === data.city.toLowerCase());
    const pick = [...sameCity, ...demos.filter(d => !sameCity.includes(d))].slice(0, 3);
    if (pick.length) {
      await zite.swipes.bulkCreate({
        records: pick.map(d => ({ key: `${d.id}_${created.id}`, fromProfile: d.id, toProfile: created.id, action: 'Like' })),
        matchOn: ['key'],
      });
    }
    return { id: created.id };
  });

export const updateSettings = signedInFn({ method: 'POST', description: 'Updates privacy and notification settings' })
  .validator(z.object({ discoverable: z.boolean().optional(), notifyMatches: z.boolean().optional(), notifyMessages: z.boolean().optional() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    await zite.profiles.update({ id: me.id, record: data });
  });

export const deleteMyProfile = signedInFn({ method: 'POST', description: "Deletes the signed-in user's profile, swipes and messages" }).handler(
  async ({ context }) => {
    const me = await requireMe(context.user.id);
    const [a, b, c, d] = await Promise.all([
      zite.swipes.findAll({ filters: { fromProfile: me.id }, limit: 2000 }),
      zite.swipes.findAll({ filters: { toProfile: me.id }, limit: 2000 }),
      zite.messages.findAll({ filters: { sender: me.id }, limit: 2000 }),
      zite.messages.findAll({ filters: { recipient: me.id }, limit: 2000 }),
    ]);
    await Promise.all([
      ...[...a.records, ...b.records].map(r => zite.swipes.delete({ id: r.id })),
      ...[...c.records, ...d.records].map(r => zite.messages.delete({ id: r.id })),
    ]);
    await zite.profiles.delete({ id: me.id });
  },
);
