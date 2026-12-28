import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { air, Character, ease, FOG_GLSL, forestShape, MemberId, NOISE_GLSL, skin } from './fungi';

export type Trust = Record<MemberId, number>;

const TREE = new THREE.Vector3(0, 0, -24);
const CLOUDS = 52;

const SEATS: Record<MemberId, [number, number]> = {
  elder: [0, 4.4],
  morel: [-3.1, -1.5],
  inkcap: [2.9, -1.7],
  puffball: [-5.3, 1.7],
  chanterelle: [5.4, 1.5],
  bracket: [0, -4.4],
};
const TOPS: Record<MemberId, number> = {
  elder: 2.4, morel: 3.25, inkcap: 3.5, puffball: 2.35, chanterelle: 2.5, bracket: 2.9,
};
export const MEMBERS = Object.keys(SEATS) as MemberId[];

/** One camera set-up per beat. `side` slides the subject away from the copy. */
interface Shot { at: number[]; look: number[]; side: number; rise?: number; /** How far to step back on a tall screen. */ back?: number }
const SHOTS: Shot[] = [
  { at: [5, 2.1, 25], look: [0, 11.5, -24], side: 0.2, back: 1.05 },
  { at: [-1.5, 4.6, 15.5], look: [0, 2.0, -2], side: 0.21, back: 1.6 },
  { at: [-1.2, 1.9, 4.1], look: [-3.1, 1.75, -1.5], side: -0.2 },
  { at: [0.9, 1.5, 4.2], look: [2.9, 1.85, -1.7], side: 0.2 },
  { at: [0.6, 5.6, 13.6], look: [0, 1.3, -0.6], side: 0, rise: 0.06, back: 1.75 },
  { at: [-0.2, 2.5, 6.2], look: [-0.1, 1.85, -1.6], side: 0, rise: -0.05, back: 2.7 },
  { at: [0, 3.6, 10.6], look: [0, 1.5, -1], side: 0, rise: 0.21, back: 2 },
  { at: [0, 19, 13], look: [0, 0, -2.5], side: 0.22, back: 1.45 },
  { at: [-6.5, 1.9, 13.5], look: [0, 5.2, -10], side: 0.19, back: 1 },
  { at: [2.2, 3, 13.4], look: [0.4, 3.2, -6], side: 0.27, back: 1.35 },
  { at: [27, 17, 17], look: [0, 38, -24], side: 0.17, back: 1.05 },
  { at: [9, 66, 22], look: [0, 63.5, -30], side: 0.15, back: 1.05 },
];
export const BEATS = SHOTS.length;

interface Weather {
  top: string; mid: string; low: string; fog: string; density: number;
  sky: string; earth: string; key: string; keyK: number; rim: string;
  roots: number; storm: number; sun: number; stars: number; bloom: number;
}
const NIGHT: Weather = {
  top: '#04102b', mid: '#0b3550', low: '#2c8a86', fog: '#0f4a5c', density: 0.02,
  sky: '#2a6c8e', earth: '#0b242c', key: '#ffa23c', keyK: 3.6, rim: '#8ff0ff',
  roots: 0.75, storm: 0, sun: 0, stars: 1, bloom: 0.62,
};
const STORM: Weather = {
  top: '#0c0413', mid: '#2e0a26', low: '#7c1f2c', fog: '#33101f', density: 0.034,
  sky: '#5b3450', earth: '#1b0a14', key: '#ff7a3c', keyK: 1.9, rim: '#ff9a8a',
  roots: 0.45, storm: 1, sun: 0, stars: 0, bloom: 0.6,
};
const DAWN: Weather = {
  top: '#2b3f9e', mid: '#e8607c', low: '#ffb070', fog: '#f59a86', density: 0.0034,
  sky: '#d98fa8', earth: '#7d4a78', key: '#ffd08a', keyK: 2.2, rim: '#fff0d0',
  roots: 0.5, storm: 0, sun: 1, stars: 0, bloom: 0.42,
};
const WEATHER: Weather[] = [
  NIGHT, NIGHT,
  { ...NIGHT, density: 0.045, keyK: 3.9 }, { ...NIGHT, density: 0.045, keyK: 3.9 },
  { ...NIGHT, density: 0.028 },
  { ...NIGHT, density: 0.04, top: '#060b26', mid: '#1b2a52', low: '#3f6f8f', fog: '#1b3d5a' },
  { ...NIGHT, density: 0.036, top: '#070a22', mid: '#202550', low: '#4a5f88', fog: '#22375a' },
  { ...NIGHT, roots: 1.25, density: 0.016 },
  STORM, { ...STORM, storm: 0.7, roots: 1.1 },
  { ...NIGHT, top: '#0d1c4a', mid: '#2f3a86', low: '#d9606f', fog: '#3a3f78', density: 0.006, stars: 0.8, sky: '#2c4a80', rim: '#ff9fa8' },
  DAWN,
];

/** One tiling texture: r, g = distance to the web's threads (coarse, fine); b, a = soft and fine noise. */
function bakeNoise(renderer: THREE.WebGLRenderer) {
  const target = new THREE.WebGLRenderTarget(1024, 1024, {
    wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    type: THREE.HalfFloatType, depthBuffer: false,
  });
  target.texture.anisotropy = 8;
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 vUv;
      float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec2 h2(vec2 p, float w){ p = mod(p, w); float n = h(p); return vec2(n, h(p + n + 7.1)); }
      float vn(vec2 p, float w){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h(mod(i,w)), h(mod(i+vec2(1,0),w)), f.x), mix(h(mod(i+vec2(0,1),w)), h(mod(i+vec2(1,1),w)), f.x), f.y); }
      float fb(vec2 u, float w){ float a = 0., b = .5; for(int i=0;i<5;i++){ a += b * vn(u * w, w); w *= 2.; b *= .5; } return a; }
      float web(vec2 p, float w){ vec2 n = floor(p), f = fract(p); vec2 mg, mr; float md = 8.;
        for(int j=-1;j<=1;j++) for(int i=-1;i<=1;i++){ vec2 g = vec2(i,j); vec2 r = g + h2(n+g, w) - f; float d = dot(r,r); if(d < md){ md = d; mr = r; mg = g; } }
        md = 8.; for(int j=-2;j<=2;j++) for(int i=-2;i<=2;i++){ vec2 g = mg + vec2(i,j); vec2 r = g + h2(n+g, w) - f; if(dot(mr-r, mr-r) > .00001) md = min(md, dot(.5*(mr+r), normalize(r-mr))); }
        return md; }
      void main(){ gl_FragColor = vec4(web(vUv * 12., 12.), web(vUv * 33. + 9., 33.), fb(vUv, 6.), fb(vUv + .37, 24.)); }`,
  }));
  renderer.setRenderTarget(target);
  renderer.render(quad, new THREE.Camera());
  renderer.setRenderTarget(null);
  quad.geometry.dispose();
  quad.material.dispose();
  return target.texture;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const rand = (seed: number) => {
  const s = Math.sin(seed * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
const groundAt = (x: number, z: number) => {
  const away = ease(9, 26, Math.hypot(x, z));
  return away * (Math.sin(x * 0.17 + 1) * Math.cos(z * 0.15) * 1.5 + Math.sin(x * 0.41) * Math.sin(z * 0.37) * 0.5);
};

export class World {
  onFrame: ((world: World) => void) | null = null;
  readonly cast = {} as Record<MemberId, Character>;
  /** Where the story is, in beats. */
  beat = 0;

  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private bloom: UnrealBloomPass;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(38, 1, 0.1, 420);
  private path: THREE.CatmullRomCurve3;
  private aim: THREE.CatmullRomCurve3;
  private target = 0;
  private raf = 0;
  private last = 0;
  private time = 0;
  private size = { w: 1, h: 1 };
  private quality: number;
  private slow = 0;
  private frames = 0;
  private pointer = new THREE.Vector2();
  private drift = new THREE.Vector2();
  private first: Trust | null = null;
  private second: Trust | null = null;
  private tint: [THREE.Color, THREE.Color] = [new THREE.Color(), new THREE.Color()];
  private palette = WEATHER.map((w) => ({
    top: new THREE.Color(w.top), mid: new THREE.Color(w.mid), low: new THREE.Color(w.low), fog: new THREE.Color(w.fog),
    sky: new THREE.Color(w.sky), earth: new THREE.Color(w.earth), key: new THREE.Color(w.key).multiplyScalar(w.keyK), rim: new THREE.Color(w.rim),
  }));
  private u = {
    uTop: { value: new THREE.Color() }, uMid: { value: new THREE.Color() }, uLow: { value: new THREE.Color() },
    uStorm: { value: 0 }, uSun: { value: 0 }, uStars: { value: 0 }, uRoots: { value: 0 },
    uWave1: { value: 0 }, uWave2: { value: 0 },
    uTint0: { value: new THREE.Color('#2fd9c4') }, uTint1: { value: this.tint[0] }, uTint2: { value: this.tint[1] },
    uHeart: { value: 1 }, uRatio: { value: 1 }, uNoise: { value: null as THREE.Texture | null },
  };

  constructor(private canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.quality = Math.min(window.devicePixelRatio || 1, 1.25);
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.6, 0.75, 0.72);
    // The stock blur weights are nearly flat, which draws a faint square around every small light.
    for (const blur of this.bloom.separableBlurMaterials) {
      const weights = blur.uniforms.gaussianCoefficients.value as number[];
      const raw = weights.map((_, i) => Math.exp(-0.5 * Math.pow(i / (weights.length / 2.6), 2)));
      const sum = raw.reduce((all, w, i) => all + (i ? 2 * w : w), 0);
      blur.uniforms.gaussianCoefficients.value = raw.map((w) => w / sum);
    }
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());

    this.u.uNoise.value = bakeNoise(this.renderer);

    const v = (a: number[]) => new THREE.Vector3(...(a as [number, number, number]));
    this.path = new THREE.CatmullRomCurve3(SHOTS.map((s) => v(s.at)), false, 'catmullrom', 0.35);
    this.aim = new THREE.CatmullRomCurve3(SHOTS.map((s) => v(s.look)), false, 'catmullrom', 0.35);

    this.buildSky();
    this.buildGround();
    this.buildTree();
    this.buildForest();
    this.buildAir();
    this.buildClouds();
    for (const id of MEMBERS) {
      const c = new Character(id, TOPS[id]);
      c.root.position.set(SEATS[id][0], 0, SEATS[id][1]);
      if (id === 'elder') c.root.scale.setScalar(0.86);
      this.scene.add(c.root);
      this.cast[id] = c;
    }
  }

  private shader(vertexShader: string, fragmentShader: string, options: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...air, ...this.u }, ...options });
  }

  private sky!: THREE.Mesh;
  private buildSky() {
    const material = this.shader(
      `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }`,
      `${NOISE_GLSL}
      uniform vec3 uTop, uMid, uLow; uniform float uTime, uStorm, uSun, uStars, uFlash; uniform sampler2D uNoise; varying vec3 vD;
      void main(){
        vec3 d = normalize(vD); float y = d.y;
        vec3 c = mix(uLow, uMid, smoothstep(-.02, .26, y)); c = mix(c, uTop, smoothstep(.18, .75, y));
        vec2 q = d.xz / max(.12, y + .16);
        float veil = texture2D(uNoise, q * .16 + vec2(uTime * .0015, 0.)).b;
        c = mix(c, uLow * .9, smoothstep(.45, .85, veil) * .28 * (1. - uStorm) * (1. - uSun));
        float cl = texture2D(uNoise, q * .22 + uTime * .006).b;
        c = mix(c, uMid * .35, smoothstep(.35, .75, cl) * uStorm * .85);
        c += vec3(1., .8, .8) * uFlash * smoothstep(.4, .8, cl) * 1.6;
        vec2 g = vec2(atan(d.z, d.x) * 46., y * 70.); vec2 id = floor(g); vec2 o = hash22(id);
        float star = smoothstep(.10, .0, length(fract(g) - .2 - o * .6)) * step(.86, hash21(id + 9.));
        c += star * uStars * smoothstep(.12, .5, y) * (.6 + .5 * sin(uTime * 2. + o.x * 40.)) * 1.5;
        vec3 s = normalize(vec3(-.22, .085, -1.)); float sd = max(dot(d, s), 0.);
        c += uSun * (vec3(1., .86, .6) * smoothstep(.9986, .9992, sd) * 5. + vec3(1., .55, .3) * pow(sd, 90.) * .7 + vec3(1., .5, .35) * pow(sd, 7.) * .28);
        gl_FragColor = vec4(c, 1.);
      }`,
      { side: THREE.BackSide, depthWrite: false }
    );
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), material);
    this.sky.frustumCulled = false;
    this.sky.renderOrder = -10;
    this.scene.add(this.sky);
  }

  /** Mycelium: the network that carries every decision across the grove. */
  private buildGround() {
    const plane = new THREE.PlaneGeometry(180, 180, 150, 150);
    plane.rotateX(-Math.PI / 2);
    const p = plane.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, groundAt(p.getX(i), p.getZ(i)));
    plane.computeVertexNormals();
    const material = this.shader(
      `varying vec3 vW; varying vec3 vN; void main(){ vW = position; vN = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }`,
      `${NOISE_GLSL}${FOG_GLSL}
      uniform vec3 uSky, uEarth, uKey, uKeyPos, uTint0, uTint1, uTint2; uniform float uTime, uRoots, uWave1, uWave2, uFlash; uniform sampler2D uNoise;
      varying vec3 vW; varying vec3 vN;
      void main(){
        vec2 p = vW.xz; float n = texture2D(uNoise, p * .1).b, fine = texture2D(uNoise, p * .13).a;
        vec3 N = normalize(vN + vec3(fine - .5, 0., n - .5) * .9);
        vec3 soil = mix(vec3(.018,.05,.045), vec3(.06,.13,.075), n) * (.5 + fine);
        vec3 toKey = uKeyPos - vW; float kd = length(toKey);
        vec3 light = mix(uEarth, uSky, .75) * 1.3 + uKey * pow(dot(N, toKey / kd) * .5 + .5, 2.) / (1. + kd * kd * .0013) * 1.3;
        vec3 c = soil * light + soil * uFlash * 3.;
        for(int i=0;i<6;i++){
          vec2 s = i==0 ? vec2(0.,4.4) : i==1 ? vec2(-3.1,-1.5) : i==2 ? vec2(2.9,-1.7) : i==3 ? vec2(-5.3,1.7) : i==4 ? vec2(5.4,1.5) : vec2(0.,-4.4);
          c *= mix(.32, 1., smoothstep(.35, 1.7, length(p - s)));
        }
        vec2 warp = p + (vec2(texture2D(uNoise, p * .06).b, texture2D(uNoise, p * .06 + .4).b) - .5) * 4.6;
        vec2 web = texture2D(uNoise, warp * .0283).rg;
        float d = distance(vW, cameraPosition);
        float wide = .012 + d * .0011;
        float a = smoothstep(wide * 2.4, 0., web.r), b = smoothstep(wide * 3., 0., web.g) * .45;
        float r = length(p - vec2(0., 4.4));
        vec3 tint = uTint0;
        tint = mix(tint, uTint1, smoothstep(1., -1., r - uWave1) * step(.01, uWave1));
        tint = mix(tint, uTint2, smoothstep(1., -1., r - uWave2) * step(.01, uWave2));
        float ring = exp(-pow((r - uWave1) * .55, 2.)) * step(.01, uWave1) + exp(-pow((r - uWave2) * .55, 2.)) * step(.01, uWave2);
        ring *= smoothstep(52., 30., max(uWave1 < 52. ? uWave1 : 0., uWave2 < 52. ? uWave2 : 0.) );
        float beat = .5 + .5 * sin(r * .9 - uTime * 1.6 + n * 5.);
        float reach = smoothstep(46., 5., r);
        c += tint * (a + b) * reach * uRoots * (.35 + beat * .75);
        c += tint * ring * (.09 + (a + b) * 3.6);
        gl_FragColor = vec4(fogged(c, vW), 1.);
      }`
    );
    this.scene.add(new THREE.Mesh(plane, material));
  }

  private tree: THREE.ShaderMaterial[] = [];
  private buildTree() {
    const bark = this.shader(
      `attribute float tone; varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vS;
      void main(){ vUv = uv; vS = tone; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `${NOISE_GLSL}${FOG_GLSL}
      uniform vec3 uSky, uEarth, uKey, uRim; uniform float uTime, uHeart, uFlash, uSun; uniform sampler2D uNoise;
      varying vec2 vUv; varying vec3 vN; varying vec3 vW; varying float vS;
      void main(){
        vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
        float grain = texture2D(uNoise, vec2(vUv.y * 2. + vS * 7., vW.y * .07 + vS * 3.)).b;
        vec3 base = mix(vec3(.045,.02,.03), vec3(.34,.15,.09), grain);
        vec3 inward = normalize(vec3(-vW.x, 0., -24. - vW.z));
        float inner = pow(clamp(dot(N, inward) * .5 + .5, 0., 1.), 2.2);
        vec3 c = base * (mix(uEarth, uSky, N.y * .5 + .5) * 1.5 + uSun * vec3(1.6,1.,.6) * clamp(dot(N, normalize(vec3(-.3,.3,-.6))) + .4, 0., 1.));
        c += uKey * inner * .6 * uHeart * base * 9. * smoothstep(48., 4., vW.y);
        float vein = smoothstep(.075, .0, abs(fract(vUv.y * 2. + sin(vUv.x * 26. + vS * 9.) * .16 + vS) - .5) - .012);
        float pulse = pow(.5 + .5 * sin(vUv.x * 34. - uTime * 2.2 + vS * 20.), 5.);
        c += mix(vec3(1.,.55,.18), vec3(.35,1.,.78), smoothstep(.35, .95, vUv.x)) * vein * (.6 + pulse * 3.4) * uHeart;
        c += uRim * pow(1. - clamp(dot(N, V), 0., 1.), 3.) * .5 + base * uFlash * 2.;
        gl_FragColor = vec4(fogged(c, vW), 1.);
      }`
    );
    this.tree.push(bark);
    const group = new THREE.Group();
    group.position.copy(TREE);
    this.scene.add(group);

    const tube = (points: THREE.Vector3[], radius: (t: number) => number, seed: number, rings: number, sides: number) => {
      const curve = new THREE.CatmullRomCurve3(points);
      const geometry = new THREE.TubeGeometry(curve, rings, 1, sides, false);
      const p = geometry.attributes.position;
      const tone = new Float32Array(p.count).fill(seed);
      const centre = new THREE.Vector3();
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        const t = Math.floor(i / (sides + 1)) / rings;
        curve.getPointAt(t, centre);
        v.fromBufferAttribute(p, i).sub(centre).multiplyScalar(radius(t)).add(centre);
        p.setXYZ(i, v.x, v.y, v.z);
      }
      geometry.setAttribute('tone', new THREE.BufferAttribute(tone, 1));
      group.add(new THREE.Mesh(geometry, bark));
      return curve;
    };

    const tips: THREE.Vector3[] = [];
    const strands = 15;
    for (let i = 0; i < strands; i++) {
      const a0 = (i / strands) * Math.PI * 2;
      const k = rand(i + 3);
      const at = (y: number, r: number, turn: number) =>
        new THREE.Vector3(Math.cos(a0 + turn) * r, y, Math.sin(a0 + turn) * r);
      const spread = 13 + k * 11;
      const crown = 43 + rand(i + 40) * 20;
      const points = [
        at(-1.2, 15 + k * 6, -0.5 + k * 0.3), at(0.5, 9 + k * 3, -0.25), at(1.7, 5.4, 0), at(5.5, 3.1, 0.3), at(13, 2.35, 0.95),
        at(21, 2.3, 1.65), at(28, 3.4, 2.2), at(35 + k * 3, 7.5, 2.5), at(crown - 4, spread * 0.8, 2.65), at(crown, spread, 2.75),
      ];
      const thick = 0.95 + rand(i + 9) * 0.45;
      const curve = tube(points, (t) => thick * (0.32 + 0.9 * ease(0, 0.16, t)) * (1 - 0.86 * ease(0.42, 1, t)), rand(i), 84, 9);
      for (let b = 0; b < 4; b++) {
        const from = curve.getPointAt(0.68 + b * 0.075);
        const angle = a0 + 2.6 + (b % 2 ? 1 : -1) * (0.5 + rand(i * 7 + b) * 0.7);
        const reach = 6 + rand(i * 5 + b) * 6;
        const end = from.clone().add(new THREE.Vector3(Math.cos(angle) * reach, 2 + rand(i + b * 3) * 7, Math.sin(angle) * reach));
        const middle = from.clone().lerp(end, 0.5).add(new THREE.Vector3(0, 1.6, 0));
        tube([from, middle, end], (t) => 0.3 * (1 - t * 0.85), rand(i + b), 14, 5);
        tips.push(middle, end, end.clone().lerp(middle, 0.4));
      }
      tips.push(points[9], points[8]);
    }

    const core = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 2.9, 30, 24, 1, true),
      this.shader(
        `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        `${NOISE_GLSL}${FOG_GLSL} uniform float uTime, uHeart; varying vec3 vW;
        void main(){ float n = fbm(vec2(atan(vW.x, vW.z + 24.) * 2., vW.y * .3 - uTime * .35));
          vec3 c = mix(vec3(1.,.32,.06), vec3(1.,.78,.36), n) * (1. + n * 2.2) * uHeart * smoothstep(30., 6., vW.y);
          gl_FragColor = vec4(fogged(c, vW), 1.); }`
      )
    );
    core.position.y = 14;
    group.add(core);

    const count = 5200;
    const leaf = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(1, 0.5, 1, 1),
      this.shader(
        `varying vec2 vUv; varying vec3 vW; varying float vK; uniform float uTime;
        void main(){ vUv = uv; vec4 o = instanceMatrix * vec4(0.,0.,0.,1.); vK = fract(o.x * 7.3 + o.z * 3.1);
          vec3 p = position; p.y += sin(uTime * 1.6 + o.x + o.y) * .16 * p.x;
          vec4 w = modelMatrix * instanceMatrix * vec4(p, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
        `${FOG_GLSL} uniform float uTime, uHeart, uSun, uStorm, uFlash; uniform vec3 uSky; varying vec2 vUv; varying vec3 vW; varying float vK;
        void main(){ vec2 q = vUv * 2. - 1.; if(abs(q.y) > 1. - q.x * q.x) discard;
          vec3 night = mix(vec3(.03,.42,.36), vec3(.95,.62,.16), smoothstep(.45, .95, vK));
          vec3 day = mix(vec3(.9,.13,.10), vec3(1.,.55,.12), vK);
          float tw = .65 + .5 * sin(uTime * (1. + vK) + vK * 40.);
          vec3 c = mix(night * (.3 + tw * .8) * (.35 + uHeart * .5), day * (.35 + .35 * tw), uSun);
          c = mix(c, vec3(.35,.06,.05), uStorm * .75) + uFlash * .25;
          c *= .7 + .5 * smoothstep(0., .1, abs(q.y));
          gl_FragColor = vec4(fogged(c, vW), 1.); }`,
        { side: THREE.DoubleSide }
      ),
      count
    );
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < count; i++) {
      const tip = tips[Math.floor(rand(i + 0.5) * tips.length)];
      const r = 0.6 + Math.pow(rand(i + 0.7), 0.7) * 4.6;
      const a = rand(i + 0.2) * Math.PI * 2;
      const b = Math.acos(2 * rand(i + 0.9) - 1);
      const s = 0.45 + rand(i + 0.1) * 0.75;
      q.setFromEuler(new THREE.Euler(rand(i) * 6, rand(i + 0.3) * 6, rand(i + 0.6) * 6));
      m.compose(new THREE.Vector3(tip.x + Math.sin(b) * Math.cos(a) * r, tip.y + Math.cos(b) * r * 0.7, tip.z + Math.sin(b) * Math.sin(a) * r), q, new THREE.Vector3(s, s, s));
      leaf.setMatrixAt(i, m);
    }
    leaf.frustumCulled = false;
    group.add(leaf);
  }

  private buildForest() {
    const looks = [
      skin({ a: '#ffffff', b: '#7fa6a8', glow: '#58ffe0', glowK: 1.5, gills: 1, spots: 2.6, wet: 0.2 }),
      skin({ a: '#ffffff', b: '#6b7ba0', glow: '#7fc4ff', glowK: 1.5, gills: 1, wet: 0.3 }),
      skin({ a: '#ffffff', b: '#9a7f86', glow: '#ffb070', glowK: 1.3, gills: 1, spots: 1.9, wet: 0.2 }),
    ];
    const colours = [
      ['#1f8c8a', '#2a6fa8', '#3fb59a', '#d9536a'], ['#3b58b8', '#2b86b0', '#5a4bb0'], ['#e0693f', '#c94a5c', '#e39a3a', '#2f8f9a'],
    ];
    looks.forEach((l) => { l.uniforms.uLife.value = 0.85; });
    const spots: [number, number, number, number][] = [
      // Framing for the opening shots: kind, x, z, size
      [0, -7.5, 19, 1.5], [2, -10.5, 12, 2.3], [2, 11.5, 14.5, 1.7], [0, 9.4, 18.6, 0.85], [1, 8.3, 17.2, 0.55], [1, -5.6, 20.3, 0.5],
      [0, -13, 3, 2.6], [2, 13.5, 2, 3.1], [1, -9.5, -8, 2.4], [0, 10.5, -8.5, 2.2], [2, -16, -10, 4.4], [0, 18, -13, 4.6], [1, 13, -4, 1.4], [1, -11.5, 6.5, 0.9],
    ];
    for (let i = 0; spots.length < 150 && i < 900; i++) {
      const a = rand(i + 11) * Math.PI * 2;
      const r = 15 + Math.pow(rand(i + 12), 0.8) * 62;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (z > 5 && Math.abs(x - z * 0.2) < 10 + (z - 5) * 0.2) continue;
      if (Math.hypot(x, z - TREE.z) < 15) continue;
      spots.push([Math.floor(rand(i + 13) * 3), x, z, 0.8 + Math.pow(rand(i + 14), 1.6) * (1.5 + r * 0.075)]);
    }
    for (let i = 0; i < 330; i++) {
      const a = rand(i + 500) * Math.PI * 2;
      const r = 8.2 + Math.pow(rand(i + 501), 1.4) * 34;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (Math.hypot(x, z - TREE.z) < 6) continue;
      spots.push([Math.floor(rand(i + 502) * 3), x, z, 0.1 + rand(i + 503) * 0.26]);
    }
    looks.forEach((material, kind) => {
     // Three levels of detail, chosen once by size
     for (const [from, to, around, along] of [[0, 0.45, 14, 12], [0.45, 2.7, 30, 20], [2.7, 99, 44, 28]]) {
      const mine = spots.filter((s) => s[0] === kind && s[3] >= from && s[3] < to);
      const mesh = new THREE.InstancedMesh(forestShape(kind as 0 | 1 | 2, around, along), material, mine.length);
      const m = new THREE.Matrix4();
      mine.forEach(([, x, z, s], i) => {
        const lean = new THREE.Euler((rand(i + 60) - 0.5) * 0.26, rand(i + 61) * 6, (rand(i + 62) - 0.5) * 0.26);
        m.compose(new THREE.Vector3(x, groundAt(x, z) - 0.05, z), new THREE.Quaternion().setFromEuler(lean), new THREE.Vector3(s, s * (0.85 + rand(i + 63) * 0.5), s));
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new THREE.Color(colours[kind][Math.floor(rand(i + 64) * colours[kind].length)]));
      });
      mesh.frustumCulled = false;
      this.scene.add(mesh);
     }
    });

  }

  private rain!: THREE.LineSegments;
  private buildAir() {
    const n = 1500;
    const at = new Float32Array(n * 3);
    const k = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const r = Math.pow(rand(i + 0.11), 0.6) * 34;
      const a = rand(i + 0.31) * Math.PI * 2;
      at.set([Math.cos(a) * r, rand(i + 0.51) * (i % 3 ? 14 : 70), Math.sin(a) * r - 6], i * 3);
      k[i] = rand(i + 0.71);
    }
    const dots = new THREE.BufferGeometry();
    dots.setAttribute('position', new THREE.BufferAttribute(at, 3));
    dots.setAttribute('k', new THREE.BufferAttribute(k, 1));
    const spores = new THREE.Points(dots, this.shader(
      `attribute float k; uniform float uTime, uRatio, uStorm; varying float vK; varying float vA;
      void main(){ vK = k; vec3 p = position; p.y = mod(p.y + uTime * (.12 + k * .3), position.y > 14. ? 70. : 14.);
        p.x += sin(uTime * .35 + k * 60.) * 1.1 + uStorm * sin(uTime * 2. + k * 9.) * 1.5; p.z += cos(uTime * .28 + k * 40.) * 1.1;
        vec4 v = viewMatrix * vec4(p, 1.); float d = -v.z; vA = smoothstep(.6, 3., d) * smoothstep(60., 14., d);
        gl_PointSize = uRatio * (28. + k * 60.) / max(d, 1.); gl_Position = projectionMatrix * v; }`,
      `uniform float uTime, uStorm, uSun; varying float vK; varying float vA;
      void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, .0, d); a = a * a * vA * (.55 + .45 * sin(uTime * 1.5 + vK * 50.));
        vec3 c = mix(vec3(.4,1.,.86), vec3(1.,.74,.34), step(.55, vK)); c = mix(c, vec3(1.,.36,.2), uStorm);
        gl_FragColor = vec4(c * 1.15, a * (1. - uSun * .3)); }`,
      { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
    ));
    spores.frustumCulled = false;
    this.scene.add(spores);

    const mist = this.shader(
      `varying vec2 vUv; varying float vD; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vD = distance(w.xyz, cameraPosition); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `${NOISE_GLSL} uniform vec3 uFog, uLow; uniform float uTime; uniform sampler2D uNoise; varying vec2 vUv; varying float vD; varying vec3 vW;
      void main(){ vec2 q = vUv * 2. - 1.; float a = texture2D(uNoise, vUv * vec2(.8, .32) + vec2(uTime * .004 + vW.z * .13, 0.)).b; a = smoothstep(.3, .8, a) * (1. - q.x*q.x) * (1. - q.y*q.y);
        gl_FragColor = vec4(mix(uFog, uLow, .45) * 1.15, a * .42 * smoothstep(3., 12., vD)); }`,
      { transparent: true, depthWrite: false, side: THREE.DoubleSide }
    );
    for (let i = 0; i < 9; i++) {
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(64, 9 + (i % 3) * 4), mist);
      sheet.position.set((rand(i) - 0.5) * 24, 2.5 + rand(i + 5) * 3.5, 1 - i * 5.5);
      if (i < 2) sheet.position.z -= 8;
      this.scene.add(sheet);
    }

    const beams = this.shader(
      `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      `uniform float uTime, uStorm, uSun; varying vec2 vUv; void main(){ float x = 1. - abs(vUv.x * 2. - 1.); float a = x * x * smoothstep(0., .5, vUv.y) * smoothstep(1., .75, vUv.y);
        gl_FragColor = vec4(vec3(.55,.95,.95), a * .085 * (.8 + .2 * sin(uTime * .5 + vUv.y * 3.)) * (1. - uStorm) * (1. - uSun)); }`,
      { transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }
    );
    [[-8, -7, 0.24], [-2, -10, 0.12], [7, -8, -0.2], [13, -14, -0.3], [-15, -13, 0.36]].forEach(([x, z, lean], i) => {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(3.4 + (i % 3) * 1.6, 34), beams);
      beam.position.set(x, 15, z);
      beam.rotation.z = lean;
      this.scene.add(beam);
    });

    const drops = 900;
    const line = new Float32Array(drops * 6);
    const end = new Float32Array(drops * 2);
    for (let i = 0; i < drops; i++) {
      const x = (rand(i + 0.13) - 0.5) * 40;
      const y = rand(i + 0.33) * 22;
      const z = (rand(i + 0.53) - 0.5) * 40;
      line.set([x, y, z, x, y, z], i * 6);
      end[i * 2 + 1] = 1;
    }
    const rainShape = new THREE.BufferGeometry();
    rainShape.setAttribute('position', new THREE.BufferAttribute(line, 3));
    rainShape.setAttribute('end', new THREE.BufferAttribute(end, 1));
    this.rain = new THREE.LineSegments(rainShape, this.shader(
      `attribute float end; uniform float uTime; varying float vA; void main(){ vec3 p = position; float s = 20. + fract(position.x * 3.7) * 9.;
        p.y = mod(p.y - uTime * s, 22.) + end * .85; p.x += p.y * .13; vec4 v = viewMatrix * vec4(p, 1.); vA = smoothstep(1., 5., -v.z) * (1. - end * .8); gl_Position = projectionMatrix * v; }`,
      `uniform float uStorm; varying float vA; void main(){ gl_FragColor = vec4(1., .74, .72, vA * .34 * uStorm); }`,
      { transparent: true, depthWrite: false }
    ));
    this.rain.frustumCulled = false;
    this.scene.add(this.rain);
  }

  private above = new THREE.Group();
  private buildClouds() {
    const sea = new THREE.PlaneGeometry(560, 560, 130, 130);
    sea.rotateX(-Math.PI / 2);
    const clouds = new THREE.Mesh(sea, this.shader(
      `varying vec3 vW; varying float vH; uniform float uTime; uniform sampler2D uNoise;
      void main(){ vec3 p = position; float h = textureLod(uNoise, p.xz * .0075 + vec2(uTime * .002, 0.), 1.).b; vH = h; p.y += (h - .5) * 13.; vec4 w = modelMatrix * vec4(p,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      `${NOISE_GLSL}${FOG_GLSL} uniform float uTime, uSun; uniform sampler2D uNoise; varying vec3 vW; varying float vH;
      void main(){ vec2 p = vW.xz * .0075 + vec2(uTime * .002, 0.); vec2 e = vec2(-.004, -.014);
        float n = texture2D(uNoise, p * 3.).b * .35 + vH; float s = texture2D(uNoise, (p + e) * 3.).b * .35 + texture2D(uNoise, p + e).b;
        float lit = clamp(.45 + (n - s) * 3.2, 0., 1.);
        vec3 c = mix(vec3(.13,.06,.24), vec3(.80,.27,.26), lit); c = mix(c, vec3(1.1,.62,.34), smoothstep(.6, 1., n) * lit);
        float hole = smoothstep(1.5, 9., length(vW.xz - vec2(0., -24.)));
        gl_FragColor = vec4(fogged(c, vW), smoothstep(.0, .3, n) * mix(.8, 1., hole) * uSun); }`,
      { transparent: true, side: THREE.DoubleSide }
    ));
    clouds.position.y = CLOUDS;
    this.above.add(clouds);

    const rock = this.shader(
      `varying vec3 vW; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
      `${NOISE_GLSL}${FOG_GLSL} varying vec3 vW; varying vec3 vN;
      void main(){ vec3 N = normalize(vN); float l = clamp(dot(N, normalize(vec3(-.75,.45,.15))), 0., 1.); float snow = smoothstep(.62, .86, N.y + fbm(vW.xz * .4) * .22);
        vec3 c = mix(vec3(.07,.035,.16), vec3(.36,.24,.46), snow) * (.45 + l * vec3(2.4,1.0,.6)); gl_FragColor = vec4(fogged(c, vW), 1.); }`
    );
    const range = new THREE.PlaneGeometry(420, 150, 230, 90);
    range.rotateX(-Math.PI / 2);
    const p = range.attributes.position;
    const smooth = (x: number, z: number) => {
      const xi = Math.floor(x);
      const zi = Math.floor(z);
      const fx = ease(0, 1, x - xi);
      const fz = ease(0, 1, z - zi);
      const at = (i: number, j: number) => rand(i * 1.7 + j * 57.31 + 900);
      return mix(mix(at(xi, zi), at(xi + 1, zi), fx), mix(at(xi, zi + 1), at(xi + 1, zi + 1), fx), fz);
    };
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const z = p.getZ(i);
      let height = 0;
      let weight = 1;
      let size = 0.019;
      for (let o = 0; o < 6; o++) {
        const ridge = 1 - Math.abs(smooth(x * size + o * 31, z * size + o * 17) * 2 - 1);
        height += Math.pow(ridge, 1.7) * weight;
        weight *= 0.47;
        size *= 2.07;
      }
      // Leave a gap in the middle for the sun
      const valley = 0.42 + 0.58 * ease(14, 85, Math.abs(x + 26));
      p.setY(i, (height * 34 - 14) * valley * ease(75, 30, Math.abs(z)));
    }
    range.computeVertexNormals();
    const peaks = new THREE.Mesh(range, rock);
    peaks.position.set(0, CLOUDS - 6, -150);
    this.above.add(peaks);
    this.scene.add(this.above);
  }

  /** Scroll position, in beats. The camera catches up smoothly. */
  goTo(beat: number, now = false) {
    this.target = Math.max(0, Math.min(BEATS - 1, beat));
    if (now || this.still) this.beat = this.still ? Math.round(this.target) : this.target;
    if (this.still) this.render();
  }

  /** Trust after the first and second decisions, 0 to 1. */
  setOutcome(first: Trust, second: Trust) {
    this.first = first;
    this.second = second;
    const colour = (t: Trust) => {
      const mean = MEMBERS.reduce((s, id) => s + t[id], 0) / MEMBERS.length;
      return mean > 0.6 ? '#ffb53a' : '#ff3a24';
    };
    this.tint[0].set(colour(first));
    this.tint[1].set(colour(second));
    if (this.still) this.render();
  }

  look(x: number, y: number) {
    this.pointer.set(x, y);
  }

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.size = { w, h };
    this.renderer.setPixelRatio(this.quality);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.quality);
    this.composer.setSize(w, h);
    this.bloom.setSize(w * this.quality * 0.4, h * this.quality * 0.4);
    this.u.uRatio.value = this.quality * (h / 900);
    this.camera.aspect = w / h;
    if (!this.raf) this.render();
  }

  start() {
    if (this.still) return this.render();
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(0.08, (now - this.last) / 1000);
      this.last = now;
      this.time += delta;
      // Give up resolution before smoothness on integrated graphics.
      if (++this.frames > 40) {
        this.slow = delta > 0.026 ? this.slow + 1 : Math.max(0, this.slow - 0.7);
        if (this.slow > 28 && this.quality > 0.66) {
          this.quality = Math.max(0.66, this.quality * 0.82);
          this.slow = 0;
          this.frames = 0;
          this.resize();
        }
      }
      this.beat += (this.target - this.beat) * (1 - Math.exp(-delta * 4.2));
      this.render(delta);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  destroy() {
    this.stop();
    this.onFrame = null;
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points || o instanceof THREE.LineSegments) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    });
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private spare = new THREE.Vector3();
  /** Screen position of a character's head, in pixels. */
  project(id: MemberId): { x: number; y: number; behind: boolean } {
    const v = this.cast[id].headPosition(this.spare).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.size.w, y: (0.5 - v.y * 0.5) * this.size.h, behind: v.z > 1 };
  }

  private gaze(id: MemberId, t: number): THREE.Vector3 {
    const at = this.spare;
    const seat = (who: MemberId) => at.set(SEATS[who][0], 0, SEATS[who][1]);
    if (id === 'elder') return t > 7.6 ? at.copy(TREE) : at.set(0, 0, -3);
    if (t < 4.6) return at.copy(this.camera.position);
    if (t < 5.1) return id === 'morel' ? at.copy(this.camera.position) : seat('morel');
    if (t < 5.6) return id === 'inkcap' ? seat('morel') : seat('inkcap');
    if (t < 7.4) return at.copy(this.camera.position);
    if (t < 8.5) return at.set(-9, 0, 12);
    return seat('elder');
  }

  private render(delta = 0.016) {
    const t = this.beat;
    const i = Math.min(BEATS - 2, Math.floor(t));
    const f = t - i;
    const s = f * f * (3 - 2 * f);
    const a = this.palette[i];
    const b = this.palette[i + 1];
    const wa = WEATHER[i];
    const wb = WEATHER[i + 1];
    const u = this.u;
    air.uTime.value = this.time;
    air.uFog.value.lerpColors(a.fog, b.fog, s);
    air.uSky.value.lerpColors(a.sky, b.sky, s);
    air.uEarth.value.lerpColors(a.earth, b.earth, s);
    air.uKey.value.lerpColors(a.key, b.key, s);
    air.uRim.value.lerpColors(a.rim, b.rim, s);
    u.uTop.value.lerpColors(a.top, b.top, s);
    u.uMid.value.lerpColors(a.mid, b.mid, s);
    u.uLow.value.lerpColors(a.low, b.low, s);
    // Passing through the cloud layer, everything whites out for a moment.
    const inCloud = Math.exp(-Math.pow((this.camera.position.y - CLOUDS + 1) / 5, 2));
    air.uFogD.value = mix(wa.density, wb.density, s) + inCloud * 0.16;
    air.uFog.value.lerp(DAWN_FOG, inCloud);
    u.uStorm.value = mix(wa.storm, wb.storm, s);
    u.uSun.value = ease(10.35, 10.75, t);
    u.uStars.value = mix(wa.stars, wb.stars, s);
    u.uRoots.value = mix(wa.roots, wb.roots, s);
    this.bloom.strength = mix(wa.bloom, wb.bloom, s);
    this.above.visible = t > 10.2;
    this.rain.visible = u.uStorm.value > 0.02;

    // One soft flash of lightning every seven seconds.
    const cycle = this.time % 7;
    air.uFlash.value = this.still ? 0 : u.uStorm.value * (Math.exp(-cycle * 5) * 0.9 + Math.exp(-Math.pow((cycle - 0.45) * 6, 2)) * 0.35);

    u.uWave1.value = ease(6.4, 7.35, t) * 56;
    u.uWave2.value = ease(8.35, 9.1, t) * 56;
    let mean = 0;
    for (const id of MEMBERS) {
      const c = this.cast[id];
      const far = Math.hypot(SEATS[id][0], SEATS[id][1] - 4.4) + 0.5;
      let trust = 0.62;
      if (this.first) trust = mix(trust, this.first[id], ease(far - 1, far + 2, u.uWave1.value));
      if (this.second) trust = mix(trust, this.second[id], ease(far - 1, far + 2, u.uWave2.value));
      c.trust = trust;
      mean += trust / MEMBERS.length;
      c.talking = (id === 'morel' && t > 4.62 && t < 4.98) || (id === 'inkcap' && t > 5.08 && t < 5.5) ? 1 : 0;
      c.root.visible = t < 10;
    }
    // Bracket ducks underground while the other two are introduced, then pops back up.
    const ducked = ease(1.4, 1.75, t) * (1 - ease(3.3, 3.7, t));
    this.cast.bracket.root.position.y = ducked * -4.6;
    u.uHeart.value = mix(0.35, 1.15, ease(0.25, 0.8, mean)) * (this.still ? 1 : 1 + Math.sin(this.time * 1.4) * 0.07);

    const narrow = this.size.w / this.size.h < 0.95;
    const travel = (i + s) / (BEATS - 1);
    this.path.getPoint(travel, this.camera.position);
    const aim = this.aim.getPoint(travel, this.spare).clone();
    if (narrow) this.camera.position.sub(aim).multiplyScalar(mix(SHOTS[i].back ?? 1.28, SHOTS[i + 1].back ?? 1.28, s)).add(aim);
    this.camera.position.y = Math.max(0.9, this.camera.position.y);
    if (!this.still) {
      this.drift.lerp(this.pointer, Math.min(1, delta * 2.5));
      const reach = this.camera.position.distanceTo(aim) * 0.045;
      this.camera.position.x += this.drift.x * reach + Math.sin(this.time * 0.37) * reach * 0.12;
      this.camera.position.y += this.drift.y * reach * -0.6 + Math.sin(this.time * 0.51) * reach * 0.1;
      const shake = u.uStorm.value * 0.022;
      this.camera.position.x += Math.sin(this.time * 17) * shake;
      this.camera.position.y += Math.sin(this.time * 23) * shake;
    }
    this.camera.lookAt(aim);
    const { w, h } = this.size;
    const side = narrow ? 0 : mix(SHOTS[i].side, SHOTS[i + 1].side, s);
    const rise = narrow ? 0.2 + 0.2 * (1 - ease(0.2, 0.9, t)) + 0.15 * Math.exp(-Math.pow((t - 8) * 2.4, 2)) : mix(SHOTS[i].rise ?? 0, SHOTS[i + 1].rise ?? 0, s);
    this.camera.setViewOffset(w, h, -side * w, rise * h, w, h);

    for (const id of MEMBERS) this.cast[id].update(this.time, delta, this.gaze(id, t), this.still);
    this.camera.updateMatrixWorld();
    this.composer.render();
    this.onFrame?.(this);
  }
}

const DAWN_FOG = new THREE.Color('#ffd9c2');
