"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, RoundedBox } from "@react-three/drei";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";
import { EffectComposer, Bloom, DepthOfField, Vignette } from "@react-three/postprocessing";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import * as THREE from "three";
import { getBrownieTextures, isWebGLAvailable } from "@/lib/brownieTextures";
import { fudgeData } from "@/data/fudgeData";
import WebGLFallback from "./WebGLFallback";

gsap.registerPlugin(ScrollTrigger);

interface ScrollSequenceSceneProps {
  onOrderNow: () => void;
}

/**
 * Physics-driven nuts, chocolate chips, and sea-salt flakes that rain onto
 * the brownie surface during Stage 4 (progress >= 0.58) and reset when reversing.
 */
function FallingToppings({ active }: { active: boolean }) {
  const toppings = useMemo(
    () => [
      { type: "walnut", pos: [-0.45, 2.2, 0.2] as [number, number, number] },
      { type: "walnut", pos: [0.42, 2.5, -0.18] as [number, number, number] },
      { type: "walnut", pos: [0.1, 2.8, 0.32] as [number, number, number] },
      { type: "chip", pos: [-0.25, 2.1, -0.25] as [number, number, number] },
      { type: "chip", pos: [0.32, 2.4, 0.22] as [number, number, number] },
      { type: "chip", pos: [-0.1, 2.6, 0.05] as [number, number, number] },
      { type: "chip", pos: [0.55, 2.3, -0.05] as [number, number, number] },
      { type: "salt", pos: [-0.35, 2.7, 0.12] as [number, number, number] },
      { type: "salt", pos: [0.22, 2.9, -0.28] as [number, number, number] },
      { type: "salt", pos: [-0.05, 2.3, -0.35] as [number, number, number] },
      { type: "salt", pos: [0.48, 2.6, 0.35] as [number, number, number] },
    ],
    []
  );

  if (!active) return null;

  return (
    <Physics gravity={[0, -9.8, 0]}>
      {/* Invisible brownie top surface collider */}
      <RigidBody type="fixed" restitution={0.45} friction={0.7}>
        <CuboidCollider args={[1.05, 0.08, 0.95]} position={[0, 0.34, 0]} />
      </RigidBody>

      {toppings.map((item, idx) => (
        <RigidBody
          key={idx}
          position={item.pos}
          restitution={0.42}
          friction={0.6}
          angularVelocity={[idx * 0.7, idx * 0.4, 0.5]}
        >
          {item.type === "walnut" && (
            <mesh castShadow>
              <dodecahedronGeometry args={[0.1, 1]} />
              <meshStandardMaterial color="#8B5A2B" roughness={0.68} />
            </mesh>
          )}
          {item.type === "chip" && (
            <mesh castShadow>
              <coneGeometry args={[0.06, 0.085, 8]} />
              <meshPhysicalMaterial color="#140704" roughness={0.18} clearcoat={0.85} />
            </mesh>
          )}
          {item.type === "salt" && (
            <mesh castShadow>
              <octahedronGeometry args={[0.042, 0]} />
              <meshPhysicalMaterial color="#F8FAFC" roughness={0.12} transmission={0.4} />
            </mesh>
          )}
        </RigidBody>
      ))}
    </Physics>
  );
}

function ScrollStage3D({
  progressRef,
  toppingsActive,
}: {
  progressRef: React.MutableRefObject<number>;
  toppingsActive: boolean;
}) {
  const textures = useMemo(() => getBrownieTextures(), []);
  const { camera } = useThree();

  const leftHalfRef = useRef<THREE.Group>(null);
  const rightHalfRef = useRef<THREE.Group>(null);
  const knifeRef = useRef<THREE.Group>(null);
  const stringsRef = useRef<THREE.Group>(null);
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const wholeGroupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const p = progressRef.current; // 0..1

    // 1. Knife slice (0.16 -> 0.34)
    if (knifeRef.current) {
      const cutIn = THREE.MathUtils.clamp((p - 0.14) / 0.12, 0, 1);
      const cutOut = THREE.MathUtils.clamp((p - 0.32) / 0.08, 0, 1);
      const y = THREE.MathUtils.lerp(2.4, 0.25, cutIn) + cutOut * 2.5;
      knifeRef.current.position.y = y;
      knifeRef.current.visible = p > 0.12 && p < 0.44;
    }

    // 2. Halves separate (0.28 -> 0.62) then rejoin into box (0.72 -> 0.85)
    const openAmount = THREE.MathUtils.clamp((p - 0.26) / 0.22, 0, 1);
    const closeForBox = THREE.MathUtils.clamp((p - 0.72) / 0.12, 0, 1);
    const sep = openAmount * (1 - closeForBox) * 0.48;

    if (leftHalfRef.current && rightHalfRef.current) {
      leftHalfRef.current.position.x = -0.44 - sep;
      rightHalfRef.current.position.x = 0.44 + sep;
      leftHalfRef.current.rotation.z = sep * 0.18;
      rightHalfRef.current.rotation.z = -sep * 0.18;
    }

    // 3. Chocolate strings stretch between halves
    if (stringsRef.current) {
      stringsRef.current.visible = sep > 0.03;
      stringsRef.current.scale.x = Math.max(0.05, sep * 2.6);
    }

    // 4. Camera choreography across all 5 stages
    let camX = 0;
    let camY = 1.05;
    let camZ = 2.6;

    if (p < 0.35) {
      // Stage 1-2: close-up
      const t = p / 0.35;
      camY = THREE.MathUtils.lerp(0.95, 1.25, t);
      camZ = THREE.MathUtils.lerp(2.25, 2.75, t);
    } else if (p < 0.6) {
      // Stage 3: push inside the cut
      const t = (p - 0.35) / 0.25;
      camY = THREE.MathUtils.lerp(1.25, 0.55, Math.sin(t * Math.PI * 0.5));
      camZ = THREE.MathUtils.lerp(2.75, 1.65, Math.sin(t * Math.PI * 0.5));
    } else if (p < 0.8) {
      // Stage 4: pull back for falling toppings
      const t = (p - 0.6) / 0.2;
      camY = THREE.MathUtils.lerp(0.55, 1.45, t);
      camZ = THREE.MathUtils.lerp(1.65, 3.15, t);
    } else {
      // Stage 5: box closes & slides toward Order Now
      const t = (p - 0.8) / 0.2;
      camY = THREE.MathUtils.lerp(1.45, 1.6, t);
      camZ = THREE.MathUtils.lerp(3.15, 3.55, t);
    }

    camera.position.lerp(new THREE.Vector3(camX, camY, camZ), 0.14);
    camera.lookAt(0, 0.2, 0);

    // 5. Box rises, lid closes, and whole assembly slides toward "Order now"
    const boxIn = THREE.MathUtils.clamp((p - 0.76) / 0.1, 0, 1);
    const lidClose = THREE.MathUtils.clamp((p - 0.85) / 0.08, 0, 1);
    const slideOut = THREE.MathUtils.clamp((p - 0.92) / 0.08, 0, 1);

    if (boxGroupRef.current) {
      boxGroupRef.current.position.y = THREE.MathUtils.lerp(-1.8, -0.05, boxIn);
      boxGroupRef.current.visible = p > 0.75;
    }
    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(-Math.PI * 0.68, 0, lidClose);
    }
    if (wholeGroupRef.current) {
      wholeGroupRef.current.position.y = THREE.MathUtils.lerp(0, -0.55, slideOut);
      wholeGroupRef.current.position.x = THREE.MathUtils.lerp(0, -0.35, slideOut);
    }
  });

  return (
    <>
      <color attach="background" args={["#090605"]} />
      <ambientLight intensity={0.32} color="#FDE68A" />
      <spotLight
        position={[3, 5, 3]}
        angle={0.45}
        penumbra={0.85}
        intensity={48}
        color="#FFE4B5"
        castShadow
      />
      <spotLight
        position={[-3.5, 3, -3]}
        angle={0.5}
        penumbra={0.9}
        intensity={25}
        color="#F59E0B"
      />
      <Environment preset="studio" environmentIntensity={0.45} />

      <group ref={wholeGroupRef}>
        {/* Left & Right Brownie Halves */}
        <group ref={leftHalfRef} position={[-0.44, 0.36, 0]}>
          <RoundedBox args={[0.86, 0.72, 1.65]} radius={0.07} smoothness={4} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#28130C"
              roughness={0.72}
              bumpMap={textures.crumbBump}
              bumpScale={0.035}
            />
          </RoundedBox>
          {/* Crackle top cap */}
          <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[0.8, 1.56, 24, 24]} />
            <meshPhysicalMaterial
              color="#3E2115"
              displacementMap={textures.crustDisplacement}
              displacementScale={0.045}
              roughnessMap={textures.crustRoughness}
              clearcoat={0.9}
              clearcoatRoughness={0.15}
            />
          </mesh>
          {/* Molten interior face */}
          <mesh position={[0.435, -0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[1.45, 0.56]} />
            <meshPhysicalMaterial
              color="#1A0904"
              roughness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.04}
            />
          </mesh>
        </group>

        <group ref={rightHalfRef} position={[0.44, 0.36, 0]}>
          <RoundedBox args={[0.86, 0.72, 1.65]} radius={0.07} smoothness={4} castShadow receiveShadow>
            <meshPhysicalMaterial
              color="#28130C"
              roughness={0.72}
              bumpMap={textures.crumbBump}
              bumpScale={0.035}
            />
          </RoundedBox>
          <mesh position={[0, 0.365, 0]} rotation={[-Math.PI / 2, 0, 0]} castShadow>
            <planeGeometry args={[0.8, 1.56, 24, 24]} />
            <meshPhysicalMaterial
              color="#3E2115"
              displacementMap={textures.crustDisplacement}
              displacementScale={0.045}
              roughnessMap={textures.crustRoughness}
              clearcoat={0.9}
              clearcoatRoughness={0.15}
            />
          </mesh>
          <mesh position={[-0.435, -0.02, 0]} rotation={[0, -Math.PI / 2, 0]}>
            <planeGeometry args={[1.45, 0.56]} />
            <meshPhysicalMaterial
              color="#1A0904"
              roughness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.04}
            />
          </mesh>
        </group>

        {/* Stretching Molten Chocolate Strings */}
        <group ref={stringsRef} position={[0, 0.34, 0]}>
          {[-0.45, -0.15, 0.12, 0.42].map((zOff, i) => (
            <mesh key={i} position={[0, (i % 2) * 0.08 - 0.04, zOff]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.022, 0.034, 0.9, 12]} />
              <meshPhysicalMaterial
                color="#1C0904"
                roughness={0.06}
                clearcoat={1}
                clearcoatRoughness={0.04}
              />
            </mesh>
          ))}
        </group>

        {/* Chef's Knife */}
        <group ref={knifeRef} position={[0, 2.4, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.035, 0.68, 2.2]} />
            <meshStandardMaterial color="#E2E8F0" metalness={0.92} roughness={0.15} />
          </mesh>
          <mesh position={[0, 0.42, 1.35]} rotation={[0.1, 0, 0]}>
            <boxGeometry args={[0.12, 0.16, 0.72]} />
            <meshStandardMaterial color="#1E130D" roughness={0.6} />
          </mesh>
        </group>

        {/* Rapier Physics Falling Toppings */}
        <FallingToppings active={toppingsActive} />

        {/* Matte Black & Gold Gift Box */}
        <group ref={boxGroupRef} position={[0, -1.8, 0]}>
          <RoundedBox args={[2.1, 0.12, 2.1]} radius={0.03} position={[0, -0.05, 0]} receiveShadow>
            <meshStandardMaterial color="#141110" roughness={0.65} />
          </RoundedBox>
          {/* Box Walls */}
          <mesh position={[0, 0.35, 1.02]}>
            <boxGeometry args={[2.1, 0.8, 0.06]} />
            <meshStandardMaterial color="#181412" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.35, -1.02]}>
            <boxGeometry args={[2.1, 0.8, 0.06]} />
            <meshStandardMaterial color="#181412" roughness={0.6} />
          </mesh>
          <mesh position={[-1.02, 0.35, 0]}>
            <boxGeometry args={[0.06, 0.8, 2.1]} />
            <meshStandardMaterial color="#181412" roughness={0.6} />
          </mesh>
          <mesh position={[1.02, 0.35, 0]}>
            <boxGeometry args={[0.06, 0.8, 2.1]} />
            <meshStandardMaterial color="#181412" roughness={0.6} />
          </mesh>
          {/* Hinged Lid */}
          <group ref={lidRef} position={[0, 0.76, -1.02]}>
            <mesh position={[0, 0.03, 1.02]} castShadow>
              <boxGeometry args={[2.16, 0.07, 2.16]} />
              <meshStandardMaterial color="#1C1613" roughness={0.5} />
            </mesh>
            {/* Gold Foil Seal Strip */}
            <mesh position={[0, 0.07, 1.02]}>
              <boxGeometry args={[2.18, 0.015, 0.28]} />
              <meshStandardMaterial color="#D97706" metalness={0.75} roughness={0.25} />
            </mesh>
          </group>
        </group>
      </group>

      <EffectComposer multisampling={0}>
        <Bloom intensity={0.28} luminanceThreshold={0.82} mipmapBlur />
        <DepthOfField focusDistance={0.018} focalLength={0.04} bokehScale={1.6} />
        <Vignette eskil={false} offset={0.2} darkness={0.7} />
      </EffectComposer>
    </>
  );
}

export default function ScrollSequenceScene({
  onOrderNow,
}: ScrollSequenceSceneProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef(0);
  const [activeStep, setActiveStep] = useState(0);
  const [toppingsActive, setToppingsActive] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      progressRef.current = 0.45;
      setActiveStep(2);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "+=3600",
      pin: true,
      scrub: 1,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        progressRef.current = p;

        const stepIdx = Math.min(4, Math.floor(p * 5));
        setActiveStep(stepIdx);
        setToppingsActive(p >= 0.58 && p < 0.85);
      },
    });

    return () => {
      st.kill();
    };
  }, []);

  const currentStage = fudgeData.scrollStages[activeStep];

  return (
    <section
      id="craft"
      ref={sectionRef}
      className="relative h-screen w-full overflow-hidden bg-[#090605]"
    >
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        {webglOk ? (
          <Suspense fallback={null}>
            <Canvas
              shadows
              dpr={[1, 2]}
              camera={{ position: [0, 1.05, 2.6], fov: 38 }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
            >
              <ScrollStage3D
                progressRef={progressRef}
                toppingsActive={toppingsActive}
              />
            </Canvas>
          </Suspense>
        ) : (
          <div className="flex h-full items-center justify-center p-8">
            <WebGLFallback className="h-96 w-full max-w-xl" />
          </div>
        )}
      </div>

      {/* Stage HUD */}
      <div className="pointer-events-none relative z-20 mx-auto flex h-full max-w-7xl flex-col justify-between px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-md rounded-2xl border border-amber-500/20 bg-[#140D0A]/80 p-5 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-400">
            <span>Stage {currentStage.step} of 5</span>
            <span>•</span>
            <span>{currentStage.label}</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-amber-100/85">
            {currentStage.caption}
          </p>
        </div>

        <div className="pointer-events-auto flex items-center justify-between">
          <div className="flex gap-2">
            {fudgeData.scrollStages.map((s, idx) => (
              <span
                key={s.step}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeStep
                    ? "w-8 bg-amber-400"
                    : idx < activeStep
                    ? "w-3 bg-amber-500/60"
                    : "w-3 bg-amber-950"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={onOrderNow}
            className="rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-[#090605] shadow-lg shadow-amber-500/25 transition-transform hover:bg-amber-400 active:scale-95 cursor-pointer"
          >
            Order Now
          </button>
        </div>
      </div>
    </section>
  );
}
