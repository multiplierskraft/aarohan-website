import React, { useEffect, useRef, useState } from 'react';
import { Compass, RotateCcw } from 'lucide-react';
import {
  CAST_MEMBERS,
  CastCharacter,
  SIMULATOR_CHOICES,
  SimulatorChoice,
} from '../data/aarohanData';
import { CastAvatar } from './CastAvatar';

interface TeamNode {
  id: string;
  castId?: CastCharacter['id'];
  ring: number;
  angle: number;
  val: number;
  targetVal: number;
  nextVal: number;
  hit: boolean;
  size: number;
  isLeader?: boolean;
  label?: string;
  phase: number;
  r3: number;
  y3: number;
  x: number;
  y: number;
  pz: number;
  ps: number;
  screenRadius: number;
}

interface PulsePacket {
  from: number;
  to: number;
  t: number;
  rgb: string;
}

interface RippleWave {
  r: number;
  max: number;
  rgb: string;
}

interface AmbientParticle {
  angle: number;
  radius: number;
  y: number;
  speed: number;
  size: number;
}

const BASE_METRICS: [number, number, number] = [60, 60, 60];
const DIAL_LABELS = ['Clarity', 'Team trust', 'Heartwood'];

const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const colorForTrust = (v: number): [number, number, number] => {
  const lo: [number, number, number] = [232, 121, 91];
  const mid: [number, number, number] = [150, 160, 190];
  const hi: [number, number, number] = [242, 181, 68];
  const target = v < 0.6 ? lo : hi;
  const t = v < 0.6 ? (0.6 - v) / 0.6 : (v - 0.6) / 0.4;
  return [
    Math.round(mid[0] + (target[0] - mid[0]) * clamp(t * 1.6)),
    Math.round(mid[1] + (target[1] - mid[1]) * clamp(t * 1.6)),
    Math.round(mid[2] + (target[2] - mid[2]) * clamp(t * 1.6)),
  ];
};

export const TrustSimulator: React.FC = () => {
  const [selectedChoice, setSelectedChoice] = useState<SimulatorChoice | null>(null);
  const [metrics, setMetrics] = useState<[number, number, number]>(BASE_METRICS);
  const [inspectedCastId, setInspectedCastId] = useState<CastCharacter['id']>('morel');
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [isOrbitAdjusted, setIsOrbitAdjusted] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nodesRef = useRef<TeamNode[]>([]);
  const linksRef = useRef<[number, number][]>([]);
  const rippleRef = useRef<RippleWave | null>(null);
  const pulsesRef = useRef<PulsePacket[]>([]);
  const particlesRef = useRef<AmbientParticle[]>([]);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 500, h: 360 });
  const inspectedRef = useRef<CastCharacter['id']>('morel');
  const hoveredRef = useRef<string | null>(null);
  const choiceRef = useRef<SimulatorChoice | null>(null);

  const orbitRef = useRef({
    yaw: 0,
    pitch: 0.62,
    velYaw: 0,
    velPitch: 0,
    dragging: false,
    movedDistance: 0,
    lastX: 0,
    lastY: 0,
  });

  useEffect(() => {
    inspectedRef.current = inspectedCastId;
  }, [inspectedCastId]);

  useEffect(() => {
    hoveredRef.current = hoveredNodeId;
  }, [hoveredNodeId]);

  useEffect(() => {
    choiceRef.current = selectedChoice;
  }, [selectedChoice]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const castIds: CastCharacter['id'][] = [
      'morel',
      'inkcap',
      'puffball',
      'chanterelle',
      'bracket',
    ];
    const castLabels = ['Morel', 'Inkcap', 'Puffball', 'Chanterelle', 'Bracket'];

    if (nodesRef.current.length === 0) {
      const nodes: TeamNode[] = [
        {
          id: 'elder',
          castId: 'elder',
          ring: 0,
          angle: 0,
          val: 0.6,
          targetVal: 0.6,
          nextVal: 0.6,
          hit: true,
          size: 17,
          isLeader: true,
          label: 'ELDER',
          phase: 0,
          r3: 0,
          y3: 16,
          x: 0,
          y: 0,
          pz: 0,
          ps: 1,
          screenRadius: 17,
        },
      ];

      for (let i = 0; i < 5; i++) {
        nodes.push({
          id: castIds[i],
          castId: castIds[i],
          ring: 1,
          angle: (i / 5) * Math.PI * 2 - Math.PI / 2,
          val: 0.6,
          targetVal: 0.6,
          nextVal: 0.6,
          hit: true,
          size: 10.5,
          label: castLabels[i],
          phase: i * 1.15,
          r3: 0,
          y3: 4,
          x: 0,
          y: 0,
          pz: 0,
          ps: 1,
          screenRadius: 10.5,
        });
      }

      for (let i = 0; i < 14; i++) {
        const parentCast = castIds[i % 5];
        nodes.push({
          id: `outer-${i}`,
          castId: parentCast,
          ring: 2,
          angle: (i / 14) * Math.PI * 2 - Math.PI / 2 + 0.2,
          val: 0.6,
          targetVal: 0.6,
          nextVal: 0.6,
          hit: true,
          size: 4.8,
          phase: Math.random() * 6,
          r3: 0,
          y3: -12,
          x: 0,
          y: 0,
          pz: 0,
          ps: 1,
          screenRadius: 5,
        });
      }

      const links: [number, number][] = [];
      for (let i = 1; i <= 5; i++) links.push([0, i]);
      for (let i = 6; i < 20; i++) {
        const direct = 1 + (Math.round(((nodes[i].angle + Math.PI / 2) / (Math.PI * 2)) * 5) % 5);
        links.push([direct, i]);
      }
      for (let i = 1; i <= 5; i++) links.push([i, (i % 5) + 1]);

      nodesRef.current = nodes;
      linksRef.current = links;

      particlesRef.current = Array.from({ length: 28 }, (_, i) => ({
        angle: (i / 28) * Math.PI * 2,
        radius: 60 + (i % 5) * 32,
        y: ((i % 7) - 3) * 14,
        speed: 0.00025 + (i % 4) * 0.0001,
        size: 1.2 + (i % 3) * 0.6,
      }));
    }

    const layout = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth || 500;
      const h = canvas.clientHeight || 360;
      sizeRef.current = { w, h };
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const R = Math.min(w, h);
      nodesRef.current.forEach((n) => {
        n.r3 = n.ring === 0 ? 0 : n.ring === 1 ? R * 0.27 : R * 0.44;
      });
    };

    layout();
    window.addEventListener('resize', layout);

    const project3D = (
      wx: number,
      wy: number,
      wz: number,
      pitch: number,
      yaw: number,
      w: number,
      h: number
    ) => {
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const rx = wx * cy - wz * sy;
      const rz = wx * sy + wz * cy;
      const cx = Math.cos(pitch);
      const sx = Math.sin(pitch);
      const ry = wy * cx - rz * sx;
      const fz = wy * sx + rz * cx;
      const fov = 440;
      const sc = fov / Math.max(130, fov + fz);
      return {
        x: w / 2 + rx * sc,
        y: h / 2 - 4 + ry * sc,
        z: fz,
        s: sc,
      };
    };

    const pickNodeAt = (clientX: number, clientY: number): TeamNode | null => {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      // Check front-most nodes first
      const frontSorted = [...nodesRef.current].sort((a, b) => a.pz - b.pz);
      for (const n of frontSorted) {
        const hitRad = Math.max(16, n.screenRadius + 8);
        const dx = px - n.x;
        const dy = py - n.y;
        if (dx * dx + dy * dy <= hitRad * hitRad) {
          return n;
        }
      }
      return null;
    };

    const onPointerDown = (e: PointerEvent) => {
      orbitRef.current.dragging = true;
      orbitRef.current.movedDistance = 0;
      orbitRef.current.lastX = e.clientX;
      orbitRef.current.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (orbitRef.current.dragging) {
        const dx = e.clientX - orbitRef.current.lastX;
        const dy = e.clientY - orbitRef.current.lastY;
        orbitRef.current.lastX = e.clientX;
        orbitRef.current.lastY = e.clientY;
        orbitRef.current.movedDistance += Math.abs(dx) + Math.abs(dy);
        orbitRef.current.velYaw = dx * 0.007;
        orbitRef.current.velPitch = dy * 0.005;
        orbitRef.current.yaw += orbitRef.current.velYaw;
        orbitRef.current.pitch = clamp(orbitRef.current.pitch + orbitRef.current.velPitch, 0.24, 1.18);
        if (orbitRef.current.movedDistance > 6) {
          setIsOrbitAdjusted(true);
        }
      } else {
        const hit = pickNodeAt(e.clientX, e.clientY);
        setHoveredNodeId(hit ? hit.id : null);
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!orbitRef.current.dragging) return;
      orbitRef.current.dragging = false;
      if (orbitRef.current.movedDistance < 8) {
        const hit = pickNodeAt(e.clientX, e.clientY);
        if (hit && hit.castId) {
          setInspectedCastId(hit.castId);
        }
      }
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture already released
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    let rafId = 0;

    const draw = (time: number) => {
      const { w, h } = sizeRef.current;
      ctx.clearRect(0, 0, w, h);

      if (!orbitRef.current.dragging) {
        orbitRef.current.yaw += orbitRef.current.velYaw + 0.0011;
        orbitRef.current.pitch = clamp(
          orbitRef.current.pitch + orbitRef.current.velPitch,
          0.24,
          1.18
        );
        orbitRef.current.velYaw *= 0.92;
        orbitRef.current.velPitch *= 0.92;
      }

      const { yaw, pitch } = orbitRef.current;
      const R = Math.min(w, h);

      // Ambient 3D spore / ember particles
      const activeChoice = choiceRef.current;
      const particleRgb = activeChoice ? activeChoice.rippleRgb : '242,181,68';
      particlesRef.current.forEach((pt) => {
        const a = pt.angle + time * pt.speed;
        const p = project3D(
          Math.cos(a) * pt.radius,
          pt.y + Math.sin(time * 0.001 + pt.angle) * 6,
          Math.sin(a) * pt.radius,
          pitch,
          yaw,
          w,
          h
        );
        ctx.fillStyle = `rgba(${particleRgb},${clamp(0.18 * p.s, 0.08, 0.35)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pt.size * p.s, 0, Math.PI * 2);
        ctx.fill();
      });

      // Orbital grid rings
      [R * 0.27, R * 0.44].forEach((rad, idx) => {
        ctx.beginPath();
        for (let i = 0; i <= 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const p = project3D(
            Math.cos(a) * rad,
            idx === 0 ? 4 : -12,
            Math.sin(a) * rad,
            pitch,
            yaw,
            w,
            h
          );
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.strokeStyle = idx === 0 ? 'rgba(242,181,68,0.22)' : 'rgba(201,210,230,0.10)';
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      // Update projected 3D node positions
      nodesRef.current.forEach((n) => {
        n.val = lerp(n.val, n.targetVal, 0.045);
        const bob = Math.sin(time * 0.0015 + n.phase) * 5;
        const wx = Math.cos(n.angle) * n.r3;
        const wz = Math.sin(n.angle) * n.r3;
        const wy = n.y3 + bob;
        const p = project3D(wx, wy, wz, pitch, yaw, w, h);
        n.x = p.x;
        n.y = p.y;
        n.pz = p.z;
        n.ps = p.s;
        n.screenRadius = n.size * n.ps;
      });

      // Volumetric Bezier energy tendrils
      linksRef.current.forEach(([a, b], idx) => {
        const A = nodesRef.current[a];
        const B = nodesRef.current[b];
        const avgTrust = (A.val + B.val) / 2;
        const col = colorForTrust(avgTrust);
        const depthAlpha = clamp((A.ps + B.ps) * 0.5, 0.55, 1.25);
        const archLift = (18 + Math.sin(time * 0.002 + idx) * 4) * depthAlpha;
        const mx = (A.x + B.x) / 2;
        const my = (A.y + B.y) / 2 - archLift;

        // Soft volumetric glow tendril
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${0.11 * depthAlpha})`;
        ctx.lineWidth = 5 * depthAlpha;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.quadraticCurveTo(mx, my, B.x, B.y);
        ctx.stroke();

        // Crisp core filament
        ctx.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},${
          (0.24 + Math.abs(B.val - 0.6) * 0.65) * depthAlpha
        })`;
        ctx.lineWidth = 1.4 * depthAlpha;
        ctx.beginPath();
        ctx.moveTo(A.x, A.y);
        ctx.quadraticCurveTo(mx, my, B.x, B.y);
        ctx.stroke();
      });

      // Traveling energy pulses along tendrils
      pulsesRef.current = pulsesRef.current.filter((p) => p.t < 1);
      pulsesRef.current.forEach((p) => {
        p.t += 0.017;
        if (p.t < 0) return;
        const A = nodesRef.current[p.from];
        const B = nodesRef.current[p.to];
        const u = 1 - p.t;
        const mx = (A.x + B.x) / 2;
        const my = (A.y + B.y) / 2 - 18;
        const x = u * u * A.x + 2 * u * p.t * mx + p.t * p.t * B.x;
        const y = u * u * A.y + 2 * u * p.t * my + p.t * p.t * B.y;
        ctx.fillStyle = `rgba(${p.rgb},${1 - p.t * 0.55})`;
        ctx.shadowColor = `rgb(${p.rgb})`;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(x, y, 3.1 * lerp(A.ps, B.ps, p.t), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      // Expanding decision shockwave
      if (rippleRef.current) {
        const rip = rippleRef.current;
        rip.r += 4.4;
        const alpha = Math.max(0, 1 - rip.r / rip.max);
        ctx.strokeStyle = `rgba(${rip.rgb},${alpha * 0.8})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const a = (i / 60) * Math.PI * 2;
          const p = project3D(Math.cos(a) * rip.r, 0, Math.sin(a) * rip.r, pitch, yaw, w, h);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
        nodesRef.current.forEach((n) => {
          if (!n.hit && n.r3 <= rip.r) {
            n.hit = true;
            n.targetVal = n.nextVal;
          }
        });
        if (rip.r > rip.max) rippleRef.current = null;
      }

      // Depth-sorted 3D nodes (back-to-front)
      const sorted = [...nodesRef.current].sort((a, b) => b.pz - a.pz);
      sorted.forEach((n) => {
        const col = colorForTrust(n.val);
        const rad = n.screenRadius;
        const isSelected = n.castId === inspectedRef.current && n.ring <= 1;
        const isHovered = n.id === hoveredRef.current;

        // Atmospheric halo
        const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, rad * 3.3);
        glow.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${isSelected ? 0.65 : 0.45})`);
        glow.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(n.x, n.y, rad * 3.3, 0, Math.PI * 2);
        ctx.fill();

        // Selection / hover reticle ring
        if (isSelected || isHovered) {
          ctx.strokeStyle = isSelected ? '#FFD88A' : 'rgba(255,255,255,0.65)';
          ctx.lineWidth = isSelected ? 1.8 : 1.2;
          ctx.beginPath();
          ctx.arc(n.x, n.y, rad + 6, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Specular 3D shaded sphere
        const sphere = ctx.createRadialGradient(
          n.x - rad * 0.35,
          n.y - rad * 0.35,
          rad * 0.1,
          n.x,
          n.y,
          rad
        );
        sphere.addColorStop(0, '#ffffff');
        sphere.addColorStop(0.35, n.isLeader ? '#FFD88A' : `rgb(${col[0]},${col[1]},${col[2]})`);
        sphere.addColorStop(
          1,
          n.isLeader
            ? '#8f600f'
            : `rgb(${Math.round(col[0] * 0.32)},${Math.round(col[1] * 0.32)},${Math.round(
                col[2] * 0.32
              )})`
        );
        ctx.fillStyle = sphere;
        ctx.beginPath();
        ctx.arc(n.x, n.y, rad, 0, Math.PI * 2);
        ctx.fill();

        if (n.isLeader) {
          ctx.fillStyle = '#050A18';
          ctx.font = `700 ${Math.round(8.2 * n.ps)}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('ELDER', n.x, n.y + 0.5);
        } else if (n.ring === 1 && n.label) {
          ctx.fillStyle = isSelected
            ? '#FFD88A'
            : `rgba(250,247,240,${clamp(0.68 + 0.32 * n.ps, 0.55, 1)})`;
          ctx.font = `${isSelected ? '700' : '600'} ${Math.round(
            10.5 * n.ps
          )}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'top';
          ctx.fillText(n.label, n.x, n.y + rad + 8);
        }
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', layout);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('pointercancel', onPointerUp);
    };
  }, []);

  const handleChoose = (choice: SimulatorChoice) => {
    setSelectedChoice(choice);
    const updated: [number, number, number] = [
      Math.round(clamp((BASE_METRICS[0] + choice.deltas[0]) / 100, 0.05, 0.98) * 100),
      Math.round(clamp((BASE_METRICS[1] + choice.deltas[1]) / 100, 0.05, 0.98) * 100),
      Math.round(clamp((BASE_METRICS[2] + choice.deltas[2]) / 100, 0.05, 0.98) * 100),
    ];
    setMetrics(updated);
    // Automatically highlight Morel when seeing the immediate reaction
    setInspectedCastId('morel');

    nodesRef.current.forEach((n, idx) => {
      n.hit = false;
      n.nextVal = n.isLeader
        ? 0.6
        : clamp(
            0.6 +
              (n.ring === 1 ? choice.directDelta : choice.outerDelta) +
              (Math.random() - 0.5) * 0.1,
            0.05,
            1
          );
      if (choice.hitIndex !== undefined && idx === choice.hitIndex) {
        n.nextVal = 0.06;
      }
    });

    const { w, h } = sizeRef.current;
    rippleRef.current = {
      r: 0,
      max: Math.min(w, h) * 0.62,
      rgb: choice.rippleRgb,
    };
    pulsesRef.current = linksRef.current.map(([from, to]) => ({
      from,
      to,
      t: -nodesRef.current[to].ring * 0.45,
      rgb: choice.rippleRgb,
    }));
  };

  const handleReset = () => {
    setSelectedChoice(null);
    setMetrics(BASE_METRICS);
    nodesRef.current.forEach((n) => {
      n.targetVal = 0.6;
      n.hit = true;
    });
  };

  const resetOrbitView = () => {
    orbitRef.current.yaw = 0;
    orbitRef.current.pitch = 0.62;
    orbitRef.current.velYaw = 0;
    orbitRef.current.velPitch = 0;
    setIsOrbitAdjusted(false);
  };

  const activeMember =
    CAST_MEMBERS.find((c) => c.id === inspectedCastId) ?? CAST_MEMBERS[1];
  const activeReaction = selectedChoice?.nodeReactions[activeMember.id];
  const nodeTrustPct = activeReaction ? activeReaction.trustPct : 60;
  const nodeState = activeReaction ? activeReaction.stateLabel : 'Observing';
  const nodeQuote = activeReaction ? activeReaction.quote : activeMember.baselineQuote;

  const stateTextColor =
    nodeState === 'Aligned' || nodeState === 'Heard'
      ? 'text-[#8FD9B6]'
      : nodeState === 'Sidelined' || nodeState === 'Guarded'
        ? 'text-[#E8795B]'
        : 'text-[#FFD88A]';

  return (
    <section id="sim" data-ch="Decide" className="relative py-24 md:py-36">
      <div className="mx-auto max-w-[1280px] px-5 md:px-12">
        <div className="mb-12 grid grid-cols-1 items-end gap-8 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.38em] text-[#F2B544]">
              <span className="h-[1px] w-8 bg-current" />
              Step into The Trust Grove
            </div>
            <h2 className="mt-5 font-serif text-[clamp(2.4rem,5vw,4.75rem)] leading-[1.04] text-white [text-wrap:balance]">
              One decision.
              <br />
              <span className="gold-sheen italic">Ripples everywhere.</span>
            </h2>
          </div>
          <p className="text-base leading-[1.7] text-[#C9D2E6]/85 md:text-lg">
            Experience a Level 1 dilemma from Tree of Life. Choose how you respond, orbit the 3D
            council field, and inspect how each teammate&apos;s trust shifts in real time.
          </p>
        </div>

        <div className="glass-panel grid grid-cols-1 overflow-hidden rounded-[28px] lg:grid-cols-2">
          {/* Left: Dilemma & Choices */}
          <div className="border-b border-white/10 p-6 sm:p-9 lg:border-r lg:border-b-0">
            <div className="mb-5 flex flex-wrap items-center gap-2 text-xs font-medium text-[#C9D2E6]">
              <span className="text-[#F2B544]">Tree of Life</span>
              <span aria-hidden="true">·</span>
              <span>Level 1</span>
              <span aria-hidden="true">·</span>
              <span>Safe Soil</span>
              <span aria-hidden="true">·</span>
              <span>Psychological Safety</span>
            </div>

            <h3 className="mb-3 font-serif text-[clamp(1.35rem,2vw,1.75rem)] leading-[1.3] text-white">
              A quiet specialist begins sharing a hidden risk in your plan, but a louder teammate
              cuts them off to push the deadline.
            </h3>
            <p className="mb-6 text-sm leading-relaxed text-[#C9D2E6]/75">
              Your team is watching how you respond. Whatever you choose carries forward into Levels
              2 to 5.
            </p>

            <div className="flex flex-col gap-2.5" role="group" aria-label="Decision choices">
              {SIMULATOR_CHOICES.map((choice) => {
                const isPicked = selectedChoice?.id === choice.id;
                const isDimmed = selectedChoice !== null && !isPicked;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={selectedChoice !== null}
                    onClick={() => handleChoose(choice)}
                    className={`grid grid-cols-[44px_1fr] items-center gap-3.5 rounded-2xl border p-3.5 text-left text-sm leading-snug transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] ${
                      isPicked
                        ? 'border-[#F2B544] bg-[#F2B544]/12 text-white'
                        : 'border-white/10 bg-white/[0.04] text-white/90 hover:translate-x-1 hover:border-[#F2B544]/50 hover:bg-[#F2B544]/8'
                    } ${isDimmed ? 'opacity-35' : ''}`}
                  >
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-xl font-serif text-xl transition-colors ${
                        isPicked
                          ? 'bg-[#F2B544] text-[#050A18]'
                          : 'bg-white/[0.06] text-[#F2B544]'
                      }`}
                    >
                      {choice.keyLabel}
                    </span>
                    <span>{choice.text}</span>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <div
                aria-live="polite"
                className="mt-5 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-white/90"
              >
                <strong className="mb-1 block font-serif text-xl font-medium text-[#F2B544]">
                  {selectedChoice.title}
                </strong>
                <p>{selectedChoice.outcome}</p>
                <div className="mt-3 rounded-xl border border-dashed border-[#F2B544]/40 bg-[#050A18]/40 p-3 text-xs text-[#C9D2E6]/85">
                  <span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#F2B544]">
                    Downstream consequence
                  </span>
                  {selectedChoice.nextRoundEffect}
                </div>
                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-3 inline-flex items-center gap-2 rounded text-sm font-semibold text-[#F2B544] underline underline-offset-4 hover:text-[#FFD88A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Try a different move
                </button>
              </div>
            )}

            {/* Interactive Cast Inspector Buttons */}
            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between text-xs text-[#C9D2E6]/70">
                <span>Select a council member to inspect reaction</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {CAST_MEMBERS.map((member) => {
                  const isActive = member.id === inspectedCastId;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => setInspectedCastId(member.id)}
                      aria-pressed={isActive}
                      className={`inline-flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544] ${
                        isActive
                          ? 'border-[#F2B544] bg-[#F2B544]/15 text-white'
                          : 'border-white/15 bg-[#0A1F1D]/80 text-[#FAF7F0] hover:border-[#F2B544]/50'
                      }`}
                    >
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-[#153530] p-0.5">
                        <CastAvatar id={member.id} className="h-6 w-6" />
                      </span>
                      <span className="whitespace-nowrap">{member.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Interactive 3D Council Trust Field */}
          <div
            className="relative flex flex-col justify-between"
            style={{
              background:
                'radial-gradient(80% 60% at 50% 40%, rgba(28, 45, 90, 0.58), transparent)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 px-6 pt-5 text-xs text-[#C9D2E6]/75">
              <span className="text-[10px] uppercase tracking-[0.26em]">
                Council Trust Field · 3D Orbit
              </span>
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#F2B544]" />
                  Trust rising
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#E8795B]" />
                  Gloom rising
                </span>
              </div>
            </div>

            <div className="relative min-h-[340px] flex-1">
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Orbitable 3D network of your council showing trust and gloom tendrils"
                className={`block h-full min-h-[340px] w-full touch-none ${
                  hoveredNodeId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
                }`}
              />

              {/* Subtle Orbit Hint & Reset */}
              <div className="pointer-events-none absolute top-3 left-6 flex items-center gap-2">
                <span className="rounded-lg border border-white/10 bg-[#050A18]/65 px-2.5 py-1 text-[11px] text-[#C9D2E6]/80 backdrop-blur-sm">
                  Drag to orbit · Click any node
                </span>
                {isOrbitAdjusted && (
                  <button
                    type="button"
                    onClick={resetOrbitView}
                    className="pointer-events-auto inline-flex items-center gap-1 rounded-lg border border-white/15 bg-[#050A18]/80 px-2.5 py-1 text-[11px] font-medium text-[#F2B544] backdrop-blur-sm hover:border-[#F2B544]/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F2B544]"
                  >
                    <Compass className="h-3 w-3" aria-hidden="true" />
                    Reset view
                  </button>
                )}
              </div>

              {/* Semantic DOM Node Inspection HUD */}
              <div className="pointer-events-auto mx-4 mb-3 rounded-2xl border border-white/12 bg-[#050A18]/82 p-4 backdrop-blur-md">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="grid h-9 w-9 place-items-center rounded-full bg-[#153530] p-1">
                      <CastAvatar id={activeMember.id} className="h-7 w-7" />
                    </span>
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {activeMember.name}
                      </div>
                      <div className="text-xs text-[#C9D2E6]/70">{activeMember.role}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-serif text-xl text-white tabular-nums">
                      {nodeTrustPct}%
                    </div>
                    <div className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${stateTextColor}`}>
                      {nodeState}
                    </div>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-[#FAF7F0]/90">
                  {nodeQuote}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 border-t border-white/10">
              {metrics.map((val, idx) => {
                const delta = selectedChoice ? selectedChoice.deltas[idx] : 0;
                const strokeColor =
                  selectedChoice && delta < 0 ? '#E8795B' : '#F2B544';
                const dashOffset = 251.3 * (1 - val / 100);
                return (
                  <div
                    key={DIAL_LABELS[idx]}
                    className={`px-2 py-4 text-center ${
                      idx > 0 ? 'border-l border-white/10' : ''
                    }`}
                  >
                    <svg
                      viewBox="0 0 100 100"
                      className="mx-auto mb-1.5 h-16 w-16 sm:h-[74px] sm:w-[74px]"
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="rgba(255,255,255,0.08)"
                        strokeWidth="6"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="6"
                        strokeLinecap="round"
                        strokeDasharray="251.3"
                        strokeDashoffset={dashOffset}
                        transform="rotate(-90 50 50)"
                        className="transition-[stroke-dashoffset,stroke] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                      />
                    </svg>
                    <div className="font-serif text-2xl text-white tabular-nums">{val}</div>
                    <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C9D2E6]/75">
                      {DIAL_LABELS[idx]}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 px-6 py-4">
              <span className="text-xs text-[#C9D2E6]/75">
                Ready to bring this live simulation to your talent cohort?
              </span>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="#worlds"
                  className="rounded-full border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white transition-colors hover:border-[#F2B544] hover:text-[#F2B544]"
                >
                  Explore the Arcade
                </a>
                <a
                  href="#summit"
                  className="rounded-full bg-[#F2B544] px-5 py-2 text-xs font-semibold text-[#050A18] transition-colors hover:bg-[#FFD88A]"
                >
                  Book a Live Demo
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
