import User from "./models/User.js";

// ========================
// CAPPING
// ========================
const getCapping = (user) => {
  if (user.packageAmount <= 5000) return 1000;
  if (user.packageAmount <= 10000) return 5000;
  if (user.packageAmount <= 25000) return 10000;
  if (user.packageAmount <= 50000) return 25000;
  return 50000;
};

// ========================
// DAILY RESET
// ========================
const resetDaily = (user) => {
  const today = new Date().toDateString();
  const last = user.lastIncomeDate ? new Date(user.lastIncomeDate).toDateString() : null;
  if (today !== last) {
    user.todayIncome = 0;
    user.lastIncomeDate = new Date();
  }
};

// ========================
// ADD INCOME
// ========================
const addIncome = (user, amount, type, skipCapping = false) => {
  resetDaily(user);
  const cap = getCapping(user);

  let given = amount;
  let lost = 0;

  if (!skipCapping && user.todayIncome + amount > cap) {
    given = Math.max(0, cap - user.todayIncome);
    lost = amount - given;
  }

  if (given <= 0) {
    user.cappingLoss = (user.cappingLoss || 0) + amount;
    return false;
  }

  user.wallet_balance += given;
  user.totalIncome += given;

  if (!skipCapping) user.todayIncome += given;

  switch (type) {
    case "direct": user.directIncome += given; break;
    case "binary": user.binaryIncome += given; break;
    case "level": user.levelIncome += given; break;
    case "roi": user.roiIncome += given; break;
    case "royalty": user.royaltyIncome += given; break;
  }

  return true;
};

// ========================
// DIRECT INCOME
// ========================
export const giveDirect = async (sponsorId, amount, plan = "joining") => {
  const sponsor = await User.findOne({ referralId: sponsorId });
  if (!sponsor || sponsor.activation_status !== "active") return;

  const income = plan === "property" ? amount * 0.05 : amount * 0.4;
  addIncome(sponsor, income, "direct");

  sponsor.directCount += 1;
  sponsor.leftBusiness += amount;
  sponsor.rightBusiness += amount;

  await sponsor.save();
};

// ========================
// BINARY INCOME
// ========================
export const giveBinary = async (user, plan = "joining") => {
  if (user.directCount < 2) return;
  if (user.activation_status !== "active") return;

  let left = user.leftBusiness || 0;
  let right = user.rightBusiness || 0;
  let pair = 0;

  if (left >= right * 2) {
    pair = right;
    user.leftBusiness -= right * 2;
    user.rightBusiness = 0;
  } 
  else if (right >= left * 2) {
    pair = left;
    user.rightBusiness -= left * 2;
    user.leftBusiness = 0;
  } 
  else return;

  const percent = plan === "property" ? 0.06 : 0.2;
  const income = pair * percent;

  const ok = addIncome(user, income, "binary");
  if (!ok) return;

  await user.save();
};

// ========================
// LEVEL REQUIREMENTS
// ========================
const levelRequirements = [
  { direct: 2, designation: "Starter" },
  { direct: 2, designation: "Team Builder" },
  { direct: 2, designation: "Team Builder" },
  { direct: 2, designation: "Senior Builder" },
  { direct: 3, designation: "Senior Builder" },
  { direct: 3, designation: "Area Leader" },
  { direct: 4, designation: "Area Leader" },
  { direct: 4, designation: "Regional Leader" },
  { direct: 5, designation: "Regional Leader" },
  { direct: 5, designation: "Master Leader" },
  { direct: 6, designation: "Master Leader" },
  { direct: 6, designation: "Global Leader" },
  { direct: 7, designation: "Global Leader" },
  { direct: 7, designation: "Director" },
  { direct: 8, designation: "Director" },
  { direct: 8, designation: "Executive Director" },
  { direct: 9, designation: "Executive Director" },
  { direct: 9, designation: "Senior Executive Director" },
  { direct: 10, designation: "Senior Executive Director" },
  { direct: 10, designation: "Top Leader" }
];

// ========================
// LEVEL INCOME
// ========================
export const giveLevel = async (userId, totalAmount) => {
  let current = await User.findById(userId);
  if (!current) return;

  const perLevel = totalAmount / 20;

  for (let i = 0; i < 20; i++) {
    if (!current.sponsorId) break;

    const sponsor = await User.findOne({ referralId: current.sponsorId });
    if (!sponsor) break;

    if (sponsor.activation_status !== "active") {
      current = sponsor;
      continue;
    }

    if ((sponsor.directCount || 0) < levelRequirements[i].direct || sponsor.designation !== levelRequirements[i].designation) {
      current = sponsor;
      continue;
    }

    const left = sponsor.leftBusiness || 0;
    const right = sponsor.rightBusiness || 0;
    const validBinary = (left >= right * 2) || (right >= left * 2);
    if (!validBinary) {
      current = sponsor;
      continue;
    }

    const ok = addIncome(sponsor, perLevel, "level");
    if (!ok) break;

    await sponsor.save();
    current = sponsor;
  }
};

// ========================
// ROI
// ========================
export const giveROI = async (user, amount) => {
  if (!user || user.activation_status !== "active") return;

  addIncome(user, amount, "roi");

  const levelPool = user.propertyType === "company"
    ? user.propertyAmount * 0.01
    : user.propertyAmount * 0.02;

  await giveLevel(user._id, levelPool);

  await user.save();
};

// ========================
// PROPERTY BINARY (FIX FOR YOUR ERROR)
// ========================
export const givePropertyBinary = async (user) => {
  await giveBinary(user, "property");
};

// ========================
// ROYALTY
// ========================
export const giveRoyalty = async (totalTurnover) => {
  const pool = totalTurnover * 0.02;

  const users = await User.find({
    levelCount: { $gte: 20 },
    activation_status: "active"
  });

  const qualified = [];

  for (let user of users) {
    const left = user.leftBusiness || 0;
    const right = user.rightBusiness || 0;
    const weak = Math.min(left, right);
    const total = left + right;

    if (weak >= total * 0.1) {
      qualified.push(user);
    }
  }

  if (qualified.length === 0) return;

  const share = pool / qualified.length;

  for (let user of qualified) {
    addIncome(user, share, "royalty", true);
    await user.save();
  }
};

// ========================
// REWARDS
// ========================
export const checkRewards = async (user) => {
  const rewards = [
    { pair: 20, reward: 1000 },
    { pair: 50, reward: 5000 },
    { pair: 100, reward: 20000 },
    { pair: 500, reward: 100000 },
  ];

  for (let r of rewards) {
    if (user.totalPair >= r.pair && !user[`reward_${r.pair}`]) {
      user.wallet_balance += r.reward;
      user[`reward_${r.pair}`] = true;
    }
  }

  await user.save();
};