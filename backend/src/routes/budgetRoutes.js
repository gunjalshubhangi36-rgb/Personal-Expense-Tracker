const express = require("express");
const {
  setBudget,
  getBudgets,
  updateBudget,
  deleteBudget,
  budgetStatusSummary
} = require("../controllers/budgetController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.post("/", setBudget);
router.get("/", getBudgets);
router.get("/status/summary", budgetStatusSummary);
router.put("/:id", updateBudget);
router.delete("/:id", deleteBudget);

module.exports = router;
