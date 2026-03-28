const { Schema, model } = require("mongoose");

const staffSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      trim: true,
      unique: true
    },
    fullName: {
      type: String,
      required: true,
      trim: true
    },
    role: {
      type: String,
      enum: ["admin", "receptionist", "doctor", "warehouse", "staff"],
      default: "staff"
    },
    password: {
      type: String,
      required: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      default: "",
      unique: true,
      sparse: true
    },
    phone: {
      type: String,
      trim: true,
      default: ""
    },
    degree: {
      type: String,
      default: ""
    },
    experience: {
      type: String,
      default: ""
    },
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

staffSchema.pre("save", function normalize(next) {
  if (this.email) this.email = String(this.email).trim().toLowerCase();
  if (this.phone) this.phone = String(this.phone).trim();
  if (this.code) this.code = String(this.code).trim();
  next();
});

staffSchema.set("toJSON", {
  transform: (_, ret) => {
    delete ret.password;
    return ret;
  }
});

module.exports = model("Staff", staffSchema);
