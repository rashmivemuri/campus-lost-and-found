const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');
const { protect } = require('../middleware/auth');
const { validate, validateClaim } = require('../middleware/validate');
const { asyncHandler } = require('../utils/asyncHandler');

router.use(protect);

router.get('/mine', asyncHandler(claimController.getMine));
router.get('/received', asyncHandler(claimController.getReceived));
router.get('/all', asyncHandler(claimController.listClaims));
router.get('/:id', asyncHandler(claimController.getClaim));
router.post('/', validate(validateClaim), asyncHandler(claimController.createClaim));
router.patch('/:id/status', asyncHandler(claimController.updateStatus));
router.delete('/:id', asyncHandler(claimController.deleteClaim));

module.exports = router;
