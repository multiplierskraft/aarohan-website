import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { ease, forestShape, sculpt, stemGeometry } from '../story/fungi';
import { blade, egg, Face, flat, glass, hide, joint, lerp, limb, part, puffs, rand, spike, turned, V3 } from './parts';

export type CreatureId =
  | 'monkey' | 'monk' | 'coffee' | 'sage'
  | 'fairy' | 'elf' | 'ufo' | 'dragon' | 'unicorn' | 'ghoul' | 'phoenix' | 'climbers';

export interface Creature {
  root: THREE.Group;
  /** `act` runs from 0 (idle) to 1 (showing off). */
  update(time: number, delta: number, act: number): void;
  /** What the camera should frame: height of the middle, and how much to fit. */
  frame: { y: number; fit: number; wide?: number };
}

const TEAL = '#00f0ff';
const AMBER = '#ffb347';
const CORAL = '#ff6b6b';
const LAVENDER = '#b388ff';

const wave = (t: number, speed: number, shift = 0) => Math.sin(t * speed + shift);

function monkey(): Creature {
  const root = new THREE.Group();
  const body = joint(root, { at: [0, 0.2, 0] });
  const suit = hide({ a: '#f4f7ff', b: '#6f7fb8', glow: TEAL, wet: 0.7 });
  const trim = hide({ a: '#ffb347', b: '#b3541a', wet: 0.6 });
  const fur = hide({ a: '#a8683c', b: '#4a2413', wet: 0.1 });
  const skinTone = hide({ a: '#ffd2a6', b: '#d18f63', wet: 0.15 });
  const light = flat(TEAL, 1.2);

  part(body, egg(0.6, 0.72, 0.52, -0.12, 0.05), suit, { at: [0, 1.1, 0] });
  part(body, new RoundedBoxGeometry(0.86, 0.9, 0.4, 5, 0.16), toned(suit), { at: [0, 1.25, -0.52] });
  part(body, sculpt(new THREE.TorusGeometry(0.42, 0.09, 16, 48), () => 0.8), trim, { at: [0, 1.72, 0], turn: [Math.PI / 2, 0, 0] });
  const panel = part(body, new RoundedBoxGeometry(0.46, 0.3, 0.12, 4, 0.05), hideFlat('#1a2348'), { at: [0, 1.18, 0.5], turn: [-0.06, 0, 0] });
  const lamps = [TEAL, AMBER, CORAL].map((c, i) => part(panel, new THREE.SphereGeometry(0.045, 14, 12), flat(c, 1.3), { at: [-0.13 + i * 0.13, 0.02, 0.07] }));

  const head = joint(body, { at: [0, 2.28, 0] });
  part(head, egg(0.5, 0.48, 0.46), fur);
  part(head, egg(0.36, 0.25, 0.16), skinTone, { at: [0, -0.15, 0.36] });
  for (const x of [-0.15, 0.15]) part(head, egg(0.2, 0.22, 0.12), skinTone, { at: [x, 0.09, 0.37] });
  for (const x of [-1, 1]) {
    part(head, egg(0.17, 0.19, 0.08), fur, { at: [x * 0.52, 0.06, 0] });
    part(head, egg(0.11, 0.13, 0.05), skinTone, { at: [x * 0.53, 0.06, 0.05] });
  }
  for (const [x, z] of [[-0.05, 0.1], [0.04, 0.02], [0.02, 0.14]]) part(head, limb([[x, 0.4, z], [x * 2, 0.56, z + 0.06], [x * 4, 0.6, z + 0.14]], 0.05, 0.012), fur);
  const face = new Face(head, [0, 0.08, 0.5], 0.155, { size: 0.085, drop: 1.6, mouth: 1.1 });
  part(head, new THREE.SphereGeometry(0.72, 48, 36), glass('#8fe9ff'), { at: [0, 0.02, 0.02] });
  part(head, limb([[0.42, 0.55, 0], [0.5, 0.8, 0], [0.5, 0.98, 0]], 0.025), trim);
  const beacon = part(head, new THREE.SphereGeometry(0.07, 16, 14), light, { at: [0.5, 1.02, 0] });

  const arm = (side: number) => {
    const shoulder = joint(body, { at: [side * 0.5, 1.5, 0] });
    part(shoulder, limb([[0, 0, 0], [side * 0.22, -0.2, 0.04], [side * 0.3, -0.42, 0.1]], 0.17, 0.15), suit);
    const elbow = joint(shoulder, { at: [side * 0.3, -0.4, 0.1] });
    part(elbow, limb([[0, 0, 0], [side * 0.05, -0.2, 0.1], [side * 0.03, -0.4, 0.2]], 0.15, 0.13), suit);
    part(elbow, egg(0.16, 0.16, 0.16), trim, { at: [side * 0.03, -0.46, 0.24] });
    return { shoulder, elbow };
  };
  const left = arm(-1);
  const right = arm(1);
  const legs = [-1, 1].map((side) => {
    const hip = joint(body, { at: [side * 0.27, 0.62, 0] });
    part(hip, limb([[0, 0, 0], [side * 0.04, -0.24, 0.06], [side * 0.04, -0.46, 0.02]], 0.22, 0.17), suit);
    part(hip, egg(0.21, 0.15, 0.28), trim, { at: [side * 0.04, -0.52, 0.08] });
    return hip;
  });
  const tail = joint(body, { at: [0, 0.75, -0.4] });
  part(tail, limb([[0, 0, 0], [0.35, -0.25, -0.35], [0.95, 0, -0.35], [1.1, 0.5, -0.2], [0.82, 0.68, -0.15], [0.7, 0.45, -0.15]], 0.075, 0.05, undefined, 50), fur);
  const jet = puffs(26, '#7fe8ff', { rise: -0.9, spread: 0.12, size: 110, speed: 1.1, grow: 0 });
  jet.position.set(0, 0.75, -0.52);
  body.add(jet);

  return {
    root, frame: { y: 1.92, fit: 3.95 },
    update(t, delta, act) {
      body.position.y = 0.25 + wave(t, 1.1) * 0.09 + act * 0.12;
      body.rotation.set(0.04 + wave(t, 0.7) * 0.05, wave(t, 0.45) * 0.22 * (1 - act), wave(t, 0.8, 1) * 0.07);
      // The salute: elbow out, hand up to the helmet.
      right.shoulder.rotation.set(-0.1 * act, 0, lerp(0.25 + wave(t, 1.3) * 0.1, 1.05, act));
      right.elbow.rotation.set(lerp(0, -0.35, act), 0, lerp(0.2, 2.05 + wave(t, 14) * 0.03, act));
      left.shoulder.rotation.set(wave(t, 1) * 0.15, 0, -0.35 - wave(t, 1.2, 2) * 0.15);
      left.elbow.rotation.z = -0.4;
      legs.forEach((leg, i) => leg.rotation.set(wave(t, 1.2, i * 2) * 0.2, 0, (i ? 1 : -1) * 0.1));
      tail.rotation.z = wave(t, 1.4) * 0.16;
      head.rotation.z = wave(t, 0.8, 0.5) * 0.06 - act * 0.08;
      lamps.forEach((lamp, i) => lamp.scale.setScalar(0.75 + 0.45 * Math.max(0, wave(t, 3, i * 2))));
      beacon.scale.setScalar(0.8 + 0.4 * Math.max(0, wave(t, 2.4)));
      jet.run(t, 0.35 + act * 0.4);
      face.update(delta, 0.6 + act * 0.6);
    },
  };
}

/** Three's rounded box has no `tone`; give it one so it can wear a creature's skin. */
const toned = (material: THREE.ShaderMaterial) => {
  const copy = material.clone();
  copy.defaultAttributeValues = { ...copy.defaultAttributeValues, tone: [0.7] } as typeof copy.defaultAttributeValues;
  return copy;
};
const hideFlat = (color: string) => toned(hide({ a: color, b: color, wet: 0.6 }));

function monk(): Creature {
  const root = new THREE.Group();
  const rock = hide({ a: '#8d7fc0', b: '#251a49', wet: 0.05 });
  const snow = hide({ a: '#ffffff', b: '#9db4ee', wet: 0.3 });
  part(root, turned([[0.02, -0.95], [0.5, -0.8], [0.95, -0.35], [1.12, -0.06], [0.9, 0.04], [0.01, 0.06]], (v, a) => {
    const n = 1 + 0.1 * wave(a, 5, v.y * 3) + 0.06 * wave(a, 11, v.y * 7);
    v.x *= n; v.z *= n;
    return ease(-0.9, 0.1, v.y) * (0.7 + 0.3 * wave(a, 7, v.y * 5));
  }), rock);
  part(root, turned([[1.05, -0.04], [1.0, 0.06], [0.6, 0.12], [0.01, 0.13]], (v, a) => { const n = 1 + 0.08 * wave(a, 5) + 0.05 * wave(a, 9); v.x *= n; v.z *= n; return 0.8; }), snow);

  const body = joint(root, { at: [0, 0.1, 0] });
  const robe = hide({ a: '#ff9a3d', b: '#a02a18', wet: 0.12 });
  const wool = hide({ a: '#ff6b6b', b: '#7c1f4a', wet: 0.12 });
  const tan = hide({ a: '#ffcfa0', b: '#cf8357', wet: 0.3 });
  const white = hide({ a: '#ffffff', b: '#c7c0e8', wet: 0.1 });
  const wood = hide({ a: '#b07a48', b: '#4a2a18', wet: 0.1 });
  part(body, turned([[0.01, 0], [0.7, 0.02], [0.78, 0.12], [0.74, 0.6], [0.58, 1.15], [0.34, 1.5], [0.01, 1.56]], (v, a) => {
    const fold = Math.pow(Math.abs(Math.sin(a * 7 + v.y)), 1.6) * ease(1.4, 0.1, v.y);
    v.x *= 1 + fold * 0.07; v.z *= 1 + fold * 0.07;
    return 0.35 + ease(0, 1.5, v.y) * 0.3 + fold * 0.35;
  }), robe);
  part(body, limb([[-0.36, 1.45, 0.3], [0.05, 1.12, 0.62], [0.52, 0.72, 0.5], [0.66, 0.5, 0.1]], 0.13), wool);
  part(body, sculpt(new THREE.TorusGeometry(0.33, 0.12, 14, 40), () => 0.75), wool, { at: [0, 1.5, 0.02], turn: [Math.PI / 2 - 0.12, 0, 0] });

  const head = joint(body, { at: [0, 1.95, 0.05] });
  part(head, egg(0.47, 0.46, 0.44, -0.05), tan);
  for (const s of [-1, 1]) {
    part(head, egg(0.09, 0.15, 0.06), tan, { at: [s * 0.47, 0, 0] });
    part(head, egg(0.12, 0.09, 0.05), hide({ a: '#ff8f7a', b: '#ff6b6b' }), { at: [s * 0.25, -0.08, 0.37], turn: [0, s * 0.5, 0] });
    part(head, limb([[s * 0.06, 0.2, 0.42], [s * 0.18, 0.25, 0.41], [s * 0.3, 0.19, 0.36]], 0.045, 0.03), white);
    part(head, limb([[s * 0.02, -0.12, 0.45], [s * 0.15, -0.2, 0.47], [s * 0.26, -0.38, 0.42], [s * 0.24, -0.52, 0.42]], 0.06, 0.015), white);
  }
  part(head, egg(0.075, 0.07, 0.07), hide({ a: '#ff9f86', b: '#ff6b6b', wet: 0.8 }), { at: [0, -0.05, 0.47] });
  part(head, limb([[0, -0.36, 0.36], [0, -0.55, 0.42], [0.03, -0.78, 0.36]], 0.15, 0.02), white);
  const face = new Face(head, [0, 0.07, 0.43], 0.15, { size: 0.062, mouth: 0 });

  const staffArm = joint(body, { at: [-0.45, 1.22, 0.1] });
  part(staffArm, limb([[0, 0, 0], [-0.26, -0.18, 0.2], [-0.34, -0.12, 0.42]], 0.2, 0.17), robe);
  part(staffArm, egg(0.11, 0.11, 0.11), tan, { at: [-0.36, -0.1, 0.5] });
  const staff = joint(staffArm, { at: [-0.36, -0.1, 0.5] });
  part(staff, limb([[0, -1.18, 0], [0.02, 0.1, 0], [-0.02, 1.2, 0], [0.12, 1.5, 0], [0.32, 1.42, 0], [0.3, 1.24, 0]], 0.05, 0.04, undefined, 50), wood);
  const lantern = joint(staff, { at: [0.3, 1.22, 0] });
  part(lantern, limb([[0, 0, 0], [0, -0.1, 0]], 0.012), wood);
  part(lantern, egg(0.13, 0.16), flat('#ffc060', 1.15), { at: [0, -0.25, 0] });
  for (const y of [-0.12, -0.38]) part(lantern, turned([[0.01, -0.03], [0.1, -0.03], [0.1, 0.03], [0.01, 0.03]]), wood, { at: [0, y, 0] });

  const cupArm = joint(body, { at: [0.45, 1.22, 0.1] });
  part(cupArm, limb([[0, 0, 0], [0.24, -0.12, 0.18], [0.24, 0.02, 0.42]], 0.2, 0.17), robe);
  part(cupArm, egg(0.11, 0.11, 0.11), tan, { at: [0.24, 0.06, 0.5] });
  const flask = joint(cupArm, { at: [0.24, 0.16, 0.58] });
  part(flask, turned([[0.01, -0.16], [0.14, -0.14], [0.17, -0.02], [0.08, 0.12], [0.1, 0.2], [0.05, 0.28], [0.01, 0.29]]), hide({ a: '#9ae6c8', b: '#1c7a78', wet: 1 }));
  const steam = puffs(16, '#e8dcff', { rise: 0.75, spread: 0.12, size: 110, speed: 0.4 });
  steam.position.y = 0.3;
  flask.add(steam);

  return {
    root, frame: { y: 1.05, fit: 4.1 },
    update(t, delta, act) {
      // Never quite upright, never quite falling.
      const sway = wave(t, 1.1) * 0.6 + wave(t, 1.9, 1) * 0.4;
      body.rotation.set(wave(t, 0.9, 2) * 0.04 - act * 0.13, wave(t, 0.5) * 0.12, sway * (0.12 - act * 0.05));
      head.rotation.set(-act * 0.28, wave(t, 0.6) * 0.16 * (1 - act), -sway * 0.14);
      staffArm.rotation.z = -sway * 0.1;
      lantern.rotation.z = -sway * 0.35;
      cupArm.rotation.set(lerp(0.05, -0.42, act), lerp(0, -0.72, act), lerp(wave(t, 1.3) * 0.08, 0.32, act));
      flask.rotation.set(lerp(0, -1.0, act), 0, lerp(-sway * 0.15, 0.2, act));
      steam.run(t, 0.5);
      face.update(delta, 0.5);
    },
  };
}

function coffee(): Creature {
  const root = new THREE.Group();
  const body = joint(root);
  const enamel = hide({ a: '#ff7a6b', b: '#8c1f4a', wet: 1.1 });
  const cream = hide({ a: '#fff1d8', b: '#d9a878', wet: 0.6 });
  const chrome = hide({ a: '#f2f4ff', b: '#5a6296', wet: 1.8 });
  const dark = hide({ a: '#3a2a5a', b: '#150b2a', wet: 0.8 });
  const squash = (w: number, h: number, d: number, r: number) =>
    sculpt(new RoundedBoxGeometry(w, h, d, 8, r), (v) => { const t = v.y / h + 0.5; const k = 1 + Math.sin(t * Math.PI) * 0.05; v.x *= k; v.z *= k; return 0.3 + t * 0.7; });

  part(body, squash(1.9, 0.34, 1.35, 0.14), chrome, { at: [0, 0.2, 0.06] });
  for (const x of [-0.65, 0.65]) for (const z of [-0.4, 0.5]) part(body, egg(0.13, 0.1), dark, { at: [x, 0.03, z] });
  part(body, squash(1.55, 1.05, 0.55, 0.18), enamel, { at: [0, 0.82, -0.26] });
  const top = joint(body, { at: [0, 1.75, 0] });
  part(top, squash(1.86, 1.12, 1.2, 0.34), enamel);
  part(top, squash(1.42, 0.78, 0.2, 0.09), cream, { at: [0, 0.0, 0.56] });
  part(top, turned([[0.78, 0], [0.76, 0.12], [0.5, 0.36], [0.16, 0.47], [0.01, 0.48]]), chrome, { at: [0, 0.53, 0] });
  part(top, egg(0.11, 0.11), hide({ a: AMBER, b: '#c05a1a', wet: 1 }), { at: [0, 1.06, 0] });
  const face = new Face(top, [0, 0.1, 0.68], 0.27, { size: 0.13, mouth: 0, wrap: 0.12 });
  // A lopsided grin and one raised eyebrow
  part(top, limb([[-0.27, -0.16, 0.66], [-0.08, -0.25, 0.685], [0.14, -0.22, 0.685], [0.32, -0.08, 0.66]], 0.035), flat('#1a0613'));
  const brows = [-1, 1].map((s) => part(top, limb([[-0.13, 0, 0], [0, 0.035, 0.01], [0.13, 0, 0]], 0.032), dark, { at: [s * 0.28, 0.34, 0.69], turn: [0, 0, s * -0.2] }));
  for (const s of [-1, 1]) {
    part(top, sculpt(new THREE.CylinderGeometry(0.17, 0.17, 0.12, 30), () => 0.9), chrome, { at: [s * 0.98, 0.05, 0.1], turn: [0, 0, Math.PI / 2] });
    part(top, new THREE.SphereGeometry(0.075, 16, 12), flat(s < 0 ? TEAL : AMBER, 1.2), { at: [s * 1.05, 0.05, 0.1] });
  }
  part(body, turned([[0.01, -0.12], [0.2, -0.1], [0.23, 0.08], [0.01, 0.12]]), chrome, { at: [0, 1.12, 0.36] });
  part(body, limb([[0, 1.05, 0.5], [0, 1.0, 0.78], [0, 0.98, 1.0]], 0.06, 0.07), dark);
  const stream = part(body, limb([[0, 1.0, 0.36], [0, 0.72, 0.36], [0, 0.6, 0.36]], 0.025), hide({ a: '#7a4a2a', b: '#3a1c10', wet: 1 }));
  part(body, turned([[0.12, 0], [0.2, 0.03], [0.25, 0.24], [0.23, 0.25], [0.17, 0.05], [0.01, 0.04]]), cream, { at: [0, 0.38, 0.36] });
  part(body, sculpt(new THREE.TorusGeometry(0.09, 0.025, 10, 24), () => 0.8), cream, { at: [0.27, 0.51, 0.36] });

  // One hand cups the mouth to whisper; the other waves the news away.
  const arm = (s: number) => {
    const shoulder = joint(top, { at: [s * 1.0, -0.12, 0.2] });
    part(shoulder, limb([[0, 0, 0], [s * 0.28, -0.16, 0.12], [s * 0.3, -0.3, 0.42]], 0.06), chrome);
    const wrist = joint(shoulder, { at: [s * 0.3, -0.3, 0.44] });
    part(wrist, egg(0.15, 0.15, 0.1), cream);
    for (let i = 0; i < 3; i++) part(wrist, limb([[(i - 1) * 0.08, 0.08, 0], [(i - 1) * 0.11, 0.2, 0.02], [(i - 1) * 0.11, 0.27, 0.05]], 0.045), cream);
    return shoulder;
  };
  const wave1 = arm(-1);
  const whisper = arm(1);
  const vents = [-0.45, 0.45].map((x) => {
    const steam = puffs(22, '#f1e6ff', { rise: 1.25, spread: 0.22, size: 190, speed: 0.45 });
    steam.position.set(x, 0.72, -0.1);
    top.add(steam);
    return steam;
  });

  return {
    root, frame: { y: 1.72, fit: 4.1 },
    update(t, delta, act) {
      const rattle = act * wave(t, 38) * 0.02;
      body.rotation.z = wave(t, 1.2) * 0.02 + rattle;
      body.position.y = Math.abs(wave(t, 9)) * 0.05 * act;
      top.rotation.set(act * 0.1, lerp(wave(t, 0.7) * 0.12, -0.2, act), wave(t, 1.5) * 0.03 - act * 0.08);
      whisper.rotation.set(lerp(0, -0.75, act), lerp(0, -0.95, act), lerp(wave(t, 1.4) * 0.12, 0.5, act));
      wave1.rotation.set(-0.5 + wave(t, 2.1) * 0.12, 0.2, -0.35 - act * 0.5 + wave(t, 6) * 0.18 * act);
      brows[1].position.y = 0.37 + act * 0.07;
      brows[0].rotation.z = 0.2 + act * 0.18;
      stream.scale.set(1, 1, 1);
      stream.visible = wave(t, 1.7) > -0.5;
      vents.forEach((v, i) => v.run(t + i * 3, 0.22 + act * 0.6));
      face.update(delta, 0.5);
    },
  };
}

function sage(): Creature {
  const root = new THREE.Group();
  const bark = hide({ a: '#b8794c', b: '#3a1a22', glow: AMBER, wet: 0.08 });
  const moss = hide({ a: '#a6e86a', b: '#2a7a4a', wet: 0.15 });
  const leafA = hide({ a: '#4fe0b0', b: '#0c5a62', glow: TEAL, wet: 0.35 });
  const leafB = hide({ a: '#ffc45a', b: '#b04a2a', wet: 0.35 });
  const body = joint(root);
  part(body, turned([[0.01, 0], [1.0, 0.02], [0.82, 0.2], [0.62, 0.65], [0.6, 1.3], [0.66, 1.8], [0.55, 2.2], [0.01, 2.3]], (v, a) => {
    const rib = Math.abs(Math.sin(a * 6 + Math.sin(v.y * 2.4) * 0.8));
    const flare = ease(0.5, 0, v.y) * 0.22 * Math.cos(a * 5);
    const k = 1 + rib * 0.1 - 0.05 + flare;
    v.x *= k; v.z *= k;
    return rib * 0.75 + ease(0.4, 2.2, v.y) * 0.25;
  }, 110, 60), bark);
  const brow = joint(body, { at: [0, 1.62, 0.5] });
  const eyeLight = flat('#ffc860', 1.5);
  const pupil = flat('#1a0a18');
  const glint = flat('#ffffff');
  const eyes = [-1, 1].map((s) => {
    part(brow, egg(0.19, 0.17, 0.08), hide({ a: '#2a1016', b: '#120509' }), { at: [s * 0.23, 0, 0.08] });
    part(brow, limb([[s * 0.1, 0.27, 0.15], [s * 0.26, 0.31, 0.16], [s * 0.46, 0.15, 0.06]], 0.06, 0.045), moss);
    const eye = part(brow, new THREE.SphereGeometry(0.15, 24, 18), eyeLight, { at: [s * 0.23, 0, 0.13], size: [1, 1, 0.5] });
    part(eye, new THREE.SphereGeometry(0.085, 20, 16), pupil, { at: [s * -0.015, -0.005, 0.1] });
    part(eye, new THREE.SphereGeometry(0.032, 12, 10), glint, { at: [-0.04, 0.05, 0.19] });
    return eye;
  });
  part(brow, limb([[0, 0.1, 0.12], [0.01, -0.08, 0.26], [0, -0.17, 0.25]], 0.045, 0.085), bark);
  const beard = joint(brow, { at: [0, -0.24, 0.12] });
  const strands: THREE.Mesh[] = [];
  for (let i = 0; i < 15; i++) {
    const x = (i / 14 - 0.5) * 2;
    const long = 0.55 + (1 - x * x) * 0.62 + rand(i) * 0.12;
    const depth = 0.14 - x * x * 0.28 + (i % 2) * 0.06;
    strands.push(part(beard, limb([[0, 0.03, 0], [0.015, -long * 0.5, 0.09], [0, -long, 0.02]], 0.1, 0.02), moss, { at: [x * 0.44, -Math.abs(x) * -0.05, depth] }));
  }
  for (const s of [-1, 1]) part(beard, limb([[0, 0.05, 0.22], [s * 0.18, 0, 0.27], [s * 0.38, -0.12, 0.16], [s * 0.46, -0.06, 0.08]], 0.085, 0.02), moss);

  const boughs: THREE.Group[] = [];
  const crowns: [number, number, number, number, number][] = [[0, 2.95, -0.1, 0.72, 0], [-0.75, 2.62, 0, 0.55, 1], [0.78, 2.7, 0, 0.58, 0], [-0.38, 3.1, 0.12, 0.48, 0], [0.4, 3.2, -0.05, 0.5, 1], [-1.2, 2.15, 0.1, 0.38, 0], [1.22, 2.2, 0.12, 0.36, 1]];
  for (const [x, y, z, r, kind] of crowns) {
    const bough = joint(body, { at: [x * 0.3, 1.95, 0] });
    part(bough, limb([[0, 0, 0], [x * 0.45, (y - 1.95) * 0.35, z], [x * 0.7, y - 1.95, z]], 0.16, 0.06), bark);
    part(bough, sculpt(new THREE.SphereGeometry(r, 48, 36), (v) => {
      const n = v.clone().normalize();
      const lump = Math.sin(n.x * 7 + x * 9) * Math.sin(n.y * 8 + 1) * Math.sin(n.z * 7 + r * 20);
      v.multiplyScalar(1 + lump * 0.16);
      v.y *= 0.82;
      return 0.35 + n.y * 0.4 + lump * 0.4;
    }), kind ? leafB : leafA, { at: [x * 0.72, y - 1.95 + r * 0.3, z] });
    boughs.push(bough);
  }
  const hands = [-1, 1].map((s) => {
    const arm = joint(body, { at: [s * 0.58, 1.25, 0.1] });
    part(arm, limb([[0, 0, 0], [s * 0.35, -0.1, 0.15], [s * 0.62, 0.15, 0.3]], 0.14, 0.08), bark);
    for (let i = 0; i < 3; i++) part(arm, limb([[s * 0.6, 0.13, 0.3], [s * (0.7 + i * 0.04), 0.26 - i * 0.07, 0.36], [s * (0.76 + i * 0.06), 0.36 - i * 0.12, 0.38]], 0.05, 0.02), bark);
    return arm;
  });
  const cap = hide({ a: '#ff8a8a', b: '#b3324a', glow: '#ffd0a0', spots: 2.6, gills: 1, wet: 0.3 });
  for (const [x, z, s] of [[-0.95, 0.35, 0.17], [-0.75, 0.55, 0.11], [0.9, 0.42, 0.14]]) part(root, forestShape(0, 26, 18), cap, { at: [x, 0, z], size: s });
  const motes = puffs(26, '#ffd98a', { rise: 3, spread: 1.3, size: 42, speed: 0.12, grow: 0 });
  root.add(motes);

  return {
    root, frame: { y: 1.88, fit: 4.15 },
    update(t, _delta, act) {
      body.rotation.z = wave(t, 0.7) * 0.02;
      const blink = (t % 5.3) < 0.14 ? 0.1 : 1;
      eyes.forEach((eye) => eye.scale.set(1 + act * 0.35, (1 + act * 0.35) * blink, 0.5));
      eyeLight.color.set('#ffc860').multiplyScalar(0.95 + act * 1.6 + wave(t, 2) * 0.1);
      strands.forEach((s, i) => { s.rotation.z = wave(t, 1.1, i * 0.4) * 0.06; s.rotation.x = wave(t, 0.8, i * 0.3) * 0.04; });
      boughs.forEach((b, i) => { b.rotation.z = wave(t, 0.8, i * 1.3) * (0.03 + act * 0.04); b.scale.setScalar(1 + act * 0.05); });
      hands.forEach((h, i) => { h.rotation.z = (i ? 1 : -1) * (wave(t, 0.9, i) * 0.08 + act * 0.55); });
      motes.run(t, 0.45 + act * 0.5);
    },
  };
}

function fairy(): Creature {
  const root = new THREE.Group();
  const body = joint(root);
  const tan = hide({ a: '#e8a878', b: '#a05a48', wet: 0.25 });
  const petal = hide({ a: '#ff9ad0', b: '#8a3ad0', glow: LAVENDER, wet: 0.3 });
  const hair = hide({ a: '#5af0e0', b: '#1a6ab0', wet: 0.4 });
  const wing = hide({ a: '#e4d4ff', b: '#7ab8ff', glow: '#a8d8ff', wet: 0.6 });
  for (let i = 0; i < 8; i++) part(joint(body, { at: [0, 1.14, 0], turn: [0, (i / 8) * Math.PI * 2, 0] }), blade(0.27, 0.78, -0.12), petal, { turn: [Math.PI - 0.55, 0, 0] });
  part(body, egg(0.24, 0.32, 0.2), petal, { at: [0, 1.25, 0] });
  for (const s of [-1, 1]) part(body, limb([[s * 0.09, 0.9, 0], [s * 0.1, 0.5, 0.02], [s * 0.08, 0.18, -0.08]], 0.075, 0.04), tan);
  const head = joint(body, { at: [0, 1.85, 0] });
  part(head, egg(0.4, 0.38, 0.37), tan);
  part(head, sculpt(new THREE.SphereGeometry(0.44, 40, 30, 0, Math.PI * 2, 0, Math.PI * 0.56), (v) => { v.z -= 0.06; return 0.3 + v.y; }), hair, { turn: [-0.5, 0, 0] });
  part(head, egg(0.2, 0.2), hair, { at: [0, 0.5, -0.1] });
  for (const s of [-1, 1]) part(head, blade(0.07, 0.34, 0.1), tan, { at: [s * 0.36, 0.02, 0], turn: [0, 0, s * -1.1] });
  const face = new Face(head, [0, -0.03, 0.36], 0.15, { size: 0.078 });
  const wings = [-1, 1].map((s) => {
    const w = joint(body, { at: [s * 0.08, 1.4, -0.16] });
    part(w, blade(0.42, 1.3, 0.05, 1.7), wing, { turn: [0, 0, s * -0.95] });
    part(w, blade(0.3, 0.85, 0.05, 1.5), wing, { turn: [0, 0, s * -2.0] });
    return w;
  });
  const point = joint(body, { at: [0.2, 1.42, 0] });
  part(point, limb([[0, 0, 0], [0.2, -0.05, 0.1], [0.44, 0.08, 0.16]], 0.06, 0.045), tan);
  part(point, limb([[0.42, 0.02, 0.16], [0.66, 0.24, 0.2]], 0.018), hide({ a: '#fff0c0', b: AMBER }));
  part(point, new THREE.OctahedronGeometry(0.09, 1), flat('#ffe08a', 1.5), { at: [0.68, 0.26, 0.2] });
  const rest = joint(body, { at: [-0.2, 1.42, 0] });
  part(rest, limb([[0, 0, 0], [-0.2, -0.16, 0.06], [-0.16, -0.32, 0.18]], 0.06, 0.045), tan);
  const dust = puffs(26, '#ffe6a0', { rise: -1.1, spread: 0.35, size: 44, speed: 0.5, grow: 0 });
  dust.position.set(0.68, 0.26, 0.2);
  point.add(dust);
  return {
    root, frame: { y: 1.35, fit: 3.0 },
    update(t, delta, act) {
      body.position.y = 0.1 + wave(t, 1.9) * 0.1;
      body.rotation.set(0.08, wave(t, 0.6) * 0.15, wave(t, 1.2) * 0.05);
      wings.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.25 + wave(t, 14 + act * 12) * 0.42); });
      point.rotation.z = wave(t, 1.6) * 0.1 + act * (0.35 + wave(t, 7) * 0.15);
      dust.run(t, 0.7 + act * 0.3);
      face.update(delta, 0.7 + act * 0.4);
    },
  };
}

function elf(): Creature {
  const root = new THREE.Group();
  const body = joint(root);
  const tan = hide({ a: '#ffd8b0', b: '#c98a68', wet: 0.25 });
  const cloth = hide({ a: '#4fe0a0', b: '#0f5a5a', wet: 0.12 });
  const hood = hide({ a: '#2ab8a8', b: '#0a3a5a', wet: 0.12 });
  const boot = hide({ a: '#b0703a', b: '#4a2414', wet: 0.2 });
  const hair = hide({ a: '#ffc070', b: '#c05a2a', wet: 0.3 });
  const upper = joint(body, { at: [0, 0.62, 0] });
  part(upper, turned([[0.01, -0.1], [0.44, -0.08], [0.46, 0.02], [0.32, 0.5], [0.2, 0.76], [0.01, 0.8]], (v, a) => { if (v.y < 0.05) v.y += Math.cos(a * 7) * 0.07; return 0.3 + v.y * 0.8; }), cloth);
  part(upper, sculpt(new THREE.TorusGeometry(0.35, 0.05, 10, 36), () => 0.6), boot, { at: [0, 0.24, 0], turn: [Math.PI / 2, 0, 0] });
  part(upper, egg(0.06, 0.06, 0.04), flat(AMBER, 1.1), { at: [0, 0.24, 0.39] });
  for (const s of [-1, 1]) {
    part(body, limb([[s * 0.15, 0.65, 0], [s * 0.17, 0.35, 0.03], [s * 0.17, 0.1, 0]], 0.11, 0.1), boot);
    part(body, limb([[s * 0.17, 0.09, -0.05], [s * 0.19, 0.09, 0.2], [s * 0.21, 0.24, 0.36]], 0.11, 0.03), boot);
  }
  const head = joint(upper, { at: [0, 1.12, 0.02] });
  part(head, egg(0.42, 0.39, 0.38, 0, -0.1), tan);
  part(head, sculpt(new THREE.ConeGeometry(0.5, 1.15, 40, 26), (v) => { const t = v.y / 1.15 + 0.5; v.x += t * t * 0.42; v.y -= t * t * 0.18; const k = 1 + Math.sin(t * Math.PI) * 0.16; v.x *= k; v.z *= k; return 0.25 + t * 0.7; }), hood, { at: [0, 0.6, -0.08], turn: [-0.16, 0, 0] });
  part(head, sculpt(new THREE.TorusGeometry(0.47, 0.09, 12, 40), () => 0.9), cloth, { at: [0, 0.14, -0.03], turn: [Math.PI / 2 - 0.16, 0, 0] });
  part(head, egg(0.09, 0.09), flat(TEAL, 1.1), { at: [0.52, 0.94, -0.18] });
  for (const s of [-1, 1]) {
    part(head, blade(0.12, 0.62, 0.12, 1.1), tan, { at: [s * 0.36, -0.04, 0], turn: [0.15, 0, s * -1.15] });
    part(head, limb([[s * 0.1, 0.12, 0.38], [s * 0.25, 0.05, 0.34], [s * 0.36, -0.12, 0.2]], 0.07, 0.03), hair);
  }
  const face = new Face(head, [0, -0.07, 0.37], 0.155, { size: 0.08 });
  part(head, egg(0.045, 0.04, 0.05), tan, { at: [0, -0.13, 0.39] });
  const arms = [-1, 1].map((s) => {
    const arm = joint(upper, { at: [s * 0.24, 0.58, 0.05] });
    part(arm, limb([[0, 0, 0], [s * 0.22, -0.16, 0.1], [s * 0.12, -0.26, 0.36]], 0.095, 0.08), cloth);
    part(arm, egg(0.08, 0.08), tan, { at: [s * 0.1, -0.26, 0.42] });
    return arm;
  });
  const seed = joint(upper, { at: [0, 0.38, 0.56] });
  part(seed, egg(0.085, 0.12, 0.085, -0.3), flat('#ffe48a', 1.5));
  const glow = puffs(20, '#ffe48a', { rise: 0.7, spread: 0.2, size: 60, speed: 0.45, grow: 0 });
  seed.add(glow);
  return {
    root, frame: { y: 1.42, fit: 3.35 },
    update(t, delta, act) {
      upper.rotation.set(act * 0.55 + 0.02, wave(t, 0.7) * 0.1 * (1 - act), wave(t, 1.3) * 0.03);
      body.position.y = -Math.abs(wave(t, 1.3)) * 0.02;
      head.rotation.set(act * -0.2, wave(t, 0.5) * 0.16 * (1 - act), wave(t, 0.9) * 0.06);
      arms.forEach((a, i) => { a.rotation.x = act * 0.35 + wave(t, 1.5, i) * 0.04; });
      seed.position.set(0, lerp(0.38 + wave(t, 1.5) * 0.02, 0.18, act), lerp(0.56, 0.62, act));
      seed.scale.setScalar(1 + wave(t, 3) * 0.08 + act * 0.2);
      glow.run(t, 0.7);
      face.update(delta, 0.8 + act * 0.3);
    },
  };
}

function ufo(): Creature {
  const root = new THREE.Group();
  const ship = joint(root, { at: [0, 1.5, 0] });
  const hull = hide({ a: '#d8d4ff', b: '#4a3a9a', glow: TEAL, wet: 1.4 });
  const rim = hide({ a: '#ff9a8a', b: '#a02a6a', wet: 1 });
  part(ship, turned([[0.01, -0.34], [0.5, -0.32], [1.05, -0.12], [1.5, 0.02], [1.42, 0.1], [0.95, 0.24], [0.6, 0.32], [0.01, 0.33]]), hull);
  part(ship, sculpt(new THREE.TorusGeometry(1.44, 0.085, 14, 80), () => 0.8), rim, { at: [0, 0.05, 0], turn: [Math.PI / 2, 0, 0] });
  const lamps: THREE.Mesh[] = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    lamps.push(part(ship, new THREE.SphereGeometry(0.075, 14, 12), flat([TEAL, AMBER, CORAL][i % 3], 1.4), { at: [Math.cos(a) * 1.16, 0.18, Math.sin(a) * 1.16] }));
  }
  const pilot = joint(ship, { at: [0, 0.3, 0] });
  const green = hide({ a: '#b6ff8a', b: '#2a9a6a', wet: 0.5 });
  part(pilot, egg(0.3, 0.3, 0.26), green, { at: [0, 0.02, 0] });
  const head = joint(pilot, { at: [0, 0.42, 0] });
  part(head, egg(0.33, 0.27, 0.27, 0.12), green);
  for (const s of [-1, 1]) {
    part(head, limb([[s * 0.12, 0.22, 0], [s * 0.18, 0.36, 0], [s * 0.24, 0.4, 0]], 0.02), green);
    part(head, new THREE.SphereGeometry(0.045, 12, 10), flat(AMBER, 1.3), { at: [s * 0.25, 0.41, 0] });
  }
  const face = new Face(head, [0, 0.02, 0.26], 0.13, { size: 0.085 });
  const hello = joint(pilot, { at: [0.26, 0.1, 0.08] });
  part(hello, limb([[0, 0, 0], [0.12, 0.08, 0.05], [0.16, 0.26, 0.06]], 0.05, 0.05), green);
  part(ship, new THREE.SphereGeometry(0.72, 44, 26, 0, Math.PI * 2, 0, Math.PI * 0.56), glass('#a8f4ff'), { at: [0, 0.3, 0], size: [1, 1.12, 1] });
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.36, 1.05, 2.1, 40, 1, true),
    new THREE.ShaderMaterial({
      uniforms: { uOn: { value: 0 }, uTime: { value: 0 } },
      vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 v = modelViewMatrix * vec4(position,1.); vV = normalize(-v.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * v; }',
      fragmentShader: 'uniform float uOn, uTime; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float a = pow(clamp(vUv.y, 0., 1.), 1.5) * abs(dot(normalize(vN), vV)) * uOn * (.8 + .2 * sin(vUv.y * 30. + uTime * 8.)); gl_FragColor = vec4(vec3(.45,1.,.95) * a, a * .6); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    })
  );
  beam.position.y = -1.3;
  ship.add(beam);
  return {
    root, frame: { y: 1.35, fit: 3.3, wide: 3.3 },
    update(t, delta, act) {
      ship.position.y = 1.5 + wave(t, 1.4) * 0.1;
      ship.rotation.set(0.2 + wave(t, 0.9) * 0.05, 0, wave(t, 1.1) * 0.1);
      lamps.forEach((l, i) => l.scale.setScalar(0.65 + 0.7 * Math.pow(Math.max(0, wave(t, 4, -i * 0.52 * 2)), 2)));
      hello.rotation.z = wave(t, 5) * 0.3 * (0.35 + act) - 0.1;
      head.rotation.z = wave(t, 1.3) * 0.1;
      beam.material.uniforms.uOn.value = 0.35 + act * 0.5;
      beam.material.uniforms.uTime.value = t;
      face.update(delta, 0.7 + act * 0.5);
    },
  };
}

/** Shared by the sitting dragon and the long one that curls around things. Faces +z. */
export function dragonHead(parent: THREE.Object3D, scales: THREE.Material, belly: THREE.Material) {
  const head = joint(parent);
  const horn = hide({ a: '#fff0d0', b: '#c08a5a', wet: 0.5 });
  part(head, egg(0.4, 0.36, 0.42), scales);
  part(head, egg(0.27, 0.2, 0.36), scales, { at: [0, -0.08, 0.42] });
  const jaw = joint(head, { at: [0, -0.2, 0.2] });
  part(jaw, egg(0.22, 0.09, 0.36), belly, { at: [0, -0.02, 0.2] });
  for (const s of [-1, 1]) {
    part(head, spike(0.09, 0.55), horn, { at: [s * 0.2, 0.24, -0.16], turn: [-0.75, 0, s * -0.32] });
    part(head, egg(0.055, 0.045, 0.05), scales, { at: [s * 0.12, 0.06, 0.72] });
    part(head, blade(0.16, 0.42, 0.1, 1.3), belly, { at: [s * 0.34, 0.02, -0.1], turn: [-0.5, 0, s * -1.2] });
    part(head, egg(0.13, 0.08, 0.12), scales, { at: [s * 0.22, 0.31, 0.2], turn: [0, 0, s * -0.2] });
  }
  const face = new Face(head, [0, 0.14, 0.36], 0.21, { size: 0.105, mouth: 0, wrap: 0.75 });
  const fire = puffs(30, '#ffb060', { rise: 1.4, spread: 0.24, size: 150, speed: 1.3, k: 1.2 });
  fire.position.set(0, -0.12, 0.72);
  fire.rotation.x = Math.PI / 2;
  head.add(fire);
  return {
    head,
    update(t: number, delta: number, act: number) {
      jaw.rotation.x = 0.06 + act * 0.42;
      fire.run(t, act * 0.9);
      face.update(delta, 0.5);
    },
  };
}

const dragonSkins = () => ({
  scales: hide({ a: '#ff7a7a', b: '#7a1a6a', glow: CORAL, wet: 0.7 }),
  belly: hide({ a: '#ffd08a', b: '#e0703a', wet: 0.4 }),
  web: hide({ a: '#ffb347', b: '#c0306a', wet: 0.4 }),
});

function dragon(): Creature {
  const root = new THREE.Group();
  const { scales, belly, web } = dragonSkins();
  const body = joint(root);
  part(body, egg(0.72, 0.82, 0.68, -0.25, 0.05), scales, { at: [0, 0.8, 0] });
  part(body, egg(0.5, 0.66, 0.3, -0.2), belly, { at: [0, 0.76, 0.44] });
  part(body, limb([[0, 0.45, -0.4], [0.7, 0.18, -0.75], [1.35, 0.16, -0.2], [1.4, 0.2, 0.45], [1.0, 0.24, 0.8]], 0.36, 0.05, undefined, 50), scales);
  part(body, blade(0.2, 0.42, 0.05, 0.9), web, { at: [1.06, 0.22, 0.74], turn: [0.9, 0, 0.9] });
  for (const s of [-1, 1]) {
    part(body, egg(0.32, 0.3, 0.42), scales, { at: [s * 0.55, 0.3, 0.2] });
    part(body, egg(0.2, 0.13, 0.32), scales, { at: [s * 0.58, 0.12, 0.6] });
    part(body, limb([[s * 0.42, 1.12, 0.35], [s * 0.56, 0.86, 0.62], [s * 0.4, 0.74, 0.78]], 0.12, 0.09), scales);
  }
  const neck = joint(body, { at: [0, 1.35, 0.02] });
  part(neck, limb([[0, -0.25, 0], [0, 0.2, -0.04], [0, 0.62, 0.1]], 0.42, 0.27), scales);
  const top = joint(neck, { at: [0, 0.8, 0.14] });
  const face = dragonHead(top, scales, belly);
  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    part(i > 3 ? neck : body, spike(0.09 - Math.abs(t - 0.6) * 0.05, 0.3), web, i > 3 ? { at: [0, (t - 0.8) * 2.2 + 0.12, -0.32], turn: [-1.1, 0, 0] } : { at: [0, 0.45 + t * 1.25, -0.66 + t * 0.32 * t], turn: [-1.35 + t * 0.3, 0, 0] });
  }
  const wings = [-1, 1].map((s) => {
    const w = joint(body, { at: [s * 0.4, 1.25, -0.35] });
    part(w, limb([[0, 0, 0], [s * 0.45, 0.55, -0.1], [s * 1.05, 0.72, -0.15]], 0.085, 0.04), scales);
    for (const [turn, long, wide] of [[1.0, 1.12, 0.3], [1.5, 1.0, 0.32], [2.05, 0.8, 0.3]]) part(w, blade(wide, long, 0.02, 0.9), web, { at: [s * 0.25, 0.35, -0.12], turn: [0, 0, s * -turn] });
    return w;
  });
  return {
    root, frame: { y: 1.38, fit: 3.35, wide: 3.7 },
    update(t, delta, act) {
      const breath = wave(t, 1.5) * 0.015;
      body.scale.set(1 - breath, 1 + breath, 1 - breath);
      neck.rotation.set(wave(t, 0.9) * 0.05 + act * 0.1, wave(t, 0.6) * 0.25 * (1 - act), wave(t, 0.8) * 0.05);
      top.rotation.x = 0.1 - act * 0.05;
      wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.05 + wave(t, 1.2) * 0.07 + act * (0.28 + wave(t, 7) * 0.18)); });
      face.update(t, delta, act);
    },
  };
}

function unicorn(): Creature {
  const root = new THREE.Group();
  const coat = hide({ a: '#ffffff', b: '#a99ae6', wet: 0.45 });
  const mane = [hide({ a: '#ff9ad8', b: '#b03ab0', wet: 0.4 }), hide({ a: '#9a8aff', b: '#4a3ac0', wet: 0.4 }), hide({ a: '#6af0f0', b: '#1a7ac0', wet: 0.4 })];
  const hoof = hide({ a: '#ffc870', b: '#c06a2a', wet: 0.8 });
  const hornSkin = hide({ a: '#fff2b8', b: '#ffb347', glow: AMBER, wet: 1.2 });
  const body = joint(root, { at: [0, 0.95, 0] });
  part(body, egg(0.5, 0.5, 0.78, 0.05), coat, { at: [0, 0.05, -0.1] });
  const legs: THREE.Group[] = [];
  for (const z of [0.38, -0.56]) for (const s of [-1, 1]) {
    const leg = joint(body, { at: [s * 0.27, -0.15, z] });
    part(leg, limb([[0, 0, 0], [0, -0.36, 0.02], [0, -0.72, 0]], 0.18, 0.12), coat);
    part(leg, turned([[0.01, -0.1], [0.155, -0.1], [0.13, 0.06], [0.01, 0.07]]), hoof, { at: [0, -0.74, 0] });
    legs.push(leg);
  }
  const neck = joint(body, { at: [0, 0.25, 0.42] });
  part(neck, limb([[0, -0.2, -0.05], [0, 0.25, 0.12], [0, 0.66, 0.22]], 0.36, 0.24), coat);
  const head = joint(neck, { at: [0, 0.82, 0.3] });
  part(head, egg(0.33, 0.33, 0.36), coat);
  part(head, egg(0.21, 0.2, 0.28), hide({ a: '#ffd8e8', b: '#d99ad0', wet: 0.3 }), { at: [0, -0.13, 0.36] });
  for (const s of [-1, 1]) {
    part(head, blade(0.1, 0.32, 0.1), coat, { at: [s * 0.2, 0.24, -0.04], turn: [-0.1, 0, s * -0.35] });
    part(head, egg(0.02, 0.025, 0.02), flat('#6a3a6a'), { at: [s * 0.08, -0.08, 0.62] });
  }
  part(head, spike(0.1, 0.72, 22), hornSkin, { at: [0, 0.27, 0.16], turn: [0.35, 0, 0] });
  const tip = joint(head, { at: [0, 0.94, 0.4] });
  const spark = puffs(22, '#fff0b0', { rise: 0.5, spread: 0.35, size: 60, speed: 0.6, grow: 0 });
  tip.add(spark);
  const face = new Face(head, [0, 0.04, 0.33], 0.2, { size: 0.09, wrap: 0.8, drop: 1.5, mouth: 0 });
  const locks: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const s = i % 2 ? 1 : -1;
    locks.push(part(i < 3 ? head : neck, limb([[0, 0, 0], [s * 0.2, 0.02, -0.12], [s * 0.3, -0.24, -0.16], [s * 0.24, -0.46, -0.08]], 0.13, 0.03), mane[i % 3],
      { at: i < 3 ? [0, 0.3 - i * 0.05, 0.05 - i * 0.12] : [0, 0.95 - t * 0.95, 0.12 - t * 0.34] }));
  }
  part(head, limb([[0, 0.32, 0.06], [0.1, 0.36, 0.22], [0.16, 0.24, 0.32]], 0.1, 0.02), mane[0]);
  const tail = joint(body, { at: [0, 0.2, -0.82] });
  mane.forEach((m, i) => part(tail, limb([[0, 0, 0], [(i - 1) * 0.12, 0.05, -0.35], [(i - 1) * 0.2, -0.35, -0.5], [(i - 1) * 0.16, -0.72, -0.4]], 0.13, 0.03), m));
  root.rotation.y = -0.55;
  return {
    root, frame: { y: 1.62, fit: 3.95 },
    update(t, delta, act) {
      // A small rear on the back legs
      body.rotation.x = -act * 0.3 + wave(t, 1.3) * 0.012;
      body.position.y = 0.95 + act * 0.16;
      legs.forEach((l, i) => { l.rotation.x = i < 2 ? -act * (0.75 + wave(t, 6, i * 2) * 0.25) : act * 0.3; });
      neck.rotation.x = wave(t, 0.9) * 0.05 + act * 0.1;
      head.rotation.set(0.12 + wave(t, 1.1) * 0.05, 0.38 + wave(t, 0.5) * 0.14, 0);
      locks.forEach((l, i) => { l.rotation.z = wave(t, 1.6, i) * 0.09; });
      tail.rotation.y = wave(t, 2) * 0.3;
      spark.run(t, 0.5 + act * 0.5);
      face.update(delta, 0.6);
    },
  };
}

function ghoul(): Creature {
  const root = new THREE.Group();
  const body = joint(root);
  const sheet = hide({ a: '#d8fff4', b: '#4a4ab8', glow: TEAL, wet: 0.3 });
  part(body, turned([[0.68, 0.02], [0.72, 0.5], [0.7, 1.1], [0.62, 1.6], [0.36, 1.98], [0.01, 2.08]], (v, a) => {
    const low = ease(1.0, 0, v.y);
    const ruffle = Math.sin(a * 7) * low;
    v.x *= 1 + ruffle * 0.1; v.z *= 1 + ruffle * 0.1;
    v.y += Math.sin(a * 7 + 1.4) * 0.14 * ease(0.4, 0, v.y);
    return ease(-0.3, 1.8, v.y);
  }, 110, 50), sheet);
  const face = new Face(body, [0, 1.42, 0.62], 0.22, { size: 0.13, drop: 1.45, mouth: 1.1, wrap: 0.35 });
  for (const s of [-1, 1]) part(body, egg(0.09, 0.05, 0.03), hide({ a: '#ff9ad0', b: '#ff9ad0' }), { at: [s * 0.4, 1.22, 0.55], turn: [0, s * 0.6, 0] });
  const arms = [-1, 1].map((s) => {
    const arm = joint(body, { at: [s * 0.6, 1.05, 0.2] });
    part(arm, limb([[0, 0, 0], [s * 0.2, 0.02, 0.2], [s * 0.14, 0.14, 0.42]], 0.13, 0.09), sheet);
    return arm;
  });
  const leaf = part(body, blade(0.1, 0.3, 0.2), hide({ a: '#c4ff96', b: '#3fae58' }), { at: [0.02, 2.04, 0], turn: [0, 0, -0.5] });
  return {
    root, frame: { y: 1.12, fit: 2.8 },
    update(t, delta, act) {
      body.position.y = 0.08 + wave(t, 1.6) * 0.07 + act * Math.abs(wave(t, 5)) * 0.16;
      body.rotation.set(0, wave(t, 0.6) * 0.12, wave(t, 1.1) * 0.05);
      const s = 1 + wave(t, 1.6, 1) * 0.02;
      body.scale.set(1 / s, s, 1 / s);
      arms.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (wave(t, 1.4) * 0.1 + act * (0.4 + wave(t, 8) * 0.2)); });
      leaf.rotation.z = -0.5 + wave(t, 2) * 0.2;
      face.update(delta, 0.4 + act * 0.7);
    },
  };
}

function phoenix(): Creature {
  const root = new THREE.Group();
  const flame = hide({ a: '#ffc04a', b: '#e0354a', glow: AMBER, wet: 0.5 });
  const hot = hide({ a: '#fff0a0', b: '#ff8a2a', wet: 0.4 });
  const rose = hide({ a: '#ff7a8a', b: '#8a1a8a', wet: 0.5 });
  const body = joint(root, { at: [0, 1.35, 0] });
  part(body, egg(0.4, 0.54, 0.4, -0.15, -0.1), flame);
  part(body, egg(0.27, 0.38, 0.2), hot, { at: [0, -0.04, 0.24] });
  const head = joint(body, { at: [0, 0.66, 0.08] });
  part(head, egg(0.3, 0.29, 0.29), flame);
  part(head, spike(0.09, 0.24), hot, { at: [0, -0.04, 0.26], turn: [1.75, 0, 0] });
  for (let i = 0; i < 4; i++) part(head, blade(0.1, 0.5 - i * 0.06, 0.14), i % 2 ? hot : rose, { at: [0, 0.2, -0.04 - i * 0.05], turn: [-0.15 - i * 0.4, 0, (i - 1.5) * 0.12] });
  const face = new Face(head, [0, 0.06, 0.27], 0.13, { size: 0.07, mouth: 0, wrap: 0.6 });
  const wings = [-1, 1].map((s) => {
    const w = joint(body, { at: [s * 0.32, 0.2, -0.04] });
    for (let i = 0; i < 7; i++) {
      const long = 1.3 - i * 0.11;
      part(w, blade(0.17, long, 0.1, 1.5), [rose, flame, hot][i % 3 === 0 ? 0 : i % 3], { at: [s * i * 0.02, -i * 0.05, -0.03 * i], turn: [0, 0, s * -(0.75 + i * 0.24)] });
    }
    return w;
  });
  const tail: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) tail.push(part(body, blade(0.15, 1.35 - Math.abs(i - 2) * 0.2, 0.12, 1.6), [rose, flame, hot, flame, rose][i], { at: [0, -0.36, -0.16], turn: [Math.PI - 0.25, 0, (i - 2) * 0.22] }));
  const embers = puffs(34, '#ffb45a', { rise: 2.3, spread: 0.9, size: 50, speed: 0.35, grow: 0, k: 1.2 });
  embers.position.y = 0.2;
  root.add(embers);
  return {
    root, frame: { y: 1.42, fit: 3.3, wide: 3.0 },
    update(t, delta, act) {
      const speed = 2.6 + act * 3;
      const beat = wave(t, speed);
      body.position.y = 1.35 - beat * 0.07 + act * 0.1;
      wings.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (0.12 + beat * (0.18 + act * 0.2)); w.rotation.y = (i ? -1 : 1) * beat * 0.15; });
      tail.forEach((f, i) => { f.rotation.z = (i - 2) * (0.22 + act * 0.08) + wave(t, 1.7, i) * 0.05; });
      head.rotation.set(wave(t, 1.2) * 0.05, wave(t, 0.6) * 0.3 * (1 - act), 0);
      embers.run(t, 0.55 + act * 0.45);
      face.update(delta, 0.5);
    },
  };
}

/** Five people at the foot of the mountains, all different, all looking up. */
function climbers(): Creature {
  const root = new THREE.Group();
  const people: { face: Face; body: THREE.Group; head: THREE.Group; arm: THREE.Group; seed: number }[] = [];
  const cast: [string, string, string, string, number][] = [
    ['#ffcf9f', '#00c8d8', '#0a4a7a', '#3a2018', 1], ['#8a5236', '#ffb347', '#b0501a', '#1a0f14', 1.12], ['#c98a5a', '#b388ff', '#4a2a9a', '#2a1512', 0.94], ['#f0b888', '#ff6b6b', '#8a1f4a', '#d8d4e8', 1.05], ['#6a3a26', '#6ae0a0', '#14605a', '#120a10', 0.98],
  ];
  cast.forEach(([tone, light, dark, hairColor, tall], i) => {
    const person = joint(root, { at: [(i - 2) * 0.92, 0, i % 2 ? 0.25 : -0.1], size: tall });
    const skinTone = hide({ a: tone, b: tone, wet: 0.2 });
    const coat = hide({ a: light, b: dark, wet: 0.15 });
    const hair = hide({ a: hairColor, b: hairColor, wet: 0.4 });
    const boots = hide({ a: '#7a4a3a', b: '#2a1420' });
    for (const s of [-1, 1]) part(person, limb([[s * 0.12, 0.6, 0], [s * 0.13, 0.3, 0], [s * 0.13, 0.05, 0.03]], 0.12, 0.11), boots);
    const body = joint(person, { at: [0, 0.55, 0] });
    part(body, egg(0.32, 0.42, 0.27, -0.2), coat, { at: [0, 0.32, 0] });
    part(body, new RoundedBoxGeometry(0.44, 0.56, 0.26, 4, 0.1), hideFlat(dark), { at: [0, 0.4, -0.3] });
    part(body, sculpt(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 16), () => 0.8), coat, { at: [0, 0.74, -0.3], turn: [0, 0, Math.PI / 2] });
    const head = joint(body, { at: [0, 0.96, 0.02] });
    part(head, egg(0.28, 0.29, 0.27), skinTone);
    if (i % 2 === 0) part(head, sculpt(new THREE.SphereGeometry(0.31, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.52), (v) => 0.3 + v.y), coat, { at: [0, 0.05, -0.01], turn: [-0.2, 0, 0] });
    else part(head, sculpt(new THREE.SphereGeometry(0.31, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.6), () => 0.6), hair, { turn: [-0.55, 0, 0] });
    if (i === 1 || i === 3) part(head, egg(0.13, 0.13), hair, { at: [0, 0.3, -0.16] });
    if (i === 4) part(head, egg(0.2, 0.32, 0.16), hair, { at: [0, -0.1, -0.2] });
    const face = new Face(head, [0, 0.02, 0.27], 0.1, { size: 0.05 });
    const arm = joint(body, { at: [i % 2 ? 0.26 : -0.26, 0.5, 0] });
    const s = i % 2 ? 1 : -1;
    part(arm, limb([[0, 0, 0], [s * 0.14, -0.2, 0.06], [s * 0.12, -0.4, 0.12]], 0.09, 0.07), coat);
    part(arm, egg(0.075, 0.075), skinTone, { at: [s * 0.12, -0.44, 0.14] });
    part(body, limb([[-s * 0.26, 0.5, 0], [-s * 0.38, 0.3, 0.06], [-s * 0.34, 0.1, 0.14]], 0.09, 0.07), coat);
    people.push({ face, body, head, arm, seed: i * 1.7 });
  });
  // Backs to us, faces turned up to the peaks
  root.rotation.y = Math.PI;
  return {
    root, frame: { y: 1.1, fit: 2.45, wide: 5.1 },
    update(t, delta, act) {
      people.forEach(({ face, body, head, arm, seed }, i) => {
        body.rotation.z = wave(t, 1.1, seed) * 0.03;
        head.rotation.set(-0.32, wave(t, 0.4, seed) * 0.5 + (i - 2) * -0.12, 0);
        face.update(delta, 0.6);
        const up = i === 3 ? 1 : act;
        arm.rotation.set(-up * 1.9, 0, wave(t, 2, seed) * 0.1);
      });
    },
  };
}

const BUILD: Record<CreatureId, () => Creature> = { monkey, monk, coffee, sage, fairy, elf, ufo, dragon, unicorn, ghoul, phoenix, climbers };
export const create = (id: CreatureId) => BUILD[id]();

/**
 * A long dragon whose body follows a path, for curling around a card or crossing the sky.
 * Points run from tail to head.
 */
export function serpent(points: V3[], thick: number, side = 1) {
  const root = new THREE.Group();
  const { scales, belly, web } = dragonSkins();
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
  const long = Math.round(curve.getLength() / thick * 3);
  part(root, limb(points, thick, thick, (t) => thick * (0.12 + 0.88 * ease(0, 0.45, t)) * (1 - 0.3 * ease(0.86, 1, t)), Math.min(420, long * 2), 18), scales);
  const spikes: THREE.Mesh[] = [];
  const n = Math.min(70, Math.round(long / 3.2));
  const normal = new THREE.Vector3();
  for (let i = 2; i < n; i++) {
    const t = i / n;
    const at = curve.getPointAt(t);
    const along = curve.getTangentAt(t);
    normal.set(-along.y * side, along.x * side, 0).normalize();
    const size = thick * (0.3 + 0.7 * ease(0, 0.4, t));
    const s = part(root, spike(size * 0.34, size * 1.0), web, { at: [at.x + normal.x * size * 0.8, at.y + normal.y * size * 0.8, at.z] });
    s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal.clone().addScaledVector(along, -0.5).normalize());
    spikes.push(s);
  }
  const end = joint(root, { at: points[points.length - 1], size: thick * 3.1 });
  const head = dragonHead(end, scales, belly);
  return {
    root, head: end,
    update(t: number, delta: number, act: number) {
      spikes.forEach((s, i) => s.scale.setScalar(1 + 0.22 * Math.max(0, wave(t, 2.2, -i * 0.35))));
      head.update(t, delta, act);
    },
  };
}
