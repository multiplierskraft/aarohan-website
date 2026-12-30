import { GAMES, gameMessage } from './ascentData';
import { mean, Picks, resolve } from './storyData';

/** Carries the story's two answers to the booking form, e.g. /?grove=1,x#summit */
export const groveBooking = (picks: Picks) => `/?grove=${picks.map((p) => p ?? 'x').join(',')}#summit`;
export const gameBooking = (id: string) => `/?game=${id}#summit`;

/** Reads those links back into a message for the form. Anything unexpected is ignored. */
export function bookingMessage(search: string): string | null {
  const query = new URLSearchParams(search);
  const game = GAMES.find((g) => g.id === query.get('game'));
  if (game) return gameMessage(game.title);
  const found = /^([0-2x]),([0-2x])$/.exec(query.get('grove') ?? '');
  if (!found) return null;
  const picks = found.slice(1).map((c) => (c === 'x' ? null : Number(c))) as Picks;
  const { first, second, afterSecond } = resolve(picks);
  return `I played the grove story (${first.tendency.toLowerCase()}, then ${second.tendency.toLowerCase()}; council trust ${mean(afterSecond)}). I'd like to bring Tree of Life to my team.`;
}
