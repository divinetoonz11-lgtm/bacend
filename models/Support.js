import mongoose from "mongoose";

const supportSchema = new mongoose.Schema({

  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },

  subject: String,
  message: String,
  status: { type: String, default: "open" }

}, { timestamps: true });

export default mongoose.model("Support", supportSchema);