
/**
 * Dashboard: default home after login; question list, quick actions, URL-driven search.
 * Data: question.service.js (getQuestions, searchQuestionsSemantic).
 */

import { useEffect, useState, useMemo } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import {
  SquarePen,
  Layers,
  BookOpen,
  MessageSquare,
  Clock,
  User,
  Bookmark,
} from "lucide-react";

import { useAuth } from "../../contexts/AuthContext";

import {
  getQuestions,
  searchQuestionsSemantic,
  deleteQuestion,
} from "../../services/questions/question.service.js";

import {
  addBookmark,
  removeBookmark,
  getUserBookmarks,
} from "../../services/bookmark/bookmark.service.js";

import styles from "./Dashboard.module.css";

function getInitials(nameOrEmail = "") {
  const cleaned = String(nameOrEmail || "").trim();
  if (!cleaned) return "EF";

  const parts = cleaned.split(/\s+/);

  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }

  return cleaned.slice(0, 2).toUpperCase();
}

function getAvatarColor(seed = "") {
  const palette = [
    "#0ea5e9",
    "#22c55e",
    "#38bdf8",
    "#2dd4bf",
    "#f97316",
    "#a855f7",
  ];

  let hash = 0;
  const str = String(seed || "user");

  for (let i = 0; i < str.length; i += 1) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }

  return palette[Math.abs(hash) % palette.length];
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return "Recently";

  const date = new Date(dateInput);

  if (Number.isNaN(date.getTime())) return String(dateInput);

  const seconds = Math.floor((date.getTime() - Date.now()) / 1000);

  if (Math.abs(seconds) < 60) return "Just now";

  const formatter = new Intl.RelativeTimeFormat("en", {
    numeric: "auto",
  });

  const units = [
    { name: "year", seconds: 31536000 },
    { name: "month", seconds: 2592000 },
    { name: "week", seconds: 604800 },
    { name: "day", seconds: 86400 },
    { name: "hour", seconds: 3600 },
    { name: "minute", seconds: 60 },
  ];

  for (const unit of units) {
    if (Math.abs(seconds) >= unit.seconds) {
      return formatter.format(Math.round(seconds / unit.seconds), unit.name);
    }
  }

  return "Just now";
}

function getAuthorName(item, fallbackName = "Learner") {
  const authorObj =
    item?.author && typeof item.author === "object" ? item.author : null;

  return (
    authorObj?.fullName ||
    [authorObj?.firstName, authorObj?.lastName].filter(Boolean).join(" ") ||
    authorObj?.username ||
    (typeof item?.author === "string" && item.author.trim()) ||
    item?.author_name ||
    item?.user_name ||
    item?.username ||
    item?.authorName ||
    [item?.firstName, item?.lastName].filter(Boolean).join(" ") ||
    [item?.first_name, item?.last_name].filter(Boolean).join(" ") ||
    fallbackName
  );
}

const getQuestionsFromResponse = (response) => {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.questions)) return result.questions;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.matches)) return result.matches;
  if (Array.isArray(result?.data)) return result.data;

  if (Array.isArray(result?.data?.questions)) {
    return result.data.questions;
  }

  if (Array.isArray(result?.data?.results)) {
    return result.data.results;
  }

  return [];
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const urlQuery = (searchParams.get("q") || "").trim();
  const semanticQuery = (searchParams.get("semantic") || "").trim();
  const filterParam = searchParams.get("filter") || "";

  const [questions, setQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const QUESTIONS_PER_PAGE = 5;

  // Bookmark states
  const [bookmarkedQuestionIds, setBookmarkedQuestionIds] = useState(new Set());

  const [bookmarkLoadingIds, setBookmarkLoadingIds] = useState(new Set());

  const [bookmarkError, setBookmarkError] = useState("");

  // Delete question states
  const [deletingQuestionHash, setDeletingQuestionHash] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  // Load questions
  useEffect(() => {
    let isMounted = true;

    async function loadQuestions() {
      setIsLoading(true);
      setError("");

      try {
        let result;

        if (semanticQuery) {
          result = await searchQuestionsSemantic(semanticQuery);
        } else if (urlQuery) {
          result = await getQuestions({ search: urlQuery });
        } else {
          result = await getQuestions();
        }

        if (isMounted) {
          setQuestions(getQuestionsFromResponse(result));
        }
      } catch (err) {
        if (isMounted) {
          setQuestions([]);

          setError(
            err?.response?.data?.message ||
              err?.response?.data?.msg ||
              err?.message ||
              "Failed to load questions.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadQuestions();

    return () => {
      isMounted = false;
    };
  }, [urlQuery, semanticQuery]);

  // Load the user's existing bookmarks
  useEffect(() => {
    let isMounted = true;

    async function loadBookmarks() {
      try {
        const response = await getUserBookmarks();

        const savedBookmarks = Array.isArray(response?.data)
          ? response.data
          : [];

        if (isMounted) {
          setBookmarkedQuestionIds(
            new Set(savedBookmarks.map((item) => String(item.question_id))),
          );
        }
      } catch (err) {
        if (isMounted) {
          setBookmarkError(
            err?.response?.data?.message || "Unable to load your bookmarks.",
          );
        }
      }
    }

    loadBookmarks();

    return () => {
      isMounted = false;
    };
  }, []);

  const firstName =
    user?.firstName?.trim() ||
    user?.first_name?.trim() ||
    user?.name?.trim()?.split(" ")[0] ||
    "";

  const welcomeLine = firstName
    ? `Good to see you, ${firstName}.`
    : "Welcome to the forum.";

  const currentUserId = user?.user_id ?? user?.userId ?? user?.id ?? null;

  const getReplyCount = (item) => {
    const raw =
      item?.replyCount ??
      item?.reply_count ??
      item?.answerCount ??
      item?.answersCount ??
      item?.answer_count ??
      0;

    const count = Number(raw);

    return Number.isNaN(count) ? 0 : count;
  };

  const isOwnedByCurrentUser = (item) => {
    if (item?.is_yours || item?.isMine || item?.mine) return true;

    if (currentUserId == null) return false;

    const ownerId =
      item?.user_id ??
      item?.userId ??
      item?.author_id ??
      item?.authorId ??
      item?.author?.userId ??
      item?.author?.id ??
      null;

    if (ownerId == null) return false;

    return String(ownerId) === String(currentUserId);
  };

  const visibleQuestions = useMemo(() => {
    const base =
      filterParam === "yours"
        ? questions.filter(isOwnedByCurrentUser)
        : questions;

    if (sortOrder === "oldest") {
      return [...base].reverse();
    }

    return base;
  }, [questions, filterParam, sortOrder, currentUserId]);

  // Reset to page 1 when search, filter, or sorting changes
  useEffect(() => {
    setCurrentPage(1);
  }, [urlQuery, semanticQuery, filterParam, sortOrder]);

  // Calculate the total number of pages
  const totalPages = Math.ceil(
    visibleQuestions.length / QUESTIONS_PER_PAGE,
  );

  // Keep the current page valid after deleting questions
  const safeCurrentPage = Math.min(
    currentPage,
    Math.max(totalPages, 1),
  );

  // Calculate the starting index of the current page
  const startIndex = (safeCurrentPage - 1) * QUESTIONS_PER_PAGE;

  // Display only five questions on the current page
  const paginatedQuestions = visibleQuestions.slice(
    startIndex,
    startIndex + QUESTIONS_PER_PAGE,
  );

  const stats = useMemo(() => {
    const totalQuestions = questions.length;
    let totalReplies = 0;
    let unanswered = 0;
    let yours = 0;

    for (const item of questions) {
      const count = getReplyCount(item);

      totalReplies += count;

      if (count === 0) unanswered += 1;
      if (isOwnedByCurrentUser(item)) yours += 1;
    }

    return {
      totalQuestions,
      totalReplies,
      unanswered,
      yours,
    };
  }, [questions, currentUserId]);

  const openQuestion = (item) => {
    const questionHash =
      item?.questionHash ??
      item?.question_hash ??
      item?.questionId ??
      item?.question_id ??
      item?.id;

    if (!questionHash) return;

    navigate(`/questions/${questionHash}`);
  };

  // Add or remove a bookmark
  const handleToggleBookmark = async (e, questionId) => {
    e.stopPropagation();

    if (!questionId) {
      setBookmarkError("Question ID is missing.");
      return;
    }

    const id = String(questionId);

    if (bookmarkLoadingIds.has(id)) return;

    const isBookmarked = bookmarkedQuestionIds.has(id);

    setBookmarkLoadingIds((previous) => {
      const updated = new Set(previous);
      updated.add(id);
      return updated;
    });

    setBookmarkError("");

    try {
      if (isBookmarked) {
        await removeBookmark(questionId);

        setBookmarkedQuestionIds((previous) => {
          const updated = new Set(previous);
          updated.delete(id);
          return updated;
        });
      } else {
        await addBookmark(Number(questionId));

        setBookmarkedQuestionIds((previous) => {
          const updated = new Set(previous);
          updated.add(id);
          return updated;
        });
      }
    } catch (err) {
      setBookmarkError(
        err?.response?.data?.message ||
          "Unable to update bookmark. Please try again.",
      );
    } finally {
      setBookmarkLoadingIds((previous) => {
        const updated = new Set(previous);
        updated.delete(id);
        return updated;
      });
    }
  };

  // T-26: Delete Question
  const handleDeleteQuestion = async (e, questionHash) => {
    e.stopPropagation();

    if (!questionHash || deletingQuestionHash) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this question?",
    );

    if (!confirmed) return;

    setDeletingQuestionHash(questionHash);
    setDeleteError("");

    try {
      await deleteQuestion(questionHash);

      // Remove the deleted question from the dashboard
      setQuestions((previous) =>
        previous.filter(
          (question) =>
            (question.questionHash || question.question_hash) !== questionHash,
        ),
      );
    } catch (err) {
      setDeleteError(
        err?.response?.data?.message ||
          "Unable to delete question. Please try again.",
      );
    } finally {
      setDeletingQuestionHash(null);
    }
  };

  const handleToggleYoursFilter = (e) => {
    e.preventDefault();

    const nextParams = new URLSearchParams(searchParams);

    if (filterParam === "yours") {
      nextParams.delete("filter");
    } else {
      nextParams.set("filter", "yours");
    }

    setSearchParams(nextParams);
  };

  const hasActiveFilterOrSearch = Boolean(
    urlQuery || semanticQuery || filterParam === "yours",
  );

  return (
    <main className={styles.pageWrapper}>
      <section className={styles.heroCard}>
        <span className={styles.eyebrow}>FORUM HOME</span>

        <h1 className={styles.welcomeTitle}>{welcomeLine}</h1>

        <p className={styles.welcomeSubtitle}>
          Start a topic, revisit your own threads, or skim the live feed. Search
          above works from any page once you are back on Home.
        </p>

        <div className={styles.actionGrid}>
          <Link to="/questions/ask" className={styles.actionCard}>
            <div className={styles.actionIconBox}>
              <SquarePen size={18} />
            </div>

            <div>
              <h2 className={styles.actionTitle}>New question</h2>
              <p className={styles.actionDesc}>
                Share context, errors, and what you already tried
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={handleToggleYoursFilter}
            className={`${styles.actionCard} ${
              filterParam === "yours" ? styles.actionCardActive : ""
            }`}
          >
            <div className={styles.actionIconBox}>
              <Layers size={18} />
            </div>

            <div>
              <h2 className={styles.actionTitle}>Your topics</h2>
              <p className={styles.actionDesc}>
                Filtered list of threads you authored
              </p>
            </div>
          </button>

          <Link to="/rag-documents" className={styles.actionCard}>
            <div className={styles.actionIconBox}>
              <BookOpen size={18} />
            </div>

            <div>
              <h2 className={styles.actionTitle}>Knowledge base</h2>
              <p className={styles.actionDesc}>
                Course library, uploads, and retrieval-backed context for
                threads
              </p>
            </div>
          </Link>
        </div>

        {isLoading ? (
          <p className={styles.snapshotLoadingText}>
            Loading snapshot for the list below...
          </p>
        ) : !error ? (
          <>
            <hr className={styles.divider} />

            <p className={styles.snapshotCaption}>
              Figures below describe the newest threads in this feed (up to 100
              from the API).
            </p>

            <div className={styles.statsGrid}>
              <div className={styles.statCard}>
                <span className={styles.statLabel}>Questions</span>
                <strong className={styles.statValue}>
                  {stats.totalQuestions}
                </strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Replies</span>
                <strong className={styles.statValue}>
                  {stats.totalReplies}
                </strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Unanswered</span>
                <strong className={styles.statValue}>{stats.unanswered}</strong>
              </div>

              <div className={styles.statCard}>
                <span className={styles.statLabel}>Yours</span>
                <strong className={styles.statValue}>{stats.yours}</strong>
              </div>
            </div>
          </>
        ) : null}
      </section>

      <section className={styles.feedCard}>
        <header className={styles.feedHeader}>
          <div>
            <h2 className={styles.feedTitle}>Discussion feed</h2>
            <p className={styles.feedSubtitle}>
              Your threads use a slim left accent in this list.
            </p>
          </div>

          <button
            type="button"
            className={styles.newestBadge}
            style={{ border: "none", cursor: "pointer" }}
            onClick={() =>
              setSortOrder((prev) => (prev === "newest" ? "oldest" : "newest"))
            }
          >
            {sortOrder === "newest" ? "NEWEST THREADS" : "OLDEST THREADS"}
          </button>
        </header>

        {bookmarkError && (
          <p role="alert" style={{ color: "#dc2626", fontSize: "13px" }}>
            {bookmarkError}
          </p>
        )}

        {deleteError && (
          <p role="alert" style={{ color: "#dc2626", fontSize: "13px" }}>
            {deleteError}
          </p>
        )}

        {isLoading && (
          <div className={styles.stateContainer}>
            <div className={styles.spinner} aria-hidden="true" />
            <p className={styles.loadingText}>Loading recent questions...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className={styles.stateContainer}>
            <div className={styles.errorBox} role="alert">
              <p>Failed to load questions.</p>
            </div>
          </div>
        )}

        {!isLoading && !error && visibleQuestions.length === 0 && (
          <div className={styles.stateContainer}>
            <div className={styles.emptyBox}>
              <p>
                {hasActiveFilterOrSearch
                  ? "No questions found"
                  : "No questions found. Be the first to ask!"}
              </p>
            </div>
          </div>
        )}

        {!isLoading && !error && visibleQuestions.length > 0 && (
          <>
            <div className={styles.questionList}>
              {paginatedQuestions.map((question, index) => {
                const questionHash =
                  question.questionHash || question.question_hash;

                const isYours = isOwnedByCurrentUser(question);

                const authorName = getAuthorName(
                  question,
                  isYours ? firstName || "You" : "Learner",
                );

                const replyCount = getReplyCount(question);

                const replyText = `${replyCount} ${
                  replyCount === 1 ? "reply" : "replies"
                }`;

                const createdAt = question.createdAt || question.created_at;

                const excerpt = question.description || question.content || "";

                // Use the real database question ID for bookmarks.
                const questionId =
                  question.question_id ??
                  question.questionId ??
                  question.id ??
                  null;

                const isBookmarked =
                  questionId !== null &&
                  bookmarkedQuestionIds.has(String(questionId));

                const isBookmarkLoading =
                  questionId !== null &&
                  bookmarkLoadingIds.has(String(questionId));

                const isDeleteLoading = deletingQuestionHash === questionHash;

                return (
                  <article
                    key={questionHash || questionId || index}
                    className={`${styles.questionItem} ${
                      isYours ? styles.questionItemMine : ""
                    }`}
                    onClick={() => openQuestion(question)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openQuestion(question);
                      }
                    }}
                  >
                    <div
                      className={styles.avatar}
                      style={{
                        backgroundColor: getAvatarColor(authorName),
                      }}
                      aria-hidden="true"
                    >
                      {getInitials(authorName)}
                    </div>

                    <div className={styles.questionBody}>
                      <div className={styles.questionTopRow}>
                        <h3 className={styles.questionTitle}>
                          {question.title || "Untitled Question"}
                        </h3>

                        {isYours && (
                          <span className={styles.yoursTag}>YOURS</span>
                        )}

                        <button
                          type="button"
                          disabled={!questionId || isBookmarkLoading}
                          onClick={(e) => handleToggleBookmark(e, questionId)}
                          onKeyDown={(e) => e.stopPropagation()}
                          title={
                            isBookmarked ? "Remove bookmark" : "Save bookmark"
                          }
                          aria-label={
                            isBookmarked ? "Remove bookmark" : "Save bookmark"
                          }
                          style={{
                            border: "none",
                            background: "transparent",
                            cursor: questionId ? "pointer" : "not-allowed",
                            color: isBookmarked ? "orange" : "#6b7280",
                            padding: "5px",
                            marginLeft: "auto",
                          }}
                        >
                          <Bookmark
                            size={19}
                            fill={isBookmarked ? "currentColor" : "none"}
                          />
                        </button>

                        {isYours && (
                          <button
                            type="button"
                            disabled={isDeleteLoading || !questionHash}
                            onClick={(e) =>
                              handleDeleteQuestion(e, questionHash)
                            }
                            onKeyDown={(e) => e.stopPropagation()}
                            title="Delete question"
                            aria-label="Delete question"
                            style={{
                              border: "none",
                              background: "transparent",
                              cursor: isDeleteLoading ? "wait" : "pointer",
                              color: "#dc2626",
                              padding: "5px",
                            }}
                          >
                            {isDeleteLoading ? "Deleting..." : "Delete"}
                          </button>
                        )}
                      </div>

                      {excerpt && (
                        <p className={styles.questionExcerpt}>{excerpt}</p>
                      )}

                      <div className={styles.questionMeta}>
                        <span className={styles.metaItem}>
                          <MessageSquare size={13} />
                          {replyText}
                        </span>

                        {createdAt && (
                          <span className={styles.metaItem}>
                            <Clock size={13} />
                            {formatRelativeTime(createdAt)}
                          </span>
                        )}

                        <span className={styles.metaItem}>
                          <User size={13} />
                          {authorName}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Previous and Next buttons only */}
            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: "12px",
                  marginTop: "24px",
                  padding: "16px 0",
                }}
              >
                <button
                  type="button"
                  disabled={safeCurrentPage === 1}
                  onClick={() => setCurrentPage(safeCurrentPage - 1)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#f97316",
                    color: "#ffffff",
                    cursor: safeCurrentPage === 1 ? "not-allowed" : "pointer",
                    opacity: safeCurrentPage === 1 ? 0.5 : 1,
                  }}
                >
                  Previous
                </button>

                <button
                  type="button"
                  disabled={safeCurrentPage === totalPages}
                  onClick={() => setCurrentPage(safeCurrentPage + 1)}
                  style={{
                    padding: "8px 16px",
                    borderRadius: "6px",
                    border: "none",
                    backgroundColor: "#f97316",
                    color: "#ffffff",
                    cursor:
                      safeCurrentPage === totalPages
                        ? "not-allowed"
                        : "pointer",
                    opacity: safeCurrentPage === totalPages ? 0.5 : 1,
                  }}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}
