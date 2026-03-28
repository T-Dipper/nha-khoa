const express = require("express");
const router = express.Router();
const Service = require("../models/Service");

router.get("/", async (req, res) => {
  const list = await Service.find();
  res.json(list);
});

module.exports = router;
