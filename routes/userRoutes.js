import express from "express";
import {
  getUsers,
  updateUser,
  deleteUser,
  blockUser,
  activateUser,
  runMonthlyRoyalty
} from "../controllers/userController.js";

const router = express.Router();

// ========================
// User Routes (Protected)
// ========================

// Get all users
router.get("/", getUsers);

// Update user
router.put("/:id", updateUser);

// Delete user
router.delete("/:id", deleteUser);

// Block / Unblock user
router.patch("/:id/block", blockUser);

// ========================
// MLM Routes
// ========================

// Activate user
router.post("/activate", activateUser);

// Monthly royalty
router.post("/royalty", runMonthlyRoyalty);

export default router;