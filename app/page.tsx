"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Navbar from "@/components/Navbar";
import HeroMeltingScene from "@/components/three/HeroMeltingScene";
import ScrollSequenceScene from "@/components/three/ScrollSequenceScene";
import ProductSection from "@/components/ProductSection";
import BuildYourBox from "@/components/BuildYourBox";
import OrderTracking from "@/components/OrderTracking";
import CartDrawer, { CartItem } from "@/components/CartDrawer";
import OrderSuccessModal from "@/components/OrderSuccessModal";
import ChatbotWidget from "@/components/ChatbotWidget";
import { BrownieProduct, fudgeData, OrderRecord } from "@/data/fudgeData";

gsap.registerPlugin(ScrollTrigger);

export default function HomePage() {
  const lenisRef = useRef<Lenis | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([
    {
      orderId: "FT-2026-1042",
      items: [{ name: "Classic Molten Fudge", quantity: 2, price: 290 }],
      total: 580,
      createdAt: "2026-12-19",
      statusStep: 2,
    },
  ]);
  const [successOrder, setSuccessOrder] = useState<OrderRecord | null>(null);
  const [trackedOrderId, setTrackedOrderId] = useState("FT-2026-1042");

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.35,
    });

    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const ticker = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(ticker);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(ticker);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const navigateTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.05 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  const animateFlyToCart = useCallback((sourceRect: DOMRect) => {
    const cartBtn = document.getElementById("cart-button");
    if (!cartBtn) return;
    const targetRect = cartBtn.getBoundingClientRect();

    const flyer = document.createElement("div");
    flyer.style.position = "fixed";
    flyer.style.left = `${sourceRect.left + sourceRect.width / 2 - 14}px`;
    flyer.style.top = `${sourceRect.top + sourceRect.height / 2 - 14}px`;
    flyer.style.width = "28px";
    flyer.style.height = "28px";
    flyer.style.borderRadius = "7px";
    flyer.style.background =
      "linear-gradient(135deg, #4A2617 0%, #24120B 70%, #D97706 100%)";
    flyer.style.border = "1.5px solid #F59E0B";
    flyer.style.boxShadow = "0 10px 24px rgba(0,0,0,0.65)";
    flyer.style.zIndex = "9999";
    flyer.style.pointerEvents = "none";
    document.body.appendChild(flyer);

    const dx =
      targetRect.left +
      targetRect.width / 2 -
      (sourceRect.left + sourceRect.width / 2);
    const dy =
      targetRect.top +
      targetRect.height / 2 -
      (sourceRect.top + sourceRect.height / 2);

    const tl = gsap.timeline({
      onComplete: () => {
        flyer.remove();
        gsap.fromTo(
          cartBtn,
          { scale: 1 },
          { scale: 1.15, duration: 0.14, yoyo: true, repeat: 1 }
        );
      },
    });

    // Squash & stretch launch + parabolic arc into cart
    tl.to(flyer, { scaleX: 1.28, scaleY: 0.72, duration: 0.1 })
      .to(flyer, {
        x: dx * 0.5,
        y: dy * 0.5 - 95,
        scaleX: 0.85,
        scaleY: 1.18,
        rotation: 160,
        duration: 0.28,
        ease: "power2.out",
      })
      .to(flyer, {
        x: dx,
        y: dy,
        scale: 0.35,
        rotation: 320,
        opacity: 0.7,
        duration: 0.26,
        ease: "power2.in",
      });
  }, []);

  const handleAddToCart = useCallback(
    (product: BrownieProduct, sourceRect: DOMRect) => {
      animateFlyToCart(sourceRect);
      setCartItems((prev) => {
        const existing = prev.find((i) => i.id === product.id);
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          { id: product.id, name: product.name, price: product.price, quantity: 1 },
        ];
      });
    },
    [animateFlyToCart]
  );

  const handleUpdateQty = (id: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const handleRemove = (id: string) => {
    setCartItems((prev) => prev.filter((i) => i.id !== id));
  };

  const createOrder = (items: CartItem[]) => {
    const total = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const num = Math.floor(1000 + Math.random() * 9000);
    const newOrder: OrderRecord = {
      orderId: `FT-2026-${num}`,
      items: items.map((i) => ({
        name: i.name,
        quantity: i.quantity,
        price: i.price,
      })),
      total,
      createdAt: new Date().toISOString().slice(0, 10),
      statusStep: 0,
    };
    setOrders((prev) => [...prev, newOrder]);
    setTrackedOrderId(newOrder.orderId);
    setSuccessOrder(newOrder);
  };

  const handlePlaceCartOrder = () => {
    if (cartItems.length === 0) return;
    createOrder(cartItems);
    setCartItems([]);
    setCartOpen(false);
  };

  const handleCheckoutBox = (boxProducts: BrownieProduct[]) => {
    const boxTotal = boxProducts.reduce((s, p) => s + p.price, 0);
    const boxItem: CartItem = {
      id: `custom-box-${Date.now()}`,
      name: `Custom ${boxProducts.length}-Pack Gift Box`,
      price: boxTotal,
      quantity: 1,
    };
    createOrder([boxItem]);
  };

  const cartCount = cartItems.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="min-h-screen bg-[#090605] text-[#FBF6F0]">
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setCartOpen(true)}
        onNavigate={navigateTo}
      />

      <main>
        <HeroMeltingScene
          onOrderNow={() => navigateTo("menu")}
          onExploreMenu={() => navigateTo("build-box")}
        />
        <ScrollSequenceScene onOrderNow={() => navigateTo("menu")} />
        <ProductSection onAddToCart={handleAddToCart} />
        <BuildYourBox onCheckoutBox={handleCheckoutBox} />
        <OrderTracking orders={orders} selectedOrderId={trackedOrderId} />
      </main>

      <footer className="border-t border-white/10 bg-[#050302] py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
          <div>
            <span className="font-display text-lg font-bold text-[#FBF6F0]">
              {fudgeData.brand.name}
            </span>
            <p className="mt-1 text-xs text-amber-200/60">
              {fudgeData.brand.tagline} • {fudgeData.brand.phone}
            </p>
          </div>
          <p className="text-xs text-amber-200/50">
            © 2026 {fudgeData.brand.name}. All rights
            reserved.
          </p>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemove}
        onPlaceOrder={handlePlaceCartOrder}
      />

      <OrderSuccessModal
        order={successOrder}
        onClose={() => setSuccessOrder(null)}
        onTrackOrder={(orderId) => {
          setTrackedOrderId(orderId);
          navigateTo("tracking");
        }}
      />

      <ChatbotWidget orders={orders} />
    </div>
  );
}
