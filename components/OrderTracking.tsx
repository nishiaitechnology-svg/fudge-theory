"use client";

import React, { useState, useEffect } from "react";
import { Search, CheckCircle2, Flame } from "lucide-react";
import { fudgeData, OrderRecord } from "@/data/fudgeData";

interface OrderTrackingProps {
  orders: OrderRecord[];
  selectedOrderId: string;
}

export default function OrderTracking({
  orders,
  selectedOrderId,
}: OrderTrackingProps) {
  const [query, setQuery] = useState(selectedOrderId || "");
  const [activeOrder, setActiveOrder] = useState<OrderRecord | null>(null);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (selectedOrderId) {
      setQuery(selectedOrderId);
      const found = orders.find(
        (o) => o.orderId.toUpperCase() === selectedOrderId.toUpperCase()
      );
      if (found) {
        setActiveOrder(found);
        setNotFound(false);
      }
    }
  }, [selectedOrderId, orders]);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim().toUpperCase();
    if (!trimmed) return;
    const found = orders.find((o) => o.orderId.toUpperCase() === trimmed);
    if (found) {
      setActiveOrder(found);
      setNotFound(false);
    } else {
      setActiveOrder(null);
      setNotFound(true);
    }
  };

  return (
    <section
      id="tracking"
      className="border-t border-white/10 bg-[#090605] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-amber-400">
            Live Order Tracking
          </span>
          <h2 className="mt-4 font-display text-3xl font-bold text-[#FBF6F0]">
            Track Your Warm Brownie Box
          </h2>
          <p className="mt-2 text-sm text-amber-100/70">
            Enter your Order ID (e.g.{" "}
            <code className="text-amber-300">FT-2026-1042</code>) to check live
            oven &amp; dispatch status.
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="mx-auto mt-8 flex max-w-md gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter Order ID (e.g. FT-2026-1042)"
            className="flex-1 rounded-full border border-amber-500/25 bg-[#140D0A] px-5 py-3 text-sm text-white placeholder-amber-200/40 focus:border-amber-400 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-5 py-3 text-xs font-bold text-[#090605] hover:bg-amber-400 cursor-pointer"
          >
            <Search className="h-4 w-4" />
            <span>Track</span>
          </button>
        </form>

        {notFound && (
          <p className="mt-4 text-center text-xs text-rose-400">
            No order found with ID &ldquo;{query.trim()}&rdquo;. Place an order or
            try <code className="text-amber-300">FT-2026-1042</code>.
          </p>
        )}

        {activeOrder && (
          <div className="mt-8 rounded-3xl border border-amber-500/25 bg-[#140D0A] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-4">
              <div>
                <div className="text-xs text-amber-200/60">Order ID</div>
                <div className="font-mono text-lg font-bold text-amber-300">
                  {activeOrder.orderId}
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs text-amber-200/60">Total</div>
                <div className="font-display text-lg font-bold text-white">
                  ₹{activeOrder.total}
                </div>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-4">
              {fudgeData.trackingSteps.map((step, idx) => {
                const done = idx <= activeOrder.statusStep;
                const current = idx === activeOrder.statusStep;
                return (
                  <div
                    key={step.title}
                    className={`rounded-2xl border p-4 ${
                      done
                        ? "border-amber-500/40 bg-amber-500/10"
                        : "border-white/10 bg-[#090605]/60 opacity-55"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {current ? (
                        <Flame className="h-4 w-4 text-amber-400 animate-pulse" />
                      ) : (
                        <CheckCircle2
                          className={`h-4 w-4 ${
                            done ? "text-amber-400" : "text-slate-600"
                          }`}
                        />
                      )}
                      <span className="text-xs font-bold text-white">
                        {step.title}
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-amber-100/70">
                      {step.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
