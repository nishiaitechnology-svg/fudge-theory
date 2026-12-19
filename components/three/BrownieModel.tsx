"use client";

import React, { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { getBrownieTextures } from "@/lib/brownieTextures";

export interface BrownieModelProps {
  baseColor?: string;
  crustColor?: string;
  drizzleColor?: string;
  topping?: "none" | "salt" | "walnut" | "chips" | "hazelnut" | "caramel";
  scale?: number | [number, number, number];
  showDrizzle?: boolean;
  drizzleProgress?: number; // 0..1
  width?: number;
  height?: number;
  depth?: number;
}

export default function BrownieModel({
  baseColor = "#2A150D",
  crustColor = "#3D2116",
  drizzleColor = "#1A0B06",
  topping = "none",
  scale = 1,
  showDrizzle = false,
  drizzleProgress = 1,
  width = 1.6,
  height = 0.72,
  depth = 1.6,
}: BrownieModelProps) {
  const textures = useMemo(() => getBrownieTextures(), []);

  const topSegments = 48;

  return (
    <group scale={scale}>
      {/* Dense Moist Fudge Body */}
      <RoundedBox
        args={[width, height, depth]}
        radius={0.09}
        smoothness={4}
        castShadow
        receiveShadow
      >
        <meshPhysicalMaterial
          color={baseColor}
          roughness={0.72}
          metalness={0.02}
          bumpMap={textures.crumbBump}
          bumpScale={0.035}
          clearcoat={0.12}
          clearcoatRoughness={0.6}
        />
      </RoundedBox>

      {/* Cracked, Glossy Baked Top Crust */}
      <mesh
        position={[0, height / 2 + 0.005, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        castShadow
        receiveShadow
      >
        <planeGeometry args={[width * 0.94, depth * 0.94, topSegments, topSegments]} />
        <meshPhysicalMaterial
          color={crustColor}
          displacementMap={textures.crustDisplacement}
          displacementScale={0.055}
          roughnessMap={textures.crustRoughness}
          roughness={0.38}
          metalness={0.04}
          clearcoat={0.9}
          clearcoatRoughness={0.16}
          bumpMap={textures.crustDisplacement}
          bumpScale={0.025}
        />
      </mesh>

      {/* Optional Animated Glossy Drizzle */}
      {(showDrizzle || topping === "caramel") && (
        <group scale={[drizzleProgress, 1, drizzleProgress]}>
          {[-0.35, 0, 0.35].map((zOff, i) => (
            <mesh
              key={i}
              position={[0, height / 2 + 0.045, zOff]}
              rotation={[0, 0.28 * (i % 2 === 0 ? 1 : -1), 0]}
              castShadow
            >
              <capsuleGeometry args={[0.032, width * 0.72, 6, 14]} />
              <meshPhysicalMaterial
                color={drizzleColor}
                roughness={0.12}
                clearcoat={1}
                clearcoatRoughness={0.06}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* Optional Flavor Toppings */}
      {topping === "salt" && (
        <group position={[0, height / 2 + 0.045, 0]}>
          {[
            [-0.35, -0.25],
            [0.25, -0.35],
            [0.05, 0.15],
            [-0.25, 0.38],
            [0.42, 0.25],
            [-0.45, 0.05],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0, z]} rotation={[i, i * 0.7, 0]} castShadow>
              <octahedronGeometry args={[0.038, 0]} />
              <meshPhysicalMaterial
                color="#F8FAFC"
                roughness={0.15}
                transmission={0.35}
                thickness={0.1}
              />
            </mesh>
          ))}
        </group>
      )}

      {topping === "walnut" && (
        <group position={[0, height / 2 + 0.06, 0]}>
          {[
            [-0.32, -0.28],
            [0.32, -0.22],
            [-0.22, 0.32],
            [0.28, 0.28],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0, z]} rotation={[0.2, i * 1.1, 0.1]} castShadow>
              <dodecahedronGeometry args={[0.13, 1]} />
              <meshStandardMaterial color="#8B5A2B" roughness={0.68} />
            </mesh>
          ))}
        </group>
      )}

      {topping === "chips" && (
        <group position={[0, height / 2 + 0.045, 0]}>
          {[
            [-0.38, -0.22],
            [0.12, -0.38],
            [0.35, 0.12],
            [-0.18, 0.28],
            [0.02, -0.05],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0, z]} rotation={[0.1, i, 0.2]} castShadow>
              <coneGeometry args={[0.065, 0.09, 8]} />
              <meshPhysicalMaterial color="#120704" roughness={0.2} clearcoat={0.8} />
            </mesh>
          ))}
        </group>
      )}

      {topping === "hazelnut" && (
        <group position={[0, height / 2 + 0.055, 0]}>
          {[
            [-0.3, -0.3],
            [0.3, -0.15],
            [-0.15, 0.32],
            [0.32, 0.3],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 0, z]} castShadow>
              <sphereGeometry args={[0.085, 14, 14]} />
              <meshStandardMaterial color="#9A6234" roughness={0.45} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}
