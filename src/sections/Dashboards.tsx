import React, { useEffect, useRef, useState } from 'react';
import { Actor } from '../cosmos/Actor';
import type { ActorHandle } from '../cosmos/stage';
import { RADAR_DATASETS, RADAR_DIMENSIONS } from '../data/aarohanData';
import { INSIGHTS, LEADERBOARD, MILESTONES, RADAR_NOTES } from '../data/ascentData';
import { prefersStill } from '../story/Story';

export const Dashboards: React.FC = () => (
  <section id="dashboards" className="section">
    <div className="wrap">
      <div className="grid items-end gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div>
          <h2 className="title">Observe. Report. Debrief.</h2>
          <p className="under">The mirror of behaviour.</p>
        </div>
        <p className="text-lg leading-relaxed text-white/85">
          AAROHAN doesn’t just score you. It shows you how you lead. Each participant receives an immediate 0–100
          profile across key competencies, and facilitators get a cohort-level view to anchor debriefs.
        </p>
      </div>
      <div className="boards">
        <Report />
        <Momentum />
        <div className="board board-wide">
          <h3>Behavioural insights</h3>
          <dl className="insights">
            {INSIGHTS.map((n) => (
              <div key={n.title}><dt>{n.title}</dt><dd><strong>{n.value}</strong>{n.text}</dd></div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-6 text-[15px] text-white/75">Example data. Individual reports stay on each person’s own device. The leaderboard only ever shows teams.</p>
    </div>
  </section>
);

const point = (i: number, r: number) => {
  const a = (i / RADAR_DIMENSIONS.length) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
};
const shape = (values: number[]) => values.map((v, i) => point(i, v * 100).map((n) => n.toFixed(1)).join(',')).join(' ');

const Report: React.FC = () => {
  const [run, setRun] = useState(1);
  const [axis, setAxis] = useState(0);
  const [values, setValues] = useState(RADAR_DATASETS[1].values);
  const now = useRef(values);
  useEffect(() => {
    const to = RADAR_DATASETS[run].values;
    if (prefersStill()) { setValues(to); return; }
    const from = now.current;
    const start = performance.now();
    let raf = requestAnimationFrame(function step(t) {
      const k = 1 - Math.pow(1 - Math.min(1, Math.max(0, t - start) / 600), 3);
      now.current = to.map((v, i) => from[i] + (v - from[i]) * k);
      setValues(now.current);
      if (k < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [run]);
  const score = Math.round(RADAR_DATASETS[run].values[axis] * 100);
  const n = RADAR_DIMENSIONS.length;

  return (
    <div className="board board-report">
      <Actor id="fairy" className="report-fairy" active />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3>Individual run report</h3>
        <div className="flex gap-2" role="group" aria-label="Which run">
          {RADAR_DATASETS.map((d, i) => <button key={d.id} type="button" className="chip" aria-pressed={run === i} onClick={() => setRun(i)}>{d.label.replace('Run', 'run').replace('Replay', 'replay')}</button>)}
        </div>
      </div>
      <div className="report">
        <svg viewBox="-108 -108 216 216" className="radar" aria-hidden="true">
          {[25, 50, 75, 100].map((r) => <polygon key={r} points={shape(Array(n).fill(r / 100))} className="radar-ring" />)}
          {run === 1 && <polygon points={shape(RADAR_DATASETS[0].values)} className="radar-before" />}
          <polygon points={shape(values)} className="radar-now" />
          {RADAR_DIMENSIONS.map((d, i) => {
            const [a, b, c] = [point(i - 0.5, 112), point(i, 112), point(i + 0.5, 112)];
            const [x, y] = point(i, values[i] * 100);
            return (
              <g key={d} onPointerEnter={() => setAxis(i)} onClick={() => setAxis(i)} className={axis === i ? 'radar-on' : ''}>
                <polygon points={`0,0 ${a} ${b} ${c}`} className="radar-slice" />
                <line x1="0" y1="0" x2={point(i, 100)[0]} y2={point(i, 100)[1]} className="radar-ring" />
                <circle cx={x} cy={y} r={axis === i ? 5 : 3} className="radar-dot" />
              </g>
            );
          })}
        </svg>
        <div>
          <ul className="axes">
            {RADAR_DIMENSIONS.map((d, i) => (
              <li key={d}>
                <button type="button" aria-pressed={axis === i} onClick={() => setAxis(i)} onFocus={() => setAxis(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setAxis(i)}>
                  <span>{d}</span><strong>{Math.round(RADAR_DATASETS[run].values[i] * 100)}</strong>
                </button>
              </li>
            ))}
          </ul>
          <p aria-live="polite" className="axis-note"><strong>{RADAR_DIMENSIONS[axis]}, {score} out of 100.</strong> {RADAR_NOTES[axis]}</p>
        </div>
      </div>
    </div>
  );
};

const Momentum: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const handle = useRef<ActorHandle | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const card = cardRef.current;
    if (!canvas || !card || prefersStill()) return;
    let gone = false;
    let size = '';
    // The dragon is shaped to the card, so it is made again when the card changes size.
    const wrapAround = () => {
      const next = `${card.offsetWidth}x${card.offsetHeight}`;
      if (next === size) return;
      size = next;
      import('../cosmos/stage')
        .then(({ mountCoil }) => {
          if (gone || next !== size) return;
          handle.current?.remove();
          handle.current = mountCoil(canvas, { x: card.offsetWidth / canvas.clientWidth, y: card.offsetHeight / canvas.clientHeight }, () => {});
        })
        .catch(() => {});
    };
    let timer = 0;
    const resizer = new ResizeObserver(() => { window.clearTimeout(timer); timer = window.setTimeout(wrapAround, 150); });
    const near = new IntersectionObserver(([e]) => { if (e.isIntersecting) { near.disconnect(); resizer.observe(card); } }, { rootMargin: '500px' });
    near.observe(card);
    return () => { gone = true; window.clearTimeout(timer); near.disconnect(); resizer.disconnect(); handle.current?.remove(); handle.current = null; };
  }, []);

  return (
    <div className="coil">
      <div ref={cardRef} className="board" onPointerEnter={() => handle.current?.act(true)} onPointerLeave={() => handle.current?.act(false)}>
        <h3>Cohort momentum</h3>
        <ol className="ladder">
          {LEADERBOARD.map((t, i) => (
            <li key={t.team}>
              <span>{i + 1}</span><span>{t.team}</span><strong>{t.score}</strong>
              <i style={{ width: `${t.score}%` }} />
            </li>
          ))}
        </ol>
        <p className="milestones">{MILESTONES.map((m) => <span key={m.name}>{m.name} <strong>{m.at}</strong></span>)}</p>
      </div>
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  );
};
