import {
  getAllUsersService,
  getUserByIdService,
  updateUserStatusService,
  getUserStatsService,
} from '../service/user.service.js';

/**
 * List all users.
 */
export const getAllUsersController = async (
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

    const users = await getAllUsersService({
      role,
      status,
      search,
    });

    res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      count: users.length,
      users,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get user details.
 */
export const getUserByIdController = async (
  req,
  res,
  next
) => {
  try {
    const user = await getUserByIdService(
      Number(req.params.id)
    );

    res.json({
      success: true,
      user,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Update user status.
 */
export const updateUserStatusController = async (
  req,
  res,
  next
) => {
  try {
    const user = await updateUserStatusService({
      id: Number(req.params.id),
      status: req.body.status,
      actorId: req.user.id,
    });

    res.json({
      success: true,
      message: 'User status updated',
      user,
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve dashboard statistics.
 */
export const getUserStatsController = async (
  req,
  res,
  next
) => {
  try {
    const data = await getUserStatsService();

    res.json({
      success: true,
      data,
    });

  } catch (error) {
    next(error);
  }
};