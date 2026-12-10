import { useEffect, useState } from "react";

import { useAuth } from "../../contexts/AuthContext.jsx";

import { profileService } from "../../services/profile/profile.service.js";

import styles from "./ProfileSettings.module.css";

const emptyPassword = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const emptyProfile = {
  firstName: "",
  lastName: "",
  email: "",
  currentPassword: "",
};

const messageOf = (error) =>
  error.response?.data?.msg ||
  error.response?.data?.message ||
  error.message ||
  "Something went wrong.";

export default function ProfileSettings() {
  const { user, updateUser, logout } = useAuth();

  const [profile, setProfile] = useState(emptyProfile);
  const [password, setPassword] = useState(emptyPassword);

  const [loadingProfile, setLoadingProfile] = useState(true);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  /* ==========================================
     LOAD CURRENT USER PROFILE
  ========================================== */

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      if (!user) {
        setLoadingProfile(false);
        return;
      }

      try {
        setLoadingProfile(true);
        setError("");

        const currentProfile = await profileService.get();

        if (cancelled) return;

        setProfile({
          firstName: currentProfile.firstName || "",
          lastName: currentProfile.lastName || "",
          email: currentProfile.email || "",
          currentPassword: "",
        });
      } catch (error) {
        if (!cancelled) {
          setError(messageOf(error));
        }
      } finally {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, [user]);

  const changeEmail =
    profile.email.trim().toLowerCase() !== user?.email?.toLowerCase();

  /* ==========================================
     UPDATE PERSONAL INFORMATION
  ========================================== */

  const save = async (event) => {
    event.preventDefault();

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const { currentPassword, ...details } = profile;

      const updated = await profileService.update({
        ...details,
        ...(changeEmail ? { currentPassword } : {}),
      });

      updateUser(updated);

      setProfile((previous) => ({
        ...previous,
        firstName: updated.firstName,
        lastName: updated.lastName,
        email: updated.email,
        currentPassword: "",
      }));

      setMessage("Profile saved successfully.");
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  /* ==========================================
     CHANGE PASSWORD
  ========================================== */

  const changePassword = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    if (password.newPassword !== password.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    if (new TextEncoder().encode(password.newPassword).length > 72) {
      setError("New password must not exceed 72 bytes.");
      return;
    }

    setBusy(true);

    try {
      await profileService.changePassword(password);

      setPassword(emptyPassword);

      // Sign out after successfully changing the password.
      await logout();
    } catch (error) {
      setError(messageOf(error));
    } finally {
      setBusy(false);
    }
  };

  /* ==========================================
     RENDER PROFILE SETTINGS
  ========================================== */

  if (loadingProfile) {
    return (
      <section className={styles.page}>
        <h1>Profile Settings</h1>
        <p>Loading your profile...</p>
      </section>
    );
  }

  return (
    <section className={styles.page}>
      <h1>Profile Settings</h1>

      {error && (
        <p role="alert" className={styles.error}>
          {error}
        </p>
      )}

      {message && (
        <p role="status" className={styles.success}>
          {message}
        </p>
      )}

      {/* PERSONAL INFORMATION */}

      <div className={styles.panel}>
        <h2>Personal Information</h2>

        <form className={styles.form} onSubmit={save}>
          <div className={styles.formRow}>
            <label>
              First Name
              <input
                type="text"
                required
                minLength={3}
                maxLength={50}
                value={profile.firstName}
                onChange={(event) =>
                  setProfile((previous) => ({
                    ...previous,
                    firstName: event.target.value,
                  }))
                }
              />
            </label>

            <label>
              Last Name
              <input
                type="text"
                required
                minLength={3}
                maxLength={50}
                value={profile.lastName}
                onChange={(event) =>
                  setProfile((previous) => ({
                    ...previous,
                    lastName: event.target.value,
                  }))
                }
              />
            </label>
          </div>

          <label>
            Email Address
            <input
              type="email"
              required
              maxLength={320}
              value={profile.email}
              onChange={(event) =>
                setProfile((previous) => ({
                  ...previous,
                  email: event.target.value,
                }))
              }
            />
          </label>

          {changeEmail && (
            <label>
              Current Password (required to change email)
              <input
                type="password"
                required
                autoComplete="current-password"
                value={profile.currentPassword}
                onChange={(event) =>
                  setProfile((previous) => ({
                    ...previous,
                    currentPassword: event.target.value,
                  }))
                }
              />
            </label>
          )}

          <div>
            <button type="submit" className={styles.primary} disabled={busy}>
              {busy ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>

      {/* CHANGE PASSWORD */}

      <div className={styles.panel}>
        <h2>Change Password</h2>

        <p className={styles.muted}>
          You will be signed out after changing your password.
        </p>

        <form className={styles.form} onSubmit={changePassword}>
          <label>
            Current Password
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password.currentPassword}
              onChange={(event) =>
                setPassword((previous) => ({
                  ...previous,
                  currentPassword: event.target.value,
                }))
              }
            />
          </label>

          <label>
            New Password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password.newPassword}
              onChange={(event) =>
                setPassword((previous) => ({
                  ...previous,
                  newPassword: event.target.value,
                }))
              }
            />
          </label>

          <label>
            Confirm New Password
            <input
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password.confirmPassword}
              onChange={(event) =>
                setPassword((previous) => ({
                  ...previous,
                  confirmPassword: event.target.value,
                }))
              }
            />
          </label>

          <div>
            <button type="submit" className={styles.primary} disabled={busy}>
              {busy ? "Processing..." : "Change Password"}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
