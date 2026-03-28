const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const mongoUri = process.env.MONGO_URI;
const mongoUriDirect = process.env.MONGO_URI_DIRECT;

if (!mongoUri && !mongoUriDirect) {
  console.error("Missing MONGO_URI (or MONGO_URI_DIRECT) in Backend/.env");
  process.exit(1);
}

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const treatmentRoutes = require("./routes/treatmentRoutes");
const staffRoutes = require("./routes/staffRoutes");
const customerRoutes = require("./routes/customerRoutes");
const adminRoutes = require("./routes/adminRoutes");
const doctorRoutes = require("./routes/doctorRoutes");
const reportRoutes = require("./routes/reportRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/treatments", treatmentRoutes);
app.use("/api/staff", staffRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/doctors", doctorRoutes);
app.use("/api/reports", reportRoutes);

app.get("/", (req, res) => {
  res.send("Server is running");
});

const PORT = process.env.PORT || 3000;

async function connectMongoWithFallback() {
  const options = {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 12000,
    connectTimeoutMS: 12000
  };

  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri, options);
      console.log("Connected MongoDB successfully (MONGO_URI)");
      return;
    } catch (err) {
      console.error("MongoDB error with MONGO_URI:", err.message);
      if (!mongoUriDirect) {
        throw err;
      }
      console.log("Trying fallback MONGO_URI_DIRECT...");
    }
  }

  await mongoose.connect(mongoUriDirect, options);
  console.log("Connected MongoDB successfully (MONGO_URI_DIRECT)");
}

connectMongoWithFallback()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server listening at http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connect failed:", err.message);
    process.exit(1);
  });
