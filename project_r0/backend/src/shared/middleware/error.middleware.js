import logger from "../utils/logger.js";
const errorHandler = (err, req, res, next) => {

  req.log.error({
    message: err.message,
    stack: err.stack,
    body: req.body,
    params: req.params,
    query: req.query
  }, 'unhandled error');



  const statusCode = err.status || err.statusCode || 500;

  if (err.statusCode === 413 || err.type === 'entity.too.large') {
    return res.status(413).json({ success: false, message: 'Payload too large' });
  }
  res.status(statusCode).json({
    success: false,
    message: err.message || "Internal Server Error",
    // Optional: include stack trace only in development mode
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};

export default errorHandler;