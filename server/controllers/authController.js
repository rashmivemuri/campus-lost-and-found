const bcrypt = require('bcrypt');
const User = require('../models/User');
const { signToken, cookieOptions, COOKIE_NAME } = require('../utils/token');
const { AppError } = require('../utils/asyncHandler');

const publicUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role
});

const sendSession = (res, user, statusCode = 200) => {
    const token = signToken(user);
    res.cookie(COOKIE_NAME, token, cookieOptions());
    res.status(statusCode).json({ message: 'Authentication successful.', user: publicUser(user), token });
};

const register = async (req, res) => {
    const { name, email, password } = req.clean;

    if (await User.exists({ email })) {
        throw new AppError('An account with this email already exists.', 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await User.create({ name, email, password: hashedPassword, role: 'user' });
    sendSession(res, user, 201);
};

const login = async (req, res) => {
    const { email, password } = req.clean;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
        throw new AppError('Incorrect email or password.', 401);
    }

    sendSession(res, user);
};

const logout = (req, res) => {
    res.clearCookie(COOKIE_NAME, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/' });
    res.json({ message: 'Logged out successfully.' });
};

const me = (req, res) => res.json({ user: publicUser(req.user) });

module.exports = { register, login, logout, me };
