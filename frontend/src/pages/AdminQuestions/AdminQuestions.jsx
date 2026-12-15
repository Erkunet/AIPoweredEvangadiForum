/**
 * Admin Questions Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Clock, User, Trash2, RefreshCw } from "lucide-react";
import { getQuestions, deleteQuestion, } from "../../services/questions/question.service.js";
import styles from "./AdminQuestions.module.css";
const QUESTIONS_PER_PAGE = 10;
/**
 * Get Questions From Response for this module's workflow.
 */
function getQuestionsFromResponse(response) {
    const result = response?.data ?? response;
    if (Array.isArray(result))
        return result;
    if (Array.isArray(result?.questions))
        return result.questions;
    if (Array.isArray(result?.results))
        return result.results;
    return [];
}
/**
 * Get Author Name for this module's workflow.
 */
function getAuthorName(item) {
    const author = item?.author && typeof item.author === "object" ? item.author : {};
    return (author.fullName ||
        [author.firstName, author.lastName].filter(Boolean).join(" ") ||
        item?.author ||
        item?.author_name ||
        item?.user_name ||
        "user");
}
/**
 * Format Date for this module's workflow.
 */
function formatDate(dateInput) {
    if (!dateInput)
        return "Recently";
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime()))
        return String(dateInput);
    return date.toLocaleDateString();
}
/**
 * Admin Questions for this module's workflow.
 */
export default function AdminQuestions() {
    const [questions, setQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [deleteError, setDeleteError] = useState("");
    const [deletingHash, setDeletingHash] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [paginationMeta, setPaginationMeta] = useState({
        total: 0,
        totalPages: 0,
        currentPage: 1,
        limit: QUESTIONS_PER_PAGE,
    });
    const [refreshKey, setRefreshKey] = useState(0);
    useEffect(() => {
        let isMounted = true;
        /**
         * Load Questions for this module's workflow.
         */
        const loadQuestions = async () => {
            setIsLoading(true);
            setError("");
            try {
                const response = await getQuestions({
                    page: currentPage,
                    limit: QUESTIONS_PER_PAGE,
                });
                if (!isMounted)
                    return;
                setQuestions(getQuestionsFromResponse(response));
                const meta = response?.meta || {};
                setPaginationMeta({
                    total: Number(meta.total || 0),
                    totalPages: Number(meta.totalPages || 0),
                    currentPage: Number(meta.currentPage || currentPage),
                    limit: Number(meta.limit || QUESTIONS_PER_PAGE),
                });
                if (meta.currentPage && Number(meta.currentPage) !== currentPage) {
                    setCurrentPage(Number(meta.currentPage));
                }
            }
            catch (err) {
                if (!isMounted)
                    return;
                setError(err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load questions.");
            }
            finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };
        loadQuestions();
        return () => {
            isMounted = false;
        };
    }, [currentPage, refreshKey]);
    /**
     * Handle Delete for this module's workflow.
     */
    const handleDelete = async (questionHash) => {
        if (!questionHash || deletingHash)
            return;
        const confirmed = window.confirm("Are you sure you want to delete this user's question?");
        if (!confirmed)
            return;
        setDeletingHash(questionHash);
        setDeleteError("");
        try {
            await deleteQuestion(questionHash);
            setRefreshKey((previous) => previous + 1);
        }
        catch (err) {
            setDeleteError(err?.response?.data?.message || "Unable to delete this question.");
        }
        finally {
            setDeletingHash(null);
        }
    };
    const totalPages = paginationMeta.totalPages;
    /**
     * Handle Previous for this module's workflow.
     */
    const handlePrevious = () => {
        if (currentPage > 1 && !isLoading) {
            setCurrentPage((previous) => previous - 1);
        }
    };
    /**
     * Handle Next for this module's workflow.
     */
    const handleNext = () => {
        if (currentPage < totalPages && !isLoading) {
            setCurrentPage((previous) => previous + 1);
        }
    };
    return (<main className={styles.pageWrapper}>
      <section className={styles.heroCard}>
        <span className={styles.eyebrow}>ADMINISTRATION</span>

        <h1 className={styles.title}>Questions Management</h1>

        <p className={styles.subtitle}>
          View and manage questions posted by all users.
        </p>

        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span>Total Questions</span>
            <strong>{paginationMeta.total}</strong>
          </div>

          <div className={styles.statCard}>
            <span>Management</span>
            <strong>Admin</strong>
          </div>
        </div>
      </section>

      <section className={styles.contentCard}>
        <header className={styles.header}>
          <div>
            <h2>All Questions</h2>
            <p>Review discussions and manage inappropriate content.</p>
          </div>

          <button type="button" onClick={() => setRefreshKey((previous) => previous + 1)} disabled={isLoading} className={styles.refreshButton}>
            <RefreshCw size={16}/>
            Refresh
          </button>
        </header>

        {error && (<p className={styles.error} role="alert">
            {error}
          </p>)}

        {deleteError && (<p className={styles.error} role="alert">
            {deleteError}
          </p>)}

        {isLoading && (<div className={styles.stateMessage}>Loading questions...</div>)}

        {!isLoading && !error && questions.length === 0 && (<div className={styles.stateMessage}>No questions found.</div>)}

        {!isLoading && !error && questions.length > 0 && (<>
            <div className={styles.questionList}>
              {questions.map((question, index) => {
                const questionHash = question.questionHash || question.question_hash;
                const questionId = question.question_id || question.questionId || question.id;
                const authorName = getAuthorName(question);
                const createdAt = question.createdAt || question.created_at;
                const replyCount = Number(question.replyCount ??
                    question.reply_count ??
                    question.answerCount ??
                    question.answer_count ??
                    0);
                const isDeleting = deletingHash === questionHash;
                return (<article key={questionHash || questionId || index} className={styles.questionItem}>
                    <div className={styles.questionBody}>
                      <h3 className={styles.questionTitle}>
                        {question.title || "Untitled Question"}
                      </h3>

                      <p className={styles.excerpt}>
                        {question.content || question.description || ""}
                      </p>

                      <div className={styles.meta}>
                        <span>
                          <User size={14}/>
                          {authorName}
                        </span>

                        <span>
                          <Clock size={14}/>
                          {formatDate(createdAt)}
                        </span>

                        <span>
                          <MessageSquare size={14}/>
                          {replyCount} replies
                        </span>
                      </div>
                    </div>

                    <div className={styles.actions}>
                      {questionHash && (<Link to={`/questions/${questionHash}`} className={styles.viewButton}>
                          View
                        </Link>)}

                      <button type="button" disabled={!questionHash || isDeleting} onClick={() => handleDelete(questionHash)} className={styles.deleteButton}>
                        <Trash2 size={15}/>
                        {isDeleting ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </article>);
            })}
            </div>

            <div style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: "15px",
                marginTop: "24px",
            }}>
              <button type="button" onClick={handlePrevious} disabled={currentPage <= 1 || isLoading} style={{
                backgroundColor: "#f97316",
                color: "#ffffff",
                border: "none",
                padding: "10px 20px",
                borderRadius: "6px",
                cursor: currentPage <= 1 || isLoading ? "not-allowed" : "pointer",
                opacity: currentPage <= 1 || isLoading ? 0.5 : 1,
            }}>
                Previous
              </button>

              <span>
                Page {currentPage} of {totalPages}
              </span>

              <button type="button" onClick={handleNext} disabled={currentPage >= totalPages || isLoading} style={{
                backgroundColor: "#f97316",
                color: "#ffffff",
                border: "none",
                padding: "10px 20px",
                borderRadius: "6px",
                cursor: currentPage >= totalPages || isLoading
                    ? "not-allowed"
                    : "pointer",
                opacity: currentPage >= totalPages || isLoading ? 0.5 : 1,
            }}>
                Next
              </button>
            </div>
          </>)}
      </section>
    </main>);
}
