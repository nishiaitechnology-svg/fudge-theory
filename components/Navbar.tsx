"use client";

import React from "react";
import { ShoppingBag } from "lucide-react";
import { fudgeData } from "@/data/fudgeData";

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onNavigate: (id: string) => void;
}

export default function Navbar({
  cartCount,
  onOpenCart,
  onNavigate,
}: NavbarProps) {
  return (
    <header className="fixed top-0 left-0 right-0 z-40 border-b border-white/10 bg-[#090605]/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <a
          href="#hero"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("hero");
          }}
          className="flex items-center gap-2.5"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 font-display text-base font-extrabold text-[#090605]">
            FT
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-[#FBF6F0]">
            {fudgeData.brand.name}
          </span>
        </a>

        <nav className="hidden items-center gap-7 text-xs font-semibold uppercase tracking-widest text-amber-100/75 md:flex">
          <button
            type="button"
            onClick={() => onNavigate("craft")}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            The Craft
          </button>
          <button
            type="button"
            onClick={() => onNavigate("menu")}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Menu
          </button>
          <button
            type="button"
            onClick={() => onNavigate("build-box")}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Build a Box
          </button>
          <button
            type="button"
            onClick={() => onNavigate("tracking")}
            className="hover:text-amber-400 transition-colors cursor-pointer"
          >
            Track Order
          </button>
        </nav>

        <button
          id="cart-button"
          type="button"
          onClick={onOpenCart}
          className="relative inline-flex items-center gap-2 rounded-full border border-amber-500/35 bg-[#140D0A] px-4 py-2 text-xs font-bold text-amber-200 transition-colors hover:border-amber-400 hover:text-amber-400 cursor-pointer"
        >
          <ShoppingBag className="h-4 w-4 text-amber-400" />
          <span>Cart</span>
          {cartCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[11px] font-extrabold text-[#090605]">
              {cartCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
