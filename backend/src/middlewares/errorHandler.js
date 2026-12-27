import AppError from '../errors/AppError.js';
import logger from '../utils/logger.js';

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;
  let code = 'INTERNAL_SERVER_ERROR';
  let message = 'Internal server error';

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    code = err.code;
    message = err.message;
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Invalid JSON payload';
  } else if (err.type === 'entity.too.large') {
    statusCode = 413;
    code = 'PAYLOAD_TOO_LARGE';
    message = 'Request payload is too large';
  } else if (
    err.type === 'charset.unsupported' ||
    err.type === 'encoding.unsupported'
  ) {
    statusCode = 415;
    code = 'UNSUPPORTED_ENCODING';
    message = 'Unsupported content encoding or charset';
  }

  const logPayload = {
    requestId: req.id,
    method: req.method,
    path: req.path,
    statusCode,
    code,
  };

  if (statusCode >= 500) {
    logger.error({ ...logPayload, err: err.message }, 'Unhandled server error');
  } else {
    logger.warn(logPayload, message);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
    },
  });
}

export default errorHandler;
