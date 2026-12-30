import React, { useEffect, useRef, useState } from 'react';
import { Actor } from '../cosmos/Actor';
import { REASONS } from '../data/ascentData';
import { CLASSROOM_IMAGE, GROVE_COUNCIL, SKY } from '../data/images';
import { useLook } from '../look';
import { prefersStill } from '../story/Story';

export const Why: React.FC = () => {
  const look = useLook();
  return (
    <section id="why" className="section">
      <div className="wrap">
        <div className="grid items-end gap-6 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="title">Why gamification?</h2>
            <p className="under">The classroom informs. The climb transforms.</p>
          </div>
          <p className="text-lg leading-relaxed text-white/85">
            Frameworks fill notebooks. But a night in a simulation changes what you do on Monday morning. AAROHAN turns
            abstract leadership concepts into felt experiences. Pressure rises. Trust is tested. Choices have
            consequences. And the lessons stick.
          </p>
        </div>

        <div className="split">
          <figure className="split-old">
            <img src={CLASSROOM_IMAGE} alt="A grey meeting room. People take notes while someone presents a slide." loading="lazy" />
          </figure>
          <figure className="split-new">
            <img src={GROVE_COUNCIL} alt="A scene from Tree of Life: five mushroom characters in a glowing grove, waiting for your answer." loading="lazy" />
            <Actor id="fairy" active className="split-fairy" />
          </figure>
          <p className="split-arrow">
            <span>From knowing to doing</span>
            <svg viewBox="0 0 120 40" aria-hidden="true"><path d="M4 20h98M84 5l20 15-20 15" /></svg>
          </p>
        </div>

        {look === 'first' && <FirstReasons />}
      </div>
      {look === 'worlds' && <Globes />}
    </section>
  );
};

const Ghoul: React.FC = () => (
  <div className="ghoul">
    <Actor id="ghoul" className="ghoul-actor" label="A small, friendly ghoul holding up a sign" />
    <p className="ghoul-sign">No slides were harmed in the making of this game.</p>
  </div>
);

/** Each reason is a game world in a glass globe, climbing from left to right. They take turns to perform. */
const Globes: React.FC = () => {
  const [turn, setTurn] = useState(0);
  const [held, setHeld] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (held || prefersStill() || !ref.current) return;
    let timer = 0;
    const watcher = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting) timer = window.setInterval(() => setTurn((n) => (n + 1) % REASONS.length), 3600);
    });
    watcher.observe(ref.current);
    return () => { watcher.disconnect(); window.clearInterval(timer); };
  }, [held]);

  return (
    <div ref={ref} className="climb">
      <img src={SKY} alt="" loading="lazy" className="climb-sky" />
      <div className="wrap climb-wrap">
        <ol className="globes" onPointerLeave={() => setHeld(false)}>
          {REASONS.map((r, i) => (
            <li key={r.title} className={turn === i ? 'globe-on' : ''} style={{ '--i': i } as React.CSSProperties} onPointerEnter={() => { setTurn(i); setHeld(true); }}>
              <Actor id={r.globe} active={turn === i} look={0.18} className="globe" />
              <div className="plinth">
                <h3 className="title">{r.title}</h3>
                <p>{r.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <Ghoul />
      </div>
    </div>
  );
};

/** The first design. */
const FirstReasons: React.FC = () => {
  const [open, setOpen] = useState(0);
  return (
    <div className="reasons">
      <ul className="orbs">
        {REASONS.map((r, i) => (
          <li key={r.title}>
            <button type="button" className="orb" aria-expanded={open === i} aria-controls="reason" onClick={() => setOpen(i)} onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}>
              {r.title}
            </button>
          </li>
        ))}
      </ul>
      <p id="reason" aria-live="polite" className="title reason">{REASONS[open].text}</p>
      <Ghoul />
    </div>
  );
};
