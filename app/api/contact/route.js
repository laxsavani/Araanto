import { NextResponse } from "next/server";
import crypto from "crypto";
import { addLead } from "../../../lib/store";

const clip = (v, n) => String(v || "").trim().slice(0, n);

export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  if (b.website) return NextResponse.json({ ok: true }); // honeypot: bots fill this
  const lead = {
    id: crypto.randomBytes(6).toString("hex"),
    at: new Date().toISOString(),
    name: clip(b.name, 120),
    email: clip(b.email, 160),
    phone: clip(b.phone, 40),
    message: clip(b.message, 2000),
  };
  if (!lead.name || (!lead.email && !lead.phone)) {
    return NextResponse.json({ error: "Please add your name and an email or phone number." }, { status: 400 });
  }
  await addLead(lead);
  return NextResponse.json({ ok: true });
}
