// Draws the 3D scenes to pictures. Opened by render-stills.mjs through the dev server.
import * as THREE from 'three';
import type { CreatureId } from '../src/cosmos/creatures';
import { GlobeId, make } from '../src/cosmos/globes';
import { NOISE_GLSL } from '../src/story/fungi';
import { frameCreature, lightCreatures, setPixel } from '../src/cosmos/stage';

/** A creature on a transparent background, part way through its idle or its trick. */
function creature(id: CreatureId | GlobeId, act = 0, w = 640, h = 720, turn = 0) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const made = make(id);
  const scene = new THREE.Scene();
  scene.add(made.root);
  scene.rotation.y = turn;
  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 80);
  frameCreature(camera, made, w / h);
  for (let i = 0; i < 40; i++) made.update(6 + i * 0.03, 0.03, act);
  lightCreatures(7.2);
  setPixel(scene, h);
  renderer.render(scene, camera);
  const url = renderer.domElement.toDataURL('image/png');
  renderer.dispose();
  renderer.forceContextLoss();
  return url;
}


/** The hero, for browsers without WebGL and while it loads. */
async function island(w = 1920, h = 1080) {
  const { Island } = await import('../src/cosmos/island');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `width:${w}px;height:${h}px;display:block`;
  document.body.append(canvas);
  const scene = new Island(canvas);
  scene.resize();
  for (let i = 0; i < 30; i++) scene.render(0.03);
  const url = canvas.toDataURL('image/png');
  canvas.remove();
  scene.destroy();
  return url;
}

/** The second design's hero: all four worlds. `empty` keeps only its sky, for a backdrop. */
async function worlds(w = 1920, h = 1200, empty = false) {
  const { Worlds } = await import('../src/cosmos/worlds');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `width:${w}px;height:${h}px;display:block`;
  document.body.append(canvas);
  const scene = new Worlds(canvas, empty);
  scene.resize();
  for (let i = 0; i < 30; i++) scene.render(0.03);
  const url = canvas.toDataURL('image/png');
  canvas.remove();
  scene.destroy();
  return url;
}

/** Where the sun sits in the last scene, as a share of the picture. */
const MOON = [0.605, 0.315];

/** The grove as it looks in the story, at a given scene. */
async function grove(beat: number, w = 1600, h = 1000, dusk = false) {
  const { World } = await import('../src/story/world');
  const canvas = document.createElement('canvas');
  canvas.style.cssText = `width:${w}px;height:${h}px;display:block`;
  document.body.append(canvas);
  const world = new World(canvas, true);
  if (dusk) {
    // The last scene again, after sunset: the summit behind the booking form.
    const inside = world as unknown as { palette: Record<string, THREE.Color>[]; scene: THREE.Scene; tree: THREE.Material[] };
    const night: Record<string, string> = { top: '#060818', mid: '#2a1250', low: '#b0486c', fog: '#4a2060', sky: '#6a58c0', earth: '#2a1440', rim: '#8ff0ff' };
    for (const [key, value] of Object.entries(night)) inside.palette[11][key].set(value);
    (world as unknown as { renderer: THREE.WebGLRenderer }).renderer.toneMappingExposure = 0.4;
    inside.scene.children.forEach((c) => { if (c instanceof THREE.Group && c.position.z === -24) c.visible = false; });
  }
  world.resize();
  world.goTo(beat);
  let url = canvas.toDataURL('image/png');
  if (dusk) {
    // Warm the pale sun into a low golden moon.
    const image = new Image();
    image.src = url;
    await image.decode();
    const flat = document.createElement('canvas');
    flat.width = image.width;
    flat.height = image.height;
    const paint = flat.getContext('2d')!;
    paint.drawImage(image, 0, 0);
    const wash = (mode: GlobalCompositeOperation, reach: number, stops: [number, string][]) => {
      const x = flat.width * MOON[0], y = flat.height * MOON[1];
      const glow = paint.createRadialGradient(x, y, 0, x, y, flat.height * reach);
      stops.forEach(([at, colour]) => glow.addColorStop(at, colour));
      paint.globalCompositeOperation = mode;
      paint.fillStyle = glow;
      paint.fillRect(0, 0, flat.width, flat.height);
    };
    wash('color', 0.6, [[0, 'rgb(255 170 80 / 0.9)'], [0.25, 'rgb(255 150 90 / 0.6)'], [1, 'rgb(200 90 140 / 0)']]);
    wash('screen', 0.45, [[0, 'rgb(255 180 90 / 0.55)'], [0.17, 'rgb(255 170 90 / 0.4)'], [1, 'rgb(180 70 110 / 0)']]);
    url = flat.toDataURL('image/png');
  }
  world.destroy();
  canvas.remove();
  return url;
}

/** Five mountains for "Who is this for?". Heights and places match AUDIENCES in ascentData.ts. */
function peaks(w = 2000, h = 1000) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setSize(w, h);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, w / h, 0.1, 600);
  camera.position.set(0, 13, 74);
  camera.lookAt(0, 13.5, 0);
  const tops: [number, number, number, string][] = [[-30.5, 0, 13, '#00d8e8'], [-15.4, -4, 18, '#3ad8a0'], [0.4, -9, 27.5, '#ff6b6b'], [16.2, -5, 21, '#ffb347'], [30.4, 0, 14.5, '#b388ff']];
  const hash = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x: number, z: number) => { const i = Math.floor(x), j = Math.floor(z); const f = x - i, g = z - j; const a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b; };
  const ridge = (x: number, z: number) => { let v = 0, k = 1, s = 0.16; for (let o = 0; o < 6; o++) { v += (1 - Math.abs(noise(x * s + o * 9, z * s + o * 5) * 2 - 1)) * k; k *= 0.5; s *= 2.05; } return v / 2; };
  const ground = new THREE.PlaneGeometry(190, 110, 760, 420);
  ground.rotateX(-Math.PI / 2);
  const p = ground.attributes.position;
  const glow = new Float32Array(p.count * 3);
  const colours = tops.map((t) => new THREE.Color(t[3]));
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i) - 26;
    let y = -3 + ridge(x, z) * 3, best = 0;
    tops.forEach(([tx, tz, th], k) => {
      const d = Math.hypot((x - tx) * 1.15, (z - tz) * 0.9);
      const rough = ridge(x * 1.3 + k * 11, z * 1.3);
      const up = th * Math.pow(Math.max(0, 1 - d / (th * 0.82)), 1.12) * (0.8 + rough * 0.42 * Math.min(1, d / 3)) + (d < 1.6 ? 0.2 : 0);
      if (up > y) { y = up; best = k; }
    });
    p.setXYZ(i, x, y, z);
    colours[best].toArray(glow, i * 3);
  }
  ground.setAttribute('glow', new THREE.BufferAttribute(glow, 3));
  ground.computeVertexNormals();
  scene.add(new THREE.Mesh(ground, new THREE.ShaderMaterial({
    vertexShader: 'attribute vec3 glow; varying vec3 vG; varying vec3 vN; varying vec3 vW; void main(){ vG = glow; vN = normal; vW = position; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
    fragmentShader: `${NOISE_GLSL} varying vec3 vG; varying vec3 vN; varying vec3 vW;
      void main(){ vec3 N = normalize(vN); float n = fbm(vW.xz * 1.4); float l = clamp(dot(N, normalize(vec3(-.65,.5,.5))), 0., 1.); float snow = smoothstep(.5, .72, N.y + n * .3) * smoothstep(5., 13., vW.y);
        vec3 rock = mix(vec3(.030,.014,.075), vec3(.10,.05,.18), n); vec3 c = mix(rock, vec3(.17,.15,.34), snow) * (.35 + l * vec3(1.9,1.25,1.3));
        float vein = smoothstep(.035, 0., abs(fbm(vW.xy * vec2(.55,.22) + 3.) - .5)); c += vG * vein * .55 * (1. - snow) * smoothstep(1., 7., vW.y);
        c += vG * pow(1. - clamp(N.z * .8 + .3, 0., 1.), 3.) * .22;
        float mist = smoothstep(7., -3., vW.y + n * 3.); c = mix(c, vec3(.024,.009,.052), mist * .92); float far = clamp((-vW.z - 12.) / 60., 0., 1.); c = mix(c, vec3(.075,.022,.085), far);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })));
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(400, 200), new THREE.ShaderMaterial({
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `${NOISE_GLSL} varying vec2 vUv; void main(){ vec2 q = vUv * vec2(12.,6.); float n = fbm(q), m = fbm(q * 1.7 + n * 1.8);
      vec3 c = mix(vec3(.075,.022,.085), vec3(.0035,.004,.0055), smoothstep(.50, .70, vUv.y)); c += vec3(.0,.22,.28) * smoothstep(.5,.85,n) * .20 + vec3(.32,.12,.5) * smoothstep(.45,.85,m) * .16;
      c *= smoothstep(.80, .66, vUv.y) * .85 + .15;
      vec2 g = vUv * vec2(420.,210.); vec2 id = floor(g), o = hash22(id); c += smoothstep(.12, 0., length(fract(g) - .2 - o * .6)) * step(.94, hash21(id + 5.)) * smoothstep(.5,.6,vUv.y) * .9;
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`, depthWrite: false,
  }));
  sky.position.set(0, 13, -110);
  scene.add(sky);
  renderer.render(scene, camera);
  console.info('peaks', JSON.stringify(tops.map(([x, z, y]) => { const v = new THREE.Vector3(x, y * 0.93, z).project(camera); return [Math.round((v.x * 50 + 50) * 10) / 10, Math.round((50 - v.y * 50) * 10) / 10]; })));
  const url = renderer.domElement.toDataURL('image/png');
  renderer.dispose();
  return url;
}
Object.assign(window, { stills: { creature, island, worlds, grove, peaks } });
