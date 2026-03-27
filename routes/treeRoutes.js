import express from "express";
import User from "../models/User.js";

const router = express.Router();

// ================= LEVEL =================
function calculateLevel(user) {
  const left = user.leftBusiness || 0;
  const right = user.rightBusiness || 0;
  const weak = Math.min(left, right);

  if (weak >= 1000000) return 10;
  if (weak >= 500000) return 9;
  if (weak >= 200000) return 8;
  if (weak >= 100000) return 7;
  if (weak >= 50000) return 6;
  if (weak >= 20000) return 5;
  if (weak >= 10000) return 4;
  if (weak >= 5000) return 3;
  if (weak >= 2000) return 2;
  if (weak >= 500) return 1;
  return 0;
}

// ================= TREE BUILDER =================
function buildTree(users, maxLevels = 4) {
  const map = {};

  // 🔹 create node map
  users.forEach(u => {
    map[u.referralId] = {
      _id: u._id,
      referralId: u.referralId,
      name: u.name,
      activation_status: u.activation_status,
      level: calculateLevel(u),
      children: [null, null]
    };
  });

  let root = null;

  // 🔹 build relations
  users.forEach(u => {
    const node = map[u.referralId];

    if (u.leftUser && map[u.leftUser]) {
      node.children[0] = map[u.leftUser];
    }

    if (u.rightUser && map[u.rightUser]) {
      node.children[1] = map[u.rightUser];
    }

    // 🔥 ROOT FIX (always pick one root)
    if (!u.sponsorId) {
      root = node;
    }
  });

  // अगर root नहीं मिला तो first user को root बना दो
  if (!root && users.length > 0) {
    root = map[users[0].referralId];
  }

  // 🔹 fill placeholders (1:2:4 structure)
  function fill(node, depth = 1) {
    if (!node || depth > maxLevels) return;

    if (!node.children[0]) {
      node.children[0] = {
        referralId: "----",
        name: "Empty",
        activation_status: "inactive",
        children: [null, null]
      };
    }

    if (!node.children[1]) {
      node.children[1] = {
        referralId: "----",
        name: "Empty",
        activation_status: "inactive",
        children: [null, null]
      };
    }

    fill(node.children[0], depth + 1);
    fill(node.children[1], depth + 1);
  }

  fill(root);

  return [root]; // हमेशा tree दिखे
}

// ================= MLM TREE =================
router.get("/mlm-tree", async (req, res) => {
  try {
    const users = await User.find().lean();

    console.log("TOTAL USERS:", users.length);

    const tree = buildTree(users, 4);

    console.log("TREE READY");

    res.json({ tree });

  } catch (err) {
    console.error("MLM Tree Error:", err);
    res.status(500).json({ message: "MLM Tree Error" });
  }
});

export default router;