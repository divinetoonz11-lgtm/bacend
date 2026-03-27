import mongoose from "mongoose";

const incomeSchema = new mongoose.Schema({

  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  type: String, // direct / binary / level / roi / royalty
  amount: Number,
  sourceUser: String

}, { timestamps: true });

export default mongoose.model("Income", incomeSchema);