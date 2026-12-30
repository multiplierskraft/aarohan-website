import React, { useEffect, useState } from 'react';
import { bookingMessage } from './data/links';
import { Audience } from './sections/Audience';
import { Booking, BookingIntent, SiteFooter } from './sections/Booking';
import { Cycle } from './sections/Cycle';
import { Dashboards } from './sections/Dashboards';
import { Experience } from './sections/Experience';
import { Guides } from './sections/Guides';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { LookSwitch } from './sections/LookSwitch';
import { Questions } from './sections/Questions';
import { Skills } from './sections/Skills';
import { Why } from './sections/Why';
import { prefersStill } from './story/Story';

export default function App() {
  /** A visitor may arrive from a game's own page with a message ready for the form. */
  const [intent, setIntent] = useState<BookingIntent | null>(() => {
    const message = bookingMessage(window.location.search);
    return message ? { message } : null;
  });

  useEffect(() => {
    // The sections did not exist yet when the browser looked for the #part of the address.
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    target.scrollIntoView();
    // Fonts and pictures keep moving things for a moment. Hold the spot until the visitor takes over.
    const hold = new ResizeObserver(() => target.scrollIntoView());
    hold.observe(document.body);
    const done = () => hold.disconnect();
    const timer = window.setTimeout(done, 3000);
    const signs = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const;
    signs.forEach((sign) => window.addEventListener(sign, done, { passive: true, once: true }));
    return () => { done(); window.clearTimeout(timer); signs.forEach((sign) => window.removeEventListener(sign, done)); };
  }, []);

  const plan = (group: string, title: string) => {
    setIntent({ group, message: `Planning for: ${title}.` });
    document.getElementById('summit')?.scrollIntoView({ behavior: prefersStill() ? 'auto' : 'smooth' });
  };

  return (
    <>
      <a href="#why" className="skip">Skip to the content</a>
      <Header />
      <main>
        <Hero />
        <Why />
        <Audience onPlan={plan} />
        <Guides />
        <Experience />
        <Dashboards />
        <Skills />
        <Cycle />
        <Questions />
        <Booking intent={intent} />
      </main>
      <SiteFooter />
      <LookSwitch />
    </>
  );
}
