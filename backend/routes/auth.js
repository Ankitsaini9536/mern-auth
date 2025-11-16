
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

function generateAccessToken(user){ 
  return jwt.sign({ id: user._id, username: user.username }, process.env.ACCESS_TOKEN_SECRET, { expiresIn: '15m' });
}
function generateRefreshToken(user){
  return jwt.sign({ id: user._id, username: user.username }, process.env.REFRESH_TOKEN_SECRET, { expiresIn: '7d' });
}

// Register
router.post('/register', async (req, res) => {
  try{
    const { username, email, password } = req.body;
    if(!username || !email || !password) return res.status(400).json({ message: 'Missing fields' });
    const existing = await User.findOne({ $or: [{email},{username}] });
    if(existing) return res.status(400).json({ message: 'User already exists' });
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    const user = await User.create({ username, email, password: hash });
    res.json({ message: 'User created', user: { id: user._id, username: user.username, email: user.email } });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try{
    const { email, password } = req.body;
    if(!email || !password) return res.status(400).json({ message: 'Missing fields' });
    const user = await User.findOne({ email });
    if(!user) return res.status(400).json({ message: 'Invalid credentials' });
    const isMatch = await bcrypt.compare(password, user.password);
    if(!isMatch) return res.status(400).json({ message: 'Invalid credentials' });

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // store refresh token (optional but recommended)
    user.refreshTokens.push(refreshToken);
    await user.save();

    // set httpOnly cookie for refresh token
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7*24*60*60*1000
    });

    res.json({ accessToken, user: { id: user._id, username: user.username, email: user.email } });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Refresh
router.post('/refresh', async (req, res) => {
  try{
    const token = req.cookies.refreshToken;
    if(!token) return res.status(401).json({ message: 'No refresh token' });
    jwt.verify(token, process.env.REFRESH_TOKEN_SECRET, async (err, payload) => {
      if(err) return res.status(403).json({ message: 'Invalid refresh token' });
      const user = await User.findById(payload.id);
      if(!user) return res.status(404).json({ message: 'User not found' });
      // check token exists in user's list
      if(!user.refreshTokens.includes(token)) return res.status(403).json({ message: 'Refresh token revoked' });
      const accessToken = generateAccessToken(user);
      res.json({ accessToken });
    });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

// Logout
router.post('/logout', async (req, res) => {
  try{
    const token = req.cookies.refreshToken;
    if(token){
      const payload = jwt.decode(token);
      if(payload){
        await User.findByIdAndUpdate(payload.id, { $pull: { refreshTokens: token } });
      }
    }
    res.clearCookie('refreshToken', { httpOnly:true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' });
    res.json({ message: 'Logged out' });
  }catch(err){
    console.error(err);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
