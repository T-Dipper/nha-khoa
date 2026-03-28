const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const router = express.Router();

const Admin = require("../models/Admin");
const Staff = require("../models/Staff");
const User = require("../models/User");
const Service = require("../models/Service");
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const { authenticateToken, authorizeRoles, JWT_SECRET } = require("../middleware/auth");

const SALT_ROUNDS = 10;
const ALLOWED_STAFF_ROLES = ["admin", "receptionist", "doctor", "warehouse", "staff"];

const isBcryptHash = (value = "") =>
  value.startsWith("$2a$") || value.startsWith("$2b$");

const toSafeStaff = (doc) => {
  const staff = doc.toObject ? doc.toObject() : { ...doc };
  delete staff.password;
  return staff;
};

const toSafeCustomer = (doc) => {
  const customer = doc.toObject ? doc.toObject() : { ...doc };
  delete customer.password;
  customer.fullName =
    customer.fullName ||
    `${customer.firstName || ""} ${customer.lastName || ""}`.trim();
  return customer;
};

const toSafeAdmin = (doc) => {
  const admin = doc.toObject ? doc.toObject() : { ...doc };
  delete admin.password;
  return admin;
};

// Dang nhap admin (uu tien collection admins, fallback staff role admin)
router.post("/auth/login", async (req, res) => {
  try {
    const code = String(req.body.code || "").trim();
    const password = String(req.body.password || "");

    if (!code || !password) {
      return res.status(400).json({ message: "Thieu ma dang nhap hoac mat khau" });
    }

    let account = await Admin.findOne({ code });
    let accountType = "admin";

    if (!account) {
      account = await Staff.findOne({ code, role: "admin" });
      accountType = "staff_admin";
    }

    if (!account) {
      return res.status(401).json({ message: "Ma dang nhap hoac mat khau khong dung" });
    }

    if (account.isActive === false) {
      return res.status(403).json({ message: "Tai khoan admin da bi khoa" });
    }

    let isValidPassword = false;
    if (isBcryptHash(account.password)) {
      isValidPassword = await bcrypt.compare(password, account.password);
    } else {
      isValidPassword = account.password === password;
      if (isValidPassword) {
        account.password = await bcrypt.hash(password, SALT_ROUNDS);
        await account.save();
      }
    }

    if (!isValidPassword) {
      return res.status(401).json({ message: "Ma dang nhap hoac mat khau khong dung" });
    }

    const safeAccount = toSafeAdmin(account);
    const token = jwt.sign(
      { id: safeAccount._id, role: "admin", type: "admin" },
      JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.json({ admin: safeAccount, token, source: accountType });
  } catch (err) {
    return res.status(500).json({ message: "Loi dang nhap admin", error: err.message });
  }
});

router.use(authenticateToken, authorizeRoles("admin"));

const buildSearchFilter = (q = "", fields = []) => {
  const keyword = String(q || "").trim();
  if (!keyword || fields.length === 0) return {};
  const regex = new RegExp(keyword, "i");
  return {
    $or: fields.map((field) => ({ [field]: regex }))
  };
};

const toMonthKey = (date) => {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

// Tong quan dashboard admin
router.get("/overview", async (req, res) => {
  try {
    const [staffCount, customerCount, serviceCount, bookingCount, paymentCount] =
      await Promise.all([
        Staff.countDocuments(),
        User.countDocuments(),
        Service.countDocuments(),
        Booking.countDocuments(),
        Payment.countDocuments()
      ]);

    const [staffByRoleAgg, paymentAgg] = await Promise.all([
      Staff.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$role", "unknown"] },
            count: { $sum: 1 }
          }
        }
      ]),
      Payment.aggregate([
        {
          $group: {
            _id: null,
            totalRevenueAll: { $sum: { $ifNull: ["$amount", 0] } },
            totalRevenueCompleted: {
              $sum: {
                $cond: [{ $eq: ["$status", "completed"] }, { $ifNull: ["$amount", 0] }, 0]
              }
            },
            pendingPayments: {
              $sum: {
                $cond: [{ $ne: ["$status", "completed"] }, 1, 0]
              }
            }
          }
        }
      ])
    ]);

    const staffByRole = staffByRoleAgg.reduce((acc, item) => {
      acc[item._id] = item.count;
      return acc;
    }, {});

    const paymentSummary = paymentAgg[0] || {
      totalRevenueAll: 0,
      totalRevenueCompleted: 0,
      pendingPayments: 0
    };

    res.json({
      staffCount,
      customerCount,
      serviceCount,
      bookingCount,
      paymentCount,
      staffByRole,
      totalRevenueAll: Number(paymentSummary.totalRevenueAll) || 0,
      totalRevenueCompleted: Number(paymentSummary.totalRevenueCompleted) || 0,
      pendingPayments: Number(paymentSummary.pendingPayments) || 0
    });
  } catch (err) {
    res.status(500).json({ message: "Loi lay tong quan admin", error: err.message });
  }
});

// ==================== QUAN LY NHAN VIEN ====================
router.get("/staffs", async (req, res) => {
  try {
    const { role, q } = req.query;
    const filter = {};
    if (role) filter.role = role;
    Object.assign(
      filter,
      buildSearchFilter(q, ["code", "fullName", "role", "email", "phone"])
    );

    const staffs = await Staff.find(filter).select("-password");
    res.json(staffs.map(toSafeStaff));
  } catch (err) {
    res.status(500).json({ message: "Loi lay danh sach nhan vien", error: err.message });
  }
});

router.get("/staffs/:id", async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id).select("-password");
    if (!staff) {
      return res.status(404).json({ message: "Khong tim thay nhan vien" });
    }
    res.json(toSafeStaff(staff));
  } catch (err) {
    res.status(500).json({ message: "Loi lay chi tiet nhan vien", error: err.message });
  }
});

router.post("/staffs", async (req, res) => {
  try {
    const {
      code,
      fullName,
      role = "staff",
      password,
      email = "",
      phone = "",
      degree = "",
      experience = ""
    } = req.body;

    if (!code || !password || !fullName) {
      return res.status(400).json({ message: "Thieu code, ho ten hoac mat khau" });
    }

    if (!ALLOWED_STAFF_ROLES.includes(role)) {
      return res.status(400).json({ message: "Vai tro nhan vien khong hop le" });
    }

    const existed = await Staff.findOne({ code });
    if (existed) {
      return res.status(409).json({ message: "Ma nhan vien da ton tai" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const created = await Staff.create({
      code,
      fullName,
      role,
      password: hashedPassword,
      email,
      phone,
      degree,
      experience
    });

    res.status(201).json({ message: "Tao nhan vien thanh cong", staff: toSafeStaff(created) });
  } catch (err) {
    res.status(500).json({ message: "Loi tao nhan vien", error: err.message });
  }
});

router.put("/staffs/:id", async (req, res) => {
  try {
    const payload = {};
    const fields = ["code", "fullName", "role", "email", "phone", "degree", "experience"];
    fields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        payload[field] = req.body[field];
      }
    });

    if (payload.role && !ALLOWED_STAFF_ROLES.includes(payload.role)) {
      return res.status(400).json({ message: "Vai tro nhan vien khong hop le" });
    }

    if (req.body.password) {
      payload.password = isBcryptHash(req.body.password)
        ? req.body.password
        : await bcrypt.hash(req.body.password, SALT_ROUNDS);
    }

    const updated = await Staff.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    }).select("-password");

    if (!updated) {
      return res.status(404).json({ message: "Khong tim thay nhan vien" });
    }

    res.json({ message: "Cap nhat nhan vien thanh cong", staff: toSafeStaff(updated) });
  } catch (err) {
    res.status(500).json({ message: "Loi cap nhat nhan vien", error: err.message });
  }
});

router.delete("/staffs/:id", async (req, res) => {
  try {
    const deleted = await Staff.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Khong tim thay nhan vien" });
    }
    res.json({ message: "Da xoa nhan vien" });
  } catch (err) {
    res.status(500).json({ message: "Loi xoa nhan vien", error: err.message });
  }
});

// ==================== QUAN LY KHACH HANG ====================
router.get("/customers", async (req, res) => {
  try {
    const { q } = req.query;
    const filter = buildSearchFilter(q, ["firstName", "lastName", "email", "phone"]);
    const customers = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(customers.map(toSafeCustomer));
  } catch (err) {
    res.status(500).json({ message: "Loi lay danh sach khach hang", error: err.message });
  }
});

router.get("/customers/:id", async (req, res) => {
  try {
    const customer = await User.findById(req.params.id).select("-password");
    if (!customer) {
      return res.status(404).json({ message: "Khong tim thay khach hang" });
    }
    res.json(toSafeCustomer(customer));
  } catch (err) {
    res.status(500).json({ message: "Loi lay chi tiet khach hang", error: err.message });
  }
});

router.put("/customers/:id", async (req, res) => {
  try {
    const payload = {};
    const fields = ["firstName", "lastName", "email", "phone"];
    fields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        payload[field] = req.body[field];
      }
    });

    if (req.body.password) {
      payload.password = await bcrypt.hash(req.body.password, SALT_ROUNDS);
    }

    const updated = await User.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    }).select("-password");

    if (!updated) {
      return res.status(404).json({ message: "Khong tim thay khach hang" });
    }

    res.json({ message: "Cap nhat khach hang thanh cong", customer: toSafeCustomer(updated) });
  } catch (err) {
    if (err?.code === 11000) {
      return res.status(409).json({ message: "Email da ton tai" });
    }
    res.status(500).json({ message: "Loi cap nhat khach hang", error: err.message });
  }
});

router.delete("/customers/:id", async (req, res) => {
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Khong tim thay khach hang" });
    }
    res.json({ message: "Da xoa khach hang" });
  } catch (err) {
    res.status(500).json({ message: "Loi xoa khach hang", error: err.message });
  }
});

// ==================== QUAN LY DICH VU ====================
router.get("/services", async (req, res) => {
  try {
    const services = await Service.find().sort({ name: 1 });
    const [bookingAgg, paymentAgg] = await Promise.all([
      Booking.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$service", "Khong xac dinh"] },
            bookingCount: { $sum: 1 }
          }
        }
      ]),
      Payment.aggregate([
        {
          $group: {
            _id: { $ifNull: ["$service", "Khong xac dinh"] },
            revenue: { $sum: { $ifNull: ["$amount", 0] } }
          }
        }
      ])
    ]);

    const bookingMap = new Map(bookingAgg.map((x) => [x._id, x.bookingCount]));
    const revenueMap = new Map(paymentAgg.map((x) => [x._id, Number(x.revenue) || 0]));

    const data = services.map((service) => {
      const serviceName = service.name || "Khong xac dinh";
      return {
        ...service.toObject(),
        bookingCount: bookingMap.get(serviceName) || 0,
        revenue: revenueMap.get(serviceName) || 0
      };
    });

    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Loi lay danh sach dich vu", error: err.message });
  }
});

router.post("/services", async (req, res) => {
  try {
    const { name, price, description = "", image = "" } = req.body;
    if (!name || price === undefined || price === null) {
      return res.status(400).json({ message: "Thieu ten dich vu hoac gia" });
    }

    const created = await Service.create({
      name: String(name).trim(),
      price: Number(price) || 0,
      description,
      image
    });

    res.status(201).json({ message: "Tao dich vu thanh cong", service: created });
  } catch (err) {
    res.status(500).json({ message: "Loi tao dich vu", error: err.message });
  }
});

router.put("/services/:id", async (req, res) => {
  try {
    const payload = {};
    const fields = ["name", "description", "image"];
    fields.forEach((field) => {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        payload[field] = req.body[field];
      }
    });
    if (Object.prototype.hasOwnProperty.call(req.body, "price")) {
      payload.price = Number(req.body.price) || 0;
    }

    const updated = await Service.findByIdAndUpdate(req.params.id, payload, {
      new: true,
      runValidators: true
    });
    if (!updated) {
      return res.status(404).json({ message: "Khong tim thay dich vu" });
    }
    res.json({ message: "Cap nhat dich vu thanh cong", service: updated });
  } catch (err) {
    res.status(500).json({ message: "Loi cap nhat dich vu", error: err.message });
  }
});

router.delete("/services/:id", async (req, res) => {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Khong tim thay dich vu" });
    }
    res.json({ message: "Da xoa dich vu" });
  } catch (err) {
    res.status(500).json({ message: "Loi xoa dich vu", error: err.message });
  }
});

// ==================== DOANH THU ====================
router.get("/revenue", async (req, res) => {
  try {
    const payments = await Payment.find({}, "amount status createdAt service");
    const byMonthMap = new Map();
    let totalRevenueAll = 0;
    let totalRevenueCompleted = 0;

    payments.forEach((payment) => {
      const amount = Number(payment.amount) || 0;
      totalRevenueAll += amount;
      if (payment.status === "completed") {
        totalRevenueCompleted += amount;
      }

      const monthKey = toMonthKey(payment.createdAt);
      if (!monthKey) return;
      if (!byMonthMap.has(monthKey)) {
        byMonthMap.set(monthKey, {
          month: monthKey,
          totalRevenue: 0,
          completedRevenue: 0,
          paymentCount: 0
        });
      }
      const row = byMonthMap.get(monthKey);
      row.totalRevenue += amount;
      row.paymentCount += 1;
      if (payment.status === "completed") {
        row.completedRevenue += amount;
      }
    });

    const byMonth = Array.from(byMonthMap.values()).sort((a, b) =>
      a.month > b.month ? 1 : -1
    );

    const byServiceAgg = await Payment.aggregate([
      {
        $group: {
          _id: { $ifNull: ["$service", "Khong xac dinh"] },
          revenue: { $sum: { $ifNull: ["$amount", 0] } },
          paymentCount: { $sum: 1 }
        }
      },
      { $sort: { revenue: -1, paymentCount: -1 } }
    ]);

    res.json({
      totalRevenueAll,
      totalRevenueCompleted,
      byMonth,
      byService: byServiceAgg.map((x) => ({
        service: x._id,
        revenue: Number(x.revenue) || 0,
        paymentCount: x.paymentCount
      }))
    });
  } catch (err) {
    res.status(500).json({ message: "Loi lay doanh thu", error: err.message });
  }
});

module.exports = router;
