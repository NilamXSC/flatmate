import { motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Link } from '@tanstack/react-router';
import { Briefcase, Calendar, Heart, IndianRupee, MapPin, X } from 'lucide-react';
import type { ProfileCard } from '../lib/types';
import { CompatRing } from './Compat';

export const money = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function SwipeCard({ p, onSwipe }: { p: ProfileCard; onSwipe: (a: 'Like' | 'Pass') => void }) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const likeOpacity = useTransform(x, [20, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -20], [1, 0]);
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 120) onSwipe('Like');
    else if (info.offset.x < -120) onSwipe('Pass');
  };
  return (
    <motion.div
      drag="x"
      dragSnapToOrigin
      style={{ x, rotate }}
      onDragEnd={onDragEnd}
      initial={{ scale: 0.95, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      className="relative h-[calc(100dvh-16rem)] max-h-[620px] min-h-[440px] w-full cursor-grab touch-pan-y overflow-hidden rounded-3xl bg-muted shadow-xl active:cursor-grabbing"
    >
      <img src={p.photoUrl} alt={p.name} draggable={false} className="absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
      <motion.span style={{ opacity: likeOpacity }} className="absolute left-5 top-5 rounded-xl border-2 border-accent px-3 py-1 text-lg font-extrabold text-accent">CONNECT</motion.span>
      <motion.span style={{ opacity: passOpacity }} className="absolute right-5 top-5 rounded-xl border-2 border-white px-3 py-1 text-lg font-extrabold text-white">SKIP</motion.span>
      <div className="absolute right-4 top-4 rounded-full bg-card/95 p-1 shadow"><CompatRing value={p.compat?.overall ?? 0} size={60} /></div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <Link to="/people/$id" params={{ id: p.id }} className="text-2xl font-extrabold hover:underline">{p.name}, {p.age}</Link>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm opacity-90">
          <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{p.occupation}</span>
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{p.area ? `${p.area}, ` : ''}{p.city}</span>
          <span className="flex items-center gap-1"><IndianRupee className="h-4 w-4" />{money(p.budgetMin)}–{money(p.budgetMax)}</span>
          {p.moveInDate && <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />From {p.moveInDate}</span>}
        </div>
        <p className="mt-3 line-clamp-2 text-sm opacity-90">{p.bio}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[p.sleepSchedule, p.diet, `Cleanliness ${p.cleanliness}/5`, p.smoking === 'Never' ? 'Non-smoker' : `Smoking: ${p.smoking}`].map(t => (
            <span key={t} className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur">{t}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function SwipeButtons({ onSwipe, disabled }: { onSwipe: (a: 'Like' | 'Pass') => void; disabled?: boolean }) {
  return (
    <div className="flex justify-center gap-6">
      <button disabled={disabled} onClick={() => onSwipe('Pass')} aria-label="Skip" className="grid h-16 w-16 place-items-center rounded-full border bg-card shadow-md transition hover:scale-105 disabled:opacity-50">
        <X className="h-7 w-7 text-muted-foreground" />
      </button>
      <button disabled={disabled} onClick={() => onSwipe('Like')} aria-label="Connect" className="grid h-16 w-16 place-items-center rounded-full bg-primary shadow-md transition hover:scale-105 disabled:opacity-50">
        <Heart className="h-7 w-7 fill-accent text-accent" />
      </button>
    </div>
  );
}
