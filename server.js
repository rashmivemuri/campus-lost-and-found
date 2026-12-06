require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');

const connectDB = require('./server/config/db');
const errorHandler = require('./server/middleware/errorHandler');

const app = express();
const port = process.env.PORT || 5000;

app.set('trust proxy', 1);

const origins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((origin) => origin.trim())
    : true;

app.use(cors({ origin: origins, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html' }));

app.use('/api/auth', require('./server/routes/authRoutes'));
app.use('/api/items', require('./server/routes/itemRoutes'));
app.use('/api/claims', require('./server/routes/claimRoutes'));
app.use('/api/admin', require('./server/routes/adminRoutes'));

app.use('/api', (req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use(errorHandler);

connectDB().then(() => {
    app.listen(port, '0.0.0.0', () => console.log(`FOUND. running at http://0.0.0.0:${port}`));
});

module.exports = app;
