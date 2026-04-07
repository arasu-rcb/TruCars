const fs = require('fs');
const path = require('path');
const multer = require('multer');
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

const uploadsDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const isRealEnvValue = (value) =>
  Boolean(value) &&
  !String(value).startsWith('your_') &&
  !String(value).includes('replace_with');

const hasCloudinaryConfig =
  isRealEnvValue(process.env.CLOUDINARY_CLOUD_NAME) &&
  isRealEnvValue(process.env.CLOUDINARY_API_KEY) &&
  isRealEnvValue(process.env.CLOUDINARY_API_SECRET);

if (hasCloudinaryConfig) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname);
    const baseName = path.basename(file.originalname, extension).replace(/\s+/g, '-').toLowerCase();
    cb(null, `${Date.now()}-${baseName}${extension}`);
  },
});

const cloudinaryStorage = hasCloudinaryConfig
  ? new CloudinaryStorage({
      cloudinary,
      params: async () => ({
        folder: process.env.CLOUDINARY_FOLDER || 'trucars',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      }),
    })
  : null;

const imageFileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    return cb(null, true);
  }

  return cb(new Error('Only image files are allowed'));
};

const upload = multer({
  storage: cloudinaryStorage || diskStorage,
  limits: {
    fileSize: Number(process.env.MAX_FILE_SIZE || 5 * 1024 * 1024),
  },
  fileFilter: imageFileFilter,
});

const buildFilePayload = (file) => {
  if (!file) {
    return null;
  }

  if (file.path && file.filename && file.filename.startsWith('http')) {
    return { url: file.path, publicId: file.filename };
  }

  if (file.path && file.path.startsWith('http')) {
    return { url: file.path, publicId: file.filename || null };
  }

  return {
    url: `/uploads/${path.basename(file.path)}`,
    publicId: file.filename || null,
  };
};

module.exports = {
  cloudinary,
  hasCloudinaryConfig,
  upload,
  buildFilePayload,
};
