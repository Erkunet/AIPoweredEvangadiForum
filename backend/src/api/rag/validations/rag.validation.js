import { BadRequestError } from "../../../utils/errors/index.js";

export function validateDocumentIdParam(req, res, next) {
  const { documentId } = req.params;
  const numericId = Number(documentId);

  if (
    !documentId ||
    !/^\d+$/.test(String(documentId).trim()) ||
    !Number.isSafeInteger(numericId) ||
    numericId <= 0
  ) {
    return next(
      new BadRequestError("Invalid documentId: must be a positive integer."),
    );
  }

  req.params.documentId = numericId;
  return next();
}
