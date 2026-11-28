export type Habits = {
  city?: string;
  budgetMin?: number;
  budgetMax?: number;
  cleanliness?: number;
  sleepSchedule?: string;
  smoking?: string;
  drinking?: string;
  guests?: number;
  noiseTolerance?: number;
  privacy?: number;
  choreSharing?: number;
  diet?: string;
};

export type Compatibility = {
  overall: number;
  cleanliness: number;
  routine: number;
  social: number;
  chores: number;
  budget: number;
  location: number;
};

const scale = (a = 3, b = 3) => Math.max(0, 100 - Math.abs(a - b) * 22);
const SLEEP = ['Early bird', 'Flexible', 'Night owl'];
const LEVELS: Record<string, number> = { Never: 0, 'Outside only': 1, Socially: 1, Yes: 2, Regularly: 2 };

export function compatibility(a: Habits, b: Habits): Compatibility {
  const cleanliness = scale(a.cleanliness, b.cleanliness);
  const sa = SLEEP.indexOf(a.sleepSchedule ?? 'Flexible');
  const sb = SLEEP.indexOf(b.sleepSchedule ?? 'Flexible');
  const routine = [100, 78, 40][Math.abs(sa - sb)] ?? 70;
  const habitGap =
    Math.abs((LEVELS[a.smoking ?? 'Never'] ?? 0) - (LEVELS[b.smoking ?? 'Never'] ?? 0)) +
    Math.abs((LEVELS[a.drinking ?? 'Never'] ?? 0) - (LEVELS[b.drinking ?? 'Never'] ?? 0));
  const social = Math.round(
    (scale(a.guests, b.guests) + scale(a.noiseTolerance, b.noiseTolerance) + scale(a.privacy, b.privacy)) / 3 -
      habitGap * 8,
  );
  const chores = Math.round((scale(a.choreSharing, b.choreSharing) + Math.min(a.choreSharing ?? 3, b.choreSharing ?? 3) * 20) / 2);
  const lo = Math.max(a.budgetMin ?? 0, b.budgetMin ?? 0);
  const hi = Math.min(a.budgetMax ?? 0, b.budgetMax ?? 0);
  const span = Math.max(1, Math.min((a.budgetMax ?? 1) - (a.budgetMin ?? 0), (b.budgetMax ?? 1) - (b.budgetMin ?? 0)));
  const budget = hi >= lo ? Math.round(70 + 30 * Math.min(1, (hi - lo) / span)) : Math.max(20, Math.round(70 - ((lo - hi) / span) * 50));
  const location = a.city && b.city && a.city.toLowerCase() === b.city.toLowerCase() ? 100 : 45;
  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));
  const overall = clamp(
    cleanliness * 0.2 + routine * 0.15 + social * 0.2 + chores * 0.2 + budget * 0.15 + location * 0.1,
  );
  return {
    overall,
    cleanliness: clamp(cleanliness),
    routine: clamp(routine),
    social: clamp(social),
    chores: clamp(chores),
    budget: clamp(budget),
    location: clamp(location),
  };
}

export const COMPAT_LABELS: [keyof Compatibility, string][] = [
  ['cleanliness', 'Cleanliness'],
  ['routine', 'Daily routine'],
  ['social', 'Social lifestyle'],
  ['chores', 'Chore expectations'],
  ['budget', 'Budget'],
  ['location', 'Location'],
];

export const pairKey = (a: string, b: string) => [a, b].sort().join('_');
