import * as THREE from 'three';
import { ease, lathe, sculpt, skin, Skin } from '../story/fungi';

/** Building blocks shared by every creature. */
export type V3 = [number, number, number];
export const v3 = (p: V3) => new THREE.Vector3(...p);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rand = (seed: number) => {
  const s = Math.sin(seed * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export interface Place { at?: V3; turn?: V3; size?: V3 | number }

export function place<T extends THREE.Object3D>(parent: THREE.Object3D, child: T, { at, turn, size }: Place = {}): T {
  if (at) child.position.set(...at);
  if (turn) child.rotation.set(...turn);
  if (typeof size === 'number') child.scale.setScalar(size);
  else if (size) child.scale.set(...size);
  parent.add(child);
  return child;
}

export const joint = (parent: THREE.Object3D, options: Place = {}) => place(parent, new THREE.Group(), options);
export const part = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, options: Place = {}) =>
  place(parent, new THREE.Mesh(geometry, material), options);

/** The grove's living skin, fully awake. */
export const hide = (options: Skin) => {
  const material = skin(options);
  material.uniforms.uLife.value = 1;
  return material;
};
export const flat = (color: string, k = 1) => {
  const material = new THREE.MeshBasicMaterial({ toneMapped: false });
  material.color.set(color).multiplyScalar(k);
  return material;
};

/** An egg: `top` narrows or widens the upper half, `low` the lower. */
export const egg = (rx: number, ry: number, rz = rx, top = 0, low = 0) =>
  sculpt(new THREE.SphereGeometry(1, 48, 36), (v) => {
    const y = v.y;
    const k = 1 + (y > 0 ? top * y * y : low * y * y);
    v.set(v.x * rx * k, y * ry, v.z * rz * k);
    return ease(-1, 0.8, y);
  });

export const turned = (points: [number, number][], tone?: (v: THREE.Vector3, angle: number) => number, around = 56, along = 44) => {
  const ys = points.map((p) => p[1]);
  const low = Math.min(...ys);
  const high = Math.max(...ys);
  return sculpt(lathe(points, around, along), tone ?? ((v) => ease(low, high, v.y)));
};

/** A tapering limb through a few points, rounded at both ends. */
export function limb(points: V3[], from: number, to = from, bend?: (t: number) => number, rings = 26, sides = 14) {
  const curve = new THREE.CatmullRomCurve3(points.map(v3));
  const cap = 5;
  const total = rings + cap * 2;
  const geometry = new THREE.TubeGeometry(curve, total, 1, sides, false);
  const p = geometry.attributes.position;
  const centre = new THREE.Vector3();
  const along = new THREE.Vector3();
  const v = new THREE.Vector3();
  const tone = new Float32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const ring = Math.floor(i / (sides + 1));
    const t = Math.max(0, Math.min(1, (ring - cap) / rings));
    curve.getPointAt(ring / total, centre);
    v.fromBufferAttribute(p, i).sub(centre);
    curve.getPointAt(t, centre);
    curve.getTangentAt(t, along);
    v.addScaledVector(along, -v.dot(along)).normalize();
    // The first and last few rings close into a half ball, like a fingertip.
    const past = ring < cap ? (ring - cap) / cap : ring > total - cap ? (ring - total + cap) / cap : 0;
    const r = bend ? bend(t) : lerp(from, to, t);
    centre.addScaledVector(along, Math.sin((past * Math.PI) / 2) * r);
    v.multiplyScalar(r * Math.max(0.002, Math.cos((past * Math.PI) / 2))).add(centre);
    p.setXYZ(i, v.x, v.y, v.z);
    tone[i] = 0.35 + 0.6 * t;
  }
  geometry.setAttribute('tone', new THREE.BufferAttribute(tone, 1));
  geometry.computeVertexNormals();
  return geometry;
}

/** A leaf, feather, wing or ear: flat, pointed, and slightly cupped. Grows along +y. */
export const blade = (width: number, length: number, cup = 0.15, point = 1.2) =>
  sculpt(new THREE.SphereGeometry(1, 26, 26), (v) => {
    const t = v.y * 0.5 + 0.5;
    const w = Math.sin(Math.PI * Math.pow(t, 1 / point)) * width;
    const r = Math.hypot(v.x, v.z) || 1;
    v.set((v.x / r) * w * Math.min(1, r * 1.2), t * length, (v.z / r) * 0.045 * width * 2 + cup * t * t * length);
    return 0.2 + t * 0.8;
  });

export const spike = (radius: number, height: number, twist = 0) =>
  sculpt(new THREE.ConeGeometry(radius, height, 20, 22), (v, angle) => {
    const t = v.y / height + 0.5;
    v.y += height / 2;
    const groove = twist ? 1 + 0.12 * Math.sin(angle + t * twist) : 1;
    v.x *= groove;
    v.z *= groove;
    return 0.25 + 0.75 * t;
  });

export class Face {
  private lids: THREE.Group[] = [];
  private mouth: THREE.Mesh;
  private blinkAt = 1 + Math.random() * 3;
  private size: number;

  /** Eyes and mouth sit on a surface facing +z, `gap` either side of the middle. */
  constructor(parent: THREE.Object3D, at: V3, gap: number, { size = gap * 0.5, eye = '#0c0718', mouth = 1, wrap = 0.35, drop = 1.05 }: { size?: number; eye?: string; mouth?: number; wrap?: number; drop?: number } = {}) {
    this.size = size;
    const dark = flat(eye);
    const shine = flat('#ffffff');
    const ball = new THREE.SphereGeometry(1, 20, 16);
    for (const side of [-1, 1]) {
      const lid = joint(parent, { at: [at[0] + side * gap, at[1], at[2] - gap * wrap * 0.5], turn: [0, side * wrap, 0] });
      part(lid, ball, dark, { size: [size, size * 1.28, size * 0.5] });
      part(lid, ball, shine, { size: size * 0.32, at: [-size * 0.28, size * 0.5, size * 0.4] });
      part(lid, ball, shine, { size: size * 0.15, at: [size * 0.34, -size * 0.4, size * 0.42] });
      this.lids.push(lid);
    }
    this.mouth = part(parent, ball, flat('#1a0613'), { at: [at[0], at[1] - gap * drop, at[2] + 0.01] });
    this.mouth.visible = mouth > 0;
    this.mouth.userData.size = mouth * size;
  }

  update(delta: number, joy: number, talk = 0) {
    this.blinkAt -= delta;
    if (this.blinkAt < -0.13) this.blinkAt = 2 + Math.random() * 4;
    const open = this.blinkAt < 0 ? 0.1 : 1;
    for (const lid of this.lids) lid.scale.y += (open - lid.scale.y) * Math.min(1, delta * 26);
    const s = this.mouth.userData.size as number;
    this.mouth.scale.set(s * (0.7 + joy * 0.35), s * (0.2 + joy * 0.5 + talk * 0.5), this.size * 0.3);
  }
}

/** Soft round puffs: steam, sparks, flame. Moves on its own; `uOn` sets how much shows. */
export function puffs(count: number, color: string, { rise = 1.4, spread = 0.3, size = 60, speed = 0.5, grow = 1, k = 1 } = {}) {
  const seed = new Float32Array(count);
  for (let i = 0; i < count; i++) seed[i] = (i + rand(i + 0.3) * 0.7) / count;
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  geometry.setAttribute('seed', new THREE.BufferAttribute(seed, 1));
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uAge: { value: 0 }, uOn: { value: 0.4 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color(color).multiplyScalar(k) },
      uShape: { value: new THREE.Vector4(rise, spread, size, grow) },
    },
    vertexShader: `attribute float seed; uniform float uAge, uPixel; uniform vec4 uShape; varying float vA;
      void main(){ float t = fract(seed + uAge); float a = seed * 97.; vec3 p = vec3(sin(a + t * 4.) * uShape.y * (.3 + t), t * uShape.x, cos(a * 1.7) * uShape.y * (.3 + t));
        vec4 v = modelViewMatrix * vec4(p, 1.); vA = smoothstep(0., .15, t) * (1. - t); gl_PointSize = uPixel * uShape.z * mix(1., .4 + t * 1.4, uShape.w) / -v.z; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uOn; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .05, d) * vA * uOn; gl_FragColor = vec4(uColor * a, a); }`,
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
  });
  const cloud = new THREE.Points(geometry, material);
  cloud.frustumCulled = false;
  cloud.userData.puffs = true;
  return Object.assign(cloud, {
    run(time: number, on: number) {
      material.uniforms.uAge.value = time * speed;
      material.uniforms.uOn.value = on;
    },
  });
}

/** Thin glass with a bright edge: helmets and domes. */
export const glass = (color: string, k = 1) => new THREE.ShaderMaterial({
  uniforms: { uColor: { value: new THREE.Color(color) }, uK: { value: k } },
  vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 v = modelViewMatrix * vec4(position,1.); vV = normalize(-v.xyz); vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * v; }',
  fragmentShader: `uniform vec3 uColor; uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ vec3 n = normalize(vN); float rim = pow(1. - abs(dot(n, vV)), 2.4);
    float shine = smoothstep(.93, .97, dot(n, normalize(vec3(-.5,.62,.6)))) * .75; float a = clamp(rim * .85 * uK + shine + .05, 0., 1.); gl_FragColor = vec4(mix(uColor, vec3(1.), shine) * a, a); }`,
  transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
});
