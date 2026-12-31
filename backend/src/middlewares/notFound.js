import AppError from '../errors/AppError.js';

function notFound(req, res, next) {
  next(new AppError('Route not found', 404, 'ROUTE_NOT_FOUND'));
}

export default notFound;
