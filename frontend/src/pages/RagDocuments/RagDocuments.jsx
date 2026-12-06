
import React, { useCallback, useEffect, useRef, useState } from "react";
import { FileUp, Search, Sparkles, Trash2, Upload } from "lucide-react";
import {
  deleteDocument,
  fetchPdfObjectUrl,
  listDocuments,
  queryDocument,
  searchInDocument,
  uploadPdf,
} from "../../services/rag/rag.service.js";
import RagAnswerBody from "../../components/RagAnswerBody/RagAnswerBody";
import styles from "./RagDocuments.module.css";

const TABS = {
  ALL: "all",
  ASK: "ask",
  SEARCH: "search",
  PREVIEW: "preview",
};

const getDocId = (doc) => doc?.documentId ?? doc?.document_id ?? doc?.id;
const getDocTitle = (doc) =>
  doc?.title ?? doc?.fileName ?? doc?.file_name ?? doc?.name ?? "Untitled PDF";
const getDocStatus = (doc) => (doc?.status ?? "ready").toLowerCase();

const formatFileSize = (bytes) => {
  if (!bytes && bytes !== 0) return "";
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const normalizeDocuments = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.documents)) return payload.documents;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const normalizeSearchResults = (payload) => {
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.excerpts)) return payload.excerpts;
  if (Array.isArray(payload?.chunks)) return payload.chunks;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

export default function RagDocuments() {
  const fileInputRef = useRef(null);

  const [documents, setDocuments] = useState([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [listError, setListError] = useState("");

  const [selectedFile, setSelectedFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [activeDocId, setActiveDocId] = useState(null);
  const [activeTab, setActiveTab] = useState(TABS.ALL);

  const [pdfUrl, setPdfUrl] = useState("");
  const [isLoadingPreview, setIsLoadingPreview] = useState(false);
  const [previewError, setPreviewError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [question, setQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState(null);
  const [isAsking, setIsAsking] = useState(false);
  const [askError, setAskError] = useState("");

  const activeDocument =
    documents.find((doc) => String(getDocId(doc)) === String(activeDocId)) ||
    null;
  const activeStatus = activeDocument ? getDocStatus(activeDocument) : null;

  const loadDocuments = useCallback(async ({ silent = false } = {}) => {
    if (!silent) {
      setIsLoadingDocs(true);
      setListError("");
    }
    try {
      const data = await listDocuments();
      setDocuments(normalizeDocuments(data));
      setListError("");
    } catch (err) {
      if (!silent) {
        setListError(err?.message || "Could not load documents.");
      }
    } finally {
      if (!silent) {
        setIsLoadingDocs(false);
      }
    }
  }, []);

  useEffect(() => {
    loadDocuments();
  }, [loadDocuments]);

  useEffect(() => {
    if (!activeDocument || activeStatus !== "processing") return;
    const interval = setInterval(() => {
      loadDocuments({ silent: true });
    }, 3000);
    return () => clearInterval(interval);
  }, [activeDocument, activeStatus, loadDocuments]);

  useEffect(() => {
    let createdUrl = "";
    let cancelled = false;

    setPdfUrl("");
    setPreviewError("");

    if (!activeDocument || activeStatus !== "ready") {
      setIsLoadingPreview(false);
      return undefined;
    }

    const docId = getDocId(activeDocument);
    setIsLoadingPreview(true);

    fetchPdfObjectUrl(docId)
      .then((urlOrBlob) => {
        if (cancelled) {
          if (typeof urlOrBlob === "string" && urlOrBlob.startsWith("blob:")) {
            URL.revokeObjectURL(urlOrBlob);
          }
          return;
        }
        if (typeof urlOrBlob === "string") {
          createdUrl = urlOrBlob;
          setPdfUrl(urlOrBlob);
        } else if (urlOrBlob instanceof Blob) {
          createdUrl = URL.createObjectURL(urlOrBlob);
          setPdfUrl(createdUrl);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setPreviewError(err?.message || "Could not load document preview.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoadingPreview(false);
        }
      });

    return () => {
      cancelled = true;
      if (createdUrl && createdUrl.startsWith("blob:")) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [activeDocument, activeStatus]);

  const handleSelectFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
  };

  const handleFileInputChange = (e) => {
    const file = e.target.files?.[0];
    handleSelectFile(file);
    e.target.value = "";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleSelectFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile || isUploading) return;
    setIsUploading(true);
    setListError("");
    try {
      await uploadPdf(selectedFile);
      setSelectedFile(null);
      await loadDocuments({ silent: true });
    } catch (err) {
      setListError(err?.message || "Could not upload document.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteDocument = async (e, doc) => {
    e.stopPropagation();
    const docId = getDocId(doc);
    if (!docId || deletingId) return;

    setDeletingId(docId);
    setListError("");
    try {
      await deleteDocument(docId);
      setDocuments((prev) =>
        prev.filter((item) => String(getDocId(item)) !== String(docId)),
      );
      if (String(activeDocId) === String(docId)) {
        setActiveDocId(null);
        setSearchResults([]);
        setSearchError("");
        setAiAnswer(null);
        setAskError("");
      }
    } catch (err) {
      setListError(err?.message || "Could not delete document.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleSelectDocument = (doc) => {
    setActiveDocId(getDocId(doc));
    setSearchResults([]);
    setSearchError("");
    setAiAnswer(null);
    setAskError("");
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!activeDocument || activeStatus !== "ready") return;
    const trimmed = searchQuery.trim();
    if (!trimmed) return;

    setIsSearching(true);
    setSearchError("");
    try {
      const data = await searchInDocument(getDocId(activeDocument), trimmed);
      setSearchResults(normalizeSearchResults(data));
    } catch (err) {
      setSearchError(err?.message || "Search failed.");
    } finally {
      setIsSearching(false);
    }
  };

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!activeDocument || activeStatus !== "ready") return;
    const trimmed = question.trim();
    if (!trimmed) return;

    setIsAsking(true);
    setAskError("");
    try {
      const data = await queryDocument(getDocId(activeDocument), trimmed);
      setAiAnswer(data);
    } catch (err) {
      setAskError(err?.message || "Could not get an answer.");
    } finally {
      setIsAsking(false);
    }
  };

  const showPreview = activeTab === TABS.ALL || activeTab === TABS.PREVIEW;
  const showSearch = activeTab === TABS.ALL || activeTab === TABS.SEARCH;
  const showAsk = activeTab === TABS.ALL || activeTab === TABS.ASK;

  return (
    <div className={styles.page}>
      <section className={styles.headerCard}>
        <p className={styles.eyebrow}>KNOWLEDGE BASE</p>
        <h1 className={styles.pageTitle}>Private PDF library</h1>
        <p className={styles.pageSubtitle}>
          Upload study or reference PDFs to your own workspace. Each file is
          indexed for semantic search and optional AI answers that cite passages
          from that document only. File size limits apply on the server; other
          users never see your uploads.
        </p>
      </section>

      {listError && (
        <div className={styles.bannerError} role="alert">
          {listError}
        </div>
      )}

      <div className={styles.mainGrid}>
        <aside className={styles.libraryCard}>
          <div>
            <h2 className={styles.sectionHeading}>Library</h2>
            <p className={styles.sectionSubtext}>
              Add PDFs here. Processing runs once per upload.
            </p>
          </div>

          <div
            className={`${styles.dropzone} ${isDragging ? styles.dropzoneActive : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            <p className={styles.dropzoneHint}>
              Accepted format: PDF. Maximum file size is enforced by the server.
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf,.pdf"
              className={styles.hiddenInput}
              onChange={handleFileInputChange}
            />

            <div className={styles.uploadActions}>
              <button
                type="button"
                className={styles.chooseBtn}
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                <FileUp size={14} />
                <span>Choose file</span>
              </button>

              <button
                type="button"
                className={styles.uploadBtn}
                onClick={handleUpload}
                disabled={!selectedFile || isUploading}
              >
                <Upload size={14} />
                <span>{isUploading ? "Uploading..." : "Upload"}</span>
              </button>
            </div>

            {isUploading && selectedFile ? (
              <div className={styles.uploadingFileBox}>
                <span className={styles.uploadingFileMeta}>
                  {selectedFile.name}
                </span>
                <span className={styles.uploadingFileSize}>
                  {formatFileSize(selectedFile.size)}
                </span>
              </div>
            ) : (
              <p className={styles.fileStatusText}>
                {selectedFile
                  ? `${selectedFile.name} (${formatFileSize(selectedFile.size)})`
                  : "No file selected."}
              </p>
            )}
          </div>

          {isLoadingDocs ? (
            <p className={styles.statusMessage}>Loading your library...</p>
          ) : documents.length === 0 ? (
            <p className={styles.statusMessage}>
              Your library is empty. Upload a PDF to index it for search and
              Q&amp;A.
            </p>
          ) : (
            <div className={styles.docList}>
              {documents.map((doc) => {
                const docId = getDocId(doc);
                const status = getDocStatus(doc);
                const isSelected = String(docId) === String(activeDocId);
                const isReady = status === "ready";

                return (
                  <div
                    key={docId}
                    role="button"
                    tabIndex={0}
                    className={`${styles.docItem} ${isSelected ? styles.docItemActive : ""}`}
                    onClick={() => handleSelectDocument(doc)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        handleSelectDocument(doc);
                      }
                    }}
                  >
                    <div className={styles.docItemInfo}>
                      <span className={styles.docTitle}>
                        {getDocTitle(doc)}
                      </span>
                      <span
                        className={
                          isReady ? styles.badgeReady : styles.badgeProcessing
                        }
                      >
                        {status.toUpperCase()}
                      </span>
                    </div>

                    <button
                      type="button"
                      className={styles.deleteBtn}
                      aria-label={`Delete ${getDocTitle(doc)}`}
                      disabled={deletingId === docId}
                      onClick={(e) => handleDeleteDocument(e, doc)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        <section className={styles.rightPanel}>
          {!activeDocument ? (
            <div className={styles.placeholderBox}>
              Choose a document from the library to open the reader, run
              semantic search over its text, and ask questions with AI-assisted
              answers grounded in that file.
            </div>
          ) : activeStatus !== "ready" ? (
            <div className={styles.placeholderBox}>
              This document is not ready for preview or AI tools. Current
              status: <strong>{activeStatus}</strong>.
            </div>
          ) : (
            <>
              <div className={styles.docHeader}>
                <h2 className={styles.docHeaderTitle}>
                  {getDocTitle(activeDocument)}
                </h2>
              </div>

              <div
                className={styles.tabBar}
                role="tablist"
                aria-label="Document views"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === TABS.ALL}
                  className={`${styles.tabBtn} ${activeTab === TABS.ALL ? styles.tabBtnActive : ""}`}
                  onClick={() => setActiveTab(TABS.ALL)}
                >
                  All Views
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === TABS.ASK}
                  className={`${styles.tabBtn} ${activeTab === TABS.ASK ? styles.tabBtnActive : ""}`}
                  onClick={() => setActiveTab(TABS.ASK)}
                >
                  Ask AI
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === TABS.SEARCH}
                  className={`${styles.tabBtn} ${activeTab === TABS.SEARCH ? styles.tabBtnActive : ""}`}
                  onClick={() => setActiveTab(TABS.SEARCH)}
                >
                  Search
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === TABS.PREVIEW}
                  className={`${styles.tabBtn} ${activeTab === TABS.PREVIEW ? styles.tabBtnActive : ""}`}
                  onClick={() => setActiveTab(TABS.PREVIEW)}
                >
                  Preview
                </button>
              </div>

              {showPreview && (
                <div className={styles.readerSection}>
                  <div>
                    <h2 className={styles.sectionHeading}>Reader</h2>
                    <p className={styles.sectionSubtext}>
                      Inline preview of the selected PDF.
                    </p>
                  </div>

                  <div className={styles.previewBox}>
                    {isLoadingPreview ? (
                      <p className={styles.previewLoadingText}>
                        Loading document preview...
                      </p>
                    ) : previewError ? (
                      <div className={styles.inlineError}>{previewError}</div>
                    ) : pdfUrl ? (
                      <iframe
                        title={`PDF Preview - ${getDocTitle(activeDocument)}`}
                        src={pdfUrl}
                        className={styles.pdfIframe}
                      />
                    ) : null}
                  </div>
                </div>
              )}

              {showSearch && (
                <form className={styles.toolSection} onSubmit={handleSearch}>
                  <div>
                    <h2 className={styles.sectionHeading}>Semantic search</h2>
                    <p className={styles.sectionSubtext}>
                      Finds passages by meaning (embeddings), not only exact
                      keywords.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="rag-search-query"
                      className={styles.fieldLabel}
                    >
                      Search query
                    </label>
                    <input
                      id="rag-search-query"
                      type="text"
                      className={styles.textInput}
                      placeholder="Describe the topic or phrase you are looking for"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className={styles.primaryActionBtn}
                    disabled={isSearching || !searchQuery.trim()}
                  >
                    <Search size={14} />
                    <span>{isSearching ? "Searching..." : "Search"}</span>
                  </button>

                  {searchError && (
                    <div className={styles.inlineError} role="alert">
                      {searchError}
                    </div>
                  )}

                  {searchResults.length > 0 && (
                    <div className={styles.resultsList}>
                      {searchResults.map((item, idx) => {
                        const excerpt =
                          item?.content ?? item?.excerpt ?? item?.text ?? "";
                        const score = item?.score ?? item?.similarity;

                        return (
                          <div
                            key={item?.id ?? idx}
                            className={styles.excerptCard}
                          >
                            <div className={styles.excerptHeader}>
                              <span>Excerpt #{idx + 1}</span>
                              {score !== undefined && score !== null && (
                                <span>
                                  Similarity:{" "}
                                  {typeof score === "number"
                                    ? score.toFixed(3)
                                    : score}
                                </span>
                              )}
                            </div>
                            <p className={styles.excerptText}>{excerpt}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </form>
              )}

              {showAsk && (
                <form className={styles.toolSection} onSubmit={handleAsk}>
                  <div>
                    <h2 className={styles.sectionHeading}>Ask with AI</h2>
                    <p className={styles.sectionSubtext}>
                      Answers use only retrieved excerpts from this PDF, with
                      citations where possible. When the document includes code,
                      the reply may show it in formatted blocks you can copy.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="rag-ai-question"
                      className={styles.fieldLabel}
                    >
                      Question
                    </label>
                    <textarea
                      id="rag-ai-question"
                      className={styles.textareaInput}
                      placeholder="Ask a clear question in plain language. If the document does not cover it, the model should say so."
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                    />
                  </div>

                  <button
                    type="submit"
                    className={styles.primaryActionBtn}
                    disabled={isAsking || !question.trim()}
                  >
                    <Sparkles size={14} />
                    <span>{isAsking ? "Asking..." : "Ask"}</span>
                  </button>

                  {askError && (
                    <div className={styles.inlineError} role="alert">
                      {askError}
                    </div>
                  )}

                  {aiAnswer && !askError && (
                    <div className={styles.answerBox}>
                      <RagAnswerBody answer={aiAnswer} />
                    </div>
                  )}
                </form>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}