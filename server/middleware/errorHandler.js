const mongoose = require('mongoose');
const { ValidationError, CastError } = mongoose.Error;
const { AppError } = require('../utils/asyncHandler');
const { removeUploadedFile } = require('./upload');

const errorHandler = (error, req, res, next) => {
    if (req.file) removeUploadedFile(`/uploads/${req.file.filename}`);

    let statusCode = error.statusCode || 500;
    let message = error.message || 'Something went wrong.';

    if (error instanceof ValidationError) {
        statusCode = 400;
        message = Object.values(error.errors).map((item) => item.message).join(' ');
    } else if (error instanceof CastError) {
        statusCode = 400;
        message = 'Invalid identifier provided.';
    } else if (error.code === 11000) {
        statusCode = 409;
        message = 'This record already exists.';
    } else if (error.name === 'MulterError') {
        statusCode = 400;
        message = error.code === 'LIMIT_FILE_SIZE' ? 'Image must be smaller than 5 MB.' : error.message;
    } else if (!(error instanceof AppError)) {
        console.error(error);
        message = 'Internal server error.';
    }

    res.status(statusCode).json({ message, ...(statusCode === 500 ? {} : { error: true }) });
};

module.exports = errorHandler;
