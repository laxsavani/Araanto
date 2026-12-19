"use client";

import { useState } from "react";

export default function ContactForm() {
  const [state, setState] = useState("idle"); // idle | sending | done | error
  const [err, setErr] = useState("");
  async function submit(e) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const body = Object.fromEntries(fd.entries());
    setState("sending");
    setErr("");
    const r = await fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (r.ok) {
      setState("done");
      e.currentTarget.reset();
    } else {
      setState("error");
      setErr((await r.json().catch(() => ({}))).error || "Something went wrong. Please try again.");
    }
  }
  return (
    <form className="cform" onSubmit={submit}>
      <label><span>Name</span><input id="cf-name" name="name" type="text" required autoComplete="name" /></label>
      <label><span>Email</span><input id="cf-email" name="email" type="email" autoComplete="email" /></label>
      <label><span>Phone</span><input id="cf-phone" name="phone" type="tel" autoComplete="tel" /></label>
      <label className="full"><span>How can we help?</span><textarea id="cf-msg" name="message" rows={4} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" className="hp" aria-hidden="true" />
      <button className="pill" disabled={state === "sending"}>{state === "sending" ? "Sending..." : "Send enquiry"}</button>
      <p className="fstatus" role="status">
        {state === "done" ? "Thank you. Our team will contact you soon." : null}
        {state === "error" ? err : null}
      </p>
    </form>
  );
}
