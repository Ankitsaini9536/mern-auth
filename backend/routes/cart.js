
const express = require('express');
const router = express.Router();
const { verifyAccessToken } = require('../middleware/auth');
const User = require('../models/User');

// Get cart for logged-in user
router.get('/', verifyAccessToken, async (req, res) => {
  const user = await User.findById(req.user.id).select('cart');
  res.json({ cart: user.cart || [] });
});

// Add or update item
router.post('/add', verifyAccessToken, async (req, res) => {
  const { productId, name, price, qty } = req.body;
  if(!productId || !name || !price || !qty) return res.status(400).json({ message: 'Missing fields' });
  const user = await User.findById(req.user.id);
  const existing = user.cart.find(i => i.productId === productId);
  if(existing){
    existing.qty += qty;
  }else{
    user.cart.push({ productId, name, price, qty });
  }
  await user.save();
  res.json({ cart: user.cart });
});

// Remove item
router.post('/remove', verifyAccessToken, async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user.id);
  user.cart = user.cart.filter(i => i.productId !== productId);
  await user.save();
  res.json({ cart: user.cart });
});

module.exports = router;
