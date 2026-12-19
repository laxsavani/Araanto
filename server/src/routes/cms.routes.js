const express = require("express");
const CmsContent = require("../models/CmsContent");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Public read for frontend
router.get("/", async (_req, res, next) => {
  try {
    const doc = await CmsContent.findOne({ key: "site" }).lean();
    res.json(doc ? doc.data : {});
  } catch (err) {
    next(err);
  }
});

// Admin-only full CMS update
router.put("/", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({ error: "Invalid CMS payload" });
    }
    const doc = await CmsContent.findOneAndUpdate(
      { key: "site" },
      { data: req.body, updatedBy: req.user._id },
      { new: true, upsert: true }
    );
    res.json({ ok: true, data: doc.data });
  } catch (err) {
    next(err);
  }
});

// Admin-only single section update
router.patch("/:section", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { section } = req.params;
    const doc = await CmsContent.findOne({ key: "site" });
    const data = doc ? { ...doc.data } : {};
    data[section] = req.body;
    const updated = await CmsContent.findOneAndUpdate(
      { key: "site" },
      { data, updatedBy: req.user._id },
      { new: true, upsert: true }
    );
    res.json({ ok: true, section, data: updated.data[section] });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
