import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";
import {
  giveDirect,
  giveBinary,
  checkRewards,
  giveROI,
  giveRoyalty
} from "./mlmEngine.js";

dotenv.config();

// ========================
// DB CONNECT
// ========================
await mongoose.connect(process.env.MONGO_URI);
console.log("✅ DB Connected");

// ========================
// FETCH ACTIVE USERS
// ========================
const users = await User.find({ activation_status: "active" });
console.log(`🔥 Total Active Users: ${users.length}`);

// ========================
// STEP 1: DIRECT ONLY
// ========================
console.log("⚡ STEP 1: DIRECT INCOME");

for (const user of users) {
  if (user.sponsorId) {

    const isProperty = user.propertyAmount > 0;

    await giveDirect(
      user.sponsorId,
      user.packageAmount,
      isProperty ? "property" : "joining"
    );
  }
}

// ========================
// STEP 2: OTHER INCOME
// ========================
console.log("⚡ STEP 2: BINARY + ROI + REWARD");

let totalBusiness = 0;

for (const user of users) {

  const isProperty = user.propertyAmount > 0;

  totalBusiness += user.packageAmount || 0;

  // BINARY
  await giveBinary(
    user,
    isProperty ? "property" : "joining"
  );

  // ROI + LEVEL
  await giveROI(user);

  // REWARD
  await checkRewards(user);
}

console.log("✅ MLM + ROI DONE");

// ========================
// STEP 3: ROYALTY
// ========================
console.log("⚡ STEP 3: ROYALTY");

await giveRoyalty(totalBusiness);

console.log("👑 ROYALTY DISTRIBUTED");

// ========================
// FULL USER REPORT
// ========================
const allUsers = await User.find().sort({ totalIncome: -1 });

console.log("📊 FULL USER REPORT");

allUsers.forEach(u => {
  console.log({
    name: u.name,
    totalIncome: u.totalIncome,
    direct: u.directIncome,
    binary: u.binaryIncome,
    level: u.levelIncome,
    roi: u.roiIncome,
    royalty: u.royaltyIncome,
    wallet: u.wallet_balance,
    cappingLoss: u.cappingLoss || 0
  });
});

// ========================
// COMPANY SUMMARY
// ========================
let totalPayout = 0;
let totalDirect = 0;
let totalBinary = 0;
let totalLevel = 0;
let totalROI = 0;
let totalRoyalty = 0;
let totalCappingLoss = 0;

allUsers.forEach(u => {
  totalPayout += u.totalIncome || 0;
  totalDirect += u.directIncome || 0;
  totalBinary += u.binaryIncome || 0;
  totalLevel += u.levelIncome || 0;
  totalROI += u.roiIncome || 0;
  totalRoyalty += u.royaltyIncome || 0;
  totalCappingLoss += u.cappingLoss || 0;
});

console.log("📊 COMPANY SUMMARY");

console.log({
  totalBusiness,
  totalPayout,
  profit: totalBusiness - totalPayout,

  breakdown: {
    direct: totalDirect,
    binary: totalBinary,
    level: totalLevel,
    roi: totalROI,
    royalty: totalRoyalty
  },

  cappingLoss: totalCappingLoss
});

// ========================
// DONE
// ========================
console.log("✅ ALL DONE");

process.exit();