import * as THREE from 'three';
import { air } from '../story/fungi';
import { Creature, CreatureId, serpent } from './creatures';
import { GlobeId, make } from './globes';
import type { V3 } from './parts';

/**
 * One WebGL renderer draws every creature on the page, one after another, and copies each
 * picture into that creature's own 2D canvas. Only creatures on screen are drawn.
 */
interface Slot {
  canvas: HTMLCanvasElement;
  paint: CanvasRenderingContext2D;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  creature: Creature;
  visible: boolean;
  act: number;
  want: number;
  seed: number;
  look: number;
  drawn: () => void;
  first: boolean;
}

export interface ActorHandle { act(on: boolean): void; remove(): void }

const LIGHT = {
  sky: new THREE.Color('#8f8cff').multiplyScalar(0.6), earth: new THREE.Color('#5a1f6a').multiplyScalar(0.5),
  key: new THREE.Color('#ffdcb4').multiplyScalar(1.35), rim: new THREE.Color('#5ae8ff').multiplyScalar(0.9),
  at: new THREE.Vector3(-4, 6.5, 8),
};

/** Every scene shares `air`, so each one sets it just before it draws. */
export function lightCreatures(time: number) {
  air.uTime.value = time;
  air.uFogD.value = 0;
  air.uFlash.value = 0;
  air.uSky.value.copy(LIGHT.sky);
  air.uEarth.value.copy(LIGHT.earth);
  air.uKey.value.copy(LIGHT.key);
  air.uRim.value.copy(LIGHT.rim);
  air.uKeyPos.value.copy(LIGHT.at);
}

class Stage {
  private renderer: THREE.WebGLRenderer;
  private slots = new Set<Slot>();
  private raf = 0;
  private last = 0;
  private time = 0;
  private slow = 0;
  private odd = false;
  private ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  private room = { w: 0, h: 0 };
  private pointer = 0;
  private watcher: IntersectionObserver;

  constructor() {
    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(1);
    this.renderer.setClearColor(0x000000, 0);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.watcher = new IntersectionObserver((entries) => {
      for (const e of entries) for (const s of this.slots) if (s.canvas === e.target) s.visible = e.isIntersecting;
      this.wake();
    }, { rootMargin: '80px' });
    window.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') this.pointer = (e.clientX / window.innerWidth) * 2 - 1; }, { passive: true });
    document.addEventListener('visibilitychange', () => this.wake());
  }

  add(canvas: HTMLCanvasElement, creature: Creature, drawn: () => void, look = 0.35): ActorHandle {
    const scene = new THREE.Scene();
    scene.add(creature.root);
    const slot: Slot = {
      canvas, paint: canvas.getContext('2d')!, scene, camera: new THREE.PerspectiveCamera(24, 1, 0.1, 80), creature,
      visible: false, act: 0, want: 0, seed: Math.random() * 20, look, drawn, first: true,
    };
    this.slots.add(slot);
    this.watcher.observe(canvas);
    return {
      act: (on) => { slot.want = on ? 1 : 0; },
      remove: () => {
        this.watcher.unobserve(canvas);
        this.slots.delete(slot);
        scene.traverse((o) => {
          if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
        });
      },
    };
  }

  private wake() {
    if (this.raf || document.hidden || ![...this.slots].some((s) => s.visible)) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (document.hidden || ![...this.slots].some((s) => s.visible)) return;
    const delta = Math.min(0.08, (now - this.last) / 1000);
    // On slow machines, give up sharpness first and then every other frame.
    this.slow = delta > 0.028 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 40) { this.ratio = Math.max(0.75, this.ratio * 0.85); this.slow = 0; }
    this.odd = !this.odd;
    if (this.ratio > 0.76 || this.odd) {
      this.last = now;
      this.time += delta;
      for (const slot of this.slots) if (slot.visible) this.draw(slot, delta);
    }
    this.raf = requestAnimationFrame(this.tick);
  };

  draw(slot: Slot, delta: number) {
    const w = Math.round(slot.canvas.clientWidth * this.ratio);
    const h = Math.round(slot.canvas.clientHeight * this.ratio);
    if (w < 2 || h < 2) return;
    if (slot.canvas.width !== w || slot.canvas.height !== h) { slot.canvas.width = w; slot.canvas.height = h; }
    if (w > this.room.w || h > this.room.h) {
      this.room = { w: Math.max(w, this.room.w), h: Math.max(h, this.room.h) };
      this.renderer.setSize(this.room.w, this.room.h, false);
    }
    slot.act += (slot.want - slot.act) * (1 - Math.exp(-delta * 7));
    const time = this.time + slot.seed;
    frameCreature(slot.camera, slot.creature, w / h);
    slot.scene.rotation.y += (this.pointer * slot.look - slot.scene.rotation.y) * Math.min(1, delta * 3);
    slot.creature.update(time, delta, slot.act);
    lightCreatures(time);
    setPixel(slot.scene, h);
    this.renderer.setViewport(0, this.room.h - h, w, h);
    this.renderer.setScissor(0, this.room.h - h, w, h);
    this.renderer.setScissorTest(true);
    this.renderer.render(slot.scene, slot.camera);
    slot.paint.clearRect(0, 0, w, h);
    slot.paint.drawImage(this.renderer.domElement, 0, 0, w, h, 0, 0, w, h);
    if (slot.first) { slot.first = false; slot.drawn(); }
  }
}

/** Points are sized in pixels, so they need to know how tall the picture is. */
export function setPixel(scene: THREE.Object3D, height: number) {
  scene.traverse((o) => {
    if (o.userData.puffs) ((o as THREE.Points).material as THREE.ShaderMaterial).uniforms.uPixel.value = height / 150;
  });
}

export function frameCreature(camera: THREE.PerspectiveCamera, creature: Creature, aspect: number) {
  const { y, fit, wide = fit * 0.8 } = creature.frame;
  const tall = Math.max(fit, wide / aspect);
  const away = tall / 2 / Math.tan((camera.fov * Math.PI) / 360);
  camera.aspect = aspect;
  camera.position.set(0, y + tall * 0.1, away);
  camera.lookAt(0, y, 0);
  camera.updateProjectionMatrix();
}

let stage: Stage | null = null;
const theStage = () => (stage ??= new Stage());

export const mountActor = (canvas: HTMLCanvasElement, id: CreatureId | GlobeId, drawn: () => void, look?: number) =>
  theStage().add(canvas, make(id), drawn, look);

/** The dragon around the leaderboard. `box` is the card, as a share of the canvas around it. */
export function mountCoil(canvas: HTMLCanvasElement, box: { x: number; y: number }, drawn: () => void) {
  const aspect = canvas.clientWidth / canvas.clientHeight;
  const tall = 4;
  const w = (tall * aspect * box.x) / 2;
  const h = (tall * box.y) / 2;
  const path: V3[] = [
    [w * 0.05, -h - 0.02, 0.1], [w * 0.55, -h - 0.06, 0.12], [w * 0.96, -h * 0.93, 0.1], [w + 0.05, -h * 0.5, 0], [w + 0.02, h * 0.2, 0.06], [w * 0.98, h * 0.88, 0.1],
    [w * 0.6, h + 0.08, 0.05], [0, h + 0.02, 0.1], [-w * 0.45, h + 0.1, 0.12], [-w * 0.72, h + 0.24, 0.26],
  ];
  const long = serpent(path, 0.125, -1);
  long.head.rotation.set(0.18, -0.25, 0.06);
  const creature: Creature = {
    root: long.root, frame: { y: 0, fit: tall, wide: tall * aspect },
    update(t, delta, act) {
      long.head.rotation.y = -0.2 + Math.sin(t * 0.6) * 0.3;
      long.head.rotation.x = 0.2 + Math.sin(t * 0.9) * 0.08;
      long.update(t, delta, act);
    },
  };
  // No turning with the pointer: it has to stay wrapped around the card.
  return theStage().add(canvas, creature, drawn, 0);
}
