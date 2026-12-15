/**
 * Rag Upload Config Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
const uploadDirectory = path.resolve(process.cwd(), "uploads/rag");
fs.mkdirSync(uploadDirectory, { recursive: true });
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },
    filename: (req, file, cb) => {
        const uniqueName = `${crypto.randomUUID()}.pdf`;
        cb(null, uniqueName);
    },
});
/**
 * File Filter for this module's workflow.
 */
const fileFilter = (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
        return cb(new Error("Only PDF files are allowed."));
    }
    cb(null, true);
};
const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
    },
});
/**
 * Create Document Multer Error Handler for this module's workflow.
 */
export const createDocumentMulterErrorHandler = (req, res, next) => {
    upload.single("file")(req, res, (error) => {
        if (!error) {
            return next();
        }
        if (error instanceof multer.MulterError) {
            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    success: false,
                    message: "PDF file size must not exceed 10 MB.",
                });
            }
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        return res.status(400).json({
            success: false,
            message: error.message,
        });
    });
};
export default upload;
