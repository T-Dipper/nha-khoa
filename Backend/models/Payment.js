const { Schema, model } = require("mongoose");

const paymentSchema = new Schema({
  appointmentId: {
    type: Schema.Types.ObjectId,
    ref: "Appointment"
  },
  customerId: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  amount: Number,
  service: String,
  method: String, // online | offline
  status: {
    type: String,
    default: "pending"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = model("Payment", paymentSchema);
