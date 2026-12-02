import { animate, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from 'framer-motion';
import { Link } from '@tanstack/react-router';
import { useEffect, useRef } from 'react';
import { BadgeCheck, Briefcase, Calendar, Heart, IndianRupee, Lock, MapPin, RotateCcw, X } from 'lucide-react';
import type { ProfileCard } from '../lib/types';
import { CompatRing } from './Compat';
import { money } from './ProfileDetail';

export { money };
export type SwipeAction = 'Like' | 'Pass';
const THRESHOLD = 110;
export const haptic = (ms = 12) => { try { navigator.vibrate?.(ms); } catch { /* unsupported */ } };

/** Draggable card. `forced` lets buttons trigger the same fly-off animation as a drag. */
export function SwipeCard({ p, onDone, forced, active }: { p: ProfileCard; onDone: (a: SwipeAction) => void; forced: SwipeAction | null; active: boolean }) {
  const x = useMotionValue(0);
  const reduce = useReducedMotion();
  const rotate = useTransform(x, [-300, 300], [-14, 14]);
  const likeOpacity = useTransform(x, [20, THRESHOLD], [0, 1]);
  const passOpacity = useTransform(x, [-THRESHOLD, -20], [1, 0]);
  const likeScale = useTransform(x, [20, THRESHOLD], [0.7, 1]);
  const passScale = useTransform(x, [-THRESHOLD, -20], [1, 0.7]);
  const likeTint = useTransform(x, [0, 220], [0, 0.35]);
  const passTint = useTransform(x, [-220, 0], [0.35, 0]);
  const flying = useRef(false);

  const fly = (a: SwipeAction) => {
    if (flying.current) return;
    flying.current = true;
    haptic(a === 'Like' ? 20 : 10);
    const target = (a === 'Like' ? 1 : -1) * (typeof window !== 'undefined' ? window.innerWidth : 800);
    animate(x, target, { duration: reduce ? 0.01 : 0.35, ease: [0.32, 0.72, 0, 1] }).then(() => onDone(a));
  };
  useEffect(() => { if (forced && active) fly(forced); }, [forced, active]); // eslint-disable-line react-hooks/exhaustive-deps

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const power = info.offset.x + info.velocity.x * 0.2;
    if (power > THRESHOLD) fly('Like');
    else if (power < -THRESHOLD) fly('Pass');
    else animate(x, 0, { type: 'spring', stiffness: 400, damping: 28 });
  };

  return (
    <motion.div
      drag={active ? 'x' : false}
      dragElastic={0.9}
      dragMomentum={false}
      dragDirectionLock
      whileDrag={{ scale: 1.02 }}
      style={{ x, rotate }}
      onDragEnd={onDragEnd}
      initial={reduce ? false : { scale: 0.94, y: 12, opacity: 0 }}
      animate={{ scale: active ? 1 : 0.95, y: active ? 0 : 14, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="absolute inset-0 cursor-grab touch-pan-y select-none overflow-hidden rounded-[28px] bg-muted shadow-xl active:cursor-grabbing"
      aria-label={`${p.name}, ${p.compat?.overall ?? 0}% compatible`}
    >
      {p.photoHidden || !p.photoUrl ? (
        <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-secondary to-primary/30"><Lock className="h-10 w-10 text-primary" /></div>
      ) : (
        <img src={p.photoUrl} alt="" draggable={false} decoding="async" loading={active ? 'eager' : 'lazy'} className="pointer-events-none absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent" />
      <motion.div style={{ opacity: likeTint }} className="pointer-events-none absolute inset-0 bg-gradient-to-l from-accent/80 to-transparent" />
      <motion.div style={{ opacity: passTint }} className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />
      <motion.span style={{ opacity: passOpacity, scale: passScale }} className="absolute left-5 top-6 -rotate-12 rounded-xl border-[3px] border-white px-3 py-1 text-xl font-extrabold tracking-wider text-white">PASS</motion.span>
      <motion.span style={{ opacity: likeOpacity, scale: likeScale }} className="absolute right-5 top-6 rotate-12 rounded-xl border-[3px] border-accent bg-black/10 px-3 py-1 text-xl font-extrabold tracking-wider text-accent">LIKE</motion.span>
      <div className="absolute left-4 top-20 rounded-full bg-card/95 p-1 shadow"><CompatRing value={p.compat?.overall ?? 0} size={58} /></div>
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        <div className="flex items-center gap-2">
          <Link to="/people/$id" params={{ id: p.id }} className="text-safe font-serif text-[clamp(1.5rem,6vw,2rem)] font-semibold leading-tight hover:underline">{p.name}{p.age ? `, ${p.age}` : ''}</Link>
          {p.verifiedBadges.length > 0 && <BadgeCheck className="h-5 w-5 text-accent" aria-label="Has verified details" />}
        </div>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm opacity-90">
          <span className="flex items-center gap-1"><Briefcase className="h-4 w-4" />{p.occupation}</span>
          <span className="flex items-center gap-1"><MapPin className="h-4 w-4" />{p.area ? `${p.area}, ` : ''}{p.city}</span>
          <span className="flex items-center gap-1"><IndianRupee className="h-4 w-4" />{money(p.budgetMin)}–{money(p.budgetMax)}</span>
          {p.moveInDate && <span className="flex items-center gap-1"><Calendar className="h-4 w-4" />From {p.moveInDate}</span>}
        </div>
        <p className="mt-3 line-clamp-2 text-sm opacity-90">{p.bio}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[p.sleepSchedule, p.diet, `Cleanliness ${p.cleanliness}/5`, p.smoking === 'Never' ? 'Non-smoker' : `Smoking: ${p.smoking}`, p.details.roomType].filter(Boolean).map(t => (
            <span key={t} className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur">{t}</span>
          ))}
        </div>
      </div>
    </motion.div>
  );
}

export function SwipeButtons({ onSwipe, onUndo, canUndo, disabled }: { onSwipe: (a: SwipeAction) => void; onUndo: () => void; canUndo: boolean; disabled?: boolean }) {
  const btn = 'grid place-items-center rounded-full shadow-md transition duration-200 hover:scale-105 hover:shadow-lg active:scale-90 disabled:opacity-40 disabled:hover:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2';
  return (
    <div className="flex items-center justify-center gap-5">
      <button disabled={!canUndo} onClick={onUndo} aria-label="Undo last pass" className={`${btn} h-12 w-12 border bg-card`}><RotateCcw className="h-5 w-5 text-amber-600" /></button>
      <button disabled={disabled} onClick={() => onSwipe('Pass')} aria-label="Pass" className={`${btn} h-16 w-16 border bg-card`}><X className="h-7 w-7 text-destructive/80" /></button>
      <button disabled={disabled} onClick={() => onSwipe('Like')} aria-label="Like" className={`${btn} h-16 w-16 bg-gradient-to-br from-primary to-primary/80 shadow-primary/30`}><Heart className="h-7 w-7 fill-accent text-accent" /></button>
    </div>
  );
}
