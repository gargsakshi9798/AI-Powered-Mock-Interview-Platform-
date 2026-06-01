const mongoose = require("mongoose");
const bcrypt   = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true, maxlength: 100 },
    email:        { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role:         { type: String, enum: ["candidate", "admin"], default: "candidate" },
  },
  { timestamps: true }
);

// Never return passwordHash in JSON responses
userSchema.set("toJSON", {
  transform(_, obj) {
    delete obj.passwordHash;
    delete obj.__v;
    return obj;
  },
});

userSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.passwordHash);
};

module.exports = mongoose.model("User", userSchema);
