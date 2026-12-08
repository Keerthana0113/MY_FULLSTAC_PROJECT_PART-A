const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const auth = require("../middleware/auth");
const router = express.Router();
router.use(auth);
async function populated(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  cart = await cart.populate("items.product");
  cart.items = cart.items.filter(item => item.product);
  const items = cart.items.map(item => ({ product: item.product, quantity: item.quantity, lineTotal: item.product.price * item.quantity }));
  return { items, subtotal: items.reduce((sum, item) => sum + item.lineTotal, 0) };
}
router.get("/", async (req,res) => { try { res.json(await populated(req.userId)); } catch(e) { res.status(500).json({message:"Unable to load cart"}); } });
router.post("/", async (req,res) => {
 try {
  const { productId, quantity = 1 } = req.body;
  if (!mongoose.isValidObjectId(productId) || !Number.isInteger(Number(quantity)) || Number(quantity)<1) return res.status(400).json({message:"Choose a valid product and quantity"});
  const product = await Product.findOne({_id:productId, owner:req.userId});
  if (!product) return res.status(404).json({message:"Product not found"});
  if (product.stock < Number(quantity)) return res.status(400).json({message:"Not enough stock available"});
  let cart = await Cart.findOne({user:req.userId});
  if (!cart) cart = new Cart({user:req.userId,items:[]});
  const existing = cart.items.find(x=>String(x.product)===String(productId));
  if (existing && existing.quantity + Number(quantity) > product.stock) return res.status(400).json({message:"Not enough stock available"});
  if (existing) existing.quantity += Number(quantity); else cart.items.push({product:productId,quantity:Number(quantity)});
  await cart.save();
  res.status(200).json(await populated(req.userId));
 } catch(e) { res.status(500).json({message:"Unable to update cart"}); }
});
router.patch("/:productId", async(req,res)=>{
 try {
  const qty=Number(req.body.quantity);
  if(!mongoose.isValidObjectId(req.params.productId)||!Number.isInteger(qty)||qty<1) return res.status(400).json({message:"Quantity must be at least 1"});
  const product=await Product.findOne({_id:req.params.productId,owner:req.userId});
  if(!product||qty>product.stock) return res.status(400).json({message:"Requested quantity is unavailable"});
  const cart=await Cart.findOne({user:req.userId}); if(!cart) return res.status(404).json({message:"Cart not found"});
  const item=cart.items.find(x=>String(x.product)===req.params.productId); if(!item) return res.status(404).json({message:"Item not found"});
  item.quantity=qty; await cart.save(); res.json(await populated(req.userId));
 }catch(e){res.status(500).json({message:"Unable to update quantity"});}
});
router.delete("/:productId",async(req,res)=>{
 try { await Cart.findOneAndUpdate({user:req.userId},{$pull:{items:{product:req.params.productId}}}); res.json(await populated(req.userId)); }
 catch(e){res.status(500).json({message:"Unable to remove item"});}
});
module.exports=router;
