import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { COMPARE_ITEMS } from '../data/aarohanData';

const CLASSROOM_IMAGE = '/src/assets/images/compare_classroom_workshop_1797412163786.jpg';
const FOREST_IMAGE = '/src/assets/images/compare_aarohan_forest_1797412164137.jpg';

export const CompareSlider: React.FC = () => {
  const [position, setPosition] = useState(50);
  const [leftBroken, setLeftBroken] = useState(false);
  const [rightBroken, setRightBroken] = useState(false);

  return (
    <section id="compare" data-ch="The Difference" className="relative py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
          <span className="h-[1px] w-8 bg-current" />
          Drag to compare
        </div>
        <h2 className="mt-5 font-serif text-[clamp(2.3rem,4.8vw,4.5rem)] leading-[1.06] text-white [text-wrap:balance]">
          The classroom informs.
          <br />
          <span className="gold-sheen italic">The climb transforms.</span>
        </h2>

        {/* Desktop Interactive Slider */}
        <div className="relative mt-12 hidden h-[520px] overflow-hidden rounded-[28px] border border-white/15 md:block">
          {/* Left Side: Classroom workshop */}
          <div className="absolute inset-0 flex flex-col justify-center bg-[#0D1322] p-12 lg:p-14">
            {!leftBroken && (
              <img
                src={CLASSROOM_IMAGE}
                alt="Traditional classroom leadership workshop"
                referrerPolicy="no-referrer"
                onError={() => setLeftBroken(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover grayscale contrast-110"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070A12]/90 via-[#0B101C]/75 to-[#0B101C]/50"
            />

            <div className="relative z-10 max-w-md">
              <h3 className="mb-7 font-serif text-4xl text-[#CBD5E1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] lg:text-5xl">
                Classroom workshop
              </h3>
              <ul className="flex flex-col gap-4">
                {COMPARE_ITEMS.workshop.map((item) => (
                  <li
                    key={item}
                    className="text-base leading-snug text-[#CBD5E1] drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right Side: AAROHAN */}
          <div
            className="absolute inset-0 flex flex-col items-end justify-center bg-[#07161B] p-12 text-right lg:p-14"
            style={{ clipPath: `inset(0 0 0 ${position}%)` }}
          >
            {!rightBroken && (
              <img
                src={FOREST_IMAGE}
                alt="AAROHAN Tree of Life 3D leadership simulation environment"
                referrerPolicy="no-referrer"
                onError={() => setRightBroken(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#050A18]/92 via-[#071422]/70 to-[#050A18]/35"
            />

            <div className="relative z-10 max-w-md">
              <h3 className="gold-sheen mb-7 font-serif text-4xl drop-shadow-[0_2px_14px_rgba(5,10,24,0.85)] lg:text-5xl">
                AAROHAN
              </h3>
              <ul className="flex flex-col gap-4">
                {COMPARE_ITEMS.aarohan.map((item) => (
                  <li
                    key={item.strong}
                    className="text-base leading-snug text-white drop-shadow-[0_2px_12px_rgba(5,10,24,0.9)]"
                  >
                    {item.lead}
                    <strong className="font-semibold text-[#F2B544]">{item.strong}</strong>
                    {item.tail}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Handle Line & Knob */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 bottom-0 w-[2px] -translate-x-1/2 bg-gradient-to-b from-transparent via-[#F2B544] to-transparent"
            style={{ left: `${position}%` }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#F2B544] text-[#050A18] shadow-[0_0_0_8px_rgba(242,181,68,0.18),0_0_32px_rgba(242,181,68,0.65)]"
            style={{ left: `${position}%` }}
          >
            <MoveHorizontal className="h-6 w-6" />
          </div>

          <input
            type="range"
            min={6}
            max={94}
            value={position}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label="Compare classroom workshop and AAROHAN"
            className="absolute inset-0 z-20 h-full w-full cursor-ew-resize opacity-0"
          />
        </div>

        <p className="mt-4 hidden text-center text-[11px] uppercase tracking-[0.28em] text-[#C9D2E6]/65 md:block">
          Drag the gold handle to compare
        </p>

        {/* Mobile / Tablet Side-by-Side Stack */}
        <div className="mt-10 grid grid-cols-1 gap-5 md:hidden">
          <div className="relative overflow-hidden rounded-[24px] border border-white/10 bg-[#0D1322] p-7">
            {!leftBroken && (
              <img
                src={CLASSROOM_IMAGE}
                alt="Traditional classroom leadership workshop"
                referrerPolicy="no-referrer"
                onError={() => setLeftBroken(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25 grayscale"
              />
            )}
            <div className="relative z-10">
              <h3 className="mb-4 font-serif text-3xl text-[#CBD5E1]">Classroom workshop</h3>
              <ul className="flex flex-col gap-3 text-sm text-[#CBD5E1]">
                {COMPARE_ITEMS.workshop.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-[24px] border border-[#F2B544]/35 bg-[#07161B] p-7">
            {!rightBroken && (
              <img
                src={FOREST_IMAGE}
                alt="AAROHAN Tree of Life 3D leadership simulation"
                referrerPolicy="no-referrer"
                onError={() => setRightBroken(true)}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30"
              />
            )}
            <div className="relative z-10">
              <h3 className="gold-sheen mb-4 font-serif text-3xl">AAROHAN</h3>
              <ul className="flex flex-col gap-3 text-sm text-white">
                {COMPARE_ITEMS.aarohan.map((item) => (
                  <li key={item.strong}>
                    {item.lead}
                    <strong className="font-semibold text-[#F2B544]">{item.strong}</strong>
                    {item.tail}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
