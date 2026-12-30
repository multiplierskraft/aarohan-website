import React from 'react';
import { COUNCIL } from '../data/images';

const STEPS = [
  { id: 'inkcap', title: 'Play', text: 'Short levels in the browser, where earlier choices carry forward.' },
  { id: 'morel', title: 'Observe', text: 'The game notes what people do: timing, read-backs, how they frame conflict.' },
  { id: 'bracket', title: 'Report', text: 'Everyone gets a private 0–100 profile straight away.' },
  { id: 'chanterelle', title: 'Debrief', text: 'A coach turns real moments from play into commitments for Monday.' },
];

export const Cycle: React.FC = () => (
  <section id="how" className="section">
    <div className="wrap">
      <h2 className="title max-w-[20ch]">From one long night to Monday-morning habits</h2>
      <ol className="steps">
        {STEPS.map((s) => (
          <li key={s.id}>
            <img src={COUNCIL(s.id)} alt="" loading="lazy" />
            <h3 className="title">{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
);
