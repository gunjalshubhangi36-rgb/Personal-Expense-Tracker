const Category = require("../models/Category");

const createCategory = async (req, res, next) => {
  try {
    const { name, type, icon, color, isDefault } = req.body;

    if (!name || !type) {
      return res.status(400).json({ message: "name and type are required" });
    }

    const payload = {
      name: name.trim(),
      type,
      icon: icon || "",
      color: color || "#1f2937",
      isDefault: Boolean(isDefault)
    };

    if (req.user.role === "ADMIN" && payload.isDefault) {
      payload.userId = null;
    } else {
      payload.isDefault = false;
      payload.userId = req.user._id;
    }

    const category = await Category.create(payload);
    return res.status(201).json({ message: "Category created", category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    next(error);
  }
};

const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find({
      $or: [{ isDefault: true }, { userId: req.user._id }]
    }).sort({ name: 1 });

    return res.status(200).json({ count: categories.length, categories });
  } catch (error) {
    next(error);
  }
};

const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const isOwner = category.userId && String(category.userId) === String(req.user._id);
    const canManageDefault = req.user.role === "ADMIN" && category.isDefault;

    if (!isOwner && !canManageDefault) {
      return res.status(403).json({ message: "Not allowed to update this category" });
    }

    ["name", "type", "icon", "color"].forEach((field) => {
      if (req.body[field] !== undefined) {
        category[field] = req.body[field];
      }
    });

    await category.save();

    return res.status(200).json({ message: "Category updated", category });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Category already exists" });
    }
    next(error);
  }
};

const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    const isOwner = category.userId && String(category.userId) === String(req.user._id);
    const canManageDefault = req.user.role === "ADMIN" && category.isDefault;

    if (!isOwner && !canManageDefault) {
      return res.status(403).json({ message: "Not allowed to delete this category" });
    }

    await category.deleteOne();
    return res.status(200).json({ message: "Category deleted" });
  } catch (error) {
    next(error);
  }
};

module.exports = { createCategory, getCategories, updateCategory, deleteCategory };
