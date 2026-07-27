const express = require('express');
const fs = require('fs');
const Photo = require('../models/Photo');
const User = require('../models/User');
const { authenticate, requireAdmin } = require('../middleware/auth');
const { encryptedPathFor } = require('../utils/encryption');

const router = express.Router();

router.use(authenticate, requireAdmin);

const photoSummary = (photo) => ({
  id: photo._id,
  filename: photo.filename,
  originalName: photo.originalName,
  size: photo.size,
  createdAt: photo.createdAt,
  uploadedBy: photo.uploadedBy,
});

router.get('/stats', async (_req, res) => {
  try {
    const [totalUsers, totalPhotos, recentPhotos, recentUsers] = await Promise.all([
      User.countDocuments(),
      Photo.countDocuments(),
      Photo.find()
        .sort({ createdAt: -1 })
        .limit(8)
        .populate('uploadedBy', 'name email'),
      User.find().sort({ createdAt: -1 }).limit(5).select('-password'),
    ]);

    res.json({
      totalUsers,
      totalPhotos,
      recentPhotos: recentPhotos.map((p) => ({
        ...photoSummary(p),
        uploader: p.uploadedBy
          ? { id: p.uploadedBy._id, name: p.uploadedBy.name, email: p.uploadedBy.email }
          : null,
      })),
      recentUsers: recentUsers.map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load admin stats' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { search } = req.query;
    const filter = {};
    if (search?.trim()) {
      const term = search.trim();
      filter.$or = [
        { name: { $regex: term, $options: 'i' } },
        { email: { $regex: term, $options: 'i' } },
      ];
    }
    const users = await User.find(filter).sort({ createdAt: -1 }).select('-password');
    const withCounts = await Promise.all(
      users.map(async (u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        createdAt: u.createdAt,
        photoCount: await Photo.countDocuments({ uploadedBy: u._id }),
      }))
    );
    res.json({ users: withCounts });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch users' });
  }
});

router.patch('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['USER', 'ADMIN'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot change your own role' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update role' });
  }
});

router.delete('/users/:id', async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const photos = await Photo.find({ uploadedBy: user._id });
    for (const photo of photos) {
      const encPath = encryptedPathFor(photo.filepath);
      [photo.filepath, encPath].forEach((p) => {
        if (fs.existsSync(p)) fs.unlinkSync(p);
      });
      await photo.deleteOne();
    }

    await user.deleteOne();
    res.json({ message: 'User and their photos deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete user' });
  }
});

router.get('/photos', async (req, res) => {
  try {
    const { search, sort = 'newest' } = req.query;
    const filter = {};
    if (search?.trim()) {
      const term = search.trim();
      filter.$or = [
        { originalName: { $regex: term, $options: 'i' } },
        { filename: { $regex: term, $options: 'i' } },
      ];
    }
    const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const photos = await Photo.find(filter)
      .sort(sortOrder)
      .populate('uploadedBy', 'name email');
    res.json({
      photos: photos.map((p) => ({
        ...photoSummary(p),
        uploader: p.uploadedBy
          ? { id: p.uploadedBy._id, name: p.uploadedBy.name, email: p.uploadedBy.email }
          : null,
      })),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch photos' });
  }
});

router.delete('/photos/:id', async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) return res.status(404).json({ message: 'Photo not found' });

    const encPath = encryptedPathFor(photo.filepath);
    [photo.filepath, encPath].forEach((p) => {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    });
    await photo.deleteOne();
    res.json({ message: 'Photo deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete photo' });
  }
});

module.exports = router;
