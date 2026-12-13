const express = require('express');
const adminController = require('../controllers/admin.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { createUserSchema, createStoreSchema } = require('../validators/schemas');

const router = express.Router();

// every admin route needs a logged in ADMIN
router.use(authenticate, authorize('ADMIN'));

router.get('/stats', adminController.getDashboardStats);

router.get('/users', adminController.getUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/users', validate(createUserSchema), adminController.createUser);

router.get('/stores', adminController.getStores);
router.post('/stores', validate(createStoreSchema), adminController.createStore);

router.get('/store-owners/available', adminController.getAvailableOwners);

module.exports = router;
