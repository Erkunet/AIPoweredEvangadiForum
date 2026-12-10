import express from "express";

import { authenticateUser } from "../../../middleware/authentication.js";

import {
  getProfileController,
  updateProfileController,
  changePasswordController,
} from "../controller/profile.controller.js";

import {
  updateProfileValidation,
  changePasswordValidation,
} from "../validations/profile.validation.js";

const router = express.Router();

// All profile routes require authentication.
router.use(authenticateUser);

// GET /api/profile
router.get("/", getProfileController);

// PATCH /api/profile
router.patch("/", updateProfileValidation, updateProfileController);

// PATCH /api/profile/password
router.patch("/password", changePasswordValidation, changePasswordController);

export default router;
