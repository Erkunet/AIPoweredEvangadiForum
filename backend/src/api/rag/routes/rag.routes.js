import express from "express";
import { validateDocumentIdParam } from "../validations/rag.validation.js";
import { getDocumentMetadataController } from "../controller/rag.controller.js";

const router = express.Router();

// GET /api/rag/documents/:documentId
router.get(
  "/documents/:documentId",
  validateDocumentIdParam,
  getDocumentMetadataController,
);

export default router;
