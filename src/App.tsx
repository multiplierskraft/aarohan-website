import React, { useEffect, useState } from 'react';
import { CompareSlider } from './components/CompareSlider';
import { DebriefFlow } from './components/DebriefFlow';
import { EnterpriseOutcomes } from './components/EnterpriseOutcomes';
import { ExecutiveImpact } from './components/ExecutiveImpact';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { KnowingDoingGap } from './components/KnowingDoingGap';
import { LeadersMirror } from './components/LeadersMirror';
import { ManifestoSection } from './components/ManifestoSection';
import { MountainWorld } from './components/MountainWorld';
import { Navbar } from './components/Navbar';
import { SummitBooking } from './components/SummitBooking';
import { TrustSimulator } from './components/TrustSimulator';
import { UseCasesAccordion } from './components/UseCasesAccordion';
import { WorldsShowcase } from './components/WorldsShowcase';
import { CHAPTER_SECTIONS } from './data/aarohanData';

export default function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);
  const [preselectedWorld, setPreselectedWorld] = useState<string | null>(null);

  useEffect(() => {
    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const sectionEls = Array.from(document.querySelectorAll<HTMLElement>('section[data-ch]'));
    if (sectionEls.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = sectionEls.indexOf(entry.target as HTMLElement);
            if (idx >= 0) {
              setActiveChapterIndex(idx);
            }
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );

    sectionEls.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeChapterLabel =
    CHAPTER_SECTIONS[activeChapterIndex]?.label ?? 'The Ascent';

  return (
    <div data-version="v1" className="relative min-h-screen bg-[#050A18] text-white">
      <MountainWorld />

      <Navbar
        scrollProgress={scrollProgress}
        activeChapterIndex={activeChapterIndex}
        totalChapters={CHAPTER_SECTIONS.length}
        activeChapterLabel={activeChapterLabel}
      />

      <main className="relative z-10">
        <HeroSection />
        <KnowingDoingGap />
        <EnterpriseOutcomes />
        <ManifestoSection />
        <TrustSimulator />
        <DebriefFlow />
        <LeadersMirror />
        <WorldsShowcase onRequestWorldDemo={setPreselectedWorld} />
        <ExecutiveImpact />
        <CompareSlider />
        <UseCasesAccordion />
        <FaqSection />
        <SummitBooking preselectedWorld={preselectedWorld} />
      </main>

      <Footer />
    </div>
  );
}
