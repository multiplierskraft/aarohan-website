import React, { useEffect, useRef } from 'react';
import { SIMULATION_WORLDS } from '../data/aarohanData';
import { WORLD_IMAGES } from '../data/images';

/** Where each portal opens, in percent of the screen. */
const CENTRES = [[72, 50], [70, 38], [34, 34], [66, 44]];

/** Four worlds, each entered through a spore that opens as you scroll. */
export const Worlds: React.FC<{ onPick: (title: string) => void }> = ({ onPick }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const read = () => {
      const h = window.innerHeight;
      const passed = -root.getBoundingClientRect().top / h;
      if (passed < -1.2 || passed > SIMULATION_WORLDS.length * 1.5 + 1) return;
      layers.current.forEach((layer, i) => {
        if (!layer) return;
        const t = Math.max(0, Math.min(1, (passed - 0.12 - i * 1.5) / 0.85));
        const open = t * t * (3 - 2 * t);
        // The first spore is already glowing beside the heading.
        const small = i === 0 ? 17 : 0;
        layer.style.setProperty('--open', `${small + open * (150 - small)}vmax`);
        layer.style.setProperty('--zoom', String(1.5 - open * 0.5));
        layer.style.visibility = i === 0 || t > 0 ? 'visible' : 'hidden';
      });
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    window.addEventListener('resize', read);
    return () => {
      window.removeEventListener('scroll', read);
      window.removeEventListener('resize', read);
    };
  }, []);

  return (
    <section ref={rootRef} id="worlds" className="relative bg-dawn">
      <div className="sticky top-0 h-svh overflow-hidden" aria-hidden="true">
        {SIMULATION_WORLDS.map((world, i) => (
          <div
            key={world.id}
            ref={(el) => { layers.current[i] = el; }}
            className="portal"
            style={{ '--x': `${CENTRES[i][0]}%`, '--y': `${CENTRES[i][1]}%` } as React.CSSProperties}
          >
            <img src={WORLD_IMAGES[world.id]} alt="" loading="lazy" />
            <div className="portal-shade" />
          </div>
        ))}
      </div>

      <div className="relative -mt-[100svh]">
        <div className="wrap flex h-svh items-center">
          <div className="worlds-intro">
            <h2 className="title text-ink">The grove is one of four worlds</h2>
            <p className="mt-5 text-lg leading-relaxed lg:text-xl">
              One is guided by a facilitator, three are played at your own pace. Step inside.
            </p>
          </div>
        </div>
        {SIMULATION_WORLDS.map((world) => {
          const guided = world.id === 'tree-of-life';
          return (
            <article key={world.id} className="pointer-events-none h-[150svh] text-white">
              <div className="wrap sticky top-0 flex h-svh items-end pb-10 lg:pb-16">
                <div className="pointer-events-auto max-w-[36rem]">
                  <p className="text-[17px] font-semibold text-gold">
                    {guided ? 'Guided. Ready for pilots now.' : 'Self-paced. In final refinement.'}
                  </p>
                  <h3 className="title mt-1">{world.title}</h3>
                  <p className="mt-3 text-lg leading-relaxed">{world.description}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-white/85">
                    For {/^(VP|HiPo)/.test(world.audience) ? world.audience : world.audience.charAt(0).toLowerCase() + world.audience.slice(1)}. Builds{' '}
                    {world.competencies.split(' · ').join(', ').toLowerCase()}.
                  </p>
                  <button type="button" onClick={() => onPick(world.title)} className={`cap mt-6 ${guided ? 'cap-gold' : 'cap-clear'}`}>
                    {guided ? 'Book a guided pilot' : 'Ask about early access'}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
};
