import React, { useEffect, useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { Actor } from '../cosmos/Actor';
import { GAMES, gameLink, TRAILER } from '../data/ascentData';
import { ISLAND, WORLDS, WORLDS_TALL } from '../data/images';
import { Look, useLook } from '../look';
import { prefersStill } from '../story/Story';
import { Mark } from './Header';

/** What the hero needs from a live scene. */
interface Scene {
  look(x: number, y: number): void;
  scroll(t: number): void;
  resize(): void;
  start(): void;
  stop(): void;
  destroy(): void;
  greet?(i: number, on: boolean): void;
  tags?: (HTMLElement | null)[];
}
const load = async (look: Look, canvas: HTMLCanvasElement): Promise<Scene> =>
  look === 'worlds' ? new (await import('../cosmos/worlds')).Worlds(canvas) : new (await import('../cosmos/island')).Island(canvas);

export const Hero: React.FC = () => {
  const look = useLook();
  return <Opening key={look} look={look} />;
};

const Opening: React.FC<{ look: Look }> = ({ look }) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const live = useRef<Scene | null>(null);
  const tags = useRef<(HTMLElement | null)[]>([]);
  const [ready, setReady] = useState(false);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || prefersStill()) return;
    let gone = false;
    const undo: (() => void)[] = [];
    const canvas = document.createElement('canvas');
    canvas.className = 'absolute inset-0 h-full w-full';
    // The picture and all the words are on screen while this loads.
    stage.append(canvas);
    load(look, canvas)
      .then((scene) => {
        if (gone) return scene.destroy();
        live.current = scene;
        if (scene.tags) scene.tags = tags.current;
        undo.push(() => { scene.destroy(); live.current = null; });
        const resizer = new ResizeObserver(() => scene.resize());
        resizer.observe(stage);
        const watcher = new IntersectionObserver(([e]) => (e.isIntersecting ? scene.start() : scene.stop()));
        watcher.observe(stage);
        const move = (e: PointerEvent) => {
          if (e.pointerType === 'mouse') scene.look((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
        };
        const scroll = () => scene.scroll(Math.max(0, Math.min(1, window.scrollY / window.innerHeight)));
        window.addEventListener('pointermove', move, { passive: true });
        window.addEventListener('scroll', scroll, { passive: true });
        undo.unshift(() => { resizer.disconnect(); watcher.disconnect(); window.removeEventListener('pointermove', move); window.removeEventListener('scroll', scroll); });
        scroll();
        setReady(true);
      })
      .catch((error) => {
        canvas.remove();
        console.warn('Showing a picture instead of the live scene.', error);
      });
    return () => { gone = true; undo.forEach((fn) => fn()); canvas.remove(); };
  }, [look]);

  return (
    <section id="hero" className={`hero ${look === 'worlds' ? 'hero-worlds' : ''}`}>
      <picture className="contents">
        {look === 'worlds' && <source media="(max-aspect-ratio: 4/5)" srcSet={WORLDS_TALL} />}
        <img src={look === 'worlds' ? WORLDS : ISLAND} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-cover" />
      </picture>
      <div ref={stageRef} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-1000 ${ready ? '' : 'opacity-0'}`} />
      <div className="hero-fade" />
      <div className="hero-copy">
        <Mark className="hero-mark" />
        <p lang="hi" className="deva hero-hindi">आरोहण</p>
        <h1 className="title hero-title">AAROHAN<span className="hero-ascent">The Ascent</span></h1>
        <p className="hero-line">Leadership isn’t taught. It’s experienced. Step into a world where every decision shapes the summit.</p>
        <div className="hero-buttons">
          <span className="hero-cta" onPointerEnter={() => setPeek(true)} onPointerLeave={() => setPeek(false)}>
            <Actor id="elf" active={peek} className="hero-elf" />
            <a href="#worlds" className="cap cap-gold cap-pulse">Explore the worlds</a>
          </span>
          {TRAILER
            ? <a href="#experience" className="cap cap-clear"><Play className="h-4 w-4" aria-hidden="true" /> Watch the trailer</a>
            : <a href="#experience" className="cap cap-clear">Try a decision</a>}
        </div>
      </div>
      {look === 'worlds' && (
        <nav aria-label="The four games" className={`hero-tags ${ready ? 'hero-tags-live' : ''}`}>
          {GAMES.map((game, i) => {
            const greet = (on: boolean) => () => live.current?.greet?.(i, on);
            return (
              <a key={game.id} ref={(el) => { tags.current[i] = el; }} href={gameLink(game.id)} onPointerEnter={greet(true)} onPointerLeave={greet(false)} onFocus={greet(true)} onBlur={greet(false)}>
                {game.title}
              </a>
            );
          })}
        </nav>
      )}
    </section>
  );
};
