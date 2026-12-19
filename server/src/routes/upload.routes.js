const fs = require("fs");
const path = require("path");
const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { upload, UPLOADS_DIR } = require("../middleware/upload");

const router = express.Router();

// Admin-only local image upload -> stored in server/uploads/
router.post("/", requireAuth, requireAdmin, upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file provided" });
  }
  const url = `/uploads/${req.file.filename}`;
  res.status(201).json({
    ok: true,
    filename: req.file.filename,
    url,
    size: req.file.size,
    mimetype: req.file.mimetype,
  });
});

// Admin-only delete uploaded image
router.delete("/:filename", requireAuth, requireAdmin, (req, res) => {
  const safeName = path.basename(req.params.filename || "");
  const target = path.join(UPLOADS_DIR, safeName);
  if (!fs.existsSync(target)) {
    return res.status(404).json({ error: "File not found" });
  }
  fs.unlinkSync(target);
  res.json({ ok: true });
});

module.exports = router;
