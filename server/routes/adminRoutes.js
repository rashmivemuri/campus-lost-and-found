const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const itemController = require('../controllers/itemController');
const claimController = require('../controllers/claimController');
const { protect, requireAdmin } = require('../middleware/auth');
const { asyncHandler } = require('../utils/asyncHandler');

router.use(protect, requireAdmin);

router.get('/stats', asyncHandler(adminController.stats));
router.get('/items', asyncHandler(itemController.listItems));
router.patch('/items/:id/status', asyncHandler(itemController.updateStatus));
router.delete('/items/:id', asyncHandler(itemController.deleteItem));
router.get('/claims', asyncHandler(claimController.listClaims));
router.patch('/claims/:id/status', asyncHandler(claimController.updateStatus));

module.exports = router;
