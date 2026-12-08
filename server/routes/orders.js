const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const auth = require("../middleware/auth");
const router = express.Router();
router.use(auth);
router.get("/",async(req,res)=>{try{const orders=await Order.find({user:req.userId}).sort({createdAt:-1});res.json({orders});}catch(e){res.status(500).json({message:"Unable to fetch orders"});}});
router.get("/:id",async(req,res)=>{try{if(!mongoose.isValidObjectId(req.params.id))return res.status(400).json({message:"Invalid order ID"});const order=await Order.findOne({_id:req.params.id,user:req.userId});if(!order)return res.status(404).json({message:"Order not found"});res.json({order});}catch(e){res.status(500).json({message:"Unable to fetch order"});}});
router.post("/",async(req,res)=>{
 try{
  const {customer,address}=req.body;
  if(!customer||!customer.name?.trim()||!/^\S+@\S+\.\S+$/.test(customer.email||"")||!address?.line1?.trim()||!address?.city?.trim()||!address?.postalCode?.trim()||!address?.country?.trim())return res.status(400).json({message:"Complete the customer and delivery address details"});
  const cart=await Cart.findOne({user:req.userId}); if(!cart||!cart.items.length)return res.status(400).json({message:"Your cart is empty"});
  const products=await Product.find({_id:{$in:cart.items.map(i=>i.product)},owner:req.userId});
  const byId=new Map(products.map(p=>[String(p._id),p])); let total=0; const items=[];
  for(const entry of cart.items){const p=byId.get(String(entry.product));if(!p||p.stock<entry.quantity)return res.status(400).json({message:`Insufficient stock for ${p?.name||"a product"}`});total+=p.price*entry.quantity;items.push({product:p._id,name:p.name,price:p.price,quantity:entry.quantity,imageUrl:p.imageUrl});}
  for(const entry of cart.items){const p=byId.get(String(entry.product));p.stock-=entry.quantity;await p.save();}
  const order=await Order.create({user:req.userId,items,customer:{name:customer.name.trim(),email:customer.email.trim().toLowerCase(),phone:customer.phone||""},address,subtotal:total,total});
  cart.items=[];await cart.save();res.status(201).json({message:"Order placed successfully",order});
 }catch(e){console.error("Place order:",e);res.status(500).json({message:"Unable to place order"});}
});
module.exports=router;
