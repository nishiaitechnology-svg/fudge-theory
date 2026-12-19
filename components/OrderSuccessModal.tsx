"use client";

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, RoundedBox, Text } from "@react-three/drei";
import * as THREE from "three";
import { Copy, Check, MapPin, X } from "lucide-react";
import { OrderRecord } from "@/data/fudgeData";
import { isWebGLAvailable } from "@/lib/brownieTextures";

interface OrderSuccessModalProps {
  order: OrderRecord | null;
  onClose: () => void;
  onTrackOrder: (orderId: string) => void;
}

function SuccessBox3D({ orderId }: { orderId: string }) {
  const groupRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const burstRef = useRef<THREE.Group>(null);
  const startRef = useRef<number | null>(null);

  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2;
        const speed = 1.2 + (i % 4) * 0.45;
        return {
          vx: Math.cos(angle) * speed,
          vy: 2.2 + (i % 5) * 0.55,
          vz: Math.sin(angle) * speed,
          color: i % 3 === 0 ? "#F59E0B" : i % 3 === 1 ? "#FDE68A" : "#3D2014",
          size: i % 3 === 2 ? 0.065 : 0.05,
        };
      }),
    []
  );

  useFrame(({ clock }) => {
    if (startRef.current === null) startRef.current = clock.getElapsedTime();
    const t = clock.getElapsedTime() - startRef.current;

    // 1. Box drops with soft bounce (0 -> 0.7s)
    if (groupRef.current) {
      if (t < 0.75) {
        const u = t / 0.75;
        const bounce = Math.abs(Math.sin(u * Math.PI * 2.2)) * (1 - u) * 0.9;
        groupRef.current.position.y = THREE.MathUtils.lerp(2.4, -0.35, Math.min(1, u * 1.4)) + bounce;
      } else {
        groupRef.current.position.y = -0.35;
        groupRef.current.rotation.y = Math.sin((t - 0.75) * 0.7) * 0.12 + 0.25;
      }
    }

    // 2. Lid opens after bounce (0.65 -> 1.2s)
    if (lidRef.current) {
      const openU = THREE.MathUtils.clamp((t - 0.65) / 0.55, 0, 1);
      lidRef.current.rotation.x = THREE.MathUtils.lerp(0, -Math.PI * 0.72, openU);
    }

    // 3. Confetti + cocoa crumbs burst out (t > 0.75)
    if (burstRef.current) {
      const bt = Math.max(0, t - 0.75);
      burstRef.current.visible = bt > 0 && bt < 3.2;
      burstRef.current.children.forEach((child, idx) => {
        const p = particles[idx];
        const x = p.vx * bt;
        const y = p.vy * bt - 4.2 * bt * bt;
        const z = p.vz * bt;
        child.position.set(x, y, z);
        child.rotation.set(bt * 4, bt * 3, bt * 2);
      });
    }
  });

  return (
    <>
      <color attach="background" args={["#0D0806"]} />
      <ambientLight intensity={0.55} color="#FDE68A" />
      <spotLight position={[3, 5, 4]} intensity={45} color="#FFE4B5" castShadow />
      <Environment preset="studio" environmentIntensity={0.45} />

      <group ref={groupRef} position={[0, 2.4, 0]} rotation={[0.2, 0.25, 0]}>
        <RoundedBox args={[2.1, 0.9, 1.7]} radius={0.05} castShadow>
          <meshStandardMaterial color="#181210" roughness={0.55} />
        </RoundedBox>

        {/* Printed Order ID Sticker Label on Front of Box (3D mesh + Text, zero DOM portal race) */}
        <group position={[0, 0.05, 0.86]}>
          <mesh>
            <planeGeometry args={[1.25, 0.42]} />
            <meshStandardMaterial color="#FBF6F0" roughness={0.6} />
          </mesh>
          <Text
            position={[0, 0.09, 0.01]}
            fontSize={0.07}
            color="#3D2014"
            anchorX="center"
            anchorY="middle"
          >
            FUDGE THEORY ORDER
          </Text>
          <Text
            position={[0, -0.06, 0.01]}
            fontSize={0.11}
            color="#090605"
            anchorX="center"
            anchorY="middle"
          >
            {orderId}
          </Text>
        </group>

        {/* Hinged Lid */}
        <group ref={lidRef} position={[0, 0.45, -0.85]}>
          <mesh position={[0, 0.04, 0.85]} castShadow>
            <boxGeometry args={[2.16, 0.08, 1.76]} />
            <meshStandardMaterial color="#241915" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.085, 0.85]}>
            <boxGeometry args={[2.18, 0.02, 0.28]} />
            <meshStandardMaterial color="#D97706" metalness={0.8} roughness={0.22} />
          </mesh>
        </group>

        {/* Confetti & Cocoa Crumbs Burst */}
        <group ref={burstRef} position={[0, 0.4, 0]}>
          {particles.map((p, idx) => (
            <mesh key={idx}>
              <boxGeometry args={[p.size, p.size * 0.6, p.size]} />
              <meshStandardMaterial color={p.color} roughness={0.35} />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

export default function OrderSuccessModal({
  order,
  onClose,
  onTrackOrder,
}: OrderSuccessModalProps) {
  const [copied, setCopied] = useState(false);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  if (!order) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(order.orderId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div
      role="dialog"
      aria-label="Order Confirmation"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-amber-500/30 bg-[#140D0A] shadow-2xl">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close confirmation"
          className="absolute right-4 top-4 z-20 rounded-full bg-black/50 p-2 text-amber-100 hover:bg-black/80 cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* 3D Drop + Confetti Canvas */}
        <div className="h-64 w-full bg-[#0D0806]">
          {webglOk && (
            <Suspense fallback={null}>
              <Canvas shadows dpr={[1, 2]} camera={{ position: [0, 1.3, 4.1], fov: 38 }}>
                <SuccessBox3D orderId={order.orderId} />
              </Canvas>
            </Suspense>
          )}
        </div>

        {/* Sticker Label + Copy + Track */}
        <div className="p-6 text-center">
          <span className="inline-block rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/30">
            Order Confirmed &amp; Baking Now
          </span>

          <div className="mt-4 rounded-2xl border-2 border-dashed border-amber-500/50 bg-[#FBF6F0] px-5 py-4 text-[#090605]">
            <div className="text-[11px] font-bold uppercase tracking-widest text-[#5C301B]">
              Printed Box Sticker • Order ID
            </div>
            <div className="mt-1 flex items-center justify-center gap-3">
              <span className="font-mono text-2xl font-extrabold tracking-tight sm:text-3xl">
                {order.orderId}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-[#090605] px-3 py-1.5 text-xs font-semibold text-amber-400 hover:bg-[#24150E] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          <p className="mt-4 text-xs text-amber-100/75">
            Total Paid: <strong className="text-amber-300">₹{order.total}</strong>{" "}
            • Use your Order ID below to track live oven &amp; delivery status.
          </p>

          <button
            type="button"
            onClick={() => {
              onTrackOrder(order.orderId);
              onClose();
            }}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-amber-500 px-6 py-3 text-sm font-bold text-[#090605] hover:bg-amber-400 cursor-pointer"
          >
            <MapPin className="h-4 w-4" />
            <span>Track My Order</span>
          </button>
        </div>
      </div>
    </div>
  );
}
