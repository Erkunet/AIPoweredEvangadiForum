
import express from "express";

import { authenticateUser } from '../../middleware/authentication.js';
import { handlePdfUpload } from './rag.upload.js';
import { validateDocumentIdParam,documentIdParamValidation,searchDocumentValidation,queryDocumentValidation } from './rag.validation.js';
import { createDocumentController,listDocumentsController,getDocumentMetaController,getDocumentFileController,deleteDocumentController,searchInDocumentController,queryDocumentController } from './rag.controller.js';
const router=express.Router();
router.use(authenticateUser);


// GET /api/rag/documents/:documentId
router.get(
  "/documents/:documentId",
  validateDocumentIdParam,
  getDocumentMetadataController,
);

export default router;
