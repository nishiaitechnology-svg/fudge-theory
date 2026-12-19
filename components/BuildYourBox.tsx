"use client";

import React, { Suspense, useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, RoundedBox } from "@react-three/drei";
import { Physics, RigidBody, CuboidCollider } from "@react-three/rapier";
import * as THREE from "three";
import { Plus, Minus, PackageCheck, RotateCcw } from "lucide-react";
import { fudgeData, BrownieProduct } from "@/data/fudgeData";
import BrownieModel from "./three/BrownieModel";
import WebGLFallback from "./three/WebGLFallback";
import { isWebGLAvailable } from "@/lib/brownieTextures";

interface BoxEntry {
  uid: string;
  product: BrownieProduct;
  spawnPos: [number, number, number];
}

interface BuildYourBoxProps {
  onCheckoutBox: (items: BrownieProduct[]) => void;
}

function BoxPhysicsStage({
  entries,
  isClosing,
}: {
  entries: BoxEntry[];
  isClosing: boolean;
}) {
  const boxGroupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const closeAnimRef = useRef(0);

  useFrame(({ clock }, delta) => {
    const targetClose = isClosing ? 1 : 0;
    closeAnimRef.current = THREE.MathUtils.lerp(
      closeAnimRef.current,
      targetClose,
      Math.min(1, delta * 5)
    );

    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        -Math.PI * 0.72,
        0,
        closeAnimRef.current
      );
    }

    if (boxGroupRef.current) {
      if (isClosing) {
        const t = clock.getElapsedTime();
        boxGroupRef.current.rotation.z = Math.sin(t * 16) * 0.035;
        boxGroupRef.current.rotation.y = 0.35 + Math.cos(t * 12) * 0.03;
      } else {
        boxGroupRef.current.rotation.z = THREE.MathUtils.lerp(
          boxGroupRef.current.rotation.z,
          0,
          0.1
        );
        boxGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          boxGroupRef.current.rotation.y,
          0.35,
          0.1
        );
      }
    }
  });

  return (
    <>
      <color attach="background" args={["#100A07"]} />
      <ambientLight intensity={0.45} color="#FDE68A" />
      <spotLight
        position={[3.5, 5.5, 4]}
        angle={0.45}
        penumbra={0.8}
        intensity={42}
        color="#FFE4B5"
        castShadow
      />
      <Environment preset="studio" environmentIntensity={0.4} />

      <group ref={boxGroupRef} rotation={[0.18, 0.35, 0]} position={[0, -0.35, 0]}>
        <Physics gravity={[0, -12, 0]}>
          {/* Static Gift Box Colliders */}
          <RigidBody type="fixed" restitution={0.28} friction={0.8}>
            <CuboidCollider args={[1.55, 0.08, 1.15]} position={[0, -0.05, 0]} />
            <CuboidCollider args={[1.55, 0.55, 0.05]} position={[0, 0.45, 1.12]} />
            <CuboidCollider args={[1.55, 0.55, 0.05]} position={[0, 0.45, -1.12]} />
            <CuboidCollider args={[0.05, 0.55, 1.15]} position={[-1.52, 0.45, 0]} />
            <CuboidCollider args={[0.05, 0.55, 1.15]} position={[1.52, 0.45, 0]} />
          </RigidBody>

          {/* Visual Gift Box */}
          <RoundedBox args={[3.1, 0.14, 2.3]} radius={0.04} position={[0, -0.05, 0]} receiveShadow>
            <meshStandardMaterial color="#181210" roughness={0.6} />
          </RoundedBox>
          <mesh position={[0, 0.42, 1.12]} castShadow>
            <boxGeometry args={[3.1, 0.9, 0.08]} />
            <meshStandardMaterial color="#1E1613" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.42, -1.12]} castShadow>
            <boxGeometry args={[3.1, 0.9, 0.08]} />
            <meshStandardMaterial color="#1E1613" roughness={0.55} />
          </mesh>
          <mesh position={[-1.51, 0.42, 0]} castShadow>
            <boxGeometry args={[0.08, 0.9, 2.3]} />
            <meshStandardMaterial color="#1E1613" roughness={0.55} />
          </mesh>
          <mesh position={[1.51, 0.42, 0]} castShadow>
            <boxGeometry args={[0.08, 0.9, 2.3]} />
            <meshStandardMaterial color="#1E1613" roughness={0.55} />
          </mesh>

          {/* Hinged Box Lid */}
          <group ref={lidRef} position={[0, 0.88, -1.12]}>
            <mesh position={[0, 0.04, 1.12]} castShadow>
              <boxGeometry args={[3.18, 0.08, 2.38]} />
              <meshStandardMaterial color="#231915" roughness={0.48} />
            </mesh>
            <mesh position={[0, 0.085, 1.12]}>
              <boxGeometry args={[3.2, 0.02, 0.34]} />
              <meshStandardMaterial color="#D97706" metalness={0.75} roughness={0.25} />
            </mesh>
          </group>

          {/* Dropped Physics Brownies */}
          {entries.map((entry) => (
            <RigidBody
              key={entry.uid}
              position={entry.spawnPos}
              restitution={0.26}
              friction={0.75}
              angularVelocity={[0.4, 0.2, -0.3]}
            >
              <CuboidCollider args={[0.42, 0.22, 0.42]} />
              <BrownieModel
                baseColor={entry.product.baseColor}
                crustColor={entry.product.crustColor}
                drizzleColor={entry.product.drizzleColor}
                topping={entry.product.topping}
                scale={0.54}
              />
            </RigidBody>
          ))}
        </Physics>
      </group>
    </>
  );
}

const SLOT_POSITIONS: [number, number, number][] = [
  [-0.95, 2.4, -0.48],
  [0, 2.5, -0.48],
  [0.95, 2.6, -0.48],
  [-0.95, 2.45, 0.48],
  [0, 2.55, 0.48],
  [0.95, 2.65, 0.48],
];

export default function BuildYourBox({ onCheckoutBox }: BuildYourBoxProps) {
  const [entries, setEntries] = useState<BoxEntry[]>([]);
  const [isClosing, setIsClosing] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  const maxSlots = 6;
  const totalPrice = entries.reduce((sum, e) => sum + e.product.price, 0);

  const handleAdd = (product: BrownieProduct) => {
    if (entries.length >= maxSlots || isClosing) return;
    const slot = SLOT_POSITIONS[entries.length];
    setEntries((prev) => [
      ...prev,
      {
        uid: `${product.id}-${Date.now()}-${Math.random()}`,
        product,
        spawnPos: slot,
      },
    ]);
  };

  const handleRemove = (productId: string) => {
    if (isClosing) return;
    setEntries((prev) => {
      const idx = [...prev].reverse().findIndex((e) => e.product.id === productId);
      if (idx === -1) return prev;
      const realIdx = prev.length - 1 - idx;
      return prev.filter((_, i) => i !== realIdx);
    });
  };

  const handleCheckout = () => {
    if (entries.length === 0) return;
    setIsClosing(true);
    setTimeout(() => {
      onCheckoutBox(entries.map((e) => e.product));
      setIsClosing(false);
      setEntries([]);
    }, 950);
  };

  return (
    <section
      id="build-box"
      className="border-t border-white/10 bg-[#100A07] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: 3D Physics Box */}
          <div className="lg:col-span-7">
            <div className="relative h-[400px] w-full overflow-hidden rounded-3xl border border-amber-500/20 bg-[#090605] sm:h-[460px]">
              {webglOk ? (
                <Suspense fallback={null}>
                  <Canvas
                    shadows
                    dpr={[1, 2]}
                    camera={{ position: [0, 2.35, 4.4], fov: 38 }}
                  >
                    <BoxPhysicsStage entries={entries} isClosing={isClosing} />
                  </Canvas>
                </Suspense>
              ) : (
                <WebGLFallback className="h-full w-full" />
              )}

              <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-amber-500/30 bg-[#140D0A]/85 px-3.5 py-1.5 text-xs font-semibold text-amber-300 backdrop-blur-md">
                {entries.length} / {maxSlots} Brownies in Box
              </div>

              {entries.length > 0 && !isClosing && (
                <button
                  type="button"
                  onClick={() => setEntries([])}
                  className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#140D0A]/85 px-3 py-1.5 text-xs text-amber-100/80 hover:text-amber-300 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Reset Box</span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Flavor Selector */}
          <div className="lg:col-span-5">
            <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber-400">
              Build Your Own Box
            </span>
            <h2 className="mt-4 font-display text-3xl font-bold text-[#FBF6F0]">
              Drop Up to 6 Flavors Into Your Gift Box
            </h2>
            <p className="mt-2 text-sm text-amber-100/75">
              Tap <strong>+</strong> to drop a brownie into the box with live
              physics. When ready, seal &amp; checkout.
            </p>

            <div className="mt-6 space-y-2.5">
              {fudgeData.products.map((product) => {
                const count = entries.filter(
                  (e) => e.product.id === product.id
                ).length;
                return (
                  <div
                    key={product.id}
                    className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#140D0A] px-4 py-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-[#FBF6F0]">
                        {product.name}
                      </div>
                      <div className="text-xs text-amber-200/60">
                        ₹{product.price}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleRemove(product.id)}
                        disabled={count === 0 || isClosing}
                        aria-label={`Remove ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-amber-100 disabled:opacity-30 hover:border-amber-400 cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-5 text-center text-sm font-bold text-amber-300">
                        {count}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAdd(product)}
                        disabled={entries.length >= maxSlots || isClosing}
                        aria-label={`Add ${product.name}`}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-[#090605] disabled:opacity-30 hover:bg-amber-400 cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              disabled={entries.length === 0 || isClosing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3.5 text-sm font-bold text-[#090605] shadow-lg shadow-amber-500/20 transition-transform hover:bg-amber-400 disabled:opacity-40 active:scale-[0.99] cursor-pointer"
            >
              <PackageCheck className="h-4 w-4" />
              <span>
                {isClosing
                  ? "Sealing Your Gift Box..."
                  : entries.length === 0
                  ? "Add Brownies to Seal Box"
                  : `Checkout Custom Box • ₹${totalPrice}`}
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
