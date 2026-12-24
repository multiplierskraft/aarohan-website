import React, { useEffect, useRef, useState } from 'react';
import { Eye, MessageSquareQuote, RotateCcw } from 'lucide-react';
import {
  MIRROR_STATEMENTS,
  RADAR_BASELINE,
  RADAR_DATASETS,
  RADAR_DIMENSIONS,
} from '../data/aarohanData';

const SCRAMBLE_GLYPHS = '!<>-_\\/[]{}=+*^?#░▒';

export const LeadersMirror: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [displayTexts, setDisplayTexts] = useState<string[]>(
    MIRROR_STATEMENTS.map((s) => s.said)
  );
  const [revealedRows, setRevealedRows] = useState<boolean[]>([false, false, false]);
  const [activeDatasetIdx, setActiveDatasetIdx] = useState(0);
  const [radarValues, setRadarValues] = useState<number[]>(RADAR_DATASETS[0].values);
  const [hasTriggeredScramble, setHasTriggeredScramble] = useState(false);

  const timersRef = useRef<number[]>([]);
  const radarFrameRef = useRef<number>(0);

  const runScrambleSequence = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setRevealedRows([false, false, false]);
    setDisplayTexts(MIRROR_STATEMENTS.map((s) => s.said));

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) {
      setDisplayTexts(MIRROR_STATEMENTS.map((s) => s.seen));
      setRevealedRows([true, true, true]);
      return;
    }

    MIRROR_STATEMENTS.forEach((item, rowIdx) => {
      const delayTimer = window.setTimeout(() => {
        const from = item.said;
        const to = item.seen;
        const len = Math.max(from.length, to.length);
        const queue = Array.from({ length: len }, (_, i) => ({
          start: Math.floor(Math.random() * 16),
          end: Math.floor(Math.random() * 16) + 18 + Math.floor(i * 0.5),
        }));

        let frame = 0;
        const step = () => {
          let out = '';
          let doneCount = 0;
          for (let i = 0; i < len; i++) {
            const q = queue[i];
            if (frame >= q.end) {
              doneCount += 1;
              out += to[i] ?? '';
            } else if (frame >= q.start) {
              out += SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)];
            } else {
              out += from[i] ?? '';
            }
          }

          setDisplayTexts((prev) => {
            const copy = [...prev];
            copy[rowIdx] = out;
            return copy;
          });

          if (doneCount === len) {
            setRevealedRows((prev) => {
              const copy = [...prev];
              copy[rowIdx] = true;
              return copy;
            });
          } else {
            frame += 1;
            const raf = window.requestAnimationFrame(step);
            timersRef.current.push(raf);
          }
        };
        const raf = window.requestAnimationFrame(step);
        timersRef.current.push(raf);
      }, 650 + rowIdx * 650);

      timersRef.current.push(delayTimer);
    });
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasTriggeredScramble) {
            setHasTriggeredScramble(true);
            runScrambleSequence();
            observer.disconnect();
          }
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, [hasTriggeredScramble]);

  const switchRadarDataset = (idx: number) => {
    setActiveDatasetIdx(idx);
    const target = RADAR_DATASETS[idx].values;
    const from = [...radarValues];
    const start = performance.now();

    window.cancelAnimationFrame(radarFrameRef.current);

    const animate = (now: number) => {
      const p = Math.min(1, (now - start) / 700);
      const ease = 1 - Math.pow(1 - p, 4);
      setRadarValues(from.map((v, i) => v + (target[i] - v) * ease));
      if (p < 1) {
        radarFrameRef.current = window.requestAnimationFrame(animate);
      }
    };
    radarFrameRef.current = window.requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => window.cancelAnimationFrame(radarFrameRef.current);
  }, []);

  const Rr = 155;
  const rcx = 260;
  const rcy = 230;
  const pointFor = (i: number, radius: number): [number, number] => {
    const angle = -Math.PI / 2 + i * (Math.PI / 3);
    return [rcx + Math.cos(angle) * radius, rcy + Math.sin(angle) * radius];
  };
  const polyPoints = (vals: number[]) =>
    vals.map((v, i) => pointFor(i, v * Rr).join(',')).join(' ');

  return (
    <section ref={sectionRef} id="mirror" data-ch="The Mirror" className="relative py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
          <span className="h-[1px] w-8 bg-current" />
          The Leader’s Mirror
        </div>
        <h2 className="mt-5 max-w-[920px] font-serif text-[clamp(2.3rem,4.8vw,4.5rem)] leading-[1.06] text-white [text-wrap:balance]">
          Leave with objective visibility,{' '}
          <span className="gold-sheen italic">not a feel-good afternoon.</span>
        </h2>

        <div className="mt-12 grid grid-cols-1 items-stretch gap-7 lg:grid-cols-2">
          {/* Left: Said vs Seen */}
          <div className="glass-panel flex flex-col justify-between rounded-[28px] p-7 sm:p-10">
            <div>
              <h3 className="font-serif text-2xl text-white sm:text-[1.75rem]">
                What leaders say vs. what they do
              </h3>
              <p className="mt-1.5 text-sm text-[#C9D2E6]/75">
                Development usually starts from self-perception. Tree of Life starts from actual
                choices.
              </p>

              <div className="mt-7 flex flex-col gap-3">
                {MIRROR_STATEMENTS.map((item, idx) => {
                  const isSeen = revealedRows[idx];
                  return (
                    <div
                      key={item.id}
                      className={`grid grid-cols-1 gap-3 rounded-2xl border p-4 transition-colors duration-300 sm:grid-cols-[1fr_auto] sm:items-center ${
                        isSeen
                          ? 'border-[#F2B544]/35 bg-[#F2B544]/[0.06]'
                          : 'border-white/10 bg-white/[0.04]'
                      }`}
                    >
                      <span
                        className={`text-sm leading-relaxed sm:text-[15px] ${
                          isSeen ? 'font-sans text-white' : 'font-mono text-white/85'
                        }`}
                      >
                        {displayTexts[idx]}
                      </span>
                      <span
                        className={`inline-flex w-fit items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] ${
                          isSeen ? 'text-[#F2B544]' : 'text-[#C9D2E6]/70'
                        }`}
                      >
                        {isSeen ? (
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <MessageSquareQuote className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {isSeen ? 'Observed' : 'Self-report'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5">
              <span className="text-xs text-[#C9D2E6]/65">
                Based on observed choices across Levels 1–5
              </span>
              <button
                type="button"
                onClick={runScrambleSequence}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#F2B544] underline underline-offset-4 hover:text-[#FFD88A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] rounded"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay reveal
              </button>
            </div>
          </div>

          {/* Right: Individual Run Report Radar */}
          <div className="glass-panel flex flex-col justify-between rounded-[28px] p-7 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-serif text-2xl text-white sm:text-[1.75rem]">
                Individual Run Report
              </h3>
              <div
                role="group"
                aria-label="Choose simulation run"
                className="inline-flex rounded-full border border-white/15 bg-white/5 p-1"
              >
                {RADAR_DATASETS.map((ds, idx) => (
                  <button
                    key={ds.id}
                    type="button"
                    onClick={() => switchRadarDataset(idx)}
                    className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] ${
                      activeDatasetIdx === idx
                        ? 'bg-[#F2B544] text-[#050A18]'
                        : 'text-[#C9D2E6] hover:text-white'
                    }`}
                  >
                    {ds.label}
                  </button>
                ))}
              </div>
            </div>

            <svg
              viewBox="-95 0 710 465"
              role="img"
              aria-label="Illustrative radar chart of a leader's Tree of Life Run Report"
              className="my-2 w-full"
            >
              {[0.25, 0.5, 0.75, 1].map((ring) => (
                <polygon
                  key={ring}
                  points={polyPoints(Array(6).fill(ring))}
                  fill="none"
                  stroke="#C9D2E6"
                  strokeOpacity={0.16}
                />
              ))}

              {RADAR_DIMENSIONS.map((label, i) => {
                const [x, y] = pointFor(i, Rr);
                const [lx, ly] = pointFor(i, Rr + 26);
                const anchor =
                  Math.abs(lx - rcx) < 10 ? 'middle' : lx > rcx ? 'start' : 'end';
                const score = Math.round(radarValues[i] * 100);
                return (
                  <g key={label}>
                    <line
                      x1={rcx}
                      y1={rcy}
                      x2={x}
                      y2={y}
                      stroke="#C9D2E6"
                      strokeOpacity={0.14}
                    />
                    <text
                      x={lx}
                      y={ly}
                      textAnchor={anchor}
                      fill="#E6EAF4"
                      fontSize="13"
                      fontWeight="600"
                    >
                      {label}
                    </text>
                    <text
                      x={lx}
                      y={ly + 16}
                      textAnchor={anchor}
                      fill="#F2B544"
                      fontSize="12"
                      fontWeight="600"
                    >
                      {score}/100
                    </text>
                  </g>
                );
              })}

              {/* 2,500-player baseline */}
              <polygon
                points={polyPoints(RADAR_BASELINE)}
                fill="#C9D2E6"
                fillOpacity={0.08}
                stroke="#C9D2E6"
                strokeOpacity={0.5}
                strokeDasharray="4 5"
              />

              {/* Leader score polygon */}
              <polygon
                points={polyPoints(radarValues)}
                fill="#F2B544"
                fillOpacity={0.22}
                stroke="#F2B544"
                strokeWidth="2.5"
                strokeLinejoin="round"
                style={{ filter: 'drop-shadow(0 0 10px rgba(242,181,68,0.55))' }}
              />

              {radarValues.map((val, i) => {
                const [cx, cy] = pointFor(i, val * Rr);
                return (
                  <circle
                    key={RADAR_DIMENSIONS[i]}
                    cx={cx}
                    cy={cy}
                    r={5}
                    fill="#050A18"
                    stroke="#FFD88A"
                    strokeWidth="2.5"
                  />
                );
              })}
            </svg>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-[#C9D2E6]/75">
              <div className="flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#F2B544]" />
                  {RADAR_DATASETS[activeDatasetIdx].label}
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm bg-[#C9D2E6]/60" />
                  2,500-player baseline
                </span>
              </div>
              <span>Illustrative sample · stored on-device</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
