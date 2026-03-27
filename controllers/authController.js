import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// ================= TOKEN GENERATE =================
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });
};

// ================= REGISTER =================
export const registerUser = async (req, res) => {
  try {
    let { name, email, password, phone, address, country, sponsorId, position } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ success: false, message: "Name, Email and Password required" });
    }

    email = email.toLowerCase().trim();

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const referralId = "NE" + Date.now();

    let sponsor = null;
    if (sponsorId) {
      sponsor = await User.findOne({
        referralId: { $regex: new RegExp(`^${sponsorId}$`, "i") }
      });
      if (!sponsor) {
        return res.status(400).json({ success: false, message: "Invalid Sponsor ID" });
      }
    }

    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      phone,
      address,
      country,
      referralId,
      sponsorId: sponsor ? sponsor.referralId : null,
      position: position || "left",
      role: "user",
      activation_status: "active",
    });

    res.status(201).json({ success: true, user: newUser });

  } catch (err) {
    console.log("❌ Register Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ================= LOGIN =================
export const loginUser = async (req, res) => {
  try {
    let { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: "Email and password required" });
    }

    email = email.toLowerCase().trim();
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid credentials" });
    }

    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      token,
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        referralId: user.referralId,
        role: user.role
      }
    });

  } catch (err) {
    console.log("❌ Login Error:", err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

// ================= CHECK SPONSOR =================
export const checkSponsor = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOne({
      referralId: { $regex: new RegExp(`^${id}$`, "i") }
    });

    if (!user) {
      return res.status(404).json({ success: false });
    }

    res.status(200).json({ success: true, user });

  } catch (err) {
    console.log("❌ Sponsor Check Error:", err);
    res.status(500).json({ success: false });
  }
};