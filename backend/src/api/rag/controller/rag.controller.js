import { getDocumentMetadata } from "../services/rag.service.js";
import fs from 'node:fs/promises';
import { createDocumentFromUploadService,listDocumentsForUserService,getDocumentMetaService,getDocumentFileService,deleteDocumentService,searchInDocumentService,queryDocumentService } from '../service/rag.service.js';


export async function getDocumentMetadataController(req, res, next) {
  try {
    const { documentId } = req.params;
    const document = await getDocumentMetadata({ documentId });

    return res.status(200).json({
      success: true,
      message: "Document metadata retrieved successfully.",
      data: document,
    });
  } catch (err) {
    return next(err);
  }
}

// T-24: List all documents uploaded by the authenticated user
export const listDocumentsController = async (req, res, next) => {
  try {
  const result = await listDocumentsForUserService({
    userId: req.user.id,
  });

  return res.status(200).json({
    success: true,
    message: "Documents fetched successfully.",
    data: result,
  });
} catch (err) {
  return next(err);
}
};


// Temporary placeholders for teammates' upcoming endpoints
const notImplemented = (req, res) =>
  res.status(501).json({ success: false, message: "Not implemented yet." });

export const createDocumentController = notImplemented;
export const getDocumentMetaController = getDocumentMetadataController;
export const getDocumentFileController = notImplemented;
export const deleteDocumentController = notImplemented;
export const searchInDocumentController = notImplemented;
export const queryDocumentController = notImplemented;