import React, { useState } from 'react';
import { Actor } from '../cosmos/Actor';
import { AUDIENCES } from '../data/ascentData';
import { PEAKS } from '../data/images';

/** Five peaks, five groups. On small screens the peaks become a list. */
export const Audience: React.FC<{ onPlan: (group: string, title: string) => void }> = ({ onPlan }) => {
  const [open, setOpen] = useState(2);
  return (
    <section id="audience" className="peaks">
      <div className="wrap peaks-head">
        <div>
          <h2 className="title">Who is this for?</h2>
          <p className="under">Every talent moment has its own mountain.</p>
        </div>
        <p className="text-lg leading-relaxed text-white/85">
          AAROHAN is designed for professionals at every level, across every department. Whether you’re stepping into
          leadership for the first time or navigating the complexities of the C‑suite, there’s a world for you.
        </p>
      </div>
      <div className="peaks-view">
        <img src={PEAKS} alt="" loading="lazy" className="peaks-image" />
        <ul>
          {AUDIENCES.map((a, i) => (
            <li key={a.title} className={`peak ${open === i ? 'peak-open' : ''}`} style={{ '--x': `${a.at[0]}%`, '--y': `${a.at[1]}%` } as React.CSSProperties} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}>
              <Actor id={a.creature} active={open === i} className="peak-actor" />
              <div className="peak-card">
                <h3><button type="button" aria-expanded={open === i} aria-controls={`peak-${i}`} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>{a.title}</button></h3>
                <div id={`peak-${i}`} className="peak-more" inert={open !== i}>
                  <div>
                    <p>{a.text}</p>
                    <button type="button" className="link" onClick={() => onPlan(a.group, a.title)}>Plan a session</button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
        <Actor id="climbers" active className="peaks-climbers" look={0} />
      </div>
    </section>
  );
};
