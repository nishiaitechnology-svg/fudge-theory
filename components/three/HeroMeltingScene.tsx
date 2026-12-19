"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, MeshReflectorMaterial } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
  Vignette,
} from "@react-three/postprocessing";
import * as THREE from "three";
import BrownieModel from "./BrownieModel";
import WebGLFallback from "./WebGLFallback";
import { isWebGLAvailable } from "@/lib/brownieTextures";
import { fudgeData } from "@/data/fudgeData";

interface HeroMeltingSceneProps {
  onOrderNow: () => void;
  onExploreMenu: () => void;
}

/**
 * Thick glossy chocolate sauce pouring from above, pooling over the top,
 * and dripping down the sides of the brownie.
 */
function MeltingChocolateStream({ reducedMotion }: { reducedMotion: boolean }) {
  const streamRef = useRef<THREE.Mesh>(null);
  const poolRef = useRef<THREE.Mesh>(null);
  const dripsRef = useRef<THREE.Group>(null);

  const dripSpecs = useMemo(
    () => [
      { x: 0.78, z: 0.3, speed: 0.42, phase: 0.0, len: 0.55 },
      { x: -0.78, z: -0.25, speed: 0.36, phase: 1.4, len: 0.48 },
      { x: 0.25, z: 0.78, speed: 0.46, phase: 2.6, len: 0.62 },
      { x: -0.32, z: -0.78, speed: 0.38, phase: 3.9, len: 0.5 },
      { x: 0.78, z: -0.42, speed: 0.4, phase: 5.1, len: 0.44 },
    ],
    []
  );

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();

    if (streamRef.current) {
      const wobble = 1 + Math.sin(t * 3.2) * 0.06;
      streamRef.current.scale.set(wobble, 1, 1 + Math.cos(t * 2.7) * 0.06);
    }

    if (poolRef.current) {
      const pulse = 1 + Math.sin(t * 1.4) * 0.025;
      poolRef.current.scale.set(pulse, 1, pulse);
    }

    if (dripsRef.current) {
      dripsRef.current.children.forEach((child, idx) => {
        const spec = dripSpecs[idx];
        const cycle = (t * spec.speed + spec.phase) % 1;
        // Stretch downward then reset smoothly
        child.scale.y = 0.35 + cycle * 1.15;
        child.position.y = 0.36 - cycle * 0.36;
      });
    }
  });

  const sauceMaterial = (
    <meshPhysicalMaterial
      color="#1F0B05"
      roughness={0.09}
      metalness={0.04}
      clearcoat={1}
      clearcoatRoughness={0.05}
      sheen={0.55}
      sheenRoughness={0.25}
      sheenColor="#6B2F14"
      envMapIntensity={1.6}
    />
  );

  return (
    <group>
      {/* Pouring Ribbon Stream from Above */}
      <mesh ref={streamRef} position={[0, 1.85, 0]} castShadow>
        <cylinderGeometry args={[0.075, 0.145, 2.9, 24, 16, false]} />
        {sauceMaterial}
      </mesh>

      {/* Glossy Chocolate Pool Spreading Over Top */}
      <mesh ref={poolRef} position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.74, 0.82, 0.07, 32]} />
        {sauceMaterial}
      </mesh>

      {/* Animated Side Drips */}
      <group ref={dripsRef}>
        {dripSpecs.map((d, i) => (
          <mesh key={i} position={[d.x, 0.2, d.z]} castShadow>
            <capsuleGeometry args={[0.045, d.len, 8, 12]} />
            {sauceMaterial}
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * Rising warm steam wisps from the freshly poured brownie.
 */
function SteamWisps({ reducedMotion }: { reducedMotion: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const count = 28;

  const { positions, seeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 1.1;
      pos[i * 3 + 1] = 0.5 + Math.random() * 1.8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 1.1;
      s[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, seeds: s };
  }, []);

  useFrame(({ clock }) => {
    if (reducedMotion || !pointsRef.current) return;
    const t = clock.getElapsedTime();
    const attr = pointsRef.current.geometry.attributes
      .position as THREE.BufferAttribute;

    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + 0.0045;
      if (y > 2.45) y = 0.45;
      const x = Math.sin(t * 0.8 + seeds[i]) * 0.35;
      const z = Math.cos(t * 0.65 + seeds[i]) * 0.35;
      attr.setXYZ(i, x, y, z);
    }
    attr.needsUpdate = true;
  });

  if (reducedMotion) return null;

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#FDE68A"
        size={0.11}
        transparent
        opacity={0.16}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Centerpiece brownie + camera parallax (mouse on desktop, gentle orbit on mobile).
 */
function HeroStage({ reducedMotion }: { reducedMotion: boolean }) {
  const brownieGroupRef = useRef<THREE.Group>(null);
  const { camera, pointer } = useThree();
  const baseCam = useMemo(() => new THREE.Vector3(0, 1.35, 3.65), []);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();

    if (brownieGroupRef.current) {
      brownieGroupRef.current.rotation.y = t * 0.22;
    }

    // Subtle mouse parallax + gentle organic drift
    const targetX = baseCam.x + pointer.x * 0.48 + Math.sin(t * 0.35) * 0.12;
    const targetY = baseCam.y + pointer.y * 0.25;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
    camera.lookAt(0, 0.22, 0);
  });

  return (
    <>
      <color attach="background" args={["#090605"]} />
      <fog attach="fog" args={["#090605", 5, 13]} />

      {/* Studio Lighting: Warm Key Light + Rim Light + Subtle Fill */}
      <ambientLight intensity={0.28} color="#FDE68A" />
      <spotLight
        position={[3.5, 5.2, 3.5]}
        angle={0.42}
        penumbra={0.8}
        intensity={45}
        color="#FFE4B5"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <spotLight
        position={[-4, 3.2, -3.5]}
        angle={0.5}
        penumbra={0.9}
        intensity={28}
        color="#F59E0B"
      />
      <pointLight position={[0, 1.2, -2.5]} intensity={8} color="#FB923C" />

      <Environment preset="studio" environmentIntensity={0.45} />

      {/* Center Rotating Brownie + Melting Sauce */}
      <group ref={brownieGroupRef} position={[0, 0.38, 0]}>
        <BrownieModel
          baseColor="#26120B"
          crustColor="#3D2014"
          topping="salt"
        />
        <MeltingChocolateStream reducedMotion={reducedMotion} />
      </group>

      <SteamWisps reducedMotion={reducedMotion} />

      {/* Subtle Reflective Dark Studio Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <MeshReflectorMaterial
          blur={[260, 80]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={18}
          roughness={0.55}
          depthScale={1.1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#0C0705"
          metalness={0.45}
          mirror={0.35}
        />
      </mesh>

      {/* Postprocessing: Bloom, Soft Depth of Field, Subtle Vignette */}
      <EffectComposer multisampling={0}>
        <Bloom
          intensity={0.35}
          luminanceThreshold={0.78}
          luminanceSmoothing={0.35}
          mipmapBlur
        />
        <DepthOfField
          focusDistance={0.015}
          focalLength={0.045}
          bokehScale={1.8}
        />
        <Vignette eskil={false} offset={0.18} darkness={0.72} />
      </EffectComposer>
    </>
  );
}

export default function HeroMeltingScene({
  onOrderNow,
  onExploreMenu,
}: HeroMeltingSceneProps) {
  const [webglOk, setWebglOk] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-screen w-full overflow-hidden bg-[#090605] pt-16"
    >
      {/* 3D Canvas Layer (never blocks scroll) */}
      <div className="absolute inset-0 z-0">
        {webglOk ? (
          <Suspense fallback={null}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [0, 1.35, 3.65], fov: 38 }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
              onCreated={() => setReady(true)}
            >
              <HeroStage reducedMotion={reducedMotion} />
            </Canvas>
          </Suspense>
        ) : (
          <div className="flex h-full items-center justify-center p-8">
            <WebGLFallback className="h-96 w-full max-w-xl" />
          </div>
        )}
      </div>

      {/* Lightweight Non-Blocking Loader */}
      {webglOk && !ready && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#090605]/80">
          <div className="rounded-full border border-amber-500/30 bg-[#140D0A] px-5 py-2.5 text-xs font-medium tracking-wider text-amber-200 uppercase">
            Preheating the oven...
          </div>
        </div>
      )}

      {/* Editorial Foreground Overlay */}
      <div className="pointer-events-none relative z-20 mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl flex-col justify-between px-4 py-10 sm:px-6 lg:px-8">
        <div className="max-w-xl">
          <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber-400">
            {fudgeData.hero.eyebrow}
          </span>
          <h1 className="mt-4 font-display text-4xl font-bold leading-[1.08] tracking-tight text-[#FBF6F0] sm:text-6xl">
            {fudgeData.hero.headline}
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-amber-100/75 sm:text-base">
            {fudgeData.hero.subheadline}
          </p>
        </div>

        <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 pb-2">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOrderNow}
              className="rounded-full bg-amber-500 px-7 py-3.5 text-sm font-bold text-[#090605] shadow-lg shadow-amber-500/25 transition-transform hover:bg-amber-400 active:scale-95 cursor-pointer"
            >
              Order Now
            </button>
            <button
              type="button"
              onClick={onExploreMenu}
              className="rounded-full border border-amber-200/20 bg-[#140D0A]/80 px-6 py-3.5 text-sm font-semibold text-amber-100 backdrop-blur-md transition-colors hover:border-amber-400/50 hover:text-amber-300 cursor-pointer"
            >
              Build Your Box
            </button>
          </div>
          <span className="text-xs tracking-wide text-amber-200/60">
            Scroll to slice open the molten centre ↓
          </span>
        </div>
      </div>
    </section>
  );
}
