const express = require('express');
const storeController = require('../controllers/store.controller');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const { ratingSchema } = require('../validators/schemas');

const router = express.Router();

router.use(authenticate, authorize('USER'));

router.get('/', storeController.getStores);
router.put('/:id/rating', validate(ratingSchema), storeController.submitRating);

module.exports = router;
