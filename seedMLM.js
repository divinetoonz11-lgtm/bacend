import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import User from "./models/User.js";

dotenv.config();

await mongoose.connect(process.env.MONGO_URI);
console.log("✅ MongoDB Connected");

// PASSWORDS
const companyPassword = await bcrypt.hash("TempPass123", 10);
const inderPassword = await bcrypt.hash("Tanvi@2910", 10);

// OPTIONS
const packageOptions = [5000, 10000, 25000];
const propertyOptions = [100000, 500000, 1000000];
const randomChoice = arr => arr[Math.floor(Math.random() * arr.length)];

// CLEAR DB
await User.deleteMany();

// ========================
// COMPANY (AUTO ID)
// ========================
const company = await User.create({
  name: "Company",
  email: "company@test.com",
  referralId: "CMP" + Date.now(),
  sponsorId: null,
  password: companyPassword,
  role: "admin",
  activation_status: "active"
});

// ========================
// INDER ROOT USER
// ========================
const inder = await User.create({
  name: "Inder",
  email: "inder.ambalika@gmail.com",
  referralId: "INDER001",
  sponsorId: company.referralId,
  password: inderPassword,
  packageAmount: 25000,
  propertyAmount: 500000,
  propertyType: "company",
  activation_status: "active",
  role: "user",
  leftBusiness: 25000,
  rightBusiness: 25000,
  directCount: 0
});

console.log("✅ Root Ready");

// ========================
// MLM TREE
// ========================
const totalLevels = 8;
let previousLevel = [inder];

for (let level = 1; level <= totalLevels; level++) {

  let currentLevel = [];

  for (let parent of previousLevel) {

    for (let i = 0; i < 2; i++) {

      const side = i === 0 ? "left" : "right";

      const isProperty = Math.random() < 0.5;
      const isActive = Math.random() > 0.1;

      const packageAmount = randomChoice(packageOptions);
      const propertyAmount = isProperty ? randomChoice(propertyOptions) : 0;

      const propertyType = propertyAmount
        ? (Math.random() < 0.5 ? "company" : "rental")
        : null;

      const newUser = await User.create({
        name: `User_L${level}_${side}_${parent.referralId}`,
        email: `user_${Date.now()}_${Math.random()}@test.com`,
        password: await bcrypt.hash("User@123", 10),

        referralId: "USR" + Date.now() + Math.floor(Math.random() * 1000),
        sponsorId: parent.referralId,

        packageAmount,
        propertyAmount,
        propertyType,

        wallet_balance: 0,
        totalIncome: 0,
        directIncome: 0,
        binaryIncome: 0,
        levelIncome: 0,
        roiIncome: 0,
        royaltyIncome: 0,

        leftBusiness: packageAmount,
        rightBusiness: packageAmount,

        activation_status: isActive ? "active" : "inactive",
        role: "user",
        directCount: 0
      });

      // ✅ REAL DIRECT COUNT INCREMENT
      await User.updateOne(
        { referralId: parent.referralId },
        { $inc: { directCount: 1 } }
      );

      currentLevel.push(newUser);

      if (side === "left" && !parent.leftUser) parent.leftUser = newUser.referralId;
      if (side === "right" && !parent.rightUser) parent.rightUser = newUser.referralId;

      await parent.save();
    }
  }

  previousLevel = currentLevel;
}

console.log("✅ MLM Tree Ready (REAL DIRECT)");
process.exit();