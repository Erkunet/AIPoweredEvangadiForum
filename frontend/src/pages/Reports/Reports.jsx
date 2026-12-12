import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  Users,
  MessageSquare,
  MessagesSquare,
  HelpCircle,
  FileText,
  Bookmark,
  RefreshCw,
  BarChart3,
  CalendarDays,
} from "lucide-react";

import { reportService } from "../../services/reports/report.service.js";

import styles from "./Reports.module.css";

/* ==========================================
   REPORT CONFIGURATION
========================================== */

const REPORTS = {
  overview: reportService.overview,
  users: reportService.users,
  activity: reportService.activity,
  topAnswers: reportService.topAnswers,
  comments: reportService.comments,
};

/* ==========================================
   REUSABLE HELPERS
========================================== */

const getErrorMessage = (error) =>
  error.response?.data?.msg ||
  error.response?.data?.message ||
  error.message ||
  "Unable to retrieve report.";

const formatNumber = (value) =>
  value === null || value === undefined ? "—" : Number(value).toLocaleString();

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString() : "—";

const percentage = (value, total) =>
  Number(total) > 0 ? Math.min(100, (Number(value) / Number(total)) * 100) : 0;

/* ==========================================
   REUSABLE STATISTICS CARD
========================================== */

function StatCard({ label, value, icon: Icon, color = "orange" }) {
  return (
    <div className={styles.statCard}>
      <div className={`${styles.statIcon} ${styles[color]}`}>
        <Icon size={22} />
      </div>

      <span className={styles.statLabel}>{label}</span>

      <strong className={styles.statValue}>{formatNumber(value)}</strong>
    </div>
  );
}

/* ==========================================
   REUSABLE REPORT PANEL
========================================== */

function ReportPanel({ title, icon: Icon, report, children }) {
  return (
    <section className={styles.panel}>
      <div className={styles.panelHeader}>
        <Icon size={20} />
        <h2>{title}</h2>
      </div>

      {report?.loading ? (
        <p className={styles.empty} role="status">
          Loading report...
        </p>
      ) : report?.error ? (
        <p className={styles.error} role="alert">
          {report.error}
        </p>
      ) : (
        children
      )}
    </section>
  );
}

/* ==========================================
   REUSABLE PROGRESS BAR
========================================== */

function ProgressBar({ label, value, total, color = "orange" }) {
  return (
    <div className={styles.progressItem}>
      <div className={styles.progressHeader}>
        <span>{label}</span>
        <strong>{formatNumber(value)}</strong>
      </div>

      <div
        className={styles.progressTrack}
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percentage(value, total))}
      >
        <div
          className={`${styles.progressFill} ${styles[`fill_${color}`]}`}
          style={{ width: `${percentage(value, total)}%` }}
        />
      </div>
    </div>
  );
}

/* ==========================================
   QUESTION REPORT TABLE
========================================== */

function QuestionsTable({
  rows = [],
  countLabel = "Total Answers",
  countField = "totalAnswers",
  startRank = 0,
}) {
  if (!rows.length) {
    return <p className={styles.empty}>No question records found.</p>;
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Question</th>
            <th>Author</th>
            <th>{countLabel}</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {rows.map((row, index) => (
            <tr key={row.questionId || row.question_id || index}>
              <td>
                <span className={styles.rank}>{startRank + index + 1}</span>
              </td>

              <td>
                <Link
                  className={styles.questionLink}
                  to={`/questions/${row.questionHash || row.question_hash}`}
                >
                  {row.questionTitle ||
                    row.question_title ||
                    "Untitled question"}
                </Link>
              </td>

              <td>{row.author || row.authorName || row.firstName || "—"}</td>

              <td>
                {formatNumber(
                  row[countField] ??
                    row.total_answers ??
                    row.total_bookmarks ??
                    row.total ??
                    0,
                )}
              </td>

              <td>{formatDate(row.createdAt || row.created_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ==========================================
   MAIN REPORTS COMPONENT
========================================== */

export default function Reports() {
  const [reports, setReports] = useState(() =>
    Object.fromEntries(
      Object.keys(REPORTS).map((key) => [
        key,
        {
          data: null,
          loading: true,
          error: "",
        },
      ]),
    ),
  );

  const [unansweredReport, setUnansweredReport] = useState({
    data: null,
    loading: true,
    error: "",
  });

  const [unansweredPage, setUnansweredPage] = useState(1);

  const [revision, setRevision] = useState(0);

  /* ========================================
     LOAD THE OTHER REPORTS
  ======================================== */

  useEffect(() => {
    let cancelled = false;

    const loadReports = async () => {
      setReports((previous) =>
        Object.fromEntries(
          Object.keys(REPORTS).map((key) => [
            key,
            {
              ...previous[key],
              loading: true,
              error: "",
            },
          ]),
        ),
      );

      await Promise.all(
        Object.entries(REPORTS).map(async ([key, request]) => {
          try {
            const data = await request();

            if (cancelled) return;

            setReports((previous) => ({
              ...previous,
              [key]: {
                data,
                loading: false,
                error: "",
              },
            }));
          } catch (error) {
            if (cancelled) return;

            setReports((previous) => ({
              ...previous,
              [key]: {
                data: null,
                loading: false,
                error: getErrorMessage(error),
              },
            }));
          }
        }),
      );
    };

    loadReports();

    return () => {
      cancelled = true;
    };
  }, [revision]);

  /* ========================================
     LOAD UNANSWERED QUESTIONS BY PAGE
  ======================================== */

  useEffect(() => {
    let cancelled = false;

    const loadUnansweredQuestions = async () => {
      setUnansweredReport((previous) => ({
        ...previous,
        loading: true,
        error: "",
      }));

      try {
        const data = await reportService.leastVotedAnswers(unansweredPage);

        if (cancelled) return;

        setUnansweredReport({
          data,
          loading: false,
          error: "",
        });
      } catch (error) {
        if (cancelled) return;

        setUnansweredReport({
          data: null,
          loading: false,
          error: getErrorMessage(error),
        });
      }
    };

    loadUnansweredQuestions();

    return () => {
      cancelled = true;
    };
  }, [unansweredPage, revision]);

  /* ========================================
     REPORT DATA
  ======================================== */

  const overview = reports.overview.data || {};

  const users = reports.users.data || [];

  const activity = reports.activity.data || [];

  const topAnswers = reports.topAnswers.data || [];

  const bookmarkedQuestions = reports.comments.data || [];

  const unansweredQuestions = unansweredReport.data?.questions || [];

  const pagination = unansweredReport.data?.pagination || {};

  const loading =
    Object.values(reports).some((report) => report.loading) ||
    unansweredReport.loading;

  const maxActivity = Math.max(
    1,
    ...activity.flatMap((row) => [
      Number(row.questions || 0),
      Number(row.answers || 0),
    ]),
  );

  /* ========================================
     SYSTEM STATISTICS
  ======================================== */

  const statistics = [
    {
      label: "Total Users",
      value: overview.totalUsers,
      icon: Users,
      color: "orange",
    },
    {
      label: "Total Questions",
      value: overview.totalQuestions,
      icon: MessageSquare,
      color: "blue",
    },
    {
      label: "Total Answers",
      value: overview.totalAnswers,
      icon: MessagesSquare,
      color: "green",
    },
    {
      label: "Unanswered Questions",
      value: overview.unansweredQuestions,
      icon: HelpCircle,
      color: "yellow",
    },
    {
      label: "Total Documents",
      value: overview.totalDocuments,
      icon: FileText,
      color: "orange",
    },
    {
      label: "Ready Documents",
      value: overview.readyDocuments,
      icon: FileText,
      color: "green",
    },
    {
      label: "Pending Documents",
      value: overview.pendingDocuments,
      icon: CalendarDays,
      color: "yellow",
    },
    {
      label: "Failed Documents",
      value: overview.failedDocuments,
      icon: FileText,
      color: "red",
    },
    {
      label: "Total Bookmarks",
      value: overview.totalBookmarks,
      icon: Bookmark,
      color: "blue",
    },
    {
      label: "Total Notifications",
      value: overview.totalNotifications,
      icon: MessagesSquare,
      color: "orange",
    },
  ];

  /* ========================================
     RENDER REPORTS PAGE
  ======================================== */

  return (
    <section className={styles.page}>
      {/* PAGE HEADING */}

      <div className={styles.heading}>
        <div>
          <h1>Reports &amp; Statistics</h1>

          <p className={styles.subtitle}>
            Monitor system statistics, user activity and forum engagement.
          </p>
        </div>

        <button
          type="button"
          className={styles.refreshButton}
          disabled={loading}
          onClick={() => setRevision((previous) => previous + 1)}
        >
          <RefreshCw size={16} className={loading ? styles.spin : ""} />

          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {/* SYSTEM OVERVIEW */}

      <ReportPanel
        title="System Overview"
        icon={BarChart3}
        report={reports.overview}
      >
        <div className={styles.statsGrid}>
          {statistics.map((stat) => (
            <StatCard key={stat.label} {...stat} />
          ))}
        </div>
      </ReportPanel>

      {/* USER REGISTRATION ANALYTICS */}

      <ReportPanel
        title="Monthly User Registrations"
        icon={Users}
        report={reports.users}
      >
        {!users.length ? (
          <p className={styles.empty}>No user registration records found.</p>
        ) : (
          <>
            <div className={styles.progressList}>
              {users.map((row, index) => (
                <ProgressBar
                  key={row.month || index}
                  label={row.month}
                  value={row.totalUsers ?? row.total ?? 0}
                  total={Math.max(
                    1,
                    ...users.map((item) =>
                      Number(item.totalUsers ?? item.total ?? 0),
                    ),
                  )}
                  color="orange"
                />
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Registered Users</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((row, index) => (
                    <tr key={row.month || index}>
                      <td>{row.month}</td>
                      <td>{formatNumber(row.totalUsers ?? row.total ?? 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </ReportPanel>

      {/* MONTHLY FORUM ACTIVITY */}

      <ReportPanel
        title="Monthly Forum Activity"
        icon={BarChart3}
        report={reports.activity}
      >
        {!activity.length ? (
          <p className={styles.empty}>No monthly activity records found.</p>
        ) : (
          <>
            <div className={styles.legend}>
              <span>
                <i className={styles.fill_orange} />
                Questions
              </span>

              <span>
                <i className={styles.fill_blue} />
                Answers
              </span>
            </div>

            <div className={styles.activityChart}>
              {activity.map((row, index) => (
                <div key={row.month || index} className={styles.activityMonth}>
                  <div className={styles.monthLabel}>{row.month}</div>

                  <div className={styles.monthBars}>
                    {[
                      {
                        label: "Questions",
                        value: row.questions,
                        color: "orange",
                      },
                      {
                        label: "Answers",
                        value: row.answers,
                        color: "blue",
                      },
                    ].map((item) => (
                      <div key={item.label} className={styles.activityBarRow}>
                        <div className={styles.activityTrack}>
                          <div
                            className={`${styles.activityFill} ${
                              styles[`fill_${item.color}`]
                            }`}
                            style={{
                              width: `${percentage(item.value, maxActivity)}%`,
                            }}
                            title={`${item.label}: ${item.value}`}
                          />
                        </div>

                        <span>{formatNumber(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Questions</th>
                    <th>Answers</th>
                    <th>Total Activity</th>
                  </tr>
                </thead>

                <tbody>
                  {activity.map((row, index) => (
                    <tr key={row.month || index}>
                      <td>{row.month}</td>
                      <td>{formatNumber(row.questions)}</td>
                      <td>{formatNumber(row.answers)}</td>
                      <td>
                        {formatNumber(
                          Number(row.questions || 0) + Number(row.answers || 0),
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </ReportPanel>

      {/* TOP 10 MOST-ANSWERED QUESTIONS */}

      <ReportPanel
        title="Top 10 Most-Answered Questions"
        icon={MessagesSquare}
        report={reports.topAnswers}
      >
        <QuestionsTable
          rows={topAnswers}
          countLabel="Total Answers"
          countField="totalAnswers"
        />
      </ReportPanel>

      {/* UNANSWERED QUESTIONS WITH PAGINATION */}

      <ReportPanel
        title="Unanswered Questions"
        icon={HelpCircle}
        report={unansweredReport}
      >
        <div style={{ marginBottom: "16px" }}>
          <p>
            Total unanswered questions:{" "}
            <strong>{formatNumber(pagination.totalItems ?? 0)}</strong>
          </p>
        </div>

        <QuestionsTable
          rows={unansweredQuestions}
          countLabel="Answers"
          countField="totalAnswers"
          startRank={(Number(pagination.currentPage || 1) - 1) * 10}
        />

        {Number(pagination.totalItems) > 0 && (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              flexWrap: "wrap",
              marginTop: "20px",
            }}
          >
            <button
              type="button"
              disabled={unansweredReport.loading || pagination.currentPage <= 1}
              onClick={() =>
                setUnansweredPage((previous) => Math.max(1, previous - 1))
              }
              style={{
                backgroundColor: "orange",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Previous
            </button>

            <span>
              Page <strong>{pagination.currentPage}</strong> of{" "}
              <strong>{pagination.totalPages}</strong>
            </span>

            <button
              type="button"
              disabled={
                unansweredReport.loading ||
                pagination.currentPage >= pagination.totalPages
              }
              onClick={() => setUnansweredPage((previous) => previous + 1)}
              style={{
                backgroundColor: "orange",
                color: "white",
                border: "none",
                padding: "8px 16px",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              Next
            </button>
          </div>
        )}
      </ReportPanel>

      {/* MOST-BOOKMARKED QUESTIONS */}

      <ReportPanel
        title="Top 10 Most-Bookmarked Questions"
        icon={Bookmark}
        report={reports.comments}
      >
        <QuestionsTable
          rows={bookmarkedQuestions}
          countLabel="Total Bookmarks"
          countField="totalBookmarks"
        />
      </ReportPanel>
    </section>
  );
}
