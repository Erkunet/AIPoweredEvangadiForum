/**
 * My Questions Jsx: React interface and interaction logic.
 * Defines the module's responsibilities and public behavior.
 */
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Clock, User, Plus } from "lucide-react";
import { getQuestions, updateQuestion, } from "../../services/questions/question.service.js";
import styles from "./MyQuestions.module.css";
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
    if (Array.isArray(result?.data))
        return result.data;
    if (Array.isArray(result?.data?.questions)) {
        return result.data.questions;
    }
    return [];
}
/**
 * Get Initials for this module's workflow.
 */
function getInitials(name = "") {
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    }
    return String(name).slice(0, 2).toUpperCase() || "AK";
}
/**
 * Get Avatar Color for this module's workflow.
 */
function getAvatarColor(seed = "") {
    const palette = [
        "#22b8cf",
        "#0ea5e9",
        "#14b8a6",
        "#f97316",
        "#6366f1",
        "#10b981",
    ];
    let hash = 0;
    const str = String(seed || "user");
    for (let i = 0; i < str.length; i += 1) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return palette[Math.abs(hash) % palette.length];
}
/**
 * Get Author Name for this module's workflow.
 */
function getAuthorName(item) {
    const author = item?.author && typeof item.author === "object" ? item.author : null;
    return (author?.fullName ||
        [author?.firstName, author?.lastName].filter(Boolean).join(" ") ||
        author?.username ||
        (typeof item?.author === "string" && item.author.trim()) ||
        item?.author_name ||
        item?.user_name ||
        item?.username ||
        [item?.firstName, item?.lastName].filter(Boolean).join(" ") ||
        "You");
}
/**
 * Format Relative Time for this module's workflow.
 */
function formatRelativeTime(dateInput) {
    if (!dateInput)
        return "Recently";
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
        return String(dateInput);
    }
    const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (seconds < 60)
        return "Just now";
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
/**
 * Get Reply Count for this module's workflow.
 */
function getReplyCount(question) {
    const count = Number(question?.answerCount ??
        question?.answer_count ??
        question?.answersCount ??
        question?.answers_count ??
        0);
    return Number.isNaN(count) ? 0 : count;
}
/**
 * My Questions for this module's workflow.
 */
export default function MyQuestions() {
    const [myQuestions, setMyQuestions] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const [editingHash, setEditingHash] = useState(null);
    const [editTitle, setEditTitle] = useState("");
    const [editContent, setEditContent] = useState("");
    const [editError, setEditError] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const loadMyQuestions = useCallback(async () => {
        setIsLoading(true);
        setError("");
        try {
            const response = await getQuestions({ mine: true });
            setMyQuestions(getQuestionsFromResponse(response));
        }
        catch (err) {
            setMyQuestions([]);
            setError(err?.response?.data?.message ||
                err?.response?.data?.msg ||
                err?.message ||
                "Failed to fetch questions.");
        }
        finally {
            setIsLoading(false);
        }
    }, []);
    useEffect(() => {
        loadMyQuestions();
    }, [loadMyQuestions]);
    /**
     * Handle Edit Click for this module's workflow.
     */
    const handleEditClick = (question) => {
        const questionHash = question?.questionHash ?? question?.question_hash;
        setEditingHash(questionHash);
        setEditTitle(question?.title || "");
        setEditContent(question?.content || question?.description || "");
        setEditError("");
    };
    /**
     * Handle Cancel Edit for this module's workflow.
     */
    const handleCancelEdit = () => {
        setEditingHash(null);
        setEditTitle("");
        setEditContent("");
        setEditError("");
    };
    /**
     * Handle Save Edit for this module's workflow.
     */
    const handleSaveEdit = async (event, questionHash) => {
        event.preventDefault();
        setEditError("");
        const trimmedTitle = editTitle.trim();
        const trimmedContent = editContent.trim();
        if (trimmedTitle.length < 5 || trimmedTitle.length > 255) {
            setEditError("Title must be between 5 and 255 characters.");
            return;
        }
        if (trimmedContent.length < 10) {
            setEditError("Question content must be at least 10 characters.");
            return;
        }
        setIsSaving(true);
        try {
            await updateQuestion(questionHash, {
                title: trimmedTitle,
                content: trimmedContent,
            });
            setMyQuestions((previousQuestions) => previousQuestions.map((question) => {
                const currentHash = question?.questionHash ?? question?.question_hash;
                if (currentHash === questionHash) {
                    return {
                        ...question,
                        title: trimmedTitle,
                        content: trimmedContent,
                    };
                }
                return question;
            }));
            handleCancelEdit();
        }
        catch (err) {
            setEditError(err?.response?.data?.message ||
                err?.response?.data?.msg ||
                err?.message ||
                "Failed to update question.");
        }
        finally {
            setIsSaving(false);
        }
    };
    return (<main className={styles.pageWrapper}>
      
      <section className={styles.headerCard}>
        <div className={styles.headerContent}>
          <span className={styles.eyebrow}>YOUR WORKSPACE</span>
          <h1 className={styles.pageTitle}>Your topics</h1>
          <p className={styles.pageSubtitle}>
            Only questions you created. Open one to read answers or add
            follow-ups. Rows use the same left accent as your threads on Home.
          </p>
        </div>

        <Link to="/questions/ask" className={styles.newQuestionBtn}>
          <Plus size={15}/>
          <span>New question</span>
        </Link>
      </section>

      
      <section className={styles.listCard}>
        {isLoading && (<div className={styles.loadingState} role="status">
            <p className={styles.loadingText}>Loading your questions...</p>
          </div>)}

        {!isLoading && error && (<div className={styles.errorState} role="alert">
            <p className={styles.errorText}>{error}</p>
            <button type="button" onClick={loadMyQuestions} className={styles.retryBtn}>
              Try again
            </button>
          </div>)}

        {!isLoading && !error && myQuestions.length === 0 && (<div className={styles.emptyState}>
            <p className={styles.emptyText}>
              You have not asked any questions yet. Use{" "}
              <Link to="/questions/ask" className={styles.inlineAskLink}>
                Ask a Question
              </Link>{" "}
              in the sidebar to start.
            </p>
          </div>)}

        {!isLoading && !error && myQuestions.length > 0 && (<div className={styles.questionList}>
            {myQuestions.map((question, index) => {
                const questionHash = question?.questionHash ?? question?.question_hash;
                const questionId = question?.id ??
                    question?.questionId ??
                    question?.question_id ??
                    index;
                const authorName = getAuthorName(question);
                const replyCount = getReplyCount(question);
                const createdAt = question?.createdAt ?? question?.created_at;
                const excerpt = question?.content ?? question?.description ?? "";
                return (<div key={questionHash || questionId} className={styles.questionRow}>
                  
                  <Link to={questionHash ? `/questions/${questionHash}` : "#"} className={styles.questionLink} onClick={(event) => {
                        if (!questionHash)
                            event.preventDefault();
                    }}>
                    <div className={styles.avatar} style={{
                        backgroundColor: getAvatarColor(authorName),
                    }} aria-hidden="true">
                      {getInitials(authorName)}
                    </div>

                    <div className={styles.questionBody}>
                      <div className={styles.questionTop}>
                        <h2 className={styles.questionTitle}>
                          {question?.title || "Untitled Question"}
                        </h2>

                        <span className={styles.yoursBadge}>YOURS</span>
                      </div>

                      {excerpt && (<p className={styles.questionExcerpt}>{excerpt}</p>)}

                      <div className={styles.questionMeta}>
                        <span className={styles.metaItem}>
                          <MessageSquare size={12}/>
                          <span>
                            {replyCount}{" "}
                            {replyCount === 1 ? "reply" : "replies"}
                          </span>
                        </span>

                        {createdAt && (<span className={styles.metaItem}>
                            <Clock size={12}/>
                            <span>{formatRelativeTime(createdAt)}</span>
                          </span>)}

                        <span className={styles.metaItem}>
                          <User size={12}/>
                          <span>by {authorName}</span>
                        </span>
                      </div>
                    </div>
                  </Link>

                  
                  {questionHash && editingHash !== questionHash && (<button type="button" className={styles.editBtn} onClick={() => handleEditClick(question)}>
                      Edit
                    </button>)}

                  
                  {editingHash === questionHash && (<form className={styles.editForm} onSubmit={(event) => handleSaveEdit(event, questionHash)}>
                      <label className={styles.editLabel}>
                        Question title
                        <input className={styles.editInput} type="text" value={editTitle} onChange={(event) => setEditTitle(event.target.value)} maxLength={255} required disabled={isSaving}/>
                      </label>

                      <label className={styles.editLabel}>
                        Question content
                        <textarea className={styles.editTextarea} value={editContent} onChange={(event) => setEditContent(event.target.value)} required disabled={isSaving}/>
                      </label>

                      {editError && (<p className={styles.editError} role="alert">
                          {editError}
                        </p>)}

                      <div className={styles.editActions}>
                        <button type="button" className={styles.cancelEditBtn} onClick={handleCancelEdit} disabled={isSaving}>
                          Cancel
                        </button>

                        <button type="submit" className={styles.saveEditBtn} disabled={isSaving}>
                          {isSaving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>)}
                </div>);
            })}
          </div>)}
      </section>
    </main>);
}
