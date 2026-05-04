const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const cors = require('cors');
const { Schema } = mongoose;

// Create an Express application
const app = express();
const port = 3001;

// MongoDB connection (optional)
const mongodbUri = process.env.MONGODB_URI;
if (mongodbUri && mongodbUri.trim().length > 0) {
  mongoose.connect(mongodbUri)
       .then(() => console.log('Connected to MongoDB'))
       .catch((err) => console.log('Failed to connect to MongoDB', err));
} else {
  console.log('MONGODB_URI not set. Running without database.');
}

// Define a schema and model for storing photo metadata
const photoSchema = new Schema({
  filename: String,
  filepath: String
  
});

const Photo = mongoose.model('Photo', photoSchema);

// Small helper to check if DB is connected
const isDatabaseConnected = () => mongoose.connection && mongoose.connection.readyState === 1;

// Setup multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'public/Images/');
    console.log()
  },
  filename: (req, file, cb) => {
    cb(null, `file_${Date.now()}.jpg`);
  }
});
const upload = multer({ storage: storage });

// Enable CORS
app.use(cors());

// Encryption key and IV (use environment variables or a config file in production)
const key = Buffer.from(process.env.ENCRYPTION_KEY || '4f3c2b1a9e8d7c6b5a4f3e2d1c0b9a8d7c6b5a4f3e2d1c0b9a8d7c6b5a4f3e21', 'hex');  // 32 bytes
const iv = Buffer.from(process.env.ENCRYPTION_IV || '1a2b311a2b311a2b311a2b311a2b3158', 'hex');   // 16 bytes
console.log(`Key length: ${key.length} bytes`);
console.log(`IV length: ${iv.length} bytes`);

// Encrypt image function
const encryptImage = (filePath) => {
  return new Promise((resolve, reject) => {
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    const input = fs.createReadStream(filePath);
    const output = fs.createWriteStream(`${filePath}.enc`);

    input.pipe(cipher).pipe(output);

    output.on('finish', () => resolve(`${filePath}.enc`));
    output.on('error', (err) => {
      console.error('Error during encryption:', err);
      reject(err);
    });
  });
};

// Decrypt image function
const decryptImage = (encryptedFilePath) => {
  return new Promise((resolve, reject) => {
    const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
    const input = fs.createReadStream(encryptedFilePath);
    const output = fs.createWriteStream(encryptedFilePath.replace('.enc', ''));

    input.pipe(decipher).pipe(output);

    output.on('finish', () => resolve(encryptedFilePath.replace('.enc', '')));
    output.on('error', (err) => {
      console.error('Error during decryption:', err);
      reject(err);
    });
  });
};

// Route for uploading and encrypting an image
app.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const filePath = path.join(__dirname, 'public/Images', req.file.filename);
    console.log(`File uploaded at: ${filePath}`);

    // Encrypt the uploaded image
    await encryptImage(filePath);
    
    // Save the file metadata to MongoDB (if available)
    if (isDatabaseConnected()) {
      const photo = new Photo({
        filename: req.file.filename,
        filepath: filePath
      });
      await photo.save();
    }

    res.status(200).send('File uploaded and encrypted successfully.');
  } catch (err) {
    console.error('Error during upload and encryption:', err);
    res.status(500).send('Error during upload and encryption');
  }
});

// Route for decrypting an image
app.get('/decrypt/:filename', async (req, res) => {
  try {
    const filePath = path.join(__dirname, 'public/Images', req.params.filename);
    console.log(`Decrypting file at: ${filePath}`);

    // Decrypt the image
    await decryptImage(`${filePath}.enc`);
    res.status(200).send('File decrypted successfully.');
  } catch (err) {
    console.error('Error during decryption:', err);
    res.status(500).send('Error during decryption');
  }
});

// Route for serving an image
app.get('/serveImage/:filename', (req, res) => {
  const filePath = path.join(__dirname, 'public/Images', req.params.filename);
  res.sendFile(filePath, (err) => {
    if (err) {
      console.error('Error serving file:', err);
      res.status(404).send('File not found');
    }
  });
});

// Route for getting all images
app.get('/getImages', async (req, res) => {
  try {
    if (isDatabaseConnected()) {
      const photos = await Photo.find({});
      return res.json(photos);
    }

    // Fallback: list images from filesystem when DB is unavailable
    const imagesDir = path.join(__dirname, 'public/Images');
    const files = fs.readdirSync(imagesDir)
      .filter((name) => name.toLowerCase().endsWith('.jpg'))
      .map((filename) => ({ filename, filepath: path.join(imagesDir, filename) }));
    return res.json(files);
  } catch (err) {
    console.error('Error fetching images:', err);
    res.status(500).send('Error fetching images');
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
