import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import treeRoutes from "./routes/treeRoutes.js";

import { protect, adminOnly } from "./middleware/authMiddleware.js";
import startCron from "./cron.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/auth", authRoutes);
app.use("/api/users", protect, userRoutes);
app.use("/api/admin", protect, adminOnly, adminRoutes);
app.use("/api/tree", protect, treeRoutes);

// HEALTH
app.get("/", (req, res) => res.send("API Running..."));

// 404
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// DB + Server + Cron
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

    // START CRON
    startCron();
  })
  .catch(err => console.log(err));