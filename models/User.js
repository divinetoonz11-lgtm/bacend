import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String },

  // MLM
  referralId: String,
  sponsorId: String,
  leftUser: { type: String, default: null },
  rightUser: { type: String, default: null },

  // ✅ DIRECT COUNT (important)
  directCount: { type: Number, default: 0 },

  // ✅ BINARY BUSINESS
  leftBusiness: { type: Number, default: 0 },
  rightBusiness: { type: Number, default: 0 },

  // Wallet
  wallet_balance: { type: Number, default: 0 },

  // ✅ DAILY TRACKING (capping ke liye)
  todayIncome: { type: Number, default: 0 },
  lastIncomeDate: { type: Date },

  // Income
  totalIncome: { type: Number, default: 0 },
  directIncome: { type: Number, default: 0 },
  binaryIncome: { type: Number, default: 0 },
  levelIncome: { type: Number, default: 0 },
  roiIncome: { type: Number, default: 0 },
  royaltyIncome: { type: Number, default: 0 },

  // Team
  teamCount: { type: Number, default: 0 },
  activeTeam: { type: Number, default: 0 },

  // Package
  packageAmount: { type: Number, default: 0 },

  // Property
  propertyAmount: { type: Number, default: 0 },

  // ✅ WITHDRAWAL CONTROL
  totalWithdraw: { type: Number, default: 0 },

  // Status
  activation_status: { type: String, default: "inactive" },
  role: { type: String, default: "user" }

}, { timestamps: true });

export default mongoose.model("User", userSchema);