"use client";

import React, { useRef, useState, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { View, Environment, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { Plus, Sparkles } from "lucide-react";
import { fudgeData, BrownieProduct } from "@/data/fudgeData";
import BrownieModel from "./three/BrownieModel";
import WebGLFallback from "./three/WebGLFallback";
import { isWebGLAvailable } from "@/lib/brownieTextures";

interface ProductSectionProps {
  onAddToCart: (product: BrownieProduct, sourceRect: DOMRect) => void;
}

function ProductBrownieViewer({
  product,
  hovered,
  tilt,
}: {
  product: BrownieProduct;
  hovered: boolean;
  tilt: { x: number; y: number };
}) {
  const groupRef = useRef<THREE.Group>(null);
  const [drizzleProgress, setDrizzleProgress] = useState(0);

  useFrame((_, delta) => {
    if (groupRef.current) {
      const targetRotX = 0.25 + tilt.y * 0.35;
      const targetRotY = tilt.x * 0.55 + (hovered ? 0.2 : 0);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.12
      );
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.12
      );
    }

    const targetDrizzle = hovered ? 1 : 0;
    if (Math.abs(drizzleProgress - targetDrizzle) > 0.01) {
      setDrizzleProgress((prev) =>
        THREE.MathUtils.lerp(prev, targetDrizzle, Math.min(1, delta * 8))
      );
    }
  });

  return (
    <>
      <ambientLight intensity={0.45} color="#FDE68A" />
      <directionalLight
        position={[3, 4, 3]}
        intensity={2.4}
        color="#FFE4B5"
        castShadow
      />
      <pointLight position={[-2, 2, -2]} intensity={1.2} color="#F59E0B" />
      <Environment preset="studio" environmentIntensity={0.4} />

      <group ref={groupRef} position={[0, 0.08, 0]}>
        <BrownieModel
          baseColor={product.baseColor}
          crustColor={product.crustColor}
          drizzleColor={product.drizzleColor}
          topping={product.topping}
          showDrizzle={drizzleProgress > 0.03}
          drizzleProgress={drizzleProgress}
          scale={0.95}
        />
      </group>

      <ContactShadows
        position={[0, -0.42, 0]}
        opacity={0.55}
        scale={4}
        blur={2}
        far={2}
      />
    </>
  );
}

function ProductCard({
  product,
  webglOk,
  onAdd,
}: {
  product: BrownieProduct;
  webglOk: boolean;
  onAdd: (product: BrownieProduct, rect: DOMRect) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const btnRef = useRef<HTMLButtonElement | null>(null);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    setTilt({ x: nx, y: ny });
  };

  return (
    <article
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setTilt({ x: 0, y: 0 });
      }}
      onPointerMove={handlePointerMove}
      className="group relative flex flex-col overflow-hidden rounded-3xl border border-amber-500/15 bg-[#140D0A] transition-colors hover:border-amber-500/45"
    >
      {product.badge && (
        <span className="absolute left-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#090605]">
          <Sparkles className="h-3 w-3" />
          {product.badge}
        </span>
      )}

      {/* 3D Mini Viewer Slot */}
      <div className="relative h-56 w-full bg-gradient-to-b from-[#1D120D] to-[#110A07]">
        {webglOk ? (
          <View className="h-full w-full">
            <ProductBrownieViewer
              product={product}
              hovered={hovered}
              tilt={tilt}
            />
          </View>
        ) : (
          <WebGLFallback
            title={product.name}
            subtitle={product.subtitle}
            className="h-full w-full rounded-none border-0"
          />
        )}
        <span className="pointer-events-none absolute bottom-2 right-3 text-[10px] tracking-wider text-amber-200/45 uppercase">
          {hovered ? "Drizzling ganache..." : "Hover to tilt & glaze"}
        </span>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-xl font-bold text-[#FBF6F0]">
                {product.name}
              </h3>
              <p className="text-xs font-medium text-amber-400">
                {product.subtitle} • {product.cocoaPct} Cocoa
              </p>
            </div>
            <span className="font-display text-lg font-bold text-amber-300">
              ₹{product.price}
            </span>
          </div>

          <p className="mt-3 text-sm leading-relaxed text-amber-100/75">
            {product.description}
          </p>
        </div>

        <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-xs text-amber-200/55">
            {product.weight} • {product.allergens.join(", ")}
          </span>
          <button
            ref={btnRef}
            type="button"
            onClick={() => {
              const rect = btnRef.current?.getBoundingClientRect();
              if (rect) onAdd(product, rect);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-4 py-2 text-xs font-bold text-[#090605] transition-transform hover:bg-amber-400 active:scale-95 cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add to Cart</span>
          </button>
        </div>
      </div>
    </article>
  );
}

export default function ProductSection({ onAddToCart }: ProductSectionProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [webglOk, setWebglOk] = useState(true);

  useEffect(() => {
    setWebglOk(isWebGLAvailable());
  }, []);

  return (
    <section
      id="menu"
      ref={containerRef}
      className="relative border-t border-white/10 bg-[#090605] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber-400">
            The Signature Collection
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-[#FBF6F0] sm:text-4xl">
            Small-Batch Brownies, Lit &amp; Baked to Order
          </h2>
          <p className="mt-3 text-sm text-amber-100/75 sm:text-base">
            Move your cursor across any brownie to inspect the crackled crust and
            trigger a warm ganache drizzle.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {fudgeData.products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              webglOk={webglOk}
              onAdd={onAddToCart}
            />
          ))}
        </div>
      </div>

      {/* Single Shared WebGL Canvas for all 6 Product Viewers */}
      {webglOk && (
        <Canvas
          className="!fixed !inset-0 !pointer-events-none !z-10"
          eventSource={containerRef as React.RefObject<HTMLElement>}
          dpr={[1, 1.5]}
          shadows
        >
          <View.Port />
        </Canvas>
      )}
    </section>
  );
}
