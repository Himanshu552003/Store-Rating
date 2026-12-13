const fs = require('fs');
const path = require('path');
const multer = require('multer');
const ApiError = require('../utils/ApiError');

const AVATAR_DIR = path.join(__dirname, '..', '..', 'uploads', 'avatars');
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

// make sure the folder exists before multer writes into it
fs.mkdirSync(AVATAR_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, AVATAR_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    cb(null, `user-${req.user.id}-${Date.now()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    return cb(new ApiError(400, 'Only JPG, PNG, WEBP or GIF images are allowed'));
  }
  cb(null, true);
};

const uploadAvatar = multer({ storage, fileFilter, limits: { fileSize: MAX_SIZE } }).single('avatar');

// deletes an old avatar file, ignores errors if the file is already gone
function deleteAvatarFile(avatarPath) {
  if (!avatarPath) return;
  const fileName = path.basename(avatarPath);
  fs.unlink(path.join(AVATAR_DIR, fileName), () => {});
}

module.exports = { uploadAvatar, deleteAvatarFile };
