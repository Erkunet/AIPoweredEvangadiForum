import { useCallback, useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  Share2,
  MessageSquare,
  Sparkles,
  Bold,
  Italic,
  Code,
  Link2,
  X,
} from "lucide-react";

import {
  getSingleQuestion,
  assessAnswerFit,
} from "../../services/questions/question.service.js";
import * as questionService from "../../services/questions/question.service.js";
import { postAnswer } from "../../services/answer/answer.service.js";

import styles from "./QuestionDetail.module.css";

const MIN_ANSWER_LENGTH = 20;

function getQuestionData(response) {
  const result = response?.data ?? response;

  const related = Array.isArray(result?.relatedQuestions)
    ? result.relatedQuestions
    : Array.isArray(result?.related_questions)
      ? result.related_questions
      : Array.isArray(result?.similarQuestions)
        ? result.similarQuestions
        : [];

  return {
    question: result?.question ?? null,
    answers: Array.isArray(result?.answers) ? result.answers : [],
    relatedQuestions: related,
  };
}

function getRelatedListData(response) {
  const result = response?.data ?? response;
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.questions)) return result.questions;
  if (Array.isArray(result?.relatedQuestions)) return result.relatedQuestions;
  if (Array.isArray(result?.results)) return result.results;
  if (Array.isArray(result?.data)) return result.data;
  return [];
}

function filterOutCurrentQuestion(items, currentQuestion, currentHash) {
  const currentId =
    currentQuestion?.id ??
    currentQuestion?.question_id ??
    currentQuestion?.questionId ??
    null;
  const currentItemHash =
    currentQuestion?.questionHash ??
    currentQuestion?.question_hash ??
    currentHash ??
    null;

  return items.filter((item) => {
    if (!item || typeof item !== "object") return false;

    const itemHash = item.questionHash ?? item.question_hash ?? null;
    const itemId = item.id ?? item.question_id ?? item.questionId ?? null;

    if (
      currentItemHash &&
      itemHash &&
      String(itemHash) === String(currentItemHash)
    ) {
      return false;
    }

    if (
      currentId !== null &&
      itemId !== null &&
      String(itemId) === String(currentId)
    ) {
      return false;
    }

    return true;
  });
}

function getAuthorName(item, fallback = "New User") {
  const author =
    item?.author && typeof item.author === "object"
      ? item.author
      : item?.user && typeof item.user === "object"
        ? item.user
        : null;

  return (
    author?.fullName ||
    [author?.firstName, author?.lastName].filter(Boolean).join(" ") ||
    author?.username ||
    item?.author_name ||
    item?.user_name ||
    item?.username ||
    (typeof item?.author === "string" && item.author.trim()) ||
    fallback
  );
}

function getInitials(name = "") {
  const cleaned = String(name || "").trim();
  if (!cleaned) return "NU";
  const parts = cleaned.split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0] || ""}${parts[1][0] || ""}`.toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase();
}

function getAvatarColor(seed = "") {
  const palette = ["#0f766e", "#0284c7", "#16a34a", "#4f46e5", "#ea580c"];
  let hash = 0;
  const str = String(seed || "user");
  for (let i = 0; i < str.length; i += 1) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

function formatDate(dateValue) {
  if (!dateValue) return "5/1/2026";

  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return String(dateValue);

  return date.toLocaleDateString("en-US", {
    month: "numeric",
    day: "numeric",
    year: "numeric",
  });
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.msg ||
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export default function QuestionDetail() {
  const { questionHash } = useParams();
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [relatedQuestions, setRelatedQuestions] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [answerText, setAnswerText] = useState("");
  const [answerError, setAnswerError] = useState("");
  const [isPosting, setIsPosting] = useState(false);

  const [fitResult, setFitResult] = useState(null);
  const [fitError, setFitError] = useState("");
  const [isCheckingFit, setIsCheckingFit] = useState(false);

  const [copied, setCopied] = useState(false);

  const loadQuestion = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");

    try {
      const response = await getSingleQuestion(questionHash);
      const result = getQuestionData(response);

      if (!result.question) {
        throw new Error("Failed to load question details.");
      }

      setQuestion(result.question);
      setAnswers(result.answers);

      let related = result.relatedQuestions;
      if (related.length === 0) {
        const similarFn =
          questionService.getSimilarQuestions ||
          questionService.getRelatedQuestions;
        if (typeof similarFn === "function") {
          try {
            const simResponse = await similarFn(questionHash);
            related = getRelatedListData(simResponse);
          } catch {
            related = [];
          }
        }
      }

      const filteredRelated = filterOutCurrentQuestion(
        related,
        result.question,
        questionHash,
      );
      setRelatedQuestions(filteredRelated.slice(0, 5));
    } catch (error) {
      setLoadError(getErrorMessage(error, "Failed to load question details."));
    } finally {
      setIsLoading(false);
    }
  }, [questionHash]);

  useEffect(() => {
    loadQuestion();
  }, [loadQuestion]);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const insertFormat = (prefix, suffix = prefix, placeholder = "text") => {
    const textarea = document.getElementById("contribute-answer-textarea");
    if (!textarea) {
      setAnswerText((prev) => `${prev}${prefix}${placeholder}${suffix}`);
      return;
    }

    const start = textarea.selectionStart ?? answerText.length;
    const end = textarea.selectionEnd ?? answerText.length;
    const selected = answerText.slice(start, end) || placeholder;
    const updated =
      answerText.slice(0, start) +
      prefix +
      selected +
      suffix +
      answerText.slice(end);

    setAnswerText(updated);
    setAnswerError("");
    setFitError("");
  };

  const handleCheckFit = async () => {
    setAnswerError("");
    setFitError("");
    setFitResult(null);

    const trimmedAnswer = answerText.trim();
    if (trimmedAnswer.length < MIN_ANSWER_LENGTH) {
      setFitError("You need at least 20 characters.");
      return;
    }

    setIsCheckingFit(true);

    try {
      const response = await assessAnswerFit(questionHash, trimmedAnswer);
      const result = response?.data ?? response;

      setFitResult({
        level: result?.level || "partial",
        note: result?.note || "",
      });
    } catch (error) {
      setFitError(getErrorMessage(error, "Failed to check draft fit."));
    } finally {
      setIsCheckingFit(false);
    }
  };

  const handlePostAnswer = async (event) => {
    event.preventDefault();

    setAnswerError("");

    const trimmedAnswer = answerText.trim();
    if (trimmedAnswer.length < MIN_ANSWER_LENGTH) {
      setAnswerError("You need at least 20 characters.");
      return;
    }

    const targetQuestionId =
      question?.id ?? question?.question_id ?? question?.questionId ?? null;

    if (!targetQuestionId) {
      setAnswerError("Failed to post answer. Please try again.");
      return;
    }

    setIsPosting(true);

    try {
      await postAnswer(targetQuestionId, trimmedAnswer, questionHash);
      setAnswerText("");
      setFitResult(null);
      setFitError("");
      await loadQuestion();
    } catch (error) {
      setAnswerError(
        getErrorMessage(error, "Failed to post answer. Please try again."),
      );
    } finally {
      setIsPosting(false);
    }
  };

  if (isLoading) {
    return (
      <main className={styles.pageWrapper}>
        <div className={styles.statusCenter}>
          <p className={styles.loadingText}>Loading question details...</p>
        </div>
      </main>
    );
  }

  if (loadError || !question) {
    return (
      <main className={styles.pageWrapper}>
        <div className={styles.statusCenter}>
          <p className={styles.errorHeading}>
            Failed to load question details.
          </p>
          <button
            type="button"
            className={styles.returnBtn}
            onClick={() => navigate("/dashboard")}
          >
            Return to Dashboard
          </button>
        </div>
      </main>
    );
  }

  const questionTitle = question.title || "";
  const questionBody = question.content || question.description || "";
  const questionAuthor = getAuthorName(question, "New User");
  const questionDate = formatDate(
    question.created_at || question.createdAt || question.created_on,
  );

  // የተጨመረ፡ የራሱ ጥያቄ መሆኑን ማረጋገጫ
  const storedUserRaw = localStorage.getItem("user");
  let currentUser = null;
  try {
    currentUser = storedUserRaw ? JSON.parse(storedUserRaw) : null;
  } catch {
    currentUser = null;
  }
  const currentUserId =
    currentUser?.id ?? currentUser?.user_id ?? currentUser?.userId ?? null;
  const questionAuthorId =
    question?.user_id ??
    question?.userId ??
    question?.author_id ??
    question?.authorId ??
    question?.author?.id ??
    question?.author?.user_id ??
    question?.user?.id ??
    question?.user?.user_id ??
    null;
  const isQuestionOwner =
    currentUserId !== null &&
    questionAuthorId !== null &&
    String(currentUserId) === String(questionAuthorId);

  return (
    <main className={styles.pageWrapper}>
      <div className={styles.backRow}>
        <Link to="/dashboard" className={styles.backLink}>
          <ArrowLeft size={13} />
          <span>Back to feed</span>
        </Link>
      </div>

      <div className={styles.layoutGrid}>
        <div className={styles.mainColumn}>
          <article className={styles.questionCard}>
            <div className={styles.authorRow}>
              <div
                className={styles.avatar}
                style={{ backgroundColor: getAvatarColor(questionAuthor) }}
              >
                {getInitials(questionAuthor)}
              </div>
              <div>
                <div className={styles.authorName}>{questionAuthor}</div>
                <div className={styles.postedDate}>Posted {questionDate}</div>
              </div>
            </div>

            <h1 className={styles.questionTitle}>{questionTitle}</h1>

            <div className={styles.markdownBody}>
              <ReactMarkdown>{questionBody}</ReactMarkdown>
            </div>

            <div className={styles.cardFooter}>
              <button
                type="button"
                className={styles.actionPillBtn}
                onClick={handleShare}
              >
                <Share2 size={12} />
                <span>{copied ? "Copied" : "Share"}</span>
              </button>

              <span className={styles.actionPillStatic}>
                <MessageSquare size={12} />
                <span>
                  {answers.length} {answers.length === 1 ? "Answer" : "Answers"}
                </span>
              </span>
            </div>
          </article>

          <section className={styles.answersSection}>
            <h2 className={styles.sectionHeading}>
              Community Answers ({answers.length})
            </h2>

            {answers.length === 0 ? (
              <div className={styles.emptyBox}>
                <MessageSquare size={20} className={styles.emptyIcon} />
                <div className={styles.emptyTitle}>Be the first to help!</div>
                <p className={styles.emptySubtitle}>
                  This question is waiting for an expert like you. Share your
                  knowledge and earn reputation points.
                </p>
              </div>
            ) : (
              <div className={styles.answersList}>
                {answers.map((answer, index) => {
                  const answerId =
                    answer.id ?? answer.answer_id ?? answer.answerId ?? index;
                  const answerAuthor = getAuthorName(answer, "new user");
                  const answerDate = formatDate(
                    answer.created_at || answer.createdAt || answer.created_on,
                  );
                  const answerBody = answer.content || answer.answer || "";

                  return (
                    <article key={answerId} className={styles.answerCard}>
                      <div className={styles.answerAuthorRow}>
                        <div
                          className={styles.avatarSmall}
                          style={{
                            backgroundColor: getAvatarColor(answerAuthor),
                          }}
                        >
                          {getInitials(answerAuthor)}
                        </div>
                        <div>
                          <div className={styles.answerAuthorName}>
                            {answerAuthor}
                          </div>
                          <div className={styles.answerDate}>{answerDate}</div>
                        </div>
                      </div>

                      <div className={styles.markdownBody}>
                        <ReactMarkdown>{answerBody}</ReactMarkdown>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* የተጨመረ፡ የራሱ ጥያቄ ከሆነ ፎርሙን መደበቅ */}
          {isQuestionOwner ? (
            <section className={styles.composerCard}>
              <p className={styles.helperNote}>
                You cannot post an answer to your own question.
              </p>
            </section>
          ) : (
            <section className={styles.composerCard}>
              <h2 className={styles.sectionHeading}>Contribute an answer</h2>

              <form onSubmit={handlePostAnswer}>
                {answerError && (
                  <p className={styles.submitErrorText} role="alert">
                    {answerError}
                  </p>
                )}

                <div className={styles.editorShell}>
                  <div className={styles.toolbar}>
                    <div className={styles.toolbarLeft}>
                      <button
                        type="button"
                        className={styles.toolBtn}
                        onClick={() => insertFormat("**", "**", "bold")}
                        aria-label="Bold"
                        disabled={isPosting || isCheckingFit}
                      >
                        <Bold size={12} />
                      </button>
                      <button
                        type="button"
                        className={styles.toolBtn}
                        onClick={() => insertFormat("*", "*", "italic")}
                        aria-label="Italic"
                        disabled={isPosting || isCheckingFit}
                      >
                        <Italic size={12} />
                      </button>
                      <span className={styles.toolbarDivider} />
                      <button
                        type="button"
                        className={styles.toolBtn}
                        onClick={() => insertFormat("`", "`", "code")}
                        aria-label="Code"
                        disabled={isPosting || isCheckingFit}
                      >
                        <Code size={12} />
                      </button>
                      <button
                        type="button"
                        className={styles.toolBtn}
                        onClick={() =>
                          insertFormat("[", "](https://example.com)", "link")
                        }
                        aria-label="Link"
                        disabled={isPosting || isCheckingFit}
                      >
                        <Link2 size={12} />
                      </button>
                    </div>

                    <span className={styles.charCounter}>
                      {answerText.length} characters
                    </span>
                  </div>

                  <textarea
                    id="contribute-answer-textarea"
                    className={styles.textarea}
                    rows={6}
                    value={answerText}
                    onChange={(event) => {
                      setAnswerText(event.target.value);
                      if (answerError) setAnswerError("");
                      if (fitError) setFitError("");
                    }}
                    placeholder="Type your answer here... You can use Markdown to format your code!"
                    disabled={isPosting || isCheckingFit}
                  />
                </div>

                {fitError && (
                  <p className={styles.submitErrorText} role="alert">
                    {fitError}
                  </p>
                )}

                {fitResult && (
                  <div
                    className={`${styles.fitBox} ${
                      styles[`fit_${String(fitResult.level).toLowerCase()}`] ||
                      styles.fit_partial
                    }`}
                  >
                    <div className={styles.fitTop}>
                      <span className={styles.fitLabel}>
                        {String(fitResult.level).toUpperCase()}
                      </span>
                      <button
                        type="button"
                        className={styles.fitCloseBtn}
                        onClick={() => setFitResult(null)}
                        aria-label="Close"
                      >
                        <X size={13} />
                      </button>
                    </div>
                    {fitResult.note && (
                      <p className={styles.fitNote}>{fitResult.note}</p>
                    )}
                  </div>
                )}

                <div className={styles.composerBottom}>
                  <div className={styles.fitControls}>
                    <button
                      type="button"
                      className={styles.checkFitBtn}
                      onClick={handleCheckFit}
                      disabled={isCheckingFit || isPosting}
                    >
                      <Sparkles size={12} />
                      <span>
                        {isCheckingFit ? "Checking fit..." : "Check draft fit"}
                      </span>
                    </button>

                    <span className={styles.helperNote}>
                      Relevance only. Not grading correctness. You need at least
                      20 characters.
                    </span>
                  </div>

                  <button
                    type="submit"
                    className={styles.submitBtn}
                    disabled={isPosting || isCheckingFit}
                  >
                    {isPosting ? "Posting..." : "Post Your Answer"}
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>

        {relatedQuestions.length > 0 && (
          <aside className={styles.sideColumn}>
            <div className={styles.relatedCard}>
              <h3 className={styles.relatedHeading}>Related Questions</h3>
              <div className={styles.relatedList}>
                {relatedQuestions.map((item, idx) => {
                  const hash =
                    item.questionHash ||
                    item.question_hash ||
                    item.question_id ||
                    item.id;
                  const author = getAuthorName(item, "");
                  const date = formatDate(item.created_at || item.createdAt);

                  return (
                    <div
                      key={hash || idx}
                      className={styles.relatedItem}
                      onClick={() => hash && navigate(`/questions/${hash}`)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if ((e.key === "Enter" || e.key === " ") && hash) {
                          e.preventDefault();
                          navigate(`/questions/${hash}`);
                        }
                      }}
                    >
                      <div className={styles.relatedTitle}>
                        {item.title || ""}
                      </div>
                      <div className={styles.relatedMeta}>
                        <span>{author}</span>
                        <span>{date}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}