const mongoose = require("mongoose");

const cmsContentSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: "site" },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("CmsContent", cmsContentSchema);
