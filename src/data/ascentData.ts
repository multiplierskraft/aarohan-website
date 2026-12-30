import type { CreatureId } from '../cosmos/creatures';
import type { GlobeId } from '../cosmos/globes';
import { SIMULATION_WORLDS } from './aarohanData';

/** Copy from the client's storyboard, "The Ascent of Leadership". */

/** Set this to a video file or stream and the trailer, with its button in the hero, appears. */
export const TRAILER = '';

export type GameId = 'orbital-horizon' | 'summit-window' | 'aurevia-launch' | 'tree-of-life';

export interface Choice { text: string; outcome: string }
export interface Game {
  id: GameId;
  title: string;
  guide: string;
  creature: CreatureId;
  liner: string;
  description: string;
  audience: string;
  builds: string;
  format: string;
  ready: boolean;
  /** One small decision, to give a taste of the game. */
  taste: { scene: string; choices: Choice[]; skill: string };
  colour: string;
}

const facts = (id: GameId) => {
  const world = SIMULATION_WORLDS.find((w) => w.id === id)!;
  return { id, title: world.title, format: world.duration.replace('~20m', 'about 20 minutes').replace(' · ', ', '), ready: world.status === 'Live Pilot Ready' };
};

export const GAMES: Game[] = [
  {
    ...facts('orbital-horizon'),
    guide: 'The Monkey Astronaut', creature: 'monkey', colour: '#00f0ff',
    liner: 'When the signal is delayed and the crew is scattered, who keeps the mission on course?',
    description: 'Coordinate distributed orbital crews with delayed telemetry and cascading faults.',
    audience: 'VP and CXO teams', builds: 'systems thinking, crisis delegation and calm under load',
    taste: {
      scene: 'Crew two reports a fault. Their message took eleven minutes to reach you.',
      choices: [
        { text: 'Send step-by-step orders from the bridge.', outcome: 'Your orders land eleven minutes late, for a problem that has already changed.' },
        { text: 'Give crew two the goal, and let them choose how.', outcome: 'They contain the fault before your reply arrives. You’re free to watch for the next one.' },
      ],
      skill: 'crisis delegation',
    },
  },
  {
    ...facts('summit-window'),
    guide: 'The Wobbly Monk', creature: 'monk', colour: '#ffb347',
    liner: 'The weather is closing in. The team is exhausted. Do you push for the summit, or call the retreat?',
    description: 'Lead an alpine ridge push as weather windows close and fatigue rises.',
    audience: 'senior leadership and HiPo cohorts', builds: 'decision velocity, ambiguity tolerance and turn-back discipline',
    taste: {
      scene: 'Two hours to the top. Perhaps ninety minutes until the storm.',
      choices: [
        { text: 'Push on. The summit is right there.', outcome: 'You reach the ridge as the cloud closes. Now a tired team has to come down blind.' },
        { text: 'Turn back, and tell them exactly why.', outcome: 'Nobody cheers. But everyone can climb tomorrow, and they know you’ll be straight with them.' },
      ],
      skill: 'turn-back discipline',
    },
  },
  {
    ...facts('aurevia-launch'),
    guide: 'The Gossiping Coffee Machine', creature: 'coffee', colour: '#ff6b6b',
    liner: 'Everyone’s talking. But who’s really listening? And what’s the real cost of that rumour?',
    description: 'Steer a high-stakes launch where engineering risk, commercial deadlines and regulatory sign-offs collide.',
    audience: 'cross-functional directors and product leads', builds: 'strategic alignment, escalation and trade-off clarity',
    taste: {
      scene: 'Psst. Engineering found a crack, and nobody has told you. Launch is at nine.',
      choices: [
        { text: 'Ignore the rumour and protect the date.', outcome: 'The rumour was half right. The regulator hears the other half before you do.' },
        { text: 'Ask engineering, with everyone in the room.', outcome: 'It’s a hairline crack in a spare part. Ten awkward minutes save the date and end the gossip.' },
      ],
      skill: 'escalation',
    },
  },
  {
    ...facts('tree-of-life'),
    guide: 'The Old Sage', creature: 'sage', colour: '#b388ff',
    liner: 'Under the old tree, a council meets. Everything is connected. What you say to one, all of them feel.',
    description: 'Guide five distinct council voices through rising scarcity and time pressure to heal the Heartwood.',
    audience: 'first-time and mid-level managers', builds: 'psychological safety, communication, conflict resolution and problem-solving',
    taste: {
      scene: 'Quiet Morel starts to warn you about the roots. Inkcap talks right over the top.',
      choices: [
        { text: '“Not now. We already have a plan.”', outcome: 'Morel goes silent, and the others take note. The clue never reaches the Heartwood.' },
        { text: '“Morel, tell me more.”', outcome: 'Morel shares the exact root cause. Inkcap sees why listening saved time.' },
      ],
      skill: 'psychological safety',
    },
  },
];

export const gameLink = (id: GameId) => `/games/${id}/`;
export const gameMessage = (title: string) => `Interested in ${title} for our leadership cohort.`;

export const REASONS: { title: string; text: string; globe: GlobeId }[] = [
  { title: 'Experiential learning', text: 'Practice before it counts.', globe: 'globe_orbit' },
  { title: 'Safe failure', text: 'Mistakes are data, not disasters.', globe: 'globe_summit' },
  { title: 'Behavioural insight', text: 'Observe actual decisions, not just opinions.', globe: 'globe_grove' },
  { title: 'Immediate feedback', text: 'Learn in the moment, not at the end of a quarter.', globe: 'globe_launch' },
];

/** `at` is where the peak stands in the panorama, in percent. `group` is the option in the booking form. */
export const AUDIENCES: { title: string; text: string; creature: CreatureId; keeper: string; at: [number, number]; group: string }[] = [
  { title: 'First-time managers', text: 'Build early confidence in delegation and psychological safety.', creature: 'unicorn', keeper: 'a unicorn', at: [11, 58], group: 'First-time managers' },
  { title: 'Mid-level managers', text: 'Navigate silos, conflict, and cross-functional dilemmas.', creature: 'elf', keeper: 'an elf', at: [30, 49], group: 'Mid-level leaders' },
  { title: 'Senior leaders', text: 'Test decision velocity and ambiguity tolerance under pressure.', creature: 'dragon', keeper: 'a dragon', at: [50.5, 34], group: 'Senior leadership team' },
  { title: 'HiPo cohorts', text: 'Observe readiness for bigger roles through behaviour, not nominations.', creature: 'phoenix', keeper: 'a phoenix', at: [70.5, 44], group: 'High-potential pipeline' },
  { title: 'All departments', text: 'Mindset development and self-awareness for every function.', creature: 'ufo', keeper: 'a small alien', at: [89, 55], group: 'Mixed cohort' },
];

/** `measured` names the axis in COHORT_BENCHMARK_AXES that the definition describes, where there is one. */
export const SKILLS: { title: string; text: string; creature: CreatureId; at: [number, number]; measured?: string }[] = [
  { title: 'Psychological safety', text: 'The shared belief that it’s safe to speak up, take risks, and be vulnerable.', creature: 'sage', at: [50, 11] },
  { title: 'Communication', text: 'Active listening, clear framing, and read-back verification.', creature: 'fairy', at: [27, 17], measured: 'Active Listening' },
  { title: 'Conflict resolution', text: 'Navigating disagreement without damaging trust.', creature: 'dragon', at: [73, 17] },
  { title: 'Problem solving', text: 'Structured thinking under uncertainty.', creature: 'ufo', at: [10, 37] },
  { title: 'Under pressure', text: 'Crisis composure and decision velocity when time is scarce.', creature: 'phoenix', at: [90, 37], measured: 'Crisis Composure' },
  { title: 'Collaboration', text: 'Delegation clarity and shared ownership.', creature: 'unicorn', at: [36, 43], measured: 'Delegation Clarity' },
  { title: 'Empathy', text: 'Reading the room and responding to unspoken cues.', creature: 'ghoul', at: [64, 43], measured: 'Empathy' },
  { title: 'Strategic alignment', text: 'Trade-off clarity and escalation discipline.', creature: 'elf', at: [16, 63] },
];

/** Example data for the dashboard. Teams only: individual scores stay on each person's device. */
export const LEADERBOARD = [
  { team: 'Team Banyan', score: 88 }, { team: 'Team Lotus', score: 83 }, { team: 'Team Peepal', score: 79 }, { team: 'Team Neem', score: 71 }, { team: 'Team Ashoka', score: 66 },
];
export const MILESTONES = [{ name: 'Foothill', at: 50 }, { name: 'Ridge', at: 70 }, { name: 'Summit', at: 85 }];
export const INSIGHTS = [
  { title: 'Response timing', value: '9 seconds', text: 'Paused before answering under pressure. It was 3 on the first run.' },
  { title: 'Read-back verification', value: '3 of 4', text: 'Handovers confirmed before moving on.' },
  { title: 'Conflict framing', value: 'Needs first', text: 'Asked what each side needed before splitting anything.' },
  { title: 'Escalation habits', value: '1 held back', text: 'Raised two risks early, and sat on one too long.' },
];
/** What each radar axis looks for, in the order of RADAR_DIMENSIONS. */
export const RADAR_NOTES = [
  'Who spoke up, and what happened when they did.', 'Whether the message arrived the way it was sent.', 'Whether both sides’ needs came out before a decision.',
  'Small tests before big bets.', 'How decisions changed as the clock ran down.', 'Who else owned the work.',
];
