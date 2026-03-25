const User = require("../models/User");
const Transaction = require("../models/Transaction");

const buildDateRange = (month, year) => {
  const start = new Date(Date.UTC(year, month - 1, 1));
  const end = new Date(Date.UTC(year, month, 1));
  return { start, end };
};

const dashboardSummary = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const totals = await Transaction.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" }
        }
      }
    ]);

    const totalIncome = totals.find((i) => i._id === "INCOME")?.total || 0;
    const totalExpense = totals.find((i) => i._id === "EXPENSE")?.total || 0;

    const latestTransactions = await Transaction.find({ userId })
      .sort({ transactionDate: -1 })
      .limit(5)
      .populate("categoryId", "name type");

    return res.status(200).json({
      totalIncome,
      totalExpense,
      savings: totalIncome - totalExpense,
      latestTransactions
    });
  } catch (error) {
    next(error);
  }
};

const monthlyReport = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.query.month || now.getUTCMonth() + 1);
    const year = Number(req.query.year || now.getUTCFullYear());

    const { start, end } = buildDateRange(month, year);

    const report = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          transactionDate: { $gte: start, $lt: end }
        }
      },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" }
        }
      }
    ]);

    const totalIncome = report.find((r) => r._id === "INCOME")?.total || 0;
    const totalExpense = report.find((r) => r._id === "EXPENSE")?.total || 0;

    return res.status(200).json({
      month,
      year,
      totalIncome,
      totalExpense,
      savings: totalIncome - totalExpense
    });
  } catch (error) {
    next(error);
  }
};

const categoryWiseExpenseReport = async (req, res, next) => {
  try {
    const now = new Date();
    const month = Number(req.query.month || now.getUTCMonth() + 1);
    const year = Number(req.query.year || now.getUTCFullYear());

    const { start, end } = buildDateRange(month, year);

    const report = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: "EXPENSE",
          transactionDate: { $gte: start, $lt: end }
        }
      },
      {
        $lookup: {
          from: "categories",
          localField: "categoryId",
          foreignField: "_id",
          as: "category"
        }
      },
      { $unwind: "$category" },
      {
        $group: {
          _id: "$category.name",
          totalExpense: { $sum: "$amount" }
        }
      },
      { $sort: { totalExpense: -1 } }
    ]);

    return res.status(200).json({ month, year, report });
  } catch (error) {
    next(error);
  }
};

const incomeVsExpenseTrend = async (req, res, next) => {
  try {
    const year = Number(req.query.year || new Date().getUTCFullYear());

    const trend = await Transaction.aggregate([
      {
        $match: {
          userId: req.user._id,
          transactionDate: {
            $gte: new Date(Date.UTC(year, 0, 1)),
            $lt: new Date(Date.UTC(year + 1, 0, 1))
          }
        }
      },
      {
        $group: {
          _id: {
            month: { $month: "$transactionDate" },
            type: "$type"
          },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.month": 1 } }
    ]);

    const result = Array.from({ length: 12 }, (_, idx) => ({
      month: idx + 1,
      income: 0,
      expense: 0
    }));

    trend.forEach((entry) => {
      const monthIndex = entry._id.month - 1;
      if (entry._id.type === "INCOME") {
        result[monthIndex].income = entry.total;
      } else {
        result[monthIndex].expense = entry.total;
      }
    });

    return res.status(200).json({ year, trend: result });
  } catch (error) {
    next(error);
  }
};

const platformAnalyticsSummary = async (req, res, next) => {
  try {
    const [userCount, transactionCount, financial] = await Promise.all([
      User.countDocuments(),
      Transaction.countDocuments(),
      Transaction.aggregate([
        {
          $group: {
            _id: "$type",
            total: { $sum: "$amount" }
          }
        }
      ])
    ]);

    const totalIncome = financial.find((i) => i._id === "INCOME")?.total || 0;
    const totalExpense = financial.find((i) => i._id === "EXPENSE")?.total || 0;

    return res.status(200).json({
      userCount,
      transactionCount,
      totalIncome,
      totalExpense,
      netSavings: totalIncome - totalExpense
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  dashboardSummary,
  monthlyReport,
  categoryWiseExpenseReport,
  incomeVsExpenseTrend,
  platformAnalyticsSummary
};
