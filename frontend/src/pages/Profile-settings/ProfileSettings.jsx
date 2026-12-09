import { useEffect, useState } from 'react';

import { useAuth } from '../../contexts/AuthContext.jsx';

import {
  profileService,
} from '../../services/profile/profile.service.js';

import styles from './ProfileSettings.module.css';

const emptyPassword = {
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
};

const messageOf = error =>
  error.response?.data?.msg ||
  error.response?.data?.message ||
  error.message;

export default function ProfileSettings() {
  const {
    user,
    updateUser,
    logout,
  } = useAuth();

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    currentPassword: '',
  });

  const [password, setPassword] =
    useState(emptyPassword);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  /* ==========================================
     LOAD CURRENT USER PROFILE
  ========================================== */

  useEffect(() => {
    if (user) {
      setProfile({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        currentPassword: '',
      });
    }
  }, [user]);

  const changeEmail =
    profile.email.trim().toLowerCase() !==
    user?.email?.toLowerCase();

  /* ==========================================
     UPDATE PERSONAL INFORMATION
  ========================================== */

  const save = async event => {
    event.preventDefault();

    setBusy(true);
    setError('');
    setMessage('');

    try {
      const {
        currentPassword,
        ...details
      } = profile;

      const updated = await profileService.update({
        ...details,

        ...(changeEmail
          ? { currentPassword }
          : {}),
      });

      updateUser(updated);

      setMessage(
        'Profile saved successfully.'
      );

    } catch (error) {
      setError(messageOf(error));

    } finally {
      setBusy(false);
    }
  };

  /* ==========================================
     CHANGE PASSWORD
  ========================================== */

  const changePassword = async event => {
    event.preventDefault();

    setError('');
    setMessage('');

    if (
      password.newPassword !==
      password.confirmPassword
    ) {
      setError('Passwords do not match.');
      return;
    }

    if (
      new TextEncoder()
        .encode(password.newPassword)
        .length > 72
    ) {
      setError(
        'New password must not exceed 72 bytes.'
      );

      return;
    }

    setBusy(true);

    try {
      await profileService.changePassword(
        password
      );

      setPassword(emptyPassword);

      // Require the user to log in again.
      logout();

    } catch (error) {
      setError(messageOf(error));

    } finally {
      setBusy(false);
    }
  };

  /* ==========================================
     RENDER PROFILE SETTINGS
  ========================================== */

  return (
    <section className={styles.page}>

      <h1>Profile Settings</h1>

      {/* Error message */}

      {error && (
        <p
          role='alert'
          className={styles.error}
        >
          {error}
        </p>
      )}

      {/* Success message */}

      {message && (
        <p
          role='status'
          className={styles.success}
        >
          {message}
        </p>
      )}

      {/* ====================================
          PERSONAL INFORMATION
      ==================================== */}

      <div className={styles.panel}>

        <h2>Personal Information</h2>

        <form
          className={styles.form}
          onSubmit={save}
        >

          <div className={styles.formRow}>

            {/* First name */}

            <label>
              First Name

              <input
                type='text'
                required
                minLength={3}
                maxLength={50}
                value={profile.firstName}
                onChange={event =>
                  setProfile(previous => ({
                    ...previous,
                    firstName: event.target.value,
                  }))
                }
              />
            </label>

            {/* Last name */}

            <label>
              Last Name

              <input
                type='text'
                required
                minLength={3}
                maxLength={50}
                value={profile.lastName}
                onChange={event =>
                  setProfile(previous => ({
                    ...previous,
                    lastName: event.target.value,
                  }))
                }
              />
            </label>

          </div>

          {/* Email address */}

          <label>
            Email Address

            <input
              type='email'
              required
              maxLength={320}
              value={profile.email}
              onChange={event =>
                setProfile(previous => ({
                  ...previous,
                  email: event.target.value,
                }))
              }
            />
          </label>

          {/* Password required for email change */}

          {changeEmail && (
            <label>
              Current Password
              (required to change email)

              <input
                type='password'
                autoComplete='current-password'
                required
                value={profile.currentPassword}
                onChange={event =>
                  setProfile(previous => ({
                    ...previous,
                    currentPassword:
                      event.target.value,
                  }))
                }
              />
            </label>
          )}

          {/* Read-only account information */}

          <div className={styles.formRow}>

            <label>
              Account Role

              <input
                type='text'
                readOnly
                value={user?.role || ''}
              />
            </label>

            <label>
              Account Status

              <input
                type='text'
                readOnly
                value={user?.status || ''}
              />
            </label>

          </div>

          <div>
            <button
              type='submit'
              className={styles.primary}
              disabled={busy}
            >
              Save Changes
            </button>
          </div>

        </form>

      </div>

      {/* ====================================
          CHANGE PASSWORD
      ==================================== */}

      <div className={styles.panel}>

        <h2>Change Password</h2>

        <p className={styles.muted}>
          You will be signed out after changing
          your password.
        </p>

        <form
          className={styles.form}
          onSubmit={changePassword}
        >

          {/* Current password */}

          <label>
            Current Password

            <input
              type='password'
              required
              autoComplete='current-password'
              value={password.currentPassword}
              onChange={event =>
                setPassword(previous => ({
                  ...previous,
                  currentPassword:
                    event.target.value,
                }))
              }
            />
          </label>

          {/* New password */}

          <label>
            New Password

            <input
              type='password'
              required
              minLength={8}
              autoComplete='new-password'
              value={password.newPassword}
              onChange={event =>
                setPassword(previous => ({
                  ...previous,
                  newPassword:
                    event.target.value,
                }))
              }
            />
          </label>

          {/* Confirm password */}

          <label>
            Confirm New Password

            <input
              type='password'
              required
              minLength={8}
              autoComplete='new-password'
              value={password.confirmPassword}
              onChange={event =>
                setPassword(previous => ({
                  ...previous,
                  confirmPassword:
                    event.target.value,
                }))
              }
            />
          </label>

          <div>
            <button
              type='submit'
              className={styles.primary}
              disabled={busy}
            >
              Change Password
            </button>
          </div>

        </form>

      </div>

    </section>
  );
}