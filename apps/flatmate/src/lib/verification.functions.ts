import { z } from 'zod';
import { signedInFn, ZiteError } from 'zitejs/start';
import { zite } from 'zitejs/db';
import { requireMe } from './flatmate.server';

export const KINDS = ['Email', 'Phone', 'Identity', 'Address', 'Selfie', 'Background'] as const;
export type Kind = (typeof KINDS)[number];

const mask = (ref?: string) => {
  const clean = (ref ?? '').replace(/\s+/g, '');
  return clean.length >= 4 ? `•••• ${clean.slice(-4)}` : '';
};

export const listMyVerifications = signedInFn({ method: 'GET', description: "Lists the signed-in user's verification statuses" }).handler(async ({ context }) => {
  const me = await requireMe(context.user.id);
  const { records } = await zite.verifications.findAll({ filters: { profile: me.id }, limit: 50 });
  // Email ownership is genuinely proven by the emailed sign-in code.
  if (context.user.emailVerified && !records.some(r => r.kind === 'Email')) {
    const r = await zite.verifications.create({
      record: { label: `Email · ${me.name}`, profile: me.id, kind: 'Email', status: 'Verified', documentType: 'Sign-in code', showOnProfile: true, consentGivenAt: new Date().toISOString() },
    });
    records.push(r);
  }
  return KINDS.map(kind => {
    const r = records.find(x => x.kind === kind);
    return {
      kind,
      status: (r?.status ?? 'Not Started') as string,
      documentType: r?.documentType ?? '',
      masked: r?.maskedReference ?? '',
      note: r?.reviewerNote ?? '',
      submittedAt: r?.submittedAt ?? null,
      hasEvidence: Boolean(r?.evidence?.length),
      showOnProfile: r?.showOnProfile !== false,
    };
  });
});

export const submitVerification = signedInFn({ method: 'POST', description: 'Submits verification evidence for manual review' })
  .validator(
    z.object({
      kind: z.enum(['Phone', 'Identity', 'Address', 'Selfie', 'Background']),
      documentType: z.string().max(60),
      reference: z.string().max(40).optional(),
      evidenceUrl: z.string().url().optional(),
      consent: z.literal(true, { error: 'Consent is required' }),
    }),
  )
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    if (data.kind === 'Phone' && !/^(\+91)?[6-9]\d{9}$/.test((data.reference ?? '').replace(/[\s-]/g, ''))) {
      throw new ZiteError('BAD_REQUEST', 'Enter a valid Indian mobile number');
    }
    if (data.kind !== 'Phone' && !data.evidenceUrl) throw new ZiteError('BAD_REQUEST', 'Please attach the document or photo');
    const existing = await zite.verifications.findOne({ filters: { profile: me.id, kind: data.kind } });
    if (existing?.status === 'Verified') throw new ZiteError('CONFLICT', 'Already verified');
    const record = {
      label: `${data.kind} · ${me.name}`,
      profile: me.id,
      kind: data.kind,
      status: 'Submitted',
      documentType: data.documentType,
      // Only a masked tail is kept: full Aadhaar or document numbers are never stored.
      maskedReference: mask(data.reference),
      evidence: data.evidenceUrl ? [{ url: data.evidenceUrl, filename: `${data.kind.toLowerCase()}-evidence.jpg` }] : [],
      consentGivenAt: new Date().toISOString(),
      reviewerNote: '',
    };
    if (existing) await zite.verifications.update({ id: existing.id, record });
    else await zite.verifications.create({ record });
  });

export const withdrawVerification = signedInFn({ method: 'POST', description: 'Withdraws a verification submission and deletes its evidence' })
  .validator(z.object({ kind: z.enum(KINDS) }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const existing = await zite.verifications.findOne({ filters: { profile: me.id, kind: data.kind } });
    if (existing) await zite.verifications.delete({ id: existing.id });
  });

export const setVerificationVisibility = signedInFn({ method: 'POST', description: 'Shows or hides a verified badge on the profile' })
  .validator(z.object({ kind: z.enum(KINDS), show: z.boolean() }))
  .handler(async ({ data, context }) => {
    const me = await requireMe(context.user.id);
    const existing = await zite.verifications.findOne({ filters: { profile: me.id, kind: data.kind } });
    if (existing) await zite.verifications.update({ id: existing.id, record: { showOnProfile: data.show } });
  });
