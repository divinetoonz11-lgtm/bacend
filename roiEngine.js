import User from "./models/User.js";
import { giveROI, givePropertyBinary } from "./mlmEngine.js";

// 🔥 ROI RUN (daily)
export const runROI = async () => {
  try {
    const users = await User.find({ propertyAmount: { $gt: 0 } });

    for (let user of users) {

      // ❗ joining package compulsory
      if (user.packageAmount <= 0) continue;

      // ❗ max return check
      let maxReturn = 0;

      if (user.propertyType === "company") {
        maxReturn = user.propertyAmount * 2; // 2X
      } else {
        maxReturn = user.propertyAmount * 1; // 1X
      }

      if (user.roiIncome >= maxReturn) continue;

      // 🔥 ROI %
      let roiPercent = 0;

      if (user.propertyType === "company") {
        roiPercent = 0.04; // 4%
      } else {
        roiPercent = 0.02; // 2%
      }

      const roi = user.propertyAmount * roiPercent;

      // ✅ user ROI
      await giveROI(user, roi);

      // 🔥 MLM distribution (6% / 3%)
      const mlmPercent =
        user.propertyType === "company" ? 0.02 : 0.01;

      const mlmIncome = user.propertyAmount * mlmPercent;

      await givePropertyBinary(user);

    }

    console.log("✅ ROI + Property MLM Distributed");

  } catch (err) {
    console.log("ROI Error:", err);
  }
};