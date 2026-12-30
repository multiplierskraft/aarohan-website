import React, { useState } from 'react';
import { Actor } from '../cosmos/Actor';
import { Game, gameLink } from '../data/ascentData';
import { gameBooking } from '../data/links';
import { GAME_IMAGES } from '../data/images';

/** One decision from a game, seen through a portal. */
export const Taste: React.FC<{ game: Game; here?: boolean }> = ({ game, here }) => {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="portal" style={{ '--glow': game.colour } as React.CSSProperties}>
      <div className="portal-view">
        <img key={game.id} src={GAME_IMAGES[game.id]} alt="" loading="lazy" className="portal-world" />
        <Actor id={game.creature} active={picked !== null} className="portal-actor" label={game.guide} />
        <div className="portal-copy">
          <p className="portal-scene">{game.taste.scene}</p>
          <div role="group" aria-label="What do you do?" className="grid gap-3">
            {game.taste.choices.map((c, i) => (
              <button key={c.text} type="button" className="reply" aria-pressed={picked === i} onClick={() => setPicked(i)}>{c.text}</button>
            ))}
          </div>
          <div aria-live="polite" className="portal-result">
            {picked !== null && (
              <div key={picked} className="appear">
                <p>{game.taste.choices[picked].outcome}</p>
                <p className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {game.ready && <a href={here ? '#hero' : gameLink(game.id)} className="link">Play the whole night</a>}
                  {!game.ready && (here ? <a href={gameBooking(game.id)} className="link">Ask about early access</a> : <a href={gameLink(game.id)} className="link">More about {game.title}</a>)}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
      <svg className="portal-frame" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="0" width="100" height="100" rx="3.4" ry="5.6" className="portal-line" /><rect x=".6" y=".9" width="98.8" height="98.2" rx="3" ry="5" /></svg>
    </div>
  );
};
