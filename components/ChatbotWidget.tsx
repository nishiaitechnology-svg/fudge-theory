"use client";

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, X, Send, Flame } from "lucide-react";
import { fudgeData, OrderRecord } from "@/data/fudgeData";

interface ChatbotWidgetProps {
  orders: OrderRecord[];
}

interface Message {
  id: string;
  sender: "bot" | "user";
  text: string;
}

export default function ChatbotWidget({ orders }: ChatbotWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Welcome to Fudge Theory! Ask me about our brownie flavors, allergens, Build-Your-Own-Box, or enter an Order ID (like FT-2026-1042) to track your box.",
    },
  ]);

  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const replyFor = (raw: string): string => {
    const q = raw.toLowerCase().trim();

    // Order ID lookup
    const idMatch = raw.toUpperCase().match(/FT-\d{4}-\d{4}/);
    if (idMatch) {
      const found = orders.find((o) => o.orderId.toUpperCase() === idMatch[0]);
      if (found) {
        const step = fudgeData.trackingSteps[found.statusStep];
        return `Order ${found.orderId} (₹${found.total}) is currently at: ${step.title} — ${step.detail}`;
      }
      return `I couldn't find order ${idMatch[0]}. Please double-check your Order ID or place a new order!`;
    }

    if (
      q.includes("menu") ||
      q.includes("flavor") ||
      q.includes("brownie") ||
      q.includes("price")
    ) {
      const list = fudgeData.products
        .map((p) => `• ${p.name} (${p.cocoaPct}) — ₹${p.price}`)
        .join("\n");
      return `Here is our small-batch brownie menu:\n${list}`;
    }

    if (q.includes("allergen") || q.includes("nut") || q.includes("dairy") || q.includes("soy") || q.includes("ingredient")) {
      return "All Fudge Theory brownies contain Dairy and Wheat. Classic Molten Fudge, Belgian Triple Dark, and Speculoos Velvet also contain Soy. Roasted Walnut Espresso and Hazelnut Praline Crunch contain Tree Nuts. We bake with 65%–80% Belgian couverture chocolate and cultured brown butter.";
    }

    if (q.includes("box") || q.includes("custom") || q.includes("pack")) {
      return "In our 'Build Your Own Box' section, you can drop up to 6 brownies of any flavor into a signature matte-black gift box and seal it for checkout!";
    }

    if (q.includes("track") || q.includes("order") || q.includes("delivery")) {
      const latest = orders[orders.length - 1];
      return latest
        ? `Your latest order is ${latest.orderId} (${fudgeData.trackingSteps[latest.statusStep].title}). Paste any FT-XXXX-XXXX Order ID here to check its status!`
        : "Paste your Order ID (e.g. FT-2026-1042) and I'll check its live baking & delivery status.";
    }

    if (q.includes("contact") || q.includes("phone") || q.includes("email") || q.includes("hours")) {
      return `Reach Fudge Theory at ${fudgeData.brand.phone} or ${fudgeData.brand.email}. Hours: ${fudgeData.brand.hours}.`;
    }

    if (/^(hi|hello|hey)\b/.test(q)) {
      return "Hey there! Craving something molten? Ask about our brownies, allergens, Build-a-Box, or order tracking.";
    }

    return "I can only help with Fudge Theory brownies, Build-Your-Own-Box, ingredients/allergens, and order tracking. What would you like to know?";
  };

  const handleSend = (text?: string) => {
    const val = (text ?? input).trim();
    if (!val) return;
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, sender: "user", text: val },
    ]);
    if (!text) setInput("");

    const botText = replyFor(val);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { id: `${Date.now()}-b`, sender: "bot", text: botText },
      ]);
    }, 150);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div
          role="dialog"
          aria-label="Fudge Theory Assistant"
          className="mb-3 flex h-[430px] w-[330px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-3xl border border-amber-500/25 bg-[#140D0A] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-[#090605] px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-[#090605]">
                <Flame className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-sm font-bold text-[#FBF6F0]">
                  Fudge Theory Concierge
                </div>
                <div className="text-[10px] text-amber-400">
                  Menu • Allergens • Order Tracking
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
              className="rounded-full p-1 text-amber-200/70 hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div
            ref={listRef}
            className="flex-1 space-y-2.5 overflow-y-auto p-4 text-xs"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${
                  m.sender === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.sender === "user"
                      ? "bg-amber-500 text-[#090605] font-semibold"
                      : "bg-[#211510] text-amber-50 border border-white/5"
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#090605]/70 px-3 py-2">
            {["Show menu", "Allergens?", "Track FT-2026-1042"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSend(chip)}
                className="shrink-0 rounded-full border border-amber-500/25 bg-[#140D0A] px-2.5 py-1 text-[11px] text-amber-200 hover:border-amber-400 cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#090605] p-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about brownies or Order ID..."
              className="flex-1 rounded-full border border-white/15 bg-[#140D0A] px-3.5 py-2 text-xs text-white placeholder-amber-200/40 focus:border-amber-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Send"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-[#090605] hover:bg-amber-400 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        aria-label="Toggle Fudge Theory Concierge"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-amber-500 text-[#090605] shadow-xl shadow-amber-500/30 transition-transform hover:scale-105 hover:bg-amber-400 cursor-pointer"
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </div>
  );
}
