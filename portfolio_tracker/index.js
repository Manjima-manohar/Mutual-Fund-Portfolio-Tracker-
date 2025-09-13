import dotenv from "dotenv";
dotenv.config();
import express from "express";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import fundRoutes from "./routes/funds.js";
import { authMiddleware } from "./middleware/auth.js";
import { updateNavJob } from "./jobs/navUpdateJob.js";
import portfolioRoutes from "./routes/portfolio.js";

const app = express();
const PORT = process.env.PORT || 3000; 

app.use(express.json());
// Connect MongoDB
// Debug: make sure env variables are loaded
console.log("Loaded JWT_SECRET:", process.env.JWT_SECRET);
console.log("Loaded PORT:", process.env.PORT);

mongoose.connect("mongodb://127.0.0.1:27017/mf_portfolio_tracker")
  .then(() => console.log("✅ MongoDB connected"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// Auth Routes
app.use("/api/auth", authRoutes);
app.use("/api/funds", authMiddleware, fundRoutes);
app.use("/api/portfolio", authMiddleware, portfolioRoutes);


app.get("/api/protected", authMiddleware, (req, res) => {
  console.log("Loaded JWT_SECRET in route:", process.env.JWT_SECRET);
  res.json({
    success: true,
    message: "You have access",
    userId: req.user.id
  });
});

updateNavJob.start();

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));