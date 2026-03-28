const express = require("express");
const Treatment = require("../models/Treatment");
const router = express.Router();
const {
  authenticateToken,
  authorizeRoles,
  authorizeSelfOrRoles
} = require("../middleware/auth");

// Create treatment (staff)
router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
    try {
      const treatment = new Treatment(req.body);
      await treatment.save();
      res.json(treatment);
    } catch (err) {
      res.status(500).json({ message: "Loi tao treatment", error: err.message });
    }
  }
);

// Customer treatments
router.get(
  "/customer/:id",
  authenticateToken,
  authorizeSelfOrRoles("id", "admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
    try {
      const list = await Treatment.find({ customerId: req.params.id });
      res.json(list);
    } catch (err) {
      res.status(500).json({ message: "Loi lay treatment theo customer", error: err.message });
    }
  }
);

// Staff view all
router.get(
  "/",
  authenticateToken,
  authorizeRoles("admin", "staff", "doctor", "receptionist"),
  async (req, res) => {
    try {
      const list = await Treatment.find();
      res.json(list);
    } catch (err) {
      res.status(500).json({ message: "Loi lay treatment", error: err.message });
    }
  }
);

module.exports = router;
