import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./models/User.js";

dotenv.config();
await mongoose.connect(process.env.MONGO_URI);

// 🔥 RANDOM
const rand = (min, max) => Math.floor(Math.random() * (max - min) + min);

// 🔥 PASSWORD
const password = "Rahul@0786";

// 🔥 STEP 1: CREATE 15 TREE USERS
const baseUsers = [];

for (let i = 1; i <= 15; i++) {
  baseUsers.push({
    name: `User ${i}`,
    email: `tree${i}@test.com`,
    password,
    referralId: `nextera${String(i).padStart(3, "0")}`,
    packageAmount: rand(10000, 25000),
    propertyAmount: rand(100000, 500000),
    activation_status: "active"
  });
}

const createdBase = await User.insertMany(baseUsers);

// 🔗 TREE LINK (1:2:4:8)
for (let i = 0; i < createdBase.length; i++) {
  const parentIndex = Math.floor((i - 1) / 2);

  if (parentIndex >= 0) {
    createdBase[i].sponsorId = createdBase[parentIndex].referralId;
    await createdBase[i].save();
  }
}

// 🔥 STEP 2: CREATE 300 USERS UNDER TREE
const allUsers = [];

// sponsor list = tree users
const sponsors = createdBase;

for (let i = 1; i <= 300; i++) {

  const sponsor = sponsors[Math.floor(Math.random() * sponsors.length)];

  allUsers.push({
    name: `Member ${i}`,
    email: `user${i}@test.com`,
    password,

    referralId: `MEM${1000 + i}`,
    sponsorId: sponsor.referralId,

    packageAmount: rand(10000, 25000),
    propertyAmount: rand(100000, 500000),

    wallet_balance: rand(1000, 10000),
    totalIncome: rand(500, 5000),

    activation_status: i % 2 === 0 ? "active" : "inactive"
  });
}

await User.insertMany(allUsers);

console.log("✅ FULL MLM STRUCTURE CREATED");
process.exit();