const express = require("express");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
router.use(authMiddleware);

// List only the signed-in user's products.
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    console.error("List products error:", error);
    res.status(500).json({ message: "Unable to fetch products" });
  }
});

// Get one product belonging to the signed-in user.
router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await Product.findOne({
      _id: req.params.id,
      owner: req.userId,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ product });
  } catch (error) {
    console.error("Get product error:", error);
    res.status(500).json({ message: "Unable to fetch product" });
  }
});

// Create a product for the signed-in user.
router.post("/", async (req, res) => {
  try {
    const { name, description, price, category, imageUrl, stock, sku } = req.body;
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ message: "Product name is required" });
    }
    if (price === undefined || price === "" || !Number.isFinite(Number(price)) || Number(price) < 0) {
      return res.status(400).json({ message: "Enter a valid non-negative price" });
    }
    if (typeof category !== "string" || !category.trim()) {
      return res.status(400).json({ message: "Product category is required" });
    }
    if (stock !== undefined && (!Number.isInteger(Number(stock)) || Number(stock) < 0)) {
      return res.status(400).json({ message: "Stock must be a non-negative whole number" });
    }
    const product = await Product.create({
      owner: req.userId,
      name: name.trim(),
      description: typeof description === "string" ? description.trim() : "",
      price: Number(price),
      category: category.trim(),
      imageUrl: typeof imageUrl === "string" ? imageUrl.trim() : "",
      stock: stock === undefined ? 0 : Number(stock),
      sku: typeof sku === "string" ? sku.trim() : "",
    });
    res.status(201).json({ message: "Product created successfully", product });
  } catch (error) {
    console.error("Create product error:", error);
    res.status(500).json({ message: "Unable to create product" });
  }
});

// Update a product owned by the signed-in user.
router.put("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const allowed = ["name", "description", "price", "category", "imageUrl", "stock", "sku"];
    const updates = {};
    for (const field of allowed) {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    }
    if (updates.name !== undefined) updates.name = String(updates.name).trim();
    if (updates.category !== undefined) updates.category = String(updates.category).trim();
    if (updates.price !== undefined) updates.price = Number(updates.price);
    if (updates.stock !== undefined) updates.stock = Number(updates.stock);
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, owner: req.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product updated successfully", product });
  } catch (error) {
    console.error("Update product error:", error);
    res.status(400).json({ message: error.message || "Unable to update product" });
  }
});

// Delete a product owned by the signed-in user.
router.delete("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid product ID" });
    }
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      owner: req.userId,
    });
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Delete product error:", error);
    res.status(500).json({ message: "Unable to delete product" });
  }
});

module.exports = router;
