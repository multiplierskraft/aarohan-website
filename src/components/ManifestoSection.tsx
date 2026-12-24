import React, { useEffect, useRef, useState } from 'react';

const MANIFESTO_TOKENS =
  'Your strategy is only as strong as the talent who carry it. Frameworks fill notebooks. *Pressure* reveals persona. Across the AAROHAN gaming suite, every professional steps in as the hero of their own story—using strategic thinking, communication, and *psychological safety* to build deep self-awareness.'.split(
    /\s+/
  );

export const ManifestoSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [litCount, setLitCount] = useState(MANIFESTO_TOKENS.length);

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setLitCount(MANIFESTO_TOKENS.length);
      return;
    }

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const progress = Math.min(
        1,
        Math.max(0, (window.innerHeight * 0.82 - rect.top) / (rect.height + window.innerHeight * 0.2))
      );
      setLitCount(Math.floor(progress * MANIFESTO_TOKENS.length * 1.1));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      data-ch="The Belief"
      className="relative py-28 md:py-44"
    >
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="mb-10 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
          <span className="h-[1px] w-8 bg-current" />
          Why talent practises
        </div>

        <p className="max-w-[1100px] font-serif text-[clamp(1.75rem,3.9vw,3.9rem)] leading-[1.24] text-white">
          {MANIFESTO_TOKENS.map((raw, idx) => {
            const isGold = /^\*.*\*[.,]?$/.test(raw);
            const clean = raw.replace(/\*/g, '');
            const isLit = idx < litCount;
            return (
              <React.Fragment key={`${clean}-${idx}`}>
                <span
                  className={`transition-opacity duration-300 ${
                    isLit ? 'opacity-100' : 'opacity-20'
                  } ${isGold ? 'italic text-[#F2B544]' : ''}`}
                >
                  {clean}
                </span>{' '}
              </React.Fragment>
            );
          })}
        </p>
      </div>
    </section>
  );
};
