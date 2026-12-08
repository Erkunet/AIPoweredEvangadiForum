import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MessageSquare, Clock, User, Plus } from "lucide-react";

import { getQuestions } from "../../services/questions/question.service.js";
import styles from "./MyQuestions.module.css";

function getQuestionsFromResponse(response) {
  const result = response?.data ?? response;

  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.questions)) return result.questions;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.data?.questions)) {
    return result.data.questions;
  }

  return [];
}

function getInitials(name = "") {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);

  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return String(name).slice(0, 2).toUpperCase() || "AK";
}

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

function getAuthorName(item) {
  const author =
    item?.author && typeof item.author === "object" ? item.author : null;

  return (
    author?.fullName ||
    [author?.firstName, author?.lastName].filter(Boolean).join(" ") ||
    author?.username ||
    (typeof item?.author === "string" && item.author.trim()) ||
    item?.author_name ||
    item?.user_name ||
    item?.username ||
    [item?.firstName, item?.lastName].filter(Boolean).join(" ") ||
    "You"
  );
}

function formatRelativeTime(dateInput) {
  if (!dateInput) return "Recently";

  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) {
    return String(dateInput);
  }

  const diffSeconds = Math.floor((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return "Just now";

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
    if (absSeconds >= unit.seconds) {
      return formatter.format(
        Math.round(diffSeconds / unit.seconds),
        unit.name,
      );
    }
  }

  return "Just now";
}

function getReplyCount(question) {
  const count = Number(
    question?.answerCount ??
      question?.answer_count ??
      question?.answersCount ??
      question?.answers_count ??
      0,
  );

  return Number.isNaN(count) ? 0 : count;
}

export default function MyQuestions() {
  const [myQuestions, setMyQuestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadMyQuestions = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getQuestions({ mine: true });
      setMyQuestions(getQuestionsFromResponse(response));
    } catch (err) {
      setMyQuestions([]);
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.msg ||
          err?.message ||
          "Failed to fetch questions.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMyQuestions();
  }, [loadMyQuestions]);

  return (
    <main className={styles.pageWrapper}>
      {/* Workspace Header Card */}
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
          <Plus size={15} />
          <span>New question</span>
        </Link>
      </section>

      {/* Main Content Container */}
      <section className={styles.listCard}>
        {isLoading && (
          <div className={styles.loadingState} role="status">
            <p className={styles.loadingText}>Loading your questions...</p>
          </div>
        )}

        {!isLoading && error && (
          <div className={styles.errorState} role="alert">
            <p className={styles.errorText}>{error}</p>
            <button
              type="button"
              onClick={loadMyQuestions}
              className={styles.retryBtn}
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !error && myQuestions.length === 0 && (
          <div className={styles.emptyState}>
            <p className={styles.emptyText}>
              You have not asked any questions yet. Use{" "}
              <Link to="/questions/ask" className={styles.inlineAskLink}>
                Ask a Question
              </Link>{" "}
              in the sidebar to start.
            </p>
          </div>
        )}

        {!isLoading && !error && myQuestions.length > 0 && (
          <div className={styles.questionList}>
            {myQuestions.map((question, index) => {
              const questionHash =
                question?.questionHash ?? question?.question_hash;
              const questionId =
                question?.id ??
                question?.questionId ??
                question?.question_id ??
                index;

              const authorName = getAuthorName(question);
              const replyCount = getReplyCount(question);
              const createdAt = question?.createdAt ?? question?.created_at;
              const excerpt = question?.content ?? question?.description ?? "";

              return (
                <Link
                  key={questionHash || questionId}
                  to={questionHash ? `/questions/${questionHash}` : "#"}
                  className={styles.questionRow}
                  onClick={(event) => {
                    if (!questionHash) event.preventDefault();
                  }}
                >
                  <div
                    className={styles.avatar}
                    style={{ backgroundColor: getAvatarColor(authorName) }}
                    aria-hidden="true"
                  >
                    {getInitials(authorName)}
                  </div>

                  <div className={styles.questionBody}>
                    <div className={styles.questionTop}>
                      <h2 className={styles.questionTitle}>
                        {question?.title || "Untitled Question"}
                      </h2>

                      <span className={styles.yoursBadge}>YOURS</span>
                    </div>

                    {excerpt && (
                      <p className={styles.questionExcerpt}>{excerpt}</p>
                    )}

                    <div className={styles.questionMeta}>
                      <span className={styles.metaItem}>
                        <MessageSquare size={12} />
                        <span>
                          {replyCount} {replyCount === 1 ? "reply" : "replies"}
                        </span>
                      </span>

                      {createdAt && (
                        <span className={styles.metaItem}>
                          <Clock size={12} />
                          <span>{formatRelativeTime(createdAt)}</span>
                        </span>
                      )}

                      <span className={styles.metaItem}>
                        <User size={12} />
                        <span>by {authorName}</span>
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
