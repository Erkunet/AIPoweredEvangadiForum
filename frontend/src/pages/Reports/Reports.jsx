import { useEffect, useState } from 'react';

import { Link } from 'react-router-dom';

import {
  Users,
  UserCheck,
  UserX,
  Clock,
  MessageSquare,
  MessagesSquare,
  MessageCircle,
  ThumbsUp,
  FileText,
  CheckCircle,
  HelpCircle,
  Flag,
  RefreshCw,
  BarChart3,
  ShieldCheck,
  GraduationCap,
  UserRound,
} from 'lucide-react';

import {
  reportService,
} from '../../services/reports/report.service.js';

import styles from './Reports.module.css';

/* ==========================================
   REPORT CONFIGURATION
========================================== */

const REPORTS = {
  overview: reportService.overview,
  users: reportService.users,
  activity: reportService.activity,
  topAnswers: reportService.topAnswers,
  leastVotedAnswers: reportService.leastVotedAnswers,
  comments: reportService.comments,
};

const ROLE_LABELS = {
  admin: 'Administrator',
  instructor: 'Instructor',
  student: 'Student',
};

const ROLE_ICONS = {
  admin: ShieldCheck,
  instructor: GraduationCap,
  student: UserRound,
};

const getErrorMessage = error =>
  error.response?.data?.msg ||
  error.response?.data?.message ||
  error.message ||
  'Unable to retrieve report.';

const formatNumber = value =>
  value === null || value === undefined
    ? '—'
    : Number(value).toLocaleString();

const formatDate = value =>
  value
    ? new Date(value).toLocaleDateString()
    : '—';

const percentage = (value, total) =>
  Number(total) > 0
    ? Math.min(
        100,
        (Number(value) / Number(total)) * 100
      )
    : 0;

/* ==========================================
   REUSABLE STATISTICS CARD
========================================== */

function StatCard({
  label,
  value,
  icon: Icon,
  color = 'orange',
}) {
  return (
    <div className={styles.statCard}>

      <div
        className={`${styles.statIcon} ${styles[color]}`}
      >
        <Icon size={22} />
      </div>

      <span className={styles.statLabel}>
        {label}
      </span>

      <strong className={styles.statValue}>
        {formatNumber(value)}
      </strong>

    </div>
  );
}

/* ==========================================
   REUSABLE REPORT PANEL
========================================== */

function ReportPanel({
  title,
  icon: Icon,
  report,
  children,
}) {
  return (
    <section className={styles.panel}>

      <div className={styles.panelHeader}>
        <Icon size={20} />

        <h2>{title}</h2>
      </div>

      {report?.loading ? (

        <p className={styles.empty} role='status'>
          Loading report...
        </p>

      ) : report?.error ? (

        <p className={styles.error} role='alert'>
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

function ProgressBar({
  label,
  value,
  total,
  color = 'orange',
}) {
  return (
    <div className={styles.progressItem}>

      <div className={styles.progressHeader}>
        <span>{label}</span>

        <strong>{formatNumber(value)}</strong>
      </div>

      <div
        className={styles.progressTrack}
        role='progressbar'
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={
          Math.round(percentage(value, total))
        }
      >
        <div
          className={`${styles.progressFill} ${
            styles[`fill_${color}`]
          }`}
          style={{
            width: `${percentage(value, total)}%`,
          }}
        />
      </div>

    </div>
  );
}

/* ==========================================
   ANSWERS REPORT TABLE
========================================== */

function AnswersTable({ rows = [] }) {
  if (!rows.length) {
    return (
      <p className={styles.empty}>
        No answer records found.
      </p>
    );
  }

  return (
    <div className={styles.tableWrap}>

      <table className={styles.table}>

        <thead>
          <tr>
            <th>Rank</th>
            <th>Question</th>
            <th>Answer</th>
            <th>Author</th>
            <th>Upvotes</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>

          {rows.map((row, index) => (

            <tr key={row.answerId}>

              <td>
                <span className={styles.rank}>
                  {index + 1}
                </span>
              </td>

              <td>
                <Link
                  className={styles.questionLink}
                  to={`/questions/${row.questionHash}`}
                >
                  {row.questionTitle}
                </Link>
              </td>

              <td>
                <div
                  className={styles.answerContent}
                  title={row.content}
                >
                  {row.content}
                </div>
              </td>

              <td>{row.author}</td>

              <td>
                <span className={styles.voteCount}>
                  <ThumbsUp size={14} />

                  {formatNumber(row.upvotes)}
                </span>
              </td>

              <td>
                {formatDate(row.createdAt)}
              </td>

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
      Object.keys(REPORTS).map(key => [
        key,
        {
          data: null,
          loading: true,
          error: '',
        },
      ])
    )
  );

  const [revision, setRevision] = useState(0);

  /* ========================================
     LOAD ALL REPORTS INDEPENDENTLY
  ======================================== */

  useEffect(() => {
    let cancelled = false;

    const loadReports = () => {

      setReports(previous =>
        Object.fromEntries(
          Object.keys(REPORTS).map(key => [
            key,
            {
              ...previous[key],
              loading: true,
              error: '',
            },
          ])
        )
      );

      Object.entries(REPORTS).forEach(
        async ([key, request]) => {

          try {

            const data = await request();

            if (cancelled) return;

            setReports(previous => ({
              ...previous,
              [key]: {
                data,
                loading: false,
                error: '',
              },
            }));

          } catch (error) {

            if (cancelled) return;

            setReports(previous => ({
              ...previous,
              [key]: {
                data: null,
                loading: false,
                error: getErrorMessage(error),
              },
            }));

          }

        }
      );
    };

    loadReports();

    return () => {
      cancelled = true;
    };

  }, [revision]);

  /* ========================================
     REPORT DATA
  ======================================== */

  const overview = reports.overview.data || {};

  const userRoles = reports.users.data || [];

  const activity = reports.activity.data || [];

  const topAnswers = reports.topAnswers.data || [];

  const leastVotedAnswers =
    reports.leastVotedAnswers.data || [];

  const comments = reports.comments.data || [];

  const loading = Object.values(reports).some(
    report => report.loading
  );

  const totalRoleUsers = userRoles.reduce(
    (sum, row) => sum + Number(row.total || 0),
    0
  );

  const maxActivity = Math.max(
    1,
    ...activity.flatMap(row => [
      Number(row.questions || 0),
      Number(row.answers || 0),
      Number(row.comments || 0),
    ])
  );

  /* ========================================
     SYSTEM STATISTICS CONFIGURATION
  ======================================== */

  const statistics = [
    {
      label: 'Total Users',
      value: overview.totalUsers,
      icon: Users,
      color: 'orange',
    },
    {
      label: 'Active Users',
      value: overview.activeUsers,
      icon: UserCheck,
      color: 'green',
    },
    {
      label: 'Pending Users',
      value: overview.pendingUsers,
      icon: Clock,
      color: 'yellow',
    },
    {
      label: 'Suspended Users',
      value: overview.suspendedUsers,
      icon: UserX,
      color: 'red',
    },
    {
      label: 'Total Questions',
      value: overview.totalQuestions,
      icon: MessageSquare,
      color: 'blue',
    },
    {
      label: 'Total Answers',
      value: overview.totalAnswers,
      icon: MessagesSquare,
      color: 'orange',
    },
    {
      label: 'Visible Answers',
      value: overview.visibleAnswers,
      icon: CheckCircle,
      color: 'green',
    },
    {
      label: 'Unanswered Questions',
      value: overview.unansweredQuestions,
      icon: HelpCircle,
      color: 'yellow',
    },
    {
      label: 'Total Comments',
      value: overview.totalComments,
      icon: MessageCircle,
      color: 'blue',
    },
    {
      label: 'Total Upvotes',
      value: overview.totalUpvotes,
      icon: ThumbsUp,
      color: 'green',
    },
    {
      label: 'Total Documents',
      value: overview.totalDocuments,
      icon: FileText,
      color: 'orange',
    },
    {
      label: 'Ready Documents',
      value: overview.readyDocuments,
      icon: FileText,
      color: 'green',
    },
    {
      label: 'Pending Reports',
      value: overview.pendingReports,
      icon: Flag,
      color: 'red',
    },
  ];

  /* ========================================
     RENDER REPORTS PAGE
  ======================================== */

  return (
    <section className={styles.page}>

      {/* Page heading */}

      <div className={styles.heading}>

        <div>
          <h1>Reports &amp; Statistics</h1>

          <p className={styles.subtitle}>
            Monitor system statistics,
            user activity and forum engagement.
          </p>
        </div>

        <button
          type='button'
          className={styles.refreshButton}
          disabled={loading}
          onClick={() =>
            setRevision(previous => previous + 1)
          }
        >
          <RefreshCw
            size={16}
            className={loading ? styles.spin : ''}
          />

          {loading ? 'Loading...' : 'Refresh'}
        </button>

      </div>

      {/* ====================================
          SYSTEM OVERVIEW
      ==================================== */}

      <ReportPanel
        title='System Overview'
        icon={BarChart3}
        report={reports.overview}
      >

        <div className={styles.statsGrid}>

          {statistics.map(stat => (
            <StatCard
              key={stat.label}
              {...stat}
            />
          ))}

        </div>

      </ReportPanel>

      {/* ====================================
          USER ROLE AND STATUS DISTRIBUTION
      ==================================== */}

      <div className={styles.twoColumns}>

        {/* User role distribution */}

        <ReportPanel
          title='User Role Distribution'
          icon={Users}
          report={reports.users}
        >

          <div className={styles.roleGrid}>

            {Object.keys(ROLE_LABELS).map(role => {

              const Icon =
                ROLE_ICONS[role];

              const total =
                userRoles.find(
                  row => row.role === role
                )?.total || 0;

              return (
                <div
                  key={role}
                  className={styles.roleCard}
                >

                  <Icon size={22} />

                  <strong>
                    {formatNumber(total)}
                  </strong>

                  <span>
                    {ROLE_LABELS[role]}
                  </span>

                </div>
              );

            })}

          </div>

          <div className={styles.progressList}>

            {Object.keys(ROLE_LABELS).map(role => (

              <ProgressBar
                key={role}
                label={ROLE_LABELS[role]}
                value={
                  userRoles.find(
                    row => row.role === role
                  )?.total || 0
                }
                total={totalRoleUsers}
                color={
                  role === 'admin'
                    ? 'orange'
                    : role === 'instructor'
                    ? 'blue'
                    : 'green'
                }
              />

            ))}

          </div>

        </ReportPanel>

        {/* Account status distribution */}

        <ReportPanel
          title='Account Status Distribution'
          icon={UserCheck}
          report={reports.overview}
        >

          <div className={styles.progressList}>

            <ProgressBar
              label='Active Accounts'
              value={overview.activeUsers}
              total={overview.totalUsers}
              color='green'
            />

            <ProgressBar
              label='Pending Accounts'
              value={overview.pendingUsers}
              total={overview.totalUsers}
              color='yellow'
            />

            <ProgressBar
              label='Suspended Accounts'
              value={overview.suspendedUsers}
              total={overview.totalUsers}
              color='red'
            />

          </div>

          <div className={styles.summaryBox}>

            <span>Total Registered Accounts</span>

            <strong>
              {formatNumber(overview.totalUsers)}
            </strong>

          </div>

        </ReportPanel>

      </div>

      {/* ====================================
          MONTHLY FORUM ACTIVITY
      ==================================== */}

      <ReportPanel
        title='Monthly Forum Activity'
        icon={BarChart3}
        report={reports.activity}
      >

        {!activity.length ? (

          <p className={styles.empty}>
            No monthly activity records found.
          </p>

        ) : (

          <>

            {/* Chart legend */}

            <div className={styles.legend}>

              <span>
                <i className={styles.fill_orange} />
                Questions
              </span>

              <span>
                <i className={styles.fill_blue} />
                Answers
              </span>

              <span>
                <i className={styles.fill_green} />
                Comments
              </span>

            </div>

            {/* Monthly activity chart */}

            <div className={styles.activityChart}>

              {activity.map(row => (

                <div
                  key={row.month}
                  className={styles.activityMonth}
                >

                  <div className={styles.monthLabel}>
                    {row.month}
                  </div>

                  <div className={styles.monthBars}>

                    {[
                      {
                        label: 'Questions',
                        value: row.questions,
                        color: 'orange',
                      },
                      {
                        label: 'Answers',
                        value: row.answers,
                        color: 'blue',
                      },
                      {
                        label: 'Comments',
                        value: row.comments,
                        color: 'green',
                      },
                    ].map(item => (

                      <div
                        key={item.label}
                        className={styles.activityBarRow}
                      >

                        <div
                          className={styles.activityTrack}
                        >
                          <div
                            className={`${styles.activityFill} ${
                              styles[`fill_${item.color}`]
                            }`}
                            style={{
                              width: `${
                                percentage(
                                  item.value,
                                  maxActivity
                                )
                              }%`,
                            }}
                            title={
                              `${item.label}: ${item.value}`
                            }
                          />
                        </div>

                        <span>
                          {formatNumber(item.value)}
                        </span>

                      </div>

                    ))}

                  </div>

                </div>

              ))}

            </div>

            {/* Monthly activity table */}

            <div className={styles.tableWrap}>

              <table className={styles.table}>

                <thead>
                  <tr>
                    <th>Month</th>
                    <th>Questions</th>
                    <th>Answers</th>
                    <th>Comments</th>
                    <th>Total Activity</th>
                  </tr>
                </thead>

                <tbody>

                  {activity.map(row => (

                    <tr key={row.month}>

                      <td>{row.month}</td>

                      <td>
                        {formatNumber(row.questions)}
                      </td>

                      <td>
                        {formatNumber(row.answers)}
                      </td>

                      <td>
                        {formatNumber(row.comments)}
                      </td>

                      <td>
                        {formatNumber(
                          Number(row.questions || 0) +
                          Number(row.answers || 0) +
                          Number(row.comments || 0)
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

      {/* ====================================
          TOP 10 MOST-VOTED ANSWERS
      ==================================== */}

      <ReportPanel
        title='Top 10 Most-Voted Answers'
        icon={ThumbsUp}
        report={reports.topAnswers}
      >

        <AnswersTable rows={topAnswers} />

      </ReportPanel>

      {/* ====================================
          TOP 10 LEAST-VOTED ANSWERS
      ==================================== */}

      <ReportPanel
        title='Top 10 Least-Voted Answers'
        icon={MessagesSquare}
        report={reports.leastVotedAnswers}
      >

        <AnswersTable rows={leastVotedAnswers} />

      </ReportPanel>

      {/* ====================================
          MOST COMMENTED QUESTIONS
      ==================================== */}

      <ReportPanel
        title='Top 10 Most Commented Questions'
        icon={MessageCircle}
        report={reports.comments}
      >

        {!comments.length ? (

          <p className={styles.empty}>
            No comment records found.
          </p>

        ) : (

          <div className={styles.tableWrap}>

            <table className={styles.table}>

              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Question</th>
                  <th>Total Comments</th>
                </tr>
              </thead>

              <tbody>

                {comments.map((row, index) => (

                  <tr key={row.questionId}>

                    <td>
                      <span className={styles.rank}>
                        {index + 1}
                      </span>
                    </td>

                    <td>
                      <Link
                        to={`/questions/${row.questionHash}`}
                        className={styles.questionLink}
                      >
                        {row.questionTitle}
                      </Link>
                    </td>

                    <td>
                      <span className={styles.commentCount}>
                        <MessageCircle size={15} />

                        {formatNumber(row.totalComments)}
                      </span>
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        )}

      </ReportPanel>

    </section>
  );
}