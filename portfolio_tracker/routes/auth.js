import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import express from "express";
import rateLimit from "express-rate-limit";
import User from "../models/User.js";
import { validatePassword } from "../utils/validatePassword.js";

const router = express.Router();
// const JWT_SECRET = process.env.JWT_SECRET;

// -------- Rate Limiter --------
const loginLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 5,
  message: { success: false, message: "Too many login attempts, try again later" }
});

// -------- Signup Route --------
router.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validate password format
    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 chars, with uppercase, lowercase, number, and special character"
      });
    }

    // Check if user exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Save user with passwordHash
    user = new User({ name, email, passwordHash });
    await user.save();

    // Generate JWT (24h expiry)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "24h" });

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error("❌ Signup Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

// -------- Login Route --------
router.post("/login", loginLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // Compare password with passwordHash
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: "Invalid credentials" });
    }

    // Generate JWT (24h expiry)
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "24h" });

    res.status(200).json({
      success: true,
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (err) {
    console.error("❌ Login Error:", err.message);
    res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;
