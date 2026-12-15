/**
 * Rag Service Js: Application logic and supporting utilities.
 * Defines the module's responsibilities and public behavior.
 */
import { apiClient } from "../core/api.client.js";
/**
 * List Documents for this module's workflow.
 */
export const listDocuments = () => apiClient.get("/api/rag/documents");
/**
 * Upload Pdf for this module's workflow.
 */
export const uploadPdf = async (file) => {
    if (!file) {
        throw new Error("Please choose a PDF file first.");
    }
    const isPdf = file.type === "application/pdf" || file.name?.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
        throw new Error("Only PDF files can be uploaded.");
    }
    const formData = new FormData();
    formData.append("file", file, file.name);
    return apiClient.post("/api/rag/documents", formData, {
        timeout: 5 * 60 * 1000,
    });
};
/**
 * Get Document Meta for this module's workflow.
 */
export const getDocumentMeta = (documentId) => apiClient.get(`/api/rag/documents/${documentId}`);
/**
 * Delete Document for this module's workflow.
 */
export const deleteDocument = (documentId) => apiClient.delete(`/api/rag/documents/${documentId}`);
/**
 * Search In Document for this module's workflow.
 */
export const searchInDocument = (documentId, query, k = 10) => apiClient.get(`/api/rag/documents/${documentId}/search`, {
    params: { query, k },
});
/**
 * Query Document for this module's workflow.
 */
export const queryDocument = (documentId, query) => apiClient.post(`/api/rag/documents/${documentId}/query`, { query });
/**
 * Fetch Pdf Object Url for this module's workflow.
 */
export const fetchPdfObjectUrl = async (documentId) => {
    const res = await apiClient.get(`/api/rag/documents/${documentId}/file`, {
        responseType: "blob",
    });
    return URL.createObjectURL(res.data);
};
