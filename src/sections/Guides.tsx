import React, { useState } from 'react';
import { Actor } from '../cosmos/Actor';
import { gameLink, GAMES } from '../data/ascentData';
import { GAME_IMAGES } from '../data/images';

const RUNES = ['M4 2v28M4 6l14 8-14 8', 'M4 30V2l16 14L4 24', 'M12 2v28M2 10l20 12M22 10L2 22', 'M4 2v28M20 2v28M4 16h16', 'M12 2 2 14l10 6 10-6zM12 20v10', 'M4 30V2l16 28V2'];

/** Decorative letters adrift behind the cards. */
export const Runes: React.FC = () => (
  <div className="runes" aria-hidden="true">
    {Array.from({ length: 14 }, (_, i) => (
      <svg key={i} viewBox="0 0 24 32" style={{ left: `${(i * 37 + 4) % 97}%`, top: `${(i * 23 + 7) % 90}%`, width: `${1.1 + (i % 4) * 0.45}rem`, animationDelay: `${-i * 1.9}s` }}>
        <path d={RUNES[i % RUNES.length]} />
      </svg>
    ))}
  </div>
);

export const Guides: React.FC = () => {
  const [open, setOpen] = useState<number | null>(null);
  const [near, setNear] = useState<number | null>(null);
  return (
    <section id="worlds" className="section">
      <Runes />
      <div className="wrap relative">
        <h2 className="title">Four worlds, four guides</h2>
        <p className="under">Each one asks a different question of the people you lead. Choose a guide.</p>
        <div className="guides">
          {GAMES.map((g, i) => (
            <article key={g.id} className={`guide ${open === i ? 'guide-open' : ''}`} style={{ '--glow': g.colour } as React.CSSProperties}
              onPointerEnter={() => setNear(i)} onPointerLeave={() => setNear(null)}>
              <img src={GAME_IMAGES[g.id]} alt="" loading="lazy" className="guide-world" />
              <Actor id={g.creature} active={near === i || open === i} className="guide-actor" />
              <div className="guide-copy">
                <p className="guide-name">{g.guide}</p>
                <h3 className="title"><button type="button" aria-expanded={open === i} aria-controls={`guide-${g.id}`} onClick={() => setOpen(open === i ? null : i)} onFocus={() => setNear(i)} onBlur={() => setNear(null)}>{g.title}</button></h3>
                <p className="guide-liner">{g.liner}</p>
                <div id={`guide-${g.id}`} className="guide-more" inert={open !== i}>
                  <div>
                    <p>{g.description}</p>
                    <p>For {g.audience}. Builds {g.builds}.</p>
                    <p className="font-semibold">{g.ready ? 'Ready for pilots now.' : 'In final refinement.'}</p>
                    <a href={gameLink(g.id)} className={`cap mt-4 ${g.ready ? 'cap-gold' : 'cap-clear'}`}>{g.ready ? 'Play' : 'Learn more'}<span className="sr-only">: {g.title}</span></a>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};
