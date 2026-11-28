import { createFileRoute } from '@tanstack/react-router';
import { Footer, Nav } from '../components/landing/Chrome';
import { CompatDemo, FAQ, Features, FinalCTA, Hero, HowItWorks, Problem, Safety, Solution, Testimonials } from '../components/landing/Sections';

export const Route = createFileRoute('/')({
  head: () => ({
    meta: [
      { title: 'Flatmate — More than a shared rent. A shared understanding.' },
      { name: 'description', content: 'Find compatible flatmates based on lifestyle, habits, budget and location.' },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="scroll-smooth">
      <Nav />
      <main>
        <Hero />
        <Problem />
        <Solution />
        <HowItWorks />
        <CompatDemo />
        <Features />
        <Safety />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
