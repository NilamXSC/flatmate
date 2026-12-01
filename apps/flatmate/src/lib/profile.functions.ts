import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { findMyProfile, requireMe, settingsOf, toView } from './flatmate.server';
import { seedDemoActivity } from './demo.server';
import { ageFromDob, detailsSchema, normalizeUsername, settingsSchema, usernameProblem } from './details';

const level = z.number().int().min(1).max(5);

export const profileSchema = z.object({
  name: z.string().trim().min(2, { error: 'Enter your name' }).max(60),
  username: z.string().trim().refine(u => !usernameProblem(u), { error: '4–20 letters, numbers or underscores (not reserved)' }),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { error: 'Add your date of birth' }).refine(d => (ageFromDob(d) ?? 0) >= 18, { error: 'You must be 18 or older' }),
  gender: z.enum(['Female', 'Male', 'Non-binary']),
  occupation: z.string().trim().min(2, { error: 'Tell people what you do' }).max(80),
  city: z.string().trim().min(2, { error: 'Enter a city' }).max(60),
  area: z.string().trim().max(60),
  budgetMin: z.number().min(0).max(500000),
  budgetMax: z.number().min(0).max(500000),
  moveInDate: z.string().nullable(),
  bio: z.string().trim().max(500),
  photoUrl: z.string().url({ error: 'Add a profile photo' }),
  cleanliness: level,
  sleepSchedule: z.enum(['Early bird', 'Flexible', 'Night owl']),
  cooking: z.enum(['Daily', 'Sometimes', 'Rarely']),
  diet: z.enum(['Vegetarian', 'Non-vegetarian', 'Vegan', 'Eggetarian', 'No preference']),
  smoking: z.enum(['Never', 'Outside only', 'Yes']),
  drinking: z.enum(['Never', 'Socially', 'Regularly']),
  guests: level,
  noiseTolerance: level,
  privacy: level,
  choreSharing: level,
  preferredGender: z.enum(['Any', 'Female', 'Male']),
  accommodation: z.enum(['Have a flat', 'Looking for a flat', 'Either']),
  interests: z.array(z.string().max(30)).max(10),
  details: detailsSchema,
});
export type ProfileInput = z.infer<typeof profileSchema>;

async function usernameTaken(username: string, exceptId?: string) {
  const { records } = await zite.profiles.findAll({ filters: { username: normalizeUsername(username) }, limit: 5 });
  return records.some(r => r.id !== exceptId);
}

export const checkUsername = signedInFn({ method: 'GET', description: 'Checks whether a username is valid and available' })
  .validator(z.object({ username: z.string().max(40) }))
  .handler(async ({ data, context }) => {
    const problem = usernameProblem(data.username);
    if (problem) return { ok: false, message: problem };
    const me = await findMyProfile(context.user.id);
    if (await usernameTaken(data.username, me?.id)) return { ok: false, message: 'Username already taken' };
    return { ok: true, message: 'Username available' };
  });

export const getMe = signedInFn({ method: 'GET', description: "Loads the signed-in user's own profile and settings" }).handler(async ({ context }) => {
  const me = await findMyProfile(context.user.id);
  if (!me) return null;
  return {
    ...toView(me, { self: true }),
    email: context.user.email,
    dateOfBirth: me.dateOfBirth ?? null,
    published: me.published !== false,
    discoverable: me.discoverable !== false,
    notifyMatches: me.notifyMatches !== false,
    notifyMessages: me.notifyMessages !== false,
    settings: settingsOf(me),
  };
});

/** Saves a draft (partial, not discoverable) or publishes (fully validated). */
export const saveProfile = signedInFn({ method: 'POST', description: "Saves a draft of, or publishes, the signed-in user's profile" })
  .validator(z.object({ profile: z.record(z.string(), z.unknown()), publish: z.boolean(), acceptTerms: z.boolean().optional() }))
  .handler(async ({ data, context }) => {
    const existing = await findMyProfile(context.user.id);
    const draft = Object.fromEntries(Object.entries(data.profile).filter(([, v]) => v !== ''));
    const parsed = data.publish ? profileSchema.safeParse(data.profile) : profileSchema.partial().safeParse(draft);
    if (!parsed.success) throw new ZiteError('BAD_REQUEST', parsed.error.issues[0]?.message ?? 'Please check your answers');
    const p = parsed.data as Partial<ProfileInput>;
    if (p.username) {
      p.username = normalizeUsername(p.username);
      if (await usernameTaken(p.username, existing?.id)) throw new ZiteError('CONFLICT', 'That username is already taken');
    }
    if (p.budgetMin !== undefined && p.budgetMax !== undefined && p.budgetMax < p.budgetMin) p.budgetMax = p.budgetMin;
    if (!existing && !data.acceptTerms) throw new ZiteError('BAD_REQUEST', 'Please accept the terms and privacy notice');
    const { details, ...rest } = p;
    const record = {
      ...rest,
      ...(details ? { details: JSON.stringify(details) } : {}),
      ...(p.dateOfBirth ? { age: ageFromDob(p.dateOfBirth) } : {}),
      ...(data.publish ? { published: true } : {}),
      lastActiveAt: new Date().toISOString(),
    };
    let id: string;
    if (existing) {
      await zite.profiles.update({ id: existing.id, record });
      id = existing.id;
    } else {
      const created = await zite.profiles.create({
        record: { ...record, owner: context.user.id, isDemo: false, published: data.publish, discoverable: true, notifyMatches: true, notifyMessages: true, termsAcceptedAt: new Date().toISOString() },
      });
      id = created.id;
    }
    if (data.publish) {
      const fresh = await zite.profiles.findOne({ id });
      if (fresh) await seedDemoActivity(fresh);
    }
    return { id };
  });

export const updateSettings = signedInFn({ method: 'POST', description: 'Updates visibility, privacy and notification settings' })
  .validator(
    z.object({
      discoverable: z.boolean().optional(),
      notifyMatches: z.boolean().optional(),
      notifyMessages: z.boolean().optional(),
      settings: settingsSchema.optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const { settings, ...flags } = data;
    await zite.profiles.update({
      id: me.id,
      record: { ...flags, ...(settings ? { settingsJson: JSON.stringify({ ...settingsOf(me), ...settings }) } : {}) },
    });
  });

export const deleteMyProfile = signedInFn({ method: 'POST', description: "Deletes the signed-in user's profile, swipes, messages and verification records" }).handler(
  async ({ context }) => {
    const me = await requireMe(context.user.id);
    const [a, b, c, d, v] = await Promise.all([
      zite.swipes.findAll({ filters: { fromProfile: me.id }, limit: 2000 }),
      zite.swipes.findAll({ filters: { toProfile: me.id }, limit: 2000 }),
      zite.messages.findAll({ filters: { sender: me.id }, limit: 2000 }),
      zite.messages.findAll({ filters: { recipient: me.id }, limit: 2000 }),
      zite.verifications.findAll({ filters: { profile: me.id }, limit: 100 }),
    ]);
    await Promise.all([
      ...[...a.records, ...b.records].map(r => zite.swipes.delete({ id: r.id })),
      ...[...c.records, ...d.records].map(r => zite.messages.delete({ id: r.id })),
      ...v.records.map(r => zite.verifications.delete({ id: r.id })),
    ]);
    await zite.profiles.delete({ id: me.id });
  },
);

export const reportProblem = signedInFn({ method: 'POST', description: 'Sends a problem report or support request' })
  .validator(z.object({ message: z.string().trim().min(10, { error: 'Please describe the problem' }).max(2000) }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    await zite.reports.create({ record: { reason: `[Support] ${data.message}`, reporter: me.id } });
  });
