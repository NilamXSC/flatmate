import { z } from 'zod';

/** Extended questionnaire answers, stored as JSON on the profile. Every field is optional. */
const lvl = z.number().int().min(1).max(5);
const req = z.enum(['Must', 'Prefer', 'None']);

export const detailsSchema = z.object({
  pronouns: z.string().max(30).optional(),
  education: z.string().max(80).optional(),
  institution: z.string().max(80).optional(),
  language: z.string().max(40).optional(),
  occupationType: z.enum(['Student', 'Professional', 'Freelancer']).optional(),
  localities: z.array(z.string().max(40)).max(8).optional(),
  currentStatus: z.enum(['Living with family', 'Renting alone', 'Renting with others', 'Hostel / PG', 'Relocating']).optional(),
  deposit: z.number().min(0).max(1000000).optional(),
  roomType: z.enum(['Private room', 'Shared room']).optional(),
  flatType: z.enum(['Entire flat', 'Shared flat']).optional(),
  duration: z.enum(['Under 6 months', '6–12 months', '1 year+']).optional(),
  furnishing: z.enum(['Furnished', 'Semi-furnished', 'Unfurnished', 'Any']).optional(),
  amenities: z.array(z.string()).max(12).optional(),
  wakeTime: z.string().max(5).optional(),
  sleepTime: z.string().max(5).optional(),
  wfh: z.enum(['Yes', 'Hybrid', 'No']).optional(),
  irregular: lvl.optional(),
  commonCleaning: z.enum(['Daily', 'Twice a week', 'Weekly', 'When needed']).optional(),
  dishesImmediately: z.boolean().optional(),
  clutterOk: lvl.optional(),
  bathroomImportance: lvl.optional(),
  parties: z.enum(['Never', 'Occasionally', 'Often']).optional(),
  overnightGuests: z.enum(['Not okay', 'With notice', 'Fine']).optional(),
  sharedCooking: z.boolean().optional(),
  shareSupplies: z.boolean().optional(),
  allergies: z.string().max(200).optional(),
  okWithSmoker: z.boolean().optional(),
  alcoholAtHome: z.boolean().optional(),
  shareBelongings: z.boolean().optional(),
  guestNotice: z.boolean().optional(),
  quietTime: lvl.optional(),
  conflictStyle: z.enum(['Talk it out right away', 'Give it some time', 'Write it down calmly']).optional(),
  choreSplit: z.enum(['Equal rotation', 'By preference', 'Hire help & split cost']).optional(),
  choreSchedule: z.boolean().optional(),
  shareGroceries: z.boolean().optional(),
  chores: z.array(z.string()).max(10).optional(),
  choreMustHave: z.string().max(200).optional(),
  pets: z.enum(['Have pets', 'Love pets', 'No pets please']).optional(),
  prefAgeMin: z.number().int().min(17).max(99).optional(),
  prefAgeMax: z.number().int().min(17).max(99).optional(),
  prefOccupation: z.enum(['Any', 'Student', 'Professional']).optional(),
  reqNonSmoker: req.optional(),
  reqQuiet: req.optional(),
  reqLimitedGuests: req.optional(),
  reqSharedCooking: req.optional(),
  reqClean: req.optional(),
  reqNoPets: req.optional(),
  idealSunday: z.string().max(300).optional(),
  talkOrQuiet: z.string().max(300).optional(),
  nonNegotiable: z.string().max(300).optional(),
  greatFlatmate: z.string().max(300).optional(),
  comfortableHome: z.string().max(300).optional(),
  organisedOrSpontaneous: z.enum(['Organised', 'Spontaneous', 'A bit of both']).optional(),
  threeThings: z.string().max(400).optional(),
});
export type Details = z.infer<typeof detailsSchema>;

export const settingsSchema = z.object({
  photoVisibility: z.enum(['Everyone', 'Matches only']).optional(),
  showAge: z.boolean().optional(),
  showVerification: z.boolean().optional(),
  showLastSeen: z.boolean().optional(),
  showOnline: z.boolean().optional(),
  notifyLikes: z.boolean().optional(),
  notifyVerification: z.boolean().optional(),
  notifySecurity: z.boolean().optional(),
  savedFilters: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])).optional(),
});
export type AccountSettings = z.infer<typeof settingsSchema>;

export function parseJson<T>(raw: string | undefined | null, schema: z.ZodType<T>): T {
  try {
    const r = schema.safeParse(JSON.parse(raw || '{}'));
    return r.success ? r.data : ({} as T);
  } catch {
    return {} as T;
  }
}

export const AMENITIES = ['Wi-Fi', 'Washing machine', 'Refrigerator', 'Air conditioning', 'Parking', 'Balcony', 'Attached bathroom', 'Power backup', 'Kitchen access'];
export const CHORES = ['Cooking', 'Cleaning', 'Washing dishes', 'Laundry', 'Bathroom cleaning', 'Garbage disposal', 'Grocery shopping', 'Common-area maintenance'];

export const USERNAME_RE = /^[a-z0-9_]{4,20}$/;
export const RESERVED = ['admin', 'flatmate', 'flatmateapp', 'support', 'official', 'help', 'root', 'moderator', 'staff', 'system', 'security', 'team'];
export const normalizeUsername = (u: string) => u.trim().toLowerCase();
export function usernameProblem(raw: string): string | null {
  const u = normalizeUsername(raw);
  if (!USERNAME_RE.test(u)) return '4–20 characters: letters, numbers and underscores only';
  if (RESERVED.some(r => u === r || u.startsWith('flatmate') || u.includes('official'))) return 'This username is reserved';
  return null;
}

export function ageFromDob(dob?: string | null) {
  if (!dob) return null;
  const d = new Date(dob + 'T00:00:00Z');
  const now = new Date();
  let a = now.getUTCFullYear() - d.getUTCFullYear();
  const m = now.getUTCMonth() - d.getUTCMonth();
  if (m < 0 || (m === 0 && now.getUTCDate() < d.getUTCDate())) a--;
  return a;
}
