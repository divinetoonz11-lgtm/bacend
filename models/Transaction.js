import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema({

  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  type: String, // deposit / withdraw / income
  amount: Number,
  status: { type: String, default: "pending" },

  remark: String

}, { timestamps: true });

export default mongoose.model("Transaction", transactionSchema);