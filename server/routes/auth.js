const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Photo = require('../models/Photo');
const { JWT_SECRET, authenticate } = require('../middleware/auth');

const router = express.Router();

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const passwordStrong = (password) =>
  password.length >= 8 &&
  /[A-Z]/.test(password) &&
  /[a-z]/.test(password) &&
  /[0-9]/.test(password);

const signToken = (userId) =>
  jwt.sign({ sub: userId }, JWT_SECRET, { expiresIn: '7d' });

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  createdAt: user.createdAt,
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({ message: 'Invalid email address' });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({ message: 'Passwords do not match' });
    }
    if (!passwordStrong(password)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters with uppercase, lowercase, and a number',
      });
    }

    const existing = await User.findOne({ email: email.trim().toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const role =
      adminEmail && email.trim().toLowerCase() === adminEmail ? 'ADMIN' : 'USER';

    const user = await User.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    });

    const token = signToken(user._id);
    res.status(201).json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Registration failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email?.trim() || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Login failed' });
  }
});

router.get('/me', authenticate, async (req, res) => {
  const photoCount = await Photo.countDocuments({ uploadedBy: req.user._id });
  res.json({
    user: sanitizeUser(req.user),
    stats: { photoCount },
  });
});

router.patch('/me', authenticate, async (req, res) => {
  try {
    const { name, email } = req.body;
    const updates = {};

    if (name?.trim()) updates.name = name.trim();
    if (email?.trim()) {
      if (!emailRegex.test(email.trim())) {
        return res.status(400).json({ message: 'Invalid email address' });
      }
      const taken = await User.findOne({
        email: email.trim().toLowerCase(),
        _id: { $ne: req.user._id },
      });
      if (taken) {
        return res.status(409).json({ message: 'Email already in use' });
      }
      updates.email = email.trim().toLowerCase();
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    });
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    console.error('Profile update error:', err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});

router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword, confirmPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }
    if (newPassword !== confirmPassword) {
      return res.status(400).json({ message: 'New passwords do not match' });
    }
    if (!passwordStrong(newPassword)) {
      return res.status(400).json({
        message:
          'Password must be at least 8 characters with uppercase, lowercase, and a number',
      });
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    console.error('Change password error:', err);
    res.status(500).json({ message: 'Failed to change password' });
  }
});

module.exports = router;
