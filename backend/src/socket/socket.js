/**
 * Socket Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { Server } from "socket.io";
import jwt from "jsonwebtoken";
import { safeExecute } from "../../db/config.js";
let io = null;
/**
 * Initialize Socket for this module's workflow.
 */
export const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: "http://localhost:5173",
            methods: ["GET", "POST"],
        },
    });
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;
            if (!token) {
                return next(new Error("Authentication required"));
            }
            const payload = jwt.verify(token, process.env.JWT_SECRET);
            if (!Number.isInteger(payload?.id) ||
                payload.id < 1 ||
                !Number.isFinite(payload.exp)) {
                return next(new Error("Authentication invalid"));
            }
            const rows = await safeExecute(`
        SELECT
          user_id AS id,
          first_name AS firstName,
          last_name AS lastName
        FROM users
        WHERE user_id = ?
        LIMIT 1
        `, [payload.id]);
            if (!rows.length) {
                return next(new Error("Authentication invalid"));
            }
            socket.data.user = rows[0];
            socket.data.expiresAt = payload.exp * 1000;
            next();
        }
        catch (error) {
            next(new Error("Authentication invalid"));
        }
    });
    io.on("connection", (socket) => {
        const userId = socket.data.user.id;
        socket.join(`user:${userId}`);
        console.log(`Socket connected: User ${userId}`);
        const remainingTime = socket.data.expiresAt - Date.now();
        const timer = setTimeout(() => {
            socket.disconnect(true);
        }, Math.max(0, Math.min(remainingTime, 2147483647)));
        socket.on("disconnect", () => {
            clearTimeout(timer);
            console.log(`Socket disconnected: User ${userId}`);
        });
    });
    console.log("Socket.IO initialized");
    return io;
};
/**
 * Emit Notification for this module's workflow.
 */
export const emitNotification = (userId, event = "notification:new") => {
    if (!io)
        return;
    io.to(`user:${userId}`).emit(event);
};
/**
 * Disconnect User Sockets for this module's workflow.
 */
export const disconnectUserSockets = (userId) => {
    if (!io)
        return;
    io.in(`user:${userId}`).disconnectSockets(true);
};
