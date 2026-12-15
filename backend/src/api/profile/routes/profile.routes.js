/**
 * Profile Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { getProfileController, updateProfileController, changePasswordController, } from "../controller/profile.controller.js";
import { updateProfileValidation, changePasswordValidation, } from "../validations/profile.validation.js";
const router = express.Router();
router.use(authenticateUser);
router.get("/", getProfileController);
router.patch("/", updateProfileValidation, updateProfileController);
router.patch("/password", changePasswordValidation, changePasswordController);
export default router;
