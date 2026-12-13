const express = require('express');
const authController = require('../controllers/auth.controller');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');
const { uploadAvatar } = require('../middleware/upload');
const {
  signupSchema,
  loginSchema,
  changePasswordSchema,
  updateProfileSchema,
} = require('../validators/schemas');

const router = express.Router();

router.post('/signup', validate(signupSchema), authController.signup);
router.post('/login', validate(loginSchema), authController.login);

router.get('/me', authenticate, authController.getProfile);
router.put('/profile', authenticate, validate(updateProfileSchema), authController.updateProfile);
router.put('/password', authenticate, validate(changePasswordSchema), authController.changePassword);

router.post('/avatar', authenticate, uploadAvatar, authController.uploadAvatar);
router.delete('/avatar', authenticate, authController.removeAvatar);

module.exports = router;
