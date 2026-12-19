require("dotenv").config();
const connectDB = require("../config/db");
const seedAdminAndCms = require("./seedAdmin");

(async () => {
  try {
    await connectDB();
    await seedAdminAndCms();
    console.log("Seeding complete.");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err);
    process.exit(1);
  }
})();
