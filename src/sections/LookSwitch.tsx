import React from 'react';
import { COMPARE, Look, setLook, useLook } from '../look';

const OPTIONS: { look: Look; label: string }[] = [{ look: 'first', label: 'Design A' }, { look: 'worlds', label: 'Design B' }];

/** For choosing a design with the client. See look.ts for how to remove it. */
export const LookSwitch: React.FC = () => {
  const look = useLook();
  if (!COMPARE) return null;
  return (
    <div role="group" aria-label="Compare designs" className="look-switch">
      {OPTIONS.map((o) => (
        <button key={o.look} type="button" aria-pressed={look === o.look} onClick={() => setLook(o.look)}>{o.label}</button>
      ))}
    </div>
  );
};
