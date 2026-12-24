import React, { useState } from 'react';
import { USE_CASES } from '../data/aarohanData';

export const UseCasesAccordion: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const markFailed = (id: string) => {
    setFailedImages((prev) => ({ ...prev, [id]: true }));
  };

  return (
    <section id="uses" data-ch="Where It Fits" className="relative py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
          <span className="h-[1px] w-8 bg-current" />
          Where AAROHAN fits in your talent pipeline
        </div>
        <h2 className="mt-5 font-serif text-[clamp(2.3rem,4.8vw,4.5rem)] leading-[1.06] text-white [text-wrap:balance]">
          Every talent moment
          <br />
          has its own <span className="gold-sheen italic">mountain.</span>
        </h2>

        {/* Desktop Expanding Accordion */}
        <div className="mt-14 hidden h-[520px] gap-3 lg:flex">
          {USE_CASES.map((item, idx) => {
            const isOpen = activeIndex === idx;
            const imgBroken = Boolean(failedImages[item.id]);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                onFocus={() => setActiveIndex(idx)}
                aria-expanded={isOpen}
                style={{
                  background: `linear-gradient(180deg, ${item.accentFrom} 0%, ${item.accentTo} 100%)`,
                }}
                className={`relative flex min-w-0 flex-col justify-end overflow-hidden rounded-[26px] border p-7 text-left transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] ${
                  isOpen
                    ? 'flex-[3.4] border-[#F2B544]/60'
                    : 'flex-1 border-white/12 hover:border-white/30'
                }`}
              >
                {/* Generated Photography Backdrop */}
                {!imgBroken && (
                  <img
                    src={item.imagePath}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(item.id)}
                    className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen
                        ? 'scale-100 opacity-85'
                        : 'scale-105 opacity-45 grayscale-[30%]'
                    }`}
                  />
                )}

                {/* Measured Contrast Scrim */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
                    isOpen
                      ? 'bg-gradient-to-t from-[#050A18]/95 via-[#050A18]/55 to-[#050A18]/25'
                      : 'bg-gradient-to-t from-[#050A18]/95 via-[#050A18]/75 to-[#050A18]/45'
                  }`}
                />

                <span className="relative z-10 mb-auto font-serif text-4xl italic text-[#F2B544] drop-shadow-[0_2px_10px_rgba(5,10,24,0.8)]">
                  {item.roman}
                </span>

                <span
                  className={`absolute bottom-7 left-7 z-10 max-h-[340px] truncate font-serif text-xl text-white drop-shadow-[0_2px_10px_rgba(5,10,24,0.9)] transition-opacity duration-300 ${
                    isOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
                  }`}
                  style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
                >
                  {item.title}
                </span>

                <div
                  className={`relative z-10 max-w-md transition-all duration-500 ${
                    isOpen
                      ? 'translate-y-0 opacity-100 delay-150'
                      : 'pointer-events-none translate-y-4 opacity-0'
                  }`}
                >
                  <h3 className="font-serif text-3xl leading-tight text-white drop-shadow-[0_2px_12px_rgba(5,10,24,0.85)]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-[#FAF7F0]/90 drop-shadow-[0_1px_8px_rgba(5,10,24,0.85)]">
                    {item.description}
                  </p>
                  <p className="mt-4 border-t border-white/20 pt-3 text-xs font-medium tracking-wide text-[#FFD88A]">
                    {item.outcome}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Mobile / Tablet Stacked Cards */}
        <div className="mt-10 flex flex-col gap-4 lg:hidden">
          {USE_CASES.map((item, idx) => {
            const isOpen = activeIndex === idx;
            const imgBroken = Boolean(failedImages[item.id]);

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-expanded={isOpen}
                className={`relative overflow-hidden rounded-[22px] border p-6 text-left transition-colors ${
                  isOpen ? 'border-[#F2B544]/60' : 'border-white/12'
                }`}
              >
                {!imgBroken && (
                  <img
                    src={item.imagePath}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(item.id)}
                    className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                      isOpen ? 'opacity-50' : 'opacity-25'
                    }`}
                  />
                )}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050A18]/95 via-[#050A18]/80 to-[#050A18]/65"
                />

                <div className="relative z-10">
                  <div className="flex items-baseline gap-4">
                    <span className="font-serif text-2xl italic text-[#F2B544]">{item.roman}</span>
                    <h3 className="font-serif text-2xl text-white">{item.title}</h3>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#FAF7F0]/90">
                    {item.description}
                  </p>
                  {isOpen && (
                    <p className="mt-3 border-t border-white/15 pt-3 text-xs font-medium text-[#FFD88A]">
                      {item.outcome}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
