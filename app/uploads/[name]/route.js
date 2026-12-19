import fs from "fs/promises";
import path from "path";
import { DATA_DIR } from "../../../lib/store";

export const dynamic = "force-dynamic";

const MIME = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif", pdf: "application/pdf" };

export async function GET(_req, { params }) {
  const name = params.name;
  const m = /^[a-f0-9]{16}\.(png|jpg|webp|gif|pdf)$/.exec(name);
  if (!m) return new Response("Not found", { status: 404 });
  try {
    const buf = await fs.readFile(path.join(DATA_DIR, "uploads", name));
    return new Response(buf, {
      headers: { "content-type": MIME[m[1]], "cache-control": "public, max-age=31536000, immutable", "x-content-type-options": "nosniff" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
