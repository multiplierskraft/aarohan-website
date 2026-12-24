import React, { useEffect, useRef, useState } from 'react';
import {
  COHORT_BENCHMARK_AXES,
  COHORT_BENCHMARKS,
  ENTERPRISE_OUTCOMES,
} from '../data/aarohanData';

const FEATURED_AXIS_INDICES = [0, 2, 4] as const; // Empathy, Strategic Decisiveness, Crisis Composure

export const EnterpriseOutcomes: React.FC = () => {
  const [selectedIndustryIdx, setSelectedIndustryIdx] = useState(0);
  const [highlightedAxis, setHighlightedAxis] = useState<number | null>(null);
  const [animBaseline, setAnimBaseline] = useState<number[]>(
    COHORT_BENCHMARKS[0].baseline
  );
  const [animPost, setAnimPost] = useState<number[]>(
    COHORT_BENCHMARKS[0].postAarohan
  );

  const rafRef = useRef<number>(0);
  const currentBaselineRef = useRef<number[]>(COHORT_BENCHMARKS[0].baseline);
  const currentPostRef = useRef<number[]>(COHORT_BENCHMARKS[0].postAarohan);

  useEffect(() => {
    currentBaselineRef.current = animBaseline;
  }, [animBaseline]);

  useEffect(() => {
    currentPostRef.current = animPost;
  }, [animPost]);

  const handleSelectIndustry = (idx: number) => {
    setSelectedIndustryIdx(idx);
    const target = COHORT_BENCHMARKS[idx];
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reduceMotion) {
      setAnimBaseline(target.baseline);
      setAnimPost(target.postAarohan);
      return;
    }

    const fromBase = [...currentBaselineRef.current];
    const fromPost = [...currentPostRef.current];
    const start = performance.now();
    window.cancelAnimationFrame(rafRef.current);

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 650);
      const ease = 1 - Math.pow(1 - p, 3);
      setAnimBaseline(
        fromBase.map((v, i) => v + (target.baseline[i] - v) * ease)
      );
      setAnimPost(
        fromPost.map((v, i) => v + (target.postAarohan[i] - v) * ease)
      );
      if (p < 1) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => window.cancelAnimationFrame(rafRef.current);
  }, []);

  const activeBenchmark = COHORT_BENCHMARKS[selectedIndustryIdx];

  // Radar Geometry
  const Rr = 148;
  const rcx = 260;
  const rcy = 218;
  const pointFor = (i: number, radius: number): [number, number] => {
    const angle = -Math.PI / 2 + i * (Math.PI / 3);
    return [rcx + Math.cos(angle) * radius, rcy + Math.sin(angle) * radius];
  };
  const polyPoints = (vals: number[]) =>
    vals.map((v, i) => pointFor(i, v * Rr).join(',')).join(' ');

  return (
    <section id="outcomes" data-ch="Outcomes" className="relative py-20 md:py-28">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
              <span className="h-[1px] w-8 bg-current" />
              Enterprise Impact
            </div>
            <h2 className="mt-4 max-w-3xl font-serif text-[clamp(2rem,4vw,3.5rem)] leading-[1.08] text-white [text-wrap:balance]">
              Measurable talent practice,{' '}
              <span className="gold-sheen italic">without workshop downtime.</span>
            </h2>
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <p className="max-w-md text-sm leading-relaxed text-[#C9D2E6]/80 md:text-base lg:text-right">
              Validated across real talent cohorts so CHROs, CFOs, and L&amp;D teams get
              behavioural clarity instead of attendance sheets.
            </p>
            <a
              href="#summit"
              className="rounded-full bg-[#F2B544] px-5 py-2.5 text-xs font-semibold text-[#050A18] transition-colors hover:bg-[#FFD88A]"
            >
              Book a Talent Pilot
            </a>
          </div>
        </div>

        {/* 4-Column Quantified Outcomes Strip */}
        <div className="glass-panel grid grid-cols-1 divide-y divide-white/10 rounded-[28px] sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x">
          {ENTERPRISE_OUTCOMES.map((item, idx) => (
            <div
              key={item.title}
              className={`flex flex-col justify-between p-7 sm:p-8 ${
                idx === 1 ? 'sm:border-l sm:border-white/10 lg:border-l-0' : ''
              } ${idx >= 2 ? 'sm:border-t sm:border-white/10 lg:border-t-0' : ''}`}
            >
              <div>
                <div className="font-serif text-4xl leading-none text-[#F2B544] tabular-nums md:text-5xl">
                  {item.metric}
                </div>
                <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C9D2E6]/75">
                  {item.unit}
                </div>
              </div>

              <div className="mt-8">
                <h3 className="font-serif text-xl leading-snug text-white">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#C9D2E6]/75">
                  {item.context}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Comparative Cross-Industry Cohort Benchmark Radar Card */}
        <div className="glass-panel mt-7 overflow-hidden rounded-[28px] p-6 sm:p-9 lg:p-10">
          <div className="flex flex-col justify-between gap-5 border-b border-white/10 pb-6 lg:flex-row lg:items-center">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#F2B544]">
                Cross-Industry Cohort Benchmark · {activeBenchmark.sampleLabel}
              </div>
              <h3 className="mt-1.5 font-serif text-2xl text-white sm:text-3xl">
                Leadership readiness gains: Empathy, Decisiveness &amp; Crisis Composure
              </h3>
            </div>

            {/* Interactive Industry Filter Tabs */}
            <div
              role="tablist"
              aria-label="Select industry cohort benchmark"
              className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/12 bg-white/[0.04] p-1.5"
            >
              {COHORT_BENCHMARKS.map((cohort, idx) => {
                const isActive = idx === selectedIndustryIdx;
                return (
                  <button
                    key={cohort.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectIndustry(idx)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] ${
                      isActive
                        ? 'bg-[#F2B544] text-[#050A18]'
                        : 'text-[#C9D2E6] hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    {cohort.industry}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
            {/* Left: Interactive Comparative SVG Radar */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#050A18]/45 p-5 lg:col-span-6">
              <svg
                viewBox="-95 10 710 420"
                role="img"
                aria-label={`Comparative cohort benchmark radar chart for ${activeBenchmark.industry}`}
                className="w-full"
              >
                {[0.25, 0.5, 0.75, 1].map((ring) => (
                  <polygon
                    key={ring}
                    points={polyPoints(Array(6).fill(ring))}
                    fill="none"
                    stroke="#C9D2E6"
                    strokeOpacity={ring === 1 ? 0.24 : 0.14}
                  />
                ))}

                {COHORT_BENCHMARK_AXES.map((label, i) => {
                  const [x, y] = pointFor(i, Rr);
                  const [lx, ly] = pointFor(i, Rr + 24);
                  const anchor =
                    Math.abs(lx - rcx) < 12 ? 'middle' : lx > rcx ? 'start' : 'end';
                  const preScore = Math.round(animBaseline[i] * 100);
                  const postScore = Math.round(animPost[i] * 100);
                  const isFeatured =
                    i === 0 || i === 2 || i === 4;
                  const isFocused = highlightedAxis === i;

                  return (
                    <g
                      key={label}
                      onMouseEnter={() => setHighlightedAxis(i)}
                      onMouseLeave={() => setHighlightedAxis(null)}
                      className="cursor-pointer"
                    >
                      <line
                        x1={rcx}
                        y1={rcy}
                        x2={x}
                        y2={y}
                        stroke={isFocused ? '#FFD88A' : '#C9D2E6'}
                        strokeOpacity={isFocused ? 0.55 : 0.16}
                        strokeWidth={isFocused ? 1.6 : 1}
                      />
                      <text
                        x={lx}
                        y={ly - 2}
                        textAnchor={anchor}
                        fill={
                          isFocused
                            ? '#FFD88A'
                            : isFeatured
                              ? '#FFFFFF'
                              : '#C9D2E6'
                        }
                        fontSize={isFeatured ? '13.5' : '12'}
                        fontWeight={isFeatured || isFocused ? '700' : '500'}
                      >
                        {label}
                      </text>
                      <text
                        x={lx}
                        y={ly + 14}
                        textAnchor={anchor}
                        fill="#F2B544"
                        fontSize="11.5"
                        fontWeight="600"
                      >
                        {preScore} → {postScore}
                      </text>
                    </g>
                  );
                })}

                {/* Baseline Pre-Simulation Polygon */}
                <polygon
                  points={polyPoints(animBaseline)}
                  fill="#C9D2E6"
                  fillOpacity={0.09}
                  stroke="#C9D2E6"
                  strokeOpacity={0.62}
                  strokeWidth="1.8"
                  strokeDasharray="5 5"
                />

                {/* Post-AAROHAN Readiness Polygon */}
                <polygon
                  points={polyPoints(animPost)}
                  fill="#F2B544"
                  fillOpacity={0.22}
                  stroke="#F2B544"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                  style={{ filter: 'drop-shadow(0 0 12px rgba(242,181,68,0.45))' }}
                />

                {/* Vertex markers */}
                {animBaseline.map((val, i) => {
                  const [bx, by] = pointFor(i, val * Rr);
                  const [px, py] = pointFor(i, animPost[i] * Rr);
                  const isFocused = highlightedAxis === i;
                  return (
                    <g key={COHORT_BENCHMARK_AXES[i]}>
                      <circle
                        cx={bx}
                        cy={by}
                        r={isFocused ? 4.5 : 3.2}
                        fill="#0B1428"
                        stroke="#C9D2E6"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx={px}
                        cy={py}
                        r={isFocused ? 6.5 : 4.8}
                        fill="#050A18"
                        stroke="#FFD88A"
                        strokeWidth="2.4"
                      />
                    </g>
                  );
                })}
              </svg>

              <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3.5 text-xs text-[#C9D2E6]/80">
                <div className="flex flex-wrap items-center gap-5">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#F2B544]" />
                    Post-AAROHAN Cohort
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm border border-dashed border-[#C9D2E6] bg-[#C9D2E6]/25" />
                    Pre-Simulation Baseline
                  </span>
                </div>
                <span className="tabular-nums">0–100 behavioral scale</span>
              </div>
            </div>

            {/* Right: Headline Pillar Gains + Cohort Summary */}
            <div className="flex flex-col justify-between gap-6 lg:col-span-6">
              <div>
                <p className="text-sm leading-relaxed text-[#FAF7F0]/90 sm:text-base">
                  {activeBenchmark.summary}
                </p>

                <div className="mt-6 flex flex-col gap-3">
                  {FEATURED_AXIS_INDICES.map((axisIdx) => {
                    const label = COHORT_BENCHMARK_AXES[axisIdx];
                    const pre = Math.round(activeBenchmark.baseline[axisIdx] * 100);
                    const post = Math.round(activeBenchmark.postAarohan[axisIdx] * 100);
                    const delta = post - pre;
                    const isFocused = highlightedAxis === axisIdx;

                    return (
                      <div
                        key={label}
                        onMouseEnter={() => setHighlightedAxis(axisIdx)}
                        onMouseLeave={() => setHighlightedAxis(null)}
                        className={`rounded-2xl border p-4 transition-colors ${
                          isFocused
                            ? 'border-[#F2B544]/60 bg-[#F2B544]/[0.08]'
                            : 'border-white/10 bg-white/[0.03]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-serif text-xl text-white">{label}</span>
                          <div className="flex items-baseline gap-3 tabular-nums">
                            <span className="text-xs text-[#C9D2E6]/75">
                              {pre} → <strong className="text-sm text-white">{post}</strong>
                            </span>
                            <span className="text-sm font-semibold text-[#8FD9B6]">
                              +{delta} pts
                            </span>
                          </div>
                        </div>

                        {/* Comparative progress track */}
                        <div className="relative mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                          <div
                            className="absolute top-0 bottom-0 left-0 rounded-full bg-[#C9D2E6]/40 transition-all duration-500"
                            style={{ width: `${pre}%` }}
                          />
                          <div
                            className="absolute top-0 bottom-0 left-0 rounded-full bg-gradient-to-r from-[#D9A441] to-[#FFD88A] transition-all duration-500"
                            style={{ width: `${post}%`, opacity: 0.9 }}
                          />
                          <div
                            className="absolute top-0 bottom-0 w-[2px] bg-white"
                            style={{ left: `${pre}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Secondary dimensions compact summary */}
              <div className="grid grid-cols-3 gap-3 border-t border-white/10 pt-5">
                {[1, 3, 5].map((axisIdx) => {
                  const label = COHORT_BENCHMARK_AXES[axisIdx];
                  const pre = Math.round(activeBenchmark.baseline[axisIdx] * 100);
                  const post = Math.round(activeBenchmark.postAarohan[axisIdx] * 100);
                  return (
                    <div
                      key={label}
                      onMouseEnter={() => setHighlightedAxis(axisIdx)}
                      onMouseLeave={() => setHighlightedAxis(null)}
                      className="cursor-default"
                    >
                      <div className="text-xs text-[#C9D2E6]/75">{label}</div>
                      <div className="mt-1 font-serif text-lg text-white tabular-nums">
                        {post}
                        <span className="ml-1.5 font-sans text-xs font-semibold text-[#8FD9B6]">
                          +{post - pre}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
