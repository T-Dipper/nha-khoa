const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const {
  authenticateToken,
  authorizeRoles,
  authorizeSelfOrRoles
} = require("../middleware/auth");

// Dat lich
router.post("/", authenticateToken, authorizeRoles("customer"), async (req, res) => {
  try {
    const payload = {
      ...req.body,
      customerId: req.user.id,
      doctorName: req.body.doctorName || req.body.doctor
    };

    const booking = new Booking(payload);
    await booking.save();

    // Tao payment pending de staff co the xu ly tren man hinh payment
    const payment = new Payment({
      appointmentId: booking._id,
      customerId: booking.customerId,
      service: booking.service,
      method: booking.paymentMethod === "at_counter" ? "offline" : booking.paymentMethod,
      amount: Number(req.body.amount) || 0,
      status: "pending"
    });
    await payment.save();

    res.json({ success: true, message: "Dat lich thanh cong", booking, payment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Staff xem tat ca bookings
router.get("/", authenticateToken, authorizeRoles("admin", "staff", "doctor", "receptionist"), async (req, res) => {
  try {
    const list = await Booking.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Loi lay danh sach booking", error: err.message });
  }
});

// Customer xem bookings cua minh
router.get(
  "/customer/:customerId",
  authenticateToken,
  authorizeSelfOrRoles("customerId", "admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
  try {
    const list = await Booking.find({ customerId: req.params.customerId }).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Loi lay booking theo customer", error: err.message });
  }
});

// Staff cap nhat trang thai booking
router.put(
  "/:id/status",
  authenticateToken,
  authorizeRoles("admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
  try {
    const updated = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Loi cap nhat booking", error: err.message });
  }
});

module.exports = router;
