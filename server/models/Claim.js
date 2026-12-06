const mongoose = require('mongoose');
const { CLAIM_STATUSES } = require('../middleware/validate');

const claimSchema = new mongoose.Schema({
    item: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Item',
        required: [true, 'Item is required.']
    },
    claimant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Claimant is required.']
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Owner is required.']
    },
    message: {
        type: String,
        required: [true, 'Explanation is required.'],
        trim: true,
        maxlength: [1000, 'Explanation cannot exceed 1000 characters.']
    },
    details: {
        type: String,
        required: [true, 'Identifying details are required.'],
        trim: true,
        maxlength: [500, 'Identifying details cannot exceed 500 characters.']
    },
    status: {
        type: String,
        enum: CLAIM_STATUSES,
        default: 'Pending'
    },
    reviewedAt: {
        type: Date,
        default: null
    }
}, { timestamps: true });

claimSchema.index({ claimant: 1, createdAt: -1 });
claimSchema.index({ owner: 1, status: 1 });
claimSchema.index({ item: 1, claimant: 1 });
claimSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Claim', claimSchema);
