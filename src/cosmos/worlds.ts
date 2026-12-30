import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { air, ease, FOG_GLSL, forestShape, NOISE_GLSL, sculpt } from '../story/fungi';
import { bakeNoise, softBloom } from '../story/glow';
import { create, Creature, serpent } from './creatures';
import { flat, hide, lerp, rand, spike, turned, V3 } from './parts';
import { crown, fir, glsl, mountain, planet, rocket, satellite } from './scenery';
import { setPixel } from './stage';

/** The four guides, left to right, in the order of GAMES in ascentData.ts. */
const GUIDES = ['monkey', 'monk', 'coffee', 'sage'] as const;

/** Something standing in the scene. `tall` replaces its place and size on a narrow screen. */
interface Prop { root: THREE.Object3D; x: number; z: number; lift: number; size: number; tall?: { x?: number; z?: number; lift?: number; size?: number } }

const DROP = 11;
/** The land dips in the middle, so the buttons stay clear, and ends in a cliff above the clouds. */
const land = (x: number, z: number) =>
  1.15 * ease(2.2, 8, Math.abs(x)) + 0.16 * Math.sin(x * 0.9 + 1) * Math.sin(z * 0.8) - DROP * Math.pow(ease(-8, -19, z + Math.sin(x * 0.7) * 1.4), 1.4);

/** The opening scene: the worlds of all four games on one bright horizon, each with its guide. */
export class Worlds {
  /** Name tags, moved to stand at each guide's feet. */
  tags: (HTMLElement | null)[] = [];
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.1, 500);
  private props: Prop[] = [];
  private guides: { creature: Creature; holder: THREE.Group; want: number; act: number }[] = [];
  private moving: ((t: number, delta: number) => void)[] = [];
  private scatter: { mesh: THREE.InstancedMesh; at: [number, number, number][] }[] = [];
  private ground!: THREE.Mesh;
  private dragon!: ReturnType<typeof serpent>;
  private lanterns!: THREE.InstancedMesh;
  private lanternAt: [number, number, number, number][] = [];
  private bloom = softBloom(0.26, 0.7, 1.0);
  private u = { uNoise: { value: null as THREE.Texture | null }, uRatio: { value: 1 } };
  private pointer = new THREE.Vector2();
  private drift = new THREE.Vector2();
  private squeeze = 0;
  /** 0 on a wide screen, 1 on a phone. */
  private narrow = 0;
  private raf = 0;
  private last = 0;
  private time = 12;
  private slow = 0;
  private frames = 0;
  private leave = 0;
  private quality = Math.min(window.devicePixelRatio || 1, 1.25);

  /** `empty` leaves out everything but the sky, for backdrops. */
  constructor(private canvas: HTMLCanvasElement, private empty = false) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.u.uNoise.value = bakeNoise(this.renderer);
    this.buildSky();
    this.buildClouds();
    if (empty) return;
    this.buildGround();
    this.buildSteps();
    this.buildOrbit();
    this.buildSummit();
    this.buildLaunch();
    this.buildGrove();
    this.buildLanterns();
    this.buildSparks();
    this.buildDragon();
    const places: [number, number, number, number, number, Prop['tall']][] = [
      // x, z, lift, size, turn
      [-6.9, -1.2, 0.35, 0.86, 0.24, { x: -2.75, z: -2.6, lift: 0.9, size: 0.74 }],
      [-4.15, -2.6, 0.5, 0.84, 0.16, { x: -1.0, z: 0.6, lift: 0.3, size: 0.66 }],
      [4.2, -2.6, 0, 0.82, -0.16, { x: 1.05, z: 0.6, size: 0.66 }],
      [6.8, -1.2, 0, 0.84, -0.24, { x: 2.75, z: -2.6, size: 0.76 }],
    ];
    places.forEach(([x, z, lift, size, turn, tall], i) => {
      const creature = create(GUIDES[i]);
      const holder = new THREE.Group();
      holder.add(creature.root);
      creature.root.rotation.y = turn;
      this.put(holder, x, z, { lift, size, tall });
      this.guides.push({ creature, holder, want: 0, act: 0 });
    });
  }

  private put(root: THREE.Object3D, x: number, z: number, { lift = 0, size = 1, tall }: Partial<Prop> = {}) {
    this.scene.add(root);
    this.props.push({ root, x, z, lift, size, tall });
    return root;
  }

  private shader(vertexShader: string, fragmentShader: string, options: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...air, ...this.u }, ...options });
  }

  private buildSky() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), this.shader(
      'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }',
      `${NOISE_GLSL} uniform float uTime; uniform sampler2D uNoise; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = d.y; float side = abs(d.x);
        vec3 c = mix(${glsl('#ffc46a')}, ${glsl('#ff7f73')}, smoothstep(-.03, .035, y + side * .05));
        c = mix(c, ${glsl('#e0509f')}, smoothstep(.015, .085, y + side * .04)); c = mix(c, ${glsl('#7a3fd6')}, smoothstep(.06, .17, y)); c = mix(c, ${glsl('#2a3fc4')}, smoothstep(.15, .33, y)); c = mix(c, ${glsl('#0f2a86')}, smoothstep(.32, .6, y));
        vec2 q = vec2(atan(d.x, -d.z), y);
        // Curtains of light, in the grove's teal
        float fold = texture2D(uNoise, vec2(q.x * .32 + uTime * .0016, .3)).b; float high = y - .19 - fold * .30 - .03 * sin(q.x * 9. + uTime * .2);
        float curtain = smoothstep(-.015, .02, high) * exp(-max(0., high) * 9.) * (.55 + .7 * texture2D(uNoise, vec2(q.x * 2.2 + fold, uTime * .004)).a);
        c += mix(${glsl('#19f0d0')}, ${glsl('#7a6bff')}, smoothstep(.0, .22, high)) * curtain * .5 * smoothstep(.05, .3, side);
        // The sun rises where the steps lead
        vec3 rel = d - normalize(vec3(0., .004, -1.)); float r = length(rel.xy); float a = atan(rel.y, rel.x);
        float ray = texture2D(uNoise, vec2(a * .42, uTime * .0022)).b * .65 + texture2D(uNoise, vec2(a * 1.1 + .3, uTime * .003)).b * .35;
        c += ${glsl('#ffb36a')} * smoothstep(.38, .72, ray) * exp(-r * 5.) * .5;
        c += ${glsl('#ffd08a')} * exp(-r * 14.) * .55; c = mix(c, vec3(2.0, 1.25, .5), smoothstep(.060, .057, r));
        vec2 w = texture2D(uNoise, vec2(q.x * .5 + uTime * .0012, y * 1.9)).ba; float wisp = smoothstep(.5, .8, w.x * .75 + w.y * .25) * smoothstep(.02, .1, y) * smoothstep(.36, .16, y);
        c = mix(c, ${glsl('#ffb0cf')}, wisp * .4);
        for(int i=0;i<2;i++){ float k = i == 0 ? 60. : 130.; vec2 g = vec2(atan(d.z, d.x) * k, y * k * 1.5); vec2 id = floor(g); vec2 o = hash22(id + float(i) * 31.);
          float s = smoothstep(.12, .0, length(fract(g) - .2 - o * .6)) * step(.86, hash21(id + 9.)); c += s * smoothstep(.12, .34, y) * (.8 + .6 * sin(uTime * (1. + o.x * 2.) + o.y * 40.)) * 1.5; }
        gl_FragColor = vec4(c, 1.); }`,
      { side: THREE.BackSide, depthWrite: false }
    ));
    sky.frustumCulled = false;
    // Last of the solid things, so it is only worked out where it can be seen.
    sky.renderOrder = 5;
    this.scene.add(sky);
  }

  private buildClouds() {
    const puff = sculpt(new THREE.SphereGeometry(1, 22, 15), (v) => {
      const n = v.clone();
      const lump = Math.sin(n.x * 5 + 1) * Math.sin(n.y * 6) * Math.sin(n.z * 5) + 0.5 * Math.sin(n.x * 11) * Math.sin(n.z * 10 + 2);
      v.multiplyScalar(1 + lump * 0.12);
      v.y *= n.y > 0 ? 0.72 : 0.4;
      return n.y * 0.5 + 0.5;
    });
    const n = 120;
    const clouds = new THREE.InstancedMesh(puff, this.shader(
      'varying vec3 vN; varying vec3 vW; void main(){ vN = normalize(mat3(instanceMatrix) * normal); vec4 w = modelMatrix * instanceMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      `varying vec3 vN; varying vec3 vW; void main(){ vec3 N = normalize(vN), V = normalize(cameraPosition - vW); vec3 L = normalize(vec3(-vW.x * .9, 9., -70. - vW.z)); float sun = clamp(dot(N, L) * .6 + .4, 0., 1.);
        vec3 c = mix(${glsl('#6a49d8')}, ${glsl('#f58ac4')}, smoothstep(-.35, .75, N.y)); c = mix(c, ${glsl('#ffd9b0')}, pow(sun, 2.2) * .85);
        c += ${glsl('#ffc27a')} * pow(1. - abs(dot(N, V)), 2.6) * sun * .8;
        float away = length(vW.xz) / 120.; float low = smoothstep(-2., -9., vW.y); c = mix(c, ${glsl('#8a4fdc')}, low * .8);
        c = mix(c, mix(${glsl('#ff9a86')}, ${glsl('#c866c8')}, smoothstep(.0, .6, abs(vW.x) / 60.)), smoothstep(.35, 1., away) * .7); gl_FragColor = vec4(c, 1.); }`
    ), n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const z = -20 - Math.pow(rand(i + 1), 0.8) * 82;
      const x = (rand(i + 2) - 0.5) * (46 - z * 1.7);
      const s = 2.4 + rand(i + 3) * 2.6 - z * 0.035;
      const top = 1.2 - ease(24, 0, Math.abs(x)) * 2.4 + rand(i + 4) * 2.4 * ease(6, 40, Math.abs(x));
      m.compose(new THREE.Vector3(x, top - s * 0.72, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rand(i + 5) * 6, 0)), new THREE.Vector3(s * 1.5, s, s));
      clouds.setMatrixAt(i, m);
    }
    clouds.frustumCulled = false;
    this.scene.add(clouds);
    this.moving.push((t) => { clouds.position.x = Math.sin(t * 0.03) * 2.5; });
  }

  private buildGround() {
    const plane = new THREE.PlaneGeometry(64, 36, 110, 72);
    plane.rotateX(-Math.PI / 2);
    plane.translate(0, 0, -7);
    const p = plane.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, land(p.getX(i), p.getZ(i)));
    plane.computeVertexNormals();
    // One land, four countries: moon dust, snow, launch clay and moss.
    this.ground = new THREE.Mesh(plane, this.shader(
      'varying vec3 vP; varying vec3 vW; varying vec3 vN; void main(){ vP = position; vN = normal; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      `${FOG_GLSL} uniform float uTime; uniform sampler2D uNoise; varying vec3 vP; varying vec3 vW; varying vec3 vN;
      void main(){ vec2 p = vW.xz; float n = texture2D(uNoise, p * .1).b, fine = texture2D(uNoise, p * .15).a; float x = vP.x + (n - .5) * 3.4;
        vec3 N = normalize(vN + vec3(fine - .5, 0., n - .5) * .8);
        float snow = smoothstep(-6.1, -5.2, x), clay = smoothstep(-.6, .8, x), moss = smoothstep(5.0, 6.0, x);
        vec3 low = mix(${glsl('#1f3f9c')}, ${glsl('#8a86ea')}, snow), high = mix(${glsl('#4f8fe6')}, ${glsl('#f2f0ff')}, snow), glow = mix(${glsl('#35f0ff')}, ${glsl('#8fc8ff')}, snow);
        low = mix(low, ${glsl('#8a2a5c')}, clay); high = mix(high, ${glsl('#f08a5e')}, clay); glow = mix(glow, ${glsl('#ffc15a')}, clay);
        low = mix(low, ${glsl('#0b4a52')}, moss); high = mix(high, ${glsl('#2fae86')}, moss); glow = mix(glow, ${glsl('#4dffd2')}, moss);
        float front = clamp(dot(N, normalize(vec3(-.25,.75,.6))), 0., 1.);
        vec3 c = mix(low, high, clamp(n * 1.1 + fine * .5 - .3, 0., 1.)) * (.42 + front * .62);
        float back = smoothstep(2., -13., vW.z); c += ${glsl('#ff9a6a')} * back * exp(-abs(vW.x) * .10) * (.12 + fine * .4);
        vec2 warp = p + (vec2(texture2D(uNoise, p * .06).b, texture2D(uNoise, p * .06 + .4).b) - .5) * 4.6; vec2 web = texture2D(uNoise, warp * .034).rg;
        float d = distance(vW, cameraPosition), wide = .013 + d * .0010; float a = smoothstep(wide * 2.4, 0., web.r), b = smoothstep(wide * 3., 0., web.g) * .4;
        float r = length(p - vec2(0., 2.)); float beat = .5 + .5 * sin(r * .8 - uTime * 1.5 + n * 5.);
        c += glow * (a + b) * (.45 + beat * .95) * smoothstep(-15., -6., vW.z);
        gl_FragColor = vec4(fogged(c, vW), 1.); }`
    ));
    this.scene.add(this.ground);
  }

  /** The ascent itself: steps of light from the visitor's feet to the sun. */
  private buildSteps() {
    const n = 17;
    const steps = new THREE.InstancedMesh(new RoundedBoxGeometry(1.5, 0.2, 0.8, 3, 0.08), this.shader(
      'varying vec3 vN; varying float vK; void main(){ vN = normal; vK = float(gl_InstanceID); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.); }',
      `uniform float uTime; varying vec3 vN; varying float vK; void main(){ float up = smoothstep(.3, .9, vN.y); float lit = pow(max(0., cos((vK - uTime * 3.2) * .37)), 8.);
        gl_FragColor = vec4(mix(${glsl('#e0603a')}, ${glsl('#ffd27a')}, up) * (.75 + lit * 1.5), 1.); }`
    ), n);
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1);
      const x = Math.sin(t * 5.2 + 0.4) * 1.5 * (1 - t * 0.55);
      const z = 3.6 - t * 27;
      m.makeRotationY(Math.cos(t * 5.2 + 0.4) * -0.35).setPosition(x, Math.max(land(x, z), -0.4) + 0.12 + t * t * 1.9, z);
      steps.setMatrixAt(i, m);
    }
    steps.frustumCulled = false;
    this.scene.add(steps);
  }

  private spread(mesh: THREE.InstancedMesh, at: [number, number, number][], tint: (i: number) => string) {
    at.forEach((_, i) => mesh.setColorAt(i, new THREE.Color(tint(i))));
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.scatter.push({ mesh, at });
  }

  /** Random spots between two sides, clear of the steps and of the guides. */
  private spots(count: number, from: number, to: number, seed: number, small: number, big: number, front = 5) {
    const at: [number, number, number][] = [];
    for (let i = 0; at.length < count && i < count * 8; i++) {
      const x = lerp(from, to, rand(i + seed));
      const z = lerp(front, -11, rand(i + seed + 0.37));
      if (Math.abs(x) < 2.1 || [-6.9, -4.15, 4.2, 6.8].some((g) => Math.abs(x - g) < 1.25 && z > -3.4 && z < 3)) continue;
      at.push([x, z, lerp(small, big, Math.pow(rand(i + seed + 0.71), 2.2)) * (z > 2 ? 0.6 : 1)]);
    }
    return at;
  }

  private buildOrbit() {
    const world = planet();
    this.scene.add(world);
    world.userData.wide = [-29, 24.5, -60];
    this.moving.push((t) => { world.rotation.y = t * 0.02; });
    const probe = satellite();
    this.put(probe, -9.6, -7, { lift: 4.6, size: 0.9, tall: { x: -3.2, lift: 5.4, size: 0.6 } });
    this.moving.push((t) => { probe.rotation.set(0.3, t * 0.25, 0.25 + Math.sin(t * 0.5) * 0.12); });
    const ice = hide({ a: '#8af2ff', b: '#3a56e8', glow: '#30f0ff', wet: 0.9 });
    const shard = spike(0.3, 1.5);
    const at = this.spots(34, -15, -5.8, 3, 0.25, 1.15);
    this.spread(new THREE.InstancedMesh(shard, ice, at.length), at, (i) => ['#9ff4ff', '#b8a4ff', '#7ad0ff'][i % 3]);
    // A tall cluster at the edge frames the picture
    const cluster = new THREE.Group();
    [[0, 0, 4.6, 0], [0.75, 0.3, 3.2, -0.22], [-0.8, 0.1, 3.6, 0.2], [0.3, 0.8, 2.0, -0.35], [-0.5, 0.8, 1.5, 0.42]].forEach(([x, z, h, lean]) => {
      const s = new THREE.Mesh(spike(h * 0.17, h), ice);
      s.position.set(x, 0, z);
      s.rotation.z = lean;
      cluster.add(s);
    });
    this.put(cluster, -8.1, 3.6, { size: 1.05, tall: { x: -4.4, z: 1, size: 0.9 } });
  }

  private buildSummit() {
    for (const [x, z, h, seed] of [[-15.5, -30, 17, 1], [-8.4, -36, 12, 5], [-24, -38, 14, 9]]) this.scene.add(Object.assign(mountain(h, seed), { userData: { wide: [x, -4, z] } }));
    const at = this.spots(30, -6.2, -2.3, 40, 0.35, 1.0, 1.5);
    this.spread(new THREE.InstancedMesh(fir(), hide({ a: '#ffffff', b: '#1c5a9a', wet: 0.2 }), at.length), at, (i) => ['#ffffff', '#d4e6ff', '#e8d8ff'][i % 3]);
  }

  private buildLaunch() {
    const ship = rocket();
    this.put(ship.root, 7.7, -11.5, { lift: 0.4, size: 1.28, tall: { x: 4.3, z: -11, size: 1.15 } });
    this.moving.push((t) => ship.update(t));
  }

  private buildGrove() {
    const looks = [
      hide({ a: '#ffffff', b: '#7fa6a8', glow: '#58ffe0', glowK: 1.5, gills: 1, spots: 2.6, wet: 0.2 }),
      hide({ a: '#ffffff', b: '#8a7ac8', glow: '#b49aff', glowK: 1.5, gills: 1, wet: 0.3 }),
      hide({ a: '#ffffff', b: '#b87f86', glow: '#ffb870', glowK: 1.4, gills: 1, spots: 1.9, wet: 0.2 }),
    ];
    const tints = [['#25b0a8', '#e85a72', '#3fc59a'], ['#5b68e8', '#8a5ae8', '#2b9ad0'], ['#ff7a4f', '#e84f7c', '#ffb03a']];
    const at = [...this.spots(95, 5.4, 16, 80, 0.12, 0.8), ...this.spots(34, 2, 5.6, 200, 0.1, 0.3), ...this.spots(26, -8, -2, 300, 0.08, 0.24)];
    looks.forEach((look, kind) => {
      const mine = at.filter((_, i) => i % 3 === kind);
      this.spread(new THREE.InstancedMesh(forestShape(kind as 0 | 1 | 2, 20, 12), look, mine.length), mine, (i) => tints[kind][i % 3]);
    });
    // The big ones lean into the picture, as they do in the grove
    for (const [kind, x, z, size, lean, tint, tall] of [[2, 8.9, 3.4, 1.72, 0.1, '#ff6f58', { x: 5.0, z: 1.5, size: 1.4 }], [0, 11.4, -2.5, 2.3, -0.06, '#1fb0a6', { x: 5.6, size: 1.7 }], [1, 13.5, -7, 3.0, 0.05, '#6a5cf0', { x: 6.6, size: 2 }]] as [0 | 1 | 2, number, number, number, number, string, Prop['tall']][]) {
      const big = new THREE.Mesh(forestShape(kind, 60, 40), looks[kind].clone());
      const m = big.material as THREE.ShaderMaterial;
      m.uniforms = { ...looks[kind].uniforms, uA: { value: new THREE.Color(tint) }, uB: { value: new THREE.Color(tint).multiplyScalar(0.45) } };
      big.rotation.z = lean;
      this.put(big, x, z, { size, tall });
    }
    const tree = crown();
    this.put(tree, 14.6, -12, { size: 1.5, tall: { x: 6.4, size: 1.1 } });
  }

  private buildLanterns() {
    const body = sculpt(new THREE.SphereGeometry(0.2, 20, 16), (v) => { const t = v.y / 0.2; v.x *= 0.95 + t * 0.22; v.z *= 0.95 + t * 0.22; v.y *= 1.3; return t * 0.5 + 0.5; });
    const n = 54;
    this.lanterns = new THREE.InstancedMesh(body, this.shader(
      'attribute float tone; varying float vT; varying float vK; void main(){ vT = tone; vec4 o = instanceMatrix * vec4(0.,0.,0.,1.); vK = fract(o.x * 3.7); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }',
      'uniform float uTime; varying float vT; varying float vK; void main(){ float f = .9 + .12 * sin(uTime * 4. + vK * 50.); vec3 c = mix(vec3(2.7,1.5,.45), vec3(1.25,.38,.12), smoothstep(.1, 1., vT)); gl_FragColor = vec4(c * f, 1.); }'
    ), n);
    for (let i = 0; i < n; i++) {
      const z = -30 + rand(i + 2) * 33;
      this.lanternAt.push([(i % 2 ? 1 : -1) * (4.4 + rand(i) * (8 - z * 0.42)), rand(i + 1) * 15, z, rand(i + 3) * 10]);
    }
    this.lanterns.frustumCulled = false;
    this.scene.add(this.lanterns);
  }

  private buildSparks() {
    const n = 420;
    const at = new Float32Array(n * 3);
    const k = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      at.set([(rand(i + 0.1) - 0.5) * 34, rand(i + 0.3) * 9, 8 - rand(i + 0.5) * 24], i * 3);
      k[i] = rand(i + 0.7);
    }
    const dots = new THREE.BufferGeometry();
    dots.setAttribute('position', new THREE.BufferAttribute(at, 3));
    dots.setAttribute('k', new THREE.BufferAttribute(k, 1));
    const sparks = new THREE.Points(dots, this.shader(
      `attribute float k; uniform float uTime, uRatio; varying float vK; void main(){ vK = k; vec3 p = position; p.y = mod(p.y + uTime * (.12 + k * .25), 9.); p.x += sin(uTime * .35 + k * 60.) * .8;
        vec4 v = viewMatrix * vec4(p, 1.); gl_PointSize = uRatio * (22. + k * 44.) / max(-v.z, 1.); gl_Position = projectionMatrix * v; }`,
      'uniform float uTime; varying float vK; void main(){ float a = smoothstep(.5, 0., length(gl_PointCoord - .5)); a = a * a * (.6 + .4 * sin(uTime * 1.5 + vK * 50.)); gl_FragColor = vec4(mix(vec3(.45,1.,.9), vec3(1.,.8,.42), step(.5, vK)) * 1.3, a); }',
      { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }
    ));
    sparks.frustumCulled = false;
    this.scene.add(sparks);
  }

  private buildDragon() {
    const far: V3[] = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26; far.push([-12 + t * 24, Math.sin(t * 9) * 2.1 * (1 - t * 0.4), Math.cos(t * 7) * 1.2]); }
    this.dragon = serpent(far, 0.68);
    this.dragon.head.rotation.set(0, 1.0, 0);
    const web = hide({ a: '#ffc45a', b: '#e8407a', wet: 0.3 });
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(sculpt(new THREE.PlaneGeometry(7, 5, 18, 10), (v) => {
        const t = v.x / 7 + 0.5;
        const low = 0.5 - v.y / 5;
        v.set(t * 8 * s, (1 - low * (1 - t * 0.75)) * 2.4 * Math.sin(t * 2.2) - low * (2.6 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.9), -t * 1.5);
        return 0.25 + low * 0.7;
      }), web);
      wing.name = 'wing';
      wing.position.set(2.5, 0.8, 0);
      wing.userData.side = s;
      this.dragon.root.add(wing);
    }
    this.scene.add(this.dragon.root);
  }

  look(x: number, y: number) { this.pointer.set(x, y); }
  /** 0 at the top of the page, 1 once the hero has scrolled away. */
  scroll(t: number) { this.leave = t; }
  /** One guide shows off, or stops. */
  greet(i: number, on: boolean) { if (this.guides[i]) this.guides[i].want = on ? 1 : 0; }

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.renderer.setPixelRatio(this.quality);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.quality);
    this.composer.setSize(w, h);
    this.bloom.setSize(w * this.quality * 0.4, h * this.quality * 0.4);
    this.u.uRatio.value = (h * this.quality) / 260;
    this.camera.aspect = w / h;
    // Narrow screens see more of the sky, and the four countries move closer together.
    const narrow = this.narrow = ease(1.45, 0.62, w / h);
    this.camera.fov = 36 + narrow * 14;
    this.camera.updateProjectionMatrix();
    setPixel(this.scene, h * this.quality);
    this.arrange(narrow);
    if (!this.raf) this.render(0.016);
  }

  private arrange(narrow: number) {
    const k = 1 - narrow * 0.58;
    if (k === this.squeeze || this.empty) return;
    this.squeeze = k;
    this.ground.scale.x = k;
    for (const { root, x, z, lift, size, tall = {} } of this.props) {
      const across = lerp(x, tall.x ?? x * 0.42, narrow);
      const deep = lerp(z, tall.z ?? z, narrow);
      root.position.set(across, land(across / k, deep) + lerp(lift, tall.lift ?? lift, narrow), deep);
      root.scale.setScalar(lerp(size, tall.size ?? size, narrow));
    }
    this.scene.children.forEach((c) => { const far = c.userData.wide as V3 | undefined; if (far) c.position.set(far[0] * (1 - narrow * 0.5), far[1] + (c.name === 'planet' ? narrow * 5 : 0), far[2]); });
    const m = new THREE.Matrix4();
    for (const { mesh, at } of this.scatter) {
      at.forEach(([x, z, s], i) => {
        const lean = new THREE.Euler((rand(i + 60) - 0.5) * 0.3, rand(i) * 6, (rand(i + 62) - 0.5) * 0.3);
        m.compose(new THREE.Vector3(x * k, land(x, z) - 0.04, z), new THREE.Quaternion().setFromEuler(lean), new THREE.Vector3(s, s * (0.85 + rand(i + 63) * 0.5), s));
        mesh.setMatrixAt(i, m);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(0.08, (now - this.last) / 1000);
      this.last = now;
      this.time += delta;
      if (++this.frames > 40) {
        this.slow = delta > 0.021 ? this.slow + 1 : Math.max(0, this.slow - 0.7);
        if (this.slow > 28 && this.quality > 0.66) {
          this.quality = Math.max(0.66, this.quality * 0.82);
          this.slow = 0;
          this.frames = 0;
          this.resize();
        }
      }
      this.render(delta);
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  stop() { cancelAnimationFrame(this.raf); this.raf = 0; }

  destroy() {
    this.stop();
    this.scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
    });
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  private matrix = new THREE.Matrix4();
  private spot = new THREE.Vector3();
  render(delta: number) {
    const t = this.time;
    air.uTime.value = t;
    air.uFog.value.set('#d06ac0');
    air.uFogD.value = 0.0045;
    air.uFlash.value = 0;
    air.uSky.value.set('#9a8cff').multiplyScalar(0.62);
    air.uEarth.value.set('#c0508a').multiplyScalar(0.55);
    air.uKey.value.set('#ffe0b8').multiplyScalar(1.55);
    air.uRim.value.set('#ffb27a').multiplyScalar(0.95);
    air.uKeyPos.value.set(-3, 11, 16);

    for (const move of this.moving) move(t, delta);
    if (!this.empty) {
      this.lanternAt.forEach(([x, y, z, s], i) => {
        const up = ((y + t * 0.16 + s) % 15) - 0.5;
        this.matrix.makeRotationZ(Math.sin(t * 0.8 + s) * 0.12).setPosition(x + Math.sin(t * 0.3 + s) * 0.6, up, z);
        this.lanterns.setMatrixAt(i, this.matrix);
      });
      this.lanterns.instanceMatrix.needsUpdate = true;
      // The dragon crosses the sky above the words and comes round again.
      const loop = (t * 0.02 + 0.1) % 1;
      const d = this.dragon.root;
      d.position.set(-52 + loop * 104, 21.5 + Math.sin(loop * 9) * 2.4, -48);
      d.rotation.set(Math.sin(t * 0.7) * 0.08, 0, Math.sin(loop * 9 + 1.4) * 0.16);
      d.scale.setScalar(0.72);
      d.children.forEach((c) => { if (c.name === 'wing') { c.rotation.set(0.5, c.userData.side * -1.1, Math.sin(t * 1.9) * 0.5 * c.userData.side); } });
      this.dragon.update(t, delta, 0);
    }

    this.drift.lerp(this.pointer, Math.min(1, delta * 2.2));
    this.camera.position.set(this.drift.x * 1.1 + Math.sin(t * 0.1) * 0.3, 2.3 - this.drift.y * 0.45 + this.leave * 2, 16 + this.leave * 3);
    this.camera.lookAt(this.drift.x * 0.25, 4.5 + this.narrow * 1.15 - this.leave * 2.4, 0);
    this.camera.updateMatrixWorld();

    this.guides.forEach((g, i) => {
      g.act += (g.want - g.act) * (1 - Math.exp(-delta * 7));
      g.creature.update(t + i * 5, delta, g.act);
      const tag = this.tags[i];
      if (!tag) return;
      this.spot.copy(g.holder.position);
      this.spot.y = land(this.spot.x / this.squeeze, this.spot.z) - 0.1;
      this.spot.z += 0.9;
      this.spot.project(this.camera);
      tag.style.transform = `translate(${((this.spot.x + 1) / 2) * this.canvas.clientWidth}px, ${((1 - this.spot.y) / 2) * this.canvas.clientHeight}px) translate(-50%, 0)`;
    });
    this.composer.render();
  }
}
