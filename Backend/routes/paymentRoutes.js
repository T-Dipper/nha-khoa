const express = require("express");
const router = express.Router();
const Payment = require("../models/Payment");
const {
  authenticateToken,
  authorizeRoles,
  authorizeSelfOrRoles
} = require("../middleware/auth");

// Tao payment
router.post("/", authenticateToken, authorizeRoles("admin", "staff", "doctor", "receptionist"), async (req, res) => {
  try {
    const payment = new Payment(req.body);
    await payment.save();
    res.json(payment);
  } catch (err) {
    res.status(500).json({ message: "Loi tao payment", error: err.message });
  }
});

// Khach hang xem payment cua minh
router.get(
  "/customer/:id",
  authenticateToken,
  authorizeSelfOrRoles("id", "admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
  try {
    const list = await Payment.find({ customerId: req.params.id });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Loi lay payment theo customer", error: err.message });
  }
});

// Staff xem tat ca
router.get("/", authenticateToken, authorizeRoles("admin", "staff", "doctor", "receptionist"), async (req, res) => {
  try {
    const list = await Payment.find();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Loi lay danh sach payment", error: err.message });
  }
});

// Update status
router.put("/:id", authenticateToken, authorizeRoles("admin", "staff", "doctor", "receptionist"), async (req, res) => {
  try {
    const updated = await Payment.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Loi cap nhat payment", error: err.message });
  }
});

module.exports = router;
