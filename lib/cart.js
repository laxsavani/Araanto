"use client";

const KEY = "araanto_cart_v1";

export function getCart() {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]");
  } catch {
    return [];
  }
}

export function saveCart(items) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("araanto-cart"));
}

export function addToCart(product, qty = 1) {
  const cart = getCart();
  const id = product._id || product.slug;
  const idx = cart.findIndex((c) => c.id === id);
  if (idx >= 0) {
    cart[idx].quantity += qty;
  } else {
    cart.push({
      id,
      productId: product._id || id,
      slug: product.slug,
      title: product.title,
      price: Number(product.price) || 0,
      image: product.images?.[0] || "/solutions/sol-1.jpg",
      category: product.category,
      quantity: qty,
    });
  }
  saveCart(cart);
  return cart;
}

export function updateQty(id, qty) {
  const cart = getCart()
    .map((c) => (c.id === id ? { ...c, quantity: Math.max(0, qty) } : c))
    .filter((c) => c.quantity > 0);
  saveCart(cart);
  return cart;
}

export function clearCart() {
  saveCart([]);
}
