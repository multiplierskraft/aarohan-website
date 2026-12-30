import React, { useEffect, useRef, useState } from 'react';
import { CREATURE } from '../data/images';
import { prefersStill } from '../story/Story';
import type { CreatureId } from './creatures';
import type { GlobeId } from './globes';
import type { ActorHandle } from './stage';

/**
 * A living creature. It starts as a picture, and the picture stays if the visitor prefers
 * less motion or the browser has no WebGL. `active` makes it show off.
 */
export const Actor: React.FC<{ id: CreatureId | GlobeId; active?: boolean; className?: string; label?: string; look?: number }> = ({ id, active = false, className = '', label, look }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handle = useRef<ActorHandle | null>(null);
  const wanted = useRef(active);
  const [alive, setAlive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersStill()) return;
    let gone = false;
    // Load the 3D code only once a creature is about to be seen.
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      near.disconnect();
      import('./stage')
        .then(({ mountActor }) => {
          if (gone) return;
          handle.current = mountActor(canvas, id, () => setAlive(true), look);
          handle.current.act(wanted.current);
        })
        .catch((error) => console.warn('Showing a picture instead of the live creature.', error));
    }, { rootMargin: '500px' });
    near.observe(canvas);
    return () => {
      gone = true;
      near.disconnect();
      handle.current?.remove();
      handle.current = null;
      setAlive(false);
    };
  }, [id, look]);

  useEffect(() => {
    wanted.current = active;
    handle.current?.act(active);
  }, [active]);

  return (
    <span className={`actor ${className}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <img src={CREATURE(id)} alt="" loading="lazy" className={alive ? 'opacity-0' : ''} />
      <canvas ref={canvasRef} />
    </span>
  );
};
