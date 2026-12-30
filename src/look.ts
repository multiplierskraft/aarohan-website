import { useSyncExternalStore } from 'react';

/**
 * Two designs of the opening screen and the "Why gamification?" globes, to compare with the client.
 * Once one is chosen: keep its files, delete the other's, and remove this file and LookSwitch.
 *
 *   first   src/cosmos/island.ts, scene_island.webp, FirstReasons in Why.tsx
 *   worlds  src/cosmos/worlds.ts, scenery.ts, globes.ts, scene_worlds.webp, scene_sky.webp, globe_*.webp
 */
export type Look = 'worlds' | 'first';

/** Set to false to hide the switch and show only the default design. */
export const COMPARE = true;
const DEFAULT: Look = 'worlds';

const read = (): Look => {
  const asked = COMPARE && typeof window !== 'undefined' ? new URLSearchParams(window.location.search).get('design') : null;
  return asked === 'first' || asked === 'worlds' ? asked : DEFAULT;
};
let now = read();
const listeners = new Set<() => void>();

/** The choice lives in the address, so a link opens the design it was copied from. */
export function setLook(look: Look) {
  now = look;
  const url = new URL(window.location.href);
  url.searchParams.set('design', look);
  window.history.replaceState(window.history.state, '', url);
  listeners.forEach((tell) => tell());
}

export const useLook = () => useSyncExternalStore((tell) => { listeners.add(tell); return () => listeners.delete(tell); }, () => now);
