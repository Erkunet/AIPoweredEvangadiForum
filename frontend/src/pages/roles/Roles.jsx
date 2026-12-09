import { useEffect, useState } from 'react';

import {
  ShieldCheck,
  GraduationCap,
  UserRound,
  Search,
  RefreshCw,
} from 'lucide-react';

import { useAuth } from '../../contexts/AuthContext.jsx';

import { roleService } from '../../services/roles/role.service.js';

import styles from './Roles.module.css';

const STATUSES = ['active', 'pending', 'suspended'];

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
  error.response?.data?.errors?.[0]?.msg ||
  error.response?.data?.msg ||
  error.response?.data?.message ||
  error.message;

export default function Roles() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [stats, setStats] = useState([]);

  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const [revision, setRevision] = useState(0);

  /* ==========================================
     LOAD AVAILABLE ROLES AND STATISTICS
  ========================================== */

  useEffect(() => {
    let cancelled = false;

    const loadRoles = async () => {
      try {

        const [availableRoles, roleStats] =
          await Promise.all([
            roleService.list(),
            roleService.stats(),
          ]);

        if (!cancelled) {
          setRoles(availableRoles);
          setStats(roleStats);
        }

      } catch (error) {

        if (!cancelled) {
          setError(getErrorMessage(error));
        }

      }
    };

    loadRoles();

    return () => {
      cancelled = true;
    };

  }, [revision]);

  /* ==========================================
     LOAD USERS WITH ROLES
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
          await roleService.users(filters);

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
     UPDATE USER ROLE
  ========================================== */

  const updateRole = async (account, value) => {

    if (
      value === account.role ||
      Number(account.user_id) === Number(user?.id)
    ) {
      return;
    }

    const confirmed = window.confirm(
      `Assign ${ROLE_LABELS[value] || value} role to ${account.email}?`
    );

    if (!confirmed) return;

    setBusy(true);
    setError('');
    setMessage('');

    try {

      const updated = await roleService.updateRole(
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

      setMessage('User role updated successfully.');

      setRevision(previous => previous + 1);

    } catch (error) {

      setError(getErrorMessage(error));

    } finally {

      setBusy(false);

    }
  };

  return (
    <section className={styles.page}>

      {/* Page heading */}

      <div className={styles.heading}>

        <div>
          <h1>Manage Roles</h1>

          <p className={styles.muted}>
            Manage user roles and access permissions.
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

      {/* Role statistics cards */}

      <div className={styles.cards}>

        {roles.map(item => {

          const Icon =
            ROLE_ICONS[item.role] || UserRound;

          const total = stats.find(
            entry => entry.role === item.role
          )?.total;

          return (
            <div
              key={item.role}
              className={styles.card}
            >

              <div
                className={`${styles.cardIcon} ${
                  styles[item.role]
                }`}
              >
                <Icon size={24} />
              </div>

              <span className={styles.muted}>
                {ROLE_LABELS[item.role] || item.name}
              </span>

              <strong>
                {total ?? '—'}
              </strong>

            </div>
          );
        })}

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

      {/* Role management panel */}

      <div className={styles.panel}>

        {/* Filters */}

        <div className={styles.filters}>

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

          <select
            aria-label='Filter by role'
            value={role}
            onChange={event =>
              setRole(event.target.value)
            }
          >
            <option value=''>All Roles</option>

            {roles.map(item => (
              <option
                key={item.role}
                value={item.role}
              >
                {ROLE_LABELS[item.role] || item.name}
              </option>
            ))}

          </select>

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

        {/* Role assignment table */}

        {loading ? (

          <p className={styles.empty} role='status'>
            Loading role assignments...
          </p>

        ) : error && !users.length ? (

          <p className={styles.empty}>
            Unable to display role assignments.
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
                  <th>Current Role</th>
                  <th>Status</th>
                  <th>Assign Role</th>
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
                      <span
                        className={`${styles.roleBadge} ${
                          styles[account.role]
                        }`}
                      >
                        {ROLE_LABELS[account.role] ||
                          account.role}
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
                          `Assign role to ${account.email}`
                        }
                        value={account.role}
                        disabled={
                          busy ||
                          !roles.length ||
                          Number(account.user_id) ===
                          Number(user?.id)
                        }
                        onChange={event =>
                          updateRole(
                            account,
                            event.target.value
                          )
                        }
                      >

                        {roles.map(item => (
                          <option
                            key={item.role}
                            value={item.role}
                          >
                            {ROLE_LABELS[item.role] ||
                              item.name}
                          </option>
                        ))}

                      </select>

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

      {/* Role descriptions */}

      <div className={styles.panel}>

        <h2>Available System Roles</h2>

        <div className={styles.roleDescriptions}>

          <div>
            <strong>Administrator</strong>

            <p>
              Access user management, role management,
              reports and existing forum features.
            </p>
          </div>

          <div>
            <strong>Instructor</strong>

            <p>
              Access forum questions, answers,
              Knowledge Base and personal profile.
            </p>
          </div>

          <div>
            <strong>Student</strong>

            <p>
              Access learning discussions,
              personal topics, Knowledge Base
              and personal profile.
            </p>
          </div>

        </div>

      </div>

      <p className={styles.muted}>
        Administrators cannot change their own role.
      </p>

    </section>
  );
}