const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const CmsContent = require("../models/CmsContent");

async function seedAdminAndCms() {
  const email = (process.env.ADMIN_EMAIL || "araanto@admin.com").toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || "Admin@2026";

  const existingAdmin = await User.findOne({ email });
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(password, 12);
    await User.create({
      name: "Araanto Admin",
      email,
      passwordHash,
      role: "admin",
      active: true,
    });
    console.log(`Seeded admin user: ${email}`);
  }

  const existingCms = await CmsContent.findOne({ key: "site" });
  if (!existingCms) {
    const defaultPath = path.join(__dirname, "..", "..", "..", "content", "default-content.json");
    let data = {};
    if (fs.existsSync(defaultPath)) {
      data = JSON.parse(fs.readFileSync(defaultPath, "utf8"));
    }
    await CmsContent.create({ key: "site", data });
    console.log("Seeded default CMS content");
  }
}

module.exports = seedAdminAndCms;
