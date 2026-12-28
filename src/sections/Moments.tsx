import React, { useState } from 'react';
import { COMPARE_ITEMS, USE_CASES } from '../data/aarohanData';
import { USE_CASE_IMAGES } from '../data/images';

/** Which option in the booking form each moment maps to. */
const GROUPS: Record<string, string> = {
  'first-time': 'First-time managers',
  'senior-offsites': 'Senior leadership team',
  hipo: 'High-potential pipeline',
  change: 'Mixed cohort',
  kickoff: 'Mixed cohort',
};

export const Moments: React.FC<{ onPlan: (group: string, moment: string) => void }> = ({ onPlan }) => {
  const [open, setOpen] = useState(0);
  return (
    <section id="uses" className="bg-white py-24 lg:py-36">
      <div className="wrap">
        <h2 className="title max-w-[18ch]">Every talent moment has its own mountain</h2>
        <div className="doors">
          {USE_CASES.map((item, i) => (
            <div key={item.id} className={`door ${open === i ? 'door-open' : ''}`}>
              <img src={USE_CASE_IMAGES[item.id]} alt="" loading="lazy" />
              <h3>
                <button type="button" aria-expanded={open === i} aria-controls={`door-${item.id}`} onClick={() => setOpen(i)}>{item.title}</button>
              </h3>
              <div id={`door-${item.id}`} className="door-copy" inert={open !== i}>
                <p>{item.description} {item.outcome}</p>
                <button type="button" className="link mt-3" onClick={() => onPlan(GROUPS[item.id], item.title)}>Plan a session for this group</button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-24 lg:mt-36">
          <h2 className="title">The classroom informs.<br />The climb transforms.</h2>
          <div className="mt-8 grid gap-x-10 text-lg lg:mt-12 lg:text-xl">
            {COMPARE_ITEMS.workshop.map((left, i) => {
              const right = COMPARE_ITEMS.aarohan[i];
              return (
                <div key={left} className="grid items-center gap-x-10 gap-y-1 border-t border-ink/20 py-4 sm:grid-cols-[1fr_1.3fr] lg:py-5">
                  <p className="text-ink/65"><span className="sr-only">Workshop: </span>{left}</p>
                  <p className="font-semibold"><span className="sr-only">AAROHAN: </span>{right.lead}{right.strong}{right.tail}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
