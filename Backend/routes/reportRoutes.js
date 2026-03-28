const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

// Bao cao tong hop theo dich vu
router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
  try {
    const bookingAgg = await Booking.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$service", "Chua xac dinh"] },
          count: { $sum: 1 }
        }
      }
    ]);

    const paymentAgg = await Payment.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$service", "Chua xac dinh"] },
          revenue: { $sum: { $ifNull: ["$amount", 0] } }
        }
      }
    ]);

    const revenueByService = new Map(
      paymentAgg.map((p) => [p._id, Number(p.revenue) || 0])
    );

    const report = bookingAgg
      .map((b) => ({
        service: b._id,
        count: b.count,
        revenue: revenueByService.get(b._id) || 0
      }))
      .sort((a, b) => b.revenue - a.revenue || b.count - a.count);

    res.json(report);
  } catch (err) {
    res.status(500).json({ message: "Loi lay bao cao", error: err.message });
  }
});

module.exports = router;
