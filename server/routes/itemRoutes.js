const express = require('express');
const router = express.Router();
const itemController = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const { upload } = require('../middleware/upload');
const { validate, validateItem } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');

router.get('/', asyncHandler(itemController.listItems));
router.get('/recent', asyncHandler(itemController.recentItems));
router.get('/mine', protect, asyncHandler(itemController.getMine));
router.get('/:id', asyncHandler(itemController.getItem));
router.post('/', protect, upload.single('image'), validate(validateItem), asyncHandler(itemController.createItem));
router.put('/:id', protect, upload.single('image'), validate(validateItem), asyncHandler(itemController.updateItem));
router.patch('/:id/status', protect, asyncHandler(itemController.updateStatus));
router.delete('/:id', protect, asyncHandler(itemController.deleteItem));

module.exports = router;
