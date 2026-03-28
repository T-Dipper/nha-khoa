const { Schema, model } = require("mongoose");

const serviceSchema = new Schema({
  name: String,
  description: String,
  price: Number,
  image: String
});

module.exports = model("Service", serviceSchema);
