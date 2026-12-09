import path from "path";
import {
  createDocumentFromUploadService,
  searchInDocumentService,
  queryDocumentService,
  getDocumentMetaService,
  assertOwnedDocument,
  listDocumentsForUserService,
  deleteDocumentService,
} from "../service/rag.service.js";

// T-22: Upload PDF document   //KALEB
export const createDocumentController = async (req, res) => {
  const result = await createDocumentFromUploadService({
    file: req.file,
    userId: req.user.id,
  });

  res.status(201).json({
    success: true,
    message: "Document uploaded and processed successfully.",
    data: result,
  });
};

// T-23: Search inside uploaded PDF   //BIRHANU

export const searchInDocumentController = async (req, res) => {
  const result = await searchInDocumentService({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
    searchQuery: req.query.query,
    k: Number(req.query.k) || 5,
  });

  res.status(200).json({
    success: true,
    message: "Ranked chunk excerpts",
    data: result,
  });
};

// T-23 AI query grounded in an uploaded PDF document   //ERKU
export const queryDocumentController = async (req, res) => {
  const result = await queryDocumentService({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
    query: req.body.query,
  });

  res.status(200).json({
    success: true,
    message: "Answer and citations",
    data: result,
  });
};


// T-24: Get RAG document metadata   //BIRHAN
export const getDocumentMetaController = async (req, res) => {
  const result = await getDocumentMetaService({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: "Document fetched successfully.",
    data: result,
  });
};

// T-24: Stream an uploaded PDF document    //HABIBA
export const getDocumentFileController = async (req, res) => {
  // 1. Verify document ownership and get metadata
  const document = await assertOwnedDocument({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
  });

  // 2. Resolve the stored relative path to an absolute path
  const filePath = path.resolve(process.cwd(), document.storage_path);

  // 3. Set the PDF content type
  res.type("application/pdf");

  // 4. Stream the PDF file to the client
  res.sendFile(filePath);
};

// T-24: List all documents uploaded by the authenticated user   //NIGUSU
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


// T-24: Delete one RAG document and its associated chunks and vectors    //YOHANNES
export const deleteDocumentController = async (req, res) => {
  const result = await deleteDocumentService({
    documentId: Number(req.params.documentId),
    userId: req.user.id,
  });

  res.status(200).json({
    success: true,
    message: "Document deleted successfully.",
    data: result,
  });}