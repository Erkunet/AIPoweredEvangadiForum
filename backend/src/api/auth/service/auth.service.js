/**
 * Auth Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { safeExecute } from "../../../../db/config.js";
import { BadRequestError, UnauthenticatedError, } from "../../../utils/errors/index.js";
const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "1d";
if (!JWT_SECRET) {
    throw new Error("JWT_SECRET environment variable is required");
}
/**
 * Normalize Email for this module's workflow.
 */
const normalizeEmail = (email) => email.trim().toLowerCase();
/**
 * Check User Exists for this module's workflow.
 */
export const checkUserExists = async (email) => {
    const normalizedEmail = normalizeEmail(email);
    const sql = "SELECT user_id FROM users WHERE email = ? LIMIT 1";
    const rows = await safeExecute(sql, [normalizedEmail]);
    return rows.length > 0;
};
/**
 * Register Service for this module's workflow.
 */
export const registerService = async ({ firstName, lastName, email, password, }) => {
    const normalizedEmail = normalizeEmail(email);
    const userExists = await checkUserExists(normalizedEmail);
    if (userExists) {
        throw new BadRequestError("User already exists with this email.");
    }
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const sql = `
    INSERT INTO users
      (first_name, last_name, email, password_hash, role)
    VALUES (?, ?, ?, ?, ?)
  `;
    let result;
    try {
        result = await safeExecute(sql, [
            firstName,
            lastName,
            normalizedEmail,
            hashedPassword,
            "user",
        ]);
    }
    catch (error) {
        if (error?.code === "ER_DUP_ENTRY") {
            throw new BadRequestError("User already exists with this email.");
        }
        throw error;
    }
    return {
        id: result.insertId,
        firstName,
        lastName,
        email: normalizedEmail,
        role: "user",
    };
};
/**
 * Login Service for this module's workflow.
 */
export const loginService = async ({ email, password }) => {
    const normalizedEmail = normalizeEmail(email);
    const sql = `
    SELECT
      user_id,
      first_name,
      last_name,
      email,
      password_hash,
      role
    FROM users
    WHERE email = ?
    LIMIT 1
  `;
    const rows = await safeExecute(sql, [normalizedEmail]);
    if (rows.length === 0) {
        throw new UnauthenticatedError("Invalid email or password");
    }
    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
        throw new UnauthenticatedError("Invalid email or password");
    }
    const payload = {
        id: user.user_id,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
    };
    const token = jwt.sign(payload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN,
    });
    return {
        user: {
            id: user.user_id,
            firstName: user.first_name,
            lastName: user.last_name,
            email: user.email,
            role: user.role,
        },
        token,
    };
};
