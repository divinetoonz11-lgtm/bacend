import express from "express";
import { loginUser, registerUser, checkSponsor } from "../controllers/authController.js";

const router = express.Router();

// Auth Routes
router.post("/signup", registerUser);
router.post("/login", loginUser);

// 🔥 ADD THIS LINE (IMPORTANT)
router.get("/check-sponsor/:id", checkSponsor);

export default router;