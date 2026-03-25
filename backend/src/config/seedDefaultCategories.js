const Category = require("../models/Category");

const DEFAULT_CATEGORIES = [
  { name: "Food", type: "EXPENSE", color: "#f97316", icon: "food" },
  { name: "Transport", type: "EXPENSE", color: "#3b82f6", icon: "transport" },
  { name: "Shopping", type: "EXPENSE", color: "#a855f7", icon: "shopping" },
  { name: "Bills", type: "EXPENSE", color: "#ef4444", icon: "bills" },
  { name: "Entertainment", type: "EXPENSE", color: "#14b8a6", icon: "entertainment" },
  { name: "Education", type: "EXPENSE", color: "#0ea5e9", icon: "education" },
  { name: "Salary", type: "INCOME", color: "#22c55e", icon: "salary" }
];

const seedDefaultCategories = async () => {
  const writes = DEFAULT_CATEGORIES.map((category) => ({
    updateOne: {
      filter: {
        name: category.name,
        type: category.type,
        userId: null
      },
      update: {
        $setOnInsert: {
          ...category,
          userId: null,
          isDefault: true
        }
      },
      upsert: true
    }
  }));

  await Category.bulkWrite(writes, { ordered: false });
};

module.exports = seedDefaultCategories;
