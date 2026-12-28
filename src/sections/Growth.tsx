import React, { useEffect, useRef, useState } from 'react';
import { COHORT_BENCHMARK_AXES, COHORT_BENCHMARKS } from '../data/aarohanData';
import { COUNCIL } from '../data/images';

/** Every score is a mushroom: the top of its cap sits at the score, on a 0 to 100 scale. */
export const Growth: React.FC = () => {
  const [index, setIndex] = useState(0);
  const [grown, setGrown] = useState(false);
  const plotRef = useRef<HTMLDivElement | null>(null);
  const cohort = COHORT_BENCHMARKS[index];

  useEffect(() => {
    const el = plotRef.current;
    if (!el) return;
    const watcher = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setGrown(true);
      watcher.disconnect();
    }, { threshold: 0.25 });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return (
    <section id="outcomes" className="overflow-hidden bg-plum pt-24 text-white lg:pt-36">
      <div className="wrap">
        <div className="grid items-end gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-16">
          <h2 className="title">Every skill we measure grows after AAROHAN</h2>
          <p aria-live="polite" className="text-lg leading-relaxed">{cohort.summary.replaceAll('—', ', ')}</p>
        </div>

        <div className="mt-10 flex flex-wrap gap-2" role="group" aria-label="Filter by industry">
          {COHORT_BENCHMARKS.map((c, i) => (
            <button key={c.id} type="button" aria-pressed={i === index} onClick={() => setIndex(i)} className="chip">{c.industry}</button>
          ))}
        </div>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15px]">
          <span className="flex items-center gap-2"><i className="h-3 w-5 rounded-t-full bg-[#a58fd6]" />Before the simulation</span>
          <span className="flex items-center gap-2"><i className="h-3 w-5 rounded-t-full bg-orange" />After AAROHAN</span>
          <span className="text-white/75">Average scores out of 100, {cohort.sampleLabel.replace('n = ', '')}</span>
        </p>
      </div>

      <div ref={plotRef} className="wrap mt-10">
        <div className="patch">
          {COHORT_BENCHMARK_AXES.map((axis, i) => {
            const before = Math.round(cohort.baseline[i] * 100);
            const after = Math.round(cohort.postAarohan[i] * 100);
            return (
              <div key={axis} className="skill">
                <div className="skill-plot">
                  <Shroom value={before} grown={grown} kind="before" delay={i * 70} />
                  <Shroom value={after} grown={grown} kind="after" delay={250 + i * 70} />
                </div>
                <p className="skill-name">{axis}<span>up {after - before} points</span></p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-soil">
        <dl className="wrap relative grid gap-6 py-12 sm:grid-cols-3 lg:py-16 lg:pr-[24rem]">
          {[['2,500+', 'leaders have completed Tree of Life'], ['+28', 'points gained on a structured replay'], ['100', 'minutes in all, in five sittings']].map(([figure, text]) => (
            <div key={figure}>
              <dt className="title !text-[clamp(2rem,3vw,2.9rem)] text-gold">{figure}</dt>
              <dd className="mt-1 text-[17px] leading-snug">{text}</dd>
            </div>
          ))}
          <img src={COUNCIL('puffball')} alt="Puffball, smiling" loading="lazy" className="peek absolute right-[5vw] bottom-0 hidden w-56 lg:block" />
        </dl>
      </div>
    </section>
  );
};

const Shroom: React.FC<{ value: number; grown: boolean; kind: 'before' | 'after'; delay: number }> = ({ value, grown, kind, delay }) => (
  <div className={`shroom shroom-${kind}`} style={{ height: grown ? `${value}%` : '12%', transitionDelay: `${delay}ms` }}>
    <span className="shroom-value">{value}</span>
    <svg viewBox="0 0 100 58" className="shroom-cap" aria-hidden="true">
      <path d="M2 48C2 18 24 0 50 0s48 18 48 48c0 7-10 9-20 7-18-4-38-4-56 0C12 57 2 55 2 48Z" />
      {kind === 'after' && <g fill="#ffe3b8"><ellipse cx="34" cy="17" rx="9" ry="6.5" /><ellipse cx="66" cy="22" rx="7" ry="6" /><ellipse cx="19" cy="37" rx="6" ry="5" /><ellipse cx="50" cy="38" rx="7" ry="5" /><ellipse cx="82" cy="40" rx="5" ry="5" /></g>}
    </svg>
    <span className="shroom-stem" />
  </div>
);
