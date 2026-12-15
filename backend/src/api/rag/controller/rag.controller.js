/**
 * Rag Controller Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import path from "path";
import { createDocumentFromUploadService, searchInDocumentService, queryDocumentService, getDocumentMetaService, assertOwnedDocument, listDocumentsForUserService, deleteDocumentService, } from "../service/rag.service.js";
/**
 * Create Document Controller for this module's workflow.
 */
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
/**
 * Search In Document Controller for this module's workflow.
 */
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
/**
 * Query Document Controller for this module's workflow.
 */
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
/**
 * Get Document Meta Controller for this module's workflow.
 */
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
/**
 * Get Document File Controller for this module's workflow.
 */
export const getDocumentFileController = async (req, res) => {
    const document = await assertOwnedDocument({
        documentId: Number(req.params.documentId),
        userId: req.user.id,
    });
    const filePath = path.resolve(process.cwd(), document.storage_path);
    res.type("application/pdf");
    res.sendFile(filePath);
};
/**
 * List Documents Controller for this module's workflow.
 */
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
    }
    catch (err) {
        return next(err);
    }
};
/**
 * Delete Document Controller for this module's workflow.
 */
export const deleteDocumentController = async (req, res) => {
    const result = await deleteDocumentService({
        documentId: Number(req.params.documentId),
        userId: req.user.id,
    });
    res.status(200).json({
        success: true,
        message: "Document deleted successfully.",
        data: result,
    });
};
