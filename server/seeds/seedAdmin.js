require('dotenv').config();

const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const seedAdmin = async () => {
    const email = process.env.ADMIN_EMAIL;
    const password = process.env.ADMIN_PASSWORD;
    const name = process.env.ADMIN_NAME || 'Portal Administrator';

    if (!email || !password || password.length < 8) {
        throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 8 characters) in .env before running this script.');
    }

    await connectDB();

    const hashedPassword = await bcrypt.hash(password, 12);
    const admin = await User.findOneAndUpdate(
        { email: email.toLowerCase().trim() },
        { $set: { name, password: hashedPassword, role: 'admin' } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    console.log(`Admin ready: ${admin.email} (role: ${admin.role})`);
    await mongoose.disconnect();
};

seedAdmin().catch(async (error) => {
    console.error('Admin seed failed:', error.message);
    await mongoose.disconnect();
    process.exit(1);
});
