const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const Customer = require("../models/Customer");
const User = require("../models/User");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");

const SALT_ROUNDS = 10;
const CUSTOMER_MANAGER_ROLES = ["admin", "receptionist", "staff"];

const toSafeCustomer = (doc) => {
  const customer = doc.toObject ? doc.toObject() : { ...doc };
  delete customer.password;
  customer.fullName =
    customer.fullName ||
    `${customer.firstName || ""} ${customer.lastName || ""}`.trim();
  return customer;
};

const buildSearchFilter = (q = "") => {
  const keyword = String(q || "").trim();
  if (!keyword) return {};
  const regex = new RegExp(keyword, "i");
  return {
    $or: [
      { firstName: regex },
      { lastName: regex },
      { fullName: regex },
      { email: regex },
      { phone: regex }
    ]
  };
};

const parseAllowedUpdate = (body = {}) => {
  const payload = {};
  const fields = ["firstName", "lastName", "phone", "email"];
  fields.forEach((key) => {
    if (Object.prototype.hasOwnProperty.call(body, key)) {
      payload[key] = body[key];
    }
  });
  return payload;
};

// Dang ky (legacy endpoint)
router.post("/register", async (req, res) => {
  try {
    const payload = { ...req.body };
    if (!payload.password) {
      return res.status(400).json({ success: false, message: "Thieu mat khau" });
    }

    payload.password = await bcrypt.hash(payload.password, SALT_ROUNDS);
    const newCustomer = new Customer(payload);
    await newCustomer.save();

    res.json({ success: true, message: "Dang ky thanh cong" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Admin / Le tan: danh sach khach hang
router.get(
  "/",
  authenticateToken,
  authorizeRoles(...CUSTOMER_MANAGER_ROLES),
  async (req, res) => {
    try {
      const filter = buildSearchFilter(req.query.q);
      const customers = await User.find(filter).select("-password").sort({ createdAt: -1 });
      res.json(customers.map(toSafeCustomer));
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// Admin / Le tan: chi tiet khach hang
router.get(
  "/:id",
  authenticateToken,
  authorizeRoles(...CUSTOMER_MANAGER_ROLES),
  async (req, res) => {
    try {
      const customer = await User.findById(req.params.id).select("-password");
      if (!customer) {
        return res.status(404).json({ success: false, message: "Khong tim thay khach hang" });
      }
      res.json(toSafeCustomer(customer));
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// Admin / Le tan: tao khach hang
router.post(
  "/",
  authenticateToken,
  authorizeRoles(...CUSTOMER_MANAGER_ROLES),
  async (req, res) => {
    try {
      const { firstName, lastName, phone, email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({ success: false, message: "Thieu email hoac mat khau" });
      }

      const existed = await User.findOne({ email });
      if (existed) {
        return res.status(409).json({ success: false, message: "Email da ton tai" });
      }

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      const newCustomer = await User.create({
        firstName,
        lastName,
        phone,
        email,
        password: hashedPassword
      });

      res.status(201).json({ success: true, customer: toSafeCustomer(newCustomer) });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// Admin / Le tan: cap nhat khach hang
router.put(
  "/:id",
  authenticateToken,
  authorizeRoles(...CUSTOMER_MANAGER_ROLES),
  async (req, res) => {
    try {
      const updatePayload = parseAllowedUpdate(req.body);

      if (req.body.password) {
        updatePayload.password = await bcrypt.hash(req.body.password, SALT_ROUNDS);
      }

      const updated = await User.findByIdAndUpdate(req.params.id, updatePayload, {
        new: true,
        runValidators: true
      }).select("-password");

      if (!updated) {
        return res.status(404).json({ success: false, message: "Khong tim thay khach hang" });
      }

      res.json({ success: true, customer: toSafeCustomer(updated) });
    } catch (err) {
      if (err?.code === 11000) {
        return res.status(409).json({ success: false, message: "Email da ton tai" });
      }
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

// Admin / Le tan: xoa khach hang
router.delete(
  "/:id",
  authenticateToken,
  authorizeRoles(...CUSTOMER_MANAGER_ROLES),
  async (req, res) => {
    try {
      const deleted = await User.findByIdAndDelete(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: "Khong tim thay khach hang" });
      }
      res.json({ success: true, message: "Da xoa khach hang" });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

module.exports = router;
