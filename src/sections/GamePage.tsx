import React, { useState } from 'react';
import { Actor } from '../cosmos/Actor';
import { Game, gameLink, GAMES } from '../data/ascentData';
import { CREATURE, GAME_IMAGES } from '../data/images';
import { gameBooking } from '../data/links';
import { SiteFooter } from './Booking';
import { Runes } from './Guides';
import { Header } from './Header';
import { Taste } from './Taste';

/** A page for one game. Tree of Life has its own, with the full story. */
export const GamePage: React.FC<{ game: Game }> = ({ game }) => {
  const [near, setNear] = useState(false);
  return (
    <div style={{ '--glow': game.colour } as React.CSSProperties}>
      <Header home="/" />
      <main>
        <section id="hero" className="game-hero">
          <img src={GAME_IMAGES[game.id]} alt="" className="game-world" />
          <div className="wrap game-grid">
            <div>
              <h1 className="title">{game.title}</h1>
              <p className="game-liner">{game.liner}</p>
              <p className="mt-5 max-w-[34rem] text-lg leading-relaxed">{game.description}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#taste" className="cap cap-gold">Try a decision</a>
                <a href={gameBooking(game.id)} className="cap cap-clear">Ask about early access</a>
              </div>
            </div>
            <div className="game-guide" onPointerEnter={() => setNear(true)} onPointerLeave={() => setNear(false)}>
              <Actor id={game.creature} active={near} className="game-actor" label={game.guide} />
              <p>{game.guide}, your guide</p>
            </div>
          </div>
        </section>
        <section className="section !pt-0">
          <dl className="wrap facts">
            {[['For', game.audience], ['Builds', game.builds], ['Format', game.format], ['Status', game.ready ? 'ready for pilots now' : 'in final refinement']].map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v.charAt(0).toUpperCase() + v.slice(1)}</dd></div>
            ))}
          </dl>
        </section>
        <section id="taste" className="section">
          <Runes />
          <div className="wrap relative">
            <h2 className="title mb-10 text-center">One decision, right now</h2>
            <Taste game={game} here />
          </div>
        </section>
        <section className="section">
          <div className="wrap">
            <h2 className="title">Meet the other guides</h2>
            <div className="others">
              {GAMES.filter((g) => g.id !== game.id).map((g) => (
                <a key={g.id} href={gameLink(g.id)} style={{ '--glow': g.colour } as React.CSSProperties}><img src={CREATURE(g.creature)} alt="" loading="lazy" /><span>{g.title}</span></a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
};
