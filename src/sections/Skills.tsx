import React, { useEffect, useRef, useState } from 'react';
import { Actor } from '../cosmos/Actor';
import { COHORT_BENCHMARK_AXES, COHORT_BENCHMARKS } from '../data/aarohanData';
import { SKILLS } from '../data/ascentData';
import { CREATURE } from '../data/images';

const everyone = COHORT_BENCHMARKS[0];
const scores = (axis?: string) => {
  const i = COHORT_BENCHMARK_AXES.findIndex((a) => a === axis);
  return i < 0 ? null : { before: Math.round(everyone.baseline[i] * 100), after: Math.round(everyone.postAarohan[i] * 100) };
};

/** Each branch leaves the trunk and ends at its skill. */
const branch = ([x, y]: [number, number]) => `M50 ${Math.min(88, y + 34)}C50 ${y + 18} ${50 + (x - 50) * 0.55} ${y + 20} ${x} ${y}`;

/** The elf's seed grows into a tree, and the skills are its leaves. */
export const Skills: React.FC = () => {
  const treeRef = useRef<HTMLDivElement | null>(null);
  const [grown, setGrown] = useState(false);
  const [open, setOpen] = useState(4);
  const skill = SKILLS[open];
  const result = scores(skill.measured);

  useEffect(() => {
    const el = treeRef.current;
    if (!el) return;
    const watcher = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setGrown(true); watcher.disconnect(); } }, { threshold: 0.3 });
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  return (
    <section id="skills" className="section">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div>
            <h2 className="title">Every skill we measure grows after AAROHAN</h2>
            <p className="under">The skills that grow.</p>
          </div>
          <p className="text-lg leading-relaxed text-white/85">
            Across all completed cohorts, leaders achieved their largest readiness gains in Crisis Composure (+32 pts)
            and Empathy (+30 pts) after structured debrief and replay.
          </p>
        </div>
        <div ref={treeRef} className={`tree ${grown ? 'tree-grown' : ''}`}>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="tree-lines" aria-hidden="true">
            <path d="M50 98C51 80 49 60 50 11" className="tree-trunk" />
            {SKILLS.map((s, i) => <path key={s.title} d={branch(s.at)} className={i === open ? 'tree-lit' : ''} />)}
          </svg>
          <ul>
            {SKILLS.map((s, i) => (
              <li key={s.title} style={{ '--x': `${s.at[0]}%`, '--y': `${s.at[1]}%`, transitionDelay: `${900 + i * 110}ms` } as React.CSSProperties}>
                <button type="button" className="leaf" aria-pressed={i === open} aria-controls="skill" onClick={() => setOpen(i)} onFocus={() => setOpen(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}>
                  <img src={CREATURE(s.creature)} alt="" loading="lazy" /><span>{s.title}</span>
                </button>
              </li>
            ))}
          </ul>
          <Actor id="elf" active={grown} className="tree-elf" label="An elf planting a glowing seed" />
          <div id="skill" aria-live="polite" className="skill">
            <h3>{skill.title}</h3>
            <p>{skill.text}</p>
            {result && (
              <div className="growth">
                <p>{skill.measured === skill.title ? 'Average score' : `Measured as ${skill.measured!.toLowerCase()}`}</p>
                <p className="growth-bar"><i style={{ width: `${result.after}%` }} /><i style={{ width: `${result.before}%` }} /></p>
                <p><strong>{result.before}</strong> before, <strong className="text-amber">{result.after}</strong> after</p>
              </div>
            )}
          </div>
        </div>
        <dl className="proof">
          {[['2,500+', 'leaders have completed Tree of Life'], ['+28', 'points gained on a structured replay'], ['100', 'minutes in all, in five sittings']].map(([figure, text]) => (
            <div key={figure}><dt className="title">{figure}</dt><dd>{text}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  );
};
