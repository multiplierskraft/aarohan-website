import React, { useState } from 'react';
import { mean, Picks, resolve } from './data/storyData';
import { Booking, BookingIntent, SiteFooter } from './sections/Booking';
import { Cycle } from './sections/Cycle';
import { Growth } from './sections/Growth';
import { Header } from './sections/Header';
import { Moments } from './sections/Moments';
import { Questions } from './sections/Questions';
import { Worlds } from './sections/Worlds';
import { prefersStill, Story } from './story/Story';

export default function App() {
  /** The visitor's two answers in the story. Kept in memory only. */
  const [picks, setPicks] = useState<Picks>([null, null]);
  const [intent, setIntent] = useState<BookingIntent | null>(null);

  const book = (next: BookingIntent) => {
    setIntent(next);
    document.getElementById('summit')?.scrollIntoView({ behavior: prefersStill() ? 'auto' : 'smooth' });
  };

  const bringStory = () => {
    const { first, second, afterSecond } = resolve(picks);
    book({
      message: `I played the grove story (${first.tendency.toLowerCase()}, then ${second.tendency.toLowerCase()}; council trust ${mean(afterSecond)}). I'd like to bring Tree of Life to my team.`,
    });
  };

  return (
    <>
      <a href="#worlds" className="skip">Skip the story</a>
      <Header />
      <main>
        <Story
          picks={picks}
          onPick={(which, reply) => setPicks((prev) => (which === 0 ? [reply, prev[1]] : [prev[0], reply]))}
          onBring={bringStory}
        />
        <Worlds onPick={(title) => book({ message: `Interested in ${title} for our leadership cohort.` })} />
        <Growth />
        <Cycle />
        <Moments onPlan={(group, moment) => book({ group, message: `Planning for: ${moment}.` })} />
        <Questions />
        <Booking intent={intent} />
      </main>
      <SiteFooter />
    </>
  );
}
