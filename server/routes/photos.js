const express = require('express');
const fs = require('fs');
const path = require('path');
const Photo = require('../models/Photo');
const { authenticate } = require('../middleware/auth');
const { upload } = require('../config/multer');
const { encryptImage, createDecryptStream, encryptedPathFor } = require('../utils/encryption');

const router = express.Router();
const imagesDir = path.join(__dirname, '../public/Images');

const photoResponse = (photo) => ({
  id: photo._id,
  filename: photo.filename,
  originalName: photo.originalName,
  mimeType: photo.mimeType,
  size: photo.size,
  uploadedBy: photo.uploadedBy,
  createdAt: photo.createdAt,
  updatedAt: photo.updatedAt,
});

router.post('/upload', authenticate, (req, res) => {
  upload.single('file')(req, res, async (err) => {
    if (err) {
      const message =
        err.code === 'LIMIT_FILE_SIZE'
          ? 'File exceeds maximum size of 10MB'
          : err.message || 'Upload failed';
      return res.status(400).json({ message });
    }
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    try {
      const filePath = path.join(imagesDir, req.file.filename);
      await encryptImage(filePath);

      const photo = await Photo.create({
        filename: req.file.filename,
        originalName: req.file.originalname,
        filepath: filePath,
        mimeType: req.file.mimetype,
        size: req.file.size,
        uploadedBy: req.user._id,
      });

      res.status(201).json({ photo: photoResponse(photo) });
    } catch (uploadErr) {
      console.error('Upload error:', uploadErr);
      res.status(500).json({ message: 'Failed to upload photo' });
    }
  });
});

router.get('/my', authenticate, async (req, res) => {
  try {
    const { search, sort = 'newest' } = req.query;
    const filter = { uploadedBy: req.user._id };

    if (search?.trim()) {
      const term = search.trim();
      filter.$or = [
        { originalName: { $regex: term, $options: 'i' } },
        { filename: { $regex: term, $options: 'i' } },
      ];
    }

    const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
    const photos = await Photo.find(filter).sort(sortOrder);
    res.json({ photos: photos.map(photoResponse) });
  } catch (err) {
    console.error('List photos error:', err);
    res.status(500).json({ message: 'Failed to fetch photos' });
  }
});

router.get('/stats', authenticate, async (req, res) => {
  try {
    const photos = await Photo.find({ uploadedBy: req.user._id });
    const totalSize = photos.reduce((sum, p) => sum + (p.size || 0), 0);
    const recent = await Photo.find({ uploadedBy: req.user._id })
      .sort({ createdAt: -1 })
      .limit(6);
    res.json({
      totalPhotos: photos.length,
      totalSize,
      recent: recent.map(photoResponse),
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to load stats' });
  }
});

router.get('/serve/:filename', authenticate, async (req, res) => {
  try {
    const photo = await Photo.findOne({ filename: req.params.filename });
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    const isOwner = photo.uploadedBy.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'ADMIN';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const encPath = encryptedPathFor(photo.filepath);
    if (fs.existsSync(encPath)) {
      res.setHeader('Content-Type', photo.mimeType || 'image/jpeg');
      const stream = createDecryptStream(encPath);
      stream.on('error', () => res.status(500).end());
      return stream.pipe(res);
    }

    const plainPath = photo.filepath;
    if (fs.existsSync(plainPath)) {
      return res.sendFile(plainPath);
    }

    res.status(404).json({ message: 'File not found on disk' });
  } catch (err) {
    console.error('Serve error:', err);
    res.status(500).json({ message: 'Failed to serve image' });
  }
});

router.delete('/:id', authenticate, async (req, res) => {
  try {
    const photo = await Photo.findById(req.params.id);
    if (!photo) {
      return res.status(404).json({ message: 'Photo not found' });
    }

    const isOwner = photo.uploadedBy.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const encPath = encryptedPathFor(photo.filepath);
    [photo.filepath, encPath].forEach((p) => {
      if (fs.existsSync(p)) fs.unlinkSync(p);
    });

    await photo.deleteOne();
    res.json({ message: 'Photo deleted' });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ message: 'Failed to delete photo' });
  }
});

module.exports = router;
