module.exports = (err, req, res, next) => {
  console.error(err);
  let status = err.statusCode || 500;
  let message = err.message || 'Something went wrong.';
  if (err.code === 'P2002') {
    status = 409;
    message = 'That email address is already registered.';
  }
  if (err.code === 'P2025') {
    status = 404;
    message = 'The requested record was not found.';
  }
  res.status(status).json({
    success: false,
    message: process.env.NODE_ENV === 'production' && status === 500
      ? 'Internal server error.' : message
  });
};
