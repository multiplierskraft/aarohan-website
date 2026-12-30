import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown } from 'lucide-react';
import { GROVE_NIGHT } from '../data/images';
import { FIRST_REPLIES, mean, NAMES, Picks, Reply, resolve, SECOND_REPLIES } from '../data/storyData';
import type { MemberId } from './fungi';
import type { World } from './world';

export const prefersStill = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const scrollToBeat = (n: number) => {
  const el = document.getElementById(`beat-${n}`);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY + (el.offsetHeight - window.innerHeight) / 2;
  window.scrollTo({ top, behavior: prefersStill() ? 'auto' : 'smooth' });
};

interface Note {
  member: MemberId;
  /** The stretch of story, in beats, during which it shows. */
  from: number;
  to: number;
  text: string;
  kind: 'say' | 'tag';
}

interface StoryProps {
  picks: Picks;
  onPick: (which: 0 | 1, reply: number | null) => void;
  onBring: () => void;
}

export const Story: React.FC<StoryProps> = ({ picks, onPick, onBring }) => {
  const rootRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const noteRefs = useRef<(HTMLDivElement | null)[]>([]);
  const dawnRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<World | null>(null);
  const [ready, setReady] = useState(false);

  const { first, second, afterFirst, afterSecond } = useMemo(() => resolve(picks), [picks]);
  const held = mean(afterSecond) >= 60;

  const notes = useMemo<Note[]>(() => {
    const others = (['morel', 'inkcap', 'puffball', 'chanterelle', 'bracket'] as MemberId[]);
    return [
      ...others.map((member): Note => ({ member, from: 0.72, to: 1.35, text: NAMES[member], kind: 'tag' })),
      ...(['puffball', 'chanterelle', 'bracket'] as MemberId[]).map((member): Note => ({ member, from: 3.72, to: 4.35, text: NAMES[member], kind: 'tag' })),
      { member: 'morel', from: 4.6, to: 5.04, text: 'It’s the east roots. I think they’re…', kind: 'say' },
      { member: 'inkcap', from: 5.06, to: 5.6, text: 'Not now! We have a deadline.', kind: 'say' },
      { member: first.voice.member, from: 6.86, to: 7.4, text: first.voice.quote, kind: 'say' },
      ...others.filter((m) => m !== first.voice.member).map((member): Note => ({ member, from: 6.86, to: 7.4, text: `${NAMES[member]} ${afterFirst[member]}`, kind: 'tag' })),
      { member: second.voice.member, from: 8.88, to: 9.35, text: second.voice.quote, kind: 'say' },
    ];
  }, [first, second, afterFirst]);
  const notesRef = useRef(notes);
  notesRef.current = notes;

  const tellWorld = (world: World) => {
    const unit = (t: Record<MemberId, number>) =>
      Object.fromEntries(Object.entries(t).map(([k, v]) => [k, v / 100])) as Record<MemberId, number>;
    world.setOutcome(unit(afterFirst), unit(afterSecond));
  };
  const tellRef = useRef(tellWorld);
  tellRef.current = tellWorld;

  useEffect(() => {
    if (worldRef.current) tellRef.current(worldRef.current);
  }, [afterFirst, afterSecond]);

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    let gone = false;
    let world: World | null = null;
    const undo: (() => void)[] = [];

    // The still picture and all the words are on screen while this loads.
    import('./world')
      .then(({ World }) => {
        if (gone) return;
        const canvas = document.createElement('canvas');
        canvas.className = 'absolute inset-0 h-full w-full';
        canvas.setAttribute('aria-hidden', 'true');
        stage.prepend(canvas);
        undo.push(() => canvas.remove());
        world = new World(canvas, prefersStill());
        worldRef.current = world;
        tellRef.current(world);

        const beats = Array.from(root.querySelectorAll<HTMLElement>('[data-beat]'));
        const read = () => {
          const middle = window.innerHeight / 2;
          const centres = beats.map((b) => {
            const box = b.getBoundingClientRect();
            return box.top + box.height / 2;
          });
          let i = centres.findIndex((c) => c > middle) - 1;
          if (i === -2) i = beats.length - 1;
          if (i < 0) return world?.goTo(0);
          if (i >= beats.length - 1) return world?.goTo(beats.length - 1);
          const f = (middle - centres[i]) / (centres[i + 1] - centres[i]);
          // Rest on each shot while its words are pinned, travel in between.
          world?.goTo(i + Math.max(0, Math.min(1, (f - 0.14) / 0.72)));
        };
        window.addEventListener('scroll', read, { passive: true });
        undo.push(() => window.removeEventListener('scroll', read));

        world.onFrame = (w) => {
          notesRef.current.forEach((note, i) => {
            const el = noteRefs.current[i];
            if (!el) return;
            const on = w.beat > note.from && w.beat < note.to;
            el.dataset.on = String(on);
            if (!on) return;
            const at = w.project(note.member);
            const label = el.firstElementChild as HTMLElement;
            const half = label.offsetWidth / 2 + 12;
            const x = Math.max(half, Math.min(stage.clientWidth - half, at.x));
            const y = Math.max(label.offsetHeight + 84, at.y);
            el.style.translate = `${x}px ${y}px`;
            el.style.setProperty('--tail', `${at.x - x}px`);
          });
          if (dawnRef.current) dawnRef.current.style.opacity = String(Math.max(0, Math.min(1, (w.beat - 10.6) * 3)));
        };

        const resizer = new ResizeObserver(() => { world?.resize(); read(); });
        resizer.observe(stage);
        const watcher = new IntersectionObserver(([e]) => (e.isIntersecting ? world?.start() : world?.stop()));
        watcher.observe(stage);
        const move = (e: PointerEvent) => {
          if (e.pointerType === 'mouse') world?.look((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
        };
        window.addEventListener('pointermove', move, { passive: true });
        undo.push(() => { resizer.disconnect(); watcher.disconnect(); window.removeEventListener('pointermove', move); });
        read();
        setReady(true);
      })
      .catch((error) => {
        stage.querySelector('canvas')?.remove();
        console.warn('The 3D grove is unavailable, showing the picture instead.', error);
      });

    return () => {
      gone = true;
      undo.forEach((fn) => fn());
      world?.destroy();
      worldRef.current = null;
    };
  }, []);

  const pick = (which: 0 | 1, reply: number) => {
    onPick(which, reply);
    scrollToBeat(which === 0 ? 7 : 9);
  };

  return (
    <section ref={rootRef} id="hero" aria-label="A story from the grove" className="relative overflow-x-clip bg-night text-white">
      <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
        <img src={GROVE_NIGHT} alt="" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ${ready ? 'opacity-0' : ''}`} />
        <div ref={dawnRef} className="dawn-fade" />
        <div aria-hidden="true">
          {notes.map((note, i) => (
            <div key={`${note.kind}-${note.member}-${note.from}`} ref={(el) => { noteRefs.current[i] = el; }} className={`note note-${note.kind}`} data-on="false">
              <span>{note.text}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative -mt-[100svh]">
        <Beat n={0} place="left" tall={1.35}>
          <h1 className="title text-[clamp(2.3rem,5vw,5.2rem)]">Help your talent practise before it counts</h1>
          <p className="mt-5 max-w-[30rem] text-lg leading-relaxed lg:text-xl">
            AAROHAN turns leadership into a game you can feel. Step into the grove and lead a
            council of five through one very long night.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => scrollToBeat(1)} className="cap cap-gold">
              Enter the grove <ArrowDown className="h-5 w-5" aria-hidden="true" />
            </button>
            <a href="/#summit" className="cap cap-clear">Book a demo</a>
          </div>
        </Beat>

        <Beat n={1} place="left">
          <h2 className="title">Under the old tree, a council meets</h2>
          <p className="words">You are the Elder, the small round one with the leaves. Everything here is joined underground. What you say to one of them, all of them feel.</p>
        </Beat>

        <Beat n={2} place="right">
          <h2 className="title">Morel notices things first</h2>
          <p className="words">Quiet, careful, good with systems. Tonight Morel knows something about the roots that nobody else has spotted.</p>
        </Beat>

        <Beat n={3} place="left">
          <h2 className="title">Inkcap gets things done</h2>
          <p className="words">Loud, quick and usually right. To Inkcap, every pause looks like a delay.</p>
        </Beat>

        <Beat n={4} place="low">
          <h2 className="title">And three are watching you</h2>
          <ul className="mt-5 grid gap-x-10 gap-y-3 text-[17px] leading-snug sm:grid-cols-3">
            <li><strong>Puffball</strong> wants to know if it’s safe to raise a problem.</li>
            <li><strong>Bracket</strong> wants to know who owns the risk.</li>
            <li><strong>Chanterelle</strong> wants to know if disagreement gets heard.</li>
          </ul>
        </Beat>

        <Beat n={5} place="low" tall={1.7}>
          <h2 className="title">Then Morel starts to speak</h2>
          <p className="words mx-auto">And Inkcap talks right over the top.</p>
        </Beat>

        <Beat n={6} place="low" tall={1.8}>
          <Question title="Everyone looks at you" replies={FIRST_REPLIES} picked={picks[0]} onPick={(i) => pick(0, i)} />
        </Beat>

        <Beat n={7} place="left" tall={1.7}>
          <Outcome reply={first} onBack={() => scrollToBeat(6)} silent={picks[0] === null} />
        </Beat>

        <Beat n={8} place="left" tall={1.8}>
          <Question
            title="Then comes the Long Dark"
            intro="A storm, four urgent tasks and almost no time. Pressure doesn’t build character. It shows what’s already there."
            replies={SECOND_REPLIES}
            picked={picks[1]}
            onPick={(i) => pick(1, i)}
            stacked
          />
        </Beat>

        <Beat n={9} place="left" tall={1.8}>
          <Outcome reply={second} onBack={() => scrollToBeat(8)} silent={picks[1] === null}>
            <p className="words font-semibold">
              {held
                ? 'The trust you built earlier holds the grove together until morning.'
                : 'Too little trust is left to share the load. The grove gets through, but only just.'}
            </p>
          </Outcome>
        </Beat>

        <Beat n={10} place="left" tall={1.7}>
          <h2 className="title">Nobody learns this from a slide</h2>
          <p className="words">Frameworks fill notebooks. A night like this one changes what you do on Monday morning.</p>
        </Beat>

        <Beat n={11} place="left" tall={1.7} dawn>
          <p lang="sa" className="deva text-[clamp(3rem,7vw,6.5rem)] leading-none">आरोहण</p>
          <h2 className="title mt-2">AAROHAN, the ascent</h2>
          <p className="words">
            You ended the night with council trust at <strong>{mean(afterSecond)} out of 100</strong>, by choosing
            to {first.tendency.toLowerCase()}
            {first.tendency === second.tendency ? ' twice' : `, then to ${second.tendency.toLowerCase()}`}. More than 2,500
            leaders have played the full game, Tree of Life.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button type="button" onClick={onBring} className="cap cap-gold">Bring this to my team</button>
            <button type="button" onClick={() => { onPick(0, null); onPick(1, null); scrollToBeat(6); }} className="cap cap-line">Choose differently</button>
          </div>
        </Beat>
      </div>
    </section>
  );
};

const Beat: React.FC<{ n: number; place: 'left' | 'right' | 'low'; tall?: number; dawn?: boolean; children: React.ReactNode }> = ({ n, place, tall = 1.45, dawn, children }) => (
  <div id={`beat-${n}`} data-beat={n} className="pointer-events-none" style={{ height: `${tall * 100}svh` }}>
    <div className={`beat beat-${place} ${dawn ? 'beat-dawn' : ''}`}>
      <div className="beat-copy">{children}</div>
    </div>
  </div>
);

const Question: React.FC<{
  title: string; intro?: string; replies: Reply[]; picked: number | null; onPick: (i: number) => void; stacked?: boolean;
}> = ({ title, intro, replies, picked, onPick, stacked }) => (
  <>
    <h2 className="title">{title}</h2>
    {intro && <p className="words">{intro}</p>}
    <div role="group" aria-label="What do you do?" className={`mt-5 grid gap-3 ${stacked ? '' : 'lg:grid-cols-3'}`}>
      {replies.map((reply, i) => (
        <button key={reply.text} type="button" aria-pressed={picked === i} onClick={() => onPick(i)} className="reply">
          {reply.text}
        </button>
      ))}
    </div>
  </>
);

const Outcome: React.FC<{ reply: Reply; silent: boolean; onBack: () => void; children?: React.ReactNode }> = ({ reply, silent, onBack, children }) => (
  <div aria-live="polite">
    <h2 className="title">{reply.title}</h2>
    <p className="words">{reply.outcome}</p>
    {reply.carries && <p className="words font-semibold">{reply.carries}</p>}
    {children}
    <button type="button" onClick={onBack} className="link mt-5 text-[17px]">{silent ? 'Go back and answer' : 'Try a different answer'}</button>
  </div>
);
