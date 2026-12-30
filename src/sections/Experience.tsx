import React, { useState } from 'react';
import { GAMES, TRAILER } from '../data/ascentData';
import { CREATURE, ISLAND } from '../data/images';
import { Taste } from './Taste';

export const Experience: React.FC = () => {
  const [index, setIndex] = useState(3);
  const game = GAMES[index];
  return (
    <section id="experience" className="section">
      <div className="wrap">
        <div className="mx-auto max-w-[46rem] text-center">
          <h2 className="title">Step inside the simulation</h2>
          <p className="mt-5 text-lg leading-relaxed text-white/85">
            {TRAILER
              ? 'Don’t just take our word for it. Watch how a night in the grove, a launch on the brink, or a climb against the clock transforms leadership theory into lived experience.'
              : 'Don’t just take our word for it. A night in the grove, a launch on the brink, a climb against the clock: make one decision in each, and see what it sets off.'}
          </p>
        </div>
        {TRAILER && (
          <figure className="trailer">
            <video controls preload="none" poster={ISLAND} src={TRAILER} />
            <figcaption>AAROHAN: Where leaders are made</figcaption>
          </figure>
        )}
        <div className="doors" role="group" aria-label="Choose a game">
          {GAMES.map((g, i) => (
            <button key={g.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="doorway" style={{ '--glow': g.colour } as React.CSSProperties}>
              <img src={CREATURE(g.creature)} alt="" loading="lazy" /><span>{g.title}</span>
            </button>
          ))}
        </div>
        <Taste key={game.id} game={game} />
        {!TRAILER && <p className="mt-6 text-center text-lg text-white/85">AAROHAN: Where leaders are made</p>}
      </div>
    </section>
  );
};
