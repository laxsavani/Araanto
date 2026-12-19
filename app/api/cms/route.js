import { NextResponse } from "next/server";
import { getCmsData, saveCmsData } from "../../../lib/cms";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = getCmsData();
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: "Failed to load CMS data" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
    }
    const saved = saveCmsData(body);
    return NextResponse.json({ ok: true, data: saved });
  } catch (err) {
    return NextResponse.json({ error: "Failed to save CMS data" }, { status: 500 });
  }
}
