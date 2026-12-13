const express = require('express');
const ownerController = require('../controllers/owner.controller');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(authenticate, authorize('STORE_OWNER'));

router.get('/dashboard', ownerController.getDashboard);

module.exports = router;
