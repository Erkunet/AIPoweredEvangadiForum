import { db as pool } from "../../../../db/config.js";
import { NotFoundError } from "../../../utils/errors/index.js";

export async function getDocumentMetadata({ documentId }) {
  const [rows] = await pool.query(
    `SELECT
       d.document_id,
       d.user_id,
       d.title,
       d.mime_type,
       d.storage_path,
       d.byte_size,
       d.status,
       d.error_message,
       d.created_at,
       d.updated_at,
       COUNT(dc.chunk_id) AS chunk_count
     FROM documents d
     LEFT JOIN document_chunks dc ON d.document_id = dc.document_id
     WHERE d.document_id = ?
     GROUP BY d.document_id
     LIMIT 1`,
    [documentId],
  );

  const document = rows[0];
  if (!document) {
    throw new NotFoundError("Document not found.");
  }

  return document;
}
