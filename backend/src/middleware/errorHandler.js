const ApiError = require('../utils/ApiError');

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ message: err.message });
  }

  // file upload errors (file too large etc.)
  if (err.name === 'MulterError') {
    const message = err.code === 'LIMIT_FILE_SIZE' ? 'Image must be smaller than 2 MB' : err.message;
    return res.status(400).json({ message });
  }

  // invalid JSON in request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON in request body' });
  }

  // prisma unique constraint error
  if (err.code === 'P2002') {
    const target = err.meta && err.meta.target ? String(err.meta.target) : '';
    const message = target.includes('email') ? 'Email is already registered' : 'Record already exists';
    return res.status(409).json({ message });
  }

  console.error(err);
  res.status(500).json({ message: 'Something went wrong, please try again later' });
}

module.exports = errorHandler;
