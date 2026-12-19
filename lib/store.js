import fs from "fs/promises";
import path from "path";
import defaults from "../content/default-content.json";

export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), "data");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const LEADS_FILE = path.join(DATA_DIR, "leads.json");

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, "utf8"));
  } catch {
    return fallback;
  }
}

async function writeJson(file, data) {
  await fs.mkdir(path.dirname(file), { recursive: true });
  const tmp = file + ".tmp";
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, file); // atomic swap so a crash never leaves half a file
}

export async function getContent() {
  const saved = await readJson(CONTENT_FILE, {});
  return { ...defaults, ...saved };
}

export async function saveContent(content) {
  try {
    await fs.copyFile(CONTENT_FILE, CONTENT_FILE + ".bak");
  } catch {}
  await writeJson(CONTENT_FILE, content);
}

export function getDefaults() {
  return defaults;
}

export async function getLeads() {
  return readJson(LEADS_FILE, []);
}

export async function addLead(lead) {
  const all = await getLeads();
  all.unshift(lead);
  await writeJson(LEADS_FILE, all.slice(0, 2000));
}

export async function removeLead(id) {
  const all = await getLeads();
  await writeJson(LEADS_FILE, all.filter((l) => l.id !== id));
}
