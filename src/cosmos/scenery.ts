import * as THREE from 'three';
import { NOISE_GLSL, sculpt } from '../story/fungi';
import { blade, flat, hide, joint, limb, part, puffs, rand, turned } from './parts';

/** Landmarks from the four games, shared by the hero and the glass globes. */

/** A CSS colour as a GLSL constant, in the light the shaders work in. */
export const glsl = (hex: string, k = 1) => {
  const c = new THREE.Color(hex).multiplyScalar(k);
  return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
};
/** Lets one material work both inside and outside the hero's own tone mapping. */
const FINISH = '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n';

/** Orbital Horizon: a banded planet with rings. */
export function planet() {
  const root = new THREE.Group();
  root.name = 'planet';
  const tilt = joint(root);
  tilt.rotation.set(0.5, 0, -0.38);
  part(tilt, new THREE.SphereGeometry(5, 48, 36), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ vP = position / 5.; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `${NOISE_GLSL} varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ float n = vnoise(vec2(atan(vP.z, vP.x) * 2., vP.y * 4.)); float b = sin(vP.y * 11. + n * 1.8) * .5 + .5;
      vec3 c = mix(${glsl('#1fb8e8')}, ${glsl('#7af5e4')}, b); c = mix(c, ${glsl('#ffb0d8')}, smoothstep(.72, .95, sin(vP.y * 6. + 1.5 + n) * .5 + .5) * .8);
      float l = clamp(dot(normalize(vN), normalize(vec3(.55,.3,.65))) * .6 + .45, 0., 1.); c = mix(c * ${glsl('#6a4ae0')} * 1.5, c, l); c += ${glsl('#9ff6ff')} * pow(1. - clamp(dot(normalize(vN), vV), 0., 1.), 2.6) * .7;
      gl_FragColor = vec4(c, 1.);${FINISH}}`,
  }));
  part(tilt, new THREE.RingGeometry(6.3, 9.6, 90, 1), new THREE.ShaderMaterial({
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 vP; void main(){ float r = (length(vP.xy) - 6.3) / 3.3; float a = (.45 + .4 * sin(r * 26.) ) * smoothstep(0., .06, r) * smoothstep(1., .9, r) * step(.07, abs(r - .58)); gl_FragColor = vec4(mix(${glsl('#ffd08a')}, ${glsl('#ff8ad0')}, r), a);${FINISH}}`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
  }), { turn: [Math.PI / 2, 0, 0] });
  return root;
}

export function satellite() {
  const root = new THREE.Group();
  const shell = hide({ a: '#ffffff', b: '#8a90d8', wet: 1.2 });
  const panel = hide({ a: '#3ad8ff', b: '#2a4ae0', glow: '#30f0ff', wet: 1.4 });
  const gold = hide({ a: '#ffd27a', b: '#e0703a', wet: 1 });
  part(root, turned([[0.01, -0.55], [0.3, -0.5], [0.34, 0.35], [0.2, 0.52], [0.01, 0.55]]), shell);
  part(root, turned([[0.01, 0], [0.42, 0.18], [0.45, 0.2], [0.4, 0.2], [0.01, 0.05]]), gold, { at: [0, 0.55, 0] });
  part(root, new THREE.SphereGeometry(0.07, 14, 12), flat('#ff6b6b', 1.5), { at: [0, 0.85, 0] });
  for (const s of [-1, 1]) {
    part(root, limb([[s * 0.3, 0, 0], [s * 0.6, 0, 0]], 0.045), shell);
    for (const i of [0, 1]) part(root, sculpt(new THREE.BoxGeometry(0.62, 0.66, 0.05), (v) => 0.5 + v.x), panel, { at: [s * (0.92 + i * 0.7), 0, 0] });
  }
  return root;
}

/** The Summit Window: ridged rock under rose-lit snow. */
export function mountain(height: number, seed: number) {
  const r = height * 0.92;
  const shape = sculpt(new THREE.ConeGeometry(r, height, 120, 40, true), (v, angle) => {
    const t = v.y / height + 0.5;
    const ridge = Math.abs(Math.sin(angle * 2.5 + seed)) * 0.34 + Math.abs(Math.sin(angle * 6 + seed * 3 + t * 3)) * 0.16 + Math.abs(Math.sin(angle * 14 + seed + t * 7)) * 0.07;
    const k = (0.72 + ridge) * (1 - 0.25 * Math.sin(t * Math.PI));
    v.x *= k;
    v.z *= k;
    v.y += height / 2 + (Math.sin(angle * 9 + seed) * 0.02 + Math.sin(angle * 4 + t * 12) * 0.018) * height * (1 - t);
    return t;
  });
  return new THREE.Mesh(shape, new THREE.ShaderMaterial({
    vertexShader: 'attribute float tone; varying float vT; varying vec3 vN; varying vec3 vP; void main(){ vT = tone; vP = position; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `${NOISE_GLSL} varying float vT; varying vec3 vN; varying vec3 vP; void main(){ vec3 N = normalize(vN); float n = fbm(vP.xy * ${(9 / height).toFixed(2)}); float sun = smoothstep(-.25, .75, dot(N, normalize(vec3(.8,.35,.25))));
      vec3 rock = mix(${glsl('#4a35b8')}, ${glsl('#d8649c')}, sun), snow = mix(${glsl('#7f8cff')}, ${glsl('#ffe6dc')}, sun);
      vec3 c = mix(rock, snow, smoothstep(.52, .58, vT + (n - .5) * .8 + N.y * .1)); c = mix(${glsl('#d070c8')}, c, smoothstep(.12, .5, vT)); gl_FragColor = vec4(c, 1.);${FINISH}}`,
  }));
}

/** A little fir under snow. */
export const fir = () => turned([[0.01, 1.7], [0.3, 1.2], [0.17, 1.16], [0.44, 0.68], [0.24, 0.63], [0.58, 0.12], [0.01, 0.1]], (v) => { const low = v.y % 0.52; return 0.25 + low * 1.5; }, 18, 36);

/** The Aurevia Launch: a rocket on its pad. */
export function rocket() {
  const root = new THREE.Group();
  const shell = hide({ a: '#ffffff', b: '#c49ae0', wet: 1.1 });
  const coral = hide({ a: '#ff7a5e', b: '#c02a6a', wet: 1 });
  const steel = hide({ a: '#ffd9a0', b: '#c0507a', wet: 0.8 });
  const ship = joint(root, { at: [0, 0.45, 0] });
  part(ship, turned([[0.01, 0], [0.42, 0.05], [0.6, 0.8], [0.66, 2.1], [0.52, 3.4], [0.3, 4.15]]), shell);
  part(ship, turned([[0.44, 3.72], [0.3, 4.22], [0.12, 4.7], [0.01, 4.85]]), coral);
  for (const y of [0.75, 2.75]) part(ship, sculpt(new THREE.TorusGeometry(y < 1 ? 0.6 : 0.62, 0.07, 14, 48), () => 0.8), coral, { at: [0, y, 0], turn: [Math.PI / 2, 0, 0] });
  part(ship, sculpt(new THREE.TorusGeometry(0.25, 0.06, 14, 36), () => 0.8), steel, { at: [0, 2.05, 0.62] });
  part(ship, new THREE.SphereGeometry(0.22, 24, 18), flat('#5af0ff', 1.1), { at: [0, 2.05, 0.6], size: [1, 1, 0.4] });
  for (let i = 0; i < 4; i++) part(joint(ship, { turn: [0, i * Math.PI / 2 + 0.6, 0] }), blade(0.42, 1.5, 0.05, 1.1), coral, { at: [0, -0.35, 0.62], turn: [0.32, 0, 0], size: [0.35, 1, 1.4] });
  part(root, turned([[0.01, 0.3], [1.5, 0.3], [1.65, 0.12], [1.8, -0.7], [0.01, -0.7]]), steel);
  const lamps = Array.from({ length: 10 }, (_, i) => part(root, new THREE.SphereGeometry(0.08, 12, 10), flat('#ffd27a', 1.6), { at: [Math.cos(i * 0.628) * 1.55, 0.3, Math.sin(i * 0.628) * 1.55] }));
  const tower = joint(root, { at: [1.35, 0.2, -0.5] });
  for (const x of [0, 0.5]) part(tower, limb([[x, 0, 0], [x, 2, 0], [x, 4.3, 0]], 0.055), steel);
  for (let i = 0; i < 7; i++) part(tower, limb([[i % 2 ? 0.5 : 0, 0.2 + i * 0.58, 0], [i % 2 ? 0 : 0.5, 0.78 + i * 0.58, 0]], 0.035, 0.035, undefined, 6, 8), coral);
  for (const y of [1.6, 3.3]) part(tower, limb([[0, y, 0], [-0.4, y, 0.2], [-0.8, y - 0.02, 0.35]], 0.05), steel);
  const steam = puffs(34, '#ffe6f0', { rise: 1.5, spread: 1.7, size: 330, speed: 0.22 });
  steam.position.y = 0.1;
  root.add(steam);
  return {
    root, ship,
    update(t: number, lift = 0) {
      steam.run(t, 0.32 + lift * 0.6);
      lamps.forEach((l, i) => l.scale.setScalar(0.7 + 0.8 * Math.max(0, Math.sin(t * 3 - i * 0.628))));
      ship.position.y = 0.45 + lift;
    },
  };
}

/** Tree of Life: a small glowing tree. */
export function crown() {
  const root = new THREE.Group();
  const bark = hide({ a: '#ffb070', b: '#7a2a5a', glow: '#ffb347', wet: 0.2 });
  const leaves = [hide({ a: '#5af0c0', b: '#0c7a80', wet: 0.35 }), hide({ a: '#ffc45a', b: '#e0563a', wet: 0.35 }), hide({ a: '#c49aff', b: '#5a3ad0', wet: 0.35 })];
  part(root, limb([[0, -0.3, 0], [0.15, 1.4, 0], [-0.1, 2.8, 0], [0, 3.8, 0]], 0.5, 0.2), bark);
  ([[0, 4.7, 0, 1.25, 0], [-1.3, 3.9, 0.2, 0.95, 1], [1.35, 4.0, 0.1, 1.0, 0], [0.55, 5.4, -0.3, 0.8, 2], [-0.8, 5.2, 0.1, 0.75, 0], [0.2, 3.9, 0.9, 0.7, 1]] as const).forEach(([x, y, z, r, kind], i) => {
    part(root, limb([[0, 2.2, 0], [x * 0.5, (2.2 + y) / 2, z * 0.5], [x, y, z]], 0.16, 0.06), bark);
    part(root, sculpt(new THREE.SphereGeometry(r, 40, 30), (v) => { const n = v.clone().normalize(); const l = Math.sin(n.x * 6 + i) * Math.sin(n.y * 7) * Math.sin(n.z * 6 + i); v.multiplyScalar(1 + l * 0.18); v.y *= 0.78; return 0.4 + n.y * 0.45 + l * 0.35 + rand(i) * 0.1; }), leaves[kind], { at: [x, y, z] });
  });
  return root;
}
