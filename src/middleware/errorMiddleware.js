function notFound(req, res, next) {
  return res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
}

function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'Internal server error';

  if (error.code === 'ER_DUP_ENTRY') {
    statusCode = 400;
    message = 'This record already exists. Please use a unique value.';
  }

  if (error.code === 'ER_NO_REFERENCED_ROW_2' || error.code === 'ER_ROW_IS_REFERENCED_2') {
    statusCode = 400;
    message = 'This record cannot be saved because one of its linked IDs is invalid.';
  }

  res.status(statusCode).json({
    message,
    details: process.env.NODE_ENV === 'production' ? undefined : error.details
  });
}

module.exports = {
  notFound,
  errorHandler
};
