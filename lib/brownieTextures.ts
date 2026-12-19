import * as THREE from "three";

export interface BrownieTextureSet {
  crustDisplacement: THREE.CanvasTexture;
  crustRoughness: THREE.CanvasTexture;
  crumbBump: THREE.CanvasTexture;
}

let cachedTextures: BrownieTextureSet | null = null;

/**
 * Generates lightweight, 1K-grade procedural CanvasTextures for a realistic
 * crackle-top brownie crust (displacement + roughness) and dense moist crumb.
 * Cached globally so all 3D viewers share GPU textures with zero extra memory.
 */
export function getBrownieTextures(): BrownieTextureSet {
  if (cachedTextures) return cachedTextures;

  const size = 512;

  // 1. Crackle Crust Displacement + Roughness
  const dispCanvas = document.createElement("canvas");
  dispCanvas.width = size;
  dispCanvas.height = size;
  const dCtx = dispCanvas.getContext("2d")!;

  const roughCanvas = document.createElement("canvas");
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext("2d")!;

  // Base smooth shiny crust
  dCtx.fillStyle = "#b8b8b8";
  dCtx.fillRect(0, 0, size, size);

  rCtx.fillStyle = "#303030"; // low roughness = glossy baked sugar crust
  rCtx.fillRect(0, 0, size, size);

  // Deterministic pseudo-random for consistent crackle pattern
  let seed = 4219;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Draw flaky blistered patches
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const rx = 14 + rand() * 38;
    const ry = 10 + rand() * 28;
    const rot = rand() * Math.PI;
    const shade = Math.floor(170 + rand() * 75);

    dCtx.save();
    dCtx.translate(x, y);
    dCtx.rotate(rot);
    dCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    dCtx.beginPath();
    dCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    dCtx.fill();
    dCtx.restore();

    const rVal = Math.floor(24 + rand() * 45);
    rCtx.save();
    rCtx.translate(x, y);
    rCtx.rotate(rot);
    rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
    rCtx.beginPath();
    rCtx.ellipse(0, 0, rx * 0.9, ry * 0.9, 0, 0, Math.PI * 2);
    rCtx.fill();
    rCtx.restore();
  }

  // Draw dark crackle fissures (deep displacement + high matte roughness)
  dCtx.strokeStyle = "#222222";
  rCtx.strokeStyle = "#d8d8d8";
  for (let i = 0; i < 42; i++) {
    let cx = rand() * size;
    let cy = rand() * size;
    const lw = 1.5 + rand() * 3.5;
    dCtx.lineWidth = lw;
    rCtx.lineWidth = lw + 1;

    dCtx.beginPath();
    rCtx.beginPath();
    dCtx.moveTo(cx, cy);
    rCtx.moveTo(cx, cy);

    const segments = 4 + Math.floor(rand() * 5);
    for (let s = 0; s < segments; s++) {
      cx += (rand() - 0.5) * 95;
      cy += (rand() - 0.5) * 95;
      dCtx.lineTo(cx, cy);
      rCtx.lineTo(cx, cy);
    }
    dCtx.stroke();
    rCtx.stroke();
  }

  // 2. Dense Moist Crumb Bump Map
  const crumbCanvas = document.createElement("canvas");
  crumbCanvas.width = size;
  crumbCanvas.height = size;
  const cCtx = crumbCanvas.getContext("2d")!;
  cCtx.fillStyle = "#808080";
  cCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.8 + rand() * 3.2;
    const v = rand() > 0.45 ? Math.floor(35 + rand() * 45) : Math.floor(140 + rand() * 65);
    cCtx.fillStyle = `rgb(${v},${v},${v})`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const crustDisplacement = new THREE.CanvasTexture(dispCanvas);
  crustDisplacement.wrapS = crustDisplacement.wrapT = THREE.RepeatWrapping;

  const crustRoughness = new THREE.CanvasTexture(roughCanvas);
  crustRoughness.wrapS = crustRoughness.wrapT = THREE.RepeatWrapping;

  const crumbBump = new THREE.CanvasTexture(crumbCanvas);
  crumbBump.wrapS = crumbBump.wrapT = THREE.RepeatWrapping;

  cachedTextures = { crustDisplacement, crustRoughness, crumbBump };
  return cachedTextures;
}

/**
 * Checks if WebGL is supported on the current device.
 */
export function isWebGLAvailable(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}
