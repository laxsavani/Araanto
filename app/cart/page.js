"use client";

import { useEffect, useState } from "react";
import { clearCart, getCart, updateQty } from "../../lib/cart";

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [user, setUser] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setItems(getCart());
    try {
      const u = JSON.parse(localStorage.getItem("araanto_user") || "null");
      const tok = localStorage.getItem("araanto_jwt");
      if (u && tok) {
        setUser(u);
        setName((prev) => prev || u.name || "");
        setEmail((prev) => prev || u.email || "");
      }
    } catch {}
  }, []);

  const total = items.reduce((s, i) => s + i.price * i.quantity, 0);

  function changeQty(id, q) {
    setItems(updateQty(id, q));
  }

  async function checkout(e) {
    e.preventDefault();
    if (items.length === 0 || !user) return;
    setBusy(true);
    setStatus("");
    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const token = localStorage.getItem("araanto_jwt");
      const res = await fetch(`${apiBase}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        credentials: "include",
        body: JSON.stringify({
          customer: { name, phone, email, address, city, pincode },
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.order) {
        clearCart();
        setItems([]);
        setStatus(`Order placed! Order #${data.order.orderNumber}. Our team will contact you shortly.`);
      } else {
        setStatus(data.error || "Could not place order. Please sign in and try again.");
      }
    } catch {
      setStatus("Unable to reach server. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ecom-shell">
      <header className="ecom-top">
        <div className="wrap ecom-bar">
          <a href="/" className="ecom-brand">
            <img src="/araanto-logo.png" alt="Araanto" height="38" />
          </a>
          <div className="ecom-nav">
            <a href="/shop">Continue Shopping</a>
          </div>
        </div>
      </header>

      <main className="wrap ecom-main">
        <h1>Your Cart &amp; Checkout</h1>
        {status && <div className="ecom-toast" role="status">{status}</div>}

        {items.length === 0 ? (
          <div className="ecom-empty">
            <p>Your cart is empty.</p>
            <a href="/shop" className="pill">Browse Products</a>
          </div>
        ) : (
          <div className="cart-grid">
            <div className="cart-list">
              {items.map((it) => (
                <div className="cart-item" key={it.id}>
                  <img src={it.image} alt={it.title} />
                  <div className="cart-info">
                    <small>{it.category}</small>
                    <h3>{it.title}</h3>
                    <b>₹{(it.price * it.quantity).toLocaleString("en-IN")}</b>
                  </div>
                  <div className="cart-qty">
                    <button type="button" onClick={() => changeQty(it.id, it.quantity - 1)}>−</button>
                    <span>{it.quantity}</span>
                    <button type="button" onClick={() => changeQty(it.id, it.quantity + 1)}>+</button>
                  </div>
                </div>
              ))}
            </div>

            {!user ? (
              <div className="cart-form">
                <h3>Sign in to Checkout</h3>
                <p style={{ margin: 0, color: "var(--mute)", fontSize: ".94rem" }}>
                  Please sign in or create an account to place your order and track delivery.
                </p>
                <div className="cart-total">
                  <span>Total ({items.reduce((s, i) => s + i.quantity, 0)} items)</span>
                  <b>₹{total.toLocaleString("en-IN")}</b>
                </div>
                <a href="/login?next=/cart" className="pill auth-btn">Sign In to Checkout</a>
                <a href="/register?next=/cart" className="pill ghost auth-btn">Create Account</a>
              </div>
            ) : (
              <form className="cart-form" onSubmit={checkout}>
                <h3>Delivery Details</h3>
                <input required placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} />
                <input required type="tel" placeholder="Phone (+91)" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
                <textarea required rows={2} placeholder="Full Delivery Address" value={address} onChange={(e) => setAddress(e.target.value)} />
                <div className="cf-row">
                  <input placeholder="City" value={city} onChange={(e) => setCity(e.target.value)} />
                  <input placeholder="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                </div>
                <div className="cart-total">
                  <span>Total</span>
                  <b>₹{total.toLocaleString("en-IN")}</b>
                </div>
                <button type="submit" className="pill auth-btn" disabled={busy}>
                  {busy ? "Placing Order..." : "Place Order"}
                </button>
              </form>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
