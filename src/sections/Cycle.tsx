import React, { useEffect, useRef } from 'react';
import { DEBRIEF_FLOW_STEPS } from '../data/aarohanData';
import { COUNCIL } from '../data/images';

const HOSTS = [
  { id: 'inkcap', title: 'Play', says: 'Finally. Let’s go!' },
  { id: 'morel', title: 'Observe', says: 'I notice everything.' },
  { id: 'bracket', title: 'Report', says: 'Clear, and yours to keep.' },
  { id: 'chanterelle', title: 'Debrief', says: 'Now, let’s talk about it.' },
];

const KIT = [
  ['Briefing', 'The mission, framed before you step into play'],
  ['Smart hints', 'Nudges when you’re stuck under pressure'],
  ['A professional guide', 'Interactive sessions led by an expert'],
  ['Individual reports', 'Personal scores and behaviour patterns'],
  ['Debriefing', 'Structured reflection on choices and impact'],
  ['Journaling', 'Notes to yourself, for habits that last'],
  ['Leaderboard', 'Cohort momentum and milestone benchmarks'],
];

/** One thread runs down the page and lights up as you scroll, joining four hosts. */
export const Cycle: React.FC = () => {
  const listRef = useRef<HTMLOListElement | null>(null);
  const threadRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const read = () => {
      const box = listRef.current?.getBoundingClientRect();
      if (!box || !threadRef.current) return;
      const t = Math.max(0, Math.min(1, (window.innerHeight * 0.72 - box.top) / box.height));
      threadRef.current.style.clipPath = `inset(-1% -1% ${(1 - t) * 100}% -1%)`;
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  return (
    <section id="debrief-flow" className="overflow-hidden bg-dawn pt-24 lg:pt-36">
      <div className="wrap">
        <h2 className="title max-w-[17ch]">From one long night to Monday-morning habits</h2>
        <ol ref={listRef} className="cycle">
          {[false, true].map((lit) => (
            <svg key={String(lit)} ref={lit ? threadRef : undefined} viewBox="0 0 100 400" preserveAspectRatio="none" className="cycle-thread" aria-hidden="true">
              <path d="M50 0C50 30 26 30 26 60S74 110 74 155 26 205 26 252 74 300 74 345 50 380 50 400" className={lit ? 'thread-lit' : 'thread'} />
            </svg>
          ))}
          {DEBRIEF_FLOW_STEPS.map((step, i) => (
            <li key={step.stepNumber} className={i % 2 ? 'cycle-right' : ''}>
              <div className="cycle-host">
                <span className="bubble" aria-hidden="true">{HOSTS[i].says}</span>
                <img src={COUNCIL(HOSTS[i].id)} alt="" loading="lazy" />
              </div>
              <div className="cycle-copy">
                <h3 className="title !text-[clamp(1.9rem,3.2vw,3rem)]">{HOSTS[i].title}</h3>
                <p className="mt-3 text-lg leading-relaxed">{step.summary.replaceAll('—', ', ').replace('~20', '20')}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <div className="wrap pb-24 lg:pb-32">
        <h3 className="title !text-[clamp(1.6rem,2.6vw,2.4rem)]">In every AAROHAN experience</h3>
        <dl className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
          {KIT.map(([name, detail]) => (
            <div key={name}>
              <dt className="text-lg font-bold">{name}</dt>
              <dd className="leading-snug">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
};
