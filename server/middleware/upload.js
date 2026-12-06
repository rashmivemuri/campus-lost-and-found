const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { AppError } = require('../utils/asyncHandler');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const allowedExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadDir),
    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
        cb(null, `item-${unique}${extension}`);
    }
});

const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.has(file.mimetype) && allowedExtensions.has(extension)) {
        return cb(null, true);
    }
    cb(new AppError('Only JPG, PNG, WEBP and GIF images are allowed.', 400));
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024, files: 1 }
});

const removeUploadedFile = (filename) => {
    if (!filename || !filename.startsWith('/uploads/')) return;
    const filePath = path.join(uploadDir, path.basename(filename));
    fs.unlink(filePath, () => {});
};

module.exports = { upload, uploadDir, removeUploadedFile };
