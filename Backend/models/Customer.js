const { Schema, model } = require("mongoose");

const customerSchema = new Schema(
  {
    firstName: {
      type: String,
      default: "",
      trim: true
    },
    lastName: {
      type: String,
      default: "",
      trim: true
    },
    fullName: {
      type: String,
      default: "",
      trim: true
    },
    phone: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      unique: true
    },
    password: {
      type: String,
      required: true
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true,
    collection: "users"
  }
);

customerSchema.pre("validate", function normalizeName(next) {
  if ((!this.firstName || !this.lastName) && this.fullName) {
    const parts = String(this.fullName).trim().split(/\s+/);
    if (parts.length > 0) {
      this.lastName = this.lastName || parts.pop();
      this.firstName = this.firstName || parts.join(" ");
    }
  }

  if (!this.fullName) {
    this.fullName = `${this.firstName || ""} ${this.lastName || ""}`.trim();
  }

  if (this.email) this.email = String(this.email).trim().toLowerCase();
  if (this.phone) this.phone = String(this.phone).trim();
  next();
});

customerSchema.set("toJSON", {
  transform: (_, ret) => {
    delete ret.password;
    return ret;
  }
});

module.exports = model("Customer", customerSchema);
