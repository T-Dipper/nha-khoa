const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();
const Staff = require("../models/Staff");
const { JWT_SECRET, authenticateToken, authorizeRoles } = require("../middleware/auth");

const SALT_ROUNDS = 10;

const isBcryptHash = (value = "") => value.startsWith("$2a$") || value.startsWith("$2b$");

const sanitizeStaff = (staffDoc) => {
  const staff = staffDoc.toObject ? staffDoc.toObject() : staffDoc;
  delete staff.password;
  return staff;
};

// Dang nhap nhan vien
router.post("/login", async (req, res) => {
  try {
    const code = String(req.body.code || "").trim();
    const password = String(req.body.password || "");

    if (!code || !password) {
      return res.status(400).json({ message: "Thieu ma dang nhap hoac mat khau" });
    }

    const staff = await Staff.findOne({ code });
    if (!staff) {
      return res.status(401).json({ message: "Ma dang nhap hoac mat khau khong dung" });
    }

    if (staff.isActive === false) {
      return res.status(403).json({ message: "Tai khoan nhan vien da bi khoa" });
    }

    let isValidPassword = false;
    if (isBcryptHash(staff.password)) {
      isValidPassword = await bcrypt.compare(password, staff.password);
    } else {
      // Ho tro tai khoan cu dang luu plain password
      isValidPassword = staff.password === password;
      if (isValidPassword) {
        staff.password = await bcrypt.hash(password, SALT_ROUNDS);
        await staff.save();
      }
    }

    if (!isValidPassword) {
      return res.status(401).json({ message: "Ma dang nhap hoac mat khau khong dung" });
    }

    const sanitizedStaff = sanitizeStaff(staff);
    const token = jwt.sign(
      {
        id: sanitizedStaff._id,
        role: sanitizedStaff.role || "staff",
        type: "staff"
      },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ staff: sanitizedStaff, token });
  } catch (err) {
    res.status(500).json({ message: "Loi dang nhap staff", error: err.message });
  }
});

// Lay danh sach nhan vien
router.get("/", authenticateToken, authorizeRoles("admin", "staff", "doctor", "receptionist"), async (req, res) => {
  try {
    const staffList = await Staff.find().select("-password");
    res.json(staffList);
  } catch (err) {
    res.status(500).json({ message: "Loi lay danh sach staff", error: err.message });
  }
});

module.exports = router;
