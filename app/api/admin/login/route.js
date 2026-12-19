import { NextResponse } from "next/server";
import { checkPassword, makeSessionCookie, passwordConfigured } from "../../../../lib/auth";

export async function POST(req) {
  if (!passwordConfigured()) {
    return NextResponse.json({ error: "Set ADMIN_PASSWORD in the server environment to enable the admin." }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  if (!checkPassword(body.password)) {
    await new Promise((r) => setTimeout(r, 700)); // slow down guessing
    return NextResponse.json({ error: "Wrong password." }, { status: 401 });
  }
  const c = makeSessionCookie();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(c.name, c.value, c.options);
  return res;
}
