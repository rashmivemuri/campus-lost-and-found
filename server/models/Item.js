const mongoose = require('mongoose');
const { CATEGORIES, ITEM_TYPES, ITEM_STATUSES } = require('../middleware/validate');

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Item name is required.'],
        trim: true,
        maxlength: [100, 'Item name cannot exceed 100 characters.']
    },
    category: {
        type: String,
        required: [true, 'Category is required.'],
        enum: CATEGORIES
    },
    description: {
        type: String,
        required: [true, 'Description is required.'],
        trim: true,
        maxlength: [2000, 'Description cannot exceed 2000 characters.']
    },
    type: {
        type: String,
        required: [true, 'Listing type is required.'],
        enum: ITEM_TYPES
    },
    location: {
        type: String,
        required: [true, 'Location is required.'],
        trim: true,
        maxlength: [100, 'Location cannot exceed 100 characters.']
    },
    date: {
        type: Date,
        required: [true, 'Date is required.']
    },
    image: {
        type: String,
        default: ''
    },
    status: {
        type: String,
        enum: ITEM_STATUSES,
        default: 'Active'
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Owner is required.']
    }
}, { timestamps: true });

itemSchema.index({ createdAt: -1 });
itemSchema.index({ type: 1, status: 1 });
itemSchema.index({ category: 1 });
itemSchema.index({ location: 1 });
itemSchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Item', itemSchema);
