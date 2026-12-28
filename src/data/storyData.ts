import { SIMULATOR_CHOICES } from './aarohanData';
import type { MemberId } from '../story/fungi';

export type Tendency = 'Collaborate' | 'Command' | 'Avoid';
/** Trust in each council member, 0 to 100. */
export type Trust = Record<MemberId, number>;

export interface Reply {
  text: string;
  tendency: Tendency;
  title: string;
  outcome: string;
  carries: string;
  voice: { member: MemberId; quote: string };
  trust: (before: Trust) => Trust;
}

const TENDENCY: Tendency[] = ['Command', 'Collaborate', 'Avoid'];

/** Tree of Life, level 1. Titles, outcomes and trust scores come from the game data. */
export const FIRST_REPLIES: Reply[] = SIMULATOR_CHOICES.map((choice, i) => ({
  text: ['“Not now. We already have a plan, let’s move.”', '“Tell me more.” Then ask Inkcap to let Morel finish.', '“I’ve got it. Send me your notes after the meeting.”'][i],
  tendency: TENDENCY[i],
  title: choice.title,
  outcome: [
    'Morel shuts down for the rest of the council. The clue about the root cause never reaches the Heartwood.',
    'Morel glows, and shares the exact root cause. Inkcap sees why listening saved time.',
    'The meeting moves on, but Morel feels sidelined and stops volunteering risks.',
  ][i],
  carries: choice.nextRoundEffect.replace('In Level 4, your team is', 'Later, your team is').replace('In Level 5, trusted', 'Later, trusted').replace('When pressure peaks in Level 5,', 'When pressure peaks,'),
  voice: { member: 'morel', quote: choice.nodeReactions.morel.quote.replaceAll('—', ', ') },
  trust: () => Object.fromEntries(Object.entries(choice.nodeReactions).map(([id, r]) => [id, r.trustPct])) as Trust,
}));

/** Scrolling past the question is an answer too. */
export const FIRST_SILENCE: Reply = {
  text: '',
  tendency: 'Avoid',
  title: 'You said nothing.',
  outcome: 'Inkcap carries on as if nothing had happened. Morel puts the warning away.',
  carries: 'Silence is a decision too. The council heard it clearly.',
  voice: { member: 'morel', quote: '“It can wait, I suppose.”' },
  trust: () => ({ elder: 50, morel: 26, inkcap: 58, puffball: 38, chanterelle: 40, bracket: 43 }),
};

const shift = (by: number, special: Partial<Trust>) => (before: Trust): Trust =>
  Object.fromEntries(
    Object.entries(before).map(([id, v]) => [id, Math.max(12, Math.min(98, v + (special[id as MemberId] ?? by)))])
  ) as Trust;

/** Based on level 5, Heartwood Accord. */
export const SECOND_REPLIES: Reply[] = [
  {
    text: 'Run all four yourself, so nothing slips.',
    tendency: 'Command',
    title: 'Everything waits for you.',
    outcome: 'Two tasks finish well. The other two stand in a queue behind you while the light goes.',
    carries: '',
    voice: { member: 'chanterelle', quote: '“I was free the whole time.”' },
    trust: shift(-9, { chanterelle: -18 }),
  },
  {
    text: 'Call one more meeting to agree the order.',
    tendency: 'Avoid',
    title: 'The meeting outlasts the light.',
    outcome: 'Everyone agrees on the order, just as the Long Dark arrives.',
    carries: '',
    voice: { member: 'inkcap', quote: '“We knew the order an hour ago.”' },
    trust: shift(-10, { inkcap: -20 }),
  },
  {
    text: 'Give each task an owner, and trust them with it.',
    tendency: 'Collaborate',
    title: 'Four tasks, four owners.',
    outcome: 'You’re free to watch the whole grove while each task moves on its own.',
    carries: '',
    voice: { member: 'bracket', quote: '“Got it. I’ll shout if it slips.”' },
    trust: shift(9, { bracket: 13 }),
  },
];

export const SECOND_SILENCE: Reply = {
  text: '',
  tendency: 'Avoid',
  title: 'Nobody gave the word.',
  outcome: 'Four tasks, and everyone waiting for a signal that didn’t come.',
  carries: '',
  voice: { member: 'morel', quote: '“Were we supposed to start?”' },
  trust: shift(-11, { morel: -16 }),
};

export const START: Trust = { elder: 62, morel: 62, inkcap: 62, puffball: 62, chanterelle: 62, bracket: 62 };

export const mean = (trust: Trust) =>
  Math.round(Object.values(trust).reduce((a, b) => a + b, 0) / Object.values(trust).length);

export type Picks = [number | null, number | null];

export function resolve(picks: Picks) {
  const first = picks[0] === null ? FIRST_SILENCE : FIRST_REPLIES[picks[0]];
  const second = picks[1] === null ? SECOND_SILENCE : SECOND_REPLIES[picks[1]];
  const afterFirst = first.trust(START);
  const afterSecond = second.trust(afterFirst);
  return { first, second, afterFirst, afterSecond };
}

export const NAMES: Record<MemberId, string> = {
  elder: 'You, the Elder', morel: 'Morel', inkcap: 'Inkcap', puffball: 'Puffball', chanterelle: 'Chanterelle', bracket: 'Bracket',
};
