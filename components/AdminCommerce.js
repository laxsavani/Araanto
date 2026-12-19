"use client";

import { useEffect, useState } from "react";

const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const authHeaders = () => {
  const token = typeof window !== "undefined" ? localStorage.getItem("araanto_jwt") : "";
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [editId, setEditId] = useState(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Interactive Panel");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [stock, setStock] = useState("10");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [q, setQ] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const r = await fetch(`${apiBase}/api/products`);
      const d = await r.json();
      if (d?.products) setProducts(d.products);
    } catch {}
  }

  useEffect(() => { load(); }, []);

  function resetForm() {
    setEditId(null);
    setTitle("");
    setCategory("Interactive Panel");
    setPrice("");
    setCompareAtPrice("");
    setStock("10");
    setImage("");
    setDescription("");
  }

  function startEdit(p) {
    setEditId(p._id);
    setTitle(p.title || "");
    setCategory(p.category || "Interactive Panel");
    setPrice(String(p.price ?? ""));
    setCompareAtPrice(p.compareAtPrice ? String(p.compareAtPrice) : "");
    setStock(String(p.stock ?? 0));
    setImage(p.images?.[0] || "");
    setDescription(p.description || "");
    setMsg("");
  }

  async function uploadImg(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch(`${apiBase}/api/upload`, {
      method: "POST",
      headers: authHeaders(),
      credentials: "include",
      body: fd,
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok && d.url) setImage(`${apiBase}${d.url}`);
    else setMsg(d.error || "Upload failed");
  }

  async function saveProduct(e) {
    e.preventDefault();
    setMsg("");
    const payload = {
      title,
      category,
      price: Number(price),
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      stock: Number(stock) || 0,
      images: image ? [image] : ["/solutions/sol-1.jpg"],
      description,
    };
    if (!editId) {
      payload.slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + "-" + Date.now().toString().slice(-4);
    }

    const r = await fetch(editId ? `${apiBase}/api/products/${editId}` : `${apiBase}/api/products`, {
      method: editId ? "PUT" : "POST",
      headers: { "content-type": "application/json", ...authHeaders() },
      credentials: "include",
      body: JSON.stringify(payload),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) {
      resetForm();
      setMsg(editId ? "Product updated!" : "Product added!");
      load();
    } else {
      setMsg(d.error || "Failed to save product");
    }
  }

  async function delProduct(id) {
    await fetch(`${apiBase}/api/products/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
      credentials: "include",
    });
    if (editId === id) resetForm();
    load();
  }

  const filtered = products.filter((p) => {
    const mc = catFilter === "All" || p.category === catFilter;
    const mq = !q.trim() || p.title.toLowerCase().includes(q.toLowerCase());
    return mc && mq;
  });

  return (
    <div className="adm-comm">
      <form className="adm-fields" onSubmit={saveProduct} style={{ marginBottom: 18 }}>
        <div className="adm-bar-head">
          <h2 style={{ margin: 0 }}>{editId ? "Update Product" : "Add New Product"}</h2>
          {editId && <button type="button" className="btn small ghost" onClick={resetForm}>Cancel Edit</button>}
        </div>
        <div className="adm-row2">
          <div className="fld"><span>Title</span><input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder='e.g. Araanto TouchPanel Pro 86"' /></div>
          <div className="fld">
            <span>Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>Interactive Panel</option>
              <option>Smart Lock</option>
              <option>Interactive Kiosk</option>
              <option>Biometric System</option>
            </select>
          </div>
        </div>
        <div className="adm-row2">
          <div className="fld"><span>Price (₹)</span><input required type="number" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
          <div className="fld"><span>Compare At Price (₹)</span><input type="number" value={compareAtPrice} onChange={(e) => setCompareAtPrice(e.target.value)} /></div>
        </div>
        <div className="adm-row2">
          <div className="fld"><span>Stock</span><input type="number" value={stock} onChange={(e) => setStock(e.target.value)} /></div>
          <div className="fld">
            <span>Product Image</span>
            <div className="up">
              <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Upload or paste URL" />
              <label className="btn small">Upload<input type="file" hidden accept="image/*" onChange={uploadImg} /></label>
            </div>
          </div>
        </div>
        <div className="fld"><span>Description</span><textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} /></div>
        {msg && <p style={{ color: "#144272", fontWeight: 700, margin: "0 0 10px" }}>{msg}</p>}
        <button className="btn" type="submit">{editId ? "Update Product" : "Add Product"}</button>
      </form>

      <div className="adm-fields">
        <div className="adm-filter-bar">
          <h2 style={{ margin: 0 }}>All Products ({filtered.length})</h2>
          <div className="adm-filters">
            <input type="search" placeholder="Search products..." value={q} onChange={(e) => setQ(e.target.value)} />
            <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="All">All Categories</option>
              <option value="Interactive Panel">Interactive Panel</option>
              <option value="Smart Lock">Smart Lock</option>
              <option value="Interactive Kiosk">Interactive Kiosk</option>
              <option value="Biometric System">Biometric System</option>
            </select>
          </div>
        </div>
        {filtered.length === 0 ? <p className="muted">No matching products found.</p> : (
          <div className="adm-strip-list">
            {filtered.map((p) => (
              <div className="adm-strip" key={p._id}>
                <img src={p.images?.[0] || "/solutions/sol-1.jpg"} alt="" width={40} height={32} />
                <div className="adm-strip-main">
                  <b>{p.title}</b>
                  <span>{p.category} · ₹{Number(p.price).toLocaleString("en-IN")} · Stock: {p.stock}</span>
                </div>
                <div className="adm-strip-act">
                  <button type="button" className="btn small ghost" onClick={() => startEdit(p)}>Edit</button>
                  <button type="button" className="btn small danger" onClick={() => delProduct(p._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function AdminOrders() {
  const [orders, setOrders] = useState([]);

  async function load() {
    try {
      const r = await fetch(`${apiBase}/api/orders`, { headers: authHeaders(), credentials: "include" });
      const d = await r.json();
      if (d?.orders) setOrders(d.orders);
    } catch {}
  }

  useEffect(() => { load(); }, []);

  async function updateOrder(id, patch) {
    await fetch(`${apiBase}/api/orders/${id}/status`, {
      method: "PATCH",
      headers: { "content-type": "application/json", ...authHeaders() },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    load();
  }

  return (
    <div className="adm-fields">
      <h2 style={{ margin: "0 0 12px" }}>Orders &amp; Payments ({orders.length})</h2>
      {orders.length === 0 ? <p className="muted">No orders yet.</p> : (
        <div className="adm-strip-list">
          {orders.map((o) => (
            <div className="adm-strip" key={o._id}>
              <div className="adm-strip-main">
                <b>#{o.orderNumber} — {o.customer?.name} ({o.customer?.phone})</b>
                <span>₹{Number(o.totalAmount).toLocaleString("en-IN")} · {o.items?.length} items · {o.customer?.city || o.customer?.address}</span>
              </div>
              <div className="adm-strip-act">
                <select value={o.paymentStatus} onChange={(e) => updateOrder(o._id, { paymentStatus: e.target.value })}>
                  <option value="unpaid">unpaid</option>
                  <option value="paid">paid</option>
                  <option value="refunded">refunded</option>
                </select>
                <select value={o.status} onChange={(e) => updateOrder(o._id, { status: e.target.value })}>
                  <option value="pending">pending</option>
                  <option value="confirmed">confirmed</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [msg, setMsg] = useState("");

  async function load() {
    try {
      const r = await fetch(`${apiBase}/api/auth/users`, { headers: authHeaders(), credentials: "include" });
      const d = await r.json();
      if (d?.users) setUsers(d.users);
    } catch {}
  }

  useEffect(() => { load(); }, []);

  async function updateUser(id, patch) {
    setMsg("");
    const r = await fetch(`${apiBase}/api/auth/users/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json", ...authHeaders() },
      credentials: "include",
      body: JSON.stringify(patch),
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) {
      setMsg("User updated!");
      load();
    } else {
      setMsg(d.error || "Update failed");
    }
  }

  async function deleteUser(id) {
    setMsg("");
    const r = await fetch(`${apiBase}/api/auth/users/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
      credentials: "include",
    });
    const d = await r.json().catch(() => ({}));
    if (r.ok) {
      setMsg("User deleted!");
      load();
    } else {
      setMsg(d.error || "Delete failed");
    }
  }

  const filtered = users.filter((u) => {
    const mr = roleFilter === "All" || u.role === roleFilter;
    const mq =
      !q.trim() ||
      (u.name || "").toLowerCase().includes(q.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(q.toLowerCase());
    return mr && mq;
  });

  return (
    <div className="adm-fields">
      <div className="adm-filter-bar">
        <h2 style={{ margin: 0 }}>All Registered Users ({filtered.length})</h2>
        <div className="adm-filters">
          <input type="search" placeholder="Search name or email..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="All">All Roles</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
        </div>
      </div>
      {msg && <p style={{ color: "#144272", fontWeight: 700, margin: "0 0 10px" }}>{msg}</p>}
      {filtered.length === 0 ? <p className="muted">No matching users found.</p> : (
        <div className="adm-strip-list">
          {filtered.map((u) => (
            <div className="adm-strip" key={u._id}>
              <div className="adm-strip-main">
                <b>{u.name}</b>
                <span>{u.email}</span>
              </div>
              <div className="adm-strip-act">
                <select value={u.role} onChange={(e) => updateUser(u._id, { role: e.target.value })}>
                  <option value="customer">customer</option>
                  <option value="admin">admin</option>
                </select>
                <button type="button" className="btn small danger" onClick={() => deleteUser(u._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
