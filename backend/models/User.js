
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  cart: [{
    productId: String,
    name: String,
    qty: Number,
    price: Number
  }],
  refreshTokens: [String] // store refresh tokens for this user (optional)
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);
