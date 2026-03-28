const { Schema, model } = require("mongoose");

const doctorSchema = new Schema({
  name: String,
  specialty: String,
  experience: Number,
  phone: String,
  email: String,
  status: {
    type: String,
    default: "active"
  }
});

module.exports = model("Doctor", doctorSchema);
