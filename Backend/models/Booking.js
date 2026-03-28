const { Schema, model } = require("mongoose");

const bookingSchema = new Schema({
  customerId: {
    type: Schema.Types.ObjectId,
    ref: "Customer"
  },
  serviceId: {
    type: Schema.Types.ObjectId,
    ref: "Service"
  },
  customer: String,
  service: String,
  doctor: String,
  doctorName: String,
  date: { type: String, required: true },
  time: { type: String, required: true },
  notes: { type: String },
  paymentMethod: {
    type: String,
    enum: ["online", "at_counter", "later"],
    default: "at_counter"
  },
  status: {
    type: String,
    enum: ["pending", "confirmed", "completed"],
    default: "pending"
  },
  createdAt: { type: Date, default: Date.now }
});

module.exports = model("Booking", bookingSchema);
