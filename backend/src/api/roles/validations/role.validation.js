// Reuse existing user validation rules for Role Management.
export {
  getAllUsersValidation as getRoleUsersValidation,
  updateUserRoleValidation,
} from '../../users/validations/user.validation.js';