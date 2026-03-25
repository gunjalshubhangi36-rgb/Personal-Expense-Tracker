const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    amount: { type: Number, required: true, min: 0 },
    type: { type: String, enum: ["INCOME", "EXPENSE"], required: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: "Category", required: true },
    paymentMode: {
      type: String,
      enum: ["CASH", "CARD", "UPI", "BANK"],
      default: "UPI"
    },
    transactionDate: { type: Date, required: true },
    note: { type: String, default: "" },
    receiptImage: { type: String, default: "" },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

transactionSchema.index({ userId: 1, transactionDate: -1 });

module.exports = mongoose.model("Transaction", transactionSchema);
