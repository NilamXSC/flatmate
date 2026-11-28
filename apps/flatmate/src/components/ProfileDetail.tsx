import type { ReactNode } from 'react';
import { Briefcase, Calendar, Home, IndianRupee, MapPin } from 'lucide-react';
import type { ProfileView } from '../lib/types';
import { money } from './SwipeCard';

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between border-b py-2.5 text-sm last:border-0"><span className="text-muted-foreground">{label}</span><span className="font-semibold">{value}</span></div>
);

export function ProfileDetail({ p, actions, side }: { p: ProfileView; actions?: ReactNode; side?: ReactNode }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="overflow-hidden rounded-3xl border bg-card shadow-sm md:flex">
          <img src={p.photoUrl} alt={p.name} className="aspect-square w-full object-cover md:w-72" />
          <div className="flex-1 p-5 md:p-6">
            <h2 className="text-2xl font-extrabold tracking-tight">{p.name}{p.age ? `, ${p.age}` : ''}</h2>
            <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
              <p className="flex items-center gap-2"><Briefcase className="h-4 w-4" />{p.occupation}</p>
              <p className="flex items-center gap-2"><MapPin className="h-4 w-4" />{[p.area, p.city].filter(Boolean).join(', ')}</p>
              <p className="flex items-center gap-2"><IndianRupee className="h-4 w-4" />{money(p.budgetMin)} – {money(p.budgetMax)} / month</p>
              {p.moveInDate && <p className="flex items-center gap-2"><Calendar className="h-4 w-4" />Move in from {p.moveInDate}</p>}
              <p className="flex items-center gap-2"><Home className="h-4 w-4" />{p.accommodation}</p>
            </div>
            {p.bio && <p className="mt-4 leading-relaxed">{p.bio}</p>}
            {p.interests.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">{p.interests.map(i => <span key={i} className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">{i}</span>)}</div>
            )}
            {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border bg-card p-5 shadow-sm">
            <h3 className="mb-2 font-extrabold">Lifestyle</h3>
            <Row label="Cleanliness" value={`${p.cleanliness}/5`} />
            <Row label="Sleep schedule" value={p.sleepSchedule} />
            <Row label="Cooking" value={p.cooking} />
            <Row label="Food" value={p.diet} />
            <Row label="Smoking" value={p.smoking} />
            <Row label="Drinking" value={p.drinking} />
          </section>
          <section className="rounded-3xl border bg-card p-5 shadow-sm">
            <h3 className="mb-2 font-extrabold">Home & household</h3>
            <Row label="Guests over" value={`${p.guests}/5`} />
            <Row label="Noise tolerance" value={`${p.noiseTolerance}/5`} />
            <Row label="Need for privacy" value={`${p.privacy}/5`} />
            <Row label="Chore sharing" value={`${p.choreSharing}/5`} />
            <Row label="Preferred flatmate" value={p.preferredGender} />
          </section>
        </div>
      </div>
      {side}
    </div>
  );
}
