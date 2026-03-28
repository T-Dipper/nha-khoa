const { Schema, model } = require("mongoose");

const appointmentSchema = new Schema({
  patientName: String,
  patientEmail: String,
  doctorName: String,
  serviceName: String,
  date: String,
  time: String,
  status: { type: String, default: "pending" } // pending,6 confirmed,6done
});

module.exports = model("Appointment", appointmentSchema);
