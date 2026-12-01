import type { Details } from './details';

/** Pure, rules-based compatibility engine. No I/O so it can be tested on its own. */
export type Habits = {
  gender?: string;
  preferredGender?: string;
  age?: number | null;
  city?: string;
  area?: string;
  budgetMin?: number;
  budgetMax?: number;
  moveInDate?: string | null;
  accommodation?: string;
  cleanliness?: number;
  sleepSchedule?: string;
  cooking?: string;
  diet?: string;
  smoking?: string;
  drinking?: string;
  guests?: number;
  noiseTolerance?: number;
  privacy?: number;
  choreSharing?: number;
  occupation?: string;
  details?: Details;
};

export type Compatibility = {
  overall: number;
  chores: number;
  routine: number;
  social: number;
  finance: number;
  location: number;
  accommodation: number;
  food: number;
  boundaries: number;
  confidence: number;
  strengths: string[];
  differences: string[];
};

export const COMPAT_LABELS: [keyof Compatibility, string, number][] = [
  ['chores', 'Cleanliness & chores', 20],
  ['routine', 'Daily routine', 15],
  ['social', 'Social lifestyle', 15],
  ['finance', 'Budget', 15],
  ['location', 'Location', 15],
  ['accommodation', 'Accommodation', 10],
  ['food', 'Food & cooking', 5],
  ['boundaries', 'Personal boundaries', 5],
];

const scale = (a = 3, b = 3) => Math.max(0, 100 - Math.abs(a - b) * 22);
const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
const SLEEP = ['Early bird', 'Flexible', 'Night owl'];
const LEVELS: Record<string, number> = { Never: 0, 'Outside only': 1, Socially: 1, Yes: 2, Regularly: 2 };
const lower = (s?: string) => (s ?? '').trim().toLowerCase();

function dims(a: Habits, b: Habits) {
  const da = a.details ?? {}, db = b.details ?? {};
  const choresBase = (scale(a.cleanliness, b.cleanliness) + scale(a.choreSharing, b.choreSharing) + Math.min(a.choreSharing ?? 3, b.choreSharing ?? 3) * 20) / 3;
  const splitBonus = da.choreSplit && db.choreSplit ? (da.choreSplit === db.choreSplit ? 6 : -4) : 0;
  const chores = clamp(choresBase + splitBonus);

  const sa = SLEEP.indexOf(a.sleepSchedule ?? 'Flexible'), sb = SLEEP.indexOf(b.sleepSchedule ?? 'Flexible');
  const routine = clamp(([100, 75, 35][Math.abs(sa - sb)] ?? 70) - (da.irregular && db.irregular ? Math.abs(da.irregular - db.irregular) * 4 : 0));

  const habitGap = Math.abs((LEVELS[a.smoking ?? 'Never'] ?? 0) - (LEVELS[b.smoking ?? 'Never'] ?? 0)) + Math.abs((LEVELS[a.drinking ?? 'Never'] ?? 0) - (LEVELS[b.drinking ?? 'Never'] ?? 0));
  const social = clamp((scale(a.guests, b.guests) + scale(a.noiseTolerance, b.noiseTolerance)) / 2 - habitGap * 8);

  const lo = Math.max(a.budgetMin ?? 0, b.budgetMin ?? 0), hi = Math.min(a.budgetMax ?? 0, b.budgetMax ?? 0);
  const span = Math.max(1, Math.min((a.budgetMax ?? 1) - (a.budgetMin ?? 0), (b.budgetMax ?? 1) - (b.budgetMin ?? 0)));
  const finance = clamp(hi >= lo ? 70 + 30 * Math.min(1, (hi - lo) / span) : 70 - ((lo - hi) / span) * 50);

  const sameCity = !!a.city && lower(a.city) === lower(b.city);
  const locsA = [a.area, ...(da.localities ?? [])].map(lower).filter(Boolean);
  const locsB = [b.area, ...(db.localities ?? [])].map(lower).filter(Boolean);
  const sharedLoc = sameCity && locsA.some(l => locsB.includes(l));
  const location = !sameCity ? 25 : sharedLoc ? 100 : 80;

  let accommodation = 70;
  const acc = [a.accommodation, b.accommodation];
  if (acc.includes('Have a flat') && acc.includes('Looking for a flat')) accommodation = 100;
  else if (acc[0] === 'Have a flat' && acc[1] === 'Have a flat') accommodation = 40;
  if (a.moveInDate && b.moveInDate) {
    const days = Math.abs(new Date(a.moveInDate).getTime() - new Date(b.moveInDate).getTime()) / 864e5;
    accommodation -= days > 60 ? 25 : days > 30 ? 10 : 0;
  }
  if (da.roomType && db.roomType && da.roomType !== db.roomType) accommodation -= 10;
  accommodation = clamp(accommodation);

  const veg = (d?: string) => d === 'Vegetarian' || d === 'Vegan';
  let food = a.diet === b.diet ? 100 : veg(a.diet) !== veg(b.diet) ? 55 : 80;
  if (a.cooking === b.cooking) food += 0; else food -= 8;
  if (da.sharedCooking !== undefined && db.sharedCooking !== undefined && da.sharedCooking !== db.sharedCooking) food -= 10;
  food = clamp(food);

  const boundaries = clamp((scale(a.privacy, b.privacy) + scale(da.quietTime, db.quietTime)) / 2 - (da.shareBelongings !== undefined && db.shareBelongings !== undefined && da.shareBelongings !== db.shareBelongings ? 10 : 0));

  return { chores, routine, social, finance, location, accommodation, food, boundaries, sameCity, sharedLoc, hi, lo };
}

function confidenceOf(a: Habits, b: Habits) {
  const keys: (keyof Details)[] = ['wakeTime', 'choreSplit', 'localities', 'roomType', 'sharedCooking', 'quietTime', 'commonCleaning', 'parties'];
  const filled = (h: Habits) => keys.filter(k => h.details?.[k] !== undefined).length / keys.length;
  return clamp(55 + ((filled(a) + filled(b)) / 2) * 45);
}

export function compatibility(a: Habits, b: Habits): Compatibility {
  const d = dims(a, b);
  const overall = clamp(COMPAT_LABELS.reduce((s, [k, , w]) => s + (d[k as keyof typeof d] as number) * w, 0) / 100);
  const first = (b.occupation ? '' : '') + 'this person';
  const strengths: string[] = [];
  const differences: string[] = [];
  if (d.chores >= 80) strengths.push('similar cleanliness and chore expectations');
  if (d.finance >= 85) strengths.push('overlapping budgets');
  if (d.sharedLoc) strengths.push('a shared preferred locality');
  else if (d.sameCity) strengths.push('the same city');
  if (d.routine >= 90) strengths.push('matching daily routines');
  if (d.social >= 80 && (a.noiseTolerance ?? 3) <= 3 && (b.noiseTolerance ?? 3) <= 3) strengths.push('a preference for a peaceful home');
  else if (d.social >= 80) strengths.push('similar social habits');
  if (d.food >= 95) strengths.push('the same food preference');

  const sa = SLEEP.indexOf(a.sleepSchedule ?? 'Flexible'), sb = SLEEP.indexOf(b.sleepSchedule ?? 'Flexible');
  if (Math.abs(sa - sb) === 2) differences.push(sa > sb ? `You usually sleep later, while ${first} prefers an early schedule.` : `You're an early riser, while ${first} is a night owl.`);
  if (Math.abs((a.cleanliness ?? 3) - (b.cleanliness ?? 3)) >= 2) differences.push('You have quite different standards of cleanliness — agree on a cleaning routine early.');
  if (Math.abs((a.guests ?? 3) - (b.guests ?? 3)) >= 2) differences.push((a.guests ?? 3) > (b.guests ?? 3) ? `You have guests over more often than ${first} would like.` : `${cap(first)} has guests over more often than you do.`);
  if (d.hi < d.lo) differences.push("Your budgets don't overlap.");
  if (!d.sameCity) differences.push("You're looking in different cities.");
  if (a.smoking !== b.smoking && (a.smoking === 'Yes' || b.smoking === 'Yes')) differences.push('One of you smokes and the other does not.');
  if (d.food < 60) differences.push('Your food preferences differ (veg / non-veg) — discuss shared kitchen use.');
  if (Math.abs((a.choreSharing ?? 3) - (b.choreSharing ?? 3)) >= 2) differences.push('You expect different levels of chore sharing.');

  return {
    overall,
    chores: d.chores, routine: d.routine, social: d.social, finance: d.finance, location: d.location,
    accommodation: d.accommodation, food: d.food, boundaries: d.boundaries,
    confidence: confidenceOf(a, b), strengths, differences,
  };
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Hard rules: reciprocal gender preference, age range and "Must have" requirements in both directions. */
export function passesHardRules(me: Habits, other: Habits): boolean {
  return satisfies(me, other) && satisfies(other, me);
}

function satisfies(chooser: Habits, cand: Habits) {
  const d = chooser.details ?? {};
  const cd = cand.details ?? {};
  if (chooser.preferredGender && chooser.preferredGender !== 'Any' && cand.gender && cand.gender !== chooser.preferredGender) return false;
  if (cand.age && d.prefAgeMin && cand.age < d.prefAgeMin) return false;
  if (cand.age && d.prefAgeMax && cand.age > d.prefAgeMax) return false;
  if (d.reqNonSmoker === 'Must' && cand.smoking && cand.smoking !== 'Never') return false;
  if (d.reqNoPets === 'Must' && cd.pets === 'Have pets') return false;
  if (d.reqLimitedGuests === 'Must' && (cand.guests ?? 3) >= 4) return false;
  if (d.reqQuiet === 'Must' && (cand.noiseTolerance ?? 3) >= 5 && (cand.guests ?? 3) >= 4) return false;
  if (d.reqClean === 'Must' && (cand.cleanliness ?? 3) <= 2) return false;
  if (d.reqSharedCooking === 'Must' && cd.sharedCooking === false) return false;
  return true;
}

export const pairKey = (a: string, b: string) => [a, b].sort().join('_');
