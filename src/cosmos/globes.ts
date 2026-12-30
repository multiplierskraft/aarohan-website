import * as THREE from 'three';
import { ease, forestShape, NOISE_GLSL, sculpt } from '../story/fungi';
import { create, Creature, CreatureId } from './creatures';
import { hide, joint, lerp, part, puffs, rand, spike } from './parts';
import { crown, fir, glsl, mountain, planet, rocket } from './scenery';

/** A game world in a glass globe, one for each reason in "Why gamification?". */
export type GlobeId = 'globe_orbit' | 'globe_summit' | 'globe_grove' | 'globe_launch';

const R = 1.6;

interface Inside {
  sky: [string, string, string];
  ground: [string, string];
  /** Fills the globe and returns what moves. */
  fill(root: THREE.Group): (t: number, delta: number, act: number) => void;
}

const guide = (root: THREE.Group, id: CreatureId, size: number, x: number, y: number, z: number) => {
  const holder = joint(root, { at: [x, y, z], size });
  const creature = create(id);
  holder.add(creature.root);
  return { holder, creature };
};
/** Small things standing around the edge, clear of the guide in the middle. */
const around = (root: THREE.Group, count: number, seed: number, make: (i: number) => THREE.Mesh, size: [number, number], back = 0.2) => {
  const all: THREE.Mesh[] = [];
  for (let i = 0; all.length < count && i < count * 9; i++) {
    const a = rand(i + seed) * Math.PI * 2;
    const r = 0.7 + rand(i + seed + 0.4) * 0.65;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (z > back && Math.abs(x) < 0.75) continue;
    const thing = make(all.length);
    thing.position.set(x, level(x, z) - 0.02, z);
    thing.rotation.set((rand(i + 5) - 0.5) * 0.3, rand(i) * 6, (rand(i + 6) - 0.5) * 0.3);
    thing.scale.setScalar(lerp(size[0], size[1], rand(i + seed + 0.8)));
    root.add(thing);
    all.push(thing);
  }
  return all;
};
const level = (x: number, z: number) => -0.72 + 0.07 * Math.sin(x * 3 + 1) * Math.cos(z * 2.6) + 0.16 * ease(0.7, 1.4, Math.hypot(x, z));

const WORLDS: Record<GlobeId, Inside> = {
  globe_orbit: {
    sky: ['#19d3f0', '#3a5cf0', '#1a2aa8'], ground: ['#6aa8ff', '#2340b0'],
    fill(root) {
      const { holder, creature } = guide(root, 'monkey', 0.52, 0, -0.72, 0.25);
      const far = planet();
      far.scale.setScalar(0.085);
      far.position.set(0.84, 0.62, -0.7);
      far.rotation.x = 0.35;
      root.add(far);
      const ice = hide({ a: '#7af0ff', b: '#4a5af0', glow: '#30f0ff', wet: 0.8 });
      around(root, 13, 3, () => new THREE.Mesh(spike(0.3, 1.5), ice), [0.16, 0.5]);
      return (t, delta, act) => {
        creature.update(t, delta, act);
        holder.position.y = -0.72 + act * 0.12;
        far.rotation.y = t * 0.1;
      };
    },
  },
  globe_summit: {
    sky: ['#ffc48a', '#f26ab0', '#6a45d8'], ground: ['#ffffff', '#8f9cf5'],
    fill(root) {
      const { holder, creature } = guide(root, 'monk', 0.5, 0, -0.62, 0.3);
      for (const [x, z, h, seed] of [[-0.62, -0.75, 1.75, 1], [0.6, -0.9, 1.3, 5]]) {
        const peak = mountain(h, seed);
        peak.position.set(x, -0.95, z);
        // Keep the foot of the mountain inside the glass.
        const p = peak.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const wx = p.getX(i) + x, wy = p.getY(i) - 0.95, wz = p.getZ(i) + z;
          const most = Math.sqrt(Math.max(0, R * R * 0.93 - wy * wy)), r = Math.hypot(wx, wz);
          if (r > most) p.setXYZ(i, (wx * most) / r - x, p.getY(i), (wz * most) / r - z);
        }
        root.add(peak);
      }
      const wood = hide({ a: '#ffffff', b: '#1c6aa8', wet: 0.2 });
      const shape = fir();
      around(root, 9, 12, () => new THREE.Mesh(shape, wood), [0.16, 0.36]);
      const snow = puffs(60, '#ffffff', { rise: -2.3, spread: 1.15, size: 34, speed: 0.13, grow: 0 });
      snow.position.y = 1.35;
      root.add(snow);
      return (t, delta, act) => {
        // Tips right over, and always comes back up.
        const roll = act * (Math.sin(t * 2.6) * 0.62);
        holder.rotation.z = roll;
        holder.position.set(-roll * 0.3, -0.62 + Math.abs(roll) * 0.12, 0.3);
        creature.update(t, delta, act * 0.3);
        snow.run(t + act * 2, 0.8);
      };
    },
  },
  globe_grove: {
    sky: ['#ffd27a', '#1fc7a8', '#0c4f8a'], ground: ['#3fc592', '#0b5a5e'],
    fill(root) {
      const { creature } = guide(root, 'sage', 0.44, 0, -0.72, 0.1);
      const caps = [['#ff6f58', '#ffd0a0', 0], ['#6a7cf5', '#9ad0ff', 1], ['#ffa53a', '#fff0b0', 2], ['#e8508a', '#ffd0e8', 0]].map(([a, glow, kind]) => [hide({ a: a as string, b: '#7a3a6a', glow: glow as string, glowK: 1.3, gills: 1, spots: kind === 1 ? 0 : 2.4, wet: 0.3 }), forestShape(kind as 0 | 1 | 2, 18, 12)] as const);
      const crowd = around(root, 17, 21, (i) => new THREE.Mesh(caps[i % 4][1], caps[i % 4][0]), [0.07, 0.24], 0.35);
      const tree = crown();
      tree.scale.setScalar(0.3);
      tree.position.set(-0.85, -0.72, -0.75);
      root.add(tree);
      const motes = puffs(40, '#fff0a8', { rise: 2, spread: 1.0, size: 30, speed: 0.12, grow: 0 });
      motes.position.y = -0.8;
      root.add(motes);
      return (t, delta, act) => {
        creature.update(t, delta, act);
        // The whole grove leans in to listen.
        crowd.forEach((c, i) => { c.rotation.z = Math.sin(t * 1.3 + i) * 0.06 - act * Math.sign(c.position.x) * -0.34; c.scale.y = c.scale.x * (1 + act * 0.18 * Math.sin(t * 6 + i)); });
        motes.run(t, 0.6 + act * 0.4);
      };
    },
  },
  globe_launch: {
    sky: ['#ffd98a', '#ff7f6a', '#c23a9a'], ground: ['#ffa070', '#a8305e'],
    fill(root) {
      const { creature } = guide(root, 'coffee', 0.4, -0.38, -0.7, 0.55);
      const ship = rocket();
      ship.root.scale.setScalar(0.36);
      ship.root.position.set(0.55, -0.68, -0.45);
      root.add(ship.root);
      const caps = hide({ a: '#ffe0a0', b: '#c0406a', glow: '#fff0c0', gills: 1, wet: 0.3 });
      const shape = forestShape(0, 22, 14);
      around(root, 8, 33, () => new THREE.Mesh(shape, caps), [0.06, 0.13]);
      const flame = puffs(26, '#ffe08a', { rise: -0.75, spread: 0.12, size: 80, speed: 1.6, k: 1.4 });
      root.add(flame);
      return (t, delta, act) => {
        creature.update(t, delta, act);
        const lift = act * (1.05 + Math.sin(t * 1.8) * 0.18);
        ship.update(t, lift);
        flame.position.set(0.55, -0.45 + lift * 0.36, -0.42);
        flame.run(t, act);
      };
    },
  },
};

function globe(id: GlobeId): Creature {
  const world = WORLDS[id];
  const root = new THREE.Group();
  const [low, mid, top] = world.sky;
  // The far wall of the globe is that world's sky.
  part(root, new THREE.SphereGeometry(R, 64, 48), new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${NOISE_GLSL} varying vec3 vP; void main(){ float y = vP.y / ${R.toFixed(1)}; vec3 c = mix(${glsl(low)}, ${glsl(mid)}, smoothstep(-.42, .12, y)); c = mix(c, ${glsl(top)}, smoothstep(.1, .9, y));
      float n = fbm(vP.xy * vec2(1.1, 2.4) + 3.); c += ${glsl(low)} * smoothstep(.5, .8, n) * .35;
      vec2 g = vP.xy * 7.; vec2 id = floor(g), o = hash22(id); c += smoothstep(.10, .02, length(fract(g) - .25 - o * .5)) * step(.72, hash21(id + 3.)) * smoothstep(.0, .6, y) * .9;
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`,
  }));
  part(root, sculpt(new THREE.SphereGeometry(R * 0.985, 64, 44), (v) => {
    const land = level(v.x, v.z);
    const wall = v.y > land;
    if (wall) { const r = Math.hypot(v.x, v.z); const edge = Math.sqrt(Math.max(0, R * R * 0.97 - land * land)); if (r > edge) { v.x *= edge / r; v.z *= edge / r; } v.y = level(v.x, v.z); }
    return wall ? 0.75 + 0.25 * Math.sin(v.x * 5) * Math.sin(v.z * 6) : ease(-R, -0.6, v.y) * 0.5;
  }), hide({ a: world.ground[0], b: world.ground[1], wet: 0.25 }));
  const update = world.fill(root);
  // The glass: clear in the middle, bright at the rim, with a window's reflection.
  const glass = part(root, new THREE.SphereGeometry(R * 1.015, 64, 48), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 v = modelViewMatrix * vec4(position,1.); vV = normalize(-v.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * v; }',
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ vec3 n = normalize(vN); float f = 1. - clamp(dot(n, vV), 0., 1.); float rim = pow(f, 3.2);
      vec2 q = n.xy; float r = length(q), a = atan(q.y, q.x); float arc = smoothstep(.70, .74, r) * smoothstep(.87, .83, r) * smoothstep(.55, .45, abs(a - 2.25)); float dot2 = smoothstep(.055, .035, length(q - vec2(-.12, .82)));
      float low = smoothstep(.80, .83, r) * smoothstep(.90, .87, r) * smoothstep(.42, .3, abs(a + .75)) * .5;
      vec3 c = mix(${glsl(top)} * 1.4 + .25, vec3(1.), .55); float shine = arc * .72 + dot2 * .8 + low; float s = clamp(rim * .8 + shine, 0., 1.); gl_FragColor = vec4(mix(c, vec3(1.), shine) * s, s); }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  }));
  glass.renderOrder = 5;
  return {
    root, frame: { y: 0, fit: 3.7, wide: 3.7 },
    update(t, delta, act) {
      root.position.y = Math.sin(t * 0.8) * 0.05;
      update(t, delta, act);
    },
  };
}

export const make = (id: CreatureId | GlobeId): Creature => (id.startsWith('globe_') ? globe(id as GlobeId) : create(id as CreatureId));
