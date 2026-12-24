import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/aarohanData';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  };

  return (
    <section id="faq" data-ch="Questions" className="relative py-24 md:py-36">
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-start gap-10 px-5 md:px-12 lg:grid-cols-12">
        <div className="glass-panel rounded-[26px] p-8 lg:col-span-5">
          <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
            <span className="h-[1px] w-8 bg-current" />
            Before you commit
          </div>
          <h2 className="mt-5 font-serif text-[clamp(2.1rem,4vw,3.6rem)] leading-[1.06] text-white [text-wrap:balance]">
            Questions leaders ask us.
          </h2>
          <p className="mt-5 text-base leading-relaxed text-[#FAF7F0]/85">
            Don&apos;t see yours? Write directly to{' '}
            <a
              href="mailto:consult@multiplierskraft.com"
              className="font-medium text-[#F2B544] underline underline-offset-4 hover:text-[#FFD88A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] rounded"
            >
              consult@multiplierskraft.com
            </a>
          </p>
        </div>

        <div className="glass-panel rounded-[26px] px-6 py-2 sm:px-8 lg:col-span-7">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.question}
                className="border-b border-white/15 py-6 last:border-b-0"
              >
                <button
                  type="button"
                  onClick={() => toggle(idx)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] rounded"
                >
                  <span className="font-serif text-xl leading-snug text-white sm:text-[1.4rem]">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#F2B544] transition-all duration-300 ${
                      isOpen
                        ? 'rotate-45 bg-[#F2B544] text-[#050A18]'
                        : 'text-[#F2B544]'
                    }`}
                  >
                    <Plus className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <p className="mt-3.5 max-w-2xl text-sm leading-[1.7] text-[#FAF7F0]/85 sm:text-base">
                    {item.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
