const { Schema, model } = require("mongoose");

const adminSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      default: ""
    },
    password: {
      type: String,
      required: true
    },
    role: {
      type: String,
      enum: ["super_admin", "admin"],
      default: "admin"
    },
    permissions: {
      type: [String],
      default: [
        "staff.read",
        "staff.write",
        "customer.read",
        "customer.write",
        "service.read",
        "service.write",
        "revenue.read"
      ]
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastLoginAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

adminSchema.set("toJSON", {
  transform: (_, ret) => {
    delete ret.password;
    return ret;
  }
});

module.exports = model("Admin", adminSchema);
