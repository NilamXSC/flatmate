import { motion } from 'framer-motion';
import {
  Ban, Brush, CalendarClock, ClipboardList, Eye, Heart, Home, IndianRupee, ListChecks, Lock, MapPin, MessageCircle,
  MessagesSquare, Moon, PartyPopper, Search, ShieldCheck, SlidersHorizontal, Sparkles, UserCog, UserPlus, Users,
} from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@project/components/ui/accordion';
import { CompatRing } from '../Compat';
import { CTAButton } from './Chrome';

const HERO = 'https://images.fillout.com/940237/tvaqjwtosu/generated-images/4FeZxszdy6nLvQWuP4GcCe/img_Fwvl3YJbS0OnE1qb.jpg';
const fade = { initial: { opacity: 0, y: 20 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5 } };

const Heading = ({ eyebrow, title, sub }: { eyebrow: string; title: string; sub?: string }) => (
  <motion.div {...fade} className="mx-auto max-w-2xl text-center">
    <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">{eyebrow}</p>
    <h2 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-primary md:text-5xl">{title}</h2>
    {sub && <p className="mt-4 text-lg text-muted-foreground">{sub}</p>}
  </motion.div>
);

export function Hero() {
  return (
    <section id="top" className="container mx-auto grid items-center gap-12 px-4 pb-20 pt-10 md:pt-16 lg:grid-cols-2">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
        <span className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-1 text-xs font-bold text-secondary-foreground"><Sparkles className="h-3.5 w-3.5" />Compatibility-first flatmate matching</span>
        <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.08] tracking-tight text-primary md:text-6xl">
          Finding a flat is easy. Finding the right person to share it with isn't.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-muted-foreground">Discover people who match your lifestyle, habits, budget, and expectations. Because a great home starts with the right flatmate.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <CTAButton className="rounded-full px-7">Find Your Flatmate</CTAButton>
          <a href="#how" className="inline-flex h-11 items-center rounded-full border bg-card px-7 text-sm font-semibold hover:bg-muted">Explore How It Works</a>
        </div>
      </motion.div>
      <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="relative">
        <img src={HERO} alt="Two flatmates cooking together in a bright apartment" className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-2xl" />
        <div className="absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl bg-card p-3 pr-5 shadow-xl md:-left-6">
          <CompatRing value={91} size={56} />
          <div><p className="text-sm font-bold">Lifestyle match</p><p className="text-xs text-muted-foreground">Both early risers · tidy · veg</p></div>
        </div>
        <div className="absolute -top-4 right-4 hidden items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-bold text-accent-foreground shadow-lg md:flex"><Heart className="h-4 w-4 fill-current" />It's a match!</div>
      </motion.div>
    </section>
  );
}

const PROBLEMS = [
  [Brush, 'The Cleanliness Conflict', 'One person cleans regularly while the other ignores household responsibilities.'],
  [Moon, 'The Schedule Conflict', 'One person sleeps early while the other stays awake late.'],
  [PartyPopper, 'The Guest Conflict', 'One person enjoys having friends over while the other values quiet personal space.'],
  [ClipboardList, 'The Responsibility Conflict', 'Both people pay rent, but only one contributes to chores and household work.'],
] as const;

export function Problem() {
  return (
    <section className="bg-card py-20">
      <div className="container mx-auto px-4">
        <Heading eyebrow="The problem" title="Sharing rent is easy. Sharing a lifestyle is different." />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PROBLEMS.map(([Icon, t, d], i) => (
            <motion.div key={t} {...fade} transition={{ delay: i * 0.08 }} className="rounded-3xl border bg-background p-6">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-5 font-bold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const SOLUTIONS = [
  [Users, 'Lifestyle Matching', 'Cleanliness, sleep, cooking, smoking, guests and noise — all weighed before we suggest anyone.'],
  [IndianRupee, 'Budget Compatibility', 'See people whose rent range actually overlaps with yours.'],
  [MapPin, 'Location Preferences', 'Filter by city and area so commutes work for both of you.'],
  [ListChecks, 'Household Responsibility', 'Chore expectations are part of your score, not an afterthought.'],
  [Heart, 'Mutual Matching', 'Conversations only open when you both choose to connect.'],
  [Lock, 'Private Conversations', 'Chat privately with matches to plan your shared home.'],
] as const;

export function Solution() {
  return (
    <section id="why" className="py-20">
      <div className="container mx-auto px-4">
        <Heading eyebrow="Why Flatmate" title="Meet your next flatmate based on compatibility, not just availability." sub="Before suggesting anyone, Flatmate compares how you actually live — so you start with common ground, not compromises." />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SOLUTIONS.map(([Icon, t, d]) => (
            <motion.div key={t} {...fade} className="group rounded-3xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary text-accent"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-5 text-lg font-bold">{t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const STEPS = [
  [UserPlus, 'Create your profile', 'Add a photo, what you do and where you want to live.'],
  [SlidersHorizontal, 'Tell us how you live', 'Habits, routines, chores and house preferences.'],
  [Search, 'Discover compatible people', 'Browse profiles ranked by compatibility score.'],
  [Home, 'Match, connect & plan', 'Connect both ways, chat, and plan your shared home.'],
] as const;

export function HowItWorks() {
  return (
    <section id="how" className="bg-primary py-20 text-primary-foreground">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-accent">How it works</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold md:text-5xl">Four steps to a better home</h2>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-4">
          {STEPS.map(([Icon, t, d], i) => (
            <motion.div key={t} {...fade} transition={{ delay: i * 0.1 }} className="relative">
              <span className="font-serif text-6xl font-semibold text-white/10">0{i + 1}</span>
              <span className="mt-2 grid h-12 w-12 place-items-center rounded-2xl bg-accent text-accent-foreground"><Icon className="h-5 w-5" /></span>
              <h3 className="mt-4 text-lg font-bold">{t}</h3>
              <p className="mt-1 text-sm opacity-75">{d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const BARS = [['Cleanliness', 95], ['Daily Routine', 88], ['Social Lifestyle', 90], ['Chore Expectations', 96], ['Budget Compatibility', 92]] as const;

export function CompatDemo() {
  return (
    <section className="py-20">
      <div className="container mx-auto grid items-center gap-12 px-4 lg:grid-cols-2">
        <motion.div {...fade}>
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">Compatibility breakdown</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-primary md:text-5xl">Know why you'd get along — before you meet.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Every profile shows a transparent score across the things that make or break a shared home.</p>
        </motion.div>
        <motion.div {...fade} className="rounded-[2rem] border bg-card p-6 shadow-xl md:p-8">
          <div className="flex items-center gap-4">
            <img src="https://randomuser.me/api/portraits/women/44.jpg" alt="" className="h-16 w-16 rounded-2xl object-cover" />
            <div className="flex-1"><p className="text-lg font-bold">Ananya, 23</p><p className="text-sm text-muted-foreground">UX Designer · Koramangala</p></div>
            <CompatRing value={91} size={72} />
          </div>
          <p className="mt-6 text-2xl font-extrabold text-primary">91% Lifestyle Compatibility</p>
          <div className="mt-5 space-y-4">
            {BARS.map(([l, v]) => (
              <div key={l}>
                <div className="mb-1 flex justify-between text-sm"><span className="text-muted-foreground">{l}</span><span className="font-bold">{v}%</span></div>
                <div className="h-2 rounded-full bg-secondary"><motion.div initial={{ width: 0 }} whileInView={{ width: `${v}%` }} viewport={{ once: true }} transition={{ duration: 0.9 }} className="h-full rounded-full bg-primary" /></div>
              </div>
            ))}
          </div>
          <p className="mt-6 rounded-xl bg-muted px-3 py-2 text-xs text-muted-foreground">Illustrative demo profile. Scores are examples.</p>
        </motion.div>
      </div>
    </section>
  );
}

const FEATURES = [
  [Search, 'Smart Flatmate Discovery', 'A ranked feed with filters for city, budget, gender and minimum score.'],
  [Sparkles, 'Compatibility Breakdown', 'Six dimensions, scored and explained on every profile.'],
  [MessagesSquare, 'Real-time Chat', 'Message matches instantly from phone or laptop.'],
  [UserCog, 'Lifestyle Profiles', 'Rich profiles that show how someone actually lives.'],
  [CalendarClock, 'Shared Household Planning', 'Align on move-in dates, rent splits and house rules.'],
] as const;

export function Features() {
  return (
    <section className="bg-secondary/60 py-20">
      <div className="container mx-auto px-4">
        <Heading eyebrow="Features" title="Everything you need to find your person" />
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {FEATURES.map(([Icon, t, d]) => (
            <motion.div key={t} {...fade} className="rounded-3xl bg-card p-5 shadow-sm">
              <Icon className="h-6 w-6 text-primary" />
              <h3 className="mt-4 font-bold">{t}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const SAFETY = [
  [Eye, 'Profile controls', 'Pause your profile from Discover at any time.'],
  [Ban, 'Blocking and reporting', 'Block or report anyone in two taps.'],
  [MessageCircle, 'Private messaging', 'Only mutual matches can message you.'],
  [ShieldCheck, 'Transparent preferences', 'See exactly what someone expects before you connect.'],
  [Lock, 'You control your info', 'Edit or delete your profile whenever you like.'],
] as const;

export function Safety() {
  return (
    <section id="safety" className="py-20">
      <div className="container mx-auto grid gap-12 px-4 lg:grid-cols-[1fr_1.3fr]">
        <motion.div {...fade}>
          <p className="text-sm font-bold uppercase tracking-widest text-emerald-700">Safety</p>
          <h2 className="mt-3 font-serif text-3xl font-semibold text-primary md:text-5xl">Finding a flatmate should feel safe.</h2>
          <p className="mt-4 text-lg text-muted-foreground">Flatmate puts you in control of who sees you and who can talk to you. Always meet in public first and trust your instincts.</p>
        </motion.div>
        <div className="grid gap-3 sm:grid-cols-2">
          {SAFETY.map(([Icon, t, d]) => (
            <motion.div key={t} {...fade} className="flex gap-4 rounded-2xl border bg-card p-4">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/25 text-emerald-800"><Icon className="h-5 w-5" /></span>
              <div><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

const QUOTES = [
  ['Riya, 22', 'Student, Pune', 'We both cook, both sleep by 11, both hate dirty dishes. Our first month has been the calmest of my college life.', 47],
  ['Karthik, 26', 'Engineer, Bengaluru', 'The chore score was the clincher. No more being the only one who takes out the trash.', 46],
  ['Aisha, 24', 'Analyst, Mumbai', 'Moving cities alone felt scary. Chatting before meeting made it feel safe and easy.', 65],
] as const;

export function Testimonials() {
  return (
    <section className="bg-card py-20">
      <div className="container mx-auto px-4">
        <Heading eyebrow="Stories" title="Homes that just work" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {QUOTES.map(([n, r, q, img]) => (
            <motion.figure key={n} {...fade} className="rounded-3xl border bg-background p-6">
              <blockquote className="font-serif text-lg leading-relaxed">“{q}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3">
                <img src={`https://randomuser.me/api/portraits/${n.startsWith('Karthik') ? 'men' : 'women'}/${img}.jpg`} alt="" className="h-10 w-10 rounded-full object-cover" />
                <div><p className="text-sm font-bold">{n}</p><p className="text-xs text-muted-foreground">{r}</p></div>
              </figcaption>
            </motion.figure>
          ))}
        </div>
        <p className="mt-6 text-center text-xs text-muted-foreground">Fictional demo testimonials for illustration.</p>
      </div>
    </section>
  );
}

const FAQS = [
  ['Is Flatmate free?', 'Yes. Creating a profile, discovering people, matching and messaging are all free in this demo.'],
  ['How does compatibility matching work?', 'We compare your answers on cleanliness, sleep schedule, guests, noise, privacy, smoking, drinking, chore sharing, budget and city, then weight them into one score with a breakdown.'],
  ['Can I choose my preferred flatmate gender?', 'Yes. Set a preference on your profile and use the gender filter in Discover.'],
  ['Can I filter by location and budget?', 'Yes. Discover has filters for city, maximum budget, gender and minimum compatibility.'],
  ['Can I message someone before matching?', "No. Messaging opens only after you both choose to connect — so you'll never get unwanted messages."],
  ['Is my personal information public?', 'Only your profile details are shown to other signed-in members. Your email is never shown, and you can hide or delete your profile anytime.'],
] as const;

export function FAQ() {
  return (
    <section id="faq" className="py-20">
      <div className="container mx-auto max-w-3xl px-4">
        <Heading eyebrow="FAQ" title="Questions, answered" />
        <Accordion type="single" collapsible className="mt-10">
          {FAQS.map(([q, a]) => (
            <AccordionItem key={q} value={q}>
              <AccordionTrigger className="text-left text-base font-bold">{q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

export function FinalCTA() {
  return (
    <section className="container mx-auto px-4 pb-20">
      <motion.div {...fade} className="rounded-[2rem] bg-secondary px-6 py-16 text-center">
        <h2 className="mx-auto max-w-2xl font-serif text-3xl font-semibold text-primary md:text-5xl">Your next home deserves the right company.</h2>
        <CTAButton className="mt-8 rounded-full px-10">Get Started</CTAButton>
      </motion.div>
    </section>
  );
}
