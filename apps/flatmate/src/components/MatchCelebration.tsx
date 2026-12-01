import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';
import { Heart, MessageCircle } from 'lucide-react';
import { Button } from '@project/components/ui/button';

const COLORS = ['hsl(var(--accent))', 'hsl(var(--secondary))', '#fbbf24', '#f472b6', '#ffffff'];

function Confetti() {
  const bits = useMemo(() => Array.from({ length: 60 }, (_, i) => ({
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

export function MatchCelebration({ match, myPhoto, onChat, onClose }: { match: MatchInfo | null; myPhoto?: string; onChat: () => void; onClose: () => void }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence>
      {match && (
        <motion.div role="dialog" aria-modal aria-label="It's a match" className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-primary/95 p-6 text-primary-foreground backdrop-blur-sm"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {!reduce && (
            <motion.div className="absolute -left-1/4 -top-1/4 h-[150%] w-[150%] opacity-30" aria-hidden
              style={{ background: 'radial-gradient(circle at 30% 30%, hsl(var(--accent)) 0, transparent 35%), radial-gradient(circle at 70% 70%, hsl(var(--secondary)) 0, transparent 35%)' }}
              animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }} />
          )}
          {!reduce && <Confetti />}
          <div className="relative w-full max-w-sm text-center">
            <motion.p initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
              className="font-serif text-5xl font-semibold">It's a match!</motion.p>
            <p className="mt-2 opacity-80">You and {match.name.split(' ')[0]} both want to connect.</p>
            <div className="relative mx-auto my-8 flex h-32 items-center justify-center">
              <motion.img src={myPhoto} alt="You" className="h-28 w-28 rounded-full border-4 border-primary-foreground object-cover shadow-2xl"
                initial={{ x: -80, rotate: -20, opacity: 0 }} animate={{ x: 12, rotate: -8, opacity: 1 }} transition={{ type: 'spring', delay: 0.2 }} />
              <motion.img src={match.photoUrl} alt={match.name} className="h-28 w-28 rounded-full border-4 border-accent object-cover shadow-2xl"
                initial={{ x: 80, rotate: 20, opacity: 0 }} animate={{ x: -12, rotate: 8, opacity: 1 }} transition={{ type: 'spring', delay: 0.2 }} />
              <motion.span className="absolute grid h-12 w-12 place-items-center rounded-full bg-accent text-accent-foreground shadow-lg"
                initial={{ scale: 0 }} animate={{ scale: [0, 1.3, 1] }} transition={{ delay: 0.55, duration: 0.5 }}>
                <Heart className="h-6 w-6 fill-current" />
              </motion.span>
            </div>
            <p className="text-lg font-bold">{match.score}% lifestyle compatibility</p>
            <div className="mt-8 grid gap-3">
              <Button size="lg" className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90" onClick={onChat}><MessageCircle className="mr-2 h-4 w-4" />Start Chatting</Button>
              <Button size="lg" variant="ghost" className="rounded-full text-primary-foreground hover:bg-white/10 hover:text-primary-foreground" onClick={onClose}>Continue Discovering</Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
