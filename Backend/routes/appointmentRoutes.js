const express = require("express");
const Appointment = require("../models/Appointment");
const router = express.Router();

// Khách hàng đặt lịch hẹn
router.post("/", async (req, res) => {
  const appointment = new Appointment(req.body);
  await appointment.save();
  res.json(appointment);
});

// Khách hàng xem lịch hẹn của mình
router.get("/customer/:email", async (req, res) => {
  const list = await Appointment.find({ patientEmail: req.params.email });
  res.json(list);
});

// Nhân viên y tế xem tất cả lịch hẹn
router.get("/", async (req, res) => {
  const list = await Appointment.find();
  res.json(list);
});

// Update status
router.put("/:id/status", async (req, res) => {
  const updated = await Appointment.findByIdAndUpdate(
    req.params.id,
    { status: req.body.status },
    { new: true }
  );
  res.json(updated);
});

module.exports = router;
