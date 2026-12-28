import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** Shared by every material, so the whole grove changes light together. */
export const air = {
  uTime: { value: 0 },
  uFog: { value: new THREE.Color() },
  uFogD: { value: 0.03 },
  uSky: { value: new THREE.Color() },
  uEarth: { value: new THREE.Color() },
  uKey: { value: new THREE.Color() },
  uKeyPos: { value: new THREE.Vector3(0, 9, -24) },
  uRim: { value: new THREE.Color() },
  uFlash: { value: 0 },
};

export const FOG_GLSL = /* glsl */ `
uniform vec3 uFog; uniform float uFogD;
vec3 fogged(vec3 c, vec3 w){
  float d = distance(w, cameraPosition) * uFogD;
  return mix(c, uFog, 1. - exp(-d * sqrt(d)));
}`;

export const NOISE_GLSL = /* glsl */ `
float hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 hash22(vec2 p){ float n = hash21(p); return vec2(n, hash21(p + n + 7.1)); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash21(i), hash21(i+vec2(1,0)), f.x), mix(hash21(i+vec2(0,1)), hash21(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = 0., b = .5; for(int i=0;i<5;i++){ a += b*vnoise(p); p = mat2(1.6,1.2,-1.2,1.6)*p; b *= .5; } return a; }`;

const VERT = /* glsl */ `
attribute float tone;
varying vec3 vN; varying vec3 vW; varying vec3 vP; varying vec3 vON; varying float vTone; varying vec3 vTint;
void main(){
  vec4 p = vec4(position, 1.); vec3 n = normal;
  vTint = vec3(1.);
  #ifdef USE_INSTANCING
    p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vTint = instanceColor;
  #endif
  vec4 w = modelMatrix * p;
  vW = w.xyz; vN = normalize(mat3(modelMatrix) * n); vP = position; vON = normal; vTone = tone;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
uniform vec3 uA, uB, uGlow, uSky, uEarth, uKey, uKeyPos, uRim;
uniform float uTime, uLife, uGills, uSpots, uWet, uFlash;
varying vec3 vN; varying vec3 vW; varying vec3 vP; varying vec3 vON; varying float vTone; varying vec3 vTint;
${FOG_GLSL}
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float spots(vec3 p, float k){
  float r = length(p.xz) * k; float row = floor(r); float cells = max(1., floor(row * 5.5 + 2.));
  float a = (atan(p.z, p.x) / 6.28318 + .5 + row * .13) * cells; float id = floor(a);
  float size = .22 + .2 * h21(vec2(row, id)); float keep = step(.22, h21(vec2(id, row + 5.)));
  vec2 q = vec2((fract(a) - .5) * 6.28318 * r / cells, fract(r) - .5);
  return smoothstep(size, size - .06, length(q)) * keep;
}
void main(){
  vec3 N = normalize(vN); if(!gl_FrontFacing) N = -N;
  vec3 V = normalize(cameraPosition - vW);
  vec3 toKey = uKeyPos - vW; float kd = length(toKey); vec3 L = toKey / kd;
  float life = uLife;
  vec3 base = mix(uB, uA, vTone) * vTint;
  float grey = dot(base, vec3(.3,.5,.2));
  base = mix(vec3(grey) * .55, base, .25 + .75 * life);

  float wrap = pow(dot(N, L) * .5 + .5, 1.7);
  float reach = 1. / (1. + kd * kd * .0011);
  vec3 light = mix(uEarth, uSky, N.y * .5 + .5) + uKey * wrap * reach;
  float through = pow(clamp(dot(V, -L), 0., 1.), 3.) * .8;
  light += uKey * through * reach;
  vec3 c = base * light;

  float under = smoothstep(.05, -.45, vON.y) * uGills;
  float lines = .55 + .45 * sin(atan(vP.z, vP.x) * 64.);
  c += uGlow * vTint * under * lines * (.25 + life) * (.9 + .1 * sin(uTime * 1.3 + vP.y));

  if(uSpots > 0.){
    float s = spots(vP, uSpots) * smoothstep(.12, .3, vON.y);
    c = mix(c, (uGlow * 1.1 + .25) * (.2 + life), s * .85);
  }
  float rim = pow(1. - clamp(dot(N, V), 0., 1.), 3.);
  c += uRim * rim * (.35 + .65 * life);
  vec3 H = normalize(L + V);
  c += (uKey + uSky) * pow(max(dot(N, H), 0.), 60.) * uWet;
  c += base * uFlash * (N.y * .5 + .6);
  gl_FragColor = vec4(fogged(c, vW), 1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

export interface Skin {
  a: string; b: string; glow?: string; glowK?: number; gills?: number; spots?: number; wet?: number;
}

export function skin({ a, b, glow = '#000000', glowK = 1, gills = 0, spots = 0, wet = 0.15 }: Skin) {
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    side: THREE.DoubleSide,
    uniforms: {
      ...air,
      uA: { value: new THREE.Color(a) },
      uB: { value: new THREE.Color(b) },
      uGlow: { value: new THREE.Color(glow).multiplyScalar(glowK) },
      uLife: { value: 0.7 },
      uGills: { value: gills },
      uSpots: { value: spots },
      uWet: { value: wet },
    },
  });
}

type Pair = [number, number];

/** Move each vertex, and give it a tone between the skin's two colours. */
export function sculpt(
  geometry: THREE.BufferGeometry,
  fn: (v: THREE.Vector3, angle: number, uv: THREE.Vector2) => number
) {
  const p = geometry.attributes.position;
  const uvs = geometry.attributes.uv;
  const tone = new Float32Array(p.count);
  const v = new THREE.Vector3();
  const uv = new THREE.Vector2();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    uv.fromBufferAttribute(uvs as THREE.BufferAttribute, i);
    tone[i] = fn(v, Math.atan2(v.z, v.x), uv);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  geometry.setAttribute('tone', new THREE.BufferAttribute(tone, 1));
  geometry.computeVertexNormals();
  return geometry;
}

export function lathe(points: Pair[], around = 56, along = 40) {
  const upward = points[0][1] > points[points.length - 1][1] || points[0][1] > points[1][1] ? [...points].reverse() : points;
  const curve = new THREE.SplineCurve(upward.map(([x, y]) => new THREE.Vector2(x, y)));
  const profile = curve.getPoints(along).map((q) => new THREE.Vector2(Math.max(0.0001, q.x), q.y));
  return new THREE.LatheGeometry(profile, around);
}


const ease = (a: number, b: number, x: number) => {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export const stemGeometry = (height: number, foot: number, waist: number, around = 40, along = 26) =>
  sculpt(
    lathe([[0, 0], [foot, 0.02], [foot * 1.12, height * 0.16], [waist, height * 0.6], [waist * 0.94, height]], around, along),
    (v) => ease(0, height * 0.9, v.y)
  );

export const domeCap = (radius: number, height: number, curl = 0.16, around = 56, along = 40) =>
  sculpt(
    lathe([
      [0, height], [radius * 0.45, height * 0.9], [radius * 0.86, height * 0.5], [radius, height * 0.08],
      [radius * 0.95, -curl * height], [radius * 0.72, -0.02 * height], [radius * 0.25, height * 0.12], [0.02, height * 0.14],
    ], around, along),
    (v) => ease(-0.1 * height, height, v.y)
  );

/** Honeycomb pits, staggered in rows like the real thing. */
const morelCap = () =>
  sculpt(lathe([[0.1, 0], [0.5, 0.02], [0.8, 0.34], [0.84, 0.85], [0.62, 1.5], [0.28, 1.95], [0, 2.06]], 150, 110), (v, angle) => {
    const rows = 7;
    const y = (v.y / 2.06) * rows;
    const row = Math.floor(y);
    const cells = Math.max(5, Math.round(12 - row * 0.7));
    const a = (angle / (Math.PI * 2)) * cells + (row % 2) * 0.5 + 10;
    const dx = Math.abs((a % 1) - 0.5) * 2;
    const dy = Math.abs((y % 1) - 0.5) * 2;
    const pit = ease(1.0, 0.45, Math.pow(Math.pow(dx, 2.6) + Math.pow(dy, 2.6), 1 / 2.6)) * ease(0, 0.16, v.y) * ease(2.05, 1.7, v.y);
    const r = 1 - pit * 0.2;
    v.x *= r;
    v.z *= r;
    return 1 - pit * 0.95;
  });

const inkCap = () =>
  sculpt(lathe([[0, 2.0], [0.3, 1.9], [0.58, 1.35], [0.74, 0.6], [0.86, 0.02], [0.8, -0.06], [0.62, 0.5], [0.3, 1.2], [0.02, 1.3]], 132, 60), (v, angle, uv) => {
    const low = ease(1.5, 0, v.y);
    const rib = Math.pow(Math.abs(Math.sin(angle * 15)), 0.6);
    const r = 1 + rib * 0.05 * low;
    v.x *= r;
    v.z *= r;
    if (v.y < 0.4 && uv.y > 0.25) v.y += (Math.sin(angle * 9) * 0.5 + Math.sin(angle * 17 + 1) * 0.5) * 0.12 * ease(0.4, 0, v.y);
    return ease(-0.1, 0.75, v.y) * (0.72 + rib * 0.28);
  });

const puffBody = () =>
  sculpt(new THREE.SphereGeometry(1.08, 96, 72), (v, angle, uv) => {
    const rows = 13;
    const row = Math.floor(uv.y * rows);
    const cells = Math.max(3, Math.round(Math.sin(((row + 0.5) / rows) * Math.PI) * 24));
    const a = uv.x * cells + (row % 2) * 0.5;
    const d = Math.hypot((a % 1) - 0.5, ((uv.y * rows) % 1) - 0.5) * 2;
    const wart = ease(0.75, 0, d) * ease(0.35, 0.7, uv.y);
    v.multiplyScalar(1 + wart * 0.055);
    v.y *= 0.9;
    void angle;
    return 0.45 + wart * 0.55;
  });

const trumpet = () =>
  sculpt(
    lathe([
      [0.36, 0], [0.42, 0.1], [0.36, 0.7], [0.42, 1.25], [0.78, 1.8], [1.36, 2.16], [1.5, 2.2],
      [1.32, 2.12], [0.8, 1.86], [0.3, 1.5], [0.01, 1.3],
    ], 160, 90),
    (v, angle, uv) => {
      const out = ease(0.45, 1.5, Math.hypot(v.x, v.z));
      const outside = uv.y < 0.6 ? 1 : 0;
      const wave = Math.sin(angle * 5) * 0.12 + Math.sin(angle * 8 + 2) * 0.07;
      v.y += wave * out * 1.2;
      const r = 1 + wave * out * 0.6 + outside * Math.pow(Math.abs(Math.sin(angle * 17)), 2) * 0.05 * ease(0.8, 1.6, v.y);
      v.x *= r;
      v.z *= r;
      const ridge = outside ? Math.pow(Math.abs(Math.sin(angle * 17)), 2) * ease(0.7, 1.5, v.y) : 0;
      return Math.min(1, 0.35 + out * 0.6 + ridge * 0.3 * (1 - out));
    }
  );

const stump = () =>
  sculpt(lathe([[1.0, 0], [0.86, 0.25], [0.7, 0.9], [0.66, 1.9], [0.7, 2.5], [0.6, 2.6], [0.01, 2.56]], 90, 40), (v, angle) => {
    const bark = Math.abs(Math.sin(angle * 9 + Math.sin(v.y * 2.3) * 0.9));
    const side = ease(2.58, 2.4, v.y);
    const r = 1 + (bark * 0.09 - 0.04) * side;
    v.x *= r;
    v.z *= r;
    return bark * 0.7 * side + (1 - side) * (0.6 + 0.4 * Math.sin(Math.hypot(v.x, v.z) * 34));
  });

const shelf = (radius: number) =>
  sculpt(lathe([[0, 0.2], [radius * 0.6, 0.17], [radius * 0.95, 0.06], [radius, 0], [radius * 0.9, -0.07], [radius * 0.4, -0.12], [0.01, -0.14]], 80, 36), (v, angle) => {
    const r = Math.hypot(v.x, v.z) / radius;
    v.y += Math.sin(angle * 5 + radius * 9) * 0.05 * r;
    return 0.5 + 0.5 * Math.sin(r * r * 19) * ease(0.1, 0.4, r) + ease(0.88, 1, r) * 0.6;
  });

export type MemberId = 'elder' | 'morel' | 'inkcap' | 'puffball' | 'chanterelle' | 'bracket';

export class Character {
  readonly root = new THREE.Group();
  /** Tilts and squashes; the root only places and turns. */
  private body = new THREE.Group();
  private head = new THREE.Group();
  private lids: THREE.Object3D[] = [];
  private mouth!: THREE.Mesh;
  private skins: THREE.ShaderMaterial[] = [];
  private seed = Math.random() * 10;
  private blinkAt = 1 + Math.random() * 3;
  trust = 0.6;
  talking = 0;
  yaw = 0;

  constructor(readonly id: MemberId, readonly top: number) {
    this.root.add(this.body);
    this.body.add(this.head);
    const build = {
      morel: () => {
        this.add(this.body, stemGeometry(1.25, 0.5, 0.42), skin({ a: '#cdb8e8', b: '#8468b4', wet: 0.2 }));
        const cap = this.add(this.head, morelCap(), skin({ a: '#8f55ea', b: '#1d0a45', glow: '#a56bff', glowK: 1.2, wet: 0.35 }));
        cap.position.y = 1.05;
        this.face(0.72, 0.42, 0.17);
      },
      inkcap: () => {
        this.add(this.body, stemGeometry(1.7, 0.44, 0.36), skin({ a: '#c3cfd4', b: '#76889a', wet: 0.2 }));
        const cap = this.add(this.head, inkCap(), skin({ a: '#a9b8d2', b: '#0a0d1c', glow: '#5fd4ff', glowK: 0.9, gills: 1, wet: 0.8 }));
        cap.position.y = 1.35;
        const ink = skin({ a: '#1a2038', b: '#070913', wet: 2.2 });
        this.skins.push(ink);
        for (let i = 0; i < 9; i++) {
          const drop = new THREE.Mesh(sculpt(new THREE.SphereGeometry(0.06, 14, 12), (v) => { if (v.y > 0) v.y *= 2; return 0.5; }), ink);
          const a = Math.PI / 2 + 0.75 + i * 0.6;
          drop.position.set(Math.cos(a) * 0.85, 1.22 - (i % 3) * 0.07, Math.sin(a) * 0.85);
          this.head.add(drop);
        }
        this.face(0.7, 0.38, 0.17);
      },
      puffball: () => {
        this.add(this.body, stemGeometry(0.5, 0.5, 0.5), skin({ a: '#e2c894', b: '#94703c' }));
        const ball = this.add(this.head, puffBody(), skin({ a: '#ffd166', b: '#c9700f', glow: '#ffbe3d', glowK: 0.4, wet: 0.2 }));
        ball.position.y = 1.2;
        this.face(1.1, 1.1, 0.25);
      },
      chanterelle: () => {
        this.add(this.body, trumpet(), skin({ a: '#ff9320', b: '#b03a08', glow: '#ff8a2b', glowK: 0.35, gills: 0.6, wet: 0.3 }));
        this.face(0.72, 0.38, 0.17);
      },
      bracket: () => {
        this.add(this.body, stump(), skin({ a: '#8c5a3e', b: '#2e1912', wet: 0.08 }));
        const plate = skin({ a: '#f0a062', b: '#8a2f14', glow: '#ff8d5c', glowK: 0.7, gills: 0.7, wet: 0.35 });
        const shelves: [number, number, number, number][] = [[1.25, 1.62, 0.35, 0.05], [0.82, 2.1, -0.5, 0.35], [0.68, 0.55, 0.85, -0.05], [0.95, 2.45, 0.2, -0.3]];
        for (const [r, y, x, z] of shelves) this.add(this.head, shelf(r), plate).position.set(x, y, z);
        this.face(1.08, 0.7, 0.19);
      },
      elder: () => {
        const glow = skin({ a: '#b9ea9c', b: '#4c9a62', glow: '#b8ffb0', glowK: 0.5, wet: 0.2 });
        this.add(this.body, sculpt(new THREE.SphereGeometry(0.78, 60, 44), (v) => {
          v.y = v.y * 1.06 + 0.82;
          const widen = 1 + ease(0.9, 0.1, v.y) * 0.14;
          v.x *= widen;
          v.z *= widen;
          return ease(0, 1.5, v.y);
        }), glow);
        this.add(this.head, sculpt(new THREE.CylinderGeometry(0.035, 0.06, 0.5, 10, 6), (v) => { v.x += Math.sin(v.y * 3) * 0.05; v.y += 1.82; return 0.4; }), skin({ a: '#7cc46a', b: '#4c7a4c' }));
        const leaf = skin({ a: '#c4ff96', b: '#4fae48', glow: '#b8ff8a', glowK: 0.4 });
        for (const side of [-1, 1]) {
          const blade = this.add(this.head, sculpt(new THREE.SphereGeometry(0.36, 26, 18), (v) => {
            v.z *= 0.52; v.y *= 0.12;
            v.y += v.x * v.x * 0.9;
            return 0.5 + v.x;
          }), leaf);
          blade.position.set(side * 0.3, 2.08, 0);
          blade.rotation.z = side * 0.34;
          blade.scale.x = side;
        }
        this.face(0.95, 0.74, 0.21);
      },
    }[id];
    build();
  }

  private add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.ShaderMaterial) {
    const mesh = new THREE.Mesh(geometry, material);
    if (!this.skins.includes(material)) this.skins.push(material);
    parent.add(mesh);
    return mesh;
  }

  private face(y: number, z: number, gap: number) {
    const size = gap * 0.52;
    const dark = new THREE.MeshBasicMaterial({ color: '#0c0718' });
    const shine = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const ball = new THREE.SphereGeometry(1, 20, 16);
    for (const side of [-1, 1]) {
      const lid = new THREE.Group();
      const eye = new THREE.Mesh(ball, dark);
      eye.scale.set(size, size * 1.28, size * 0.55);
      const glint = new THREE.Mesh(ball, shine);
      glint.scale.setScalar(size * 0.3);
      glint.position.set(-size * 0.28, size * 0.5, size * 0.46);
      const low = new THREE.Mesh(ball, shine);
      low.scale.setScalar(size * 0.14);
      low.position.set(size * 0.34, -size * 0.4, size * 0.46);
      lid.add(eye, glint, low);
      lid.position.set(side * gap, y, z - (gap * gap) / (2 * z) + 0.015);
      lid.rotation.y = side * (gap / z) * 0.9;
      this.body.add(lid);
      this.lids.push(lid);
    }
    this.mouth = new THREE.Mesh(new THREE.SphereGeometry(gap * 0.3, 18, 14), dark);
    this.mouth.position.set(0, y - gap * 1.05, z * 1.05 + 0.02);
    this.body.add(this.mouth);
  }

  headPosition(out: THREE.Vector3) {
    return this.root.localToWorld(out.set(0, this.top, 0));
  }

  update(time: number, delta: number, target: THREE.Vector3, still: boolean) {
    const want = Math.atan2(target.x - this.root.position.x, target.z - this.root.position.z);
    this.yaw += Math.atan2(Math.sin(want - this.yaw), Math.cos(want - this.yaw)) * Math.min(1, delta * 3.5);
    this.root.rotation.y = this.yaw;

    const t = still ? 0 : time + this.seed;
    const low = 1 - this.trust;
    const chat = still ? 0 : this.talking * Math.abs(Math.sin(time * 9));
    const breath = Math.sin(t * 1.7) * 0.018;
    this.body.scale.set(1 - breath - chat * 0.03 + low * 0.03, 1 + breath + chat * 0.06 - low * 0.14, 1 - breath - chat * 0.03);
    this.body.rotation.z = Math.sin(t * 0.8) * 0.025;
    this.body.rotation.x = low * 0.2 - 0.05 + this.talking * 0.07;
    this.head.rotation.z = Math.sin(t * 0.8 - 0.6) * 0.04;
    this.head.rotation.x = low * 0.1 + chat * 0.05;

    this.blinkAt -= delta;
    if (this.blinkAt < -0.14) this.blinkAt = 2 + Math.random() * 4;
    const open = this.blinkAt < 0 && !still ? 0.1 : 1 - Math.max(0, low - 0.35) * 0.95;
    for (const lid of this.lids) lid.scale.y += (open - lid.scale.y) * Math.min(1, delta * 26);
    const smile = (this.trust - 0.5) * 2;
    this.mouth.scale.set(1.1 + smile * 0.5 - chat * 0.3, 0.28 + chat * 1.3 + Math.max(0, smile) * 0.35, 0.35);

    for (const s of this.skins) s.uniforms.uLife.value = this.trust;
  }
}

/** One merged silhouette per species, for the forest in the distance. */
export function forestShape(kind: 0 | 1 | 2, around: number, along: number) {
  const [radius, dome, curl] = ([[1.25, 0.95, 0.16], [0.85, 1.55, 0.05], [1.7, 0.42, 0.3]] as const)[kind];
  const cap = domeCap(radius, dome, curl, around, along);
  const height = [2.4, 2.9, 3.4][kind];
  cap.translate(0, height - 0.12, 0);
  const stem = stemGeometry(height, 0.34, 0.17, Math.round(around / 2), Math.round(along / 2));
  const tone = stem.attributes.tone;
  for (let i = 0; i < tone.count; i++) tone.setX(i, 0.25 + tone.getX(i) * 0.3);
  return mergeGeometries([cap, stem])!;
}

export { ease };
