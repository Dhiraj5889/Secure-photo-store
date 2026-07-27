const crypto = require('crypto');
const fs = require('fs');

const key = Buffer.from(
  process.env.ENCRYPTION_KEY ||
    '4f3c2b1a9e8d7c6b5a4f3e2d1c0b9a8d7c6b5a4f3e2d1c0b9a8d7c6b5a4f3e21',
  'hex'
);
const iv = Buffer.from(
  process.env.ENCRYPTION_IV || '1a2b311a2b311a2b311a2b311a2b3158',
  'hex'
);

const encryptImage = (filePath) =>
  new Promise((resolve, reject) => {
    const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
    const input = fs.createReadStream(filePath);
    const output = fs.createWriteStream(`${filePath}.enc`);

    input.pipe(cipher).pipe(output);
    output.on('finish', () => {
      fs.unlink(filePath, () => resolve(`${filePath}.enc`));
    });
    output.on('error', reject);
  });

const createDecryptStream = (encryptedFilePath) => {
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  return fs.createReadStream(encryptedFilePath).pipe(decipher);
};

const encryptedPathFor = (filePath) => `${filePath}.enc`;

module.exports = {
  encryptImage,
  createDecryptStream,
  encryptedPathFor,
};
