"use client";

import React from "react";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemove: (id: string) => void;
  onPlaceOrder: () => void;
}

export default function CartDrawer({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
}: CartDrawerProps) {
  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div
        role="dialog"
        aria-label="Shopping Cart"
        className="flex h-full w-full max-w-md flex-col border-l border-amber-500/20 bg-[#140D0A] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-amber-400" />
            <h2 className="font-display text-xl font-bold text-[#FBF6F0]">
              Your Box &amp; Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="rounded-full p-2 text-amber-200/70 hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-sm text-amber-100/60">
                Your cart is empty. Add a molten brownie or build a custom 6-pack
                box!
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#090605] p-4"
              >
                <div>
                  <div className="text-sm font-semibold text-[#FBF6F0]">
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-xs text-amber-400">
                    ₹{item.price} each
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, -1)}
                    aria-label="Decrease quantity"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-amber-100 hover:border-amber-400 cursor-pointer"
                  >
                    <Minus className="h-3 w-3" />
                  </button>
                  <span className="w-5 text-center text-xs font-bold text-white">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => onUpdateQty(item.id, 1)}
                    aria-label="Increase quantity"
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-white/15 text-amber-100 hover:border-amber-400 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label="Remove item"
                    className="ml-1 rounded-full p-1.5 text-rose-400/80 hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="border-t border-white/10 bg-[#090605] p-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-amber-100/75">Subtotal</span>
            <span className="font-display text-xl font-bold text-amber-300">
              ₹{subtotal}
            </span>
          </div>
          <button
            type="button"
            disabled={items.length === 0}
            onClick={onPlaceOrder}
            className="mt-4 w-full rounded-full bg-amber-500 py-3.5 text-sm font-bold text-[#090605] shadow-lg shadow-amber-500/20 transition-transform hover:bg-amber-400 disabled:opacity-40 active:scale-[0.99] cursor-pointer"
          >
            Place Order Now
          </button>
        </div>
      </div>
    </div>
  );
}
