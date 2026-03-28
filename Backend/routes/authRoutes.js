const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();
const User = require("../models/User");
const { JWT_SECRET } = require("../middleware/auth");

const SALT_ROUNDS = 10;

const isBcryptHash = (value = "") => value.startsWith("$2a$") || value.startsWith("$2b$");

const sanitizeUser = (userDoc) => {
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  delete user.password;
  return user;
};

// Dang ky
router.post("/register", async (req, res) => {
  try {
    const payload = { ...req.body };
    const firstName = String(payload.firstName || "").trim();
    const lastName = String(payload.lastName || "").trim();
    const phone = String(payload.phone || "").trim();
    const email = String(payload.email || "")
      .trim()
      .toLowerCase();
    const password = String(payload.password || "");

    if (!firstName || !lastName || !phone || !email || !password) {
      return res.status(400).json({ message: "Thieu thong tin dang ky" });
    }

    const existed = await User.findOne({
      $or: [{ email }, { phone }]
    });
    if (existed) {
      return res.status(409).json({ message: "Email hoac so dien thoai da ton tai" });
    }

    payload.firstName = firstName;
    payload.lastName = lastName;
    payload.phone = phone;
    payload.email = email;
    payload.password = await bcrypt.hash(password, SALT_ROUNDS);
    payload.isActive = true;

    const newUser = new User(payload);
    await newUser.save();
    const sanitizedUser = sanitizeUser(newUser);
    const token = jwt.sign(
      { id: sanitizedUser._id, role: "customer", type: "customer" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ message: "Dang ky thanh cong", user: sanitizedUser, token });
  } catch (err) {
    res.status(400).json({ message: "Loi dang ky", error: err.message });
  }
});

// Dang nhap
router.post("/login", async (req, res) => {
  try {
    const { identifier, email, phone, password } = req.body;
    const loginValue = String(identifier || email || phone || "").trim();

    if (!loginValue || !password) {
      return res.status(400).json({ message: "Thieu thong tin dang nhap" });
    }

    const normalizedEmail = loginValue.toLowerCase();
    const user = await User.findOne({
      $or: [{ email: normalizedEmail }, { phone: loginValue }]
    });

    if (!user) {
      return res.status(401).json({ message: "Sai tai khoan hoac mat khau" });
    }

    if (user.isActive === false) {
      return res.status(403).json({ message: "Tai khoan da bi khoa" });
    }

    let isValidPassword = false;
    if (isBcryptHash(user.password)) {
      isValidPassword = await bcrypt.compare(password, user.password);
    } else {
      // Ho tro tai khoan cu dang luu plain password
      isValidPassword = user.password === password;
      if (isValidPassword) {
        user.password = await bcrypt.hash(password, SALT_ROUNDS);
        await user.save();
      }
    }

    if (!isValidPassword) {
      return res.status(401).json({ message: "Sai tai khoan hoac mat khau" });
    }

    const sanitizedUser = sanitizeUser(user);
    const token = jwt.sign(
      { id: sanitizedUser._id, role: "customer", type: "customer" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    res.json({ user: sanitizedUser, token });
  } catch (err) {
    res.status(500).json({ message: "Loi dang nhap", error: err.message });
  }
});

module.exports = router;
