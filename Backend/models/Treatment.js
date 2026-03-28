const { Schema, model } = require("mongoose");

const treatmentSchema = new Schema({
  appointmentId: {
    type: Schema.Types.ObjectId,
    ref: "Appointment"
  },
  customerId: {
    type: Schema.Types.ObjectId,
    ref: "User"
  },
  description: String,
  cost: Number,
  status: {
    type: String,
    default: "ongoing"
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = model("Treatment", treatmentSchema);
