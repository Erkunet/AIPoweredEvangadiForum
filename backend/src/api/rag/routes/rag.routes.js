/**
 * Rag Routes Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import express from "express";
import { authenticateUser } from "../../../middleware/authentication.js";
import { createDocumentMulterErrorHandler } from "../config/rag.upload.config.js";
import { createDocumentController, searchInDocumentController, queryDocumentController, getDocumentMetaController, getDocumentFileController, listDocumentsController, deleteDocumentController, } from "../controller/rag.controller.js";
import { searchInDocumentValidation, queryDocumentValidation, documentIdParamValidation, } from "../validation/rag.validation.js";
const router = express.Router();
router.post("/documents", authenticateUser, createDocumentMulterErrorHandler, createDocumentController);
router.get("/documents", authenticateUser, listDocumentsController);
router.get("/documents/:documentId", authenticateUser, documentIdParamValidation, getDocumentMetaController);
router.get("/documents/:documentId/file", authenticateUser, documentIdParamValidation, getDocumentFileController);
router.get("/documents/:documentId/search", authenticateUser, searchInDocumentValidation, searchInDocumentController);
router.post("/documents/:documentId/query", authenticateUser, queryDocumentValidation, queryDocumentController);
router.delete("/documents/:documentId", authenticateUser, documentIdParamValidation, deleteDocumentController);
export default router;
