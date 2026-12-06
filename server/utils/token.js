const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'found_token';
const TOKEN_AGE = 7 * 24 * 60 * 60 * 1000;

const getSecret = () => process.env.JWT_SECRET || 'found-local-development-secret';

const signToken = (user) => jwt.sign(
    { id: user._id, role: user.role },
    getSecret(),
    { expiresIn: '7d' }
);

const cookieOptions = () => ({
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TOKEN_AGE,
    path: '/'
});

module.exports = { COOKIE_NAME, TOKEN_AGE, getSecret, signToken, cookieOptions };
