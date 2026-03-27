import User from "../models/User.js";
import {
  giveDirect,
  giveBinary,
  giveLevel,
  checkRewards,
  giveROI,
  giveRoyalty
} from "../mlmEngine.js";

// ========================
// AUTH
// ========================
export const loginUser = async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: "Login error" });
  }
};

export const registerUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.json({ success: true, user });
  } catch (err) {
    res.status(500).json({ message: "Registration error" });
  }
};

// ========================
// USERS CRUD
// ========================
export const getUsers = async (req, res) => {
  try {
    const users = await User.find().select('-sponsorId -leftUser -rightUser');
    res.json({ users });
  } catch (err) {
    res.status(500).json({ message: "Error fetching users" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Error updating user" });
  }
};

export const deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ message: "Error deleting user" });
  }
};

export const blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    user.isBlocked = req.body.isBlocked;
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Error updating status" });
  }
};

// ========================
// MLM LOGIC
// ========================
export const activateUser = async (req, res) => {
  try {
    const { userId, packageAmount, propertyType, propertyAmount } = req.body;

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });

    user.packageAmount = packageAmount;
    user.activation_status = "active";

    if (propertyAmount && propertyType) {
      user.propertyAmount = propertyAmount;
      user.propertyType = propertyType;
    }

    await user.save();

    if (user.sponsorId) {
      await giveDirect(user.sponsorId, packageAmount);
      await giveLevel(user._id, packageAmount);
    }

    await giveBinary(user);
    await checkRewards(user);
    await giveROI(user);

    res.json({ message: "User activated & MLM applied", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Activation error" });
  }
};

export const runMonthlyRoyalty = async (req, res) => {
  try {
    const users = await User.find();
    let totalBusiness = 0;

    users.forEach(u => {
      totalBusiness += u.packageAmount || 0;
    });

    await giveRoyalty(totalBusiness);

    res.json({ message: "Monthly royalty distributed" });
  } catch (err) {
    res.status(500).json({ message: "Royalty error" });
  }
};