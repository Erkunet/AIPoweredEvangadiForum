import { useEffect, useState } from 'react';

import {
  Users as UsersIcon,
  UserCheck,
  UserX,
  Clock,
  Search,
  RefreshCw,
  Eye,
  X,
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext.jsx';

import { userService } from '../../services/users/user.service.js';

import styles from './Users.module.css';

const ROLES = ['admin', 'instructor', 'student'];

const STATUSES = ['active', 'pending', 'suspended'];

const getErrorMessage = error =>
  error.response?.data?.errors?.[0]?.msg ||
  error.response?.data?.msg ||
  error.response?.data?.message ||
  error.message;

export default function Users() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  const [selectedUser, setSelectedUser] =
    useState(null);

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [revision, setRevision] = useState(0);

  /* ==========================================
     LOAD USER STATISTICS
  ========================================== */

  useEffect(() => {
    let cancelled = false;

    const loadStats = async () => {
      try {
        const data = await userService.stats();

        if (!cancelled) {
          setStats(data);
        }

      } catch (error) {
        if (!cancelled) {
          setStats(null);
        }
      }
    };

    loadStats();

    return () => {
      cancelled = true;
    };

  }, [revision]);

  /* ==========================================
     LOAD USERS
  ========================================== */

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    const timer = setTimeout(async () => {
      try {

        const filters = Object.fromEntries(
          Object.entries({
            search: search.trim(),
            role,
            status,
          }).filter(([, value]) => value)
        );

        const data =
          await userService.list(filters);

        if (!cancelled) {
          setUsers(data);
        }

      } catch (error) {

        if (!cancelled) {
          setUsers([]);
          setError(getErrorMessage(error));
        }

      } finally {

        if (!cancelled) {
          setLoading(false);
        }

      }

    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };

  }, [search, role, status, revision]);

  /* ==========================================
     VIEW USER DETAILS
  ========================================== */

  const viewUser = async id => {
    setBusy(true);
    setError('');

    try {
      const data =
        await userService.getById(id);

      setSelectedUser(data);

    } catch (error) {
      setError(getErrorMessage(error));

    } finally {
      setBusy(false);
    }
  };

  /* ==========================================
     UPDATE ACCOUNT STATUS
  ========================================== */

  const updateStatus = async (account, value) => {

    if (
      value === account.status ||
      Number(account.user_id) === Number(user?.id)
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Change ${account.email} status to ${value}?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {

      const updated = await userService.updateStatus(
        account.user_id,
        value
      );

      setUsers(previous =>
        previous.map(item =>
          item.user_id === account.user_id
            ? { ...item, ...updated }
            : item
        )
      );

      setSelectedUser(previous =>
        previous?.user_id === account.user_id
          ? updated
          : previous
      );

      setMessage('User status updated successfully.');

      setRevision(previous => previous + 1);

    } catch (error) {

      setError(getErrorMessage(error));

    } finally {

      setBusy(false);

    }
  };

  /* ==========================================
     STATISTICS CARDS
  ========================================== */

  const cards = [
    {
      label: 'Total Users',
      value: stats?.totalUsers,
      icon: UsersIcon,
      color: 'primary',
    },
    {
      label: 'Active Users',
      value: stats?.activeUsers,
      icon: UserCheck,
      color: 'green',
    },
    {
      label: 'Pending Users',
      value: stats?.pendingUsers,
      icon: Clock,
      color: 'yellow',
    },
    {
      label: 'Suspended Users',
      value: stats?.suspendedUsers,
      icon: UserX,
      color: 'red',
    },
  ];

  return (
    <section className={styles.page}>

      {/* Page heading */}

      <div className={styles.heading}>
        <div>
          <h1>Manage Users</h1>

          <p className={styles.muted}>
            Manage registered users and account statuses.
          </p>
        </div>

        <button
          type='button'
          className={styles.refreshButton}
          disabled={busy || loading}
          onClick={() =>
            setRevision(previous => previous + 1)
          }
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Statistics */}

      <div className={styles.cards}>

        {cards.map(card => (
          <div
            key={card.label}
            className={styles.card}
          >

            <div
              className={`${styles.cardIcon} ${
                styles[card.color]
              }`}
            >
              <card.icon size={22} />
            </div>

            <span className={styles.muted}>
              {card.label}
            </span>

            <strong>
              {card.value ?? '—'}
            </strong>

          </div>
        ))}

      </div>

      {/* Messages */}

      {error && (
        <p role='alert' className={styles.error}>
          {error}
        </p>
      )}

      {message && (
        <p role='status' className={styles.success}>
          {message}
        </p>
      )}

      {/* Management panel */}

      <div className={styles.panel}>

        <div className={styles.filters}>

          {/* Search */}

          <div className={styles.searchBox}>

            <Search size={18} />

            <input
              type='search'
              placeholder='Search name or email...'
              aria-label='Search users'
              maxLength={100}
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
            />

          </div>

          {/* Role filter */}

          <select
            aria-label='Filter by role'
            value={role}
            onChange={event =>
              setRole(event.target.value)
            }
          >
            <option value=''>All Roles</option>

            {ROLES.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* Status filter */}

          <select
            aria-label='Filter by status'
            value={status}
            onChange={event =>
              setStatus(event.target.value)
            }
          >
            <option value=''>All Statuses</option>

            {STATUSES.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

        </div>

        {/* Users table */}

        {loading ? (

          <p className={styles.empty} role='status'>
            Loading users...
          </p>

        ) : error && !users.length ? (

          <p className={styles.empty}>
            Unable to display users.
          </p>

        ) : !users.length ? (

          <p className={styles.empty}>
            No users found.
          </p>

        ) : (

          <div className={styles.tableWrap}>

            <table className={styles.table}>

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Change Status</th>
                  <th>View</th>
                </tr>
              </thead>

              <tbody>

                {users.map(account => (
                  <tr key={account.user_id}>

                    <td>{account.user_id}</td>

                    <td>
                      {account.first_name}{' '}
                      {account.last_name}
                    </td>

                    <td>{account.email}</td>

                    <td>
                      <span className={styles.roleBadge}>
                        {account.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`${styles.statusBadge} ${
                          styles[account.status]
                        }`}
                      >
                        {account.status}
                      </span>
                    </td>

                    <td>
                      <select
                        aria-label={
                          `Change status for ${account.email}`
                        }
                        value={account.status}
                        disabled={
                          busy ||
                          Number(account.user_id) ===
                          Number(user?.id)
                        }
                        onChange={event =>
                          updateStatus(
                            account,
                            event.target.value
                          )
                        }
                      >
                        {STATUSES.map(item => (
                          <option
                            key={item}
                            value={item}
                          >
                            {item}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td>
                      <button
                        type='button'
                        className={styles.iconButton}
                        title='View user'
                        aria-label={
                          `View ${account.email}`
                        }
                        disabled={busy}
                        onClick={() =>
                          viewUser(account.user_id)
                        }
                      >
                        <Eye size={18} />
                      </button>
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

          </div>

        )}

        <div className={styles.tableFooter}>
          Showing {users.length} user(s)
        </div>

      </div>

      {/* User details */}

      {selectedUser && (

        <div className={styles.panel}>

          <div className={styles.heading}>

            <h2>User Details</h2>

            <button
              type='button'
              className={styles.iconButton}
              aria-label='Close user details'
              onClick={() => setSelectedUser(null)}
            >
              <X size={20} />
            </button>

          </div>

          <div className={styles.details}>

            <p>
              <strong>User ID:</strong>{' '}
              {selectedUser.user_id}
            </p>

            <p>
              <strong>Full Name:</strong>{' '}
              {selectedUser.first_name}{' '}
              {selectedUser.last_name}
            </p>

            <p>
              <strong>Email:</strong>{' '}
              {selectedUser.email}
            </p>

            <p>
              <strong>Role:</strong>{' '}
              {selectedUser.role}
            </p>

            <p>
              <strong>Status:</strong>{' '}
              {selectedUser.status}
            </p>

            <p>
              <strong>Registered:</strong>{' '}
              {selectedUser.created_at
                ? new Date(
                    selectedUser.created_at
                  ).toLocaleString()
                : '—'}
            </p>

          </div>

        </div>

      )}

      <p className={styles.muted}>
        Administrators cannot change their own account status.
      </p>

    </section>
  );
}