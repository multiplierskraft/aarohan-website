import React, { useState } from 'react';
import { ArrowUpRight, Compass, Sparkles, Users } from 'lucide-react';
import { SIMULATION_WORLDS, SimulationWorld } from '../data/aarohanData';

interface WorldsShowcaseProps {
  onRequestWorldDemo: (worldTitle: string) => void;
}

export const WorldsShowcase: React.FC<WorldsShowcaseProps> = ({ onRequestWorldDemo }) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  const handleSelectWorld = (world: SimulationWorld) => {
    onRequestWorldDemo(world.title);
    const summit = document.getElementById('summit');
    if (summit) {
      summit.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Bifurcate into Category A (Guided Interactive: Tree of Life) and Category B (Self-Paced: 3 choices)
  const selfPacedWorlds = SIMULATION_WORLDS.filter((w) => w.id !== 'tree-of-life');
  const guidedWorld = SIMULATION_WORLDS.find((w) => w.id === 'tree-of-life');

  const renderWorldCard = (world: SimulationWorld, categoryBadge: string) => {
    const isLive = world.status === 'Live Pilot Ready';
    const imgBroken = Boolean(failedImages[world.id]);

    return (
      <article
        key={world.id}
        className={`glass-panel group flex flex-col overflow-hidden rounded-[28px] transition-colors duration-300 ${
          isLive ? 'border-[#F2B544]/55' : 'border-white/12 hover:border-white/25'
        }`}
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#081326]">
          {!imgBroken ? (
            <img
              src={world.imagePath}
              alt={`${world.title} — ${world.subtitle}`}
              referrerPolicy="no-referrer"
              onError={() => markFailed(world.id)}
              className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#1C2D5A] via-[#0B1428] to-[#050A18]"
            >
              <span className="font-serif text-3xl italic text-[#F2B544]/70">
                {world.title}
              </span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050A18] via-[#050A18]/35 to-transparent"
          />

          <div className="absolute top-4 left-4">
            <span className="rounded-full border border-white/20 bg-[#050A18]/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#FFD88A] backdrop-blur-md">
              {categoryBadge}
            </span>
          </div>

          <div className="absolute right-6 bottom-5 left-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="text-xs font-medium text-[#C9D2E6]">
                <span className={isLive ? 'font-semibold text-[#8FD9B6]' : 'text-[#FFD88A]'}>
                  {world.status}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{world.duration}</span>
              </div>
              <h3 className="mt-1 font-serif text-3xl text-white">{world.title}</h3>
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between p-7">
          <div>
            <div className="text-xs font-medium tracking-wide text-[#F2B544]">
              {world.subtitle}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#C9D2E6]/85 sm:text-[15px]">
              {world.description}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
            <div className="text-xs text-[#C9D2E6]/75">
              <span className="block font-medium text-white">{world.audience}</span>
              <span className="mt-0.5 block">{world.competencies}</span>
            </div>

            <button
              type="button"
              onClick={() => handleSelectWorld(world)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] cursor-pointer ${
                isLive
                  ? 'bg-[#F2B544] text-[#050A18] hover:bg-[#FFD88A]'
                  : 'border border-white/20 bg-white/5 text-white hover:border-[#F2B544] hover:text-[#F2B544]'
              }`}
            >
              {isLive ? 'Book Guided Pilot' : 'Explore in Arcade'}
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </article>
    );
  };

  return (
    <section id="worlds" data-ch="Worlds" className="relative py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="mb-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
              <span className="h-[1px] w-8 bg-current" />
              The AAROHAN Gaming Suite &amp; Storefront
            </div>
            <h2 className="mt-4 font-serif text-[clamp(2.2rem,4.6vw,4.25rem)] leading-[1.06] text-white [text-wrap:balance]">
              An experiential arcade.{' '}
              <span className="gold-sheen italic">Two distinct simulation modes.</span>
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-[#C9D2E6]/80 md:text-base lg:col-span-5">
            AAROHAN is not a single game—it is a modular talent arcade bifurcated into{' '}
            <strong className="text-white">Self-Paced Simulated Games</strong> and{' '}
            <strong className="text-white">Guided Interactive Simulations</strong> for personal
            self-assessment and cohort mastery.
          </p>
        </div>

        {/* Category A: Guided Interactive Simulated Game */}
        {guidedWorld && (
          <div className="mb-14">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#8FD9B6]">
                <Users className="h-4 w-4 text-[#F2B544]" />
                Category A · Guided Interactive Simulated Game
              </div>
              <span className="text-xs text-[#C9D2E6]/75">
                Facilitator-led briefing, live hints &amp; structured debriefing
              </span>
            </div>
            <div className="grid grid-cols-1">
              {renderWorldCard(guidedWorld, 'Category A · Guided Interactive')}
            </div>
          </div>
        )}

        {/* Category B: Self-Paced Simulated Games (3 choices) */}
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#FFD88A]">
              <Compass className="h-4 w-4 text-[#F2B544]" />
              Category B · Self-Paced Simulated Games (3 Choices)
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#C9D2E6]/75">
              <Sparkles className="h-3.5 w-3.5 text-[#F2B544]" />
              Play solo anytime · Persona &amp; self-awareness diagnostics
            </span>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {selfPacedWorlds.map((world) =>
              renderWorldCard(world, 'Category B · Self-Paced')
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
