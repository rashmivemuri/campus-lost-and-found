const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { COOKIE_NAME, getSecret } = require('../utils/token');
const { AppError } = require('../utils/asyncHandler');

const getToken = (req) => {
    const header = req.headers.authorization || '';
    if (header.startsWith('Bearer ')) return header.slice(7);
    if (req.cookies && req.cookies[COOKIE_NAME]) return req.cookies[COOKIE_NAME];
    return null;
};

const protect = async (req, res, next) => {
    try {
        const token = getToken(req);
        if (!token) throw new AppError('Please log in to continue.', 401);

        const decoded = jwt.verify(token, getSecret());
        const user = await User.findById(decoded.id).select('-password');
        if (!user) throw new AppError('Account no longer exists.', 401);

        req.user = user;
        next();
    } catch (error) {
        if (error instanceof AppError) return next(error);
        next(new AppError('Your session has expired. Please log in again.', 401));
    }
};

const optionalAuth = async (req, res, next) => {
    const token = getToken(req);
    if (!token) return next();
    try {
        const decoded = jwt.verify(token, getSecret());
        req.user = await User.findById(decoded.id).select('-password');
    } catch (error) {
        req.user = null;
    }
    next();
};

const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return next(new AppError('Administrator access required.', 403));
    }
    next();
};

module.exports = { protect, optionalAuth, requireAdmin };
