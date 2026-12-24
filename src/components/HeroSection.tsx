import React, { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AarohanLogo } from './AarohanLogo';
import { LandingVersion, VersionSwitcher } from './VersionSwitcher';

const TITLE_LETTERS = [
  { char: 'A', italic: true, gold: false },
  { char: 'A', italic: false, gold: false },
  { char: 'R', italic: true, gold: true },
  { char: 'O', italic: false, gold: false },
  { char: 'H', italic: true, gold: false },
  { char: 'A', italic: false, gold: false },
  { char: 'N', italic: true, gold: false },
];

interface HeroSectionProps {
  version?: LandingVersion;
  onChangeVersion?: (next: LandingVersion) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  version = 'v1',
  onChangeVersion,
}) => {
  const [preDone, setPreDone] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setProgress(100);
      setPreDone(true);
      return;
    }

    let current = 0;
    const timer = window.setInterval(() => {
      current = Math.min(100, current + Math.ceil(Math.random() * 14 + 6));
      setProgress(current);
      if (current >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setPreDone(true), 320);
      }
    }, 55);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <>
      {/* Preloader Curtain */}
      <div
        aria-hidden="true"
        onClick={() => setPreDone(true)}
        className={`fixed inset-0 z-[90] grid place-items-center bg-[#050A18] transition-all duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
          preDone ? 'pointer-events-none opacity-0 -translate-y-6' : 'opacity-100'
        }`}
      >
        <div className="flex flex-col items-center">
          <AarohanLogo className="mb-4 h-16 w-16 rounded-2xl border-[#F2B544]/40" />
          <svg viewBox="0 0 520 170" className="w-[min(460px,78vw)] overflow-visible">
            <text
              x="50%"
              y="130"
              textAnchor="middle"
              className="deva-draw font-[var(--font-deva)] text-[115px] font-light"
              style={{ fontFamily: 'var(--font-deva)' }}
            >
              आरोहण
            </text>
          </svg>
          <div className="mt-6 text-center">
            <div className="font-serif text-4xl text-white tabular-nums">{progress}</div>
            <div className="mt-2 text-[11px] uppercase tracking-[0.45em] text-[#C9D2E6]/65">
              Acclimatising
            </div>
          </div>
        </div>
      </div>

      {/* Hero Section */}
      <section
        id="hero"
        data-ch="The Ascent"
        className="relative flex min-h-screen items-center pt-28 pb-24 md:pt-32 md:pb-28"
      >
        <div className="mx-auto w-full max-w-[1280px] px-5 md:px-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-2xl text-[#F2B544]">
              <AarohanLogo className="h-11 w-11 shrink-0 rounded-xl shadow-[0_8px_24px_-8px_rgba(242,181,68,0.45)]" />
              <span style={{ fontFamily: 'var(--font-deva)' }}>आरोहण</span>
              <span className="text-xs font-medium tracking-[0.28em] uppercase text-[#C9D2E6]/70">
                Sanskrit · The Ascent
              </span>
            </div>
            {onChangeVersion && (
              <VersionSwitcher version={version} onChange={onChangeVersion} />
            )}
          </div>

          <h1
            aria-label="AAROHAN"
            className="flex flex-wrap overflow-hidden pb-2 text-[clamp(3.75rem,14.5vw,14.5rem)] font-medium leading-[0.86] tracking-[-0.035em]"
          >
            {TITLE_LETTERS.map((item, idx) => (
              <span
                key={`${item.char}-${idx}`}
                style={{ transitionDelay: `${idx * 60}ms` }}
                className={`inline-block transition-transform duration-[1300ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  preDone ? 'translate-y-0 rotate-0' : 'translate-y-[110%] rotate-6'
                } ${item.italic ? 'italic' : ''} ${
                  item.gold
                    ? 'bg-gradient-to-b from-white via-[#FFD88A] to-[#D9A441] bg-clip-text text-transparent'
                    : 'text-white'
                }`}
              >
                {item.char}
              </span>
            ))}
          </h1>

          <div className="mt-10 grid grid-cols-1 items-end gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="font-serif text-[clamp(1.85rem,3.2vw,3rem)] leading-[1.14] text-white [text-wrap:balance]">
                Help your talent practise before it{' '}
                <em className="italic text-[#F2B544]">counts.</em>
              </p>
              <p className="mt-4 text-xs font-medium tracking-[0.18em] uppercase text-[#C9D2E6]/70">
                MultipliersKraft · Experiential Simulation Arcade · 2,500+ Professionals Assessed
              </p>
            </div>

            <div className="lg:col-span-6">
              <p className="max-w-xl text-base leading-[1.7] text-[#C9D2E6]/85 md:text-lg">
                AAROHAN is MultipliersKraft’s experiential gaming suite and storefront—built for
                every professional to test strategic thinking, risk-taking, communication, and
                psychological safety across <strong className="font-semibold text-white">self-paced
                simulated games</strong> and the guided <strong className="font-semibold text-white">Tree of Life</strong> experience.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#summit"
                  className="inline-flex items-center gap-3 rounded-full bg-gradient-to-r from-[#FFD88A] via-[#F2B544] to-[#D9A441] px-7 py-4 text-sm font-semibold text-[#050A18] whitespace-nowrap shrink-0 shadow-[0_18px_50px_-15px_rgba(242,181,68,0.8)] transition-transform duration-200 hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFD88A]"
                >
                  Explore the Arcade &amp; Book Demo
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href="#sim"
                  className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-7 py-4 text-sm font-semibold text-white whitespace-nowrap shrink-0 backdrop-blur-md transition-colors duration-200 hover:border-[#F2B544] hover:text-[#F2B544] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
                >
                  Take a decision now
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] uppercase tracking-[0.4em] text-[#C9D2E6]/65 md:flex"
        >
          <div className="relative h-9 w-6 rounded-full border border-white/35">
            <span className="wheel-dot absolute left-1/2 top-2 h-1.5 w-[3px] -translate-x-1/2 rounded-full bg-[#F2B544]" />
          </div>
          <span>Scroll to ascend</span>
        </div>
      </section>
    </>
  );
};
