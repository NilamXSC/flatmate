import type { ReactNode } from 'react';
import { BadgeCheck, Briefcase, Calendar, GraduationCap, Home, IndianRupee, Languages, Lock, MapPin, Sparkles } from 'lucide-react';
import type { ProfileView } from '../lib/types';

export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;

const Row = ({ label, value }: { label: string; value?: string | number | null | false }) =>
  value || value === 0 ? (
    <div className="flex justify-between gap-4 border-b py-2.5 text-sm last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  ) : null;
const yn = (b?: boolean, y = 'Yes', n = 'No') => (b === undefined ? null : b ? y : n);
const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-3xl border bg-card p-5 shadow-sm"><h3 className="mb-2 font-extrabold">{title}</h3>{children}</section>
);

export function Badges({ list }: { list: string[] }) {
  if (!list.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {list.map(b => (
        <span key={b} className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-2.5 py-1 text-xs font-bold text-emerald-800">
          <BadgeCheck className="h-3.5 w-3.5" />{b} verified
        </span>
      ))}
    </div>
  );
}

export function ProfileDetail({ p, actions, side, self }: { p: ProfileView; actions?: ReactNode; side?: ReactNode; self?: boolean }) {
  const d = p.details ?? {};
  const answers: [string, string | undefined][] = [
    ['My ideal Sunday', d.idealSunday], ['Conversation or quiet time?', d.talkOrQuiet], ["A habit I can't compromise on", d.nonNegotiable],
    ['A great flatmate is…', d.greatFlatmate], ['A comfortable home is…', d.comfortableHome], ['Three things to know about me', d.threeThings],
  ];
  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-6">
        <div className="overflow-hidden rounded-3xl border bg-card shadow-sm md:flex">
          {p.photoHidden || !p.photoUrl ? (
            <div className="grid aspect-square w-full place-items-center bg-secondary md:w-72"><Lock className="h-8 w-8 text-primary" /><span className="sr-only">Photo visible to matches only</span></div>
          ) : (
            <img src={p.photoUrl} alt={p.name} loading="lazy" className="aspect-square w-full object-cover md:w-72" />
          )}
          <div className="min-w-0 flex-1 p-5 md:p-6">
            <h2 className="text-2xl font-extrabold tracking-tight">{p.name}{p.age ? `, ${p.age}` : ''}</h2>
            <p className="text-sm text-muted-foreground">{p.username && `@${p.username}`}{d.pronouns && ` · ${d.pronouns}`}</p>
            <div className="mt-3"><Badges list={p.verifiedBadges} /></div>
            <div className="mt-3 grid gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
              <p className="flex items-center gap-2"><Briefcase className="h-4 w-4 shrink-0" />{p.occupation}{d.occupationType && ` · ${d.occupationType}`}</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4 shrink-0" />{[p.area, p.city].filter(Boolean).join(', ')}</p>
              <p className="flex items-center gap-2"><IndianRupee className="h-4 w-4 shrink-0" />{money(p.budgetMin)} – {money(p.budgetMax)} / month</p>
              {p.moveInDate && <p className="flex items-center gap-2"><Calendar className="h-4 w-4 shrink-0" />Move in from {p.moveInDate}</p>}
              <p className="flex items-center gap-2"><Home className="h-4 w-4 shrink-0" />{p.accommodation}</p>
              {(d.education || d.institution) && <p className="flex items-center gap-2"><GraduationCap className="h-4 w-4 shrink-0" />{[d.education, d.institution].filter(Boolean).join(', ')}</p>}
              {d.language && <p className="flex items-center gap-2"><Languages className="h-4 w-4 shrink-0" />{d.language}</p>}
            </div>
            {p.bio && <p className="mt-4 leading-relaxed">{p.bio}</p>}
            {p.interests.length > 0 && <div className="mt-4 flex flex-wrap gap-1.5">{p.interests.map(i => <span key={i} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{i}</span>)}</div>}
            {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
          </div>
        </div>
        {d.choreMustHave && (
          <div className="flex gap-3 rounded-3xl border-2 border-primary/15 bg-secondary/60 p-5">
            <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <div><p className="text-xs font-bold uppercase tracking-widest text-primary">Expects their flatmate to</p><p className="mt-1 font-semibold">{d.choreMustHave}</p></div>
          </div>
        )}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Daily life">
            <Row label="Wakes up" value={d.wakeTime} /><Row label="Sleeps" value={d.sleepTime} /><Row label="Schedule" value={p.sleepSchedule} />
            <Row label="Works from home" value={d.wfh} /><Row label="Food" value={p.diet} /><Row label="Cooks" value={p.cooking} />
            <Row label="Shared cooking" value={yn(d.sharedCooking)} /><Row label="Smoking" value={p.smoking} /><Row label="Drinking" value={p.drinking} />
            {self && d.allergies && <Row label="Allergies (private)" value={d.allergies} />}
          </Card>
          <Card title="Cleanliness & household">
            <Row label="Cleanliness" value={`${p.cleanliness}/5`} /><Row label="Common areas cleaned" value={d.commonCleaning} />
            <Row label="Dishes" value={yn(d.dishesImmediately, 'Right away', 'Later is fine')} /><Row label="Chore sharing" value={`${p.choreSharing}/5`} />
            <Row label="Chore split" value={d.choreSplit} /><Row label="Fixed schedule" value={yn(d.choreSchedule)} />
            <Row label="Shared groceries" value={yn(d.shareGroceries)} /><Row label="Happy to do" value={d.chores?.join(', ')} />
          </Card>
          <Card title="Social & boundaries">
            <Row label="Guests over" value={`${p.guests}/5`} /><Row label="Parties" value={d.parties} /><Row label="Overnight guests" value={d.overnightGuests} />
            <Row label="Noise tolerance" value={`${p.noiseTolerance}/5`} /><Row label="Privacy" value={`${p.privacy}/5`} />
            <Row label="Notice before guests" value={yn(d.guestNotice, 'Please', 'Not needed')} /><Row label="Disagreements" value={d.conflictStyle} />
          </Card>
          <Card title="Looking for">
            <Row label="Room" value={[d.roomType, d.flatType].filter(Boolean).join(' · ')} /><Row label="Furnishing" value={d.furnishing} />
            <Row label="Duration" value={d.duration} /><Row label="Deposit budget" value={d.deposit ? money(d.deposit) : null} />
            <Row label="Localities" value={d.localities?.join(', ')} /><Row label="Amenities" value={d.amenities?.join(', ')} />
            <Row label="Preferred flatmate" value={p.preferredGender} /><Row label="Pets" value={d.pets} />
            <Row label="Age range" value={d.prefAgeMin || d.prefAgeMax ? `${d.prefAgeMin ?? 18}–${d.prefAgeMax ?? '—'}` : null} />
          </Card>
        </div>
        {answers.some(([, a]) => a) && (
          <div className="grid gap-4 md:grid-cols-2">
            {answers.filter(([, a]) => a).map(([q, a]) => (
              <div key={q} className="rounded-3xl border bg-card p-5"><p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{q}</p><p className="mt-2 font-serif text-lg leading-snug">{a}</p></div>
            ))}
          </div>
        )}
      </div>
      {side}
    </div>
  );
}
