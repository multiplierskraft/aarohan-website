import React, { useState } from 'react';
import { Clock, Layers, Sparkles, Users } from 'lucide-react';
import { EXECUTIVE_CARDS, ExecutiveCard } from '../data/aarohanData';

const iconForCard = (key: ExecutiveCard['iconKey']) => {
  switch (key) {
    case 'leaders':
      return <Users className="h-5 w-5" aria-hidden="true" />;
    case 'time':
      return <Clock className="h-5 w-5" aria-hidden="true" />;
    case 'styles':
      return <Sparkles className="h-5 w-5" aria-hidden="true" />;
    case 'suite':
      return <Layers className="h-5 w-5" aria-hidden="true" />;
  }
};

export const ExecutiveImpact: React.FC = () => {
  const [tilt, setTilt] = useState<Record<number, { rx: number; ry: number; x: number; y: number }>>(
    {}
  );

  const handleMove = (idx: number, e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt((prev) => ({
      ...prev,
      [idx]: {
        rx: (0.5 - y) * 10,
        ry: (x - 0.5) * 12,
        x: x * 100,
        y: y * 100,
      },
    }));
  };

  const handleLeave = (idx: number) => {
    setTilt((prev) => ({
      ...prev,
      [idx]: { rx: 0, ry: 0, x: 50, y: 50 },
    }));
  };

  return (
    <section id="cxo" data-ch="For CXOs" className="relative py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
          <span className="h-[1px] w-8 bg-current" />
          Why CEOs, CFOs &amp; CHROs choose AAROHAN
        </div>
        <h2 className="mt-5 max-w-[960px] font-serif text-[clamp(2.3rem,4.8vw,4.5rem)] leading-[1.06] text-white [text-wrap:balance]">
          De-risk talent transitions,{' '}
          <span className="gold-sheen italic">before they cost your team.</span>
        </h2>

        <div className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {EXECUTIVE_CARDS.map((card, idx) => {
            const t = tilt[idx] ?? { rx: 0, ry: 0, x: 50, y: 50 };
            return (
              <div
                key={card.title}
                onMouseMove={(e) => handleMove(idx, e)}
                onMouseLeave={() => handleLeave(idx)}
                style={{
                  transform: `perspective(1000px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)`,
                }}
                className="glass-panel group relative flex min-h-[320px] flex-col justify-between overflow-hidden rounded-[26px] p-7 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                {/* Hover radial sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{
                    background: `radial-gradient(380px circle at ${t.x}% ${t.y}%, rgba(255, 216, 138, 0.16), transparent 48%)`,
                  }}
                />

                <div className="relative z-10 flex items-start justify-between gap-3">
                  <span
                    className="font-serif text-5xl italic leading-none text-transparent tabular-nums"
                    style={{ WebkitTextStroke: '1px rgba(242, 181, 68, 0.68)' }}
                  >
                    {card.number}
                  </span>
                  <div className="grid h-10 w-10 place-items-center rounded-xl border border-[#F2B544]/30 bg-[#F2B544]/10 text-[#F2B544]">
                    {iconForCard(card.iconKey)}
                  </div>
                </div>

                <div className="relative z-10 mt-10">
                  <h3 className="font-serif text-2xl leading-snug text-white">{card.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#C9D2E6]/75">
                    {card.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
