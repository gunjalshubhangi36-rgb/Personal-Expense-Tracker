const fs = require("fs");
const path = require("path");
const multer = require("multer");
const Category = require("../models/Category");
const Transaction = require("../models/Transaction");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, "..", "uploads");
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, "_");
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({ storage });

const createTransaction = async (req, res, next) => {
  try {
    const { title, amount, type, categoryId, paymentMode, transactionDate, note, receiptImage } = req.body;

    if (!title || amount === undefined || !type || !categoryId || !transactionDate) {
      return res.status(400).json({
        message: "title, amount, type, categoryId and transactionDate are required"
      });
    }

    const category = await Category.findOne({
      _id: categoryId,
      $or: [{ isDefault: true }, { userId: req.user._id }]
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found for this user" });
    }

    const transaction = await Transaction.create({
      title,
      amount,
      type,
      categoryId,
      paymentMode,
      transactionDate,
      note,
      receiptImage: receiptImage || "",
      userId: req.user._id
    });

    return res.status(201).json({ message: "Transaction created", transaction });
  } catch (error) {
    next(error);
  }
};

const getTransactions = async (req, res, next) => {
  try {
    const { type, categoryId, paymentMode, startDate, endDate, search, sort = "desc", page = 1, limit = 20 } = req.query;

    const filter = { userId: req.user._id };

    if (type) filter.type = type;
    if (categoryId) filter.categoryId = categoryId;
    if (paymentMode) filter.paymentMode = paymentMode;
    if (search) filter.title = { $regex: search, $options: "i" };

    if (startDate || endDate) {
      filter.transactionDate = {};
      if (startDate) filter.transactionDate.$gte = new Date(startDate);
      if (endDate) filter.transactionDate.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [transactions, total] = await Promise.all([
      Transaction.find(filter)
        .populate("categoryId", "name type")
        .sort({ transactionDate: sort === "asc" ? 1 : -1 })
        .skip(skip)
        .limit(Number(limit)),
      Transaction.countDocuments(filter)
    ]);

    return res.status(200).json({
      count: transactions.length,
      total,
      page: Number(page),
      limit: Number(limit),
      transactions
    });
  } catch (error) {
    next(error);
  }
};

const getTransactionById = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id }).populate(
      "categoryId",
      "name type"
    );

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    return res.status(200).json({ transaction });
  } catch (error) {
    next(error);
  }
};

const updateTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    const editableFields = [
      "title",
      "amount",
      "type",
      "categoryId",
      "paymentMode",
      "transactionDate",
      "note",
      "receiptImage"
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        transaction[field] = req.body[field];
      }
    });

    await transaction.save();

    return res.status(200).json({ message: "Transaction updated", transaction });
  } catch (error) {
    next(error);
  }
};

const deleteTransaction = async (req, res, next) => {
  try {
    const transaction = await Transaction.findOne({ _id: req.params.id, userId: req.user._id });

    if (!transaction) {
      return res.status(404).json({ message: "Transaction not found" });
    }

    await transaction.deleteOne();

    return res.status(200).json({ message: "Transaction deleted" });
  } catch (error) {
    next(error);
  }
};

const uploadReceipt = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Receipt image file is required" });
    }

    const filePath = `/uploads/${req.file.filename}`;
    return res.status(200).json({ message: "Receipt uploaded", receiptImage: filePath });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  upload,
  createTransaction,
  getTransactions,
  getTransactionById,
  updateTransaction,
  deleteTransaction,
  uploadReceipt
};
