/**
 * Config Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import dotenv from "dotenv";
dotenv.config();
import mysql from "mysql2/promise";
export const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "",
    password: process.env.DB_PASS || "",
    database: process.env.DB_NAME || "evangadi-forum",
});
/**
 * Ensure Params for this module's workflow.
 */
const ensureParams = (params) => {
    if (params === undefined || params === null) {
        throw new Error("SQL parameters are required");
    }
    const isArray = Array.isArray(params);
    const isObject = !isArray && typeof params === "object";
    if (!isArray && !isObject) {
        throw new Error("SQL parameters must be an array or object");
    }
};
/**
 * Safe Execute for this module's workflow.
 */
export const safeExecute = async (sql, params) => {
    if (typeof sql !== "string" || sql.trim().length === 0) {
        throw new Error("SQL query must be a non-empty string");
    }
    ensureParams(params);
    const [result] = await db.execute(sql, params);
    return result;
};
