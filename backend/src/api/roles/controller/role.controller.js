import {
  getRolesService,
  getRoleStatsService,
  getRoleUsersService,
  updateUserRoleService,
} from '../service/role.service.js';

/**
 * List available roles.
 */
export const getRolesController = (
  req,
  res
) => {

  res.json({
    success: true,
    data: getRolesService(),
  });
};

/**
 * Retrieve role statistics.
 */
export const getRoleStatsController = async (
  req,
  res,
  next
) => {
  try {
    const data = await getRoleStatsService();

    res.json({
      success: true,
      data,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * List users with assigned roles.
 */
export const getRoleUsersController = async (
  req,
  res,
  next
) => {
  try {
    const {
      role,
      status,
      search,
    } = req.query;

    const users = await getRoleUsersService({
      role,
      status,
      search,
    });

    res.json({
      success: true,
      count: users.length,
      users,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Change user role.
 */
export const updateUserRoleController = async (
  req,
  res,
  next
) => {
  try {
    const user = await updateUserRoleService({
      id: Number(req.params.id),
      role: req.body.role,
      actorId: req.user.id,
    });

    res.json({
      success: true,
      message: 'User role updated',
      user,
    });

  } catch (error) {
    next(error);
  }
};