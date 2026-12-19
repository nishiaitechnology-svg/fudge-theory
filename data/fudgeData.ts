export interface BrownieProduct {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  weight: string;
  cocoaPct: string;
  description: string;
  allergens: string[];
  baseColor: string;
  crustColor: string;
  drizzleColor: string;
  topping: "none" | "salt" | "walnut" | "chips" | "hazelnut" | "caramel";
  badge?: string;
}

export interface OrderRecord {
  orderId: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  createdAt: string;
  statusStep: number; // 0: Baked, 1: Glazed, 2: Boxed, 3: Out for Delivery
}

export const fudgeData = {
  brand: {
    name: "Fudge Theory",
    tagline: "Single-Origin 72% Dark Chocolate. Baked Molten.",
    description:
      "Small-batch artisanal brownies engineered for a crackled, paper-thin glossy crust and a warm, spoonable molten core.",
    email: "hello@fudgetheory.com",
    phone: "+91 98204 55110",
    hours: "Daily: 10:00 AM – 11:00 PM",
  },
  hero: {
    eyebrow: "Small-Batch Studio Bakery",
    headline: "Molten. Crackled. Unapologetically Rich.",
    subheadline:
      "72% single-origin Belgian couverture, cultured brown butter, and flaky sea salt—poured warm and delivered in signature gift boxes.",
  },
  scrollStages: [
    {
      step: 1,
      label: "The Crackle Crust",
      caption:
        "Baked at 175°C for a paper-thin, mirror-gloss crust that locks in moisture.",
    },
    {
      step: 2,
      label: "The Precision Cut",
      caption:
        "A warm blade parts the crust to reveal a dense, slow-baked molten heart.",
    },
    {
      step: 3,
      label: "Molten Stretch",
      caption:
        "72% couverture ganache stretches in velvety ribbons as the halves separate.",
    },
    {
      step: 4,
      label: "Artisan Toppings",
      caption:
        "Toasted walnuts, dark chocolate callets, and Maldon sea-salt flakes rain down.",
    },
    {
      step: 5,
      label: "Boxed & Sealed",
      caption:
        "Nestled into our insulated matte-black gift box—ready to order warm.",
    },
  ],
  products: [
    {
      id: "classic-molten",
      name: "Classic Molten Fudge",
      subtitle: "72% Single-Origin Couverture",
      price: 290,
      weight: "130g",
      cocoaPct: "72%",
      description:
        "Our signature square: blistered glossy top, cultured butter aroma, and a spoonable fudge core.",
      allergens: ["Dairy", "Wheat", "Soy"],
      baseColor: "#2A150D",
      crustColor: "#3D2116",
      drizzleColor: "#1A0B06",
      topping: "none",
      badge: "Bestseller",
    },
    {
      id: "salted-caramel",
      name: "Salted Caramel Crackle",
      subtitle: "Burnt Sugar & Maldon Flakes",
      price: 330,
      weight: "140g",
      cocoaPct: "68%",
      description:
        "Swirled with amber sea-salt caramel ribbons and crowned with crisp flaky salt crystals.",
      allergens: ["Dairy", "Wheat"],
      baseColor: "#31180E",
      crustColor: "#4A2617",
      drizzleColor: "#C67D30",
      topping: "salt",
      badge: "Chef's Pick",
    },
    {
      id: "walnut-espresso",
      name: "Roasted Walnut Espresso",
      subtitle: "Kashmiri Walnut & Arabica",
      price: 340,
      weight: "145g",
      cocoaPct: "74%",
      description:
        "Infused with double-ristretto espresso and studded with oven-toasted walnut halves.",
      allergens: ["Dairy", "Wheat", "Tree Nuts"],
      baseColor: "#24120B",
      crustColor: "#381D12",
      drizzleColor: "#140804",
      topping: "walnut",
    },
    {
      id: "triple-dark",
      name: "Belgian Triple Dark",
      subtitle: "80% Noir + Cocoa Nibs",
      price: 350,
      weight: "135g",
      cocoaPct: "80%",
      description:
        "Deep, bittersweet intensity layered with dark chocolate chunks and roasted cacao nibs.",
      allergens: ["Dairy", "Wheat", "Soy"],
      baseColor: "#1B0D08",
      crustColor: "#2B150E",
      drizzleColor: "#0D0503",
      topping: "chips",
      badge: "Intense",
    },
    {
      id: "hazelnut-praline",
      name: "Hazelnut Praline Crunch",
      subtitle: "Piedmont Gianduja Swirl",
      price: 360,
      weight: "145g",
      cocoaPct: "66%",
      description:
        "Silky hazelnut gianduja folded into dark fudge batter with caramelized hazelnut crunch.",
      allergens: ["Dairy", "Wheat", "Tree Nuts"],
      baseColor: "#331A0F",
      crustColor: "#4B2818",
      drizzleColor: "#6B3A1E",
      topping: "hazelnut",
    },
    {
      id: "biscoff-velvet",
      name: "Speculoos Velvet",
      subtitle: "Spiced Caramelized Biscuit",
      price: 340,
      weight: "140g",
      cocoaPct: "65%",
      description:
        "Warm cinnamon-spiced cookie butter ribbons baked into a rich dark-chocolate base.",
      allergens: ["Dairy", "Wheat", "Soy"],
      baseColor: "#351C10",
      crustColor: "#4F2B1A",
      drizzleColor: "#B97336",
      topping: "caramel",
    },
  ] as BrownieProduct[],
  trackingSteps: [
    {
      title: "Oven Baked",
      detail: "Freshly pulled from the deck oven with a crackle crust.",
    },
    {
      title: "Glazed & Topped",
      detail: "Finished with warm ganache drizzle and sea-salt flakes.",
    },
    {
      title: "Boxed & Sealed",
      detail: "Packed in an insulated matte-black Fudge Theory box.",
    },
    {
      title: "Out for Delivery",
      detail: "On the way warm to your doorstep.",
    },
  ],
} as const;
