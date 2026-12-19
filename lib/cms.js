import fs from "fs";
import path from "path";

const CMS_FILE = path.join(process.cwd(), "data", "cms.json");

export function getCmsData() {
  const raw = fs.readFileSync(CMS_FILE, "utf-8");
  return JSON.parse(raw);
}

export function saveCmsData(data) {
  fs.writeFileSync(CMS_FILE, JSON.stringify(data, null, 2), "utf-8");
  return data;
}
