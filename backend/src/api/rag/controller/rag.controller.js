import { getDocumentMetadata } from "../services/rag.service.js";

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
