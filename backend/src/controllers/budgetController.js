const mongoose = require("mongoose");
const Budget = require("../models/Budget");
const Transaction = require("../models/Transaction");

const recalculateSpent = async (userId, categoryId, month, year) => {
  const categoryObjectId = new mongoose.Types.ObjectId(categoryId);
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));

  const result = await Transaction.aggregate([
    {
      $match: {
        userId,
        categoryId: categoryObjectId,
        type: "EXPENSE",
        transactionDate: { $gte: start, $lt: end }
      }
    },
    { $group: { _id: null, total: { $sum: "$amount" } } }
  ]);

  return result[0]?.total || 0;
};

const setBudget = async (req, res, next) => {
  try {
    const { categoryId, month, year, limitAmount } = req.body;

    if (!categoryId || !month || !year || limitAmount === undefined) {
      return res.status(400).json({ message: "categoryId, month, year, limitAmount are required" });
    }

    const spentAmount = await recalculateSpent(req.user._id, categoryId, Number(month), Number(year));

    const budget = await Budget.findOneAndUpdate(
      { userId: req.user._id, categoryId, month: Number(month), year: Number(year) },
      { limitAmount, spentAmount },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    return res.status(201).json({ message: "Budget set successfully", budget });
  } catch (error) {
    next(error);
  }
};

const getBudgets = async (req, res, next) => {
  try {
    const { month, year } = req.query;
    const filter = { userId: req.user._id };

    if (month) filter.month = Number(month);
    if (year) filter.year = Number(year);

    const budgets = await Budget.find(filter).populate("categoryId", "name type").sort({ year: -1, month: -1 });

    const refreshed = await Promise.all(
      budgets.map(async (budget) => {
        const spent = await recalculateSpent(req.user._id, budget.categoryId._id, budget.month, budget.year);
        if (spent !== budget.spentAmount) {
          budget.spentAmount = spent;
          await budget.save();
        }
        return budget;
      })
    );

    return res.status(200).json({ count: refreshed.length, budgets: refreshed });
  } catch (error) {
    next(error);
  }
};

const updateBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, userId: req.user._id });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    if (req.body.limitAmount !== undefined) {
      budget.limitAmount = req.body.limitAmount;
    }

    await budget.save();
    return res.status(200).json({ message: "Budget updated", budget });
  } catch (error) {
    next(error);
  }
};

const deleteBudget = async (req, res, next) => {
  try {
    const budget = await Budget.findOne({ _id: req.params.id, userId: req.user._id });

    if (!budget) {
      return res.status(404).json({ message: "Budget not found" });
    }

    await budget.deleteOne();
    return res.status(200).json({ message: "Budget deleted" });
  } catch (error) {
    next(error);
  }
};

const budgetStatusSummary = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.query.month || now.getUTCMonth() + 1);
    const year = Number(req.query.year || now.getUTCFullYear());

    const budgets = await Budget.find({ userId: req.user._id, month, year }).populate("categoryId", "name");

    const summary = await Promise.all(
      budgets.map(async (budget) => {
      const spent = await recalculateSpent(req.user._id, budget.categoryId._id, budget.month, budget.year);
      if (spent !== budget.spentAmount) {
        budget.spentAmount = spent;
        await budget.save();
      }
      const remaining = budget.limitAmount - budget.spentAmount;
      const usagePercent = budget.limitAmount > 0 ? (budget.spentAmount / budget.limitAmount) * 100 : 0;
      return {
        id: budget._id,
        category: budget.categoryId,
        month: budget.month,
        year: budget.year,
        limitAmount: budget.limitAmount,
        spentAmount: budget.spentAmount,
        remaining,
        usagePercent: Number(usagePercent.toFixed(2)),
        status: budget.spentAmount > budget.limitAmount ? "OVER_LIMIT" : "WITHIN_LIMIT"
      };
    })
    );

    return res.status(200).json({ month, year, count: summary.length, summary });
  } catch (error) {
    next(error);
  }
};

module.exports = { setBudget, getBudgets, updateBudget, deleteBudget, budgetStatusSummary };
