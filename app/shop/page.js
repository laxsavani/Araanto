"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { addToCart, getCart } from "../../lib/cart";

const FALLBACK_PRODUCTS = [
  {
    _id: "ip-65",
    title: "Araanto TouchPanel Pro 65\" 4K",
    slug: "touchpanel-pro-65",
    category: "Interactive Panel",
    price: 89999,
    compareAtPrice: 109999,
    stock: 18,
    images: ["/solutions/sol-1.jpg"],
    description: "65-inch 4K UHD anti-glare interactive flat panel with 20-point touch, dual-pen tray, and wireless screen sharing.",
  },
  {
    _id: "ip-75",
    title: "Araanto TouchPanel Pro 75\" 4K",
    slug: "touchpanel-pro-75",
    category: "Interactive Panel",
    price: 124999,
    compareAtPrice: 149999,
    stock: 12,
    images: ["/solutions/sol-1.jpg"],
    description: "75-inch 4K UHD smart board built for large classrooms, auditoriums, and corporate boardrooms.",
  },
  {
    _id: "sl-bio",
    title: "Araanto Smart Lock Biometric Pro",
    slug: "smart-lock-biometric-pro",
    category: "Smart Lock",
    price: 14999,
    compareAtPrice: 18999,
    stock: 32,
    images: ["/solutions/sol-6.jpg"],
    description: "Fingerprint, RFID card, PIN, and mobile app access control with real-time entry logs.",
  },
  {
    _id: "sl-bell",
    title: "Araanto Smart Auto Bell & Video Lock",
    slug: "smart-auto-bell-lock",
    category: "Smart Lock",
    price: 11499,
    compareAtPrice: 14500,
    stock: 25,
    images: ["/solutions/sol-4.jpg"],
    description: "Two-way video intercom, instant visitor alerts, and remote door unlock for schools, offices, and homes.",
  },
];

function ShopInner() {
  const params = useSearchParams();
  const initialCat = params.get("category") || "All";
  const [category, setCategory] = useState(initialCat);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState(FALLBACK_PRODUCTS);
  const [cartCount, setCartCount] = useState(0);
  const [toast, setToast] = useState("");

  useEffect(() => {
    setCategory(params.get("category") || "All");
  }, [params]);

  useEffect(() => {
    const syncCart = () => {
      const total = getCart().reduce((s, i) => s + i.quantity, 0);
      setCartCount(total);
    };
    syncCart();
    window.addEventListener("araanto-cart", syncCart);
    return () => window.removeEventListener("araanto-cart", syncCart);
  }, []);

  useEffect(() => {
    let alive = true;
    async function loadProducts() {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        const r = await fetch(`${apiBase}/api/products`);
        if (!r.ok) return;
        const d = await r.json();
        if (alive && d?.products?.length > 0) setProducts(d.products);
      } catch {
        // Backend offline; keep fallback catalog
      }
    }
    loadProducts();
    return () => { alive = false; };
  }, []);

  const categories = ["All", "Interactive Panel", "Smart Lock"];
  const filtered = products.filter((p) => {
    const matchCat = category === "All" || p.category.toLowerCase() === category.toLowerCase();
    const matchQ =
      !query.trim() ||
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      (p.description || "").toLowerCase().includes(query.toLowerCase());
    return matchCat && matchQ;
  });

  function handleAdd(p) {
    addToCart(p, 1);
    setToast(`Added "${p.title}" to cart`);
    setTimeout(() => setToast(""), 2400);
  }

  return (
    <div className="ecom-shell">
      <header className="ecom-top">
        <div className="wrap ecom-bar">
          <a href="/" className="ecom-brand">
            <img src="/araanto-logo.png" alt="Araanto" height="38" />
          </a>
          <div className="ecom-nav">
            <a href="/">Home</a>
            <a href="/shop?category=Interactive+Panel" className={category === "Interactive Panel" ? "on" : ""}>Interactive Panel</a>
            <a href="/shop?category=Smart+Lock" className={category === "Smart Lock" ? "on" : ""}>Smart Lock</a>
          </div>
          <div className="ecom-actions">
            <a href="/login" className="pill ghost">Login</a>
            <a href="/cart" className="pill">Cart ({cartCount})</a>
          </div>
        </div>
      </header>

      <main className="wrap ecom-main">
        <div className="ecom-head">
          <div>
            <p className="eyebrow"><i></i>Araanto Store</p>
            <h1>{category === "All" ? "All Smart Products" : category}</h1>
          </div>
          <input
            type="search"
            className="ecom-search"
            placeholder="Search panels, smart locks..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="ecom-cats">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`ecom-cat${category === c ? " active" : ""}`}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {toast && <div className="ecom-toast" role="status">{toast}</div>}

        <div className="ecom-grid">
          {filtered.map((p) => (
            <article className="ecom-card" key={p._id || p.slug}>
              <div className="ecom-img">
                <img src={p.images?.[0] || "/solutions/sol-1.jpg"} alt={p.title} />
                <span className="ecom-badge">{p.category}</span>
              </div>
              <div className="ecom-body">
                <h3>{p.title}</h3>
                <p>{p.description}</p>
                <div className="ecom-price">
                  <b>₹{Number(p.price).toLocaleString("en-IN")}</b>
                  {p.compareAtPrice ? <s>₹{Number(p.compareAtPrice).toLocaleString("en-IN")}</s> : null}
                </div>
                <button type="button" className="pill ecom-add" onClick={() => handleAdd(p)}>
                  Add to Cart
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="wrap" style={{ padding: 40 }}>Loading store...</div>}>
      <ShopInner />
    </Suspense>
  );
}
