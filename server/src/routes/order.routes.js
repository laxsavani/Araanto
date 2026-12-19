const express = require("express");
const crypto = require("crypto");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// Create order (checkout — requires authenticated user)
router.post("/", requireAuth, async (req, res, next) => {
  try {
    const { customer, items } = req.body || {};
    if (!customer?.name || !customer?.phone || !customer?.address || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Customer details and at least one item are required" });
    }

    let totalAmount = 0;
    const orderItems = [];
    for (const row of items) {
      const prod = await Product.findById(row.productId);
      if (!prod || !prod.active) {
        return res.status(400).json({ error: "Invalid product in cart" });
      }
      const qty = Math.max(1, parseInt(row.quantity, 10) || 1);
      totalAmount += prod.price * qty;
      orderItems.push({
        product: prod._id,
        title: prod.title,
        price: prod.price,
        quantity: qty,
        image: prod.images?.[0] || "",
      });
    }

    const orderNumber = "ARA-" + crypto.randomBytes(3).toString("hex").toUpperCase();
    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      customer,
      items: orderItems,
      totalAmount,
    });
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
});

// Admin-only list all orders
router.get("/", requireAuth, requireAdmin, async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json({ orders });
  } catch (err) {
    next(err);
  }
});

// Admin-only update order status
router.patch("/:id/status", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const { status, paymentStatus } = req.body || {};
    const update = {};
    if (status) update.status = status;
    if (paymentStatus) update.paymentStatus = paymentStatus;
    const order = await Order.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json({ order });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
