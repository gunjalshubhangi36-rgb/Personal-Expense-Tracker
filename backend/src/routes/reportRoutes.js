const express = require("express");
const {
  dashboardSummary,
  monthlyReport,
  categoryWiseExpenseReport,
  incomeVsExpenseTrend,
  platformAnalyticsSummary
} = require("../controllers/reportController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/dashboard-summary", protect, dashboardSummary);
router.get("/monthly", protect, monthlyReport);
router.get("/category-wise-expense", protect, categoryWiseExpenseReport);
router.get("/income-vs-expense-trend", protect, incomeVsExpenseTrend);
router.get("/platform-analytics", protect, authorize("ADMIN"), platformAnalyticsSummary);

module.exports = router;
