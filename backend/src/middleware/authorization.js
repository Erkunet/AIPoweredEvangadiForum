import {
  ForbiddenError,
  UnauthenticatedError,
} from '../utils/errors/index.js';

export const authorizeRoles = (...roles) => {
  return (req, res, next) => {

    if (!req.user) {
      return next(
        new UnauthenticatedError(
          'Authentication invalid'
        )
      );
    }

    if (
      req.user.status !== 'active' ||
      !roles.includes(req.user.role)
    ) {
      return next(
        new ForbiddenError(
          'Access denied'
        )
      );
    }

    next();
  };
};