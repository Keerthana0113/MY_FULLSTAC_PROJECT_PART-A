const mongoose = require("mongoose");
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, name: String, price: Number, quantity: Number, imageUrl: String }],
  customer: { name: { type: String, required: true }, email: { type: String, required: true }, phone: String },
  address: { line1: { type: String, required: true }, line2: String, city: { type: String, required: true }, state: String, postalCode: { type: String, required: true }, country: { type: String, required: true } },
  subtotal: { type: Number, required: true }, total: { type: Number, required: true },
  status: { type: String, enum: ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"], default: "Placed" }
}, { timestamps: true });
module.exports = mongoose.model("Order", orderSchema);
