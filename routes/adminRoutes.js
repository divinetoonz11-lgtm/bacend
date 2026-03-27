import express from "express";
import User from "../models/User.js";

const router = express.Router();

// ================= USERS LIST =================
router.get("/users-roi", async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 }).lean();
    res.json({ users });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error fetching users" });
  }
});

// ================= DASHBOARD =================
router.get("/dashboard", async (req, res) => {
  try {
    const users = await User.find().lean();
    const num = (val) => Number(val) || 0;

    const totalUsers = users.length;
    const activeUsers = users.filter(u => u.activation_status === "active").length;

    const totalPackageAmount = users.reduce((sum, u) => sum + num(u.packageAmount), 0);
    const totalPackageCount = users.filter(u => num(u.packageAmount) > 0).length;

    const totalPropertyAmount = users.reduce((sum, u) => sum + num(u.propertyAmount), 0);
    const totalPropertyCount = users.filter(u => num(u.propertyAmount) > 0).length;

    const totalWallet = users.reduce((sum, u) => sum + num(u.wallet_balance), 0);
    const totalWithdraw = users.reduce((sum, u) => sum + num(u.totalWithdraw), 0);

    const roiIncome = users.reduce((sum, u) => sum + num(u.roiIncome), 0);
    const directIncome = users.reduce((sum, u) => sum + num(u.directIncome), 0);
    const binaryIncome = users.reduce((sum, u) => sum + num(u.binaryIncome), 0);
    const totalIncome = users.reduce((sum, u) => sum + num(u.totalIncome), 0);

    const monthlyMap = {};
    users.forEach(u => {
      const date = new Date(u.createdAt);
      const month = date.toLocaleString("default", { month: "short" });

      if (!monthlyMap[month]) {
        monthlyMap[month] = { month, revenue: 0, users: 0 };
      }

      monthlyMap[month].revenue += num(u.packageAmount);
      monthlyMap[month].users += 1;
    });

    const monthlyGrowthData = Object.values(monthlyMap);

    const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const weeklyMap = {};

    users.forEach(u => {
      const day = days[new Date(u.createdAt).getDay()];
      weeklyMap[day] = (weeklyMap[day] || 0) + 1;
    });

    const dailyJoiningData = Object.keys(weeklyMap).map(d => ({
      name: d,
      joins: weeklyMap[d]
    }));

    res.json({
      totalUsers,
      activeUsers,
      totalPackageCount,
      totalPackageAmount,
      totalPropertyCount,
      totalPropertyAmount,
      totalWithdraw,
      totalWallet,
      roiIncome,
      directIncome,
      binaryIncome,
      totalIncome,
      monthlyGrowthData,
      dailyJoiningData
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Dashboard Error" });
  }
});

// ================= UPDATE USER =================
router.put("/users/:id", async (req, res) => {
  try {
    if (!req.params.id) {
      return res.status(400).json({ message: "User ID required" });
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updated);

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Update failed" });
  }
});

// ================= DELETE USER =================
router.delete("/users/:id", async (req, res) => {
  try {
    if (!req.params.id) {
      return res.status(400).json({ message: "User ID required" });
    }

    await User.findByIdAndDelete(req.params.id);

    res.json({ message: "User deleted" });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Delete failed" });
  }
});

// ================= MLM TREE (FINAL FIXED) =================
router.get("/mlm-tree", async (req, res) => {
  try {
    const users = await User.find().lean();

    const userMap = {};

    // 🔹 referralId base mapping (IMPORTANT)
    users.forEach(u => {
      userMap[u.referralId] = {
        _id: u._id,
        referralId: u.referralId,
        name: u.name,
        activation_status: u.activation_status,
        packageAmount: u.packageAmount || 0,
        wallet_balance: u.wallet_balance || 0,
        directIncome: u.directIncome || 0,
        binaryIncome: u.binaryIncome || 0,
        leftPV: u.leftBusiness || 0,
        rightPV: u.rightBusiness || 0,
        children: [null, null]
      };
    });

    const root = [];

    // 🔹 build tree (left/right based)
    users.forEach(u => {
      const node = userMap[u.referralId];
      if (!node) return;

      // LEFT CHILD
      if (u.leftUser && userMap[u.leftUser]) {
        node.children[0] = userMap[u.leftUser];
      }

      // RIGHT CHILD
      if (u.rightUser && userMap[u.rightUser]) {
        node.children[1] = userMap[u.rightUser];
      }

      // ROOT detection
      if (!u.sponsorId || !userMap[u.sponsorId]) {
        root.push(node);
      }
    });

    console.log("TREE ROOTS:", root.length);

    res.json({ tree: root });

  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "MLM Tree Error" });
  }
});

export default router;