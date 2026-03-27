import { runROI } from "./roiEngine.js";
import User from "./models/User.js";

// 🔥 DAILY RESET (capping reset)
const resetDailyIncome = async () => {
  const users = await User.find();

  for (let user of users) {
    user.todayIncome = 0;
    user.lastIncomeDate = new Date();
    await user.save();
  }

  console.log("✅ Daily income reset");
};

// 🔥 START CRON
const startCron = () => {
  console.log("🚀 Cron Started");

  // ⏰ हर 24 घंटे (daily)
  setInterval(async () => {
    console.log("⏳ Running Daily Jobs...");

    await runROI();           // ROI + MLM
    await resetDailyIncome(); // capping reset

  }, 24 * 60 * 60 * 1000); // 24 hours
};

export default startCron;