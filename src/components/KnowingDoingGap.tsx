import React, { useEffect, useRef, useState } from 'react';

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const windowFade = (p: number, a: number, b: number, fade = 0.06) =>
  smoothstep(a - fade, a + fade, p) * (1 - smoothstep(b - fade, b + fade, p));

export const KnowingDoingGap: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const checkViewport = () => {
      setIsDesktop(window.innerWidth >= 900);
    };
    checkViewport();

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight);
      setProgress(clamp(-rect.top / total));
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', checkViewport);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', checkViewport);
    };
  }, []);

  const line1 = isDesktop ? windowFade(progress, 0.06, 0.28) : 1;
  const line2 = isDesktop ? windowFade(progress, 0.3, 0.52) : 1;
  const line3 = isDesktop ? windowFade(progress, 0.54, 0.74) : 1;
  const line4 = isDesktop ? smoothstep(0.76, 0.88, progress) : 1;
  const bridgeOffset = isDesktop ? 1 - smoothstep(0.72, 0.92, progress) : 0;

  return (
    <section
      ref={sectionRef}
      id="gap"
      data-ch="The Gap"
      className="relative lg:h-[320vh]"
    >
      <div className="relative flex flex-col items-center justify-center gap-6 overflow-hidden px-5 py-24 lg:sticky lg:top-0 lg:h-screen lg:gap-0 lg:px-0 lg:py-0">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544] lg:absolute lg:top-24 lg:left-1/2 lg:-translate-x-1/2">
          <span className="h-[1px] w-8 bg-current" />
          The gap no workshop closes
        </div>

        <div
          style={isDesktop ? { transform: `translateX(${-progress * 32}vw)` } : undefined}
          className="font-serif text-[16vw] font-semibold leading-none tracking-[-0.03em] text-transparent whitespace-nowrap transition-transform duration-75 lg:absolute lg:top-[16%] lg:text-[clamp(3.75rem,12.5vw,13.5rem)]"
        >
          <span style={{ WebkitTextStroke: '1.2px rgba(201, 210, 230, 0.52)' }}>Knowing</span>
        </div>

        <div
          style={isDesktop ? { transform: `translateX(${progress * 32}vw)` } : undefined}
          className="font-serif text-[16vw] font-semibold italic leading-none tracking-[-0.03em] text-transparent whitespace-nowrap transition-transform duration-75 lg:absolute lg:bottom-[14%] lg:text-[clamp(3.75rem,12.5vw,13.5rem)]"
        >
          <span style={{ WebkitTextStroke: '1.2px rgba(242, 181, 68, 0.78)' }}>Doing</span>
        </div>

        <svg
          viewBox="0 0 1000 120"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none h-16 w-full lg:absolute lg:top-1/2 lg:h-[120px] lg:-translate-y-1/2"
        >
          <defs>
            <linearGradient id="gapBridgeGrad" x1="0" x2="1">
              <stop offset="0" stopColor="#D9A441" stopOpacity="0" />
              <stop offset="0.5" stopColor="#FFD88A" />
              <stop offset="1" stopColor="#D9A441" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            pathLength={1}
            d="M0 90 Q 500 -30 1000 90"
            fill="none"
            stroke="url(#gapBridgeGrad)"
            strokeWidth="2.5"
            strokeDasharray={1}
            strokeDashoffset={bridgeOffset}
          />
        </svg>

        <div className="relative flex max-w-4xl flex-col gap-7 px-4 text-center lg:h-[200px] lg:w-full lg:gap-0">
          <div
            style={
              isDesktop
                ? { opacity: line1, transform: `translateY(${(1 - line1) * 28}px)` }
                : undefined
            }
            className="font-serif text-2xl leading-[1.24] text-white lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:text-[clamp(1.75rem,3vw,3rem)]"
          >
            Every professional in your organisation can explain teamwork and risk.
          </div>
          <div
            style={
              isDesktop
                ? { opacity: line2, transform: `translateY(${(1 - line2) * 28}px)` }
                : undefined
            }
            className="font-serif text-2xl leading-[1.24] text-white lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:text-[clamp(1.75rem,3vw,3rem)]"
          >
            Far fewer practise it at 6 p.m. on deadline day, with a client escalating.
          </div>
          <div
            style={
              isDesktop
                ? { opacity: line3, transform: `translateY(${(1 - line3) * 28}px)` }
                : undefined
            }
            className="font-serif text-2xl leading-[1.24] text-white lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:text-[clamp(1.75rem,3vw,3rem)]"
          >
            That gap is where strategy quietly loses momentum.
          </div>
          <div
            style={
              isDesktop
                ? {
                    opacity: line4,
                    transform: `translateY(${(1 - line4) * 28}px) scale(${0.94 + line4 * 0.06})`,
                  }
                : undefined
            }
            className="font-serif text-3xl leading-[1.2] text-white lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center lg:text-[clamp(2rem,3.4vw,3.25rem)]"
          >
            <span>
              <span className="gold-sheen italic">AAROHAN</span> is the bridge.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
