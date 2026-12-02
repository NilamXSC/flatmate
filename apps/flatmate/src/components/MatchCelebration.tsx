import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useMemo, useRef } from 'react';
import { CompatRing } from './Compat';
import { Heart, MessageCircle } from 'lucide-react';
import { Button } from '@project/components/ui/button';

const COLORS = ['hsl(var(--accent))', 'hsl(var(--secondary))', '#fbbf24', '#f472b6', '#ffffff'];

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 36 }, (_, i) => ({
    i, x: Math.random() * 100, delay: Math.random() * 0.6, rot: Math.random() * 540, dur: 2.2 + Math.random() * 1.6,
    color: COLORS[i % COLORS.length], w: 6 + Math.random() * 6,
  })), []);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {bits.map(b => (
        <motion.span key={b.i} className="absolute top-0 block rounded-sm" style={{ left: `${b.x}%`, width: b.w, height: b.w * 0.45, background: b.color }}
          initial={{ y: -20, rotate: 0, opacity: 1 }} animate={{ y: '105vh', rotate: b.rot, opacity: [1, 1, 0] }} transition={{ duration: b.dur, delay: b.delay, ease: 'easeIn' }} />
      ))}
    </div>
  );
}

export type MatchInfo = { id: string; name: string; photoUrl: string; score: number };

function Burst() {
  return (
    <div className="pointer-events-none absolute inset-0 grid place-items-center" aria-hidden>
      {[0, 1, 2].map(i => (
        <motion.span key={i} className="absolute h-40 w-40 rounded-full border-2 border-accent/60"
          initial={{ scale: 0.4, opacity: 0.8 }} animate={{ scale: 3.2, opacity: 0 }} transition={{ duration: 1.6, delay: 0.5 + i * 0.25, ease: 'easeOut' }} />
      ))}
      <motion.span className="absolute h-72 w-72 rounded-full" style={{ background: 'radial-gradient(circle, hsl(var(--accent) / 0.45), transparent 65%)' }}
        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.45, duration: 0.8 }} />
    </div>
  );
}

export function MatchCelebration({ match, myPhoto, onChat, onClose }: { match: MatchInfo | null; myPhoto?: string; onChat: () => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  const chatBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!match) return;
    const t = setTimeout(() => chatBtn.current?.focus(), 400);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [match, onClose]);
  const first = match?.name.split(' ')[0];
  return (
    <AnimatePresence>
      {match && (
        <motion.div role="dialog" aria-modal aria-label="It's a match" className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.92),hsl(var(--primary)))] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.5rem,env(safe-area-inset-top))] text-primary-foreground backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.25 } }}>
          {!reduce && <Burst />}
          {!reduce && <Confetti />}
          <motion.div className="relative w-full max-w-sm text-center" exit={{ scale: 0.96, opacity: 0 }}>
            <div className="relative mx-auto mb-6 flex h-36 items-center justify-center">
              <motion.img src={myPhoto} alt="You" className="h-28 w-28 rounded-full border-4 border-primary-foreground object-cover shadow-2xl sm:h-32 sm:w-32"
                initial={reduce ? { opacity: 0 } : { x: -140, rotate: -25, scale: 0.6, opacity: 0 }} animate={{ x: 14, rotate: -8, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.15 }} />
              <motion.img src={match.photoUrl} alt={match.name} className="h-28 w-28 rounded-full border-4 border-accent object-cover shadow-2xl sm:h-32 sm:w-32"
                initial={reduce ? { opacity: 0 } : { x: 140, rotate: 25, scale: 0.6, opacity: 0 }} animate={{ x: -14, rotate: 8, scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 160, damping: 16, delay: 0.15 }} />
              <motion.span className="absolute grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg ring-4 ring-primary"
                initial={{ scale: 0 }} animate={{ scale: reduce ? 1 : [0, 1.35, 1] }} transition={{ delay: 0.6, duration: 0.5 }}>
                <Heart className="h-6 w-6 fill-current" />
              </motion.span>
            </div>
            <motion.p initial={reduce ? { opacity: 0 } : { scale: 0.6, opacity: 0, y: 10 }} animate={{ scale: 1, opacity: 1, y: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.75 }}
              className="font-serif text-[clamp(2.5rem,12vw,3.5rem)] font-semibold leading-none">It's a Match!</motion.p>
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.95 }}>
              <p className="mt-3 opacity-85">You and {first} both want to connect.</p>
              <div className="mx-auto mt-6 flex w-fit items-center gap-3 rounded-full bg-white/10 py-1.5 pl-1.5 pr-5 backdrop-blur">
                <CompatRing value={match.score} size={52} className="rounded-full bg-card" />
                <span className="text-left text-sm font-bold leading-tight">{match.score}% compatible<br /><span className="font-medium opacity-75">based on your lifestyle answers</span></span>
              </div>
            </motion.div>
            <motion.div className="mt-8 grid gap-3" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.1 }}>
              <Button ref={chatBtn} size="lg" className="pressable h-12 rounded-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={onChat}><MessageCircle className="mr-2 h-4 w-4" />Start a Conversation</Button>
              <Button size="lg" variant="ghost" className="pressable h-12 rounded-full text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" onClick={onClose}>Keep Discovering</Button>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
