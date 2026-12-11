import crypto from 'node:crypto';

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_BYTES = 1_500_000; // 1.5 MB max decoded image

function getMediaKey() {
  const rawSecret = process.env.IMAGE_ENCRYPTION_KEY || process.env.JWT_SECRET;
  if (!rawSecret) {
    throw new Error('IMAGE_ENCRYPTION_KEY or JWT_SECRET must be configured');
  }
  return crypto.createHash('sha256').update(rawSecret).digest();
}

export function encryptImageDataUrl(dataUrl) {
  if (typeof dataUrl !== 'string') {
    throw new Error('Invalid image payload');
  }
  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error('Only JPEG, PNG, and WebP images are allowed');
  }
  const mimeType = match[1].toLowerCase();
  if (!ALLOWED_MIMES.has(mimeType)) {
    throw new Error('Unsupported image format');
  }
  const plainBuf = Buffer.from(match[2], 'base64');
  if (plainBuf.length === 0 || plainBuf.length > MAX_IMAGE_BYTES) {
    throw new Error('Image size must be between 1 byte and 1.5 MB');
  }

  const key = getMediaKey();
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const encrypted = Buffer.concat([cipher.update(plainBuf), cipher.final()]);
  const authTag = cipher.getAuthTag();

  const encryptedBlob = `${iv.toString('base64')}:${authTag.toString('base64')}:${encrypted.toString('base64')}`;
  return { mimeType, encryptedBlob };
}

export function decryptImageBlob(encryptedBlob) {
  const parts = String(encryptedBlob || '').split(':');
  if (parts.length !== 3) {
    throw new Error('Corrupted encrypted media payload');
  }
  const [ivB64, tagB64, dataB64] = parts;
  const key = getMediaKey();
  const iv = Buffer.from(ivB64, 'base64');
  const authTag = Buffer.from(tagB64, 'base64');
  const encrypted = Buffer.from(dataB64, 'base64');

  const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(encrypted), decipher.final()]);
}
