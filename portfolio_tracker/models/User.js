import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  name: { type: String, required: true },
  role: { type: String, default: "user" }
}, { timestamps: true }); // adds createdAt and updatedAt automatically

const User = mongoose.model("User", userSchema);
export default User;
