const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { deleteAvatarFile } = require('../middleware/upload');

const SALT_ROUNDS = 10;

const publicUserFields = { id: true, name: true, email: true, address: true, role: true, avatar: true };

function generateToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
}

// POST /api/auth/signup - only normal users can register themselves
async function signup(req, res) {
  const { name, email, address, password } = req.body;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered');
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: { name, email, address, password: hashedPassword, role: 'USER' },
    select: publicUserFields,
  });

  res.status(201).json({ message: 'Account created successfully', user });
}

// POST /api/auth/login - same login for every role
async function login(req, res) {
  const { email, password } = req.body;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const token = generateToken(user);

  res.json({
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
      avatar: user.avatar,
    },
  });
}

// GET /api/auth/me
async function getProfile(req, res) {
  res.json({ user: req.user });
}

// PUT /api/auth/password
async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.user.update({
    where: { id: user.id },
    data: { password: hashedPassword },
  });

  res.json({ message: 'Password updated successfully' });
}

// PUT /api/auth/profile - update name and address
async function updateProfile(req, res) {
  const { name, address } = req.body;

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { name, address },
    select: publicUserFields,
  });

  res.json({ message: 'Profile updated successfully', user });
}

// POST /api/auth/avatar - upload profile picture (multipart field: avatar)
async function uploadAvatar(req, res) {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image to upload');
  }

  const avatarPath = `/uploads/avatars/${req.file.filename}`;

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatar: avatarPath },
    select: publicUserFields,
  });

  // remove the previous picture from disk
  deleteAvatarFile(req.user.avatar);

  res.json({ message: 'Profile picture updated', user });
}

// DELETE /api/auth/avatar
async function removeAvatar(req, res) {
  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: { avatar: null },
    select: publicUserFields,
  });

  deleteAvatarFile(req.user.avatar);

  res.json({ message: 'Profile picture removed', user });
}

module.exports = { signup, login, getProfile, changePassword, updateProfile, uploadAvatar, removeAvatar };
