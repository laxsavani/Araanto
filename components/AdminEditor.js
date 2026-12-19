"use client";

import { useEffect, useState } from "react";
import { SCHEMA } from "../lib/schema";
import SectionPreview from "./SectionPreview";
import { AdminProducts, AdminOrders, AdminUsers } from "./AdminCommerce";

const clone = (v) => JSON.parse(JSON.stringify(v));
const blankFor = (fields) => Object.fromEntries(fields.map((f) => [f.key, f.type === "list" || f.type === "strings" ? [] : ""]));

function Upload({ value, onChange, accept, preview }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function pick(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    setErr("");
    const fd = new FormData();
    fd.append("file", file);
    const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setErr(j.error || "Upload failed");
    onChange(j.url);
  }
  return (
    <div className="up">
      <input type="text" value={value || ""} onChange={(e) => onChange(e.target.value)} placeholder="https://... or upload" />
      <label className="btn small">
        {busy ? "Uploading..." : "Upload"}
        <input type="file" hidden accept={accept} onChange={pick} />
      </label>
      {preview && value ? <img className="thumb" src={value} alt="" /> : null}
      {err ? <span className="err">{err}</span> : null}
    </div>
  );
}

function Field({ field, value, onChange }) {
  switch (field.type) {
    case "text":
      return <input type="text" value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "textarea":
      return <textarea rows={3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "select":
      return (
        <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
          {field.options.map((o) => <option key={o}>{o}</option>)}
        </select>
      );
    case "image":
      return <Upload value={value} onChange={onChange} accept="image/png,image/jpeg,image/webp,image/gif" preview />;
    case "file":
      return <Upload value={value} onChange={onChange} accept="application/pdf,image/*" />;
    case "strings":
      return <Strings value={value || []} onChange={onChange} />;
    case "list":
      return <List field={field} value={value || []} onChange={onChange} />;
    default:
      return null;
  }
}

function move(arr, i, d) {
  const j = i + d;
  if (j < 0 || j >= arr.length) return arr;
  const c = arr.slice();
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

function Strings({ value, onChange }) {
  return (
    <div className="list">
      {value.map((s, i) => (
        <div className="row" key={i}>
          <input type="text" value={s} onChange={(e) => onChange(value.map((x, k) => (k === i ? e.target.value : x)))} />
          <button type="button" className="ic" onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
          <button type="button" className="ic" onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
          <button type="button" className="ic del" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove">×</button>
        </div>
      ))}
      <button type="button" className="btn small" onClick={() => onChange([...value, ""])}>+ Add</button>
    </div>
  );
}

function List({ field, value, onChange }) {
  const canAdd = !field.max || value.length < field.max;
  return (
    <div className="list">
      {value.map((item, i) => (
        <details className="item" key={i} open={value.length <= 3}>
          <summary>
            <span>{(item && item[field.itemLabel]) || `Item ${i + 1}`}</span>
            <span className="acts" onClick={(e) => e.preventDefault()}>
              <button type="button" className="ic" onClick={() => onChange(move(value, i, -1))} aria-label="Move up">↑</button>
              <button type="button" className="ic" onClick={() => onChange(move(value, i, 1))} aria-label="Move down">↓</button>
              <button type="button" className="ic del" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Remove">×</button>
            </span>
          </summary>
          <div className="fields">
            {field.fields.map((f) => (
              <label className="fld" key={f.key}>
                <span>{f.label}</span>
                <Field field={f} value={item[f.key]} onChange={(v) => onChange(value.map((x, k) => (k === i ? { ...x, [f.key]: v } : x)))} />
              </label>
            ))}
          </div>
        </details>
      ))}
      {canAdd ? <button type="button" className="btn small" onClick={() => onChange([...value, blankFor(field.fields)])}>+ Add item</button> : null}
    </div>
  );
}

function Leads() {
  const [rows, setRows] = useState(null);
  useEffect(() => {
    fetch("/api/admin/leads").then((r) => r.json()).then(setRows).catch(() => setRows([]));
  }, []);
  async function del(id) {
    await fetch("/api/admin/leads", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
    setRows((r) => r.filter((x) => x.id !== id));
  }
  if (!rows) return <p>Loading...</p>;
  if (!rows.length) return <p className="muted">No enquiries yet. Messages sent from the contact form on the site appear here.</p>;
  return (
    <div className="leads">
      {rows.map((l) => (
        <article key={l.id}>
          <header><b>{l.name}</b><time>{new Date(l.at).toLocaleString()}</time></header>
          <p className="muted">{[l.email, l.phone].filter(Boolean).join("  ·  ")}</p>
          <p>{l.message || "(no message)"}</p>
          <button className="btn small" onClick={() => del(l.id)}>Delete</button>
        </article>
      ))}
    </div>
  );
}

export default function AdminEditor({ initial, defaults }) {
  const [data, setData] = useState(initial);
  const [section, setSection] = useState("_cms");
  const [tab, setTab] = useState(SCHEMA[0].key);
  const [state, setState] = useState("saved"); // saved | dirty | saving | error
  const [msg, setMsg] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const group = SCHEMA.find((g) => g.key === tab);

  function setPath(groupKey, fieldKey, v) {
    setData((d) => {
      const n = { ...d };
      if (fieldKey === "") n[groupKey] = v; // top-level list (menu)
      else n[groupKey] = { ...(d[groupKey] || {}), [fieldKey]: v };
      return n;
    });
    setState("dirty");
  }

  async function save() {
    setState("saving");
    const r = await fetch("/api/admin/content", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
    if (r.ok) {
      setState("saved");
      setMsg("Saved. The website is updated.");
    } else {
      setState("error");
      setMsg((await r.json().catch(() => ({}))).error || "Could not save");
    }
  }

  async function logout() {
    const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
    await fetch(`${apiBase}/api/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});
    localStorage.removeItem("araanto_jwt");
    localStorage.removeItem("araanto_user");
    location.reload();
  }

  function resetGroup() {
    setConfirmReset(true);
  }

  function applyReset() {
    setData((d) => ({ ...d, [tab]: clone(defaults[tab]) }));
    setState("dirty");
    setConfirmReset(false);
    setMsg("Section reset to default content.");
  }

  return (
    <div className="adm-shell">
      <aside>
        <div className="brandline">
          <img src="/araanto-logo.png" alt="Araanto" className="adm-side-logo" />
          <span>Admin</span>
        </div>
        <nav>
          <button className={section === "_cms" ? "on" : ""} onClick={() => setSection("_cms")}>Website CMS</button>
          <button className={section === "_products" ? "on" : ""} onClick={() => setSection("_products")}>Products (Store)</button>
          <button className={section === "_orders" ? "on" : ""} onClick={() => setSection("_orders")}>Orders &amp; Payments</button>
          <button className={section === "_users" ? "on" : ""} onClick={() => setSection("_users")}>All Users</button>
          <button className={section === "_leads" ? "on" : ""} onClick={() => setSection("_leads")}>Enquiries</button>
        </nav>
        <div className="side-foot">
          <a href="/" target="_blank" rel="noreferrer">View website ↗</a>
          <button onClick={logout}>Sign out</button>
        </div>
      </aside>
      <main>
        {section === "_products" ? (
          <><h1>Products</h1><AdminProducts /></>
        ) : section === "_orders" ? (
          <><h1>Orders &amp; Payments</h1><AdminOrders /></>
        ) : section === "_users" ? (
          <><h1>All Users</h1><AdminUsers /></>
        ) : section === "_leads" ? (
          <>
            <h1>Enquiries</h1>
            <Leads />
          </>
        ) : (
          <>
            <div className="cms-sec-bar">
              {SCHEMA.map((g) => (
                <button key={g.key} type="button" className={`cms-pill${tab === g.key ? " on" : ""}`} onClick={() => setTab(g.key)}>
                  {g.label}
                </button>
              ))}
            </div>
            <div className="head">
              <div>
                <h1>{group.label}</h1>
                {group.hint ? <p className="muted">{group.hint}</p> : null}
              </div>
              <button className="btn small ghost" onClick={resetGroup}>Reset section</button>
            </div>
            <div className="adm-split">
              <div className="adm-fields">
                {group.fields.map((f) => (
                  <label className="fld" key={f.key || "root"}>
                    <span>{f.label}</span>
                    <Field field={f} value={f.key === "" ? data[group.key] : data[group.key]?.[f.key]} onChange={(v) => setPath(group.key, f.key, v)} />
                  </label>
                ))}
              </div>
              <SectionPreview tab={tab} data={data} />
            </div>
          </>
        )}
        <div className={"savebar " + state}>
          <span>{state === "dirty" ? "You have unsaved changes" : state === "saving" ? "Saving..." : msg || "All changes saved"}</span>
          <button className="btn" disabled={state !== "dirty" && state !== "error"} onClick={save}>Save changes</button>
        </div>

        {confirmReset && (
          <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-label="Confirm reset">
            <div className="adm-modal">
              <h3>Reset this section?</h3>
              <p>Unsaved edits in <b>{group.label}</b> will be restored to the original default content.</p>
              <div className="adm-modal-actions">
                <button type="button" className="btn small ghost" onClick={() => setConfirmReset(false)}>Cancel</button>
                <button type="button" className="btn small" onClick={applyReset}>Yes, Reset</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
