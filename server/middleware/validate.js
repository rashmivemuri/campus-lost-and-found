const { AppError } = require('../utils/asyncHandler');

const CATEGORIES = ['Electronics', 'Books', 'Keys', 'Clothing', 'Bags', 'Accessories', 'Documents', 'Other'];
const LOCATIONS = ['Library', 'Academic Block', 'Canteen', 'Hostel', 'Sports Ground', 'Lecture Hall', 'Parking Area', 'Other'];
const ITEM_TYPES = ['LOST', 'FOUND'];
const ITEM_STATUSES = ['Active', 'Claimed', 'Resolved'];
const CLAIM_STATUSES = ['Pending', 'Approved', 'Rejected', 'Completed'];

const text = (value, max = 1000) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const validateRegistration = (body) => {
    const value = {
        name: text(body.name, 60),
        email: text(body.email, 120).toLowerCase(),
        password: typeof body.password === 'string' ? body.password : ''
    };
    const errors = [];
    if (value.name.length < 2) errors.push('Name must be at least 2 characters.');
    if (!isEmail(value.email)) errors.push('Enter a valid email address.');
    if (value.password.length < 8) errors.push('Password must be at least 8 characters.');
    return { value, errors };
};

const validateLogin = (body) => {
    const value = { email: text(body.email, 120).toLowerCase(), password: typeof body.password === 'string' ? body.password : '' };
    const errors = [];
    if (!isEmail(value.email)) errors.push('Enter a valid email address.');
    if (!value.password) errors.push('Password is required.');
    return { value, errors };
};

const isDate = (value) => {
    if (!value || Number.isNaN(Date.parse(value))) return false;
    const date = new Date(value);
    return date.getTime() <= Date.now() + 24 * 60 * 60 * 1000;
};

const validateItem = (body) => {
    const value = {
        title: text(body.title, 100),
        category: text(body.category, 40),
        description: text(body.description, 2000),
        type: text(body.type, 10).toUpperCase(),
        location: text(body.location, 100),
        date: text(body.date, 30)
    };
    const errors = [];
    if (value.title.length < 3) errors.push('Item name must be at least 3 characters.');
    if (!CATEGORIES.includes(value.category)) errors.push('Choose a valid category.');
    if (value.description.length < 10) errors.push('Description must be at least 10 characters.');
    if (!ITEM_TYPES.includes(value.type)) errors.push('Listing type must be LOST or FOUND.');
    if (!value.location) errors.push('Location is required.');
    if (!isDate(value.date)) errors.push('Enter a valid date.');
    return { value, errors };
};

const validateClaim = (body) => {
    const value = {
        itemId: text(body.itemId, 60),
        message: text(body.message, 1000),
        details: text(body.details, 500)
    };
    const errors = [];
    if (!/^[a-fA-F0-9]{24}$/.test(value.itemId)) errors.push('Invalid item.');
    if (value.message.length < 10) errors.push('Explain why you believe this is your item (10+ characters).');
    if (value.details.length < 5) errors.push('Add at least one identifying detail (5+ characters).');
    return { value, errors };
};

const validate = (validator) => (req, res, next) => {
    const { value, errors } = validator(req.body || {});
    if (errors.length) return next(new AppError(errors.join(' '), 400));
    req.clean = value;
    next();
};

module.exports = {
    CATEGORIES,
    LOCATIONS,
    ITEM_TYPES,
    ITEM_STATUSES,
    CLAIM_STATUSES,
    validate,
    validateRegistration,
    validateLogin,
    validateItem,
    validateClaim,
    text
};
