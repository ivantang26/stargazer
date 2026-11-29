"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import { damp, motionLevel, subscribeMotion } from "@/lib/motion-store";

/**
 * The observatory scene (one Hero canvas, React Three Fiber):
 *
 *   · a faceted metallic star core — flat-shaded icosahedron with violet
 *     edge lines, the instrument's lens cap catching the light;
 *   · thin orbital rings (drei `Line`, the only helper imported) carrying
 *     one satellite per approved service;
 *   · sparse background points — survey marks, not a nebula.
 *
 * Frame discipline: every animated value is a ref advanced with the frame's
 * delta time (never setState per frame). The scene renders continuously only
 * while it is visibly animated — the wrapper flips frameloop to "never" the
 * moment the hero is offscreen or the document is hidden. All owned
 * geometries/materials/textures are disposed on unmount; nothing shared
 * (three's caches, drei internals) is disposed prematurely.
 */

export type SceneTier = "high" | "medium" | "low";

const VIOLET = new THREE.Color("#a595f8");
const ICE = new THREE.Color("#7cc4f8");
const STEEL = new THREE.Color("#8b93a6");
const INK_LIGHT = new THREE.Color("#e9ecf4");

/* Three satellite families — the four approved services map onto the four
   orbit slots; the scene receives the selected index and mirrors it. */
const ORBITS = [
  { radius: 2.35, angle0: 0.6, speed: 0.14, size: 0.13 },
  { radius: 3.15, angle0: 2.4, speed: -0.11, size: 0.15 },
  { radius: 3.95, angle0: 4.4, speed: 0.085, size: 0.17 },
  { radius: 3.55, angle0: 5.6, speed: -0.1, size: 0.12 },
];

const TIER_SETTINGS: Record<
  SceneTier,
  { stars: number; dpr: [number, number]; antialias: boolean; edgeOpacity: number }
> = {
  high: { stars: 420, dpr: [1, 2], antialias: true, edgeOpacity: 0.55 },
  medium: { stars: 280, dpr: [1, 1.6], antialias: true, edgeOpacity: 0.45 },
  low: { stars: 150, dpr: [1, 1], antialias: false, edgeOpacity: 0.35 },
};

/** Round point sprite so background marks are circles, never squares. */
function makeDotTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "rgba(233,236,244,1)");
  grad.addColorStop(0.4, "rgba(233,236,244,0.8)");
  grad.addColorStop(1, "rgba(233,236,244,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function makeStarGeometry(count: number, spread: number, radius: number): THREE.BufferGeometry {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    // The left fifth stays quiet (the copy column's airspace); the rest
    // spread around the instrument, deeper than every foreground object.
    const left = Math.random() < 0.2;
    pos[i * 3] = left ? -spread + Math.random() * 3.2 : -1.4 + Math.random() * (spread + 2);
    pos[i * 3 + 1] = (Math.random() - 0.5) * 9;
    pos[i * 3 + 2] = -radius + Math.random() * radius * 0.9;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return geo;
}

function circlePoints(radius: number, segments = 128): Array<[number, number, number]> {
  const pts: Array<[number, number, number]> = [];
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push([Math.cos(a) * radius, Math.sin(a) * radius, 0]);
  }
  return pts;
}

function SceneContent({
  selected,
  tier,
}: {
  selected: number;
  tier: SceneTier;
}) {
  const settings = TIER_SETTINGS[tier];
  const { camera, invalidate } = useThree();

  const disposables = useRef<Array<{ dispose: () => void }>>([]);
  const collect = <T extends { dispose: () => void }>(item: T): T => {
    disposables.current.push(item);
    return item;
  };

  const dotTexture = useMemo(() => collect(makeDotTexture()), []); // eslint-disable-line react-hooks/exhaustive-deps
  const starGeometry = useMemo(() => collect(makeStarGeometry(settings.stars, 7.5, 12)), [settings.stars]); // eslint-disable-line react-hooks/exhaustive-deps
  const coreGeometry = useMemo(() => collect(new THREE.IcosahedronGeometry(1.12, 0)), []); // eslint-disable-line react-hooks/exhaustive-deps
  const coreEdges = useMemo(() => collect(new THREE.EdgesGeometry(coreGeometry)), [coreGeometry]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const owned = disposables.current;
    return () => {
      // Owned resources only — textures/geometries/materials this scene
      // created. Shared caches (three internals, drei) are left intact.
      for (const item of owned) item.dispose();
      owned.length = 0;
    };
  }, []);

  // The star core's meshes and materials (refs — mutated in the frame loop).
  const coreGroup = useRef<THREE.Group>(null);
  const coreMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const edgeMaterial = useRef<THREE.LineBasicMaterial>(null);
  const ringGroup = useRef<THREE.Group>(null);
  const pointsMaterial = useRef<THREE.PointsMaterial>(null);
  const satRefs = useRef<Array<THREE.Group | null>>([]);
  const satMaterials = useRef<Array<THREE.MeshStandardMaterial | null>>([]);

  // Pointer + scroll parallax targets (damped in the frame loop).
  const pointerTarget = useRef({ x: 0, y: 0 });
  const pointerCurrent = useRef({ x: 0, y: 0 });
  const scrollTarget = useRef(0);
  const scrollCurrent = useRef(0);

  // Entrance progress: one authored dolly-in, then the instrument holds.
  const enter = useRef(0);
  const entered = useRef(false);

  // Per-satellite emphasis (0..1) chasing the selection — refs, not state.
  const emphasis = useRef(ORBITS.map(() => 0));
  const selectedRef = useRef(selected);
  selectedRef.current = selected;

  useEffect(() => {
    const onPointer = (e: PointerEvent) => {
      pointerTarget.current.x = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 0.9;
      pointerTarget.current.y = -(e.clientY / Math.max(1, window.innerHeight) - 0.5) * 0.5;
    };
    const onScroll = () => {
      scrollTarget.current = Math.min(1.1, window.scrollY * 0.0011);
    };
    const unsubscribe = subscribeMotion(() => {
      if (motionLevel() === "reduced") invalidate();
    });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    // First frame after becoming visible again (frameloop never → always).
    invalidate();
    return () => {
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
      unsubscribe();
    };
  }, [invalidate]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 1 / 20); // clamp tab-switch jumps
    const t = state.clock.elapsedTime;

    // Entrance: 2.2s dolly + fade, ease-out cubic.
    if (!entered.current) {
      enter.current = Math.min(1, enter.current + dt / 2.2);
      if (enter.current >= 1) entered.current = true;
    }
    const e = 1 - Math.pow(1 - enter.current, 3);

    // Camera: damped pointer parallax + bounded scroll drift + dolly.
    pointerCurrent.current.x = damp(pointerCurrent.current.x, pointerTarget.current.x, 4.5, dt);
    pointerCurrent.current.y = damp(pointerCurrent.current.y, pointerTarget.current.y, 4.5, dt);
    scrollCurrent.current = damp(scrollCurrent.current, scrollTarget.current, 3.2, dt);
    camera.position.x = pointerCurrent.current.x * 0.55;
    camera.position.y = 0.32 + pointerCurrent.current.y * 0.4 - scrollCurrent.current * 0.85;
    camera.position.z = 13.4 - 3.8 * e;
    camera.lookAt(2.75, 0.1, 0);

    // The core turns slowly; its facets catch the key light.
    if (coreGroup.current) {
      coreGroup.current.rotation.y = 0.35 + t * 0.12 + scrollCurrent.current * 0.18;
      coreGroup.current.rotation.x = -0.12 + Math.sin(t * 0.16) * 0.05;
      coreGroup.current.position.y = Math.sin(t * 0.5) * 0.08;
    }

    // Rings precess a hair; satellites ride their orbits.
    if (ringGroup.current) {
      ringGroup.current.rotation.z = 0.16 + Math.sin(t * 0.07) * 0.03;
      ringGroup.current.rotation.x = -0.5 + scrollCurrent.current * 0.08;
    }
    for (let i = 0; i < ORBITS.length; i++) {
      const orbit = ORBITS[i];
      const sat = satRefs.current[i];
      if (sat) {
        const angle = orbit.angle0 + t * orbit.speed;
        sat.position.set(
          Math.cos(angle) * orbit.radius,
          Math.sin(angle) * orbit.radius,
          0,
        );
      }
      // Selection emphasis: damped scale + emissive toward the selected slot.
      const target = selectedRef.current === i ? 1 : 0;
      emphasis.current[i] = damp(emphasis.current[i], target, 6, dt);
      const k = emphasis.current[i];
      if (sat) {
        const s = 1 + k * 0.5;
        sat.scale.setScalar(s);
      }
      const mat = satMaterials.current[i];
      if (mat) {
        mat.emissive.copy(k > 0.02 ? VIOLET : ICE);
        mat.emissiveIntensity = 0.08 + k * 0.9;
      }
    }
    const coreMat = coreMaterial.current;
    if (coreMat) coreMat.opacity = 0.25 + 0.75 * e;
    const edgeMat = edgeMaterial.current;
    if (edgeMat) edgeMat.opacity = settings.edgeOpacity * e;
    const pMat = pointsMaterial.current;
    if (pMat) pMat.opacity = 0.5 * e;
  });

  return (
    <>
      <ambientLight intensity={0.32} color={INK_LIGHT} />
      <directionalLight position={[5, 7, 6]} intensity={1.35} color="#d8e6ff" />
      <pointLight position={[-7, -4, 5]} intensity={14} distance={26} decay={1.8} color={VIOLET} />
      <pointLight position={[6, -2, 3]} intensity={7} distance={20} decay={1.8} color={ICE} />

      {/* Sparse background points — survey marks */}
      <points geometry={starGeometry} frustumCulled={false}>
        <pointsMaterial
          ref={pointsMaterial}
          map={dotTexture}
          color={INK_LIGHT}
          size={0.055}
          sizeAttenuation
          transparent
          opacity={0}
          depthWrite={false}
        />
      </points>

      {/* Faceted metallic star core + violet facet edges */}
      <group ref={coreGroup} position={[3.1, 0.15, 0]}>
        <mesh geometry={coreGeometry}>
          <meshStandardMaterial
            ref={coreMaterial}
            color={STEEL}
            metalness={0.62}
            roughness={0.24}
            flatShading
            transparent
            opacity={0}
          />
        </mesh>
        <lineSegments geometry={coreEdges}>
          <lineBasicMaterial ref={edgeMaterial} color={VIOLET} transparent opacity={0} />
        </lineSegments>
      </group>

      {/* Thin orbital rings + the four service satellites */}
      <group ref={ringGroup} position={[3.1, 0.15, 0]} rotation={[-0.5, 0.12, 0.16]}>
        {ORBITS.map((orbit, i) => (
          <Line
            key={orbit.radius}
            points={circlePoints(orbit.radius)}
            color={i % 2 === 0 ? VIOLET : ICE}
            lineWidth={1}
            transparent
            opacity={0.35}
          />
        ))}
        {ORBITS.map((orbit, i) => (
          <group key={`sat-${i}`} ref={(node) => { satRefs.current[i] = node; }}>
            <mesh>
              <octahedronGeometry args={[orbit.size, 0]} />
              <meshStandardMaterial
                ref={(node) => { satMaterials.current[i] = node; }}
                color={STEEL}
                metalness={0.55}
                roughness={0.3}
                flatShading
                emissive={ICE}
                emissiveIntensity={0.08}
              />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

export default function HeroScene({
  selected,
  tier,
  visible,
  onReady,
  onFail,
}: {
  selected: number;
  tier: SceneTier;
  visible: boolean;
  onReady?: () => void;
  onFail?: () => void;
}) {
  const settings = TIER_SETTINGS[tier];
  const reportedReady = useRef(false);

  return (
    <Canvas
      frameloop={visible ? "always" : "never"}
      dpr={settings.dpr}
      gl={{
        antialias: settings.antialias,
        alpha: true,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: true,
      }}
      camera={{ fov: 42, position: [0.2, 0.32, 13.4], near: 0.1, far: 60 }}
      style={{ position: "absolute", inset: 0 }}
      onCreated={({ gl }) => {
        // Context loss: the PRD's fallback is the static poster — the
        // wrapper switches to static mode and the scene is not restored.
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onFail?.();
          },
          false,
        );
        if (!reportedReady.current) {
          reportedReady.current = true;
          onReady?.();
        }
      }}
    >
      <SceneContent selected={selected} tier={tier} />
    </Canvas>
  );
}
