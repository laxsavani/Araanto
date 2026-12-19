import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { isAdmin } from "../../../../lib/auth";
import { getContent, saveContent, getDefaults } from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdmin()) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json(await getContent());
}

export async function PUT(req) {
  if (!isAdmin()) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Invalid content" }, { status: 400 });
  }
  // Only keep known top-level sections so a bad request cannot add junk.
  const allowed = Object.keys(getDefaults());
  const clean = {};
  for (const k of allowed) if (k in body) clean[k] = body[k];
  await saveContent(clean);
  revalidatePath("/");
  return NextResponse.json({ ok: true });
}
