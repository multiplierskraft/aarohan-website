import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { air, ease, FOG_GLSL, forestShape, NOISE_GLSL, sculpt, skin } from '../story/fungi';
import { softBloom } from '../story/glow';
import { create, Creature, serpent } from './creatures';
import { limb, rand, V3 } from './parts';
import { setPixel } from './stage';

/** Three layers of noise instead of five: enough for soft shapes, and much cheaper across a whole screen. */
const SOFT_GLSL = `${NOISE_GLSL}
float soft(vec2 p){ return .53 * vnoise(p) + .29 * vnoise(p * 2.1 + 3.7) + .16 * vnoise(p * 4.3 + 8.1); }`;

/** The opening scene: an island adrift at twilight, with lanterns, small visitors and a far-off dragon. */
export class Island {
  private renderer: THREE.WebGLRenderer;
  private composer: EffectComposer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.1, 500);
  private islands: { group: THREE.Group; y: number; seed: number }[] = [];
  private visitors: { creature: Creature; move: (t: number, root: THREE.Group) => void; act: (t: number) => number }[] = [];
  private dragon: ReturnType<typeof serpent>;
  private lanterns!: THREE.InstancedMesh;
  private lanternAt: [number, number, number, number][] = [];
  private bloom = softBloom(0.55, 0.8, 0.78);
  private pointer = new THREE.Vector2();
  private drift = new THREE.Vector2();
  private raf = 0;
  private last = 0;
  private time = 12;
  private slow = 0;
  private frames = 0;
  private leave = 0;
  private quality = Math.min(window.devicePixelRatio || 1, 1.25);

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.composer = new EffectComposer(this.renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.buildSky();
    this.addIsland([0, -4.7, -8], 10.5, 1, 0);
    this.addIsland([-21, 2.2, -26], 4.4, 0.55, 7);
    this.addIsland([22, 5.4, -30], 4.8, 0.55, 19);
    this.addIsland([12.5, -4.6, -46], 6, 0.6, 31);
    this.buildLanterns();

    const far: V3[] = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26; far.push([-12 + t * 24, Math.sin(t * 9) * 2.1 * (1 - t * 0.4), Math.cos(t * 7) * 1.2]); }
    this.dragon = serpent(far, 0.62);
    this.dragon.head.rotation.set(0, 1.35, 0);
    for (const s of [-1, 1]) {
      const wing = new THREE.Mesh(sculpt(new THREE.PlaneGeometry(7, 5, 18, 10), (v) => {
        const t = v.x / 7 + 0.5;
        const low = 0.5 - v.y / 5;
        v.set(t * 8 * s, (1 - low * (1 - t * 0.75)) * 2.4 * Math.sin(t * 2.2) - low * (2.6 - Math.abs(Math.sin(t * Math.PI * 3)) * 0.9), -t * 1.5);
        return 0.6;
      }), skin({ a: '#ff8a8a', b: '#5a1a6a' }));
      wing.name = 'wing';
      wing.position.set(2.5, 0.8, 0);
      wing.userData.side = s;
      this.dragon.root.add(wing);
    }
    this.scene.add(this.dragon.root);

    const visit = (id: 'fairy' | 'ufo' | 'monkey', size: number, move: (t: number, root: THREE.Group) => void, act: (t: number) => number) => {
      const creature = create(id);
      const holder = new THREE.Group();
      holder.add(creature.root);
      holder.scale.setScalar(size);
      this.scene.add(holder);
      this.visitors.push({ creature, move: (t) => move(t, holder), act });
    };
    // Each keeps to a side, so the words in the middle stay clear.
    const wide = () => Math.min(1, this.camera.aspect / 1.6);
    visit('fairy', 0.62, (t, r) => { r.position.set((7.4 + Math.sin(t * 0.4) * 0.6) * wide(), 0.4 + Math.sin(t * 0.7) * 0.5, 1); r.rotation.y = -0.35; }, (t) => ease(0.6, 0.9, Math.sin(t * 0.6)));
    visit('ufo', 0.62, (t, r) => { r.position.set((-8.6 + Math.sin(t * 0.3) * 0.9) * wide(), 3.3 + Math.sin(t * 0.5) * 0.35, -3); r.rotation.y = 0.3; }, (t) => ease(0.2, 0.7, Math.sin(t * 0.5 + 2)));
    visit('monkey', 0.52, (t, r) => { r.position.set((9.2 + Math.sin(t * 0.22 + 1) * 0.8) * wide(), 4.1 + Math.sin(t * 0.4) * 0.4, -2.5); r.rotation.set(0, -0.4, Math.sin(t * 0.3) * 0.25); }, (t) => ease(0.4, 0.8, Math.sin(t * 0.45 + 4)));
  }

  private shader(vertexShader: string, fragmentShader: string, options: THREE.ShaderMaterialParameters = {}) {
    return new THREE.ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...air }, ...options });
  }

  private buildSky() {
    const sky = new THREE.Mesh(new THREE.SphereGeometry(300, 40, 24), this.shader(
      'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); }',
      `${SOFT_GLSL} uniform float uTime; varying vec3 vD;
      void main(){ vec3 d = normalize(vD); float y = d.y;
        vec3 low = vec3(.20,.040,.115), mid = vec3(.030,.010,.085), top = vec3(.0035,.004,.010);
        vec3 c = mix(low, mid, smoothstep(-.16, .10, y)); c = mix(c, top, smoothstep(.06, .46, y));
        vec2 q = vec2(atan(d.x, -d.z) * 2.2, y * 3.2);
        float n = soft(q * 1.3 + vec2(uTime * .006, 0.)); float m = soft(q * 2.4 + n * 1.6 + 4.);
        c += vec3(.0,.42,.50) * smoothstep(.5, .85, n) * smoothstep(.75, .45, m) * .16 * smoothstep(-.05, .15, y);
        c += vec3(.40,.14,.60) * smoothstep(.45, .85, m) * .12;
        for(int i=0;i<2;i++){ float k = i == 0 ? 60. : 130.; vec2 g = vec2(atan(d.z, d.x) * k, y * k * 1.5); vec2 id = floor(g); vec2 o = hash22(id + float(i) * 31.);
          float s = smoothstep(.11, .0, length(fract(g) - .2 - o * .6)) * step(.9, hash21(id + 9.)); c += s * vec3(.8,.9,1.) * smoothstep(-.02, .25, y) * (.7 + .6 * sin(uTime * (1. + o.x * 2.) + o.y * 40.)) * 1.3; }
        // A ringed moon behind everything
        vec3 at = normalize(vec3(.0, .135, -1.)); vec3 rel = d - at; float r = length(rel) / .165;
        float disc = smoothstep(1., .985, r); vec2 mp = rel.xy / .165; float face = disc > 0. ? soft(mp * 2.2 + 3.) : 0.;
        float lit = clamp(dot(vec3(mp, sqrt(max(0., 1. - r * r))), normalize(vec3(-.5,.55,.65))), 0., 1.);
        c = mix(c, mix(vec3(.10,.04,.22), vec3(.52,.28,.50), face) * (.10 + lit * .42), disc);
        c += vec3(.75,.38,.8) * exp(-max(0., r - 1.) * 3.) * .10 * (1. - disc);
        gl_FragColor = vec4(c, 1.); }`,
      { side: THREE.BackSide, depthWrite: false }
    ));
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    this.scene.add(sky);

    const sea = new THREE.Mesh(new THREE.PlaneGeometry(500, 260, 1, 1), this.shader(
      'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      `${SOFT_GLSL} uniform float uTime; varying vec3 vW; void main(){ vec2 p = vW.xz * .03 + vec2(uTime * .012, 0.); float w = soft(p * 1.4 + 3.) * 1.4; float n = soft(p * 2. + w), s = soft((p + vec2(.03,.05)) * 2. + w);
        vec3 c = mix(vec3(.02,.006,.06), vec3(.26,.07,.19), clamp(.4 + (n - s) * 3.5, 0., 1.)) ; c += vec3(.0,.18,.24) * smoothstep(.55,.8,n) * .35;
        float far = length(vW.xz) / 150.; gl_FragColor = vec4(c, smoothstep(.22, .62, n) * smoothstep(1., .35, far)); }`,
      { transparent: true, depthWrite: false }
    ));
    sea.rotation.x = -Math.PI / 2;
    sea.position.set(0, -13, -60);
    this.scene.add(sea);
  }

  private addIsland(at: V3, radius: number, scale: number, seed: number) {
    const group = new THREE.Group();
    group.position.set(...at);
    this.scene.add(group);
    this.islands.push({ group, y: at[1], seed });
    const edge = (a: number) => 1 + 0.1 * Math.sin(a * 3 + seed) + 0.07 * Math.sin(a * 7 + seed * 2) + 0.03 * Math.sin(a * 17);
    /** The middle dips, so the words can sit above it. */
    const land = (x: number, z: number) => {
      const r = Math.hypot(x, z) / radius;
      const side = Math.abs(x) / radius;
      return radius * (0.16 * ease(0.3, 0.85, side) * ease(1.02, 0.75, r) + 0.02 * Math.sin(x * 1.3 + seed) * Math.sin(z * 1.1)) - ease(0.82, 1, r) * radius * 0.05;
    };
    const ground = sculpt(new THREE.RingGeometry(0.01, radius, 150, 46), (v) => {
      const a = Math.atan2(-v.y, v.x);
      const k = edge(a);
      const x = v.x * k;
      const z = -v.y * k * 0.72;
      v.set(x, land(x, z), z);
      return 0.6;
    });
    group.add(new THREE.Mesh(ground, this.shader(
      'varying vec3 vN; varying vec3 vP; varying vec3 vW; void main(){ vN = normal; vP = position; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      `${NOISE_GLSL}${FOG_GLSL} uniform vec3 uSky, uKey; uniform float uTime; varying vec3 vN; varying vec3 vP; varying vec3 vW;
      void main(){ vec3 N = normalize(vN); if(N.y < 0.) N = -N; float n = fbm(vP.xz * .9), f = fbm(vP.xz * 5.);
        vec3 moss = mix(vec3(.015,.10,.13), vec3(.04,.36,.30), n * .7 + f * .4); vec3 c = moss * (uSky * .9 + uKey * pow(clamp(dot(N, normalize(vec3(-.45,.6,.5))) * .5 + .5, 0., 1.), 2.) * .8);
        float path = abs(fract(n * 3.2 + f * .12) - .5); c += vec3(.0,.95,1.) * smoothstep(.045, .0, path) * (.35 + .35 * sin(uTime * 1.2 + vP.x)) ;
        vec2 g = vP.xz * 5.5; vec2 id = floor(g), o = hash22(id); float bloom = smoothstep(.16, .03, length(fract(g) - .25 - o * .5)) * step(.76, hash21(id + 3.));
        c += mix(vec3(.2,1.,.9), vec3(1.,.6,.9), step(.5, o.x)) * bloom * (.7 + .6 * sin(uTime * 1.6 + o.y * 30.));
        gl_FragColor = vec4(fogged(c, vW), 1.); }`, { side: THREE.DoubleSide }
    )));
    // Rock hanging underneath, veined with light
    const rock = sculpt(new THREE.CylinderGeometry(radius, 0.05, 1, 150, 60, true), (v) => {
      const t = 0.5 - v.y;
      const a = Math.atan2(v.z, v.x);
      const drop = Math.pow(t, 1.25);
      const fall = 1.0 + 0.45 * Math.sin(a * 4 + seed) * t + 0.25 * Math.sin(a * 9 + seed);
      const r = radius * edge(a) * (Math.pow(1 - t, 0.62) + 0.05 * Math.sin(a * 13 + t * 9) * t + 0.08 * Math.sin(a * 6 - t * 7) * t);
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r * 0.72;
      v.set(x, land(Math.cos(a) * radius * edge(a), Math.sin(a) * radius * edge(a) * 0.72) * (1 - t) - drop * radius * 0.62 * fall, z);
      return 1 - t;
    });
    group.add(new THREE.Mesh(rock, this.shader(
      'attribute float tone; varying float vT; varying vec3 vN; varying vec3 vP; varying vec3 vW; void main(){ vT = tone; vN = normal; vP = position; vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
      `${NOISE_GLSL}${FOG_GLSL} uniform vec3 uSky, uKey, uRim; uniform float uTime; varying float vT; varying vec3 vN; varying vec3 vP; varying vec3 vW;
      void main(){ vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW); float n = fbm(vec2(atan(vP.z, vP.x) * 5., vP.y * 1.3)); float s = fbm(vP.xy * vec2(1.8,.6) + 7.);
        vec3 c = mix(vec3(.07,.03,.14), vec3(.34,.19,.42), n) * (uSky * .7 + uKey * pow(clamp(dot(N, normalize(vec3(-.5,.35,.6))) * .5 + .5, 0., 1.), 2.2) * .9);
        float vein = smoothstep(.028, .0, abs(s - .5)) * smoothstep(1., .55, vT); c += vec3(.55,.35,1.) * vein * (1.1 + .7 * sin(uTime * 1.1 + vP.y * 2.));
        c = mix(c, vec3(.03,.22,.2), smoothstep(.93, 1., vT) * .8); c += uRim * pow(1. - abs(dot(N, V)), 3.) * .35; gl_FragColor = vec4(fogged(c, vW), 1.); }`, { side: THREE.DoubleSide }
    )));

    // Mushrooms and trees, tall at the sides and small in the middle
    const looks = [
      skin({ a: '#ffffff', b: '#6fa0b8', glow: '#30f0ff', glowK: 1.4, gills: 1, spots: 2.6, wet: 0.3 }),
      skin({ a: '#ffffff', b: '#8a7ac8', glow: '#b388ff', glowK: 1.5, gills: 1, wet: 0.3 }),
      skin({ a: '#ffffff', b: '#a87a96', glow: '#ffb347', glowK: 1.4, gills: 1, spots: 1.9, wet: 0.25 }),
    ];
    const tints = [['#1f8c9a', '#2a5fb8', '#d9536a'], ['#4b48c8', '#7a4ad0', '#2b86b0'], ['#e0693f', '#c94a7c', '#e39a3a']];
    looks.forEach((l) => { l.uniforms.uLife.value = 1; });
    const count = Math.round(120 * scale + 20);
    const spots: [number, number, number, number][] = [];
    for (let i = 0; i < count * 3 && spots.length < count; i++) {
      const a = rand(i + seed) * Math.PI * 2;
      const r = Math.sqrt(rand(i + seed + 0.4)) * radius * 0.86;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r * 0.68;
      const side = Math.abs(x) / radius;
      const back = ease(0.3, -0.5, z / radius);
      const big = rand(i + seed + 0.8);
      spots.push([Math.floor(rand(i + seed + 0.6) * 3), x, z, radius * (0.012 + ease(0.38, 0.8, side) * Math.pow(big, 2.4) * (0.07 + back * 0.07) + big * 0.014)]);
    }
    const m = new THREE.Matrix4();
    looks.forEach((look, kind) => {
      const mine = spots.filter((s) => s[0] === kind);
      const mesh = new THREE.InstancedMesh(forestShape(kind as 0 | 1 | 2, scale === 1 ? 32 : 18, scale === 1 ? 22 : 12), look, mine.length);
      mine.forEach(([, x, z, s], i) => {
        m.compose(new THREE.Vector3(x, land(x, z) - 0.03, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((rand(i + 60) - 0.5) * 0.3, rand(i) * 6, (rand(i + 62) - 0.5) * 0.3)), new THREE.Vector3(s, s * (0.85 + rand(i + 63) * 0.5), s));
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, new THREE.Color(tints[kind][Math.floor(rand(i + 64) * 3)]));
      });
      mesh.frustumCulled = false;
      group.add(mesh);
    });
    const bark = skin({ a: '#9a6a7a', b: '#2a1440', wet: 0.1 });
    const crowns = [skin({ a: '#2ae0c8', b: '#0a3a6a', glow: '#30f0ff', wet: 0.3 }), skin({ a: '#b388ff', b: '#3a1a8a', wet: 0.3 }), skin({ a: '#ff8a9a', b: '#7a1a6a', wet: 0.3 })];
    [bark, ...crowns].forEach((c) => { c.uniforms.uLife.value = 1; });
    const trees: [number, number, number][] = scale === 1 ? [[-0.74, -0.16, 1.15], [-0.5, -0.42, 0.8], [0.7, -0.2, 1.2], [0.86, 0.06, 0.7], [0.47, -0.45, 0.75], [-0.88, 0.08, 0.6]] : [[-0.3, -0.1, 1.5], [0.35, -0.2, 1.1], [0.02, 0.1, 0.8]];
    trees.forEach(([tx, tz, size], i) => {
      const x = tx * radius;
      const z = tz * radius * 0.72;
      const h = radius * 0.3 * size;
      const tree = new THREE.Group();
      tree.position.set(x, land(x, z) - 0.05, z);
      const lean = (rand(i + seed) - 0.5) * 0.5;
      tree.add(new THREE.Mesh(limb([[0, 0, 0], [lean * h * 0.4, h * 0.45, 0], [lean * h * 0.3, h, 0]], h * 0.075, h * 0.035), bark));
      for (let b = 0; b < 5; b++) {
        const r = h * (0.24 + rand(b + i * 9) * 0.15);
        const blob = new THREE.Mesh(sculpt(new THREE.SphereGeometry(r, 28, 20), (v) => { const n = v.clone().normalize(); const l = Math.sin(n.x * 6 + b) * Math.sin(n.y * 7) * Math.sin(n.z * 6 + i); v.multiplyScalar(1 + l * 0.18); v.y *= 0.72; return 0.4 + n.y * 0.45 + l * 0.3; }), crowns[(i + (b === 4 ? 1 : 0)) % 3]);
        blob.position.set(lean * h * 0.3 + (rand(b * 3 + i) - 0.5) * h * 0.8, h * (0.95 + rand(b * 5 + i) * 0.35), (rand(b * 7 + i) - 0.5) * h * 0.5);
        tree.add(blob);
      }
      group.add(tree);
    });
    // Light spilling over the edge
    if (scale === 1) for (const [x, z, w] of [[-4.6, 7.0, 0.7], [5.4, 6.7, 0.55]]) {
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(w, 7, 1, 30), this.shader(
        'varying vec2 vUv; void main(){ vUv = uv; vec3 p = position; float t = 1. - uv.y; p.z += sqrt(t) * .5; p.x *= 1. + t * .7; gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.); }',
        `${NOISE_GLSL} uniform float uTime; varying vec2 vUv; void main(){ float n = fbm(vec2(vUv.x * 7., vUv.y * 3. + uTime * .9)); float a = (.25 + n) * smoothstep(0., .25, vUv.x) * smoothstep(1., .75, vUv.x) * smoothstep(0., .7, vUv.y) * smoothstep(1., .96, vUv.y); gl_FragColor = vec4(vec3(.25,.9,1.) * a * .75, a); }`,
        { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }
      ));
      fall.position.set(x, -3.75, z);
      group.add(fall);
    }
  }

  private buildLanterns() {
    const body = sculpt(new THREE.SphereGeometry(0.2, 20, 16), (v) => { const t = v.y / 0.2; v.x *= 0.95 - t * -0.22; v.z *= 0.95 - t * -0.22; v.y *= 1.3; return t * 0.5 + 0.5; });
    const n = 46;
    this.lanterns = new THREE.InstancedMesh(body, this.shader(
      'attribute float tone; varying float vT; varying float vK; void main(){ vT = tone; vec4 o = instanceMatrix * vec4(0.,0.,0.,1.); vK = fract(o.x * 3.7); gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position,1.); }',
      'uniform float uTime; varying float vT; varying float vK; void main(){ float f = .9 + .12 * sin(uTime * 4. + vK * 50.); vec3 c = mix(vec3(2.4,1.25,.38), vec3(.95,.28,.10), smoothstep(.1, 1., vT)); gl_FragColor = vec4(c * f, 1.); }'
    ), n);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -26 + rand(i + 2) * 30;
      this.lanternAt.push([side * (4.5 + rand(i) * (10 + -z * 0.35)), -4 + rand(i + 1) * 12, z, rand(i + 3) * 10]);
    }
    this.lanterns.frustumCulled = false;
    this.scene.add(this.lanterns);
  }

  look(x: number, y: number) { this.pointer.set(x, y); }
  /** 0 at the top of the page, 1 once the hero has scrolled away. */
  scroll(t: number) { this.leave = t; }

  resize() {
    const w = this.canvas.clientWidth || 1;
    const h = this.canvas.clientHeight || 1;
    this.renderer.setPixelRatio(this.quality);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(this.quality);
    this.composer.setSize(w, h);
    this.bloom.setSize(w * this.quality * 0.4, h * this.quality * 0.4);
    this.camera.aspect = w / h;
    // Tall screens step back so the island keeps its shape.
    this.camera.fov = 34 + ease(1.3, 0.5, w / h) * 22;
    this.camera.updateProjectionMatrix();
    setPixel(this.scene, h * this.quality);
    if (!this.raf) this.render(0.016);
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
  render(delta: number) {
    const t = this.time;
    air.uTime.value = t;
    air.uFog.value.set('#2a1040');
    air.uFogD.value = 0.013;
    air.uFlash.value = 0;
    air.uSky.value.set('#8a7cff').multiplyScalar(0.62);
    air.uEarth.value.set('#6a1f6a').multiplyScalar(0.5);
    air.uKey.value.set('#ffd2a0').multiplyScalar(1.25);
    air.uRim.value.set('#6af0ff').multiplyScalar(0.8);
    air.uKeyPos.value.set(-9, 12, 16);

    for (const { group, y, seed } of this.islands) {
      group.position.y = y + Math.sin(t * 0.35 + seed) * 0.22;
      group.rotation.y = Math.sin(t * 0.08 + seed) * 0.05;
    }
    this.lanternAt.forEach(([x, y, z, s], i) => {
      const up = ((y + 4 + t * 0.12 + s) % 13) - 4;
      this.matrix.makeRotationZ(Math.sin(t * 0.8 + s) * 0.12).setPosition(x + Math.sin(t * 0.3 + s) * 0.6, up, z);
      this.lanterns.setMatrixAt(i, this.matrix);
    });
    this.lanterns.instanceMatrix.needsUpdate = true;

    for (const v of this.visitors) { v.move(t, v.creature.root); v.creature.update(t, delta, v.act(t)); }

    // The dragon crosses in front of the moon, far away, and comes round again.
    const loop = (t * 0.022 + 0.18) % 1;
    const d = this.dragon.root;
    d.position.set(-95 + loop * 190, 24 + Math.sin(loop * 9) * 4, -120);
    d.rotation.set(Math.sin(t * 0.7) * 0.08, 0, Math.sin(loop * 9 + 1.4) * 0.16);
    d.scale.setScalar(1.05);
    d.children.forEach((c) => { if (c.name === 'wing') { c.rotation.set(0.5, c.userData.side * -1.1, Math.sin(t * 1.9) * 0.5 * c.userData.side); } });
    this.dragon.update(t, delta, 0);

    this.drift.lerp(this.pointer, Math.min(1, delta * 2.2));
    const pan = Math.sin(t * 0.1) * 0.5;
    this.camera.position.set(this.drift.x * 1.8 + pan, 1.1 - this.drift.y * 0.9 + this.leave * 3.2, 21.5 + this.leave * 5);
    this.camera.lookAt(this.drift.x * 0.35, 1.0 - this.leave * 3, -8);
    this.composer.render();
  }
}
