/**
 * Index Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import http from "http";
import { db } from "./db/config.js";
import { mainRouter } from "./src/api/routes.js";
import { errorHandler } from "./src/middleware/error-handler.js";
import { initializeSocket } from "./src/socket/socket.js";
import cors from "cors";
const app = express();
const port = process.env.PORT || 3778;
const server = http.createServer(app);
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get("/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date() });
});
app.use("/api", mainRouter);
app.use(errorHandler);
/**
 * Start Server for this module's workflow.
 */
const startServer = async () => {
    try {
        const connection = await db.getConnection();
        console.log("Database connection established successfully.");
        connection.release();
        initializeSocket(server);
        server.listen(port, (err) => {
            if (err) {
                console.error("Failed to start the server:", err.message);
                process.exit(1);
            }
            console.log(`Server running on port http://localhost:${port}`);
        });
    }
    catch (error) {
        console.error("Failed to connect to the database. Server not started.", error.message);
        process.exit(1);
    }
};
startServer();
