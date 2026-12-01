import { zite, type ProfilesRecordType } from 'zitejs/db';
import { compatibility, pairKey } from './compat';
import { hardOk, toHabits } from './flatmate.server';

/** [fromDemo, text]. `{loc}` / `{budget}` are filled with the demo person's own data. */
const SCRIPTS: [boolean, string][][] = [
  [[true, "Hey! I noticed we're both looking around {loc}. Are you still searching?"], [false, 'Yes! Ideally somewhere with good connectivity. What\'s your budget?'], [true, 'Somewhere around {budget} per person. I also prefer a clean and peaceful place.'], [false, "That works for me. I'm pretty particular about keeping the kitchen clean too."], [true, 'Perfect 😊 Want to visit a couple of places this weekend?']],
  [[false, 'Hi! Your profile says you cook daily — what do you usually make?'], [true, 'Haha mostly simple stuff, dal-chawal, eggs, sometimes biryani on Sundays'], [true, 'do you cook?'], [false, 'A bit! Would be fun to share cooking on weekends.'], [true, 'Deal. I can handle groceries if you handle dishes 😄']],
  [[true, 'Hello! Quick question before anything — how do you feel about guests staying over?'], [false, "Occasionally is fine with me, as long as there's a heads up."], [true, 'Same. I just need my weekday nights quiet, early shift at work.']],
  [[false, "Hi, what's the security deposit like at your place?"], [true, 'Two months rent. Owner is pretty reasonable though, and it\'s semi-furnished'], [false, 'Ok that sounds fair. Is there a washing machine?'], [true, 'Yes, and power backup. Wi-Fi is 100 Mbps, we split it.'], [false, 'Nice, I\'d love to see it'], [true, 'Saturday 11am?']],
  [[true, 'Hey!! Love that you also do treks 🏔️'], [false, 'Haha yes! Last one was Kedarkantha'], [true, 'Amazing. Ok serious question — chore chart or "we\'ll figure it out"?'], [false, 'Chore chart, 100%. Learned that the hard way 😅'], [true, 'Thank god. Weekly rotation it is.']],
  [[false, 'Hi! When are you planning to move in?'], [true, 'Ideally first week of next month. You?'], [false, "Same-ish, my current lease ends on the 5th."], [true, "Great, timing works then. I'll share some listings I shortlisted."]],
  [[true, 'Hi, I work from home most days — would that be a problem?'], [false, "Not at all, I'm out 9 to 6."], [true, 'Cool, I keep it quiet anyway, calls are mostly on headphones']],
  [[false, 'Hey, are you okay with someone who sleeps late? I usually work till 1am'], [true, "Hmm I'm an early riser, but as long as it's quiet it's fine"], [false, "Totally, I'm on headphones and I keep the lights off in common areas."], [true, 'Then we should be good 👍']],
  [[true, 'Namaste! Saw we have the same budget range. Have you checked flats near the metro?'], [false, 'A few, they go fast though.'], [true, 'True. I have a broker contact, should I ask for 2BHKs?'], [false, 'Yes please!']],
  [[false, 'Hi! What does a typical weekday look like for you?'], [true, 'Gym at 6, office, back by 7, cook, sleep by 11. Pretty boring honestly 😂'], [false, 'Boring is good in a flatmate!']],
];

const fill = (t: string, p: ProfilesRecordType) =>
  t.replace('{loc}', p.area || p.city || 'your area').replace('{budget}', `${Math.round((p.budgetMin ?? 7000) / 1000)}–${Math.round((p.budgetMax ?? 9000) / 1000)}k`);

/** Gives a new member realistic matches, conversations and likes with demo profiles. Runs once per profile. */
export async function seedDemoActivity(me: ProfilesRecordType) {
  // Idempotent: skip once demo conversations have been seeded for this profile.
  const { records: seeded } = await zite.messages.findAll({ filters: { recipient: me.id }, limit: 30 });
  if (seeded.filter(m => m.displayTime).length >= 5) return;
  const { records } = await zite.profiles.findAll({ filters: { isDemo: true }, limit: 500 });
  const ranked = records
    .filter(p => hardOk(me, p))
    .map(p => ({ p, s: compatibility(toHabits(me), toHabits(p)).overall + (p.city?.toLowerCase() === me.city?.toLowerCase() ? 15 : 0) }))
    .sort((a, b) => b.s - a.s)
    .map(x => x.p);
  const matchWith = ranked.slice(0, 9);
  const likers = ranked.slice(9, 12);
  const swipes = [
    ...matchWith.flatMap(d => [
      { key: `${d.id}_${me.id}`, fromProfile: d.id, toProfile: me.id, action: 'Like' },
      { key: `${me.id}_${d.id}`, fromProfile: me.id, toProfile: d.id, action: 'Like' },
    ]),
    ...likers.map(d => ({ key: `${d.id}_${me.id}`, fromProfile: d.id, toProfile: me.id, action: 'Like' })),
  ];
  if (swipes.length) await zite.swipes.bulkCreate({ records: swipes, matchOn: ['key'] });

  const now = Date.now();
  const messages = matchWith.flatMap((d, i) => {
    const script = SCRIPTS[i % SCRIPTS.length]!;
    const start = now - (i * 26 + 3) * 3600e3; // spread conversations across days
    const unreadTail = i < 4; // first few have unread demo replies
    return script.map(([fromDemo, text], j) => ({
      body: fill(text, d),
      conversationKey: pairKey(me.id, d.id),
      sender: fromDemo ? d.id : me.id,
      recipient: fromDemo ? me.id : d.id,
      read: !fromDemo || !(unreadTail && j === script.length - 1),
      displayTime: new Date(start + j * (4 + (j % 3) * 7) * 60e3).toISOString(),
    }));
  });
  for (let i = 0; i < messages.length; i += 100) await zite.messages.bulkCreate({ records: messages.slice(i, i + 100) });
}
