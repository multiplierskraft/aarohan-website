export interface CastCharacter {
  id: 'elder' | 'morel' | 'inkcap' | 'puffball' | 'chanterelle' | 'bracket';
  name: string;
  role: string;
  baselineQuote: string;
}

export interface NodeReaction {
  trustPct: number;
  stateLabel: 'Aligned' | 'Heard' | 'Guarded' | 'Sidelined' | 'Observing';
  quote: string;
}

export interface SimulatorChoice {
  id: number;
  keyLabel: 'A' | 'B' | 'C';
  text: string;
  deltas: [number, number, number];
  rippleRgb: string;
  directDelta: number;
  outerDelta: number;
  title: string;
  outcome: string;
  nextRoundEffect: string;
  hitIndex?: number;
  nodeReactions: Record<CastCharacter['id'], NodeReaction>;
}

export interface SimulationLevel {
  number: number;
  realm: string;
  competency: string;
  title: string;
  description: string;
  workplaceContext: string;
  characterId: CastCharacter['id'];
}

export interface MirrorStatement {
  id: string;
  said: string;
  seen: string;
}

export interface RadarDataset {
  id: number;
  label: string;
  values: number[];
}

export interface ExecutiveCard {
  number: string;
  title: string;
  description: string;
  iconKey: 'leaders' | 'time' | 'styles' | 'suite';
}

export interface EnterpriseOutcome {
  metric: string;
  unit: string;
  title: string;
  context: string;
}

export interface CohortBenchmark {
  id: string;
  industry: string;
  sampleLabel: string;
  summary: string;
  baseline: number[];
  postAarohan: number[];
}

export interface DebriefStep {
  stepNumber: string;
  title: string;
  summary: string;
  artifact: string;
}

export interface SimulationWorld {
  id: string;
  title: string;
  subtitle: string;
  status: 'Live Pilot Ready' | 'In Final Refinement';
  audience: string;
  duration: string;
  competencies: string;
  description: string;
  imagePath: string;
}

export interface SecuritySpec {
  id: string;
  category: string;
  title: string;
  detail: string;
}

export interface UseCaseItem {
  roman: string;
  id: string;
  title: string;
  description: string;
  outcome: string;
  accentFrom: string;
  accentTo: string;
  imagePath: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const NAV_LINKS = [
  { label: 'Simulator', href: '#sim' },
  { label: 'Outcomes', href: '#outcomes' },
  { label: 'Debrief', href: '#mirror' },
  { label: 'Worlds', href: '#worlds' },
  { label: 'Rollout', href: '#rollout' },
];

export const CHAPTER_SECTIONS = [
  { id: 'hero', label: 'The Ascent' },
  { id: 'gap', label: 'The Gap' },
  { id: 'outcomes', label: 'Outcomes' },
  { id: 'manifesto', label: 'The Belief' },
  { id: 'sim', label: 'Decide' },
  { id: 'ascent', label: 'Five Levels' },
  { id: 'debrief-flow', label: 'Debrief Loop' },
  { id: 'mirror', label: 'The Mirror' },
  { id: 'worlds', label: 'Worlds' },
  { id: 'cxo', label: 'For CXOs' },
  { id: 'compare', label: 'The Difference' },
  { id: 'uses', label: 'Where It Fits' },
  { id: 'rollout', label: 'Enterprise Rollout' },
  { id: 'faq', label: 'Questions' },
  { id: 'summit', label: 'The Summit' },
];

export const CAST_MEMBERS: CastCharacter[] = [
  {
    id: 'elder',
    name: 'The Elder',
    role: 'Facilitating Leader (You)',
    baselineQuote: 'Holding the council steady as deadline pressure mounts.',
  },
  {
    id: 'morel',
    name: 'Morel',
    role: 'Quiet Systems Specialist',
    baselineQuote: 'Holding an early warning about root instability that no one else has spotted.',
  },
  {
    id: 'inkcap',
    name: 'Inkcap',
    role: 'Vocal Delivery Lead',
    baselineQuote: 'Focused on shipping on time and cutting through perceived delays.',
  },
  {
    id: 'puffball',
    name: 'Puffball',
    role: 'Cross-Team Coordinator',
    baselineQuote: 'Watching how safe it is to raise blockers before committing resources.',
  },
  {
    id: 'chanterelle',
    name: 'Chanterelle',
    role: 'Stakeholder Liaison',
    baselineQuote: 'Gauging whether dissent will be heard or brushed aside.',
  },
  {
    id: 'bracket',
    name: 'Bracket',
    role: 'Operations Anchor',
    baselineQuote: 'Tracking who owns the risk if the plan moves ahead unchanged.',
  },
];

export const SIMULATOR_CHOICES: SimulatorChoice[] = [
  {
    id: 0,
    keyLabel: 'A',
    text: 'Side with speed: “Not now—we already have a plan, let’s move.”',
    deltas: [-8, -22, -18],
    rippleRgb: '232,121,91',
    directDelta: -0.34,
    outerDelta: -0.14,
    title: 'Silence spreads.',
    outcome:
      'The specialist shuts down for the rest of the council. Their clue about the root cause never reaches the Heartwood.',
    nextRoundEffect:
      'In Level 4, your team is forced to guess blindly without that evidence.',
    nodeReactions: {
      elder: {
        trustPct: 48,
        stateLabel: 'Guarded',
        quote: 'You protected the clock, yet lost visibility into the real risk.',
      },
      morel: {
        trustPct: 24,
        stateLabel: 'Sidelined',
        quote: '“Understood. I will keep the anomaly notes to myself.”',
      },
      inkcap: {
        trustPct: 62,
        stateLabel: 'Guarded',
        quote: '“Good, we keep pace—even if the foundation feels shaky.”',
      },
      puffball: {
        trustPct: 36,
        stateLabel: 'Guarded',
        quote: '“If Morel cannot speak here, I will wait before flagging my blocker.”',
      },
      chanterelle: {
        trustPct: 39,
        stateLabel: 'Guarded',
        quote: '“Speed won the room, not alignment.”',
      },
      bracket: {
        trustPct: 42,
        stateLabel: 'Observing',
        quote: '“We are moving fast without checking the load-bearing roots.”',
      },
    },
  },
  {
    id: 1,
    keyLabel: 'B',
    text: 'Ask “Tell me more” and ask the interrupter to let them finish.',
    deltas: [18, 24, 16],
    rippleRgb: '242,181,68',
    directDelta: 0.32,
    outerDelta: 0.2,
    title: 'Trust unlocks the clue.',
    outcome:
      'The specialist glows and shares the exact root cause. The loud teammate sees why listening saved time.',
    nextRoundEffect:
      'In Level 5, trusted teammates hold back the Long Dark on their own.',
    nodeReactions: {
      elder: {
        trustPct: 86,
        stateLabel: 'Aligned',
        quote: 'You set a clear norm: urgency never overrides critical truth.',
      },
      morel: {
        trustPct: 92,
        stateLabel: 'Heard',
        quote: '“Thank you—the east root valve is leaking before the storm hits.”',
      },
      inkcap: {
        trustPct: 78,
        stateLabel: 'Aligned',
        quote: '“Fair call. Fixing that now saves us two days of rework.”',
      },
      puffball: {
        trustPct: 84,
        stateLabel: 'Aligned',
        quote: '“Good to know every voice holds weight in this council.”',
      },
      chanterelle: {
        trustPct: 81,
        stateLabel: 'Heard',
        quote: '“I can align the outer teams around that root fix immediately.”',
      },
      bracket: {
        trustPct: 85,
        stateLabel: 'Aligned',
        quote: '“Clear risk, shared ownership. Ready for Level 2.”',
      },
    },
  },
  {
    id: 2,
    keyLabel: 'C',
    text: 'Step in yourself: “I’ve got it—send me your notes after the meeting.”',
    deltas: [4, -14, -10],
    rippleRgb: '232,121,91',
    directDelta: -0.16,
    outerDelta: -0.18,
    title: 'You became the bottleneck.',
    outcome:
      'The meeting moves on, but the specialist feels sidelined and stops volunteering risks in future levels.',
    nextRoundEffect:
      'When pressure peaks in Level 5, nobody speaks up early.',
    hitIndex: 1,
    nodeReactions: {
      elder: {
        trustPct: 54,
        stateLabel: 'Observing',
        quote: 'You absorbed the tension personally instead of building council safety.',
      },
      morel: {
        trustPct: 28,
        stateLabel: 'Sidelined',
        quote: '“Sending a note is not the same as solving it together in the room.”',
      },
      inkcap: {
        trustPct: 52,
        stateLabel: 'Observing',
        quote: '“Everything routes through you now—hope you read it before launch.”',
      },
      puffball: {
        trustPct: 44,
        stateLabel: 'Guarded',
        quote: '“Offline escalation slows decisions when the clock speeds up.”',
      },
      chanterelle: {
        trustPct: 46,
        stateLabel: 'Guarded',
        quote: '“The room stays polite, yet quiet risks go underground.”',
      },
      bracket: {
        trustPct: 48,
        stateLabel: 'Observing',
        quote: '“Now one person holds the risk the whole council needed to hear.”',
      },
    },
  },
];

export const ENTERPRISE_OUTCOMES: EnterpriseOutcome[] = [
  {
    metric: '2,500+',
    unit: 'Leaders Completed',
    title: 'Battle-tested across real cohorts',
    context:
      'Tree of Life single-player has been completed by over 2,500 practicing and emerging leaders with strong engagement and debrief completion.',
  },
  {
    metric: '+28',
    unit: 'Point Replay Uplift',
    title: 'Observable habit shift under pressure',
    context:
      'Leaders routinely surface blind spots in Run 1 and measurably lift Psychological Safety and Conflict scores on structured replay.',
  },
  {
    metric: '100',
    unit: 'Min Total Commitment',
    title: 'Zero multi-day offsite disruption',
    context:
      'Five compact ~20-minute levels fit between client calls and sprint reviews—preserving operational velocity while building habits.',
  },
  {
    metric: '3',
    unit: 'Behavioral Tendencies',
    title: 'Collaborate, Command, or Avoid',
    context:
      'Every Run Report pairs 0–100 competency scores with concrete tendency telemetry so executive coaches debrief behaviour, not intent.',
  },
];

export const COHORT_BENCHMARK_AXES = [
  'Empathy',
  'Active Listening',
  'Strategic Decisiveness',
  'Risk Calibration',
  'Crisis Composure',
  'Delegation Clarity',
] as const;

export const COHORT_BENCHMARKS: CohortBenchmark[] = [
  {
    id: 'all',
    industry: 'All Industries',
    sampleLabel: 'n = 2,500 leaders',
    summary:
      'Across all completed cohorts, leaders achieved their largest readiness gains in Crisis Composure (+32 pts) and Empathy (+30 pts) after structured debrief and replay.',
    baseline: [0.56, 0.58, 0.59, 0.55, 0.52, 0.57],
    postAarohan: [0.86, 0.85, 0.88, 0.82, 0.84, 0.86],
  },
  {
    id: 'tech',
    industry: 'Technology & SaaS',
    sampleLabel: 'n = 840 engineering & product leads',
    summary:
      'Newly promoted engineering managers moved away from unilateral hero-fixing—lifting Empathy by +33 pts and Delegation Clarity by +31 pts.',
    baseline: [0.52, 0.55, 0.63, 0.61, 0.54, 0.53],
    postAarohan: [0.85, 0.84, 0.89, 0.86, 0.85, 0.84],
  },
  {
    id: 'bfsi',
    industry: 'Financial Services',
    sampleLabel: 'n = 690 regional & risk leaders',
    summary:
      'Risk-conscious leaders balanced governance rigour with faster escalation—improving Strategic Decisiveness by +31 pts and Crisis Composure by +30 pts.',
    baseline: [0.55, 0.57, 0.56, 0.62, 0.53, 0.58],
    postAarohan: [0.83, 0.84, 0.87, 0.88, 0.83, 0.85],
  },
  {
    id: 'mfg',
    industry: 'Manufacturing & Ops',
    sampleLabel: 'n = 540 plant & supply-chain leads',
    summary:
      'Shift and plant leaders replaced top-down directives with early risk inquiry—driving +34 pts in Empathy and +29 pts in Crisis Composure.',
    baseline: [0.51, 0.53, 0.6, 0.54, 0.55, 0.56],
    postAarohan: [0.85, 0.83, 0.87, 0.81, 0.84, 0.85],
  },
  {
    id: 'health',
    industry: 'Healthcare & Pharma',
    sampleLabel: 'n = 430 clinical & R&D directors',
    summary:
      'Cross-disciplinary heads improved cross-silo alignment under time scarcity—gaining +31 pts in Strategic Decisiveness and +33 pts in Crisis Composure.',
    baseline: [0.62, 0.61, 0.55, 0.57, 0.5, 0.59],
    postAarohan: [0.89, 0.88, 0.86, 0.84, 0.83, 0.87],
  },
];

export const SIMULATION_LEVELS: SimulationLevel[] = [
  {
    number: 1,
    realm: 'Level 1 · Safe Soil',
    competency: 'Psychological Safety',
    title: 'Hear every voice in the council',
    description:
      'Guide all five mushrooms in a six-minute council. Ask curious questions and keep louder voices from shutting down quiet observers.',
    workplaceContext:
      'Meetings where the best idea comes from the person who speaks least.',
    characterId: 'elder',
  },
  {
    number: 2,
    realm: 'Level 2 · Signal Roots',
    competency: 'Communication',
    title: 'Pass the warning intact',
    description:
      'Carry an urgent message down a chain of four mushrooms using plain language, then confirm or correct what each teammate heard back.',
    workplaceContext:
      'Handovers, incident updates, and instructions passed across teams.',
    characterId: 'morel',
  },
  {
    number: 3,
    realm: 'Level 3 · Knot & Rot',
    competency: 'Conflict Resolution',
    title: 'Resolve the pool dispute',
    description:
      'Settle a conflict between east and west roots while rot spreads—by uncovering what each side needs instead of forcing a blind split.',
    workplaceContext:
      'Two teams competing for the same budget, headcount, or deadline.',
    characterId: 'chanterelle',
  },
  {
    number: 4,
    realm: 'Level 4 · Spore Logic',
    competency: 'Problem Solving',
    title: 'Test before you bet',
    description:
      'Gather field readings from guarded teammates, name competing causes, and run small, cheap tests instead of guessing big.',
    workplaceContext:
      'Diagnosing a metric drop, outage, or failing process with evidence.',
    characterId: 'inkcap',
  },
  {
    number: 5,
    realm: 'Level 5 · Heartwood Accord',
    competency: 'Leading Under Pressure',
    title: 'Coordinate before the Long Dark',
    description:
      'Finish four urgent tasks against a ticking clock—where earlier trust decides whether the team steadies the grove or falters.',
    workplaceContext:
      'An individual Run Report with 0–100 skill scores and decision style breakdown.',
    characterId: 'puffball',
  },
];

export const DEBRIEF_FLOW_STEPS: DebriefStep[] = [
  {
    stepNumber: '01',
    title: 'Self-Paced 3D Play',
    summary:
      'Leaders navigate five ~20-minute levels inside a browser-native 3D simulation where earlier trust choices carry forward.',
    artifact: 'Live consequence engine',
  },
  {
    stepNumber: '02',
    title: 'Behavioral Telemetry',
    summary:
      'Instead of quiz answers, AAROHAN logs response timing, read-back verification, conflict framing, and escalation habits.',
    artifact: '6 core competencies tracked',
  },
  {
    stepNumber: '03',
    title: 'On-Device Run Report',
    summary:
      'Each participant receives an immediate 0–100 profile across Psychological Safety, Communication, Conflict, Problem Solving, Pressure & Collaboration.',
    artifact: 'Private personal report',
  },
  {
    stepNumber: '04',
    title: 'Coach-Led Debrief',
    summary:
      'Facilitators and L&D partners anchor cohort discussions around real simulated moments, translating insights into Monday-morning commitments.',
    artifact: 'Cohort synthesis & action plan',
  },
];

export const MIRROR_STATEMENTS: MirrorStatement[] = [
  {
    id: 'voice',
    said: '"I make space for everyone."',
    seen: 'Shut down quiet voices twice under time pressure',
  },
  {
    id: 'handover',
    said: '"My handovers are always clear."',
    seen: 'Skipped read-backs; warning distorted down the chain',
  },
  {
    id: 'conflict',
    said: '"I resolve conflicts fairly."',
    seen: 'Split the resource blindly instead of asking needs',
  },
];

export const RADAR_DIMENSIONS = [
  'Psychological Safety',
  'Communication',
  'Conflict Resolution',
  'Problem Solving',
  'Under Pressure',
  'Collaboration',
];

export const RADAR_BASELINE = [0.68, 0.64, 0.62, 0.66, 0.6, 0.65];

export const RADAR_DATASETS: RadarDataset[] = [
  { id: 0, label: 'First Run', values: [0.62, 0.58, 0.52, 0.64, 0.55, 0.6] },
  { id: 1, label: 'After Replay', values: [0.9, 0.84, 0.8, 0.88, 0.82, 0.86] },
];

export const SIMULATION_WORLDS: SimulationWorld[] = [
  {
    id: 'tree-of-life',
    title: 'Tree of Life',
    subtitle: 'The Trust Grove · Single-Player Flagship',
    status: 'Live Pilot Ready',
    audience: 'First-time & mid-level managers',
    duration: '5 levels · ~20m each',
    competencies: 'Psychological Safety · Communication · Conflict · Problem Solving',
    description:
      'Validated with 2,500 leaders. Guide five distinct council voices through rising scarcity and time pressure to heal the Heartwood.',
    imagePath: '/src/assets/images/world_tree_of_life_1797412164086.jpg',
  },
  {
    id: 'aurevia-launch',
    title: 'The Aurevia Launch',
    subtitle: 'Cross-Functional Mission Control',
    status: 'In Final Refinement',
    audience: 'Cross-functional directors & product leads',
    duration: 'Multi-stakeholder sprint',
    competencies: 'Strategic Alignment · Escalation · Trade-off Clarity',
    description:
      'Steer a high-stakes launch window where engineering risk, commercial deadlines, and regulatory sign-offs collide in real time.',
    imagePath: '/src/assets/images/world_aurevia_launch_1797412164532.jpg',
  },
  {
    id: 'summit-window',
    title: 'The Summit Window',
    subtitle: 'High-Altitude Expedition Command',
    status: 'In Final Refinement',
    audience: 'Senior leadership & HiPo cohorts',
    duration: 'Adaptive crisis simulation',
    competencies: 'Decision Velocity · Ambiguity Tolerance · Turn-Back Discipline',
    description:
      'Lead an alpine ridge push as weather windows close and team fatigue rises—testing conviction versus reckless optimism.',
    imagePath: '/src/assets/images/world_summit_window_1797412164525.jpg',
  },
  {
    id: 'orbital-horizon',
    title: 'Orbital Horizon',
    subtitle: 'Distributed Systems Crisis Bridge',
    status: 'In Final Refinement',
    audience: 'VP & CXO leadership teams',
    duration: 'Executive simulation',
    competencies: 'Systems Thinking · Crisis Delegation · Calm Under Load',
    description:
      'Coordinate distributed orbital crews with delayed telemetry and cascading faults when top-down micromanagement fails.',
    imagePath: '/src/assets/images/world_orbital_horizon_1797412164270.jpg',
  },
];

export const EXECUTIVE_CARDS: ExecutiveCard[] = [
  {
    number: '01',
    title: 'Validated with 2,500+ professionals',
    description:
      'Tree of Life has been deployed and completed by 2,500+ real participants with strong self-assessment and experience feedback.',
    iconKey: 'leaders',
  },
  {
    number: '02',
    title: 'Minimal time away from work',
    description:
      'Self-paced ~20-minute levels fit around real calendars—no pulling talent out for multi-day offsites.',
    iconKey: 'time',
  },
  {
    number: '03',
    title: 'Collaborate, Command, or Avoid',
    description:
      'Every individual Run Report maps 0–100 skill scores, persona insights, and decision tendencies to anchor coach-led or L&D debriefs.',
    iconKey: 'styles',
  },
  {
    number: '04',
    title: 'A complete simulation arcade',
    description:
      'Pair guided Tree of Life sessions with three self-paced worlds: Orbital Horizon, The Summit Window, and The Aurevia Launch.',
    iconKey: 'suite',
  },
];

export const COMPARE_ITEMS = {
  workshop: [
    'Leaders listen and discuss',
    'Pressure is described, never felt',
    'You observe opinions and intent',
    'Feedback is generic, at the end',
    'Energy fades after lunch',
  ],
  aarohan: [
    { lead: 'Leaders ', strong: 'decide', tail: ', live, with consequences' },
    { lead: 'Pressure ', strong: 'rises', tail: ' through time, scarcity and rivalry' },
    { lead: 'You observe ', strong: 'actual behaviour', tail: '' },
    { lead: 'Feedback is ', strong: 'immediate', tail: ', then a structured debrief' },
    { lead: 'Energy ', strong: 'builds', tail: ' toward the summit' },
  ],
};

export const USE_CASES: UseCaseItem[] = [
  {
    roman: 'i',
    id: 'first-time',
    title: 'First-time managers',
    description:
      'The shift from doing the work to leading people, practised where mistakes are safe and lessons stick.',
    outcome: 'Builds early confidence in delegation and psychological safety.',
    accentFrom: '#1C2D5A',
    accentTo: '#0B1428',
    imagePath: '/src/assets/images/usecase_first_time_managers_1797412550572.jpg',
  },
  {
    roman: 'ii',
    id: 'senior-offsites',
    title: 'Senior leadership offsites',
    description:
      'Cross-functional heads face shared dilemmas. Silos become visible within minutes, and so does the way through them.',
    outcome: 'Replaces polite agreement with candid alignment under pressure.',
    accentFrom: '#23304A',
    accentTo: '#081020',
    imagePath: '/src/assets/images/usecase_senior_offsites_1797412549772.jpg',
  },
  {
    roman: 'iii',
    id: 'hipo',
    title: 'High-potential pipelines',
    description:
      'Observe readiness for bigger roles through behaviour under pressure, not nominations alone.',
    outcome: 'Surfaces real decision instincts before a promotion lands.',
    accentFrom: '#1B3338',
    accentTo: '#07111B',
    imagePath: '/src/assets/images/usecase_hipo_pipeline_1797412552188.jpg',
  },
  {
    roman: 'iv',
    id: 'change',
    title: 'Change & transformation',
    description:
      'Rehearse ambiguity, resistance and fast decisions before the real change lands.',
    outcome: 'Equips leaders to hold steady when clarity is scarce.',
    accentFrom: '#2E263D',
    accentTo: '#090F20',
    imagePath: '/src/assets/images/usecase_change_transformation_1797412548979.jpg',
  },
  {
    roman: 'v',
    id: 'kickoff',
    title: 'Programme kick-offs',
    description:
      'Open a leadership journey with a shared experience and a baseline everyone recognises.',
    outcome: 'Anchors months of coaching in common moments and scores.',
    accentFrom: '#2C261B',
    accentTo: '#090F20',
    imagePath: '/src/assets/images/usecase_programme_kickoff_1797412547360.jpg',
  },
];

export const SECURITY_SPECS: SecuritySpec[] = [
  {
    id: 'privacy',
    category: 'Data Privacy',
    title: 'On-device Run Reports, zero leaderboard shaming',
    detail:
      'Individual behavioral scores live on the participant’s device so leaders practise honestly and take bold risks without surveillance anxiety.',
  },
  {
    id: 'delivery',
    category: 'IT Footprint',
    title: 'Browser-native 3D with zero installs',
    detail:
      'Runs smoothly in standard corporate Chrome, Edge, and Safari environments—no desktop installers, VPN exceptions, or heavy LMS plugins.',
  },
  {
    id: 'rollout',
    category: 'Cohort Launch',
    title: 'Two-week enterprise pilot activation',
    detail:
      'Provision cohort access links, align competency rubric mappings with your L&D team, and schedule facilitator-led debriefs within 14 days.',
  },
  {
    id: 'facilitation',
    category: 'Debrief Governance',
    title: 'Facilitator guides & cohort synthesis',
    detail:
      'MultipliersKraft equips your internal L&D leads or executive coaches with structured reflection prompts tied directly to observed simulation choices.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Isn't this just a game?",
    answer:
      "No—it's a safe decision-practice layer for real workplace habits. In Tree of Life, choices have lasting consequences across five levels, and the coach-led debrief turns those moments into Monday-morning actions.",
  },
  {
    question: 'How much time does it take away from work?',
    answer:
      'Tree of Life is self-paced (~20 minutes per level), so newly promoted and senior leaders can complete it across a few days without blocking off multi-day offsites.',
  },
  {
    question: 'How are individual Run Reports and privacy handled?',
    answer:
      'Each leader receives an individual Run Report (0–100 skill scores + Collaborating / Commanding / Avoiding breakdown) stored on their own device—so they can practise honestly without leaderboard shaming.',
  },
  {
    question: 'Is this a formal certification or LMS replacement?',
    answer:
      'No. AAROHAN complements your existing leadership workshops, coaching, and L&D programs—it is practice in a simulation, not a certification or LMS.',
  },
  {
    question: 'When will the other AAROHAN worlds be available?',
    answer:
      'Tree of Life (Single-Player, validated with 2,500 leaders) is live and ready for B2B pilots today. The Aurevia Launch, The Summit Window, and Orbital Horizon are in final refinement.',
  },
];

// ===== Version 3 (Precision Strategy Lab · Gamified Edition Data) =====

export interface V3HeroChallenge {
  id: 'quiet-risk' | 'bottleneck';
  label: string;
  prompt: string;
  xpReward: number;
  skillTag: string;
  clarityDelta: string;
  trustDelta: string;
  consequence: string;
}

export interface V3TeamAlignment {
  id: string;
  teamName: string;
  buyerRole: string;
  primaryPain: string;
  simulationMechanic: string;
  targetOutcome: string;
  footprint: string;
  metricBadge: string;
}

export interface V3ScenarioFlowRow {
  stageCode: string;
  levelTitle: string;
  triggerType: string;
  playerChoice: string;
  immediateFeedback: string;
  downstreamRipple: string;
  competency: string;
  xpGain: number;
}

export interface V3WorldModule {
  id: string;
  code: string;
  title: string;
  genre: string;
  status: 'Live Pilot Ready' | 'In Final Refinement';
  audience: string;
  duration: string;
  mechanics: string;
  description: string;
  imagePath: string;
}

export const V3_CHAPTERS = [
  { id: 'hero', label: 'Sandbox Entry', xpTarget: 150 },
  { id: 'gap', label: 'Retention Shift', xpTarget: 280 },
  { id: 'outcomes', label: 'Cohort Proof', xpTarget: 420 },
  { id: 'teams', label: 'Aligned Teams', xpTarget: 580 },
  { id: 'flow-table', label: 'Flow & Triggers', xpTarget: 760 },
  { id: 'sim', label: 'Decision Arena', xpTarget: 950 },
  { id: 'mirror', label: 'Run Mirror', xpTarget: 1080 },
  { id: 'worlds', label: 'Modules Lab', xpTarget: 1160 },
  { id: 'compare', label: 'Lab vs Lecture', xpTarget: 1200 },
  { id: 'rollout', label: 'IT & Privacy', xpTarget: 1230 },
  { id: 'faq', label: 'Briefing FAQ', xpTarget: 1240 },
  { id: 'summit', label: 'Pilot Launch', xpTarget: 1250 },
] as const;

export const V3_NAV_LINKS = [
  { label: 'Teams', href: '#teams' },
  { label: 'Flow Table', href: '#flow-table' },
  { label: 'Play Arena', href: '#sim' },
  { label: 'Modules', href: '#worlds' },
  { label: 'Rollout', href: '#rollout' },
];

export const V3_HERO_CHALLENGES: V3HeroChallenge[] = [
  {
    id: 'quiet-risk',
    label: 'Resolve Quiet Risk',
    prompt: 'A quiet specialist hints at a hidden root flaw while a vocal lead pushes for speed.',
    xpReward: 150,
    skillTag: 'Psychological Safety',
    clarityDelta: '+18 Clarity',
    trustDelta: '+24 Team Trust',
    consequence:
      'Pausing to invite the quiet specialist unlocks the early warning and avoids two rounds of blind rework.',
  },
  {
    id: 'bottleneck',
    label: 'Break Delivery Bottleneck',
    prompt: 'Two teams claim the same shared capacity pool with 8 minutes left on the sprint clock.',
    xpReward: 150,
    skillTag: 'Conflict & Delegation',
    clarityDelta: '+20 Clarity',
    trustDelta: '+16 Alignment',
    consequence:
      'Uncovering underlying constraints instead of forcing a 50/50 split preserves velocity across Round 4 & 5.',
  },
];

export const V3_TEAMS_MATRIX: V3TeamAlignment[] = [
  {
    id: 'ld-academies',
    teamName: 'L&D & Talent Academies',
    buyerRole: 'Head of Learning · L&D Directors',
    primaryPain: 'Passive workshops yield 5–10% retention and low engagement past lunch.',
    simulationMechanic: 'Branching scenario loops with immediate behavioral scoring and facilitator debrief guides.',
    targetOutcome: 'Anchors multi-month leadership journeys with objective baseline-to-replay telemetry.',
    footprint: 'Browser-native · Zero installs · 14-day pilot',
    metricBadge: '+28 pt replay uplift',
  },
  {
    id: 'chro-succession',
    teamName: 'CHRO & Succession Committees',
    buyerRole: 'Chief Human Resources Officer · VP Talent',
    primaryPain: 'HiPo nominations rely on manager opinion rather than observable decision habits under stress.',
    simulationMechanic: '5-stage pressure simulator measuring Collaborate, Command, and Avoid tendencies.',
    targetOutcome: 'Surfaces real readiness across empathy, decisiveness, and crisis composure without leaderboard shaming.',
    footprint: 'Private on-device Run Reports · Cohort synthesis',
    metricBadge: '2,500+ leaders validated',
  },
  {
    id: 'eng-product',
    teamName: 'Engineering, Product & Ops Leads',
    buyerRole: 'First-Time & Mid-Level Managers',
    primaryPain: 'Newly promoted specialists default to hero-fixing at 6 p.m. instead of coaching their team.',
    simulationMechanic: 'Compact ~20-minute micro-levels testing read-back accuracy, delegation, and root-cause inquiry.',
    targetOutcome: 'Builds delegation confidence and safer escalation loops between live sprint reviews.',
    footprint: '5 × 20m self-paced · Zero offsite downtime',
    metricBadge: '100m total playtime',
  },
  {
    id: 'transformation',
    teamName: 'Cross-Functional Transformation Teams',
    buyerRole: 'BU Heads · Change Sponsors',
    primaryPain: 'Departments stay polite in meetings while holding conflicting assumptions on risk and ownership.',
    simulationMechanic: 'Resource scarcity, competing priorities, and chained handovers across interdependent nodes.',
    targetOutcome: 'Exposes silo friction safely inside gameplay so teams align rules before launch.',
    footprint: 'Cohort simulation + debrief loop',
    metricBadge: '6 behavioral competencies',
  },
];

export const V3_SCENARIO_FLOW_ROWS: V3ScenarioFlowRow[] = [
  {
    stageCode: 'STG-01',
    levelTitle: 'Safe Soil Council',
    triggerType: 'Interruption under clock',
    playerChoice: 'Invite quiet specialist vs. back loud deadline push',
    immediateFeedback: 'Trust Ring ripples; Morel shares anomaly clue or goes silent',
    downstreamRipple: 'Determines whether Stage 04 starts with field clues or blind guesses',
    competency: 'Psychological Safety',
    xpGain: 200,
  },
  {
    stageCode: 'STG-02',
    levelTitle: 'Signal Roots Relay',
    triggerType: 'Multi-hop handover chain',
    playerChoice: 'Verify read-backs vs. broadcast one-way directive',
    immediateFeedback: 'Message integrity % updates live across 4 council relays',
    downstreamRipple: 'Distorted warnings inflate rework cost in Stage 03',
    competency: 'Communication',
    xpGain: 220,
  },
  {
    stageCode: 'STG-03',
    levelTitle: 'Knot & Rot Allocation',
    triggerType: 'Two-team scarcity conflict',
    playerChoice: 'Surface root needs vs. impose blind 50/50 split',
    immediateFeedback: 'East/West morale and Resource Efficiency recalibrate instantly',
    downstreamRipple: 'Unresolved friction drains emergency buffer in Stage 05',
    competency: 'Conflict Resolution',
    xpGain: 250,
  },
  {
    stageCode: 'STG-04',
    levelTitle: 'Spore Logic Lab',
    triggerType: 'Ambiguous metric anomaly',
    playerChoice: 'Run small hypothesis checks vs. high-stakes guess',
    immediateFeedback: 'Hypothesis accuracy counter + diagnostic confidence telemetry',
    downstreamRipple: 'Disciplined testing protects capacity before final crisis countdown',
    competency: 'Problem Solving',
    xpGain: 280,
  },
  {
    stageCode: 'STG-05',
    levelTitle: 'Heartwood Accord',
    triggerType: 'Simultaneous multi-task crisis',
    playerChoice: 'Delegate autonomously vs. centralize bottlenecks',
    immediateFeedback: 'Full 0–100 Run Report + Collaborate/Command/Avoid breakdown',
    downstreamRipple: 'Anchored directly into coach-led cohort debrief commitments',
    competency: 'Leading Under Pressure',
    xpGain: 300,
  },
];

export const V3_WORLDS_LAB: V3WorldModule[] = [
  {
    id: 'tree-of-life',
    code: 'MOD-01',
    title: 'Tree of Life',
    genre: 'Single-Player Trust Strategy',
    status: 'Live Pilot Ready',
    audience: 'First-time & mid-level managers',
    duration: '5 levels · ~20m each',
    mechanics: 'Branching council dialogue · Read-back verification · Trust ripples',
    description:
      'Validated with 2,500+ leaders. Guide five distinct council voices through rising scarcity and clock pressure to stabilize the Heartwood.',
    imagePath: '/src/assets/images/world_tree_of_life_1797412164086.jpg',
  },
  {
    id: 'aurevia-launch',
    code: 'MOD-02',
    title: 'The Aurevia Launch',
    genre: 'Cross-Functional Mission Control',
    status: 'In Final Refinement',
    audience: 'Product directors & engineering leads',
    duration: 'Multi-stakeholder sprint',
    mechanics: 'Real-time trade-off board · Escalation triggers · Launch telemetry',
    description:
      'Steer a high-stakes release window where engineering risk, commercial deadlines, and compliance gates collide in real time.',
    imagePath: '/src/assets/images/world_aurevia_launch_1797412164532.jpg',
  },
  {
    id: 'command-window',
    code: 'MOD-03',
    title: 'Crisis Command Grid',
    genre: 'High-Tempo Operations Strategy',
    status: 'In Final Refinement',
    audience: 'Senior leadership & HiPo cohorts',
    duration: 'Adaptive crisis simulation',
    mechanics: 'Resource rationing · Ambiguity calibration · Turn-back discipline',
    description:
      'Coordinate multi-unit operations as risk windows tighten and team bandwidth drops—testing conviction versus premature escalation.',
    imagePath: '/src/assets/images/world_summit_window_1797412164525.jpg',
  },
  {
    id: 'orbital-horizon',
    code: 'MOD-04',
    title: 'Orbital Horizon',
    genre: 'Distributed Systems Bridge',
    status: 'In Final Refinement',
    audience: 'VP & CXO executive teams',
    duration: 'Executive simulation',
    mechanics: 'Delayed telemetry · Cascading faults · Autonomous delegation',
    description:
      'Lead distributed crews with delayed status signals and cascading system faults where top-down micromanagement stalls recovery.',
    imagePath: '/src/assets/images/world_orbital_horizon_1797412164270.jpg',
  },
];

