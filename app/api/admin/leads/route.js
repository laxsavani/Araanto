import { NextResponse } from "next/server";
import { isAdmin } from "../../../../lib/auth";
import { getLeads, removeLead } from "../../../../lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isAdmin()) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  return NextResponse.json(await getLeads());
}

export async function DELETE(req) {
  if (!isAdmin()) return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  if (id) await removeLead(id);
  return NextResponse.json({ ok: true });
}
