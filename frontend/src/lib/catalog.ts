import type { Category, Product } from "./types";

export const fallbackCategories: Category[] = [
  {
    _id: "fashion",
    name: "Fashion",
    slug: "fashion",
    description: "Elevated wardrobe essentials and statement pieces.",
  },
  {
    _id: "electronics",
    name: "Electronics",
    slug: "electronics",
    description: "Smart devices, audio, accessories, and home tech.",
  },
  {
    _id: "beauty",
    name: "Beauty",
    slug: "beauty",
    description: "Skincare, fragrance, tools, and self-care favorites.",
  },
  {
    _id: "home",
    name: "Home",
    slug: "home",
    description: "Designed pieces for calmer, more useful spaces.",
  },
  {
    _id: "accessories",
    name: "Accessories",
    slug: "accessories",
    description: "Finishing touches with everyday polish.",
  },
];

export const fallbackProducts: Product[] = [
  {
    _id: "atlas-weekend-jacket",
    name: "Atlas Weekend Jacket",
    slug: "atlas-weekend-jacket",
    category: fallbackCategories[0],
    brand: "Aurelia",
    description:
      "A structured cotton twill jacket with refined hardware, roomy pockets, and all-day layering comfort.",
    price: 18500,
    stock: 18,
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "sonic-air-headphones",
    name: "Sonic Air Headphones",
    slug: "sonic-air-headphones",
    category: fallbackCategories[1],
    brand: "Northline",
    description:
      "Wireless over-ear headphones with adaptive noise control, 40-hour battery life, and studio-balanced sound.",
    price: 32900,
    stock: 11,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "lumiere-skin-set",
    name: "Lumiere Skin Set",
    slug: "lumiere-skin-set",
    category: fallbackCategories[2],
    brand: "Maison Glow",
    description:
      "A three-step hydration ritual with vitamin serum, cloud cream, and mineral SPF for a fresh daily glow.",
    price: 12400,
    stock: 25,
    image:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "ceramic-table-lamp",
    name: "Ceramic Table Lamp",
    slug: "ceramic-table-lamp",
    category: fallbackCategories[3],
    brand: "Haven Studio",
    description:
      "Hand-finished ceramic lighting with a linen shade and warm dimmable glow for desks and bedside tables.",
    price: 15800,
    stock: 9,
    image:
      "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "nova-carry-tote",
    name: "Nova Carry Tote",
    slug: "nova-carry-tote",
    category: fallbackCategories[4],
    brand: "Kairo",
    description:
      "A premium vegan leather tote with laptop sleeve, bottle pocket, and polished magnetic closure.",
    price: 14200,
    stock: 21,
    image:
      "https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=1200&q=80",
  },
  {
    _id: "pulse-smart-watch",
    name: "Pulse Smart Watch",
    slug: "pulse-smart-watch",
    category: fallbackCategories[1],
    brand: "Northline",
    description:
      "A refined fitness and productivity watch with sapphire glass, sleep insights, GPS, and two-day battery.",
    price: 28900,
    stock: 16,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80",
  },
];

export const currency = new Intl.NumberFormat("en-PK", {
  style: "currency",
  currency: "PKR",
  maximumFractionDigits: 0,
});

export function getCategoryName(product: Product) {
  if (!product.category) return "General";
  return typeof product.category === "string" ? "General" : product.category.name;
}

export function getCategorySlug(product: Product) {
  if (!product.category) return "general";
  return typeof product.category === "string" ? product.category : product.category.slug;
}

export function normalizeSlug(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "-");
}
