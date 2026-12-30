import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { groveBooking } from '../data/links';
import { Picks } from '../data/storyData';
import { SiteFooter } from '../sections/Booking';
import { Mark } from '../sections/Header';
import { Story } from './Story';

/** The playable story, on its own page at /games/tree-of-life/. */
export const GrovePage: React.FC = () => {
  /** The visitor's two answers. They leave this page only inside the booking link. */
  const [picks, setPicks] = useState<Picks>([null, null]);
  return (
    <>
      <a href="/#worlds" className="skip">Skip the story</a>
      <GroveHeader />
      <main>
        <Story
          picks={picks}
          onPick={(which, reply) => setPicks((prev) => (which === 0 ? [reply, prev[1]] : [prev[0], reply]))}
          onBring={() => { window.location.href = groveBooking(picks); }}
        />
      </main>
      <SiteFooter />
    </>
  );
};

const GroveHeader: React.FC = () => {
  /** Dark lettering once the sun is up in the last scene. */
  const [dawn, setDawn] = useState(false);
  useEffect(() => {
    const read = () => {
      const last = document.getElementById('beat-11');
      setDawn(!!last && last.getBoundingClientRect().top < window.innerHeight * 0.3);
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);
  return (
    <header className={`site-header ${dawn ? 'site-header-dawn' : ''}`}>
      <div className="wrap flex h-16 items-center justify-between gap-6">
        <a href="/" className="flex items-center gap-2.5 whitespace-nowrap">
          <Mark className="mark h-8 w-8 text-orange" />
          <span className="title !text-xl">AAROHAN</span>
        </a>
        <a href="/#worlds" className="nav-link flex min-h-11 items-center gap-2 text-[15px] font-medium">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Leave the grove
        </a>
      </div>
    </header>
  );
};
