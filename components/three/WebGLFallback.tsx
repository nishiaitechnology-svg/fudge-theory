"use client";

import React from "react";

interface WebGLFallbackProps {
  title?: string;
  subtitle?: string;
  className?: string;
}

export default function WebGLFallback({
  title = "72% Molten Couverture",
  subtitle = "Studio 3D preview unavailable on this device — showing static render.",
  className = "",
}: WebGLFallbackProps) {
  return (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-amber-500/20 bg-gradient-to-br from-[#1C0F0A] via-[#0D0705] to-[#1A0D07] p-6 text-center ${className}`}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,rgba(217,119,6,0.22),transparent_65%)]" />
      <div className="relative z-10 flex h-28 w-36 items-center justify-center rounded-xl bg-gradient-to-b from-[#4A2617] via-[#2B150D] to-[#170A06] shadow-[0_24px_50px_rgba(0,0,0,0.85)] border border-amber-500/30">
        <div className="h-3 w-28 rounded-full bg-gradient-to-r from-[#240F08] via-[#6B351B] to-[#240F08] opacity-80 blur-[1px]" />
      </div>
      <p className="relative z-10 mt-4 font-display text-base font-bold text-amber-100">
        {title}
      </p>
      <p className="relative z-10 mt-1 max-w-xs text-xs text-amber-200/70">
        {subtitle}
      </p>
    </div>
  );
}
